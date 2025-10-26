const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Cart = require('../models/Cart');
const { protect, authorize } = require('../middleware/auth');
const { sendEmail, emailTemplates } = require('../utils/email');

// @route   POST /api/orders
// @desc    Create new order
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { items, paymentMethod, paymentId, transactionId, couponCode } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'No order items' });
    }

    // Calculate totals
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product || !product.isActive) {
        return res.status(404).json({
          success: false,
          message: `Product ${item.product} not found`
        });
      }

      orderItems.push({
        product: product._id,
        title: product.title,
        price: product.price,
        thumbnail: product.thumbnail
      });

      subtotal += product.price;
    }

    // Apply discount if coupon provided
    let discount = 0;
    if (couponCode) {
      const Coupon = require('../models/Coupon');
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
      
      if (coupon && coupon.isValid()) {
        if (coupon.discountType === 'percentage') {
          discount = (subtotal * coupon.discountValue) / 100;
          if (coupon.maxDiscount) {
            discount = Math.min(discount, coupon.maxDiscount);
          }
        } else {
          discount = coupon.discountValue;
        }
        
        coupon.usedCount += 1;
        await coupon.save();
      }
    }

    // Calculate tax (18% GST)
    const taxRate = parseFloat(process.env.GST_RATE) || 18;
    const tax = ((subtotal - discount) * taxRate) / 100;
    const total = subtotal - discount + tax;

    // Generate unique order number
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 7).toUpperCase();
    const orderNumber = `RS-${timestamp}-${random}`;

    // Create order
    const order = await Order.create({
      user: req.user._id,
      orderNumber,
      items: orderItems,
      subtotal,
      discount,
      tax,
      total,
      couponCode: couponCode || '',
      paymentMethod,
      paymentId,
      transactionId,
      paymentStatus: 'completed',
      status: 'completed',
      billingDetails: {
        name: req.user.name,
        email: req.user.email
      }
    });

    // Update user's purchased products
    for (const item of orderItems) {
      req.user.purchasedProducts.push({
        product: item.product,
        orderId: order._id
      });

      // Update product sales count
      await Product.findByIdAndUpdate(item.product, {
        $inc: { salesCount: 1 }
      });
    }
    await req.user.save();

    // Clear cart
    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { items: [] }
    );

    // Send order confirmation email
    try {
      await sendEmail({
        to: req.user.email,
        subject: 'Order Confirmation - Rahul Store',
        html: emailTemplates.orderConfirmation(
          req.user.name,
          order.orderNumber,
          orderItems,
          total
        )
      });
    } catch (emailError) {
      console.error('Failed to send order confirmation email:', emailError);
    }

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: order
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/orders
// @desc    Get user orders
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('items.product', 'title thumbnail');

    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/orders/:id
// @desc    Get single order
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.product');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Make sure user owns this order or is admin
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this order'
      });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/orders/:id/download/:productId
// @desc    Get download link for purchased product
// @access  Private
router.get('/:id/download/:productId', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Verify user owns this order
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    // Verify order is completed
    if (order.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Order not completed yet'
      });
    }

    // Get product with download files
    const product = await Product.findById(req.params.productId);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({
      success: true,
      data: {
        downloadFiles: product.downloadFiles
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
