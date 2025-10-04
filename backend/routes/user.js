const express = require("express");
const router = express.Router();
const upload = require("../middleware/uploads");
const { galleryValidation } = require("../middleware/validate");
const {
  createGallery,
  getGallery,
  updateGallery,
  deleteGallery,
} = require("../controllers/userController");

router.post(
  "/create",
  upload.single("image"),
  galleryValidation,
  createGallery
);
router.get("/read", getGallery);
router.put(
  "/update/:id",
  upload.single("image"),
  galleryValidation,
  updateGallery
);
router.delete("/delete/:id", deleteGallery);

module.exports = router;
