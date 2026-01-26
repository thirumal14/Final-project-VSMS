const mysql = require('mysql2');
require('dotenv').config({ path: './.env' });

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

async function run() {
    const promiseDb = db.promise();
    try {
        console.log('--- Migration Started ---');

        // 1. Create vehicles table
        console.log('Step 1: Creating vehicles table...');
        await promiseDb.query(`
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
        `);
        console.log('Vehicles table ready.');

        // 2. Migrate data
        console.log('Step 2: Migrating data from customerreg to vehicles...');
        // Use backticks correctly for space-containing columns
        await promiseDb.query(`
            INSERT IGNORE INTO vehicles (customerId, make, model, plateNumber, frameNumber, engineNumber)
            SELECT customor_id, \`Vehicle Name (Make)\`, \`Model\`, \`Vehicle Number (Plate)\`, \`Frame Number\`, \`Engine Number\`
            FROM customerreg
        `);
        console.log('Data migration to vehicles completed.');

        // 3. Add vehicleId to jobs
        console.log('Step 3: Checking if vehicleId exists in jobs...');
        const [columns] = await promiseDb.query("SHOW COLUMNS FROM jobs LIKE 'vehicleId'");
        if (columns.length === 0) {
            console.log('Adding vehicleId column to jobs...');
            await promiseDb.query("ALTER TABLE jobs ADD COLUMN vehicleId INT");
            console.log('Column vehicleId added.');
        } else {
            console.log('Column vehicleId already exists in jobs.');
        }

        // 4. Update jobs with vehicleId
        console.log('Step 4: Linking jobs to vehicles...');
        await promiseDb.query(`
            UPDATE jobs j
            JOIN vehicles v ON j.customerId = v.customerId
            SET j.vehicleId = v.id
            WHERE j.vehicleId IS NULL
        `);
        console.log('Jobs linked to vehicles.');

        console.log('--- Migration Successfully Completed ---');
    } catch (err) {
        console.error('--- Migration Failed ---');
        console.error('Error Code:', err.code);
        console.error('Error Message:', err.message);
        console.error('Full Error:', err);
    } finally {
        db.end();
    }
}

run();
