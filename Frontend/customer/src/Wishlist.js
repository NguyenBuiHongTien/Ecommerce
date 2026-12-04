import React, { createContext, useContext, useEffect, useState } from "react";

const WishlistContext = createContext();

export function WishlistProvider({ children }) {
  const [saved, setSaved] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("phoneshop-wishlist") || "[]");
      return Array.isArray(stored) ? stored.filter((id) => typeof id === "string") : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("phoneshop-wishlist", JSON.stringify(saved));
    } catch {
      // The wishlist remains available for this session.
    }
  }, [saved]);

  const toggle = (id) => setSaved((ids) =>
    ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]
  );

  return <WishlistContext.Provider value={{ saved, toggle }}>{children}</WishlistContext.Provider>;
}

export const useWishlist = () => useContext(WishlistContext);

export function SaveButton({ id }) {
  const { saved, toggle } = useWishlist();
  const active = saved.includes(id);
  return (
    <button className="shop-save" type="button" aria-pressed={active} onClick={() => toggle(id)}
      aria-label={active ? "Remove from wishlist" : "Save to wishlist"}>
      <i className={active ? "fas fa-heart" : "far fa-heart"} aria-hidden="true" />
    </button>
  );
}
