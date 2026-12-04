import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { lisCategories } from "../redux/Actions/CategoryActions";
import { listProduct } from "../redux/Actions/ProductActions";
import { SaveButton, useWishlist } from "../Wishlist";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const maxCompared = 3;
const sortOptions = {
  recent: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating,
};

function DeviceComparison({ devices, categoryName, onRemove, onClear }) {
  const rows = [
    ["Price", (device) => usd.format(device.price)],
    ["Availability", (device) => device.countInStock > 0 ? "In stock" : "Sold out"],
    ["Rating", (device) => device.numReviews > 0 ? `${device.rating} / 5 (${device.numReviews})` : "No reviews"],
    ["Category", (device) => categoryName(device.category) || "—"],
  ];
  return (
    <section className="shop-compare" aria-labelledby="compare-title">
      <div className="shop-compare-heading">
        <div>
          <h2 id="compare-title">Compare devices</h2>
          <p role="status">{devices.length} of {maxCompared} selected</p>
        </div>
        <button className="shop-text-button" type="button" onClick={onClear}>Clear comparison</button>
      </div>
      <div className="shop-compare-scroll" role="region" aria-label="Device comparison table" tabIndex={0}>
        <table aria-labelledby="compare-title">
          <thead>
            <tr>
              <th scope="col">Device</th>
              {devices.map((device) => (
                <th scope="col" key={device._id}>
                  <Link to={`/products/${device._id}`}>{device.name}</Link>
                  <button className="shop-text-button" type="button" onClick={() => onRemove(device._id)}
                    aria-label={`Remove ${device.name} from comparison`}>Remove</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, getValue]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {devices.map((device) => <td key={device._id}>{getValue(device)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function Catalog({ featured, wishlist, initialQuery = "", compareMode = false }) {
  const dispatch = useDispatch();
  const { products = [], loading, error } = useSelector((state) => state.productList);
  const { categories = [] } = useSelector((state) => state.categoryList);
  const { saved } = useWishlist();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("recent");
  const [inStock, setInStock] = useState(false);
  const [limit, setLimit] = useState(12);
  const [comparison, setComparison] = useState([]);
  const Title = featured ? "h2" : "h1";

  useEffect(() => {
    dispatch(listProduct());
    dispatch(lisCategories());
  }, [dispatch]);

  const categoryNames = new Map(categories.map(({ _id, name }) => [_id, name]));
  const categoryName = (value) => categoryNames.get(value) || (/^[a-f0-9]{24}$/i.test(value || "") ? "" : value || "");

  const matches = products.filter((product) =>
    (!wishlist || saved.includes(product._id)) &&
    (!category || categoryName(product.category) === category) &&
    (!inStock || product.countInStock > 0) &&
    `${product.name} ${categoryName(product.category)}`.toLowerCase().includes(query.trim().toLowerCase())
  ).sort(sortOptions[sort]);
  const visible = matches.slice(0, featured ? 4 : limit);
  const compared = comparison.map((id) => products.find((device) => device._id === id)).filter(Boolean);

  function toggleComparison(id) {
    setComparison((selection) => {
      if (selection.includes(id)) return selection.filter((item) => item !== id);
      return selection.length < maxCompared ? [...selection, id] : selection;
    });
  }

  function reset() {
    setQuery("");
    setCategory("");
    setSort("recent");
    setInStock(false);
    setLimit(12);
  }

  return (
    <section className="shop-shell shop-catalog" aria-labelledby="catalog-title">
      <div className="store-page-intro shop-section-head">
        <span className="store-kicker">{wishlist ? "Your shopping space" : "Device library"}</span>
        <Title id="catalog-title">{wishlist ? "Your wishlist" : featured ? "Explore devices" : compareMode ? "Compare devices" : "Shop phones"}</Title>
        <p>{wishlist ? "Your shortlist, ready whenever you are." : compareMode ? "Select up to three phones to open a side-by-side comparison." : "Find the devices that meet your needs and build a shortlist."}</p>
        {featured && <Link to="/products">View all devices <span aria-hidden="true">→</span></Link>}
      </div>
      <div className={featured || wishlist ? "store-catalog-layout store-catalog-full" : "store-catalog-layout"}>
          {!featured && !wishlist && (
          <aside className="shop-filters" aria-label="Product filters"><h2>Filters</h2>
            <label>Search<input type="search" value={query} placeholder="Name or category"
              onChange={(event) => { setQuery(event.target.value); setLimit(12); }} /></label>
            <label>Category<select value={category} onChange={(event) => { setCategory(event.target.value); setLimit(12); }}>
              <option value="">All categories</option>
              {categories.map(({ _id, name }) => <option key={_id} value={name}>{name}</option>)}
            </select></label>
            <label>Sort by<select value={sort} onChange={(event) => { setSort(event.target.value); setLimit(12); }}>
              <option value="recent">Newest</option><option value="low">Price, low to high</option>
              <option value="high">Price, high to low</option><option value="rating">Highest rated</option>
            </select></label>
            <label className="shop-stock-filter"><input type="checkbox" checked={inStock}
              onChange={(event) => { setInStock(event.target.checked); setLimit(12); }} /> In stock only</label>
            <button className="shop-reset" type="button" onClick={reset}>Clear filters</button>
          </aside>
          )}
          <div className="store-catalog-results">
          {!featured && !loading && !error && <p className="shop-result-count" aria-live="polite">{matches.length} {matches.length === 1 ? "device" : "devices"}</p>}
          {!featured && !wishlist && compared.length > 0 && (
          <DeviceComparison devices={compared} categoryName={categoryName}
            onRemove={toggleComparison} onClear={() => setComparison([])} />
          )}
          {loading ? (
          <>
            <p role="status" className="visually-hidden">Loading devices…</p>
            <div className="shop-grid" aria-hidden="true">
              {Array.from({ length: 4 }, (_, index) => (
                <div className="shop-product shop-skeleton" key={index}><span /><span /><span /></div>
              ))}
            </div>
          </>
          ) : error ? <p role="alert" className="alert alert-danger">{error}</p> :
          !visible.length ? (
            <div className="shop-empty">
              <h2>{wishlist ? "Your wishlist is empty" : "No matching devices"}</h2>
              {wishlist ? <Link to="/products">Explore devices</Link> : <button type="button" onClick={reset}>Clear filters</button>}
            </div>
          ) : (
            <div className="shop-grid">
              {visible.map((product) => (
                <article className="shop-product" key={product._id}>
                  <div className="shop-product-visual">
                    <Link to={`/products/${product._id}`} aria-label={product.name}>
                      <img loading="lazy" src={product.image?.url || (typeof product.image === "string" ? product.image : "/images/not-found.png")} alt="" />
                    </Link>
                    <SaveButton id={product._id} />
                  </div>
                  <div className="shop-product-info">
                    <p>{categoryName(product.category)}</p>
                    <h3><Link to={`/products/${product._id}`}>{product.name}</Link></h3>
                    {product.numReviews > 0 && (
                      <p>{product.rating} / 5 · {product.numReviews} {product.numReviews === 1 ? "review" : "reviews"}</p>
                    )}
                    <div><strong>{usd.format(product.price)}</strong>
                      <span className={product.countInStock > 0 ? "shop-available" : "shop-unavailable"}>
                        {product.countInStock > 0 ? "In stock" : "Sold out"}
                      </span>
                    </div>
                    {!featured && !wishlist && (
                      <label className="shop-compare-option">
                        <input type="checkbox" checked={comparison.includes(product._id)}
                          disabled={comparison.length >= maxCompared && !comparison.includes(product._id)}
                          aria-label={`Compare ${product.name}`} onChange={() => toggleComparison(product._id)} />
                        Compare
                      </label>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
          {!featured && !loading && !error && visible.length < matches.length &&
          <button type="button" className="shop-button shop-more" onClick={() => setLimit(limit + 12)}>Show more</button>}
          </div>
      </div>
    </section>
  );
}
