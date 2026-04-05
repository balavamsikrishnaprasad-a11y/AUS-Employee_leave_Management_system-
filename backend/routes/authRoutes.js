const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

router.post('/login', authController.login);
router.post('/register-employee', [verifyToken, isAdmin], authController.registerEmployee);

module.exports = router;
