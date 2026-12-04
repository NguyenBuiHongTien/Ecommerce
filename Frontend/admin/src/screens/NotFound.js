import React from "react";
import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <>
      <main className="admin-login">
        <section className="card card-body text-center">
          <h1>Page not found</h1>
          <p>The admin page you requested is unavailable.</p>
          <Link className="btn btn-primary" to="/">Back to overview</Link>
        </section>
      </main>
    </>
  );
};

export default NotFound;
