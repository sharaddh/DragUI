import multer from "multer";

// Shared memory-storage uploader for image uploads (max 8 MB).
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!/^image\/(png|jpe?g|gif|webp|svg\+xml)$/i.test(file.mimetype || "")) {
      return cb(new Error("Only image uploads are allowed"));
    }
    cb(null, true);
  },
});

export default upload;
