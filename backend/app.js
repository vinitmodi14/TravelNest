const fs = require("fs");
const path = require("path");

if (process.env.NODE_ENV !== "production") {
  require("dotenv").config({ path: path.resolve(__dirname, ".env") });
}
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const ExpressError = require("./utils/ExpressError.js");
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

const app = express();
app.set("trust proxy", 1);

const dbUrl = process.env.ATLASDB_URL;

async function main() {
  await mongoose.connect(dbUrl);
}

main()
  .then(() => {
    console.log("connection successful");
  })
  .catch((err) => console.log(err));

const normalizeOrigin = (url) => url.trim().replace(/\/+$/, "");
const envOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map(normalizeOrigin)
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set([
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
    "http://localhost:3000",
    "https://travelnest-qsat.onrender.com",
    "https://client-blond-zeta-87.vercel.app",
    ...(process.env.RENDER_EXTERNAL_URL ? [normalizeOrigin(process.env.RENDER_EXTERNAL_URL)] : []),
    ...envOrigins,
  ])
);

const vercelClientPattern = /^https:\/\/client-[a-z0-9-]+\.vercel\.app$/;

app.use(
  cors({
    origin(requestOrigin, callback) {
      if (!requestOrigin) {
        return callback(null, true);
      }
      const normalized = normalizeOrigin(requestOrigin);
      if (
        allowedOrigins.includes("*") ||
        allowedOrigins.includes(normalized) ||
        vercelClientPattern.test(normalized)
      ) {
        return callback(null, true);
      }
      return callback(new ExpressError(403, `CORS blocked for origin: ${requestOrigin}`));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
    optionsSuccessStatus: 204,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// API Routes
app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/auth", userRouter);
app.use("/api/listings", listingRouter);
app.use("/api/listings/:id/reviews", reviewRouter);

app.use("/api", (_req, _res, next) => {
  next(new ExpressError(404, "API endpoint not found"));
});

// Serve React production build if present
const clientDistPath = path.join(__dirname, "..", "client", "dist");
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(clientDistPath, "index.html"));
  });
} else {
  app.get("/", (_req, res) => {
    res.json({
      message: "TravelNest API server is running. Build or start the React client in /client.",
    });
  });
}

// Global error handler
app.use((err, _req, res, _next) => {
  if (err.name === "MulterError") {
    const msg =
      err.code === "LIMIT_FILE_SIZE"
        ? "Image file is too large. Maximum size is 5MB."
        : err.message;
    return res.status(400).json({ message: msg, statusCode: 400 });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid ID format.", statusCode: 400 });
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({ message: err.message, statusCode: 400 });
  }

  const { statusCode = 500, message = "Something went wrong" } = err;
  res.status(statusCode).json({ message, statusCode });
});

const port = process.env.PORT || 8080;
app.listen(port, () => {
  console.log(`server is listening on ${port}`);
});
