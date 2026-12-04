import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useHistory } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { login, loginWithGoogle } from "../redux/Actions/UserActions";
import "./Login.css";

export default function Login({ location }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [googleError, setGoogleError] = useState(false);
  const dispatch = useDispatch();
  const history = useHistory();
  const redirect = location.search ? location.search.split("=")[1] : "/";
  const { error, loading, userInfo } = useSelector((state) => state.userLogin);

  useEffect(() => { window.scrollTo(0, 0); }, []);
  useEffect(() => {
    if (userInfo) history.push(redirect);
  }, [userInfo, history, redirect]);

  function submitHandler(event) {
    event.preventDefault();
    if (loading) return;
    setGoogleError(false);
    dispatch(login(email, password));
  }

  function responseGoogle(response) {
    if (response.credential) {
      setGoogleError(false);
      dispatch(loginWithGoogle(response.credential));
    }
  }

  return (
    <div className="member-gate">
      <header className="member-gate-header">
        <Link className="member-wordmark" to="/" aria-label="PhoneShop home">
          <span className="member-mark" aria-hidden="true" />PhoneShop
        </Link>
        <Link className="member-back" to="/products">
          <span aria-hidden="true">←</span> Browse devices
        </Link>
      </header>
      <main id="shop-main" className="member-stage">
        <div className="member-circuit" aria-hidden="true"><span /><span /><span /></div>
        <section className="member-surface" aria-labelledby="member-title">
          <div className="member-heading">
            <h1 id="member-title">Sign in to<br />PhoneShop<span>.</span></h1>
            <p>Pick up where you left off with your wishlist and orders.</p>
          </div>
          <form className="member-form" onSubmit={submitHandler} aria-busy={loading || undefined}>
            <div className="member-field">
              <label htmlFor="member-email">Email address</label>
              <input id="member-email" type="email" autoComplete="username" required
                value={email} onChange={(event) => setEmail(event.target.value)} />
            </div>
            <div className="member-field">
              <label htmlFor="member-password">Password</label>
              <div className="member-password">
                <input id="member-password" type={passwordVisible ? "text" : "password"}
                  autoComplete="current-password" required value={password}
                  onChange={(event) => setPassword(event.target.value)} />
                <button type="button" aria-label={passwordVisible ? "Hide password" : "Show password"}
                  onClick={() => setPasswordVisible((visible) => !visible)}>
                  {passwordVisible ? "Hide" : "Show"}
                </button>
              </div>
            </div>
            {error && <p className="member-error" role="alert">{error}</p>}
            <button className="member-enter" type="submit" disabled={loading}>
              {loading ? "Signing in…" : "Continue to my account"} <span aria-hidden="true">↗</span>
            </button>
            <span className="visually-hidden" role="status">{loading ? "Signing in…" : ""}</span>
          </form>
          {process.env.REACT_APP_GOOGLE_CLIENT_ID && (
            <div className="member-google">
              <p>Or continue with Google</p>
              <GoogleLogin onSuccess={responseGoogle} onError={() => setGoogleError(true)} useOneTap />
              {googleError && <p className="member-error" role="alert">Google sign-in was unavailable. Try again or use your email.</p>}
            </div>
          )}
          <p className="member-register">
            New to PhoneShop? <Link to={redirect ? `/register?redirect=${redirect}` : "/register"}>Create an account</Link>
          </p>
        </section>
        <div className="member-art" aria-hidden="true">
          <img src="/images/store-hub.jpg" alt="" width="1440" height="810" decoding="async" />
        </div>
      </main>
      <footer className="member-gate-footer"><Link to="/support">Need help signing in?</Link></footer>
    </div>
  );
}
