const jwt = require("jsonwebtoken");
const Listing = require("./models/listing");
const Review = require("./models/review");
const User = require("./models/user");
const { listingSchema, reviewSchema } = require("./schema.js");
const ExpressError = require("./utils/ExpressError.js");

const getJwtSecret = () => {
  return process.env.JWT_SECRET || process.env.SECRET || process.env.SESSION_SECRET || "travelnest-dev-jwt-secret";
};

module.exports.getJwtSecret = getJwtSecret;

module.exports.signToken = (userId) => {
  return jwt.sign({ id: userId }, getJwtSecret(), { expiresIn: "7d" });
};

module.exports.isLoggedIn = async (req, res, next) => {
  try {
    let token = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.slice(7).trim();
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return next(new ExpressError(401, "You must be logged in to perform this action."));
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.id);
    if (!user) {
      return next(new ExpressError(401, "User account no longer exists."));
    }

    req.user = user;
    next();
  } catch (err) {
    return next(new ExpressError(401, "Invalid or expired authentication token. Please login again."));
  }
};

module.exports.isOwner = async (req, res, next) => {
  try {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
      return next(new ExpressError(404, "Listing not found."));
    }
    if (!listing.owner || !listing.owner.equals(req.user._id)) {
      return next(new ExpressError(403, "You are not the owner of this listing."));
    }
    next();
  } catch (err) {
    next(err);
  }
};

module.exports.isReviewAuthor = async (req, res, next) => {
  try {
    const { reviewId } = req.params;
    const review = await Review.findById(reviewId);
    if (!review) {
      return next(new ExpressError(404, "Review not found."));
    }
    if (!review.author || !review.author.equals(req.user._id)) {
      return next(new ExpressError(403, "You are not the author of this review."));
    }
    next();
  } catch (err) {
    next(err);
  }
};

module.exports.validateSchema = (req, res, next) => {
  // Support both flat payloads and nested { listing: { ... } } payloads
  const payload = req.body && req.body.listing ? req.body.listing : req.body;
  const { error, value } = listingSchema.validate(payload, { abortEarly: false, stripUnknown: true });
  if (error) {
    const errmsg = error.details.map((el) => el.message).join(", ");
    return next(new ExpressError(400, errmsg));
  }
  req.validatedListing = value;
  next();
};

module.exports.validateReview = (req, res, next) => {
  const payload = req.body && req.body.review ? req.body.review : req.body;
  const { error, value } = reviewSchema.validate(payload, { abortEarly: false, stripUnknown: true });
  if (error) {
    const errmsg = error.details.map((el) => el.message).join(", ");
    return next(new ExpressError(400, errmsg));
  }
  req.validatedReview = value;
  next();
};
