const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
const fs = require('fs');
const logFile = fs.createWriteStream(path.join(__dirname, 'server.log'), { flags: 'a' });

// Redirect console to file
const originalLog = console.log;
const originalError = console.error;
console.log = (...args) => {
    originalLog(...args);
    try {
        fs.appendFileSync(path.join(__dirname, 'server.log'), `${new Date().toISOString()} - LOG - ${args.map(a => typeof a === 'object' ? JSON.stringify(a) : a).join(' ')}\n`);
    } catch (e) { }
};
console.error = (...args) => {
    originalError(...args);
    try {
        fs.appendFileSync(path.join(__dirname, 'server.log'), `${new Date().toISOString()} - ERROR - ${args.map(a => typeof a === 'object' ? JSON.stringify(a) : a).join(' ')}\n`);
    } catch (e) { }
};

app.use(cors());
app.use(express.json());

// Log all requests
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    dateStrings: true // Prevent conversion of DATE to JS Date/UTC
});

console.log('Database connection pool created');

// No manual connect() needed for mysql2.createPool

app.post('/api/register-customer', (req, res) => {
    console.log('Received registration request for:', req.body.name);
    const data = req.body;

    // Generate a numeric ID for customor_id since it's not auto-increment
    const customor_id = Math.floor(Math.random() * 1000000);

    // 1. Insert into customerreg
    const customerSql = `INSERT INTO customerreg (
        customor_id,
        \`Full Name\`, 
        \`NIC Number\`, 
        \`Date of Birth\`, 
        \`Telephone Number\`, 
        \`TIN Number\`, 
        \`Address\`, 
        username, 
        password
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    const customerValues = [
        customor_id,
        data.name,
        data.nic,
        data.dob,
        data.phone,
        data.tin,
        data.address,
        data.username,
        data.password
    ];

    db.query(customerSql, customerValues, (err) => {
        if (err) {
            console.error('DATABASE ERROR (Customer):', err.message);
            return res.status(500).json({ error: 'Database error', message: err.message });
        }

        // 2. Insert into vehicles
        const vehicleSql = `INSERT INTO vehicles (customerId, make, model, plateNumber, frameNumber, engineNumber) VALUES (?, ?, ?, ?, ?, ?)`;
        const vehicleValues = [
            customor_id,
            data.vehicleName,
            data.model,
            data.vehicleNumber,
            data.frameNumber,
            data.engineNumber
        ];

        db.query(vehicleSql, vehicleValues, (vErr) => {
            if (vErr) {
                console.error('DATABASE ERROR (Vehicle):', vErr.message);
                // Note: Customer record exists now, but vehicle failed. In a real app, use transactions.
                return res.status(500).json({ error: 'Database error', message: vErr.message });
            }
            console.log('Customer and first vehicle registered successfully with ID:', customor_id);
            res.status(201).json({ message: 'Customer registered successfully', id: customor_id });
        });
    });
});

app.post('/api/add-vehicle', (req, res) => {
    const { customerId, vehicleName, model, vehicleNumber, frameNumber, engineNumber } = req.body;
    console.log(`Adding new vehicle for customer ${customerId}: ${vehicleNumber}`);

    const sql = `INSERT INTO vehicles (customerId, make, model, plateNumber, frameNumber, engineNumber) VALUES (?, ?, ?, ?, ?, ?)`;
    const values = [customerId, vehicleName, model, vehicleNumber, frameNumber, engineNumber];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error('DATABASE ERROR (Add Vehicle):', err.message);
            return res.status(500).json({ error: 'Database error', message: err.message });
        }
        res.status(201).json({ message: 'Vehicle added successfully', id: result.insertId });
    });
});

app.get('/api/customer-vehicles/:customerId', (req, res) => {
    const customerId = req.params.customerId;
    const sql = 'SELECT * FROM vehicles WHERE customerId = ?';
    db.query(sql, [customerId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.get('/api/customer-by-nic/:nic', (req, res) => {
    const nic = req.params.nic;
    const sql = 'SELECT * FROM customerreg WHERE `NIC Number` = ? OR nic_number = ?';
    db.query(sql, [nic, nic], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ message: 'Customer not found' });
        res.json(results[0]);
    });
});

app.get('/api/vehicles', (req, res) => {
    const sql = `
        SELECT v.*, c.\`Full Name\` as ownerName 
        FROM vehicles v
        JOIN customerreg c ON v.customerId = c.customor_id
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    console.log('Login attempt for username:', username);

    const sqlCustomer = 'SELECT * FROM customerreg WHERE username = ? AND password = ?';
    db.query(sqlCustomer, [username, password], (err, results) => {
        if (err) {
            console.error('DATABASE LOGIN ERROR:', err.message);
            return res.status(500).json({ error: 'Database error', message: err.message });
        }

        if (results.length === 0) {
            console.log('Login failed: Invalid credentials for', username);
            return res.status(401).json({ success: false, message: 'Invalid username or password' });
        }

        const customer = results[0];
        console.log('Login success for:', customer['Full Name']);

        // Fetch vehicles for this customer
        const sqlVehicles = 'SELECT * FROM vehicles WHERE customerId = ?';
        db.query(sqlVehicles, [customer.customor_id], (vErr, vResults) => {
            if (vErr) {
                console.error('DATABASE FETCH VEHICLES ERROR:', vErr.message);
                // Still return success but with empty vehicles
                return res.json({
                    success: true,
                    role: 'customer',
                    id: customer.customor_id,
                    name: customer['Full Name'],
                    vehicles: []
                });
            }

            res.json({
                success: true,
                role: 'customer',
                id: customer.customor_id,
                name: customer['Full Name'],
                vehicles: vResults
            });
        });
    });
});




app.get('/api/customers', (req, res) => {
    const sql = `
        SELECT c.*, COUNT(v.id) as vehicleCount 
        FROM customerreg c
        LEFT JOIN vehicles v ON c.customor_id = v.customerId
        GROUP BY c.customor_id
    `;
    db.query(sql, (err, results) => {
        if (err) {
            console.error('DATABASE ERROR:', err.message);
            return res.status(500).json({ error: 'Database error', message: err.message });
        }
        console.log(`Fetched ${results.length} customers with vehicle counts`);
        res.json(results);
    });
});


app.delete('/api/customers/:id', (req, res) => {
    const customerId = req.params.id;
    console.log('Received delete request for ID:', customerId);
    const sql = 'DELETE FROM customerreg WHERE customor_id = ?';
    db.query(sql, [customerId], (err, result) => {
        if (err) {
            console.error('DATABASE ERROR on delete:', err.message);
            return res.status(500).json({ error: 'Database error', message: err.message });
        }
        console.log('Delete result:', result);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        res.json({ message: 'Customer deleted successfully' });
    });
});


// --- Service Center Endpoints ---

app.get('/api/service-centers', (req, res) => {
    const sql = 'SELECT * FROM servicecenters';
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/register-service-center', (req, res) => {
    const { centerName, ownerName, brNumber, tin, isPartnership } = req.body;

    // Generate credentials
    const username = brNumber;
    // Password: name of the company with 123 number (lowercase, remove spaces)
    const password = centerName.toLowerCase().replace(/\s+/g, '') + '123';

    const sql = `INSERT INTO servicecenters (
        \`Name of Service Station / Shop\`, 
        \`Owner Name\`, 
        \`Business Registration (BR) Number\`, 
        \`Owner TIN Number\`, 
        \`This business is a Partnership\`, 
        \`username\`, 
        \`password\`
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`;

    // Handle empty TIN as NULL for the database
    const tinValue = (tin === '' || !tin) ? null : tin;
    const values = [centerName, ownerName, brNumber, tinValue, isPartnership ? 1 : 0, username, password];

    console.log('--- NEW REGISTRATION ATTEMPT ---');
    console.log('Values:', values);

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error('DATABASE REGISTRATION ERROR DETAILED:', {
                message: err.message,
                code: err.code,
                errno: err.errno,
                sqlState: err.sqlState,
                sqlMessage: err.sqlMessage
            });
            return res.status(500).json({
                error: 'Database error',
                message: err.message,
                sqlMessage: err.sqlMessage,
                code: err.code
            });
        }
        console.log('SUCCESS: Service center registered with ID:', result.insertId);
        res.status(201).json({
            success: true,
            message: 'Service center registered successfully',
            id: result.insertId
        });
    });
});

