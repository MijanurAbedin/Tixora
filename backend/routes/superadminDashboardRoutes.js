import express from 'express';
import authMiddleware from '../middlewares/auth.js';
import roleMiddleware from '../middlewares/role.js';
import { getAllOrganizers, getOrganizerDetails, getSuperadminDashboard, getSuperadminProfile } from '../controllers/superadminDashboardController.js';
import { getAllConcert, getConcertById } from '../controllers/concertController.js';

const router = express.Router();


router.get("/dashboard",authMiddleware,roleMiddleware(["superadmin"]),getSuperadminDashboard);
router.get("/profile",authMiddleware,roleMiddleware(["superadmin"]),getSuperadminProfile);
router.get("/organizers",authMiddleware,roleMiddleware(["superadmin"]),getAllOrganizers);
router.get("/organizers/:id",authMiddleware,roleMiddleware(["superadmin"]),getOrganizerDetails);
router.get("/allConcert",authMiddleware,roleMiddleware(["superadmin"]),getAllConcert);
router.get("/concert/:id",authMiddleware,roleMiddleware(["superadmin"]),getConcertById);



export default router;