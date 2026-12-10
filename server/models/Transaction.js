// Transaction.js: describes which fields each transaction must contain.
import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    accountId: { type: mongoose.Schema.Types.ObjectId, ref: "Account", default: null },
    recurringId: { type: mongoose.Schema.Types.ObjectId, ref: "RecurringTransaction", default: null },
    recurringDate: { type: String, default: "" },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: [3, "Description must be at least 3 characters"],
      maxlength: [100, "Description cannot exceed 100 characters"],
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0.01, "Amount must be greater than zero"],
    },
    type: { type: String, enum: ["Income", "Expense"], required: true },
    category: {
      type: String,
      enum: ["Food", "Travel", "Shopping", "Bills", "Education", "Entertainment", "Salary", "Other"],
      required: true,
    },
    date: {
      type: String,
      required: [true, "Date is required"],
      match: [/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD format"],
    },
    notes: { type: String, maxlength: [300, "Notes cannot exceed 300 characters"], default: "" },
  },
  { timestamps: true }
);

transactionSchema.index({ userId: 1, date: -1, createdAt: -1 });
transactionSchema.index({ recurringId: 1, recurringDate: 1 }, { unique: true, partialFilterExpression: { recurringId: { $type: "objectId" } } });

export default mongoose.model("Transaction", transactionSchema);
