import React, { useEffect } from "react";
import { BrowserRouter as Router, Route, Switch, useHistory, useLocation } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import "./App.css";
import PrivateRouter from "./PrivateRouter";
import "./responsive.css";
import "./Modern.css";
import "./Storefront.css";
import { WishlistProvider } from "./Wishlist";
import CartScreen from "./screens/CartScreen";
import HomeScreen from "./screens/HomeScreen";
import Login from "./screens/Login";
import NotFound from "./screens/NotFound";
import OrderScreen from "./screens/OrderScreen";
import PaymentScreen from "./screens/PaymentScreen";
import PlaceOrderScreen from "./screens/PlaceOrderScreen";
import ProfileScreen from "./screens/ProfileScreen";
import Register from "./screens/Register";
import ShippingScreen from "./screens/ShippingScreen";
import SingleProduct from "./screens/SingleProduct";
import ProductScreen from "./screens/ProductScreen";
import HelpCenter from "./screens/HelpCenter";

function StoreScroll() {
  const { pathname } = useLocation();
  const history = useHistory();

  useEffect(() => {
    if (history.action === "PUSH") window.scrollTo(0, 0);
  }, [history, pathname]);

  return null;
}

const App = () => {
  return (
    <WishlistProvider>
    <Router>
      <StoreScroll />
      <Switch>
        <Route path="/" component={HomeScreen} exact />
        <Route path="/products/:id" component={SingleProduct} />
        <Route path="/login" component={Login} />
        <Route path={["/products", "/wishlist"]} component={ProductScreen} exact />
        <Route path="/register" component={Register} />
        <Route exact path={["/community", "/community/:id"]}><HelpCenter key="community" /></Route>
        <Route exact path={["/support", "/support/:id"]}><HelpCenter key="support" support /></Route>
        <PrivateRouter path="/profile" component={ProfileScreen} />
        <Route path="/cart/:id?" component={CartScreen} />
        <PrivateRouter path="/shipping" component={ShippingScreen} />
        <PrivateRouter path="/payment" component={PaymentScreen} />
        <PrivateRouter path="/placeorder" component={PlaceOrderScreen} />
        <PrivateRouter path="/order/:id" component={OrderScreen} />
        <Route path="*" component={NotFound} />
      </Switch>
    </Router>
    </WishlistProvider>
  );
};

export default App;
