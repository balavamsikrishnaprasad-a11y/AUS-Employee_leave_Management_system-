const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');
const { verifyToken, isAdmin, isEmployee } = require('../middleware/authMiddleware');

router.post('/apply', [verifyToken, isEmployee], leaveController.applyLeave);
router.get('/my-leaves', [verifyToken, isEmployee], leaveController.getEmployeeLeaves);
router.get('/all', [verifyToken, isAdmin], leaveController.getAllLeaves);
router.put('/:id/status', [verifyToken, isAdmin], leaveController.updateLeaveStatus);

module.exports = router;
