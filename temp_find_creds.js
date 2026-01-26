const mysql = require('mysql2');
require('dotenv').config({ path: './server/.env' });

const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'system for car'
});

db.connect();

db.query('SELECT username, password, `Full Name` FROM customerreg LIMIT 5', (err, results) => {
    if (err) {
        console.error(err);
    } else {
        console.log('Customers:', JSON.stringify(results, null, 2));
    }
    db.end();
});
