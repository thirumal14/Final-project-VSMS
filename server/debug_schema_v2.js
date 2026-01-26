const mysql = require('mysql2');
require('dotenv').config({ path: './.env' });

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

    console.log('--- customerreg Schema ---');
    db.query('DESCRIBE customerreg', (err, results) => {
        if (err) console.error(err);
        else console.table(results);

        console.log('--- jobs Schema ---');
        db.query('DESCRIBE jobs', (err, results) => {
            if (err) console.error(err);
            else console.table(results);

            console.log('--- Sample customerreg row ---');
            db.query('SELECT * FROM customerreg LIMIT 1', (err, results) => {
                if (err) console.error(err);
                else {
                    if (results.length > 0) {
                        console.log(JSON.stringify(results[0], null, 2));
                    } else {
                        console.log('No rows found in customerreg');
                    }
                }
                db.end();
            });
        });
    });
});
