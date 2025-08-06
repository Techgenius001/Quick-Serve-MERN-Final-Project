const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');

// @route   POST api/orders
// @desc    Create a new order
// @access  Private
exports.createOrder = async (req, res) => {
  const { items, location, paymentMethod } = req.body;

  try {
    // Validate items
    if (!items || items.length === 0) {
      return res.status(400).json({ msg: 'Order must contain at least one item' });
    }

    // Calculate total amount and validate items
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItemId);
      
      if (!menuItem) {
        return res.status(404).json({ msg: `Menu item with ID ${item.menuItemId} not found` });
      }

      if (!menuItem.available) {
        return res.status(400).json({ msg: `${menuItem.name} is currently unavailable` });
      }

      const itemTotal = menuItem.price * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        menuItem: item.menuItemId,
        quantity: item.quantity,
        price: menuItem.price
      });
    }

    // Create new order
    const newOrder = new Order({
      user: req.user.id,
      items: orderItems,
      totalAmount,
      location,
      paymentMethod
    });

    const order = await newOrder.save();
    res.json(order);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   GET api/orders
// @desc    Get all orders (admin) or user orders (customer) or assigned orders (delivery)
// @access  Private
exports.getOrders = async (req, res) => {
  try {
    let orders;

    // Filter orders based on user role
    if (req.user.role === 'admin') {
      // Admin can see all orders
      orders = await Order.find()
        .populate('user', ['name', 'email'])
        .populate('items.menuItem', ['name', 'imageUrl'])
        .populate('deliveryStaff', ['name', 'email']);
    } else if (req.user.role === 'delivery') {
      // Delivery staff can see orders assigned to them
      orders = await Order.find({ deliveryStaff: req.user.id })
        .populate('user', ['name', 'email'])
        .populate('items.menuItem', ['name', 'imageUrl']);
    } else {
      // Customers can see their own orders
      orders = await Order.find({ user: req.user.id })
        .populate('items.menuItem', ['name', 'imageUrl'])
        .populate('deliveryStaff', ['name']);
    }

    res.json(orders);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   GET api/orders/:id
// @desc    Get order by ID
// @access  Private
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', ['name', 'email'])
      .populate('items.menuItem', ['name', 'imageUrl'])
      .populate('deliveryStaff', ['name', 'email']);
    
    if (!order) {
      return res.status(404).json({ msg: 'Order not found' });
    }

    // Check if user is authorized to view this order
    if (req.user.role !== 'admin' && 
        req.user.id !== order.user._id.toString() && 
        (req.user.role !== 'delivery' || req.user.id !== order.deliveryStaff?._id.toString())) {
      return res.status(403).json({ msg: 'Not authorized to view this order' });
    }
    
    res.json(order);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Order not found' });
    }
    res.status(500).send('Server error');
  }
};

// @route   PUT api/orders/:id/status
// @desc    Update order status
// @access  Private/Admin/Delivery
exports.updateOrderStatus = async (req, res) => {
  const { status } = req.body;

  // Validate status
  if (!['pending', 'preparing', 'out-for-delivery', 'delivered', 'cancelled'].includes(status)) {
    return res.status(400).json({ msg: 'Invalid status' });
  }

  try {
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ msg: 'Order not found' });
    }

    // Check if user is authorized to update this order
    if (req.user.role !== 'admin' && 
        (req.user.role !== 'delivery' || req.user.id !== order.deliveryStaff?.toString())) {
      return res.status(403).json({ msg: 'Not authorized to update this order' });
    }

    // Update status
    order.status = status;
    
    // If status is delivered, set deliveredAt
    if (status === 'delivered') {
      order.deliveredAt = Date.now();
    }

    await order.save();
    res.json(order);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Order not found' });
    }
    res.status(500).send('Server error');
  }
};

// @route   PUT api/orders/:id/assign
// @desc    Assign delivery staff to order
// @access  Private/Admin
exports.assignDeliveryStaff = async (req, res) => {
  const { deliveryStaffId } = req.body;

  try {
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ msg: 'Order not found' });
    }

    // Update delivery staff
    order.deliveryStaff = deliveryStaffId;
    
    // If order is pending, update to preparing
    if (order.status === 'pending') {
      order.status = 'preparing';
    }

    await order.save();

    const updatedOrder = await Order.findById(req.params.id)
      .populate('user', ['name', 'email'])
      .populate('items.menuItem', ['name', 'imageUrl'])
      .populate('deliveryStaff', ['name', 'email']);

    res.json(updatedOrder);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Order not found' });
    }
    res.status(500).send('Server error');
  }
};