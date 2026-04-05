const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

exports.login = async (req, res) => {
    const { email, password, role } = req.body;
    try {
        let user;
        if (role === 'admin') {
            const [rows] = await db.query('SELECT * FROM admins WHERE email = ?', [email]);
            user = rows[0];
        } else {
            const [rows] = await db.query('SELECT * FROM employees WHERE email = ?', [email]);
            user = rows[0];
        }

        if (!user) return res.status(404).send({ message: 'User not found.' });

        const passwordIsValid = bcrypt.compareSync(password, user.password);
        if (!passwordIsValid) return res.status(401).send({ message: 'Invalid Password!' });

        const token = jwt.sign({ id: user.id, role: role }, process.env.JWT_SECRET, {
            expiresIn: 86400 // 24 hours
        });

        res.status(200).send({
            id: user.id,
            name: user.name,
            email: user.email,
            role: role,
            accessToken: token
        });
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};

exports.registerEmployee = async (req, res) => {
    const { name, email, department, password } = req.body;
    try {
        const hashedPassword = bcrypt.hashSync(password, 8);
        await db.query(
            'INSERT INTO employees (name, email, department, password, leave_balance) VALUES (?, ?, ?, ?, 20)',
            [name, email, department, hashedPassword]
        );
        res.status(201).send({ message: 'Employee registered successfully!' });
    } catch (err) {
        res.status(500).send({ message: err.message });
    }
};
