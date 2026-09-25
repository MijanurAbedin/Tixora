import express  from 'express';
import authMiddleware from '../middlewares/auth.js';
import roleMiddleware from '../middlewares/role.js';
import { getOrganizerDashboard } from '../controllers/organizerDashboardController.js';



const router = express.Router();

router.get("/organizer",authMiddleware,roleMiddleware(["organizer"]),getOrganizerDashboard);

export default router;
