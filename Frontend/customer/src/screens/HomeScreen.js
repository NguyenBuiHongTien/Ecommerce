import React from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";

const directory = [
  { title: "Find your next phone", items: [
    ["/products", "mobile-alt", "Shop phones", "Browse the catalog and filter by category, stock and price."],
    ["/products?view=compare", "columns", "Compare devices", "Select up to three phones and compare them side by side."],
  ] },
  { title: "Your shopping space", items: [
    ["/wishlist", "heart", "Wishlist", "Return to the devices you saved."],
    ["/cart", "shopping-bag", "Cart & checkout", "Review your selections and continue to checkout."],
    ["/profile", "user", "Account & orders", "Update your profile and view your orders."],
  ] },
  { title: "Advice & help", items: [
    ["/community", "comments", "Community", "Read buying guides and discuss devices with other shoppers."],
    ["/support", "headset", "Support", "Find quick answers or open a private support ticket."],
  ] },
];

export default function HomeScreen() {
  return (
    <>
      <Header />
      <main id="shop-main" tabIndex={-1}>
        <section className="store-wrap store-hero" aria-labelledby="store-title">
          <div className="store-hero-copy">
            <span className="store-kicker">PhoneShop · Mobile technology</span>
            <h1 id="store-title">Find the phone<br />that fits you.</h1>
            <p>Explore devices, compare your shortlist and get help whenever you need it.</p>
            <div className="store-hero-actions">
              <Link className="store-cta" to="/products">Explore phones <span aria-hidden="true">↗</span></Link>
              <a href="#store-directory">Browse all features <span aria-hidden="true">↓</span></a>
            </div>
          </div>
          <div className="store-hero-art" aria-hidden="true">
            <img src="/images/store-hub.jpg" alt="" width="1440" height="810" />
          </div>
        </section>
        <div className="store-wrap store-directory" id="store-directory">
          {directory.map(({ title, items }, index) => (
            <section key={title} aria-labelledby={`store-section-${index}`}>
              <h2 id={`store-section-${index}`}>{title}</h2>
              <div className="store-directory-links">
                {items.map(([path, icon, label, description]) => (
                  <Link to={path} key={path}>
                    <i className={`fas fa-${icon}`} aria-hidden="true" />
                    <div><h3>{label}</h3><p>{description}</p></div>
                    <span aria-hidden="true">↗</span>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
