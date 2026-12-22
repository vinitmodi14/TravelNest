import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { CATEGORIES, FALLBACK_IMAGE } from "../constants/categories";

export default function ListingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showTaxes, setShowTaxes] = useState(false);

  const selectedCategory = searchParams.get("category") || "";
  const searchQuery = searchParams.get("search") || "";

  useEffect(() => {
    let ignore = false;

    async function fetchListings() {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        if (selectedCategory) params.set("category", selectedCategory);
        if (searchQuery) params.set("search", searchQuery);

        const qs = params.toString();
        const data = await apiRequest(`/listings${qs ? `?${qs}` : ""}`);
        if (!ignore) {
          setListings(data.listings || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load listings.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchListings();
    return () => {
      ignore = true;
    };
  }, [selectedCategory, searchQuery]);

  const handleCategoryClick = (categoryName) => {
    const next = new URLSearchParams(searchParams);
    if (selectedCategory === categoryName) {
      next.delete("category");
    } else {
      next.set("category", categoryName);
    }
    setSearchParams(next);
  };

  return (
    <>
      <div id="filters-bar">
        <div id="filters">
          {CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat.name}
              className={`filter ${selectedCategory === cat.name ? "active" : ""}`}
              onClick={() => handleCategoryClick(cat.name)}
            >
              <div>
                <i className={cat.icon}></i>
              </div>
              <p>{cat.name}</p>
            </button>
          ))}
        </div>

        <label className="tax-toggle" htmlFor="switchCheckDefault">
          <span>Display total after taxes</span>
          <input
            type="checkbox"
            id="switchCheckDefault"
            checked={showTaxes}
            onChange={(e) => setShowTaxes(e.target.checked)}
          />
        </label>
      </div>

      <div className="listings-container">
        {loading ? (
          <div className="center-state">
            <div className="spinner"></div>
            <p>Loading stays...</p>
          </div>
        ) : error ? (
          <div className="center-state">
            <p style={{ color: "#c62828", fontWeight: 600 }}>{error}</p>
          </div>
        ) : listings.length === 0 ? (
          <div className="center-state">
            <p>No listings found matching your filters.</p>
          </div>
        ) : (
          <div className="listings-grid">
            {listings.map((listing) => (
              <Link key={listing._id} to={`/listings/${listing._id}`} className="listing-link">
                <div className="listing-card">
                  <div className="img-wrapper">
                    <img
                      src={listing.image?.url || FALLBACK_IMAGE}
                      className="card-img-top"
                      alt={listing.title}
                    />
                  </div>
                  <div className="card-body">
                    <h5 className="card-title">{listing.title}</h5>
                    <p className="card-location">
                      {listing.location}, {listing.country}
                    </p>
                    <p className="card-price">
                      &#8377; <span>{Number(listing.price).toLocaleString("en-IN")}</span> / Night
                      {showTaxes && <span className="tax-info"> &nbsp;+ 18% GST</span>}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
