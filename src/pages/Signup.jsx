import { useState } from "react";
import { sendOtp } from "../api/authApi";
import { useNavigate } from "react-router-dom";
import { successToast, errorToast } from "../utils/toast";
import Button from "../components/button";

const Signup = () => {
  console.log("Signup component re render")
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await sendOtp({ email: formData.email });
      successToast("OTP sent to your email");

      navigate("/verify-otp", {
        state: formData
      });

    } catch (error) {
      errorToast(error.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="auth-grid">
        <section className="auth-hero fade-in">
          <span className="auth-eyebrow">Start a studio</span>
          <h1 className="auth-title">Launch your creator profile in minutes.</h1>
          <p className="auth-sub">
            Build a portfolio, manage assets, and decide what stays private or
            ships public.
          </p>
          <div className="auth-metrics">
            <div>
              <span className="metric-value">5 min</span>
              <span className="metric-label">setup time</span>
            </div>
            <div>
              <span className="metric-value">24/7</span>
              <span className="metric-label">secure storage</span>
            </div>
          </div>
        </section>

        <section className="surface-card auth-card fade-in">
          <h2 className="auth-card-title">Create Account</h2>
          <p className="auth-card-sub">We will email your one-time code.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="input-label">Name</label>
              <input
                name="name"
                placeholder="Your full name"
                autoComplete="name"
                onChange={handleChange}
                className="input-field"
              />
            </div>

            <div>
              <label className="input-label">Email</label>
              <input
                name="email"
                placeholder="you@example.com"
                autoComplete="email"
                onChange={handleChange}
                className="input-field"
              />
            </div>

            <div>
              <label className="input-label">Password</label>
              <input
                name="password"
                type="password"
                placeholder="Create a secure password"
                autoComplete="new-password"
                onChange={handleChange}
                className="input-field"
              />
            </div>

            <Button type="submit" disabled={loading}>
              {loading ? "Sending OTP..." : "Send OTP"}
            </Button>
          </form>
        </section>
      </div>
    </div>
  );
};

export default Signup;