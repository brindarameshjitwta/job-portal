import React, { useEffect, useRef, useState } from "react";
import JobCard from "../components/JobCard";
import Filters from "../components/Filters";
import Pagination from "../components/Pagination";
import Loader from "../components/Loader";
import "../styles/Jobs.css";

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [searchTerm, setSearchTerm] = useState(""); 
  const [currentPage, setCurrentPage] = useState(1);
  const jobsPerPage = 6;

  const [loading, setLoading] = useState(true);
  const [timeoutError, setTimeoutError] = useState(false);

  const [newJobsAvailable, setNewJobsAvailable] = useState(false); // 🔔 banner state
  const latestJobDateRef = useRef(null); // track newest job date
  const controllerRef = useRef(null);

  const lastSeenDateKey = "lastSeenJobDate"; // localStorage key

  // Fetch jobs
  const fetchJobs = async ({ category = "", location = "", search = "" } = {}, silent = false) => {
    if (!silent) setLoading(true);
    setTimeoutError(false);

    if (controllerRef.current) {
      controllerRef.current.abort();
      controllerRef.current = null;
    }

    const controller = new AbortController();
    controllerRef.current = controller;

    const TIMEOUT_MS = 10000; 
    const timeoutId = setTimeout(() => {
      if (controllerRef.current) controllerRef.current.abort();
    }, TIMEOUT_MS);

    try {
      let url = "https://remotive.com/api/remote-jobs";
      const params = new URLSearchParams();
      if (category) params.append("category", category);
      if (params.toString()) url += `?${params.toString()}`;

      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error("Network response was not ok");
      const data = await res.json();

      let results = data.jobs || [];

      // client-side filter for location
      if (location) {
        results = results.filter((job) =>
          job.candidate_required_location
            .toLowerCase()
            .includes(location.toLowerCase())
        );
      }

      if (results.length > 0) {
        const newestJobDate = new Date(results[0].publication_date);

        // Get last seen date from localStorage
        const savedDate = localStorage.getItem(lastSeenDateKey);

        if (silent && savedDate) {
          const lastSeenDate = new Date(savedDate);
          if (newestJobDate > lastSeenDate) setNewJobsAvailable(true);
        }

        // On first load, also check if jobs exist that were posted after last seen
        if (!silent && savedDate) {
          const lastSeenDate = new Date(savedDate);
          if (newestJobDate > lastSeenDate) setNewJobsAvailable(true);
        }

        // Update ref and localStorage
        latestJobDateRef.current = results[0].publication_date;
        localStorage.setItem(lastSeenDateKey, results[0].publication_date);
      }

      setJobs(results);
      setFilteredJobs(results);
      setSearchTerm(search);
      setCurrentPage(1);
    } catch (error) {
      if (error.name === "AbortError") {
        console.warn("Jobs fetch aborted (timeout or navigation).");
        setTimeoutError(true);
      } else {
        console.error("Error fetching jobs:", error);
        setTimeoutError(true);
      }
    } finally {
      clearTimeout(timeoutId);
      controllerRef.current = null;
      if (!silent) setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchJobs();

    return () => {
      if (controllerRef.current) {
        controllerRef.current.abort();
        controllerRef.current = null;
      }
    };
  }, []);

  // Poll API every 2 minutes for new jobs
  useEffect(() => {
    const interval = setInterval(() => {
      fetchJobs({}, true); // silent fetch
    }, 120000); // 2 minutes
    return () => clearInterval(interval);
  }, []);

  const handleFilter = (filters) => {
    fetchJobs(filters);
  };

  // Client-side search filter
  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredJobs(jobs);
    } else {
      const lower = searchTerm.toLowerCase();
      const results = jobs.filter(
        (job) =>
          job.title.toLowerCase().includes(lower) ||
          job.company_name.toLowerCase().includes(lower) ||
          (job.job_type || "").toLowerCase().includes(lower)
      );
      setFilteredJobs(results);
    }
    setCurrentPage(1);
  }, [searchTerm, jobs]);

  // Pagination
  const indexOfLastJob = currentPage * jobsPerPage;
  const indexOfFirstJob = indexOfLastJob - jobsPerPage;
  const currentJobs = filteredJobs.slice(indexOfFirstJob, indexOfLastJob);
  const totalPages = Math.ceil(filteredJobs.length / jobsPerPage);

  return (
    <section className="jobs-container">
      <h2 className="jobs-title">Explore Jobs</h2>

      <Filters onFilter={handleFilter} />

      {/* 🔔 Notification Banner */}
      {newJobsAvailable && (
        <div className="job-alert-banner">
          <p>🚀 New jobs are available!</p>
          <button
            className="refresh-btn"
            onClick={() => {
              fetchJobs();
              setNewJobsAvailable(false);
            }}
          >
            Refresh
          </button>
        </div>
      )}

      {loading ? (
        <Loader />
      ) : timeoutError ? (
        <div className="jobs-error">
          <p>⏳ Job listings are taking longer than expected or the request timed out.</p>
          <div style={{ marginTop: 10 }}>
            <button onClick={() => fetchJobs()} className="retry-btn">
              Retry
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="jobs-list">
            {currentJobs.length === 0 ? (
              <p className="no-jobs">No jobs found.</p>
            ) : (
              currentJobs.map((job) => <JobCard key={job.id} job={job} />)
            )}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </section>
  );
};

export default Jobs;
