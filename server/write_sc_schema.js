const mysql = require('mysql2');
require('dotenv').config({ path: './.env' });
const fs = require('fs');

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect();

db.query('DESCRIBE servicecenters', (err, results) => {
    if (err) {
        fs.writeFileSync('schema_error.txt', err.message);
    } else {
        fs.writeFileSync('sc_schema.json', JSON.stringify(results, null, 2));
    }
    db.end();
});
