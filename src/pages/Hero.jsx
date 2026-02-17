import React, { useState, useEffect } from "react";
import "../styles/Hero.css";
import { useNavigate } from "react-router-dom";

const slides = [
  {
    img: "https://www.livecareer.com/lcapp/uploads/2020/09/job-search-activities.jpg",
    title: "Welcome to JobsHub!",
    tagline: "Discover thousands of opportunities across industries."
  },
  {
    img: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?fm=jpg&q=60&w=3000",
    title: "Your Dream Job Awaits",
    tagline: "Browse jobs, find roles that match your skills and career goals."
  },
  {
    img: "https://images.unsplash.com/photo-1556740749-887f6717d7e4?fm=jpg&q=60&w=3000",
    title: "Take the Next Step",
    tagline: "Apply directly or save jobs to review later."
  }
];

const Hero = () => {
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <header className="hero">
      {slides.map((slide, index) => (
        <div
          key={index}
          className={`hero-slide ${index === current ? "active" : ""}`}
          style={{ backgroundImage: `url(${slide.img})` }}
        ></div>
      ))}

      <div className="hero-overlay">
        <h1 className="hero-title">{slides[current].title}</h1>
        <p className="hero-tagline">{slides[current].tagline}</p>
        <button
          className="hero-btn"
          onClick={() => navigate("/jobs")}
        >
          Browse Jobs
        </button>
      </div>

      <div className="hero-dots">
        {slides.map((_, index) => (
          <span
            key={index}
            className={`dot ${index === current ? "active" : ""}`}
            onClick={() => setCurrent(index)}
          ></span>
        ))}
      </div>
    </header>
  );
};

export default Hero;
