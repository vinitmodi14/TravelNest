const express = require("express");
const router = express.Router();
const multer = require("multer");
const wrapAsync = require("../utils/wrapAsync");
const { isLoggedIn, isOwner, validateSchema } = require("../middleware");
const listingController = require("../controllers/listings");
const { storage } = require("../cloudConfig");

const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

router.get("/", wrapAsync(listingController.index));
router.post("/", isLoggedIn, upload.single("image"), validateSchema, wrapAsync(listingController.createListing));
router.get("/:id", wrapAsync(listingController.showListing));
router.put("/:id", isLoggedIn, isOwner, upload.single("image"), validateSchema, wrapAsync(listingController.updateListing));
router.delete("/:id", isLoggedIn, isOwner, wrapAsync(listingController.deleteListing));

module.exports = router;
