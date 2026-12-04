import React from "react";
import Header from "../components/Header";
import Main from "../components/Home/Main";
import Sidebar from "../components/sidebar";

const HomeScreen = () => {
  return (
    <>
      <Sidebar />
      <main id="admin-main" tabIndex={-1} className="main-wrap">
        <Header />
        <Main />
      </main>
    </>
  );
};

export default HomeScreen;
