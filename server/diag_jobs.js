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
db.query('SELECT * FROM jobs', (err, results) => {
    if (err) console.log('ERROR:', err);
    else {
        console.log('COUNT:', results.length);
        results.forEach(r => console.log('JOB:', r.id, 'CUST:', r.customerId, 'CENTER:', r.centerId));
    }
    db.end();
});
