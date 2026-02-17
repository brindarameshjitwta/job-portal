import React from "react";
import "../styles/AboutUs.css";
import aboutImage from "../assets/job-portal-about.jpg"; 

const AboutUs = ({ onJobsClick }) => {
  return (
    <section className="about-container" id="about">
      <div className="about-content">
        <h2 className="about-title">Welcome to JobsHub</h2>
        <p className="about-text">
          JobsHub is your trusted partner in finding the perfect career opportunity. 
          We connect talented professionals with top companies across industries, 
          empowering you to explore, apply, and grow in roles that match your skills 
          and aspirations.
        </p>
        
      </div>
      <div className="about-img">
        <img src={aboutImage} alt="Job Portal Illustration" />
      </div>
    </section>
  );
};

export default AboutUs;
