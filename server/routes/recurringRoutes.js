// recurringRoutes.js: protects schedules and run-now checks by user.
import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { createRecurring, deleteRecurring, getRecurring, runDue, updateRecurring } from "../controllers/recurringController.js";

const router = Router();
router.use(authenticate);
router.get("/", getRecurring);
router.post("/", createRecurring);
router.post("/process-due", runDue);
router.patch("/:id", updateRecurring);
router.delete("/:id", deleteRecurring);
export default router;
