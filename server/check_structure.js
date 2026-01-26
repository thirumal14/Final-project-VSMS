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
        process.exit(1);
    }
    db.query('DESCRIBE servicecenters', (err, results) => {
        if (err) {
            console.error(err);
        } else {
            console.log(JSON.stringify(results, null, 2));
        }
        db.end();
    });
});
