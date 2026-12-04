import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Toast from "../components/LoadingError/Toast";
import { login } from "../redux/Actions/UserActions";
import "./Login.css";

export default function Login({ history }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const dispatch = useDispatch();
  const { error, loading, userInfo } = useSelector((state) => state.userLogin);

  useEffect(() => { window.scrollTo(0, 0); }, []);
  useEffect(() => {
    if (userInfo) history.push("/");
  }, [userInfo, history]);

  function submitHandler(event) {
    event.preventDefault();
    if (!loading) dispatch(login(email, password));
  }

  return (
    <>
      <Toast />
      <main className="ops-gate">
        <div className="ops-grid" aria-hidden="true" />
        <section className="ops-console" aria-labelledby="ops-title">
          <header className="ops-console-bar">
            <span className="ops-brand"><span aria-hidden="true">▰</span> PhoneShop</span>
            <span>Administration</span>
          </header>
          <div className="ops-console-body">
            <div className="ops-heading">
              <h1 id="ops-title">Admin access</h1>
              <p>Sign in with your administrator account to open the dashboard.</p>
            </div>
            <form className="ops-form" onSubmit={submitHandler} aria-busy={loading || undefined}>
              <div className="ops-field">
                <label htmlFor="ops-email">Admin email</label>
                <input id="ops-email" type="email" autoComplete="username" required
                  value={email} onChange={(event) => setEmail(event.target.value)} />
              </div>
              <div className="ops-field">
                <label htmlFor="ops-password">Password</label>
                <div className="ops-password">
                  <input id="ops-password" type={passwordVisible ? "text" : "password"}
                    autoComplete="current-password" required value={password}
                    onChange={(event) => setPassword(event.target.value)} />
                  <button type="button" aria-label={passwordVisible ? "Hide password" : "Show password"}
                    onClick={() => setPasswordVisible((visible) => !visible)}>
                    {passwordVisible ? "Hide" : "Show"}
                  </button>
                </div>
              </div>
              {error && <p className="ops-error" role="alert">{error}</p>}
              <div className="ops-action">
                <button className="ops-enter" type="submit" disabled={loading}>
                  <span aria-hidden="true">›_</span>{loading ? "Signing in…" : "Open admin dashboard"}
                </button>
              </div>
              <span className="visually-hidden" role="status">{loading ? "Signing in…" : ""}</span>
            </form>
          </div>
          <div className="ops-art" aria-hidden="true">
            <img src="/images/login-operations.jpg" alt="" width="1320" height="880" decoding="async" />
          </div>
        </section>
      </main>
    </>
  );
}
