import { useState } from "react";
import { CATEGORIES } from "../constants/categories";

export default function ListingForm({
  heading,
  submitLabel,
  submittingLabel,
  initialValues = {},
  existingImageUrl = "",
  imageRequired = false,
  onSubmit,
}) {
  const [title, setTitle] = useState(initialValues.title || "");
  const [description, setDescription] = useState(initialValues.description || "");
  const [category, setCategory] = useState(initialValues.category || "");
  const [price, setPrice] = useState(
    initialValues.price !== undefined && initialValues.price !== null ? String(initialValues.price) : ""
  );
  const [country, setCountry] = useState(initialValues.country || "");
  const [location, setLocation] = useState(initialValues.location || "");
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(existingImageUrl);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0] || null;
    setImageFile(file);
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(existingImageUrl);
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!title.trim()) nextErrors.title = "Please enter a title.";
    if (!description.trim()) nextErrors.description = "Please enter a description.";
    if (imageRequired && !imageFile) nextErrors.image = "Please upload a listing image.";
    if (price === "" || Number(price) < 0 || Number.isNaN(Number(price))) {
      nextErrors.price = "Please enter a valid non-negative price.";
    }
    if (!country.trim()) nextErrors.country = "Please enter a country name.";
    if (!location.trim()) nextErrors.location = "Please enter a location.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("description", description.trim());
    formData.append("price", String(Number(price)));
    formData.append("country", country.trim());
    formData.append("location", location.trim());
    if (category) {
      formData.append("category", category);
    }
    if (imageFile) {
      formData.append("image", imageFile);
    }

    setSubmitting(true);
    try {
      await onSubmit(formData);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="form-page">
      <div className="form-card">
        <h1>{heading}</h1>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              type="text"
              className="form-control"
              placeholder="Add a catchy title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            {errors.title && <div className="form-error">{errors.title}</div>}
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              rows="4"
              className="form-control"
              placeholder="Enter description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            {errors.description && <div className="form-error">{errors.description}</div>}
          </div>

          {previewUrl && (
            <div className="form-group">
              <label>{imageFile ? "Selected Image Preview" : "Original Listing Image"}</label>
              <img src={previewUrl} alt="Listing preview" className="preview-img" />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="image">{imageRequired ? "Upload Listing Image" : "Upload New Image (optional)"}</label>
            <input
              id="image"
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              className="form-control"
              onChange={handleImageChange}
            />
            {errors.image && <div className="form-error">{errors.image}</div>}
          </div>

          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              className="form-control"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Select Category</option>
              {CATEGORIES.map((cat) => (
                <option key={cat.name} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="price">Price (&#8377; / Night)</label>
              <input
                id="price"
                type="number"
                min="0"
                className="form-control"
                placeholder="1200"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
              {errors.price && <div className="form-error">{errors.price}</div>}
            </div>

            <div className="form-group">
              <label htmlFor="country">Country</label>
              <input
                id="country"
                type="text"
                className="form-control"
                placeholder="India"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              />
              {errors.country && <div className="form-error">{errors.country}</div>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="location">Location</label>
            <input
              id="location"
              type="text"
              className="form-control"
              placeholder="Manali"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
            {errors.location && <div className="form-error">{errors.location}</div>}
          </div>

          <button type="submit" className="btn-primary-brand" disabled={submitting}>
            {submitting ? submittingLabel : submitLabel}
          </button>
        </form>
      </div>
    </div>
  );
}
