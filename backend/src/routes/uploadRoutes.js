const path = require('path');
const express = require('express');
const multer = require('multer');
const { v2: cloudinary } = require('cloudinary');
const { CloudinaryStorage } = require('multer-storage-cloudinary');

const router = express.Router();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'petopia_uploads',
  },
});

const upload = multer({ storage });

router.post('/', (req, res) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      console.error('Upload Error Object:', err);
      return res.status(500).send({ message: 'Upload failed: ' + (err.message || JSON.stringify(err)) });
    }
    if (!req.file) {
      return res.status(400).send({ message: 'No image provided or invalid file format. Content-Type: ' + req.headers['content-type'] });
    }
    res.send({
      message: 'Image Uploaded',
      image: req.file.path, // Cloudinary URL
    });
  });
});

module.exports = router;
