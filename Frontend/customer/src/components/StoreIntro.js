import React from "react";

export default function StoreIntro({ label, title, children }) {
  return (
    <div className="store-page-intro">
      <span className="store-kicker">{label}</span>
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
  );
}
