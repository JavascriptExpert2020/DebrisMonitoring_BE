require("dotenv").config();

const app = require("./app");

const PORT = process.env.PORT || 3000;

// Last-resort net for anything outside a request (e.g. a rejected promise
// with no .catch) — log it instead of letting the process die silently or
// crash with no trace.
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection:", reason);
});
process.on("uncaughtException", (err) => {
  console.error("Uncaught exception:", err);
  process.exit(1);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
