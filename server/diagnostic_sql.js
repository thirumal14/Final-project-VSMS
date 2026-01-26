const mysql = require('mysql2');
require('dotenv').config({ path: './.env' });

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect();

const vehicleNumber = 'CBO 7387';
const sql = "SELECT j.*, sc.`Name of Service Station / Shop` as stationName, c.`Full Name` as customerName " +
    "FROM jobs j " +
    "JOIN customerreg c ON j.customerId = c.customor_id " +
    "JOIN servicecenters sc ON j.centerId = sc.id " +
    "WHERE c.`Vehicle Number (Plate)` LIKE ? OR c.`Vehicle Number (Plate)` = ? " +
    "ORDER BY j.date DESC";

console.log('Executing SQL:', sql);
console.log('With params:', [`%${vehicleNumber}%`, vehicleNumber]);

db.query(sql, [`%${vehicleNumber}%`, vehicleNumber], (err, results) => {
    if (err) {
        console.error('DIAGNOSTIC ERROR:', err);
    } else {
        console.log('Results count:', results.length);
        console.log('First result:', JSON.stringify(results[0], null, 2));
    }
    db.end();
});
