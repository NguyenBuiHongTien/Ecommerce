import React from "react";
import { Link, NavLink } from "react-router-dom";

const groups = [
  ["Workspace", [["/", "Overview", "fa-th-large"]]],
  ["Catalog", [["/products", "Products", "fa-mobile-alt"], ["/category", "Categories", "fa-tags"]]],
  ["Operations", [["/orders", "Orders", "fa-shopping-bag"], ["/users", "Customers", "fa-users"], ["/help-desk", "Help desk", "fa-life-ring"]]],
];

export default function Sidebar() {
  return (
    <aside className="navbar-aside admin-sidebar">
      <a className="phone-skip-link" href="#admin-main">Skip to content</a>
      <Link to="/" className="admin-brand">
        <span><i className="fas fa-mobile-alt" aria-hidden="true" /></span>
        PhoneShop<small>Admin</small>
      </Link>
      <nav aria-label="Admin navigation">
        {groups.map(([group, links]) => (
          <div key={group} className="admin-nav-group">
            <p>{group}</p>
            {links.map(([path, label, icon]) => (
              <NavLink key={path} to={path} exact={path === "/"} activeClassName="active">
                <i className={`fas ${icon}`} aria-hidden="true" /> {label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <Link className="admin-new-product" to="/addproduct"><span aria-hidden="true">+</span> New product</Link>
    </aside>
  );
}
