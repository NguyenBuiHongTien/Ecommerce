import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink, useHistory } from "react-router-dom";
import { logout } from "../redux/Actions/UserActions";
import { useWishlist } from "../Wishlist";

export default function Header() {
  const history = useHistory();
  const dispatch = useDispatch();
  const { cartItems } = useSelector((state) => state.cart);
  const { userInfo } = useSelector((state) => state.userLogin);
  const { saved } = useWishlist();
  const count = cartItems.reduce((sum, item) => sum + Number(item.qty), 0);

  function search(event) {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get("q").trim();
    history.push(query ? "/products?" + new URLSearchParams({ q: query }) : "/products");
  }

  return (
    <header className="store-header">
      <a className="phone-skip-link" href="#shop-main">Skip to content</a>
      <div className="store-wrap store-header-row">
        <Link className="store-brand" to="/" aria-label="PhoneShop home">
          <span className="store-brand-icon"><i className="fas fa-mobile-alt" aria-hidden="true" /></span>
          PhoneShop<span className="store-brand-dot">.</span>
        </Link>
        <nav className="store-nav" aria-label="Store navigation">
          <NavLink exact to="/">Explore</NavLink>
          <NavLink exact to="/products">Phones</NavLink>
          <NavLink to="/community">Community</NavLink>
          <NavLink to="/support">Support</NavLink>
        </nav>
        <form className="store-search" role="search" onSubmit={search}>
          <button type="submit" aria-label="Search"><i className="fas fa-search" aria-hidden="true" /></button>
          <input type="search" name="q" aria-label="Search devices" placeholder="Search devices" />
        </form>
        <div className="store-actions">
          <Link className="store-icon-link" to="/wishlist" aria-label={`Wishlist (${saved.length})`}>
            <i className="far fa-heart" aria-hidden="true" />
            {saved.length > 0 && <span>{saved.length}</span>}
          </Link>
          {userInfo ? (
            <details className="store-account">
              <summary className="store-icon-link" aria-label="Account"><i className="far fa-user" aria-hidden="true" /></summary>
              <div>
                <Link to="/profile">My account</Link>
                <button type="button" onClick={() => dispatch(logout())}>Sign out</button>
              </div>
            </details>
          ) : (
            <Link className="store-icon-link" to="/login" aria-label="Sign in"><i className="far fa-user" aria-hidden="true" /></Link>
          )}
          <Link className="store-icon-link store-cart" to="/cart" aria-label={`Cart (${count})`}>
            <i className="fas fa-shopping-bag" aria-hidden="true" /><span>{count}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
