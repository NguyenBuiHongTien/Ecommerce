import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/Actions/UserActions";

export default function Header() {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.userLogin);

  return (
    <header className="main-header admin-header">
      <span>Store management</span>
      <div>
        <span className="admin-avatar" aria-hidden="true">{userInfo?.name?.charAt(0).toUpperCase() || "A"}</span>
        <strong>{userInfo?.name}</strong>
        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => dispatch(logout())}>Sign out</button>
      </div>
    </header>
  );
}
