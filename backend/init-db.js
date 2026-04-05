const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');
const bcrypt = require('bcryptjs');

async function initDb() {
    const db = await open({
        filename: path.join(__dirname, '../database/database.sqlite'),
        driver: sqlite3.Database
    });

    console.log('Initializing SQLite database...');

    // Employees Table
    await db.exec(`
        CREATE TABLE IF NOT EXISTS employees (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            department TEXT NOT NULL,
            leave_balance INTEGER DEFAULT 20,
            password TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Admins Table
    await db.exec(`
        CREATE TABLE IF NOT EXISTS admins (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Leave Requests Table
    await db.exec(`
        CREATE TABLE IF NOT EXISTS leave_requests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            employee_id INTEGER NOT NULL,
            start_date TEXT NOT NULL,
            end_date TEXT NOT NULL,
            days INTEGER NOT NULL,
            type TEXT NOT NULL,
            reason TEXT,
            status TEXT DEFAULT 'Pending',
            applied_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            approved_by INTEGER,
            FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
            FOREIGN KEY (approved_by) REFERENCES admins(id) ON DELETE SET NULL
        )
    `);

    // Insert default admin if not exists
    const adminEmail = 'admin@example.com';
    const adminExists = await db.get('SELECT * FROM admins WHERE email = ?', [adminEmail]);

    if (!adminExists) {
        const hashedPassword = bcrypt.hashSync('admin123', 8);
        await db.run(
            'INSERT INTO admins (name, email, password) VALUES (?, ?, ?)',
            ['Admin User', adminEmail, hashedPassword]
        );
        console.log('Default admin created: admin@example.com / admin123');
    }

    // Insert a test employee if not exists
    const empEmail = 'employee@example.com';
    const empExists = await db.get('SELECT * FROM employees WHERE email = ?', [empEmail]);

    if (!empExists) {
        const hashedPassword = bcrypt.hashSync('emp123', 8);
        await db.run(
            'INSERT INTO employees (name, email, department, password, leave_balance) VALUES (?, ?, ?, ?, 20)',
            ['Test Employee', empEmail, 'IT', hashedPassword]
        );
        console.log('Test employee created: employee@example.com / emp123');
    }

    console.log('Database initialization complete.');
    await db.close();
}

initDb().catch(err => {
    console.error('Error initializing database:', err);
});
