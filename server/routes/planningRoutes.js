// planningRoutes.js: requires a signed-in account for budgets and savings goals.
import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { createGoal, deleteGoal, getBudgets, getGoals, saveBudget, updateGoal } from "../controllers/planningController.js";

const router = Router();
router.use(authenticate);
router.get("/budgets", getBudgets);
router.put("/budgets", saveBudget);
router.get("/goals", getGoals);
router.post("/goals", createGoal);
router.patch("/goals/:id", updateGoal);
router.delete("/goals/:id", deleteGoal);

export default router;
