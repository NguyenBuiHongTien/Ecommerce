import React from "react";
import { useLocation } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Catalog from "../components/Catalog";

export default function ProductScreen() {
  const { pathname, search } = useLocation();
  const wishlist = pathname.toLowerCase() === "/wishlist";
  const query = new URLSearchParams(search).get("q") || "";
  return (
    <>
      <Header />
      <main id="shop-main" tabIndex={-1}><Catalog key={pathname + search} wishlist={wishlist} initialQuery={query} compareMode={new URLSearchParams(search).get("view") === "compare"} /></main>
      <Footer />
    </>
  );
}
