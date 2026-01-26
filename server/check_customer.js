const mysql = require('mysql2');
require('dotenv').config({ path: './.env' });

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect();

const customerId = 128166;
db.query('SELECT * FROM customerreg WHERE customor_id = ?', [customerId], (err, results) => {
    if (err) {
        console.error(err);
    } else {
        console.log('Customer Data:', JSON.stringify(results, null, 2));
    }
    db.end();
});
