const Listing = require("../models/listing");
const { cloudinary } = require("../cloudConfig");
const ExpressError = require("../utils/ExpressError");

async function geocode(address) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`;
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "TravelNestApp/1.0",
      },
    });
    const data = await response.json();
    if (Array.isArray(data) && data.length > 0) {
      return [parseFloat(data[0].lon), parseFloat(data[0].lat)];
    }
  } catch (err) {
    console.log("Geocoding Error:", err);
  }
  return [72.3693, 23.588];
}

module.exports.index = async (req, res) => {
  const { category, search } = req.query;
  const filter = {};
  if (category) {
    filter.category = category;
  }
  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { title: { $regex: escapedSearch, $options: "i" } },
      { location: { $regex: escapedSearch, $options: "i" } },
      { country: { $regex: escapedSearch, $options: "i" } },
      { description: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  const listings = await Listing.find(filter).populate("owner", "username");
  res.status(200).json({ listings });
};

module.exports.createListing = async (req, res) => {
  const listingData = { ...req.validatedListing };

  if (!req.file && !listingData.image) {
    throw new ExpressError(400, "Please upload a listing image.");
  }

  const coordinates = await geocode(`${listingData.location}, ${listingData.country}`);
  const newListing = new Listing(listingData);
  newListing.geometry = {
    type: "Point",
    coordinates,
  };
  newListing.owner = req.user._id;

  if (req.file) {
    const url = req.file.path || req.file.secure_url || req.file.url;
    const filename = req.file.filename || req.file.public_id;
    newListing.image = { url, filename };
  } else if (listingData.image) {
    newListing.image = { url: listingData.image, filename: "external-image" };
  }

  if (!newListing.category) {
    delete newListing.category;
  }

  await newListing.save();
  await newListing.populate("owner", "username");

  res.status(201).json({
    message: "New listing created!",
    listing: newListing,
  });
};

module.exports.showListing = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({ path: "reviews", populate: { path: "author", select: "username" } })
    .populate("owner", "username");

  if (!listing) {
    throw new ExpressError(404, "Listing you requested does not exist.");
  }

  res.status(200).json({ listing });
};

module.exports.updateListing = async (req, res) => {
  const { id } = req.params;
  const existing = await Listing.findById(id);
  if (!existing) {
    throw new ExpressError(404, "Listing not found.");
  }

  const updateData = { ...req.validatedListing };
  delete updateData.image;
  if (!updateData.category) {
    delete updateData.category;
  }

  const coordinates = await geocode(`${updateData.location}, ${updateData.country}`);
  updateData.geometry = {
    type: "Point",
    coordinates,
  };

  if (req.file) {
    if (existing.image && existing.image.filename && existing.image.filename !== "listingimage") {
      try {
        await cloudinary.uploader.destroy(existing.image.filename);
      } catch (err) {
        console.log("Cloudinary cleanup error:", err);
      }
    }
    const url = req.file.path || req.file.secure_url || req.file.url;
    const filename = req.file.filename || req.file.public_id;
    updateData.image = { url, filename };
  }

  const updatedListing = await Listing.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  })
    .populate({ path: "reviews", populate: { path: "author", select: "username" } })
    .populate("owner", "username");

  res.status(200).json({
    message: "Listing updated!",
    listing: updatedListing,
  });
};

module.exports.deleteListing = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    throw new ExpressError(404, "Listing not found.");
  }

  if (listing.image && listing.image.filename && listing.image.filename !== "listingimage") {
    try {
      await cloudinary.uploader.destroy(listing.image.filename);
    } catch (err) {
      console.log("Cloudinary cleanup error:", err);
    }
  }

  await Listing.findByIdAndDelete(id);
  res.status(200).json({ message: "Listing deleted!" });
};
