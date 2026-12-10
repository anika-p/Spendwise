// seed.js: creates a predictable portfolio demo account and six months of sample data.
import "../config/env.js";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";
import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";
import Budget from "../models/Budget.js";
import SavingsGoal from "../models/SavingsGoal.js";
import RecurringTransaction from "../models/RecurringTransaction.js";
import { connectDB } from "../config/db.js";

const demoEmail = "demo@spendwise.local";
const demoPassword = "SpendWiseDemo123!";
const onlyCreateWhenMissing = process.argv.includes("--if-missing");

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

async function seedDemo() {
  await connectDB();

  // This script only replaces data for the clearly named demo account.
  let user = await User.findOne({ email: demoEmail });
  if (user && onlyCreateWhenMissing) {
    console.log("Demo account already exists; keeping its current data.");
    await mongoose.disconnect();
    return;
  }
  const passwordHash = await bcrypt.hash(demoPassword, 12);
  if (user) {
    user.name = "SpendWise Demo";
    user.passwordHash = passwordHash;
    user.tokenVersion += 1;
    await user.save();
  } else {
    user = await User.create({ name: "SpendWise Demo", email: demoEmail, passwordHash });
  }

  await Promise.all([
    Transaction.deleteMany({ userId: user._id }),
    Budget.deleteMany({ userId: user._id }),
    SavingsGoal.deleteMany({ userId: user._id }),
    RecurringTransaction.deleteMany({ userId: user._id }),
    Account.deleteMany({ userId: user._id }),
  ]);

  const [cash, bank] = await Account.create([
    { userId: user._id, name: "Cash wallet", type: "Cash", openingBalance: 3000 },
    { userId: user._id, name: "Everyday bank", type: "Bank", openingBalance: 75000 },
  ]);

  const transactions = [];
  const today = new Date();
  for (let offset = 5; offset >= 0; offset -= 1) {
    const monthDate = new Date(today.getFullYear(), today.getMonth() - offset, 1);
    const month = monthKey(monthDate);
    transactions.push(
      { userId: user._id, accountId: bank._id, description: "Monthly salary", amount: 55000, type: "Income", category: "Salary", date: `${month}-01`, notes: "Monthly pay" },
      { userId: user._id, accountId: bank._id, description: "Apartment rent", amount: 15000, type: "Expense", category: "Bills", date: `${month}-03`, notes: "Monthly rent" },
      { userId: user._id, accountId: cash._id, description: "Groceries and food", amount: 4800 + ((offset * 173) % 900), type: "Expense", category: "Food", date: `${month}-11`, notes: "Household shopping" },
      { userId: user._id, accountId: cash._id, description: "Travel and transport", amount: 1200 + ((offset * 91) % 600), type: "Expense", category: "Travel", date: `${month}-22`, notes: "Commute" },
    );
  }
  await Transaction.insertMany(transactions);

  const currentMonth = monthKey(today);
  await Budget.insertMany([
    { userId: user._id, month: currentMonth, category: "Food", monthlyLimit: 7000 },
    { userId: user._id, month: currentMonth, category: "Travel", monthlyLimit: 3000 },
    { userId: user._id, month: currentMonth, category: "Bills", monthlyLimit: 18000 },
  ]);
  await SavingsGoal.create({ userId: user._id, name: "Emergency savings", targetAmount: 100000, savedAmount: 32000, targetDate: `${today.getFullYear() + 1}-12-31` });

  const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
  await RecurringTransaction.create({
    userId: user._id, accountId: bank._id, description: "Apartment rent", amount: 15000,
    type: "Expense", category: "Bills", frequency: "Monthly",
    nextRun: `${monthKey(nextMonth)}-03`, active: true,
  });

  console.log("Demo data is ready for demo@spendwise.local.");
  console.log("Demo password: SpendWiseDemo123!");
  await mongoose.disconnect();
}

seedDemo().catch(async (error) => {
  console.error("Could not seed the SpendWise demo data.");
  console.error(error.message);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
