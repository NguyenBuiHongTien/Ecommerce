import moment from "moment";
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { NavLink, useLocation } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import StoreIntro from "../components/StoreIntro";
import ProfileTabs from "../components/profileComponents/ProfileTabs";
import Orders from "../components/profileComponents/Orders";
import { ListMyOrders } from "../redux/Actions/OrderActions";
import { getUserDetails } from "../redux/Actions/UserActions";

export default function ProfileScreen() {
  const dispatch = useDispatch();
  const { search } = useLocation();
  const { userInfo } = useSelector((state) => state.userLogin);
  const { loading, error, orders } = useSelector((state) => state.orderListMy);
  const showOrders = new URLSearchParams(search).get("tab") === "orders";

  useEffect(() => {
    window.scrollTo(0, 0);
    dispatch(ListMyOrders());
    dispatch(getUserDetails("profile"));
  }, [dispatch]);

  return (
    <>
      <Header />
      <main id="shop-main" tabIndex={-1} className="store-wrap store-profile">
        <StoreIntro label="Member space" title="Your account">
          Manage your profile and find your orders{userInfo?.name ? `, ${userInfo.name}` : ""}.
        </StoreIntro>
        {userInfo?.createdAt && <p className="store-member-since">Member since {moment(userInfo.createdAt).format("LL")}</p>}
        <nav className="store-profile-nav" aria-label="Account sections">
          <NavLink to="/profile" isActive={() => !showOrders}><i className="far fa-user" aria-hidden="true" /> Profile settings</NavLink>
          <NavLink to="/profile?tab=orders" isActive={() => showOrders}><i className="fas fa-receipt" aria-hidden="true" /> Order history</NavLink>
        </nav>
        <section className="store-form-panel" hidden={showOrders} aria-label="Profile settings"><ProfileTabs /></section>
        <section className="store-form-panel" hidden={!showOrders} aria-label="Order history"><Orders orders={orders} loading={loading} error={error} /></section>
      </main>
      <Footer />
    </>
  );
}
