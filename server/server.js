import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env vars
dotenv.config({ path: path.join(__dirname, '.env') });
// Fallback: try root .env
dotenv.config({ path: path.join(__dirname, '../.env') });

if (!process.env.MONGO_URI) {
    console.error("FATAL ERROR: MONGO_URI is not defined in .env file!");
    // Don't exit yet, let connectDB fail with strict error
}

// Connect to database
await connectDB();

const app = express();

// Body parser
app.use(express.json());

// Enable CORS
app.use(cors());

// Routes
import customerRoutes from './routes/customers.js';
import vehicleRoutes from './routes/vehicles.js';
import jobRoutes from './routes/jobs.js';
import serviceCenterRoutes from './routes/serviceCenters.js';
import reminderRoutes from './routes/reminders.js';
import complaintRoutes from './routes/complaints.js';

app.use('/api/customers', customerRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/service-centers', serviceCenterRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/complaints', complaintRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
