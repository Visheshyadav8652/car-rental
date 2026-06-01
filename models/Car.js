const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
    make: { type: String, required: true },
    model: { type: String, required: true },
    year: { type: Number, required: true },
    licensePlate: { type: String, required: true, unique: true },
    rentalPricePerDay: { type: Number, required: true },
    status: { 
        type: String, 
        enum: ['AVAILABLE', 'BOOKED', 'MAINTENANCE'], 
        default: 'AVAILABLE' 
    }
});

module.exports = mongoose.model('Car', carSchema);
