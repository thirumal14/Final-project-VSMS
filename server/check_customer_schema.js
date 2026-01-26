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

    db.query('DESCRIBE customerreg', (err, results) => {
        if (err) {
            console.error('Error describing table:', err);
        } else {
            const fields = results.map(r => r.Field).join('\n');
            const fs = require('fs');
            fs.writeFileSync(path.join(__dirname, 'customer_fields.txt'), fields);
            console.log('Fields written to customer_fields.txt');
        }
        db.end();
    });
});
