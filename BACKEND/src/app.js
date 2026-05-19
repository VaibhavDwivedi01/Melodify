const express = require("express");
const cookieParser = require("cookie-parser");
const path = require("path");
const authRoutes = require("./routes/auth.routes");
const musicRoutes = require("./routes/music.routes");
const userRoutes = require("./routes/user.routes");
const engagementRoutes = require("./routes/engagement.routes");
const playlistRoutes = require("./routes/playlist.routes");

const app = express();

app.use(express.json());
app.use(cookieParser());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/music", musicRoutes);
app.use("/api/users", userRoutes);
app.use("/api/engagement", engagementRoutes);
app.use("/api/playlists", playlistRoutes);

// Static files and SPA fallback
const clientDist = path.resolve(__dirname, "..", "..", "FRONTEND", "dist");
app.use(express.static(clientDist));
app.get(/.*/, (req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
});

module.exports = app;