// transactionRoutes.js: requires a valid session before transaction actions run.
import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import {
  createTransaction,
  deleteTransaction,
  getTransaction,
  getTransactions,
  exportTransactions,
  updateTransaction,
} from "../controllers/transactionController.js";

const router = Router();
router.use(authenticate);
router.get("/", getTransactions);
router.get("/export.csv", exportTransactions);
router.get("/:id", getTransaction);
router.post("/", createTransaction);
router.put("/:id", updateTransaction);
router.delete("/:id", deleteTransaction);

export default router;
