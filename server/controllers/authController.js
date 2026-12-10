// authController.js: registers accounts and manages signed-in user sessions.
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { COOKIE_NAME } from "../middleware/authenticate.js";

function cookieSettings() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 12 * 60 * 60 * 1000,
  };
}

function safeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

function setSessionCookie(res, user) {
  const token = jwt.sign(
    { sub: user._id.toString(), version: user.tokenVersion },
    process.env.JWT_SECRET,
    { expiresIn: "12h" }
  );
  res.cookie(COOKIE_NAME, token, cookieSettings());
}

function validPassword(password) {
  return typeof password === "string" && password.length >= 8 && Buffer.byteLength(password, "utf8") <= 72;
}

// POST /api/auth/register -> 201 and a signed-in user account.
export async function register(req, res) {
  const { name, email, password } = req.body || {};

  if (typeof name !== "string" || typeof email !== "string" || !validPassword(password)) {
    return res.status(400).json({
      message: "Enter your name, a valid email, and a password from 8 to 72 characters",
    });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash });
  setSessionCookie(res, user);
  return res.status(201).json({ user: safeUser(user) });
}

// POST /api/auth/login -> 200 and a session cookie after checking the password.
export async function login(req, res) {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "Enter your email and password" });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: "Email or password is incorrect" });
  }

  setSessionCookie(res, user);
  return res.status(200).json({ user: safeUser(user) });
}

// POST /api/auth/logout -> 200, clears this browser cookie, and revokes old tokens.
export async function logout(req, res) {
  await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
  const { maxAge, ...clearSettings } = cookieSettings();
  res.clearCookie(COOKIE_NAME, clearSettings);
  return res.status(200).json({ message: "Signed out" });
}

// GET /api/auth/me -> 200 and the current user's safe profile fields.
export async function getProfile(req, res) {
  return res.status(200).json({ user: safeUser(req.user) });
}

// PATCH /api/auth/profile -> 200 and the updated name and email.
export async function updateProfile(req, res) {
  const { name, email } = req.body || {};
  if (typeof name !== "string" || typeof email !== "string") {
    return res.status(400).json({ message: "Name and email are required" });
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name: name.trim(), email: email.trim().toLowerCase() },
    { returnDocument: "after", runValidators: true }
  );
  return res.status(200).json({ user: safeUser(user) });
}

// PATCH /api/auth/change-password -> 200 and a fresh session for this user.
export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body || {};
  if (typeof currentPassword !== "string" || !validPassword(newPassword)) {
    return res.status(400).json({ message: "Enter your current password and a new password from 8 to 72 characters" });
  }

  const user = await User.findById(req.user._id).select("+passwordHash");
  if (!(await bcrypt.compare(currentPassword || "", user.passwordHash))) {
    return res.status(400).json({ message: "Current password is incorrect" });
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.tokenVersion += 1;
  await user.save();
  setSessionCookie(res, user);
  return res.status(200).json({ message: "Password changed", user: safeUser(user) });
}
