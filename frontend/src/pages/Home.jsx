


import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Building2,
  CheckCircle,
  AlertCircle,
  MapPin,
  BedDouble,
  Bath,
  Maximize,
  ArrowRight,
  ShieldCheck,
  HeartHandshake,
  Award,
  Search,
} from "lucide-react";
import api from "../services/api";

function Home() {
  const navigate = useNavigate();

  const [apiStatus, setApiStatus] = useState("checking");
  const [apiMessage, setApiMessage] = useState("Connecting to backend...");
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState("");
  const [listingType, setListingType] = useState("all");

  useEffect(() => {
    let isMounted = true;

    const loadHomepage = async () => {
      try {
        const [healthResponse, propertyResponse] = await Promise.all([
          api.get("/health"),
          api.get("/properties"),
        ]);

        if (isMounted) {
          if (healthResponse.data.success) {
            setApiStatus("connected");
            setApiMessage(healthResponse.data.message);
          } else {
            setApiStatus("error");
            setApiMessage("Unexpected backend response.");
          }

          const availableProperties =
            propertyResponse.data.properties || [];

          setProperties(
            availableProperties
              .filter((property) => property.status === "available")
              .slice(0, 3)
          );
        }
      } catch (error) {
        if (isMounted) {
          setApiStatus("error");
          setApiMessage(
            error.response?.data?.message ||
              "Unable to connect to the backend."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadHomepage();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSearch = () => {
    navigate(
      `/properties?search=${encodeURIComponent(location)}&type=${listingType}`
    );
  };

  return (
    <main className="home-page">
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

      {/* HERO SECTION */}
      <section className="home-hero">
        <div className="home-hero-content">
          <p className="home-eyebrow">
            A NEW STANDARD OF LIVING
          </p>

          <h1>
            Find a Place
            <br />
            <span>Worth Calling Home.</span>
          </h1>

          <p className="home-hero-description">
            Discover exceptional properties, beautiful spaces
            and homes that match the way you want to live.
          </p>

          <div className="home-hero-actions">
            <Link to="/properties" className="home-primary-button">
              Explore Properties <ArrowRight size={17} />
            </Link>

            <Link to="/contact" className="home-secondary-button">
              Talk to Our Team
            </Link>
          </div>
        </div>

        <div className="home-hero-label">
          <span>01</span>
          <div>
            <strong>Exceptional Living</strong>
            <p>Discover your next address</p>
          </div>
        </div>
      </section>

      {/* SEARCH SECTION */}
      <section className="home-search-section">
        <div className="home-search-heading">
          <p className="home-section-eyebrow">START YOUR SEARCH</p>
          <h2>Find Your Perfect Property</h2>
        </div>

        <div className="home-search-box">
          <div className="home-search-field">
            <MapPin size={20} />
            <div>
              <label>Location</label>
              <input
                type="text"
                placeholder="Enter city or locality"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") handleSearch();
                }}
              />
            </div>
          </div>

          <div className="home-search-field">
            <Building2 size={20} />
            <div>
              <label>Property Type</label>
              <select
                value={listingType}
                onChange={(event) => setListingType(event.target.value)}
              >
                <option value="all">All Properties</option>
                <option value="buy">Buy</option>
                <option value="rent">Rent</option>
              </select>
            </div>
          </div>

          <button
            className="home-search-button"
            onClick={handleSearch}
          >
            <Search size={18} /> Search Properties
          </button>
        </div>
      </section>

      {/* FEATURED PROPERTIES */}
      <section className="home-featured-section">
        <div className="home-section-heading">
          <div>
            <p className="home-section-eyebrow">HANDPICKED FOR YOU</p>
            <h2>Featured Properties</h2>
            <p>
              Explore some of our carefully selected properties.
            </p>
          </div>

          <Link to="/properties" className="home-view-all">
            View All Properties <ArrowRight size={17} />
          </Link>
        </div>

        {loading && (
          <div className="home-property-message">
            Loading featured properties...
          </div>
        )}

        {!loading && properties.length > 0 && (
          <div className="home-featured-grid">
            {properties.map((property) => (
              <article className="home-property-card" key={property.id}>
                <div className="home-property-image">
                  <img
                    src={
                      property.image_url ||
                      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80"
                    }
                    alt={property.title}
                  />

                  <span>
                    {property.listing_type === "buy" ? "FOR SALE" : "FOR RENT"}
                  </span>
                </div>

                <div className="home-property-info">
                  <p className="home-property-location">
                    <MapPin size={15} /> {property.location}
                  </p>

                  <h3>{property.title}</h3>

                  <h4>
                    {property.price_label || `₹${property.price}`}
                  </h4>

                  <div className="home-property-features">
                    <span><BedDouble size={16} /> {property.bedrooms} Beds</span>
                    <span><Bath size={16} /> {property.bathrooms} Baths</span>
                    <span>
                      <Maximize size={16} />
                      {Number(property.area_sqft || 0).toLocaleString("en-IN")} sq.ft.
                    </span>
                  </div>

                  <Link
                    to={`/properties/${property.id}`}
                    className="home-property-link"
                  >
                    View Property Details <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && properties.length === 0 && (
          <div className="home-property-message">
            No featured properties are available right now.
            <Link to="/properties"> Explore all properties</Link>
          </div>
        )}
      </section>

      {/* WHY CHOOSE US */}
      <section className="home-why-section">
        <div className="home-why-heading">
          <p className="home-section-eyebrow">THE PATIL PROPERTIES DIFFERENCE</p>
          <h2>More Than Just Finding a Property.</h2>
          <p>
            We help make your property journey simpler,
            more transparent and more rewarding.
          </p>
        </div>

        <div className="home-why-grid">
          <div className="home-why-card">
            <ShieldCheck size={34} />
            <h3>Trusted Guidance</h3>
            <p>
              Clear communication and dedicated support
              throughout your property journey.
            </p>
          </div>

          <div className="home-why-card">
            <HeartHandshake size={34} />
            <h3>Personal Approach</h3>
            <p>
              We help you explore properties that suit
              your needs and preferences.
            </p>
          </div>

          <div className="home-why-card">
            <Award size={34} />
            <h3>Selected Properties</h3>
            <p>
              Discover carefully presented property
              listings in desirable locations.
            </p>
          </div>
        </div>
      </section>

      {/* ENQUIRY BANNER */}
      <section className="home-cta-section">
        <div>
          <p className="home-section-eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
          <h2>Let's Find a Place You'll Love.</h2>
          <p>
            Have a property in mind? Our team is ready to help
            you take the next step.
          </p>
        </div>

        <Link to="/contact" className="home-primary-button">
          Get in Touch <ArrowRight size={17} />
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="home-footer">
        <Link to="/" className="brand">
          <Building2 size={25} />
          <span>PATIL PROPERTIES</span>
        </Link>

        <p>Find a place worth calling home.</p>

        <div>
          <Link to="/properties">Properties</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </div>

        <small>© {new Date().getFullYear()} Patil Properties. All rights reserved.</small>
      </footer>

    </main>
  );
}

export default Home;
