export function notFound(_req, res, _next) {
  res.status(404).json({ message: "Not Found" });
}

// eslint-disable-next-line no-unused-vars
export function onError(err, _req, res, _next) {
  console.error("❌ Error:", err);
  res.status(err.status || 500).json({ message: err.message || "Server error" });
}
