// Sends a consistent JSON response for routes that do not exist.
export function notFound(req, res) {
  res.status(404).json({ message: "Route not found" });
}

// Converts expected errors into safe responses and hides internal details.
export function errorHandler(error, req, res, next) {
  if (error.name === "ValidationError") {
    const errors = {};
    Object.entries(error.errors).forEach(([field, detail]) => {
      errors[field] = detail.message;
    });
    return res.status(400).json({ message: "Please check the submitted details", errors });
  }

  if (error.name === "CastError" && error.kind === "ObjectId") {
    return res.status(400).json({ message: "Invalid transaction id" });
  }

  if (error.code === 11000) {
    return res.status(409).json({ message: "An account with that email already exists" });
  }

  if (error.message === "Origin is not allowed by CORS") {
    return res.status(403).json({ message: "This website is not allowed to access the API" });
  }

  if (res.headersSent) return next(error);
  return res.status(500).json({ message: "Something went wrong on the server" });
}
