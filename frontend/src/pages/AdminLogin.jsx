import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Building2, Lock, User, ArrowLeft } from "lucide-react";

import api from "../services/api";
import "./AdminLogin.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await api.post("/admin/login", {
        identifier,
        password,
      });

      if (response.data.success) {
        sessionStorage.setItem(
          "admin_token",
          response.data.access_token
        );

        sessionStorage.setItem(
          "admin_data",
          JSON.stringify(response.data.admin)
        );

        navigate("/admin/dashboard");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-page">
      <div className="admin-login-card">

        <Link to="/" className="admin-back-link">
          <ArrowLeft size={18} />
          Back to Website
        </Link>

        <div className="admin-login-brand">
          <Building2 size={38} />
          <h1>PATIL PROPERTIES</h1>
          <p>ADMINISTRATION PORTAL</p>
        </div>

        <div className="admin-login-heading">
          <h2>Welcome Back</h2>
          <p>Sign in to manage your properties and enquiries.</p>
        </div>

        <form onSubmit={handleSubmit}>

          <label htmlFor="identifier">
            Username or Email
          </label>

          <div className="admin-input-wrapper">
            <User size={18} />
            <input
              id="identifier"
              type="text"
              placeholder="Enter username or email"
              value={identifier}
              onChange={(event) =>
                setIdentifier(event.target.value)
              }
              required
            />
          </div>

          <label htmlFor="password">
            Password
          </label>

          <div className="admin-input-wrapper">
            <Lock size={18} />
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              required
            />
          </div>

          {error && (
            <p className="admin-login-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="admin-login-button"
            disabled={loading}
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>

        </form>

        <p className="admin-login-footer">
          Secure Admin Access
        </p>

      </div>
    </main>
  );
}

export default AdminLogin;