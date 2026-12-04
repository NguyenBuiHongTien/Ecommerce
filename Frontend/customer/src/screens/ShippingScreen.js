import CheckoutFrame from "../components/CheckoutFrame";
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { saveShippingAddress } from "./../redux/Actions/CartActions";

const ShippingScreen = ({ history }) => {
  window.scrollTo(0, 0);

  const cart = useSelector((state) => state.cart);
  const { shippingAddress } = cart;

  const [address, setAddress] = useState(shippingAddress.address || "");
  const [city, setCity] = useState(shippingAddress.city || "");
  const [postalCode, setPostalCode] = useState(shippingAddress.postalCode || "");
  const [country, setCountry] = useState(shippingAddress.country || "");

  const dispatch = useDispatch();

  const submitHandler = (e) => {
    e.preventDefault();
    dispatch(saveShippingAddress({ address, city, postalCode, country }));
    history.push("/payment");
  };
  return (
    <CheckoutFrame current={1} title="Delivery address" description="Tell us where to deliver your order.">
      <form
          className="Login"
          onSubmit={submitHandler}
        >
          <label className="shop-field" htmlFor="shipping-0">
            <span>Street address</span>
            <input id="shipping-0"
            type="text"
            autoComplete="street-address"
            value={address}
            required
            onChange={(e) => setAddress(e.target.value)}
          />
          </label>
          <label className="shop-field" htmlFor="shipping-1">
            <span>City</span>
            <input id="shipping-1"
            type="text"
            autoComplete="address-level2"
            value={city}
            required
            onChange={(e) => setCity(e.target.value)}
          />
          </label>
          <label className="shop-field" htmlFor="shipping-2">
            <span>Postal code</span>
            <input id="shipping-2"
            type="text"
            autoComplete="postal-code"
            value={postalCode}
            required
            onChange={(e) => setPostalCode(e.target.value)}
          />
          </label>
          <label className="shop-field" htmlFor="shipping-3">
            <span>Country</span>
            <input id="shipping-3"
            type="text"
            autoComplete="country-name"
            value={country}
            required
            onChange={(e) => setCountry(e.target.value)}
          />
          </label>
          <button type="submit">Continue</button>
      </form>
    </CheckoutFrame>
  );
};

export default ShippingScreen;
