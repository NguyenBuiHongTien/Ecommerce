import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/sidebar";
import "./HelpDesk.css";

const api = axios.create({ baseURL: (process.env.REACT_APP_API_URL || "") + "/api", timeout: 12000 });
const ticketStates = { open: "Open", awaiting_customer: "Awaiting customer", resolved: "Resolved" };
const communityStates = { open: "Open", locked: "Locked", hidden: "Hidden" };
const dates = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });
const message = (error) => error.response?.data?.message || "Unable to connect. Try again.";
const headers = (token) => ({ Authorization: `Bearer ${token}` });

function ConversationPanel({ id, support, token, states, revision, onChange }) {
  const [item, setItem] = useState(null);
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const path = support ? `/support/${id}` : `/community/manage/${id}`;

  useEffect(() => {
    const controller = new AbortController();
    setError("");
    api.get(path, { headers: headers(token), signal: controller.signal }).then(
      ({ data }) => setItem(data),
      (error) => { if (!controller.signal.aborted) setError(message(error)); }
    );
    return () => controller.abort();
  }, [path, token, revision]);

  async function update(operation, payload, clearReply = false) {
    if (pending) return;
    setPending(true);
    setError("");
    try {
      const { data } = await operation(payload);
      setItem(data);
      if (clearReply) setBody("");
      onChange();
    } catch (error) {
      setError(message(error));
    } finally {
      setPending(false);
    }
  }

  function changeStatus(status) {
    update((payload) => api.patch(support ? path + "/status" : path, payload, { headers: headers(token) }), { status });
  }

  function reply(event) {
    event.preventDefault();
    update((payload) => api.post(path + "/messages", payload, { headers: headers(token) }), { body }, true);
  }

  return (
    <section className="card help-desk-panel" aria-label="Conversation details">
      {error && <p role="alert" className="alert alert-danger">{error}</p>}
      {!item ? !error && <p role="status">Loading conversation…</p> : (
        <>
          <h2>{item.title}</h2>
          <p><strong>Status:</strong> {states[item.status]}</p>
          {support && item.order && <Link to={`/order/${item.order}`}>View related order</Link>}
          {!support && <article className="help-desk-message"><strong>{item.name}</strong><p>{item.body}</p></article>}
          <ol className="help-desk-messages">
            {item.messages.map((entry) => <li className="help-desk-message" key={entry._id}>
              <strong>{entry.name}{entry.staff ? " · Staff" : ""}</strong>
              <time dateTime={entry.at}>{dates.format(new Date(entry.at))}</time>
              <p>{entry.body}</p>
            </li>)}
          </ol>
          {support ? (
            <>
              {item.status !== "resolved" && <form className="help-desk-form" onSubmit={reply}>
                <label>Reply to customer<textarea className="form-control" rows={4} required minLength={2} maxLength={2000}
                  value={body} onChange={(event) => setBody(event.target.value)} /></label>
                <button className="btn btn-primary" disabled={pending}>{pending ? "Saving…" : "Send reply"}</button>
              </form>}
              <button className="btn btn-outline-secondary" type="button" disabled={pending}
                onClick={() => changeStatus(item.status === "resolved" ? "open" : "resolved")}>
                {item.status === "resolved" ? "Reopen request" : "Mark as resolved"}
              </button>
            </>
          ) : <div className="help-desk-actions" aria-label="Moderation actions">
            {Object.entries({ open: "Make public & open", locked: "Lock replies", hidden: "Hide discussion" }).map(([status, label]) => (
              <button key={status} className="btn btn-outline-secondary" type="button" disabled={pending || item.status === status}
                onClick={() => changeStatus(status)}>{label}</button>
            ))}
          </div>}
        </>
      )}
    </section>
  );
}

export default function HelpDesk() {
  const token = useSelector((state) => state.userLogin.userInfo?.token);
  const [support, setSupport] = useState(true);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [revision, setRevision] = useState(0);
  const [list, setList] = useState({ key: "", data: null, error: "" });
  const states = support ? ticketStates : communityStates;
  const path = `/${support ? "support" : "community"}/manage`;
  const key = `${path}:${status}:${page}:${revision}`;
  const { data, error } = list.key === key ? list : {};

  useEffect(() => {
    const controller = new AbortController();
    api.get(path, { params: { page, status: status || undefined }, headers: headers(token), signal: controller.signal }).then(
      ({ data }) => setList({ key, data, error: "" }),
      (error) => { if (!controller.signal.aborted) setList({ key, data: null, error: message(error) }); }
    );
    return () => controller.abort();
  }, [key, path, page, status, token]);

  function switchQueue(isSupport) {
    setSupport(isSupport);
    setStatus("");
    setPage(1);
    setSelected(null);
  }
  const refresh = () => setRevision((value) => value + 1);

  return (
    <>
      <Sidebar />
      <main id="admin-main" tabIndex={-1} className="main-wrap">
        <Header />
        <section className="content-main">
          <div className="content-header"><h1 className="content-title">Help desk</h1></div>
          <div className="help-desk-actions" aria-label="Queues">
            <button type="button" aria-pressed={support} className={`btn ${support ? "btn-primary" : "btn-outline-secondary"}`}
              onClick={() => switchQueue(true)}>Support tickets</button>
            <button type="button" aria-pressed={!support} className={`btn ${support ? "btn-outline-secondary" : "btn-primary"}`}
              onClick={() => switchQueue(false)}>Community moderation</button>
          </div>
          <div className="help-desk-grid">
            <section className="card help-desk-panel" aria-label={support ? "Support ticket queue" : "Community queue"}>
              <label>Filter by status<select className="form-select" value={status} onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}>
                <option value="">All statuses</option>
                {Object.entries(states).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
              </select></label>
              <button className="btn btn-outline-secondary help-desk-refresh" type="button" onClick={refresh}>Refresh queue</button>
              {error ? <p role="alert" className="alert alert-danger">{error}</p> : !data ? <p role="status">Loading queue…</p>
                : data.items.length ? <ul className="help-desk-list">
                  {data.items.map((item) => <li key={item._id}>
                    <button type="button" aria-pressed={selected === item._id} onClick={() => setSelected(item._id)}>
                      <strong>{item.title}</strong><span>{states[item.status]} · {dates.format(new Date(item.updatedAt))}</span>
                    </button>
                  </li>)}
                </ul> : <p>No conversations in this queue.</p>}
              {(page > 1 || data?.hasMore) && <nav className="help-desk-actions" aria-label="Queue pages">
                <button type="button" className="btn btn-outline-secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
                <span>Page {page}</span>
                <button type="button" className="btn btn-outline-secondary" disabled={!data?.hasMore} onClick={() => setPage(page + 1)}>Next</button>
              </nav>}
            </section>
            {selected ? <ConversationPanel key={`${path}/${selected}`} id={selected} support={support} token={token} states={states} revision={revision} onChange={refresh} />
              : <section className="card help-desk-panel"><h2>Conversation</h2><p>Choose an item from the queue to read its messages.</p></section>}
          </div>
        </section>
      </main>
    </>
  );
}
