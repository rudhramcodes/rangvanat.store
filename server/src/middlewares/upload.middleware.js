import multer from 'multer'

// Any image in (max 10 x 15 MB), kept in memory for sharp.
export const uploadImages = multer({
  limits: { fileSize: 15e6, files: 10 },
  fileFilter: (_req, f, cb) => cb(null, f.mimetype.startsWith('image/')),
}).array('images')
