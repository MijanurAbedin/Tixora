import express  from 'express';
import authMiddleware from "../middlewares/auth.js"
import roleMiddleware from "../middlewares/role.js"
import { getOrganizerApplications, updateApplicationStatus } from '../controllers/adminController.js';


const  router = express.Router();


router.get("/applications",authMiddleware,roleMiddleware(["superadmin"]),getOrganizerApplications);
router.patch("/applications/:id/status",authMiddleware,roleMiddleware(["superadmin"]),updateApplicationStatus);
export default router ; 