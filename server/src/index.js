require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const { router } = require("./routes");

const app = express();

const clientOrigin = process.env.CLIENT_ORIGIN;
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser clients (curl, server-to-server)
      if (!origin) return callback(null, true);

      // If user pins an origin, enforce it.
      if (clientOrigin) {
        return callback(null, origin === clientOrigin);
      }

      // Dev default: allow localhost on any port.
      try {
        const url = new URL(origin);
        const isLocalhost =
          url.hostname === "localhost" || url.hostname === "127.0.0.1";
        return callback(null, isLocalhost);
      } catch {
        return callback(null, false);
      }
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "2mb" }));

// Serve uploaded/generated images (future).
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

// Serve placeholder static images for MVP.
app.use("/static", express.static(path.join(__dirname, "..", "static")));

app.get("/health", (req, res) => res.json({ ok: true }));
app.use("/api", router);

const port = process.env.PORT ? Number(process.env.PORT) : 8787;
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Server listening on http://localhost:${port}`);
});
