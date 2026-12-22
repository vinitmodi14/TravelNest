import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useFlash } from "../context/FlashContext";
import { FALLBACK_IMAGE } from "../constants/categories";
import ListingMap from "../components/ListingMap";

export default function ListingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showFlash } = useFlash();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const [rating, setRating] = useState(3);
  const [comment, setComment] = useState("");
  const [commentError, setCommentError] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function fetchListing() {
      setLoading(true);
      try {
        const data = await apiRequest(`/listings/${id}`);
        if (!ignore) {
          setListing(data.listing);
        }
      } catch (err) {
        if (!ignore) {
          showFlash("error", err.message || "Listing you requested does not exist.");
          navigate("/listings");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchListing();
    return () => {
      ignore = true;
    };
  }, [id, navigate, showFlash]);

  const handleDeleteListing = async () => {
    setDeleting(true);
    try {
      await apiRequest(`/listings/${id}`, { method: "DELETE" });
      showFlash("success", "Listing deleted!");
      navigate("/listings");
    } catch (err) {
      showFlash("error", err.message || "Failed to delete listing.");
      setDeleting(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    const trimmed = comment.trim();
    if (!trimmed) {
      setCommentError("Please add a comment.");
      return;
    }
    setCommentError("");
    setSubmittingReview(true);

    try {
      const data = await apiRequest(`/listings/${id}/reviews`, {
        method: "POST",
        body: JSON.stringify({ rating: Number(rating), comment: trimmed }),
      });

      setListing((prev) => ({
        ...prev,
        reviews: [...(prev.reviews || []), data.review],
      }));
      setComment("");
      setRating(3);
      showFlash("success", "New review added!");
    } catch (err) {
      showFlash("error", err.message || "Failed to add review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await apiRequest(`/listings/${id}/reviews/${reviewId}`, {
        method: "DELETE",
      });
      setListing((prev) => ({
        ...prev,
        reviews: (prev.reviews || []).filter((rev) => rev._id !== reviewId),
      }));
      showFlash("success", "Review deleted!");
    } catch (err) {
      showFlash("error", err.message || "Failed to delete review.");
    }
  };

  if (loading) {
    return (
      <div className="center-state">
        <div className="spinner"></div>
        <p>Loading listing details...</p>
      </div>
    );
  }

  if (!listing) return null;

  const isOwner = Boolean(user && listing.owner && user._id === listing.owner._id);
  const hostName = listing.owner?.username || "Anonymous";
  const hostInitial = hostName.charAt(0).toUpperCase();
  const reviews = listing.reviews || [];

  return (
    <div className="show-container">
      <h1 className="listing-title">{listing.title}</h1>

      <img
        src={listing.image?.url || FALLBACK_IMAGE}
        className="listing-hero-img"
        alt={listing.title}
      />

      <div className="host-bar">
        <div className="host-avatar">{hostInitial}</div>
        <div className="host-info">
          <span className="host-label">Hosted by</span>
          <span className="host-name">{hostName}</span>
        </div>
      </div>

      <div className="listing-meta">
        <span className="meta-badge">
          <i className="fa-solid fa-location-dot"></i> {listing.location}
        </span>
        <span className="meta-badge">
          <i className="fa-solid fa-earth-americas"></i> {listing.country}
        </span>
        {listing.category && (
          <span className="meta-badge">
            <i className="fa-solid fa-tag"></i> {listing.category}
          </span>
        )}
      </div>

      <div className="listing-price">
        &#8377; {Number(listing.price).toLocaleString("en-IN")} <span>/ Night</span>
      </div>

      <p className="listing-description">{listing.description}</p>

      {isOwner && (
        <div className="action-btns">
          <Link to={`/listings/${listing._id}/edit`} className="btn-edit">
            <i className="fa-regular fa-pen-to-square"></i> Edit
          </Link>
          <button
            type="button"
            className="btn-delete"
            onClick={handleDeleteListing}
            disabled={deleting}
          >
            <i className="fa-regular fa-trash-can"></i> {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      )}

      <hr style={{ borderColor: "#e0e0e0", marginBottom: "32px" }} />

      <h4 className="section-title">Leave a Review</h4>
      {user ? (
        <div className="review-form-card">
          <form onSubmit={handleReviewSubmit} noValidate>
            <div>
              <label htmlFor="rating">
                Rating: <strong>{rating}</strong> / 5
              </label>
              <input
                type="range"
                id="rating"
                min="1"
                max="5"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
              />
            </div>

            <div>
              <label htmlFor="comment">Your Comment</label>
              <textarea
                id="comment"
                rows="4"
                placeholder="Share your experience..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              {commentError && <div className="form-error" style={{ marginBottom: "10px" }}>{commentError}</div>}
            </div>

            <button type="submit" className="btn-submit-review" disabled={submittingReview}>
              {submittingReview ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        </div>
      ) : (
        <p style={{ color: "#666", marginBottom: "28px" }}>
          <Link to="/login" state={{ from: `/listings/${id}` }} style={{ color: "#fe434d", fontWeight: 600 }}>
            Login
          </Link>{" "}
          to leave a review.
        </p>
      )}

      {reviews.length > 0 ? (
        <>
          <h4 className="section-title">All Reviews ({reviews.length})</h4>
          <div className="reviews-grid">
            {reviews.map((review) => {
              const isAuthor = Boolean(user && review.author && user._id === review.author._id);
              return (
                <div key={review._id} className="review-card">
                  <p className="reviewer-name">
                    <i className="fa-regular fa-user" style={{ marginRight: "6px" }}></i>
                    {review.author?.username || "Guest"}
                  </p>
                  <p className="review-stars">
                    {"★".repeat(review.rating)}
                    {"☆".repeat(5 - review.rating)} ({review.rating}/5)
                  </p>
                  <p className="review-comment">{review.comment}</p>
                  {isAuthor && (
                    <button
                      type="button"
                      className="btn-delete-review"
                      onClick={() => handleDeleteReview(review._id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <p style={{ color: "#888", fontStyle: "italic", marginBottom: "28px" }}>
          No reviews yet. Be the first to review!
        </p>
      )}

      <h3 className="section-title">Where you&apos;ll be</h3>
      <ListingMap
        coordinates={listing.geometry?.coordinates}
        locationText={`${listing.location}, ${listing.country}`}
      />
    </div>
  );
}
