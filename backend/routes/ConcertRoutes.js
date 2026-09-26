import express from 'express'
import { createConcert, deleteConcert, getAllConcert, getConcertById, getMyConcerts, updateConcertById } from '../controllers/concertController.js';
import authMiddleware from '../middlewares/auth.js';
import roleMiddleware from '../middlewares/role.js';
const router = express.Router();

router.post("/create",authMiddleware,roleMiddleware("organizer","superadmin"),createConcert);
router.get("/allConcert",getAllConcert);
router.get("/my",authMiddleware,roleMiddleware("organizer"),getMyConcerts);
router.get("/:id",getConcertById)
router.put("/:id",roleMiddleware("organizer","superadmin"),updateConcertById);
router.delete("/:id",roleMiddleware("organizer","superadmin"),deleteConcert);

export default router;
