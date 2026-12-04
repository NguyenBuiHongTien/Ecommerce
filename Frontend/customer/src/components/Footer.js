import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="store-footer">
      <div className="store-wrap">
        <Link className="store-brand" to="/">PhoneShop<span className="store-brand-dot">.</span></Link>
        <nav aria-label="Footer">
          <Link to="/products">Shop devices</Link>
          <Link to="/wishlist">Wishlist</Link><Link to="/cart">Cart</Link>
          <Link to="/profile">My account</Link>
          <Link to="/community">Community</Link>
          <Link to="/support">Support</Link>
        </nav>
      </div>
    </footer>
  );
}
