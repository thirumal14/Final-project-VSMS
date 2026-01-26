const mysql = require('mysql2');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect();

db.query('DESCRIBE jobs', (err, schema) => {
    if (err) console.error(err);
    else {
        console.log('--- JOBS SCHEMA ---');
        console.log(schema);
        db.query('SELECT * FROM jobs LIMIT 5', (err, rows) => {
            if (err) console.error(err);
            else {
                console.log('--- JOBS DATA SAMPLE ---');
                console.log(rows);
            }
            db.end();
        });
    }
});
