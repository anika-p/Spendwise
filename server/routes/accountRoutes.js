// accountRoutes.js: protects balance and account settings for each user.
import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { createAccount, deleteAccount, getAccounts } from "../controllers/accountController.js";

const router = Router();
router.use(authenticate);
router.get("/", getAccounts);
router.post("/", createAccount);
router.delete("/:id", deleteAccount);
export default router;
