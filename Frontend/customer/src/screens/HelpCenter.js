import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { Link, useHistory, useParams } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import "./HelpCenter.css";

const topics = { "buying-advice": "Buying advice", "device-help": "Device help", general: "General discussion" };
const reasons = { order: "Order & delivery", payment: "Payment", account: "Account", device: "Device question", other: "Other" };
const statusNames = { open: "Open", locked: "Locked", awaiting_customer: "Waiting for your reply", resolved: "Resolved" };
const covers = {
  "everyday-phone": { src: "/images/community/everyday-phone.jpg", alt: "Điện thoại cạnh sổ tay, bàn phím và đèn bàn, minh họa nhu cầu học tập và làm việc" },
  "data-transfer": { src: "/images/community/data-transfer.jpg", alt: "Ảnh, danh bạ và dữ liệu bảo mật được chuyển giữa hai điện thoại" },
  "large-screen": { src: "/images/community/large-screen.jpg", alt: "Một tay cầm điện thoại nhỏ cạnh điện thoại màn hình lớn được cầm bằng hai tay" },
};
const guides = [
  ["Find your order", "Open your account and select Orders List. Choose an order to see its items, payment and delivery status.", "/profile", "Open my account"],
  ["Check a payment", "Open the order and check its payment status before trying to pay again. Include the order in your support request if you need help.", "/profile", "Find my order"],
  ["Choose a device", "Use Compare in the catalog to review price, availability and ratings side by side. Ask other shoppers for buying advice in Community.", "/products", "Browse devices"],
];
const stamp = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });
const api = axios.create({ baseURL: (process.env.REACT_APP_API_URL || "") + "/api", timeout: 12000 });
const auth = (token) => token ? { Authorization: `Bearer ${token}` } : {};
const errorText = (error) => error.response?.data?.message || "Could not connect. Please try again.";

function useResource(path, token, revision = 0) {
  const [result, setResult] = useState({ data: null, error: "", key: "" });
  const key = JSON.stringify([path, token, revision]);
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    api.get(path, { signal: controller.signal, headers: auth(token) }).then(
      ({ data }) => setResult({ data, error: "", key }),
      (error) => { if (!controller.signal.aborted) setResult({ data: null, error: errorText(error), key }); }
    );
    return () => controller.abort();
  }, [path, token, key]);
  return result.key === key ? result : { data: null, error: "" };
}

function SignIn({ page, id }) {
  const destination = /^[a-f0-9]{24}$/i.test(id || "") ? `/${page}/${id}` : `/${page}`;
  return <p className="help-notice"><Link to={`/login?redirect=${destination}`}>Sign in</Link> to {page === "support" ? "send or track private requests." : "start a discussion or reply."}</p>;
}

