import express from 'express';
import authMiddleware from '../middlewares/auth.js';
import roleMiddleware from '../middlewares/role.js';
import { getOrgaizerAnalytics, getOrganizerDashboard, getOrganizerProfile } from '../controllers/organizerDashboardController.js';
import { getMyConcerts } from '../controllers/concertController.js';
import { getOrganizerBookings } from '../controllers/bookingController.js';



const router = express.Router();

router.get("/dashboard", authMiddleware, roleMiddleware(["organizer"]), getOrganizerDashboard);
router.get("/profile", authMiddleware, roleMiddleware(["organizer"]), getOrganizerProfile);
router.get("/concerts", authMiddleware, roleMiddleware(["organizer"]), getMyConcerts);
router.get("/bookings", authMiddleware, roleMiddleware(["organizer"]), getOrganizerBookings);
router.get("/analytics",authMiddleware,roleMiddleware(["organizer"]),getOrgaizerAnalytics)
export default router;
