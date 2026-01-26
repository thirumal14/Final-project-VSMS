const mysql = require('mysql2');
require('dotenv').config({ path: './.env' });

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect();

db.query('DESCRIBE servicecenters', (err, results) => {
    if (err) {
        console.error(err);
    } else {
        console.log('servicecenters columns:', JSON.stringify(results.map(r => r.Field)));
    }
    db.end();
});
