import React from "react";
import { Link } from "react-router-dom";
import Header from "./../components/Header";

const NotFound = () => {
  return (
    <>
      <Header />
      <main id="shop-main" tabIndex={-1} className="store-wrap store-missing">
        <div className="store-page-intro"><span className="store-kicker">404</span>
          <h1>Page not found</h1>
          <p>The page you requested is unavailable.</p>
          <Link className="shop-button" to="/">Back to home</Link>
        </div>
      </main>
    </>
  );
};

export default NotFound;
