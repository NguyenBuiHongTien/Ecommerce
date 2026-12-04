import axios from "axios";
import CheckoutFrame from "../components/CheckoutFrame";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Redirect } from "react-router-dom";
import { savePaymentMethod } from "../redux/Actions/CartActions";


const PaymentScreen = ({ history }) => {
  const { shippingAddress } = useSelector((state) => state.cart);
  const [method, setMethod] = useState(null);
  const [error, setError] = useState("");
  const dispatch = useDispatch();

  useEffect(() => {
    const controller = new AbortController();
    axios.get(`${process.env.REACT_APP_API_URL || ""}/api/config/paypal`, { signal: controller.signal })
      .then(({ data }) => {
        if (data.demoMode) setMethod("Demo");
        else if (data.clientId) setMethod("Paypal");
        else setError("Payment is currently unavailable.");
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Could not load payment settings.");
      });
    return () => controller.abort();
  }, []);

  if (!shippingAddress?.address) return <Redirect to="/shipping" />;

  const submitHandler = (event) => {
    event.preventDefault();
    if (!method) return;
    dispatch(savePaymentMethod(method));
    history.push("/placeorder");
  };

  return (
    <CheckoutFrame current={2} title="Payment method" description="Review the payment option available for this order.">
      <form className="Login2" onSubmit={submitHandler}>
          {error && <p role="alert" className="alert alert-danger">{error}</p>}
          {!method && !error && <p role="status">Loading payment options…</p>}
          {method && <p className="shop-method">{method === "Demo" ? "Demo payment (no charge)" : "PayPal"}</p>}
          <button type="submit" disabled={!method}>Continue</button>
      </form>
    </CheckoutFrame>
  );
};

export default PaymentScreen;
