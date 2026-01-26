const mysql = require('mysql2');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

console.log('--- DB DIAGNOSTIC ---');
console.log('Host:', process.env.DB_HOST);
console.log('User:', process.env.DB_USER);
console.log('DB:', process.env.DB_NAME);

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect((err) => {
    if (err) {
        console.error('Connection failed:', err);
        process.exit(1);
    }
    console.log('Connection successful!');

    db.query('DESCRIBE servicecenters', (err, results) => {
        if (err) {
            console.error('Describe failed:', err);
        } else {
            console.log('Columns:');
            results.forEach(row => console.log(`- ${row.Field} (${row.Type})`));
        }
        db.end();
    });
});
