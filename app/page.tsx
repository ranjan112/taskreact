"use client"
import React, { useEffect, useState } from "react";
import { Search } from "lucide-react";

const API_URL = "https://closet-recruiting-api.azurewebsites.net/api/data";

export default function StorePage() {
  const [items, setItems] = useState([]);
  const [visibleItems, setVisibleItems] = useState([]);
  const [filters, setFilters] = useState({ paid: false, free: false, viewonly: false });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  // ✅ Load filters/search from URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setFilters({
      paid: params.get("paid") === "true",
      free: params.get("free") === "true",
      viewonly: params.get("viewonly") === "true",
    });
    setSearch(params.get("q") || "");
  }, []);

  // ✅ Fetch API data
  useEffect(() => {
    setLoading(true);
    fetch(API_URL)
      .then((res) => res.json())
      .then((data) => {
        setItems(data);
        setVisibleItems(data.slice(0, 20));
      })
      .finally(() => setLoading(false));
  }, []);

  // ✅ Infinite scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 100) {
        setPage((p) => p + 1);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setVisibleItems(filteredItems().slice(0, page * 20));
  }, [page, filters, search, items]);

  // ✅ Update URL on filter/search change
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.paid) params.set("paid", "true");
    if (filters.free) params.set("free", "true");
    if (filters.viewonly) params.set("viewonly", "true");
    if (search) params.set("q", search);
    window.history.replaceState({}, "", `${window.location.pathname}?${params.toString()}`);
  }, [filters, search]);

  // ✅ Reset filters + search
  const resetFilters = () => {
    setFilters({ paid: false, free: false, viewonly: false });
    setSearch("");
    setPage(1);
  };
  

  // ✅ Pricing detection helper
  function detectPricing(it) {
    if (it.pricingOption === 0) return "free";
    if (it.pricingOption === 1) return "paid";
    if (it.pricingOption === 2) return "viewonly";
    return "viewonly";
  }

  // ✅ Filtering logic
  function filteredItems() {
    let data = [...items];

    // Apply pricing filter
    const active = Object.keys(filters).filter((k) => filters[k]);
    if (active.length > 0) {
      data = data.filter((it) => active.includes(detectPricing(it)));
    }

    // Apply search filter
    if (search) {
      const s = search.toLowerCase();
      data = data.filter(
        (it) =>
          (it.title && it.title.toLowerCase().includes(s)) ||
          (it.creator && it.creator.toLowerCase().includes(s))
      );
    }

    return data;
  }

  const results = filteredItems();

  return (
    <div className="p-6 max-w-7xl mx-auto bg-amber-100">
     
    {/* Header */}
    <header className="flex justify-between items-center mb-6 p-4 border-b">
      <h1 className="text-2xl font-bold text-green-600">CONNECT</h1>
      <button className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700">
        Required Feature
      </button>
    </header>
      {/* ✅ Search box with Lucide icon */}
      <div className="flex flex-wrap gap-4 mb-4 items-center">
        <div className="relative flex-1 min-w-[250px]">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1); // reset pagination on new search
            }}
            placeholder="Find the items you are looking for"
            className="border px-3 py-2 pr-10 rounded-md text-sm w-full"
          />
          {/* ✅ Search icon - just for looks now */}
          <div className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400">
            <Search className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* ✅ Filters with green border + Reset button on right */}
      <div className="flex justify-between items-center border border-green-500 rounded-md p-3 mb-6">
        <div className="flex gap-6 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={filters.paid}
              onChange={(e) => setFilters({ ...filters, paid: e.target.checked })}
            />
            Paid
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={filters.free}
              onChange={(e) => setFilters({ ...filters, free: e.target.checked })}
            />
            Free
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={filters.viewonly}
              onChange={(e) => setFilters({ ...filters, viewonly: e.target.checked })}
            />
            View Only
          </label>
        </div>

        <button
          onClick={resetFilters}
          className="px-4 py-2 rounded-md bg-green-500 text-white hover:bg-green-600 text-sm"
        >
          Reset
        </button>
      </div>

      {/* ✅ Loading spinner */}
      {loading && (
        <div className="flex justify-center py-10">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-green-500 border-t-transparent"></div>
        </div>
      )}

      {/* ✅ No results state */}
      {!loading && results.length === 0 && (
        <div className="text-center text-gray-500 py-10">No results found.</div>
      )}

      {/* ✅ Content Grid */}
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
        {visibleItems.map((it, idx) => {
          const image = it.imagePath;
          const title = it.title || "Untitled";
          const userName = it.creator || "Unknown";

          let pricingLabel = "View Only";
          if (it.pricingOption === 0) pricingLabel = "Free";
          if (it.pricingOption === 1) pricingLabel = `₹${it.price}`;
          if (it.pricingOption === 2) pricingLabel = "View Only";

          return (
            <article
              key={it.id ?? `${userName}-${idx}`}
              className="border rounded-lg overflow-hidden bg-white flex flex-col shadow-sm"
            >
              <div className="h-70 bg-gray-100 flex items-center justify-center">
                {image ? (
                  <img src={image} alt={title} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-gray-400 text-sm">No image</span>
                )}
              </div>
              <div className="p-3 flex flex-col gap-2 flex-1">
                <div className="font-semibold text-sm truncate" title={title}>
                  {title}
                </div>
                <div className="text-xs text-gray-500">{userName}</div>
                <div className="mt-auto inline-block border border-gray-300 rounded-md px-2 py-1 text-xs bg-gray-50">
                  {pricingLabel}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

