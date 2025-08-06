const MenuItem = require('../models/MenuItem');

// @route   GET api/menu
// @desc    Get all menu items
// @access  Public
exports.getAllMenuItems = async (req, res) => {
  try {
    const menuItems = await MenuItem.find();
    res.json(menuItems);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   GET api/menu/:id
// @desc    Get menu item by ID
// @access  Public
exports.getMenuItemById = async (req, res) => {
  try {
    const menuItem = await MenuItem.findById(req.params.id);
    
    if (!menuItem) {
      return res.status(404).json({ msg: 'Menu item not found' });
    }
    
    res.json(menuItem);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Menu item not found' });
    }
    res.status(500).send('Server error');
  }
};

// @route   POST api/menu
// @desc    Create a menu item
// @access  Private/Admin
exports.createMenuItem = async (req, res) => {
  const { name, description, price, imageUrl, category } = req.body;

  try {
    const newMenuItem = new MenuItem({
      name,
      description,
      price,
      imageUrl,
      category
    });

    const menuItem = await newMenuItem.save();
    res.json(menuItem);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

// @route   PUT api/menu/:id
// @desc    Update a menu item
// @access  Private/Admin
exports.updateMenuItem = async (req, res) => {
  const { name, description, price, imageUrl, category, available } = req.body;

  // Build menu item object
  const menuItemFields = {};
  if (name) menuItemFields.name = name;
  if (description) menuItemFields.description = description;
  if (price) menuItemFields.price = price;
  if (imageUrl) menuItemFields.imageUrl = imageUrl;
  if (category) menuItemFields.category = category;
  if (available !== undefined) menuItemFields.available = available;

  try {
    let menuItem = await MenuItem.findById(req.params.id);
    
    if (!menuItem) {
      return res.status(404).json({ msg: 'Menu item not found' });
    }

    // Update
    menuItem = await MenuItem.findByIdAndUpdate(
      req.params.id,
      { $set: menuItemFields },
      { new: true }
    );

    res.json(menuItem);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Menu item not found' });
    }
    res.status(500).send('Server error');
  }
};

// @route   DELETE api/menu/:id
// @desc    Delete a menu item
// @access  Private/Admin
exports.deleteMenuItem = async (req, res) => {
  try {
    const menuItem = await MenuItem.findById(req.params.id);
    
    if (!menuItem) {
      return res.status(404).json({ msg: 'Menu item not found' });
    }

    await menuItem.remove();
    res.json({ msg: 'Menu item removed' });
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Menu item not found' });
    }
    res.status(500).send('Server error');
  }
};

// @route   GET api/menu/category/:category
// @desc    Get menu items by category
// @access  Public
exports.getMenuItemsByCategory = async (req, res) => {
  try {
    const menuItems = await MenuItem.find({ category: req.params.category });
    res.json(menuItems);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};