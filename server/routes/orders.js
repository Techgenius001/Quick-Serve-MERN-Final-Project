const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');

// @route   POST api/orders
// @desc    Create a new order
// @access  Private
router.post('/', auth, orderController.createOrder);

// @route   GET api/orders
// @desc    Get all orders (admin) or user orders (customer) or assigned orders (delivery)
// @access  Private
router.get('/', auth, orderController.getOrders);

// @route   GET api/orders/:id
// @desc    Get order by ID
// @access  Private
router.get('/:id', auth, orderController.getOrderById);

// @route   PUT api/orders/:id/status
// @desc    Update order status
// @access  Private/Admin/Delivery
router.put('/:id/status', auth, roleAuth(['admin', 'delivery']), orderController.updateOrderStatus);

// @route   PUT api/orders/:id/assign
// @desc    Assign delivery staff to order
// @access  Private/Admin
router.put('/:id/assign', auth, roleAuth(['admin']), orderController.assignDeliveryStaff);

module.exports = router;