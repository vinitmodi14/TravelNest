import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useFlash } from "../context/FlashContext";
import ListingForm from "../components/ListingForm";

export default function NewListingPage() {
  const navigate = useNavigate();
  const { showFlash } = useFlash();

  const handleCreate = async (formData) => {
    try {
      const data = await apiRequest("/listings", {
        method: "POST",
        body: formData,
      });
      showFlash("success", "New listing created!");
      navigate(`/listings/${data.listing._id}`);
    } catch (err) {
      showFlash("error", err.message || "Failed to create listing.");
    }
  };

  return (
    <ListingForm
      heading="Create New Listing"
      submitLabel="Add Listing"
      submittingLabel="Creating..."
      imageRequired
      onSubmit={handleCreate}
    />
  );
}
