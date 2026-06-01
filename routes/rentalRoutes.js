const express = require('express');
const router = express.Router();
const rentalController = require('../controllers/rentalController');
const auth = require('../middleware/auth');

router.post('/customers/register',rentalController.registerCustomer);
router.post('/customers/login',rentalController.loginCustomer)

router.post('/cars',rentalController.addCar);
router.get('/cars/search',rentalController.searchAvailableCars);
router.post('/reservations', auth, rentalController.makeReservation);

router.patch('/reservations/:id/cancel', auth, rentalController.cancelReservation);

module.exports = router;