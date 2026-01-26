import mongoose from 'mongoose';

const vehicleSchema = new mongoose.Schema({
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    make: { type: String, required: true },
    model: { type: String, required: true },
    plateNumber: { type: String, required: true, unique: true },
    frameNumber: { type: String, required: true },
    engineNumber: { type: String, required: true },
    manufactureYear: { type: Number },
    registeredYear: { type: Number }
}, { timestamps: true });

const Vehicle = mongoose.model('Vehicle', vehicleSchema);
export default Vehicle;
