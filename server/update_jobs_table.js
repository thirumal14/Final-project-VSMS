const mysql = require('mysql2');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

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

    // Check if column exists, then add it
    db.query("SHOW COLUMNS FROM jobs LIKE 'amount'", (err, results) => {
        if (err) {
            console.error('Error checking columns:', err);
            db.end();
            return;
        }

        if (results.length === 0) {
            db.query("ALTER TABLE jobs ADD COLUMN amount DECIMAL(10, 2) DEFAULT 0.00", (err) => {
                if (err) {
                    console.error('Error adding column:', err);
                } else {
                    console.log('Column "amount" added successfully to "jobs" table.');
                }
                db.end();
            });
        } else {
            console.log('Column "amount" already exists.');
            db.end();
        }
    });
});
