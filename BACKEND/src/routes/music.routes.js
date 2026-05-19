const express = require("express");
const multer = require("multer");
const authMiddleware = require("../middleware/auth.middleware");
const upload = multer({ 
    storage: multer.memoryStorage()
 });

const router = express.Router();
const musicController = require("../controllers/music.controller");

router.post(
  "/upload",
  authMiddleware.authArtist,
  upload.fields([
    { name: "music", maxCount: 1 },
    { name: "cover", maxCount: 1 }
  ]),
  musicController.createMusic
);

router.post("/album", authMiddleware.authArtist, musicController.createAlbum);
router.put("/album/:id", authMiddleware.authArtist, musicController.updateAlbum);
router.delete("/album/:id", authMiddleware.authArtist, musicController.deleteAlbum);
router.put("/album/:id/add-music", authMiddleware.authArtist, musicController.addMusicToAlbum);
router.put("/album/:id/remove-music", authMiddleware.authArtist, musicController.removeMusicFromAlbum);

router.get("/trending", musicController.getTrendingMusic);
router.get("/genres", musicController.getGenres);
router.get("/", musicController.getAllMusics);
router.get("/search", musicController.searchMusic);
router.post("/:id/play", musicController.incrementPlayCount);
router.get("/albums", musicController.getAllAlbums);
router.get("/album/:id", musicController.getAlbumById);
router.get("/artist/:id", authMiddleware.authAny, musicController.getMusicByArtist);
router.get("/:id", musicController.getMusicById);

module.exports = router;