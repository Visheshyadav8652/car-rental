const express= require('express');
const dotenv= require('dotenv');
const connectDB= require('./config/db');
const rentalRoutes = require('./routes/rentalRoutes');

dotenv.config();
const app=express();

connectDB();

app.use(express.json());
app.use('/api',rentalRoutes);

app.get('/',(req,res)=>{
    res.send('<h1>🚗 Car Rental Core API is Running</h1>');
});

const PORT = process.env.PORT || 3000;

app.listen(PORT,()=>{
    console.log(`🚀 Server up and listening on network port: ${PORT}`);
});