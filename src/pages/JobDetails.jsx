import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getAuth } from "firebase/auth";
import "../styles/JobDetails.css";
import DOMPurify from "dompurify";
import Loader from "../components/Loader";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css"; // ✅ Import CSS

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const auth = getAuth();
  const user = auth.currentUser;

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const addToLocalStorage = (key, jobData) => {
    if (!user) return;
    const userKey = `${key}_${user.uid}`;
    const items = JSON.parse(localStorage.getItem(userKey)) || [];
    const exists = items.find((j) => j.id === jobData.id);
    if (!exists) {
      items.push(jobData);
      localStorage.setItem(userKey, JSON.stringify(items));
    }
  };

  const fetchJobDetails = async () => {
    try {
      const res = await fetch("https://remotive.com/api/remote-jobs");
      const data = await res.json();
      const foundJob = data.jobs.find((job) => job.id === parseInt(id));
      if (!foundJob) throw new Error("Job not found");
      setJob(foundJob);
      addToLocalStorage("viewedJobs", foundJob);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  // ✅ Use toast instead of alert
  const handleSaveJob = () => {
    addToLocalStorage("savedJobs", job);
    toast.success("Job saved successfully!", { position: "top-right" });
  };

  const handleApplyJob = () => {
    addToLocalStorage("appliedJobs", job);
    window.open(job.url, "_blank");
    toast.info("Redirecting to job application...", { position: "top-right" });
  };

  if (loading) return <Loader />;
  if (error) return <p className="error">{error}</p>;

  return (
    <section className="job-details-container">
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Back to Jobs
      </button>

      <div className="job-details-card">
        <h2 className="job-title">{job.title}</h2>
        <p className="company-name">{job.company_name}</p>
        <p className="job-location">
          Location: {job.candidate_required_location}
        </p>
        <p className="job-type">Job Type: {job.job_type}</p>
        <p className="job-publication">
          Published: {new Date(job.publication_date).toLocaleDateString()}
        </p>

        <div
          className="job-description"
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(job.description, {
              ADD_TAGS: ["h2", "h3", "b", "p"],
            }),
          }}
        />

        <div className="job-buttons">
          <button className="apply-btn" onClick={handleApplyJob}>
            Apply Now
          </button>
          <button className="apply-btn save-btn" onClick={handleSaveJob}>
            Save Job
          </button>
        </div>
      </div>

      {/* ✅ Toast Container */}
      <ToastContainer />
    </section>
  );
};

export default JobDetails;
