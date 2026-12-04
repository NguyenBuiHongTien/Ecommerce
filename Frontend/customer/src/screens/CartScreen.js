import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import CheckoutSteps from "../components/CheckoutSteps";
import StoreIntro from "../components/StoreIntro";
import Header from "../components/Header";
import { addToCart, removeFromCart } from "../redux/Actions/CartActions";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function CartScreen({ match, location, history }) {
  const dispatch = useDispatch();
  const { id: productId } = match.params;
  const requestedQty = Number(new URLSearchParams(location.search).get("qty"));
  const qty = Number.isSafeInteger(requestedQty) && requestedQty > 0 ? requestedQty : 1;
  const { cartItems } = useSelector((state) => state.cart);
  const subtotal = cartItems.reduce((sum, item) => sum + item.qty * item.price, 0);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (productId) dispatch(addToCart(productId, qty));
  }, [dispatch, productId, qty]);

  return (
    <>
      <Header />
      <CheckoutSteps current={0} />
      <main id="shop-main" tabIndex={-1} className="shop-shell shop-page">
        <StoreIntro label="Your shopping space" title="Your cart">Review your selections before checkout.</StoreIntro>
        {cartItems.length ? (
          <div className="shop-cart-layout">
            <ul className="shop-cart-list" aria-label="Products in your cart">
              {cartItems.map((item) => (
                <li className="shop-cart-line" key={item.product}>
                  <Link className="shop-cart-thumb" to={`/products/${item.product}`} aria-label={item.name}>
                    <img src={item.image?.url || (typeof item.image === "string" ? item.image : "/images/not-found.png")} alt="" />
                  </Link>
                  <div className="shop-cart-description">
                    <h2><Link to={`/products/${item.product}`}>{item.name}</Link></h2>
                    <span>{usd.format(item.price)} each</span>
                    <button type="button" className="shop-text-button"
                      aria-label={`Remove ${item.name} from cart`} onClick={() => dispatch(removeFromCart(item.product))}>
                      Remove
                    </button>
                  </div>
                  <label className="shop-cart-quantity">
                    <span>Quantity</span>
                    <select className="form-select" value={item.qty} aria-label={`Quantity for ${item.name}`}
                      onChange={(event) => dispatch(addToCart(item.product, Number(event.target.value)))}>
                      {item.qty > item.countInStock && <option value={item.qty} disabled>{item.qty} (unavailable)</option>}
                      {Array.from({ length: item.countInStock }, (_, index) => (
                        <option key={index + 1} value={index + 1}>{index + 1}</option>
                      ))}
                    </select>
                  </label>
                  <strong className="shop-cart-line-total">{usd.format(item.qty * item.price)}</strong>
                </li>
              ))}
            </ul>
            <aside className="shop-summary" aria-labelledby="cart-summary-title">
              <h2 id="cart-summary-title">Order summary</h2>
              <dl><dt>Subtotal</dt><dd>{usd.format(subtotal)}</dd></dl>
              <p>Shipping and tax are shown before you place the order.</p>
              <button type="button" className="shop-button" onClick={() => history.push("/login?redirect=shipping")}>
                Checkout
              </button>
              <Link to="/products">Continue shopping</Link>
            </aside>
          </div>
        ) : (
          <div className="shop-empty">
            <h2>Your cart is empty</h2>
            <Link className="shop-button" to="/products">Explore devices</Link>
          </div>
        )}
      </main>
    </>
  );
}
