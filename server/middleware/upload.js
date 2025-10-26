const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create uploads directory if it doesn't exist
const uploadDir = './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Storage configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let folder = 'others';
    
    if (file.fieldname === 'thumbnail' || file.fieldname === 'images') {
      folder = 'images';
    } else if (file.fieldname === 'downloadFiles') {
      folder = 'products';
    }
    
    const dir = path.join(uploadDir, folder);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  // Allowed image extensions
  const imageTypes = /jpeg|jpg|png|gif|webp|svg/;
  
  // Allowed file extensions for products
  const productTypes = /zip|rar|pdf|doc|docx|xls|xlsx|ppt|pptx|mp4|mp3|avi|mov/;
  
  const extname = path.extname(file.originalname).toLowerCase();
  
  if (file.fieldname === 'thumbnail' || file.fieldname === 'images') {
    if (imageTypes.test(extname.substring(1))) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed for thumbnails and images'));
    }
  } else if (file.fieldname === 'downloadFiles') {
    if (imageTypes.test(extname.substring(1)) || productTypes.test(extname.substring(1))) {
      return cb(null, true);
    } else {
      cb(new Error('File type not allowed'));
    }
  } else {
    cb(null, true);
  }
};

// Multer upload instance
const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 100 * 1024 * 1024 // 100MB default
  },
  fileFilter: fileFilter
});

module.exports = upload;
