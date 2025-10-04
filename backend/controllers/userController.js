const Gallery = require("../models/gallery");
const fs = require("fs");
const path = require("path");

const createGallery = async (req, res) => {
  try {
    console.log("controller");
    if (!req.file)
      return res.status(400).json({ message: "Image is required" });

    const gallery = new Gallery({
      image: req.file.filename,
      title: req.body.title,
      description: req.body.description,
    });

    await gallery.save();
    res.status(201).json({ message: "Gallery created", gallery });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

const getGallery = async (req, res) => {
  try {
    const galleries = await Gallery.find();
    res.json(galleries);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

const updateGallery = async (req, res) => {
  try {
    const { id } = req.params;
    const gallery = await Gallery.findById(id);
    if (!gallery) return res.status(404).json({ message: "Gallery not found" });

    if (req.file) {
      fs.unlinkSync(path.join(__dirname, "..", "uploads", gallery.image));
      gallery.image = req.file.filename;
    }

    if (req.body.title) gallery.title = req.body.title;
    if (req.body.description) gallery.description = req.body.description;

    await gallery.save();
    res.json({ message: "Gallery updated", gallery });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

const deleteGallery = async (req, res) => {
  try {
    const { id } = req.params;
    const gallery = await Gallery.findById(id);
    if (!gallery) return res.status(404).json({ message: "Gallery not found" });

    fs.unlinkSync(path.join(__dirname, "..", "uploads", gallery.image));
    await gallery.deleteOne();
    res.json({ message: "Gallery deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { createGallery, getGallery, updateGallery, deleteGallery };
