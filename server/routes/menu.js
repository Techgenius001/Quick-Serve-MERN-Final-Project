const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menuController');
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');

// @route   GET api/menu
// @desc    Get all menu items
// @access  Public
router.get('/', menuController.getAllMenuItems);

// @route   GET api/menu/:id
// @desc    Get menu item by ID
// @access  Public
router.get('/:id', menuController.getMenuItemById);

// @route   POST api/menu
// @desc    Create a menu item
// @access  Private/Admin
router.post('/', auth, roleAuth(['admin']), menuController.createMenuItem);

// @route   PUT api/menu/:id
// @desc    Update a menu item
// @access  Private/Admin
router.put('/:id', auth, roleAuth(['admin']), menuController.updateMenuItem);

// @route   DELETE api/menu/:id
// @desc    Delete a menu item
// @access  Private/Admin
router.delete('/:id', auth, roleAuth(['admin']), menuController.deleteMenuItem);

// @route   GET api/menu/category/:category
// @desc    Get menu items by category
// @access  Public
router.get('/category/:category', menuController.getMenuItemsByCategory);

module.exports = router;