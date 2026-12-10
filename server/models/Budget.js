// Budget.js: one monthly spending limit for one category and one user.
import mongoose from "mongoose";

const budgetSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    month: { type: String, required: true, match: /^\d{4}-\d{2}$/ },
    category: { type: String, required: true, trim: true, maxlength: 40 },
    monthlyLimit: { type: Number, required: true, min: 1 },
  },
  { timestamps: true }
);

budgetSchema.index({ userId: 1, month: 1, category: 1 }, { unique: true });

export default mongoose.model("Budget", budgetSchema);
