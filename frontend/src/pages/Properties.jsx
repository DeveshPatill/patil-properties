
import { Link, useSearchParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Search,
  MapPin,
  BedDouble,
  Bath,
  Maximize,
} from "lucide-react";

import api from "../services/api";

function Properties() {
  const [properties, setProperties] = useState([]);
  const [searchParams] = useSearchParams();

const initialType = searchParams.get("type") || "all";

const [search, setSearch] = useState(
  searchParams.get("search") || ""
);

const [filter, setFilter] = useState(
  initialType === "buy"
    ? "Buy"
    : initialType === "rent"
    ? "Rent"
    : "All"
);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchProperties = async () => {
      try {
        const response = await api.get("/properties");

        if (isMounted) {
          setProperties(response.data.properties || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
            "Unable to load properties. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProperties();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredProperties = useMemo(() => {
    return properties.filter((property) => {
      const type = property.listing_type?.toLowerCase();

      const matchesFilter =
        filter === "All" || type === filter.toLowerCase();

      const matchesSearch =
        property.title.toLowerCase().includes(search.toLowerCase()) ||
        property.location.toLowerCase().includes(search.toLowerCase());

      return (
        matchesFilter &&
        matchesSearch &&
        property.status === "available"
      );
    });
  }, [properties, search, filter]);

  return (
    <main className="properties-page">
      <nav className="navbar">
        <Link to="/" className="brand">
          <Building2 size={28} />
          <span>PATIL PROPERTIES</span>
        </Link>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/properties">Properties</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </div>

        <Link to="/contact" className="nav-button">
          Enquire Now
        </Link>
      </nav>

      <section className="properties-hero">
        <p className="eyebrow">FIND YOUR PERFECT SPACE</p>
        <h1>
          Discover Exceptional
          <br />
          <span>Properties.</span>
        </h1>
        <p>
          Explore thoughtfully selected homes and premium
          properties for a lifestyle worth experiencing.
        </p>
      </section>

      <section className="properties-content">
        <div className="property-toolbar">
          <div>
            <h2>Explore Properties</h2>
            <p>Find a place that feels like yours.</p>
          </div>

          <div className="property-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search by name or location..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="property-filters">
          {["All", "Buy", "Rent"].map((option) => (
            <button
              key={option}
              className={filter === option ? "active" : ""}
              onClick={() => setFilter(option)}
            >
              {option === "All"
                ? "All Properties"
                : option === "Buy"
                  ? "For Sale"
                  : "For Rent"}
            </button>
          ))}
        </div>

        {loading && (
          <div className="no-properties">
            <p>Loading properties...</p>
          </div>
        )}

        {error && (
          <div className="no-properties">
            <h3>Unable to load properties</h3>
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="property-results">
              <p>
                Showing <strong>{filteredProperties.length}</strong> properties
              </p>
            </div>

            <div className="property-grid">
              {filteredProperties.map((property) => (
                <article className="property-card" key={property.id}>
                  <div className="property-image">
                    <img
                      src={property.image_url}
                      alt={property.title}
                    />
                    <span className="property-type">
                      {property.listing_type === "buy" ? "Buy" : "Rent"}
                    </span>
                  </div>

                  <div className="property-info">
                    <p className="property-location">
                      <MapPin size={15} />
                      {property.location}
                    </p>

                    <h3>{property.title}</h3>
                    <h4>{property.price_label || `₹${property.price}`}</h4>

                    <div className="property-features">
                      <span>
                        <BedDouble size={16} />
                        {property.bedrooms} Beds
                      </span>
                      <span>
                        <Bath size={16} />
                        {property.bathrooms} Baths
                      </span>
                      <span>
                        <Maximize size={16} />
                        {property.area_sqft.toLocaleString("en-IN")} sq.ft.
                      </span>
                    </div>

                    <Link
                      to={`/properties/${property.id}`}
                      className="property-details"
                    >
                      View Property Details →
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {filteredProperties.length === 0 && (
              <div className="no-properties">
                <h3>No properties found</h3>
                <p>Try another search or select a different filter.</p>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}

export default Properties;
