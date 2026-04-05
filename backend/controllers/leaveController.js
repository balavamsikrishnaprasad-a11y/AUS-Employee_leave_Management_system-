const db = require('../config/db');

exports.applyLeave = async (req, res) => {
    const { start_date, end_date, days, type, reason } = req.body;
    const employee_id = req.userId;

    try {
        // Validation: Check if days is valid and not exceeding balance
        const [empRows] = await db.query('SELECT leave_balance FROM employees WHERE id = ?', [employee_id]);
        const balance = empRows[0].leave_balance;

        if (days > balance) {
            return res.status(400).send({ message: 'Insufficient leave balance!' });
        }

        if (new Date(start_date) > new Date(end_date)) {
            return res.status(400).send({ message: 'Start date cannot be after end date!' });
        }

        await db.query(
            'INSERT INTO leave_requests (employee_id, start_date, end_date, days, type, reason, status) VALUES (?, ?, ?, ?, ?, ?, "Pending")',
            [employee_id, start_date, end_date, days, type, reason]
        );

        res.status(201).send({ message: 'Leave request submitted successfully!' });
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};

exports.getEmployeeLeaves = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM leave_requests WHERE employee_id = ? ORDER BY applied_on DESC', [req.userId]);
        res.status(200).send(rows);
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};

exports.getAllLeaves = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT lr.*, e.name as employee_name 
            FROM leave_requests lr 
            JOIN employees e ON lr.employee_id = e.id 
            ORDER BY lr.applied_on DESC
        `);
        res.status(200).send(rows);
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};

exports.updateLeaveStatus = async (req, res) => {
    const { status } = req.body; // 'Approved' or 'Rejected'
    const leaveId = req.params.id;
    const adminId = req.userId;

    try {
        const [leaveRows] = await db.query('SELECT * FROM leave_requests WHERE id = ?', [leaveId]);
        const leave = leaveRows[0];

        if (!leave) return res.status(404).send({ message: 'Leave request not found.' });

        const prevStatus = leave.status;

        // Business Logic: Auto reduce/restore balance
        if (status === 'Approved' && prevStatus !== 'Approved') {
            await db.query('UPDATE employees SET leave_balance = leave_balance - ? WHERE id = ?', [leave.days, leave.employee_id]);
        } else if (status === 'Rejected' && prevStatus === 'Approved') {
            await db.query('UPDATE employees SET leave_balance = leave_balance + ? WHERE id = ?', [leave.days, leave.employee_id]);
        }

        await db.query('UPDATE leave_requests SET status = ?, approved_by = ? WHERE id = ?', [status, adminId, leaveId]);

        res.status(200).send({ message: `Leave request ${status.toLowerCase()} successfully!` });
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};
