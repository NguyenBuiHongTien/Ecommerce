import React from "react";
import { Link } from "react-router-dom";
import CheckoutSteps from "./CheckoutSteps";
import Header from "./Header";
import StoreIntro from "./StoreIntro";

export default function CheckoutFrame({ current, title, description, children }) {
  return (
    <>
      <Header />
      <CheckoutSteps current={current} />
      <main id="shop-main" tabIndex={-1} className="store-wrap store-checkout-layout">
        <div className="store-checkout-intro">
          <StoreIntro label="Checkout" title={title}>{description}</StoreIntro>
          <Link to="/cart">Back to cart</Link>
        </div>
        <div className="store-form-panel">{children}</div>
      </main>
    </>
  );
}
