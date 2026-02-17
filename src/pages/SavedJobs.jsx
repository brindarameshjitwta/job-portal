import React, { useEffect, useState } from "react";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import "../styles/Jobs.css";
import Loader from "../components/Loader";

const SavedJobs = () => {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null); // ✅ track user from auth state

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser); // set user when auth state ready
    });
    return () => unsubscribe();
  }, []);

  const storageKey = user ? `savedJobs_${user.uid || user.email}` : null;

  // Load saved jobs whenever user changes
  useEffect(() => {
    if (user && storageKey) {
      const jobs = JSON.parse(localStorage.getItem(storageKey)) || [];
      setSavedJobs(jobs);
    }
    setLoading(false);
  }, [user, storageKey]);

  const handleRemoveJob = (jobId) => {
    const updatedJobs = savedJobs.filter((job) => job.id !== jobId);
    setSavedJobs(updatedJobs);
    localStorage.setItem(storageKey, JSON.stringify(updatedJobs));
  };

  if (!user && !loading) {
    return (
      <p style={{ textAlign: "center", marginTop: "2rem" }}>
        Please log in to view your saved jobs.
      </p>
    );
  }

  if (loading) return <Loader />;

  if (savedJobs.length === 0) {
    return (
      <p
        style={{
          textAlign: "center",
          marginTop: "2rem",
          fontFamily: "Poppins",
          color: "#007BFF",
        }}
      >
        No saved jobs yet.
      </p>
    );
  }

  return (
    <section className="jobs-container">
      <h2 className="jobs-title">Saved Jobs</h2>
      <div className="jobs-list">
        {savedJobs.map((job) => (
          <div key={job.id} className="jobs-card" style={{ position: "relative" }}>
            <span
              onClick={() => handleRemoveJob(job.id)}
              style={{
                position: "absolute",
                top: "10px",
                right: "10px",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "18px",
                color: "#ff4d4f",
              }}
              title="Remove Job"
            >
              ×
            </span>

            <h3 className="title">{job.title}</h3>
            <p className="company">{job.company_name}</p>
            <p className="location">{job.candidate_required_location}</p>
            <span className="type">{job.job_type}</span>

            <div
              style={{
                display: "flex",
                gap: "10px",
                marginTop: "0.8rem",
              }}
            >
              <a
                href={job.url}
                target="_blank"
                rel="noopener noreferrer"
                className="apply"
              >
                View Job Details
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default SavedJobs;
