// src/pages/Login.jsx
import React, { useState, useContext } from "react";
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { auth, provider } from "../firebase";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../styles/Login.css";
import illustration from "../assets/job-portal-illustration.png";
import { AuthContext } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { setUser } = useContext(AuthContext);

  // State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const showError = (err) => {
    console.error(err);
    if (err && err.code) setMessage(`${err.code}: ${err.message}`);
    else setMessage(String(err));
  };

  // ---------- Google Login ----------
  const handleGoogleLogin = async () => {
    setMessage(null);
    if (loading) return;
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, provider);
      localStorage.setItem("user", JSON.stringify(result.user));
      setUser(result.user); // update context
      toast.success("✅ Logged in successfully!");
      setTimeout(() => navigate("/home"), 1500);
    } catch (err) {
      showError(err);
    } finally {
      setLoading(false);
    }
  };

  // ---------- Email Login ----------
  const handleEmailLogin = async () => {
    setMessage(null);
    if (!email || !password) return setMessage("Please enter email & password.");
    setLoading(true);
    try {
      const res = await signInWithEmailAndPassword(auth, email, password);
      localStorage.setItem("user", JSON.stringify(res.user));
      setUser(res.user); // update context
      toast.success("✅ Login successful!");
      setTimeout(() => navigate("/home"), 1500);
    } catch (err) {
      showError(err);
    } finally {
      setLoading(false);
    }
  };

  // ---------- Email Signup ----------
  const handleSignup = async () => {
    setMessage(null);
    if (!email || !password) return setMessage("Please enter email & password.");
    if (password.length < 6) return setMessage("Password must be 6+ characters.");
    setLoading(true);
    try {
      const res = await createUserWithEmailAndPassword(auth, email, password);
      localStorage.setItem("user", JSON.stringify(res.user));
      setUser(res.user); // update context
      toast.success("🎉 Account created successfully!");
      setTimeout(() => navigate("/home"), 1500);
    } catch (err) {
      showError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="login-section">
      <img src={illustration} alt="Job Portal Illustration" className="login-illustration" />

      <div className="login-card">
        <h2 className="login-title">Login</h2>
        <p className="login-subtitle">
          Choose a method to continue to <strong>JobPortal</strong>
        </p>

        {/* Email / Password */}
        <div className="email-login">
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            placeholder="Email"
          />
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            placeholder="Password"
          />
          <button onClick={handleEmailLogin} disabled={loading}>
            Login with Email
          </button>
          <button onClick={handleSignup} className="secondary-btn" disabled={loading}>
            Sign Up
          </button>
        </div>

        {/* Divider */}
        <div className="divider">
          <span>or</span>
        </div>

        {/* Google */}
        <button className="google-btn" onClick={handleGoogleLogin} disabled={loading}>
          <img
            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
            alt="Google"
          />
          {loading ? "Please wait..." : "Continue with Google"}
        </button>

        {/* Error Message */}
        {message && <p style={{ marginTop: 12, color: "#b22222" }}>{message}</p>}
      </div>

      {/* Toast container */}
      <ToastContainer position="top-center" autoClose={1500} />
    </section>
  );
};

export default Login;
