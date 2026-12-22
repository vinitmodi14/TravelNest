import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useFlash } from "../context/FlashContext";
import ListingForm from "../components/ListingForm";

export default function EditListingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showFlash } = useFlash();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    async function fetchListing() {
      try {
        const data = await apiRequest(`/listings/${id}`);
        if (ignore) return;

        if (user && data.listing.owner && data.listing.owner._id !== user._id) {
          showFlash("error", "You are not the owner of this listing.");
          navigate(`/listings/${id}`);
          return;
        }
        setListing(data.listing);
      } catch (err) {
        if (!ignore) {
          showFlash("error", err.message || "Listing not found.");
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
  }, [id, user, navigate, showFlash]);

  const handleUpdate = async (formData) => {
    try {
      await apiRequest(`/listings/${id}`, {
        method: "PUT",
        body: formData,
      });
      showFlash("success", "Listing updated!");
      navigate(`/listings/${id}`);
    } catch (err) {
      showFlash("error", err.message || "Failed to update listing.");
    }
  };

  if (loading) {
    return (
      <div className="center-state">
        <div className="spinner"></div>
        <p>Loading listing...</p>
      </div>
    );
  }

  if (!listing) return null;

  return (
    <ListingForm
      heading="Edit Listing"
      submitLabel="Save Changes"
      submittingLabel="Saving..."
      initialValues={listing}
      existingImageUrl={listing.image?.url || ""}
      imageRequired={false}
      onSubmit={handleUpdate}
    />
  );
}
