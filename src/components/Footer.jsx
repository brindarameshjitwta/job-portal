import React from "react";
import "../styles/Footer.css";
import { FaFacebookF, FaTwitter, FaLinkedinIn, FaInstagram } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-wrapper">
        {/* About Section */}
        <div className="footer-column footer-about">
          <h3>JobFinder</h3>
          <p>
            Connecting talented professionals with top companies worldwide. 
            Explore, apply, and land your dream job with ease.
          </p>
        </div>

        {/* Quick Links */}
        <div className="footer-column footer-links">
          <h4>Quick Links</h4>
          <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/jobs">Jobs</a></li>
            <li><a href="/saved">Saved Jobs</a></li>
            <li><a href="/profile">Profile</a></li>
          </ul>
        </div>

        {/* Contact / Social */}
        <div className="footer-column footer-contact">
          <h4>Follow Us</h4>
          <div className="footer-social">
            <a href="#"><FaFacebookF /></a>
            <a href="#"><FaTwitter /></a>
            <a href="#"><FaLinkedinIn /></a>
            <a href="#"><FaInstagram /></a>
          </div>
          <p className="footer-email">support@jobfinder.com</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2025 JobFinder. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
