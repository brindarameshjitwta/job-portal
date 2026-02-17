import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/JobCard.css";

const JobCard = ({ job }) => {
  const navigate = useNavigate();

  const handleViewDetails = () => {
    // Navigate to the job details page using the job ID
    navigate(`/jobs/${job.id}`);
  };

  return (
<div className="jobs-card">
  <h3 className="title">{job.title}</h3>
  <p className="company">{job.company_name}</p>
  <p className="location">{job.candidate_required_location}</p>
  <span className="type">{job.job_type}</span>

  {/* Optional Remote badge */}
  {job.job_type.toLowerCase() === "remote" && (
    <span className="remote-badge">Remote</span>
  )}

  <button className="apply" onClick={handleViewDetails}>
    View Job Details
  </button>
</div>

  );
};

export default JobCard;
