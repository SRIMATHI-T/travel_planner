import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import '../styles/footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-simple-grid">
          {/* Column 1: Brand */}
          <div>
            <div className="footer-brand-badge">
              <div className="footer-badge-icon">
                <Compass size={22} color="#0f766e" />
              </div>
              <div>
                <div className="footer-brand-name">waygoquest</div>
                <div className="footer-brand-sub">YOUR JOURNEY, CONNECTED</div>
              </div>
            </div>
            <p className="footer-simple-desc">
              A simpler way to discover, plan, and book unforgettable luxury travel.
            </p>
          </div>

          {/* Column 2: Explore */}
          <div>
            <h4 className="footer-simple-title">Explore</h4>
            <ul className="footer-simple-links">
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/destinations">Destinations</Link>
              </li>
              <li>
                <Link to="/hotels">Hotels</Link>
              </li>
              <li>
                <Link to="/guides">Private guides</Link>
              </li>
              <li>
                <Link to="/login">Traveler login</Link>
              </li>
              <li>
                <Link to="/register">
                  Create an account <span style={{ marginLeft: '4px', fontSize: '0.95em' }}>↗</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Stay connected */}
          <div>
            <h4 className="footer-simple-title">Stay connected</h4>
            <p className="footer-simple-text">
              Travel updates, curated retreats and boutique hotel bookings — all in one place.
            </p>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-simple-bottom">
          <div>&copy; {new Date().getFullYear()} WayGoQuest</div>
          <div>Built for world travelers.</div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
