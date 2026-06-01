const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
    car: { type: mongoose.Schema.Types.ObjectId, ref: 'Car', required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    totalPrice: { type: Number, required: true },
    isPaid: { type: Boolean, default: true }, // Substituted for PaymentProcessor block
    status: { 
        type: String, 
        enum: ['CONFIRMED', 'CANCELLED', 'COMPLETED'], 
        default: 'CONFIRMED' 
    }
},
{ timestamps: true });

module.exports = mongoose.model('Reservation', reservationSchema);
