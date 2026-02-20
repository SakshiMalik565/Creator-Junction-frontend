import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { verifyOtp } from "../api/authApi";
import { useAuth } from "../context/authContext";
import { successToast, errorToast } from "../utils/toast";
import Button from "../components/button";

const VerifyOtp = () => {

  const location = useLocation();
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const formData = location.state;

  if (!formData) {
    navigate("/signup");
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = await verifyOtp({
        ...formData,
        otp
      });

      setUser(data);
      successToast("Account created successfully!");

      navigate("/dashboard");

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
          <span className="auth-eyebrow">Almost there</span>
          <h1 className="auth-title">Verify once. Create forever.</h1>
          <p className="auth-sub">
            Your one-time code is waiting in your inbox. Enter it to unlock
            your studio.
          </p>
        </section>

        <section className="surface-card auth-card fade-in">
          <h2 className="auth-card-title">Verify OTP</h2>
          <p className="auth-card-sub">Enter the 6-digit code we emailed.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="input-label">One-time code</label>
              <input
                placeholder="000000"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="input-field text-center tracking-[0.5em]"
              />
            </div>

            <Button type="submit" disabled={loading}>
              {loading ? "Verifying..." : "Verify"}
            </Button>
          </form>
        </section>
      </div>
    </div>
  );
};

export default VerifyOtp;