function Composer({ support, token, onCreated }) {
  const options = support ? reasons : topics;
  const [kind, setKind] = useState(Object.keys(options)[0]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [order, setOrder] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const orders = useResource(support ? "/orders" : null, token);

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError("");
    try {
      const payload = support ? { title, body, reason: kind, order } : { title, body, topic: kind };
      const { data } = await api.post(support ? "/support" : "/community", payload, { headers: auth(token) });
      onCreated(data._id);
    } catch (error) {
      setError(errorText(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="help-card" id={support ? "new-ticket" : "new-discussion"}>
      <h2>{support ? "Send a request" : "Start a discussion"}</h2>
      <p>{support ? "Only you and the support team can see this request." : "Posts are public. Keep order details and personal information in Support."}</p>
      <form onSubmit={submit} className="help-form">
        <label>{support ? "Reason" : "Topic"}
          <select value={kind} onChange={(event) => setKind(event.target.value)}>
            {Object.entries(options).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
          </select>
        </label>
        <label>{support ? "Subject" : "Title"}<input required minLength={5} maxLength={120} value={title}
          onChange={(event) => setTitle(event.target.value)} /></label>
        {support && (
          <label>Related order (optional)
            <select value={order} onChange={(event) => setOrder(event.target.value)}>
              <option value="">{orders.data ? "No order selected" : orders.error ? "Cannot load orders" : "Loading orders…"}</option>
              {orders.data?.map((item) => <option value={item._id} key={item._id}>Order {item._id.slice(-8).toUpperCase()}</option>)}
            </select>
          </label>
        )}
        <label>{support ? "How can we help?" : "What would you like to discuss?"}
          <textarea required rows={5} minLength={support ? 2 : 10} maxLength={support ? 2000 : 3000}
            value={body} onChange={(event) => setBody(event.target.value)} />
        </label>
        {error && <p className="help-error" role="alert">{error}</p>}
        <button className="shop-button" disabled={pending}>{pending ? "Sending…" : support ? "Send request" : "Publish discussion"}</button>
      </form>
    </section>
  );
}

function Listing({ support, token, root }) {
  const [topic, setTopic] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const params = new URLSearchParams({ page });
  if (topic) params.set("topic", topic);
  if (query) params.set("q", query);
  const { data, error } = useResource(`${root}?${params}`, support ? token : undefined, revision);

  return (
    <section className="help-card">
      <h2>{support ? "Your requests" : "Discussions"}</h2>
      {!support && <form className="help-filters" onSubmit={(event) => { event.preventDefault(); setQuery(search.trim()); setPage(1); }}>
        <label>Search discussions<input type="search" maxLength={100} value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <label>Topic<select value={topic} onChange={(event) => { setTopic(event.target.value); setPage(1); }}>
          <option value="">All topics</option>
          {Object.entries(topics).map(([key, name]) => <option value={key} key={key}>{name}</option>)}
        </select></label>
        <button className="shop-button">Search</button>
      </form>}
      {error ? <div role="alert"><p className="help-error">{error}</p><button type="button" className="shop-text-button" onClick={() => setRevision(revision + 1)}>Try again</button></div>
        : !data ? <p role="status">Loading conversations…</p>
        : !data.items.length ? <p>{support ? "You haven’t sent any requests yet." : "No discussions found."}</p>
        : <ul className="help-list">{data.items.map((item) => (
          <li key={item._id}>
            {!support && covers[item.cover] && <span className="help-article-thumb">
              <img src={covers[item.cover].src} alt="" width="88" height="64" loading="lazy" />
            </span>}
            <div className="help-list-main">
              <Link className="help-list-title" to={`${root}/${item._id}`}>{item.title}</Link>
              <p>{support ? reasons[item.reason] : `${topics[item.topic]} · ${item.name}`} · {stamp.format(new Date(item.updatedAt))}</p>
            </div>
            <span className={`help-status help-status-${item.status}`}>{statusNames[item.status]}</span>
          </li>
        ))}</ul>}
      {(page > 1 || data?.hasMore) && <nav className="help-pager" aria-label="Conversation pages">
        <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span>Page {page}</span>
        <button type="button" disabled={!data?.hasMore} onClick={() => setPage(page + 1)}>Next</button>
      </nav>}
    </section>
  );
}

function CommunityArticle({ article }) {
  const cover = covers[article.cover];
  return (
    <article className="help-editorial">
      <div className="help-article-meta">
        <span>{topics[article.topic]} · {article.name}</span>
        <time dateTime={article.createdAt}>{stamp.format(new Date(article.createdAt))}</time>
      </div>
      {cover && <figure className="help-article-cover"><img src={cover.src} alt={cover.alt} /></figure>}
      <p className="help-article-lead">{article.body}</p>
      {article.sections?.map(({ heading, body }, index) => (
        <section key={index} className="help-article-section">
          <h2>{heading}</h2>
          {body.split(/\n\s*\n/).map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}
        </section>
      ))}
    </article>
  );
}

function Conversation({ id, support, token, root }) {
  const { data, error: loadError } = useResource(`${root}/${id}`, support ? token : undefined);
  const [updated, setUpdated] = useState(null);
  const [body, setBody] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const conversation = updated || data;

  async function reply(event) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError("");
    try {
      const { data } = await api.post(`${root}/${id}/messages`, { body }, { headers: auth(token) });
      setUpdated(data);
      setBody("");
    } catch (error) {
      setError(errorText(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="help-card help-thread">
      <Link to={root}>← {support ? "Back to Support" : "Back to Community"}</Link>
      {loadError ? <p className="help-error" role="alert">{loadError}</p> : !conversation ? <p role="status">Loading conversation…</p> : (
        <>
          <div className="help-thread-heading">
            <h1>{conversation.title}</h1>
            <span className={`help-status help-status-${conversation.status}`}>{statusNames[conversation.status]}</span>
          </div>
          {support && conversation.order && <Link to={`/order/${conversation.order}`}>View related order</Link>}
          {!support && <CommunityArticle article={conversation} />}
          {!support && <h2 className="help-discussion-title">Discussion ({conversation.messages.length})</h2>}
          <ol className="help-messages">
            {conversation.messages.map((entry) => (
              <li className={`help-message${entry.staff ? " help-message-staff" : ""}`} key={entry._id}>
                <h2>{entry.name}{entry.staff && <small>Staff</small>}</h2>
                <time dateTime={entry.at}>{stamp.format(new Date(entry.at))}</time>
                <p>{entry.body}</p>
              </li>
            ))}
          </ol>
          {!support && conversation.status === "locked" ? <p>This discussion is locked.</p>
            : !token ? <SignIn page="community" id={id} />
            : <form className="help-form" onSubmit={reply}>
              <label>{support && conversation.status === "resolved" ? "Reply to reopen this request" : "Your reply"}
                <textarea rows={4} required minLength={2} maxLength={2000} value={body} onChange={(event) => setBody(event.target.value)} />
              </label>
              {error && <p className="help-error" role="alert">{error}</p>}
              <button className="shop-button" disabled={pending}>{pending ? "Sending…" : "Send reply"}</button>
            </form>}
        </>
      )}
    </section>
  );
}

export default function HelpCenter({ support = false }) {
  const { id } = useParams();
  const history = useHistory();
  const token = useSelector((state) => state.userLogin.userInfo?.token);
  const root = support ? "/support" : "/community";

  return (
    <>
      <Header />
      <main id="shop-main" tabIndex={-1} className="shop-shell help-page">
        {id ? support && !token ? <SignIn page="support" id={id} /> :
          <Conversation key={`${root}/${id}/${Boolean(token)}`} id={id} support={support} token={token} root={root} /> : (
          <>
            <div className="help-hero">
              <div className="store-help-symbol" aria-hidden="true"><i className={support ? "fas fa-headset" : "fas fa-comments"} /></div>
              <div className="store-help-copy">
                <span className="store-kicker">{support ? "Help center" : "Device conversations"}</span>
              <h1>{support ? "How can we help?" : "PhoneShop Community"}</h1>
              <p>{support ? "Find your order, resolve a payment question or contact our support team." : "Get buying advice, ask device questions and share what you’ve learned."}</p>
              <a className="shop-button" href={token ? support ? "#new-ticket" : "#new-discussion" : "#help-sign-in"}>
                {support ? "Contact support" : "Start a discussion"}
              </a>
              </div>
            </div>
            {support && <section className="help-card help-guides"><h2>Quick answers</h2>
              {guides.map(([title, body, target, label]) => <details key={title}>
                <summary>{title}</summary><p>{body}</p><Link to={target}>{label}</Link>
              </details>)}
            </section>}
            {!token && <div id="help-sign-in"><SignIn page={support ? "support" : "community"} /></div>}
            <div className="help-grid">
              {(!support || token) && <Listing support={support} token={token} root={root} />}
              {token && <Composer support={support} token={token} onCreated={(newId) => history.push(`${root}/${newId}`)} />}
            </div>
            <nav className="help-crosslink" aria-label="More help">
              {support ? <Link to="/community">Looking for buying advice? Visit Community →</Link> :
                <Link to="/support">Need help with a private order? Contact Support →</Link>}
            </nav>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
