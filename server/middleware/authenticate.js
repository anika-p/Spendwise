// authenticate.js: checks the signed session token before protected routes run.
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const COOKIE_NAME = "spendwise_auth";

// Read the HttpOnly cookie without needing another cookie-parser package.
function readCookie(req, cookieName) {
  const cookie = req.headers.cookie
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${cookieName}=`));

  if (!cookie) return "";

  try {
    return decodeURIComponent(cookie.slice(cookieName.length + 1));
  } catch {
    return "";
  }
}

// Protects a route by checking the token and confirming the account is still active.
export async function authenticate(req, res, next) {
  const authorization = req.get("Authorization") || "";
  const bearerToken = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : "";
  const token = bearerToken || readCookie(req, COOKIE_NAME);

  if (!token) {
    return res.status(401).json({ message: "Please sign in to continue" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);

    // Incrementing tokenVersion on logout/password change revokes old tokens.
    if (!user || user.tokenVersion !== payload.version) {
      return res.status(401).json({ message: "Your session has expired. Please sign in again" });
    }

    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ message: "Your session is invalid. Please sign in again" });
  }
}

export { COOKIE_NAME };
