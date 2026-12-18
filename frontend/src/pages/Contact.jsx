
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Building2,
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
} from "lucide-react";

import api from "../services/api";

function Contact() {
  const [searchParams] = useSearchParams();

  // Read selected property information from URL
  const propertyId = searchParams.get("property_id");
  const propertyTitle = searchParams.get("property_title");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    requirement: "Buy",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });

    setSubmitted(false);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSubmitting(true);
    setSubmitted(false);
    setError("");

    try {
      // Include selected property ID in the enquiry
      const enquiryData = {
        ...form,
        property_id: propertyId ? Number(propertyId) : null,
      };

      const response = await api.post("/enquiries", enquiryData);

      if (response.data.success) {
        setSubmitted(true);

        // Clear customer fields after successful submission
        setForm({
          name: "",
          email: "",
          phone: "",
          requirement: "Buy",
          message: "",
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to submit your enquiry. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="contact-page">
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

        <Link to="/properties" className="nav-button">
          Explore Properties
        </Link>
      </nav>

      <section className="contact-hero">
        <p className="eyebrow">GET IN TOUCH</p>
        <h1>
          Let's Find Your
          <br />
          <span>Perfect Place.</span>
        </h1>
        <p>
          Have a property in mind? Tell us what you are looking
          for and our team can help you with the next steps.
        </p>
      </section>

      <section className="contact-content">
        <div className="contact-info">
          <p className="eyebrow">CONTACT PATIL PROPERTIES</p>
          <h2>We'd Love to Hear From You.</h2>
          <p className="contact-intro">
            Whether you are looking to buy, rent or enquire
            about a property, get in touch with us.
          </p>

          <div className="contact-info-item">
            <div className="contact-icon"><Phone /></div>
            <div>
              <h3>Phone</h3>
              <p>Contact number to be configured</p>
            </div>
          </div>

          <div className="contact-info-item">
            <div className="contact-icon"><Mail /></div>
            <div>
              <h3>Email</h3>
              <p>Email address to be configured</p>
            </div>
          </div>

          <div className="contact-info-item">
            <div className="contact-icon"><MapPin /></div>
            <div>
              <h3>Location</h3>
              <p>Business address to be configured</p>
            </div>
          </div>

          <div className="contact-info-item">
            <div className="contact-icon"><Clock /></div>
            <div>
              <h3>Working Hours</h3>
              <p>Business hours to be configured</p>
            </div>
          </div>
        </div>

        <div className="contact-form-card">
          <h2>Send Us an Enquiry</h2>
          <p>Fill in your details and tell us how we can help.</p>

          {propertyId && propertyTitle && (
            <div className="selected-property">
              <strong>Enquiring About:</strong>
              <p>{propertyTitle}</p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
            />

            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
            />

            <label htmlFor="phone">Phone Number</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="Enter your phone number"
              required
            />

            <label htmlFor="requirement">I am interested in</label>
            <select
              id="requirement"
              name="requirement"
              value={form.requirement}
              onChange={handleChange}
            >
              <option value="Buy">Buying a property</option>
              <option value="Rent">Renting a property</option>
              <option value="Site Visit">Scheduling a site visit</option>
              <option value="Other">Other enquiry</option>
            </select>

            <label htmlFor="message">Your Message</label>
            <textarea
              id="message"
              name="message"
              value={form.message}
              onChange={handleChange}
              placeholder="Tell us about your requirements..."
              rows="4"
              required
            />

            <button
              type="submit"
              className="contact-submit"
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "Submit Enquiry"}
              {!submitting && <Send size={17} />}
            </button>

            {submitted && (
              <p className="form-demo-message">
                Your enquiry has been submitted successfully!
              </p>
            )}

            {error && (
              <p className="form-demo-message" role="alert">
                {error}
              </p>
            )}
          </form>
        </div>
      </section>
    </main>
  );
}

export default Contact;


