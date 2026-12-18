import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  LayoutDashboard,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  UserRound,
  CalendarDays,
  MessageSquare,
} from "lucide-react";

import api from "../services/api";
import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("admin_token");

  const handleLogout = () => {
    sessionStorage.removeItem("admin_token");
    sessionStorage.removeItem("admin_data");
    navigate("/admin/login");
  };

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/profile", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setAdmin(response.data.admin);
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to load admin profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/admin/login");
      return;
    }

    fetchProfile();
  }, []);

  return (
    <div className="admin-dashboard">

      {/* HEADER */}
      <header className="admin-header">
        <div className="admin-header-inner">

          <div className="admin-brand">
            <div className="admin-brand-icon">
              <Building2 size={29} />
            </div>

            <div>
              <h1>PATIL PROPERTIES</h1>
              <p>ADMINISTRATION PORTAL</p>
            </div>
          </div>

          <button
            className="admin-logout-button"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            <span>Logout</span>
          </button>

        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="admin-main">

        <section className="admin-welcome">
          <div className="admin-welcome-icon">
            <LayoutDashboard size={25} />
          </div>

          <div>
            <p className="admin-eyebrow">OVERVIEW</p>
            <h2>Admin Dashboard</h2>
            <p className="admin-subtitle">
              Welcome to your property management workspace.
            </p>
          </div>
        </section>

                <section className="admin-management-action">
          <div>
            <h3>Property Management</h3>
            <p>Add, edit, delete and manage your property listings.</p>
          </div>

          <button
            onClick={() => navigate("/admin/properties")}
          >
            <Building2 size={17} />
            Manage Properties
          </button>
        </section>

        {/* Customer Enquiry Management */}
<section className="admin-management-action">
  <div>
    <h3>Customer Enquiry Management</h3>
    <p>View customer enquiries and manage their status.</p>
  </div>

  <button
    onClick={() => navigate("/admin/enquiries")}
  >
    <MessageSquare size={17} />
    Manage Enquiries
  </button>
</section>

        {loading && (
          <div className="admin-state">
            <RefreshCw size={22} className="admin-spinner" />
            <p>Loading your dashboard...</p>
          </div>
        )}

        {error && (
          <div className="admin-error">
            <p>{error}</p>

            <button onClick={fetchProfile}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && admin && (
          <>
            {/* INFORMATION CARDS */}
            <section className="admin-info-grid">

              <article className="admin-info-card">
                <div className="admin-card-top">
                  <div className="admin-card-icon">
                    <ShieldCheck size={24} />
                  </div>

                  <span className="admin-status-pill">
                    Active
                  </span>
                </div>

                <p className="admin-card-label">
                  Account Status
                </p>

                <h3>Authenticated</h3>

                <p className="admin-card-description">
                  Your administrator session is verified.
                </p>
              </article>

              <article className="admin-info-card">
                <div className="admin-card-top">
                  <div className="admin-card-icon">
                    <Mail size={24} />
                  </div>
                </div>

                <p className="admin-card-label">
                  Administrator Email
                </p>

                <h3 className="admin-email-value">
                  {admin.email}
                </h3>

                <p className="admin-card-description">
                  Registered admin account.
                </p>
              </article>

            </section>

            {/* PROFILE */}
            <section className="admin-profile-card">

              <div className="admin-profile-heading">
                <div className="admin-profile-heading-icon">
                  <UserRound size={22} />
                </div>

                <div>
                  <h3>Administrator Profile</h3>
                  <p>Your account information</p>
                </div>
              </div>

              <div className="admin-profile-grid">

                <div className="admin-profile-item">
                  <span>Admin ID</span>
                  <strong>#{admin.id}</strong>
                </div>

                <div className="admin-profile-item">
                  <span>Username</span>
                  <strong>{admin.username}</strong>
                </div>

                <div className="admin-profile-item">
                  <span>Email Address</span>
                  <strong>{admin.email}</strong>
                </div>

                <div className="admin-profile-item">
                  <span>Account Created</span>
                  <strong>
                    <CalendarDays size={16} />
                    {new Date(
                      admin.created_at
                    ).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </strong>
                </div>

              </div>

              <div className="admin-profile-footer">
                <ShieldCheck size={17} />
                <span>
                  Profile information retrieved securely from the backend.
                </span>
              </div>

            </section>
          </>
        )}

      </main>
    </div>
  );
}

export default AdminDashboard;