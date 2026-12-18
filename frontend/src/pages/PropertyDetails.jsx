
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Building2,
  MapPin,
  BedDouble,
  Bath,
  Maximize,
  ArrowLeft,
  Phone,
  ArrowRight,
  CheckCircle,
} from "lucide-react";

import api from "../services/api";

function PropertyDetails() {
  const { id } = useParams();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchProperty = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get(`/properties/${id}`);

        if (isMounted) {
          setProperty(response.data.property);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.status === 404
              ? "This property may no longer be available."
              : "Unable to load property details. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProperty();

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <main className="property-not-found">
        <h1>Loading Property...</h1>
      </main>
    );
  }

  if (error || !property) {
    return (
      <main className="property-not-found">
        <h1>Property Not Found</h1>
        <p>{error || "This property may no longer be available."}</p>
        <Link to="/properties">Back to Properties</Link>
      </main>
    );
  }

  const enquiryLink = `/contact?property_id=${property.id}&property_title=${encodeURIComponent(property.title)}`;

  const imageUrl =
    property.image_url ||
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=85";

  return (
    <main className="property-details-page home-page">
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

        <Link to={enquiryLink} className="nav-button">
          Enquire Now
        </Link>
      </nav>

      <section className="premium-detail-container">
        <Link to="/properties" className="premium-back-link">
          <ArrowLeft size={17} />
          Back to Properties
        </Link>

        <div className="premium-detail-image">
          <img
            src={imageUrl}
            alt={property.title}
            onError={(event) => {
              event.currentTarget.src =
                "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=85";
            }}
          />

          <span className="premium-property-badge">
            {property.listing_type === "buy" ? "FOR SALE" : "FOR RENT"}
          </span>
        </div>

        <div className="premium-detail-heading">
          <div>
            <p className="premium-detail-location">
              <MapPin size={18} />
              {property.location}
            </p>

            <h1>{property.title}</h1>

            <p className="premium-detail-subtitle">
              Discover exceptional living with Patil Properties.
            </p>
          </div>

          <div className="premium-detail-price">
            <span>PROPERTY PRICE</span>
            <h2>{property.price_label || `₹${property.price}`}</h2>
          </div>
        </div>

        <div className="premium-detail-features">
          <div className="premium-feature-card">
            <BedDouble size={27} />
            <strong>{property.bedrooms ?? 0}</strong>
            <span>Bedrooms</span>
          </div>

          <div className="premium-feature-card">
            <Bath size={27} />
            <strong>{property.bathrooms ?? 0}</strong>
            <span>Bathrooms</span>
          </div>

          <div className="premium-feature-card">
            <Maximize size={27} />
            <strong>
              {(property.area_sqft ?? 0).toLocaleString("en-IN")}
            </strong>
            <span>Square Feet</span>
          </div>

          <div className="premium-feature-card">
            <CheckCircle size={27} />
            <strong>
              {property.status === "available" ? "Available" : property.status}
            </strong>
            <span>Property Status</span>
          </div>
        </div>

        <div className="premium-detail-content">
          <div className="premium-description">
            <span className="premium-detail-eyebrow">PROPERTY OVERVIEW</span>
            <h2>About This Property</h2>

            <p>
              {property.description ||
                `Discover ${property.title}, located in ${property.location}. Contact our team to learn more about this property.`}
            </p>
          </div>

          <aside className="premium-enquiry-card">
            <span className="premium-detail-eyebrow">LET'S CONNECT</span>
            <h2>Make This Property Yours</h2>

            <p>
              Interested in this property? Our team is ready to help you
              with more information and property visits.
            </p>

            <Link to={enquiryLink} className="premium-enquiry-button">
              <Phone size={18} />
              Enquire About Property
              <ArrowRight size={17} />
            </Link>

            <p className="premium-enquiry-note">
              <CheckCircle size={15} />
              Personal assistance from our team
            </p>
          </aside>
        </div>
      </section>

      <footer className="home-footer">
        © {new Date().getFullYear()} Patil Properties. All rights reserved.
      </footer>
    </main>
  );
}

export default PropertyDetails;

