const mysql = require('mysql2');
require('dotenv').config();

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

    const createServiceCenters = `
        CREATE TABLE IF NOT EXISTS servicecenters (
            id INT AUTO_INCREMENT PRIMARY KEY,
            center_name VARCHAR(255) NOT NULL,
            owner_name VARCHAR(255) NOT NULL,
            br_number VARCHAR(100) UNIQUE NOT NULL,
            tin VARCHAR(100),
            is_partnership BOOLEAN DEFAULT FALSE,
            username VARCHAR(100) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `;

    const createJobs = `
        CREATE TABLE IF NOT EXISTS jobs (
            id INT AUTO_INCREMENT PRIMARY KEY,
            customerId INT NOT NULL,
            centerId INT NOT NULL,
            jobDescription TEXT NOT NULL,
            date DATE NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `;

    db.query(createServiceCenters, (err) => {
        if (err) console.error('Error creating servicecenters table:', err);
        else console.log('servicecenters table ready');

        db.query(createJobs, (err) => {
            if (err) console.error('Error creating jobs table:', err);
            else console.log('jobs table ready');
            db.end();
        });
    });
});
