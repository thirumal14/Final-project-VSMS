const mysql = require('mysql2');
require('dotenv').config({ path: './server/.env' });

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'system for car'
});

db.connect();

db.query('SELECT username, password FROM customerreg LIMIT 1', (err, customers) => {
    if (customers && customers.length > 0) {
        console.log('Customer Creds:', customers[0]);
    } else {
        console.log('No customers found');
    }

    db.query('SELECT username, password FROM servicecenters LIMIT 1', (err, centers) => {
        if (centers && centers.length > 0) {
            console.log('Service Center Creds:', centers[0]);
        } else {
            console.log('No service centers found');
        }
        db.end();
    });
});
