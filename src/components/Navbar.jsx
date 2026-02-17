import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import "../styles/Navbar.css";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const toggleMenu = () => setIsOpen(!isOpen);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="logo" onClick={() => navigate("/")}>💼 JobsHub</div>

        <ul className={`nav-links ${isOpen ? "active" : ""}`}>
          {user ? (
            <>
              <li><Link to="/home" onClick={() => setIsOpen(false)}>Home</Link></li>
              <li><Link to="/jobs" onClick={() => setIsOpen(false)}>Jobs</Link></li>
              <li><Link to="/saved" onClick={() => setIsOpen(false)}>Saved Jobs</Link></li>
              <li><Link to="/profile" onClick={() => setIsOpen(false)}>Profile</Link></li>
              <li><button onClick={handleLogout} className="logout-btn">Logout</button></li>
            </>
          ) : (
            <li><Link to="/login" onClick={() => setIsOpen(false)}>Login</Link></li>
          )}
        </ul>

        <button className={`hamburger ${isOpen ? "open" : ""}`} onClick={toggleMenu}>
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
