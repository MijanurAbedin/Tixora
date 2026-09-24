import express from 'express';
import authMiddleware from '../middlewares/auth.js';
import roleMiddleware from '../middlewares/role.js';
import { getUserDashboard, getUserProfile } from '../controllers/userDashboardController.js';
import { getMyBookings } from "../controllers/bookingController.js";
import { getMyTickets } from '../controllers/ticketController.js';

const router = express.Router();

router.get("/dashboard",authMiddleware,roleMiddleware(["user"]),getUserDashboard);
router.get("/profile",authMiddleware,roleMiddleware(["user"]),getUserProfile);
router.get("/bookings",authMiddleware,roleMiddleware(["user"]),getMyBookings);
router.get("/tickets",authMiddleware,roleMiddleware(["user"]),getMyTickets);
export default router;