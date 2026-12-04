import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { listUser } from "../../redux/Actions/UserActions";
import Loading from "../LoadingError/Loading";
import Message from "../LoadingError/Error";

export default function UserComponent() {
  const dispatch = useDispatch();
  const { loading, error, users = [] } = useSelector((state) => state.userList);
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  useEffect(() => {
    dispatch(listUser());
  }, [dispatch]);

  const search = query.trim().toLowerCase();
  const matches = users.filter((user) => {
    const roleMatches = role === "all" || (role === "admin" ? user.isAdmin : !user.isAdmin);
    return roleMatches && [user.name, user.email].some((value) => (value || "").toLowerCase().includes(search));
  });
  const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
  const current = Math.min(page, pageCount);
  const start = (current - 1) * pageSize;

  return (
    <section className="content-main">
      <div className="content-header"><h1 className="content-title">Customers</h1></div>
      <div className="card">
        <div className="card-header admin-directory-controls">
          <label>Search accounts
            <input className="form-control" type="search" value={query} placeholder="Name or email"
              onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
          </label>
          <label>Role
            <select className="form-select" value={role} onChange={(event) => { setRole(event.target.value); setPage(1); }}>
              <option value="all">All roles</option>
              <option value="customer">Customers</option>
              <option value="admin">Administrators</option>
            </select>
          </label>
          <label>Rows per page
            <select className="form-select" value={pageSize}
              onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}>
              <option value={20}>20</option>
              <option value={30}>30</option>
              <option value={40}>40</option>
            </select>
          </label>
        </div>
        <div className="card-body">
          {loading ? <Loading /> : error ? <Message variant="alert-danger">{error}</Message> : matches.length ? (
            <>
              <div className="table-responsive" role="region" aria-label="Customer accounts" tabIndex={0}>
                <table className="table">
                  <thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Role</th></tr></thead>
                  <tbody>
                    {matches.slice(start, start + pageSize).map((user) => (
                      <tr key={user._id}>
                        <th scope="row">{user.name}</th>
                        <td><a href={`mailto:${user.email}`}>{user.email}</a></td>
                        <td><span className="admin-role">{user.isAdmin ? "Admin" : "Customer"}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <nav className="admin-page-controls" aria-label="Customer pages">
                <span role="status">{start + 1}–{Math.min(start + pageSize, matches.length)} of {matches.length} accounts</span>
                <button type="button" className="btn btn-outline-secondary" disabled={current === 1}
                  onClick={() => setPage(current - 1)}>Previous</button>
                <button type="button" className="btn btn-outline-secondary" disabled={current === pageCount}
                  onClick={() => setPage(current + 1)}>Next</button>
              </nav>
            </>
          ) : <p role="status">No matching accounts.</p>}
        </div>
      </div>
    </section>
  );
}
