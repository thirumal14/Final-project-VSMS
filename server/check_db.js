const mysql = require('mysql2');
require('dotenv').config({ path: '../.env' });

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect((err) => {
    if (err) {
        console.error('Connection error:', err);
        process.exit(1);
    }
    db.query('DESCRIBE customerreg', (err, results) => {
        if (err) {
            console.error('Query error:', err);
        } else {
            console.log('TABLE STRUCTURE FOR customerreg:');
            console.table(results);
        }
        db.query('SELECT * FROM customerreg LIMIT 1', (err, rows) => {
            if (err) {
                console.error('Select error:', err);
            } else {
                console.log('SAMPLE ROW:');
                console.log(JSON.stringify(rows[0], null, 2));
            }
            db.end();
        });
    });
});
