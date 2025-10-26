const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// @route   GET /api/products
// @desc    Get all products with filters
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { category, search, minPrice, maxPrice, sort, page = 1, limit = 12 } = req.query;

    // Build query
    let query = { isActive: true };

    if (category && category !== 'all') {
      query.category = category;
    }

    if (search) {
      query.$text = { $search: search };
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Sort options
    let sortOption = {};
    switch (sort) {
      case 'price-low':
        sortOption = { price: 1 };
        break;
      case 'price-high':
        sortOption = { price: -1 };
        break;
      case 'popular':
        sortOption = { salesCount: -1 };
        break;
      case 'rating':
        sortOption = { rating: -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    const products = await Product.find(query)
      .sort(sortOption)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-downloadFiles');

    const count = await Product.countDocuments(query);

    res.json({
      success: true,
      data: products,
      pagination: {
        page: Number(page),
        pages: Math.ceil(count / limit),
        total: count
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/products/featured
// @desc    Get featured products
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const products = await Product.find({ isActive: true, isFeatured: true })
      .limit(8)
      .select('-downloadFiles');

    res.json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/products/:id
// @desc    Get single product
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).select('-downloadFiles');

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Increment view count
    product.viewCount += 1;
    await product.save();

    // Get related products
    const relatedProducts = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
      isActive: true
    })
      .limit(4)
      .select('-downloadFiles');

    res.json({
      success: true,
      data: {
        product,
        relatedProducts
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/products
// @desc    Create a product (Admin only)
// @access  Private/Admin
router.post('/', protect, authorize('admin'), upload.fields([
  { name: 'thumbnail', maxCount: 1 },
  { name: 'images', maxCount: 5 },
  { name: 'downloadFiles', maxCount: 10 }
]), async (req, res) => {
  try {
    // Build productData manually - only include fields we want
    const productData = {
      title: req.body.title,
      description: req.body.description,
      shortDescription: req.body.shortDescription || '',
      category: req.body.category,
      price: parseFloat(req.body.price),
      originalPrice: parseFloat(req.body.originalPrice) || 0,
      isFeatured: req.body.isFeatured === 'true' || req.body.isFeatured === true,
      isActive: req.body.isActive === 'true' || req.body.isActive === true,
      createdBy: req.user._id,
      tags: [],
      features: [],
      images: [],
      downloadFiles: []
    };

    // Handle file uploads from multer
    if (req.files) {
      if (req.files.thumbnail && req.files.thumbnail[0]) {
        productData.thumbnail = `/uploads/images/${req.files.thumbnail[0].filename}`;
      }
      if (req.files.images && req.files.images.length > 0) {
        productData.images = req.files.images.map(file => ({
          url: `/uploads/images/${file.filename}`,
          alt: req.body.title
        }));
      }
      if (req.files.downloadFiles && req.files.downloadFiles.length > 0) {
        productData.downloadFiles = req.files.downloadFiles.map(file => ({
          name: file.originalname,
          url: `/uploads/products/${file.filename}`,
          size: file.size,
          type: file.mimetype
        }));
      }
    }

    // Parse arrays from form data if provided
    if (req.body.tags && typeof req.body.tags === 'string') {
      try {
        productData.tags = JSON.parse(req.body.tags);
      } catch (e) {
        productData.tags = [];
      }
    }
    if (req.body.features && typeof req.body.features === 'string') {
      try {
        productData.features = JSON.parse(req.body.features);
      } catch (e) {
        productData.features = [];
      }
    }

    const product = await Product.create(productData);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/products/:id
// @desc    Update a product (Admin only)
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), upload.fields([
  { name: 'thumbnail', maxCount: 1 },
  { name: 'images', maxCount: 5 },
  { name: 'downloadFiles', maxCount: 10 }
]), async (req, res) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Build updateData manually - only include fields we want
    const updateData = {
      title: req.body.title,
      description: req.body.description,
      shortDescription: req.body.shortDescription || '',
      category: req.body.category,
      price: parseFloat(req.body.price),
      originalPrice: parseFloat(req.body.originalPrice) || 0,
      isFeatured: req.body.isFeatured === 'true' || req.body.isFeatured === true,
      isActive: req.body.isActive === 'true' || req.body.isActive === true
    };

    // Handle file uploads from multer - only update if new files provided
    if (req.files) {
      if (req.files.thumbnail && req.files.thumbnail[0]) {
        updateData.thumbnail = `/uploads/images/${req.files.thumbnail[0].filename}`;
      }
      if (req.files.images && req.files.images.length > 0) {
        updateData.images = req.files.images.map(file => ({
          url: `/uploads/images/${file.filename}`,
          alt: req.body.title || product.title
        }));
      }
      if (req.files.downloadFiles && req.files.downloadFiles.length > 0) {
        updateData.downloadFiles = req.files.downloadFiles.map(file => ({
          name: file.originalname,
          url: `/uploads/products/${file.filename}`,
          size: file.size,
          type: file.mimetype
        }));
      }
    }

    // Parse arrays from form data if provided
    if (req.body.tags && typeof req.body.tags === 'string') {
      try {
        updateData.tags = JSON.parse(req.body.tags);
      } catch (e) {
        // Keep existing tags if parse fails
      }
    }
    if (req.body.features && typeof req.body.features === 'string') {
      try {
        updateData.features = JSON.parse(req.body.features);
      } catch (e) {
        // Keep existing features if parse fails
      }
    }

    product = await Product.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    });

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: product
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/products/:id
// @desc    Delete a product (Admin only)
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await product.deleteOne();

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
