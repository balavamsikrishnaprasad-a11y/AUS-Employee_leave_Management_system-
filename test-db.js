const db = require('./backend/config/db');

async function testConnection() {
    try {
        console.log('Attempting to connect to the database...');
        const [rows] = await db.query('SELECT 1 + 1 AS result');
        console.log('Database connection successful! Result:', rows[0].result);
        process.exit(0);
    } catch (err) {
        console.error('Database connection failed:');
        console.error('Error Code:', err.code);
        console.error('Error Message:', err.message);
        process.exit(1);
    }
}

testConnection();
