const Car = require('../models/Car');
const Customer = require('../models/Customer');
const Reservation = require('../models/Reservation');

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const redisClient = require('../config/redis'); 

exports.addCar = async (req,res)=>{
    try{
        const newCar=new Car(req.body);
        await newCar.save();
        res.status(201).json({
            success:true,
            data:newCar
        });
    }catch(error){
        res.status(400).json({
            success:false,
            error:error.message
        });
    }
};

exports.registerCustomer = async (req, res) => {
    try {
        const { name, contactInfo, email, password, driversLicenseNumber } = req.body;

        // Check if email already exists
        const emailExists = await Customer.findOne({ email });
        if (emailExists) {
            return res.status(400).json({ success: false, error: "Email is already registered." });
        }

        // Encrypt the password string
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Save Customer with hidden password
        const newCustomer = new Customer({
            name,
            contactInfo,
            email,
            password: hashedPassword,
            driversLicenseNumber
        });
        await newCustomer.save();

        res.status(201).json({ success: true, message: "Customer registered successfully!" });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

// NEW: CUSTOMER LOGIN
exports.loginCustomer = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find customer record
        const customer = await Customer.findOne({ email });
        if (!customer) {
            return res.status(400).json({ success: false, error: "Invalid email or password." });
        }

        // Validate password match
        const isMatch = await bcrypt.compare(password, customer.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, error: "Invalid email or password." });
        }

        // Generate a secure JWT Token containing the customer's ID (expires in 2 hours)
        const token = jwt.sign({ id: customer._id }, process.env.JWT_SECRET, { expiresIn: '2h' });

        res.json({ success: true, message: "Login successful!", token });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.addCustomer = async (req,res)=>{
    try{
        const newCustomer = new Customer(req.body);
        await newCustomer.save();
        res.status(201).json({
            success:true,
            data:newCustomer
        });
    }catch(error){
        console.log("error",error.stack);
        res.status(400).json({
            success:false,
            error:error.message
        });
    }
};

exports.searchAvailableCars = async (req,res) =>{
    try{
        const {start,end} = req.query;
        
        if (!start||!end){
            return res.status(400).json({
                success:false,
                error:'Please provide start and end dates!'
            });
        }

        const cacheKey = `cars:search:${start}:${end}`;

        // 1. Check if this exact search result is already sitting on the Redis counter
        const cachedResults = await redisClient.get(cacheKey);

        if (cachedResults) {
            console.log('🚀 Serving car search results instantly from Redis Cache!');
            const parseData = JSON.parse(cachedResults);
            return res.json({ success: true, count: parseData.length, data: parseData });
        }

        console.log('🐢 Redis empty. Executing heavy MongoDB inventory query...');

        const requestedStart = new Date(start);
        const requestedEnd = new Date(end);

        const overlappingReservations = await Reservation.find({
            status:'CONFIRMED',
            $and:[
                { startDate:{$lte:requestedEnd}},
                { endDate:{$gte:requestedStart}}
            ]
        }).select('car');
 
        const busyCarIds = overlappingReservations.map(resv=>resv.car);

        const availableCars = await Car.find({
            _id:{$nin:busyCarIds},
            status:'AVAILABLE'
        });

        await redisClient.setEx(cacheKey, 300, JSON.stringify(availableCars));


        res.json({
            success:true,
            count:availableCars.length,
            data:availableCars
        });
    }catch(error){
        res.status(500).json({
            success:false,
            error:error.message
        });
    }
};

exports.makeReservation = async (req,res) =>{
    try{
        const {carId, start, end}=req.body;
        const customerId = req.user._id;

        const startDate = new Date(start);
        const endDate = new Date(end);

        const conflict = await Reservation.findOne({
            car:carId,
            $and:[
                {startDate:{$lte:startDate}},
                {endDate:{$gte:endDate}}
            ]
        });

        if(conflict){
            return res.status(400).json({
                success:false,
                error:"This car is already booked for the these dates!"
            });
        }

        const targetCar = await Car.findById(carId);
        if(!targetCar || targetCar.status ==="MAINTENANCE"){
            return res.status(404).json({
                success:false,
                error:"Car not found or unavailable!"
            });
        }

        const timeDifference = endDate.getTime()-startDate.getTime();
        const daysRented = Math.ceil(timeDifference / (1000 * 3600 * 24))||1;
        
        const totalPrice = daysRented*targetCar.rentalPricePerDay;
        
        const reservation = new Reservation({
            car:carId,
            customer : customerId,
            startDate,
            endDate,
            totalPrice
        });

        await reservation.save();
        const cachedKeys = await redisClient.keys('cars:search:*');
        if (cachedKeys.length > 0) {
            await redisClient.del(cachedKeys);
            console.log('💥 Cleared all stale car search caches due to a new reservation configuration!');
        }

        res.status(201).json({
            success:true,
            message:"Reservation confirmed",
            data:reservation
        });
     }catch(error){
            res.status(500).json({
                success:false,
                error:  error.message
            });
    }
};


exports.cancelReservation = async (req, res) => {
    try {
        const { id } = req.params; // Get Reservation ID from URL parameters

        // Find the reservation
        const reservation = await Reservation.findById(id);
        
        if (!reservation) {
            return res.status(404).json({ success: false, error: "Reservation not found." });
        }

        // Check if it is already cancelled
        if (reservation.status === 'CANCELLED') {
            return res.status(400).json({ success: false, error: "This reservation is already cancelled." });
        }

        // Optional Business Logic: Prevent cancellation if the trip has already started
        const today = new Date();
        if (reservation.startDate <= today) {
            return res.status(400).json({ 
                success: false, 
                error: "Cannot cancel a rental that has already started or passed." 
            });
        }

        // Update status to CANCELLED
        reservation.status = 'CANCELLED';
        await reservation.save();

        res.json({ 
            success: true, 
            message: "Reservation successfully cancelled. Refund initiated.", 
            data: reservation 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
