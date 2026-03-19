
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Vehicle from './server/models/Vehicle.js';
import Customer from './server/models/Customer.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, 'server', '.env') });

const checkOwnership = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        // Find ANY vehicle with ownership history
        const vehicle = await Vehicle.findOne({ 'ownershipHistory.0': { $exists: true } })
            .populate('ownershipHistory.customerId');

        if (!vehicle) {
            console.log('No vehicle with ownership history found.');
        } else {
            console.log('Vehicle Found:', vehicle.plateNumber);
            console.log('Raw Ownership History:', JSON.stringify(vehicle.ownershipHistory, null, 2));

            if (vehicle.ownershipHistory[0] && vehicle.ownershipHistory[0].customerId) {
                console.log('Populated Customer Name:', vehicle.ownershipHistory[0].customerId.fullName);
            } else {
                console.log('Customer NOT populated properly or is null.');
            }
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkOwnership();
