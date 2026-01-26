const mysql = require('mysql2');
require('dotenv').config({ path: './.env' });

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect();

db.query('SELECT * FROM servicecenters', (err, results) => {
    if (err) {
        console.error(err);
    } else {
        console.log('servicecenters data:', JSON.stringify(results, null, 2));
    }
    db.end();
});
