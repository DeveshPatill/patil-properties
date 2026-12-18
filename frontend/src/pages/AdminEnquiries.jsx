
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  ArrowLeft,
  RefreshCw,
  LogOut,
  Search,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  MessageSquare,
  UserRound,
  Filter,
} from "lucide-react";

import api from "../services/api";
import "./AdminEnquiries.css";

function AdminEnquiries() {
  const navigate = useNavigate();

  const token = sessionStorage.getItem("admin_token");

  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const handleLogout = () => {
    sessionStorage.removeItem("admin_token");
    sessionStorage.removeItem("admin_data");
    navigate("/admin/login");
  };

  const fetchEnquiries = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/enquiries", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setEnquiries(response.data.enquiries || []);
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to load customer enquiries."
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

    fetchEnquiries();
  }, []);

  const handleStatusChange = async (enquiryId, newStatus) => {
    try {
      setUpdatingId(enquiryId);
      setError("");
      setMessage("");

      const response = await api.patch(
        `/admin/enquiries/${enquiryId}`,
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setEnquiries((previous) =>
        previous.map((item) =>
          item.id === enquiryId
            ? { ...item, ...response.data.enquiry }
            : item
        )
      );

      setMessage(
        `Enquiry #${enquiryId} updated to ${newStatus}.`
      );
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to update enquiry status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((enquiry) => {
      const matchesFilter =
        filter === "all" || enquiry.status === filter;

      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        [
          enquiry.name,
          enquiry.email,
          enquiry.phone,
          enquiry.requirement,
          enquiry.property?.title,
          enquiry.property?.location,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(searchText)
          );

      return matchesFilter && matchesSearch;
    });
  }, [enquiries, filter, search]);

  const counts = {
    all: enquiries.length,
    new: enquiries.filter((item) => item.status === "new").length,
    contacted: enquiries.filter(
      (item) => item.status === "contacted"
    ).length,
    closed: enquiries.filter(
      (item) => item.status === "closed"
    ).length,
  };

  return (
    <div className="admin-enquiries">

      <header className="ae-header">
        <div className="ae-header-inner">
          <div className="ae-brand">
            <Building2 size={29} />
            <div>
              <h1>PATIL PROPERTIES</h1>
              <p>ADMINISTRATION PORTAL</p>
            </div>
          </div>

          <div className="ae-header-actions">
            <button
              className="ae-back-button"
              onClick={() => navigate("/admin/dashboard")}
            >
              <ArrowLeft size={17} />
              Dashboard
            </button>

            <button
              className="ae-logout-button"
              onClick={handleLogout}
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="ae-main">

        <section className="ae-heading">
          <div>
            <p className="ae-eyebrow">CUSTOMER MANAGEMENT</p>
            <h2>Customer Enquiries</h2>
            <p>
              Review customer requests and manage their enquiry status.
            </p>
          </div>

          <button
            className="ae-refresh-button"
            onClick={fetchEnquiries}
            disabled={loading}
          >
            <RefreshCw
              size={17}
              className={loading ? "ae-spinning" : ""}
            />
            Refresh
          </button>
        </section>

        <section className="ae-stats-grid">
          <article className="ae-stat-card">
            <span>Total Enquiries</span>
            <strong>{counts.all}</strong>
            <MessageSquare size={22} />
          </article>

          <article className="ae-stat-card">
            <span>New Enquiries</span>
            <strong>{counts.new}</strong>
            <span className="ae-stat-dot ae-dot-new" />
          </article>

          <article className="ae-stat-card">
            <span>Contacted</span>
            <strong>{counts.contacted}</strong>
            <span className="ae-stat-dot ae-dot-contacted" />
          </article>

          <article className="ae-stat-card">
            <span>Closed</span>
            <strong>{counts.closed}</strong>
            <span className="ae-stat-dot ae-dot-closed" />
          </article>
        </section>

        <section className="ae-toolbar">
          <div className="ae-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search name, email, phone or property..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="ae-filter">
            <Filter size={17} />
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="all">All Enquiries</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </section>

        {message && (
          <div className="ae-success">
            {message}
          </div>
        )}

        {error && (
          <div className="ae-error">
            {error}
            <button onClick={fetchEnquiries}>Try Again</button>
          </div>
        )}

        {loading ? (
          <div className="ae-state">
            <RefreshCw size={23} className="ae-spinning" />
            <p>Loading customer enquiries...</p>
          </div>
        ) : (
          <section className="ae-list-section">
            <div className="ae-list-heading">
              <h3>Enquiry Records</h3>
              <span>{filteredEnquiries.length} records found</span>
            </div>

            {filteredEnquiries.length === 0 ? (
              <div className="ae-empty">
                <MessageSquare size={35} />
                <h3>No enquiries found</h3>
                <p>Try changing your search or status filter.</p>
              </div>
            ) : (
              <div className="ae-enquiry-list">
                {filteredEnquiries.map((enquiry) => (
                  <article
                    className="ae-enquiry-card"
                    key={enquiry.id}
                  >
                    <div className="ae-card-top">
                      <div className="ae-customer">
                        <div className="ae-avatar">
                          <UserRound size={22} />
                        </div>

                        <div>
                          <h3>{enquiry.name}</h3>
                          <span>Enquiry #{enquiry.id}</span>
                        </div>
                      </div>

                      <span
                        className={`ae-status ae-status-${enquiry.status}`}
                      >
                        {enquiry.status}
                      </span>
                    </div>

                    <div className="ae-contact-grid">
                      <div>
                        <Mail size={16} />
                        <span>{enquiry.email}</span>
                      </div>

                      <div>
                        <Phone size={16} />
                        <span>{enquiry.phone}</span>
                      </div>

                      <div>
                        <CalendarDays size={16} />
                        <span>
                          {new Date(
                            enquiry.created_at
                          ).toLocaleString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="ae-requirement">
                      <span>Requirement</span>
                      <strong>
                        {enquiry.requirement || "Not specified"}
                      </strong>
                    </div>

                    <div className="ae-message">
                      <span>Customer Message</span>
                      <p>
                        {enquiry.message || "No message provided."}
                      </p>
                    </div>

                    <div className="ae-property">
                      <MapPin size={17} />
                      <div>
                        <span>Interested Property</span>
                        <strong>
                          {enquiry.property?.title ||
                            "General enquiry"}
                        </strong>
                        {enquiry.property?.location && (
                          <small>
                            {enquiry.property.location}
                          </small>
                        )}
                      </div>
                    </div>

                    <div className="ae-card-footer">
                      <label htmlFor={`status-${enquiry.id}`}>
                        Update Status
                      </label>

                      <select
                        id={`status-${enquiry.id}`}
                        value={enquiry.status}
                        disabled={updatingId === enquiry.id}
                        onChange={(event) =>
                          handleStatusChange(
                            enquiry.id,
                            event.target.value
                          )
                        }
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="closed">Closed</option>
                      </select>

                      {updatingId === enquiry.id && (
                        <span className="ae-updating">
                          Saving...
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default AdminEnquiries;
