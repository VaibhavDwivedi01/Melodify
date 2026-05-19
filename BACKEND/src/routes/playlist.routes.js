const express = require("express");
const multer = require("multer");
const authMiddleware = require("../middleware/auth.middleware");
const playlistController = require("../controllers/playlist.controller");

const upload = multer({ storage: multer.memoryStorage() });

const router = express.Router();

// Create playlist (optionally accept a poster file under `posterFile`)
router.post("/", authMiddleware.authAny, upload.single("posterFile"), playlistController.createPlaylist);
router.get("/user/:id", playlistController.getUserPlaylists);
router.get("/:id", playlistController.getPlaylistById);
router.put("/:id", authMiddleware.authAny, playlistController.updatePlaylistDetails);
router.post("/:id/add-music", authMiddleware.authAny, playlistController.addMusicToPlaylist);
router.post("/:id/remove-music", authMiddleware.authAny, playlistController.removeMusicFromPlaylist);
// Update poster for a playlist
router.put("/:id/poster", authMiddleware.authAny, upload.single("posterFile"), playlistController.updatePlaylistPoster);
router.delete("/:id", authMiddleware.authAny, playlistController.deletePlaylist);

module.exports = router;
