const express = require("express");
const cors = require("cors");
const routes = require("./routes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(cors());
// Photos now upload separately to S3 (see routes/uploads.routes.js) and only
// their URL travels in the JSON body — but signatures are still a base64
// PNG data URL drawn on-canvas, so keep some headroom above the 100kb default.
app.use(express.json({ limit: "3mb" }));
app.use(express.urlencoded({ extended: true, limit: "3mb" }));

app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
