import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { register } from "../redux/Actions/UserActions";
import Header from "./../components/Header";
import Message from "./../components/LoadingError/Error";
import Loading from "./../components/LoadingError/Loading";

const Register = ({ location, history }) => {
  window.scrollTo(0, 0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const dispatch = useDispatch();
  const redirect = location.search ? location.search.split("="[1]) : "/";

  const userRegister = useSelector((state) => state.userRegister);
  const { error, loading, userInfo } = userRegister;

  useEffect(() => {
    if (userInfo) {
      history.push(redirect);
    }
  }, [userInfo, history, redirect]);

  const submitHandler = (e) => {
    e.preventDefault();
    dispatch(register(name, email, password));
  };
  return (
    <>
      <Header />
      <main id="shop-main" tabIndex={-1} className="store-wrap store-register">
        <div className="store-register-art"><img src="/images/store-hub.jpg" alt="" /><span className="store-kicker">PhoneShop · Member space</span></div><div className="store-form-panel">{error && <Message variant="alert-danger">{error}</Message>}
        {loading && <Loading />}
        <form
          className="Login store-register-form"
          onSubmit={submitHandler}
        >
          <h1>Create an account</h1>
          <label className="shop-field" htmlFor="register-0">
            <span>Username</span>
            <input id="register-0" autoComplete="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          </label>
          <label className="shop-field" htmlFor="register-1">
            <span>Email</span>
            <input id="register-1" autoComplete="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          </label>
          <label className="shop-field" htmlFor="register-2">
            <span>Password</span>
            <input id="register-2" autoComplete="new-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          </label>

          <button type="submit" disabled={loading}>Register</button>
          <p>
            <Link to={redirect ? `/login?redirect=${redirect}` : "/login"}>
              Already have an account? <strong>Sign in</strong>
            </Link>
          </p>
        </form></div>
      </main>
    </>
  );
};

export default Register;
