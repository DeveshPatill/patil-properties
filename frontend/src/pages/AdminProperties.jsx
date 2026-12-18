
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  X,
  Save,
  LogOut,
} from "lucide-react";

import api from "../services/api";
import "./AdminProperties.css";

const emptyForm = {
  title: "",
  description: "",
  location: "",
  price: "",
  price_label: "",
  listing_type: "buy",
  status: "available",
  bedrooms: 0,
  bathrooms: 0,
  area_sqft: 0,
  image_url: "",
};

function AdminProperties() {
  const navigate = useNavigate();
  const token = sessionStorage.getItem("admin_token");

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const authHeaders = {
    Authorization: `Bearer ${token}`,
  };

  const handleLogout = () => {
    sessionStorage.removeItem("admin_token");
    sessionStorage.removeItem("admin_data");
    navigate("/admin/login");
  };

  const fetchProperties = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/properties", {
        headers: authHeaders,
      });

      setProperties(response.data.properties || []);
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to load properties."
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

    fetchProperties();
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
    setShowForm(true);
  };

  const openEditForm = (property) => {
    setEditingId(property.id);

    setForm({
      title: property.title || "",
      description: property.description || "",
      location: property.location || "",
      price: property.price ?? "",
      price_label: property.price_label || "",
      listing_type: property.listing_type || "buy",
      status: property.status || "available",
      bedrooms: property.bedrooms ?? 0,
      bathrooms: property.bathrooms ?? 0,
      area_sqft: property.area_sqft ?? 0,
      image_url: property.image_url || "",
    });

    setMessage("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        ...form,
        price: Number(form.price),
        bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms),
        area_sqft: Number(form.area_sqft),
      };

      if (
        !payload.title.trim() ||
        !payload.location.trim() ||
        !Number.isFinite(payload.price) ||
        payload.price <= 0
      ) {
        setError("Enter a valid title, location and price.");
        return;
      }

      if (editingId) {
        await api.patch(
          `/admin/properties/${editingId}`,
          payload,
          { headers: authHeaders }
        );

        setMessage("Property updated successfully.");
      } else {
        await api.post(
          "/admin/properties",
          payload,
          { headers: authHeaders }
        );

        setMessage("Property added successfully.");
      }

      closeForm();
      await fetchProperties();
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to save property. Please check the details."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (property) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${property.title}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await api.delete(
        `/admin/properties/${property.id}`,
        { headers: authHeaders }
      );

      setMessage("Property deleted successfully.");
      await fetchProperties();
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to delete property."
      );
    }
  };

  return (
    <div className="admin-properties-page">
      <header className="ap-header">
        <div className="ap-header-inner">
          <div className="ap-brand">
            <Building2 size={29} />
            <div>
              <h1>PATIL PROPERTIES</h1>
              <p>ADMINISTRATION PORTAL</p>
            </div>
          </div>

          <button className="ap-logout" onClick={handleLogout}>
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </header>

      <main className="ap-main">
        <button
          className="ap-back"
          onClick={() => navigate("/admin/dashboard")}
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>

        <section className="ap-heading">
          <div>
            <p className="ap-eyebrow">PROPERTY CONTROL</p>
            <h2>Manage Properties</h2>
            <p>View, add, update and remove property listings.</p>
          </div>

          <button className="ap-add-button" onClick={openAddForm}>
            <Plus size={18} />
            Add Property
          </button>
        </section>

        <section className="ap-summary">
          <div>
            <span>Total Properties</span>
            <strong>{properties.length}</strong>
          </div>
          <div>
            <span>Available</span>
            <strong>
              {properties.filter((p) => p.status === "available").length}
            </strong>
          </div>
          <div>
            <span>For Sale</span>
            <strong>
              {properties.filter((p) => p.listing_type === "buy").length}
            </strong>
          </div>
          <div>
            <span>For Rent</span>
            <strong>
              {properties.filter((p) => p.listing_type === "rent").length}
            </strong>
          </div>
        </section>

        {message && <div className="ap-success">{message}</div>}
        {error && <div className="ap-error">{error}</div>}

        {showForm && (
          <section className="ap-form-card">
            <div className="ap-form-heading">
              <div>
                <p className="ap-eyebrow">
                  {editingId ? "UPDATE LISTING" : "NEW LISTING"}
                </p>
                <h3>{editingId ? "Edit Property" : "Add Property"}</h3>
              </div>

              <button
                type="button"
                className="ap-close"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="ap-form-grid">
                <label>
                  Property Title *
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    required
                    maxLength={150}
                    placeholder="e.g. Luxury Apartment"
                  />
                </label>

                <label>
                  Location *
                  <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    required
                    maxLength={200}
                    placeholder="e.g. Bandra West, Mumbai"
                  />
                </label>

                <label>
                  Price (₹) *
                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    min="0.01"
                    step="0.01"
                    required
                    placeholder="28000000"
                  />
                </label>

                <label>
                  Display Price
                  <input
                    name="price_label"
                    value={form.price_label}
                    onChange={handleChange}
                    maxLength={50}
                    placeholder="₹2.8 Cr"
                  />
                </label>

                <label>
                  Listing Type *
                  <select
                    name="listing_type"
                    value={form.listing_type}
                    onChange={handleChange}
                  >
                    <option value="buy">Buy</option>
                    <option value="rent">Rent</option>
                  </select>
                </label>

                <label>
                  Status
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option value="available">Available</option>
                    <option value="sold">Sold</option>
                    <option value="rented">Rented</option>
                  </select>
                </label>

                <label>
                  Bedrooms
                  <input
                    type="number"
                    name="bedrooms"
                    value={form.bedrooms}
                    onChange={handleChange}
                    min="0"
                    step="1"
                  />
                </label>

                <label>
                  Bathrooms
                  <input
                    type="number"
                    name="bathrooms"
                    value={form.bathrooms}
                    onChange={handleChange}
                    min="0"
                    step="1"
                  />
                </label>

                <label>
                  Area (sq. ft.)
                  <input
                    type="number"
                    name="area_sqft"
                    value={form.area_sqft}
                    onChange={handleChange}
                    min="0"
                    step="1"
                  />
                </label>

                <label className="ap-full-width">
                  Image URL
                  <input
                    type="url"
                    name="image_url"
                    value={form.image_url}
                    onChange={handleChange}
                    placeholder="https://example.com/property.jpg"
                  />
                </label>

                <label className="ap-full-width">
                  Description
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows="4"
                    placeholder="Describe the property..."
                  />
                </label>
              </div>

              <div className="ap-form-actions">
                <button
                  type="button"
                  className="ap-cancel-button"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="ap-save-button"
                  disabled={saving}
                >
                  <Save size={17} />
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Property"
                      : "Save Property"}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="ap-list-card">
          <div className="ap-list-heading">
            <div>
              <h3>Property Listings</h3>
              <p>Manage your current database listings.</p>
            </div>

            <button
              className="ap-refresh"
              onClick={fetchProperties}
              disabled={loading}
              aria-label="Refresh properties"
            >
              <RefreshCw size={18} />
            </button>
          </div>

          {loading ? (
            <div className="ap-state">
              <RefreshCw className="ap-spinner" size={23} />
              Loading properties...
            </div>
          ) : properties.length === 0 ? (
            <div className="ap-state">
              No properties found. Add your first property.
            </div>
          ) : (
            <div className="ap-table-wrapper">
              <table className="ap-table">
                <thead>
                  <tr>
                    <th>Property</th>
                    <th>Location</th>
                    <th>Price</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {properties.map((property) => (
                    <tr key={property.id}>
                      <td>
                        <div className="ap-property-cell">
                          {property.image_url ? (
                            <img
                              src={property.image_url}
                              alt={property.title}
                            />
                          ) : (
                            <div className="ap-image-placeholder">
                              <Building2 size={21} />
                            </div>
                          )}

                          <div>
                            <strong>{property.title}</strong>
                            <span>#{property.id}</span>
                          </div>
                        </div>
                      </td>

                      <td>{property.location}</td>
                      <td>{property.price_label || property.price}</td>
                      <td>
                        <span className="ap-type">
                          {property.listing_type}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`ap-status ap-status-${property.status}`}
                        >
                          {property.status}
                        </span>
                      </td>

                      <td>
                        <div className="ap-actions">
                          <button
                            className="ap-edit"
                            onClick={() => openEditForm(property)}
                            aria-label={`Edit ${property.title}`}
                            title="Edit property"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="ap-delete"
                            onClick={() => handleDelete(property)}
                            aria-label={`Delete ${property.title}`}
                            title="Delete property"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default AdminProperties;
