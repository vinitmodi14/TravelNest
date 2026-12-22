const Joi = require("joi");

const CATEGORIES = [
  "Trending",
  "Rooms",
  "Iconic City",
  "Mountains",
  "Castles",
  "Amazing Pools",
  "Camping",
  "Farms",
  "Arctic",
  "Mansion",
];

module.exports.CATEGORIES = CATEGORIES;

module.exports.listingSchema = Joi.object({
  title: Joi.string().trim().required(),
  description: Joi.string().trim().required(),
  location: Joi.string().trim().required(),
  country: Joi.string().trim().required(),
  price: Joi.number().required().min(0),
  image: Joi.string().allow("", null),
  category: Joi.string().valid(...CATEGORIES).allow("", null),
});

module.exports.reviewSchema = Joi.object({
  rating: Joi.number().required().min(1).max(5),
  comment: Joi.string().trim().required(),
});

module.exports.signupSchema = Joi.object({
  username: Joi.string().trim().min(2).max(30).required(),
  email: Joi.string().trim().email().required(),
  password: Joi.string().min(6).required(),
});

module.exports.loginSchema = Joi.object({
  username: Joi.string().trim().required(),
  password: Joi.string().required(),
});
