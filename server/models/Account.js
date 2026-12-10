// Account.js: cash, bank, or card balances are kept separately for each user.
import mongoose from "mongoose";

const accountSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
  type: { type: String, enum: ["Cash", "Bank", "Card"], required: true },
  openingBalance: { type: Number, required: true, default: 0 },
}, { timestamps: true });

accountSchema.index({ userId: 1, name: 1 }, { unique: true });
export default mongoose.model("Account", accountSchema);
