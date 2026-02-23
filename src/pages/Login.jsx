import { useState } from "react";
import { loginUser } from "../api/authApi";
import { useAuth } from "../context/authContext";
import { useNavigate, Link } from "react-router-dom";
import { successToast, errorToast } from "../utils/toast";
import { setUser as setAuthUser } from "../store/slices/authSlice";
import { useDispatch } from "react-redux";
import Button from "../components/button";
const Login = () => {

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  const [loading, setLoading] = useState(false);


  const { setUser: setContextUser } = useAuth();
  const dispatch = useDispatch();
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
      const data = await loginUser(formData);
      setContextUser(data);
      dispatch(setAuthUser(data));
      successToast("Login successful!");
      navigate("/dashboard");
    } catch (error) {
      errorToast(error.response?.data?.message || "Login failed");
    }
    finally{
      setLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="auth-grid">
        <section className="auth-hero fade-in">
          <span className="auth-eyebrow">Creator Junction</span>
          <h1 className="auth-title">Welcome back to your creative vault.</h1>
          <p className="auth-sub">
            Store, publish, and ship assets with a workspace designed for
            creators who move fast.
          </p>
          <div className="auth-metrics">
            <div>
              <span className="metric-value">48K</span>
              <span className="metric-label">assets shared</span>
            </div>
            <div>
              <span className="metric-value">97%</span>
              <span className="metric-label">creator retention</span>
            </div>
          </div>
        </section>

        <section className="surface-card auth-card fade-in">
          <h2 className="auth-card-title">Login</h2>
          <p className="auth-card-sub">Pick up where you left off.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
                placeholder="Your secure password"
                autoComplete="current-password"
                onChange={handleChange}
                className="input-field"
              />
            </div>

            <Button type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </Button>
          </form>

          <p className="auth-card-sub mt-6">
            Don't have account?{" "}
            <Link to="/signup" className="text-link">
              Signup
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
};

export default Login;