app.post('/api/service-center-login', (req, res) => {
    const { username, password } = req.body;
    const sql = 'SELECT * FROM servicecenters WHERE username = ? AND password = ?';
    db.query(sql, [username, password], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(401).json({ message: 'Invalid credentials' });

        const center = results[0];
        res.json({
            success: true,
            role: 'service-center',
            id: center.id,
            name: center['Name of Service Station / Shop']
        });
    });
});

// --- Job Endpoints ---

app.post('/api/jobs', (req, res) => {
    const { customerId, centerId, jobDescription, amount, date, vehicleId } = req.body;
    const sql = 'INSERT INTO jobs (customerId, centerId, jobDescription, amount, date, vehicleId) VALUES (?, ?, ?, ?, ?, ?)';
    db.query(sql, [customerId, centerId, jobDescription, amount || 0, date, vehicleId], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Job recorded successfully', id: result.insertId });
    });
});

app.get('/api/jobs', (req, res) => {
    const sql = `
        SELECT j.*, c.\`Full Name\` as customerName, sc.\`Name of Service Station / Shop\` as centerName,
               v.plateNumber as vehicleNumber
        FROM jobs j
        JOIN customerreg c ON j.customerId = c.customor_id
        JOIN servicecenters sc ON j.centerId = sc.id
        LEFT JOIN vehicles v ON j.vehicleId = v.id
        ORDER BY j.date DESC, j.id DESC
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.delete('/api/jobs/:id', (req, res) => {
    const jobId = req.params.id;
    console.log('Deleting job ID:', jobId);
    const sql = 'DELETE FROM jobs WHERE id = ?';
    db.query(sql, [jobId], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Job not found' });
        res.json({ message: 'Job deleted successfully' });
    });
});

app.get('/api/vehicle-history/:vehicleId', (req, res) => {
    const vehicleId = req.params.vehicleId;
    console.log(`Searching history for vehicle ID: "${vehicleId}"`);

    const sql = "SELECT j.*, sc.`Name of Service Station / Shop` as stationName, c.`Full Name` as customerName, v.plateNumber " +
        "FROM jobs j " +
        "JOIN customerreg c ON j.customerId = c.customor_id " +
        "JOIN servicecenters sc ON j.centerId = sc.id " +
        "JOIN vehicles v ON j.vehicleId = v.id " +
        "WHERE j.vehicleId = ? " +
        "ORDER BY j.date DESC, j.id DESC";

    db.query(sql, [vehicleId], (err, results) => {
        if (err) {
            console.error('SEARCH ERROR:', err.message);
            return res.status(500).json({ error: err.message });
        }
        console.log(`Found ${results.length} records for vehicle ID ${vehicleId}`);
        res.json(results);
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT} (Listening on all interfaces)`);
});

