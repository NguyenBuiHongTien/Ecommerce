import React from "react";
import { Link } from "react-router-dom";

const steps = [["Cart", "/cart"], ["Shipping", "/shipping"], ["Payment", "/payment"], ["Review", "/placeorder"]];

export default function CheckoutSteps({ current }) {
  return (
    <nav className="store-wrap store-progress" aria-label="Checkout progress">
      <ol>
        {steps.map(([label, path], index) => (
          <li key={path} aria-current={index === current ? "step" : undefined}>
            <span aria-hidden="true">{index + 1}</span>
            {index < current ? <Link to={path}>{label}</Link> : label}
          </li>
        ))}
      </ol>
    </nav>
  );
}
