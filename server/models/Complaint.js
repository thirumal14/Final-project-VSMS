import mongoose from 'mongoose';

const ComplaintSchema = new mongoose.Schema({
    senderId: {
        type: String, // Can be customer ID or service center ID
        required: true
    },
    senderRole: {
        type: String,
        enum: ['customer', 'service-center'],
        required: true
    },
    senderName: {
        type: String,
        required: true
    },
    subject: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    },
    read: {
        type: Boolean,
        default: false
    }
});

export default mongoose.model('Complaint', ComplaintSchema);
