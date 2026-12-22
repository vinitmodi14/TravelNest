const User = require("../models/user");
const { signupSchema, loginSchema } = require("../schema");
const { signToken } = require("../middleware");
const ExpressError = require("../utils/ExpressError");

module.exports.signUp = async (req, res) => {
  const { error, value } = signupSchema.validate(req.body, { abortEarly: false, stripUnknown: true });
  if (error) {
    throw new ExpressError(400, error.details.map((el) => el.message).join(", "));
  }

  const { username, email, password } = value;

  const existingUser = await User.findOne({
    $or: [{ username }, { email: email.toLowerCase() }],
  });

  if (existingUser) {
    const field = existingUser.username === username ? "Username" : "Email";
    throw new ExpressError(409, `${field} is already registered.`);
  }

  const newUser = new User({ username, email, password });
  await newUser.save();

  const token = signToken(newUser._id);
  res.status(201).json({
    message: "Welcome to TravelNest!",
    token,
    user: newUser.toJSON(),
  });
};

module.exports.login = async (req, res) => {
  const { error, value } = loginSchema.validate(req.body, { abortEarly: false, stripUnknown: true });
  if (error) {
    throw new ExpressError(400, error.details.map((el) => el.message).join(", "));
  }

  const { username, password } = value;

  const user = await User.findOne({
    $or: [{ username }, { email: username.toLowerCase() }],
  }).select("+password +hash +salt");

  if (!user) {
    throw new ExpressError(401, "Invalid username or password.");
  }

  const isValid = await user.comparePassword(password);
  if (!isValid) {
    throw new ExpressError(401, "Invalid username or password.");
  }

  const token = signToken(user._id);
  res.status(200).json({
    message: "Welcome back to TravelNest!",
    token,
    user: user.toJSON(),
  });
};

module.exports.getMe = (req, res) => {
  res.status(200).json({ user: req.user });
};

module.exports.logout = (_req, res) => {
  res.clearCookie("token");
  res.status(200).json({ message: "You are logged out." });
};
