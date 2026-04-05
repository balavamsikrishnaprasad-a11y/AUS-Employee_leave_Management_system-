const db = require('../config/db');
const bcrypt = require('bcryptjs');

exports.getAllEmployees = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT id, name, email, department, leave_balance FROM employees');
        res.status(200).send(rows);
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};

exports.getEmployeeProfile = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT id, name, email, department, leave_balance FROM employees WHERE id = ?', [req.userId]);
        if (rows.length === 0) return res.status(404).send({ message: 'Employee not found.' });
        res.status(200).send(rows[0]);
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};

exports.deleteEmployee = async (req, res) => {
    try {
        await db.query('DELETE FROM employees WHERE id = ?', [req.params.id]);
        res.status(200).send({ message: 'Employee deleted successfully!' });
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};

exports.updateEmployee = async (req, res) => {
    const { name, email, department, leave_balance, password } = req.body;
    try {
        if (password) {
            const hashedPassword = bcrypt.hashSync(password, 8);
            await db.query(
                'UPDATE employees SET name=?, email=?, department=?, leave_balance=?, password=? WHERE id=?',
                [name, email, department, leave_balance, hashedPassword, req.params.id]
            );
        } else {
            await db.query(
                'UPDATE employees SET name=?, email=?, department=?, leave_balance=? WHERE id=?',
                [name, email, department, leave_balance, req.params.id]
            );
        }
        res.status(200).send({ message: 'Employee updated successfully!' });
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};

exports.getStats = async (req, res) => {
    try {
        const [totalEmployees] = await db.query('SELECT COUNT(*) as count FROM employees');
        const [pendingLeaves] = await db.query("SELECT COUNT(*) as count FROM leave_requests WHERE status = 'Pending'");
        const [approvedLeaves] = await db.query("SELECT COUNT(*) as count FROM leave_requests WHERE status = 'Approved'");
        
        res.status(200).send({
            totalEmployees: totalEmployees[0].count,
            pendingLeaves: pendingLeaves[0].count,
            approvedLeaves: approvedLeaves[0].count
        });
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};
