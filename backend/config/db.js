const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');

let db;

async function getDbConnection() {
    if (!db) {
        db = await open({
            filename: path.join(__dirname, '../../database/database.sqlite'),
            driver: sqlite3.Database
        });
        
        // Enable foreign keys
        await db.run('PRAGMA foreign_keys = ON');
    }
    return db;
}

module.exports = {
    query: async (sql, params) => {
        const connection = await getDbConnection();
        const trimmedSql = sql.trim().toUpperCase();
        
        if (trimmedSql.startsWith('SELECT')) {
            const rows = await connection.all(sql, params);
            return [rows];
        } else {
            const result = await connection.run(sql, params);
            return [result];
        }
    }
};
