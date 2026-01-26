const mysql = require('mysql2');
require('dotenv').config({ path: './.env' });

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect(async (err) => {
    if (err) {
        console.error('Connection error:', err);
        process.exit(1);
    }

    try {
        console.log('Starting migration...');

        // 1. Create vehicles table
        const createVehiclesTable = `
            CREATE TABLE IF NOT EXISTS vehicles (
                id INT AUTO_INCREMENT PRIMARY KEY,
                customerId INT NOT NULL,
                make VARCHAR(255),
                model VARCHAR(255),
                plateNumber VARCHAR(100) UNIQUE NOT NULL,
                frameNumber VARCHAR(255),
                engineNumber VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;
        await db.promise().query(createVehiclesTable);
        console.log('Vehicles table created/verified.');

        // 2. Migrate existing vehicles from customerreg
        const migrateVehicles = \`
            INSERT IGNORE INTO vehicles (customerId, make, model, plateNumber, frameNumber, engineNumber)
            SELECT customor_id, \\\`Vehicle Name (Make)\\\`, \\\`Model\\\`, \\\`Vehicle Number (Plate)\\\`, \\\`Frame Number\\\`, \\\`Engine Number\\\`
            FROM customerreg
        \`;
        await db.promise().query(migrateVehicles);
        console.log('Existing vehicles migrated.');

        // 3. Update jobs table to include vehicleId
        const addVehicleIdColumn = "ALTER TABLE jobs ADD COLUMN IF NOT EXISTS vehicleId INT";
        try {
            await db.promise().query(addVehicleIdColumn);
            console.log('vehicleId column added to jobs table (if it did not exist).');
        } catch (e) {
             if (e.code === 'ER_DUP_FIELDNAME') {
                console.log('vehicleId column already exists in jobs.');
            } else {
                throw e;
            }
        }

        // 4. Populate vehicleId in jobs table
        const populateVehicleId = `
            UPDATE jobs j
            JOIN vehicles v ON j.customerId = v.customerId
            SET j.vehicleId = v.id
            WHERE j.vehicleId IS NULL
            `;
        await db.promise().query(populateVehicleId);
        console.log('vehicleId populated in jobs table.');

        console.log('Migration completed successfully.');
    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        db.end();
    }
});
