
import { Link } from "react-router-dom";
import {
  Building2,
  ShieldCheck,
  HeartHandshake,
  Award,
  ArrowRight,
  Home,
} from "lucide-react";

function About() {
  return (
    <main className="about-page">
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

      <section className="about-hero">
        <p className="eyebrow">ABOUT PATIL PROPERTIES</p>
        <h1>
          More Than Properties.
          <br />
          <span>We Help You Find Home.</span>
        </h1>
        <p>
          Helping you discover spaces that match your lifestyle,
          aspirations and vision of the perfect home.
        </p>
      </section>

      <section className="about-intro">
        <div className="about-intro-image">
          <img
            src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85"
            alt="Luxury modern property"
          />
        </div>

        <div className="about-intro-content">
          <p className="eyebrow">WHO WE ARE</p>
          <h2>
            Finding the right
            <br />
            place starts here.
          </h2>
          <p>
            At Patil Properties, we believe that finding a property
            is more than a transaction. It is about discovering
            a place where your next chapter begins.
          </p>
          <p>
            Our goal is to make property discovery simple,
            transparent and convenient by helping people explore
            properties that suit their needs.
          </p>
          <Link to="/properties" className="about-link">
            Explore Properties <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <section className="about-values">
        <div className="about-section-heading">
          <p className="eyebrow">WHAT MATTERS TO US</p>
          <h2>Our Core Values</h2>
          <p>
            The principles that guide the way we serve our customers.
          </p>
        </div>

        <div className="values-grid">
          <article className="value-card">
            <ShieldCheck size={34} />
            <h3>Trust & Transparency</h3>
            <p>
              We believe in clear communication and helping
              customers make informed property decisions.
            </p>
          </article>

          <article className="value-card">
            <HeartHandshake size={34} />
            <h3>Customer First</h3>
            <p>
              We focus on understanding your requirements
              and making your property search easier.
            </p>
          </article>

          <article className="value-card">
            <Award size={34} />
            <h3>Quality Choices</h3>
            <p>
              We aim to showcase properties that offer
              comfort, quality and lasting value.
            </p>
          </article>

          <article className="value-card">
            <Home size={34} />
            <h3>Finding Your Home</h3>
            <p>
              We want every property search to bring you
              closer to a place you can call home.
            </p>
          </article>
        </div>
      </section>

      <section className="about-cta">
        <div>
          <h2>Let's Find Your Perfect Property.</h2>
          <p>
            Explore our property collection or get in touch
            with our team.
          </p>
        </div>
        <Link to="/contact" className="about-cta-button">
          Contact Us <ArrowRight size={17} />
        </Link>
      </section>
    </main>
  );
}

export default About;
