// RecurringTransaction.js: a schedule that creates ordinary transactions on due dates.
import mongoose from "mongoose";

const recurringSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  accountId: { type: mongoose.Schema.Types.ObjectId, ref: "Account", required: true },
  description: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
  amount: { type: Number, required: true, min: 0.01 },
  type: { type: String, enum: ["Income", "Expense"], required: true },
  category: { type: String, required: true, maxlength: 40 },
  frequency: { type: String, enum: ["Weekly", "Monthly"], required: true },
  nextRun: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  active: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.model("RecurringTransaction", recurringSchema);
