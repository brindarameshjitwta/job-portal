import React, { useState, useEffect } from "react";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import Loader from "../components/Loader";
import "../styles/Profile.css";



// -----------------------------
// Main Profile Component
// -----------------------------
const Profile = () => {
  const auth = getAuth();
  const [userAuth, setUserAuth] = useState(null);
  const [loading, setLoading] = useState(true);

  const [resumeFile, setResumeFile] = useState(null);
  const [resumeURL, setResumeURL] = useState(null);
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [viewedJobs, setViewedJobs] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("");

  // -----------------------------
  // Job Recommendation Function
  // -----------------------------
  const generateRecommendations = async (applied, viewed) => {
    const keywords = [
      ...applied.map((job) => job.category || job.title),
      ...viewed.map((job) => job.category || job.title),
    ]
      .map((k) => k.toLowerCase())
      .slice(-5);

    try {
      const res = await fetch("https://remotive.com/api/remote-jobs");
      const data = await res.json();
      const allJobs = data.jobs;

      const recommended = allJobs.filter((job) =>
        keywords.some(
          (kw) =>
            job.title.toLowerCase().includes(kw) ||
            job.category.toLowerCase().includes(kw)
        )
      );

      setRecommendedJobs(recommended.slice(0, 10));
    } catch (error) {
      console.error("Failed to fetch recommended jobs:", error);
    }
  };

  // -----------------------------
// Weekly Analytics Computation
// -----------------------------
const getWeeklyData = (jobs) => {
  // Create array for 7 days (Sun-Sat)
  const week = Array(7).fill(0);
  
  jobs.forEach((job) => {
    // Assume job.date is stored in localStorage when applied/viewed
    // Example: job.date = "2025-09-21T10:00:00.000Z"
    const date = job.date ? new Date(job.date) : null;
    if (date) {
      const day = date.getDay(); // 0 = Sunday, 6 = Saturday
      week[day] += 1;
    }
  });

  return week;
};

const weeklyApplied = getWeeklyData(appliedJobs);
const weeklyViewed = getWeeklyData(viewedJobs);

  // -----------------------------
  // Firebase Auth Listener
  // -----------------------------
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUserAuth(user);
      setLoading(false);

      if (user) {
        const appliedKey = `appliedJobs_${user.uid}`;
        const viewedKey = `viewedJobs_${user.uid}`;
        const resumeKey = `resume_${user.uid}`;

        const applied = JSON.parse(localStorage.getItem(appliedKey)) || [];
        const viewed = JSON.parse(localStorage.getItem(viewedKey)) || [];

        setAppliedJobs(applied);
        setViewedJobs(viewed);

        const savedResume = JSON.parse(localStorage.getItem(resumeKey));
        if (savedResume) {
          setResumeFile({ name: savedResume.name });
          setResumeURL(savedResume.data);
        }

        generateRecommendations(applied, viewed);
      }
    });

    return () => unsubscribe();
  }, [auth]);

  // -----------------------------
  // Resume Upload
  // -----------------------------
  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const base64 = await fileToBase64(file);
    const resumeKey = `resume_${userAuth.uid}`;
    localStorage.setItem(
      resumeKey,
      JSON.stringify({ name: file.name, data: base64 })
    );

    setResumeFile(file);
    setResumeURL(base64);
  };

  // -----------------------------
  // Section toggle
  // -----------------------------
  const toggleSection = (e) => {
    e.currentTarget.parentElement.classList.toggle("collapsed");
  };

  // -----------------------------
  // Filtered Job Lists
  // -----------------------------
  const filterJobs = (jobs) =>
    jobs.filter(
      (job) =>
        (job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.candidate_required_location
            .toLowerCase()
            .includes(searchTerm.toLowerCase())) &&
        (filterCategory ? job.category === filterCategory : true)
    );

  const allCategories = [
    ...new Set([
      ...appliedJobs.map((j) => j.category),
      ...viewedJobs.map((j) => j.category),
      ...recommendedJobs.map((j) => j.category),
    ]),
  ].filter(Boolean);

  if (loading) return <Loader />;
  if (!userAuth) return <p>Please login to view your profile.</p>;

  const displayName = userAuth.displayName || "User";
  const email = userAuth.email;
  const avatar = userAuth.photoURL || "https://i.pravatar.cc/150?img=12";

  return (
    
    <section className="alt-profile-wrapper">
      {/* ---------------- Weekly Analytics ---------------- */}
<div className="analytics-section">
  <h3>📊 Weekly Activity</h3>
  <div className="weekly-charts">
    <div className="chart">
      <h4>Applied Jobs</h4>
      <div className="bars">
        {weeklyApplied.map((count, idx) => (
          <div key={idx} className="bar-wrapper">
            <div
              className="bar applied"
              style={{ height: `${count * 20}px` }}
              title={`${count} applied`}
            />
            <span className="day">{["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][idx]}</span>
          </div>
        ))}
      </div>
    </div>

    <div className="chart">
      <h4>Viewed Jobs</h4>
      <div className="bars">
        {weeklyViewed.map((count, idx) => (
          <div key={idx} className="bar-wrapper">
            <div
              className="bar viewed"
              style={{ height: `${count * 20}px` }}
              title={`${count} viewed`}
            />
            <span className="day">{["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][idx]}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
</div>

      {/* Hero Section */}
      <div className="profile-hero">
        <div className="hero-content">
          <img src={avatar} alt="Profile" className="hero-avatar" />
          <div>
            <h2 className="hero-name">{displayName}</h2>
            <p className="hero-email">{email}</p>
            {resumeURL ? (
              <>
                <a
                  href={resumeURL}
                  download={resumeFile?.name || "resume.pdf"}
                  className="btn btn-primary"
                  style={{ marginRight: "0.5rem" }}
                >
                  Download Resume
                </a>
                <label className="btn upload-btn">
                  Change Resume
                  <input type="file" hidden onChange={handleResumeUpload} />
                </label>
              </>
            ) : (
              <label className="btn upload-btn">
                Upload Resume
                <input type="file" hidden onChange={handleResumeUpload} />
              </label>
            )}
          </div>
        </div>
      </div>


      {/* Common Search & Filter */}
      <div className="jobs-filter-bar">
        <input
          type="text"
          placeholder="Search by title, company, location..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {allCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Job Sections */}
      <div className="profile-main">
        <div className="right-column">
          {/** Recommended Jobs */}
          <div className="jobs-section collapsed">
            <h3 onClick={toggleSection}>
              💡 Jobs Recommended for You ({filterJobs(recommendedJobs).length}){" "}
              <span className="arrow">▶</span>
            </h3>
            <div className="jobs-grid">
              {filterJobs(recommendedJobs).length
                ? filterJobs(recommendedJobs).map((job) => (
                    <div key={job.id} className="job-card">
                      <h4>{job.title}</h4>
                      <p className="company">{job.company_name}</p>
                      <p className="location">{job.candidate_required_location}</p>
                      <a
                        href={job.url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-view"
                      >
                        View Job
                      </a>
                    </div>
                  ))
                : <p className="empty-msg">No recommendations match your criteria.</p>}
            </div>
          </div>

          {/** Applied Jobs */}
          <div className="jobs-section collapsed">
            <h3 onClick={toggleSection}>
              ✅ Applied Jobs ({filterJobs(appliedJobs).length}){" "}
              <span className="arrow">▶</span>
            </h3>
            <div className="jobs-grid">
              {filterJobs(appliedJobs).length
                ? filterJobs(appliedJobs).map((job) => (
                    <div key={job.id} className="job-card">
                      <h4>{job.title}</h4>
                      <p className="company">{job.company_name}</p>
                      <p className="location">{job.candidate_required_location}</p>
                      <a
                        href={job.url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-view"
                      >
                        View Job
                      </a>
                    </div>
                  ))
                : <p className="empty-msg">No applied jobs match your criteria.</p>}
            </div>
          </div>

          {/** Viewed Jobs */}
          <div className="jobs-section collapsed">
            <h3 onClick={toggleSection}>
              👀 Viewed Jobs ({filterJobs(viewedJobs).length}){" "}
              <span className="arrow">▶</span>
            </h3>
            <div className="jobs-grid">
              {filterJobs(viewedJobs).length
                ? filterJobs(viewedJobs).map((job) => (
                    <div key={job.id} className="job-card">
                      <h4>{job.title}</h4>
                      <p className="company">{job.company_name}</p>
                      <p className="location">{job.candidate_required_location}</p>
                      <a
                        href={job.url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-view"
                      >
                        View Job
                      </a>
                    </div>
                  ))
                : <p className="empty-msg">No viewed jobs match your criteria.</p>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Profile;
