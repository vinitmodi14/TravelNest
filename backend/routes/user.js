const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync");
const { isLoggedIn } = require("../middleware");
const userController = require("../controllers/users");

router.post("/signup", wrapAsync(userController.signUp));
router.post("/login", wrapAsync(userController.login));
router.get("/me", isLoggedIn, userController.getMe);
router.post("/logout", userController.logout);

module.exports = router;
