const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { verifyToken, isAdmin, isEmployee } = require('../middleware/authMiddleware');

router.get('/all', [verifyToken, isAdmin], employeeController.getAllEmployees);
router.get('/profile', [verifyToken, isEmployee], employeeController.getEmployeeProfile);
router.delete('/:id', [verifyToken, isAdmin], employeeController.deleteEmployee);
router.put('/:id', [verifyToken, isAdmin], employeeController.updateEmployee);
router.get('/stats', [verifyToken, isAdmin], employeeController.getStats);

module.exports = router;
