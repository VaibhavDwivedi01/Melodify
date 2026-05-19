const express = require("express");
const multer = require("multer");
const authMiddleware = require("../middleware/auth.middleware");
const userController = require("../controllers/user.controller");

const upload = multer({ storage: multer.memoryStorage() });
const router = express.Router();

router.get("/:id", userController.getUserProfile);
router.put("/:id/profile", authMiddleware.authAny, upload.single("avatarFile"), userController.updateUserProfile);
router.post("/:id/follow", authMiddleware.authAny, userController.followUser);
router.post("/:id/unfollow", authMiddleware.authAny, userController.unfollowUser);
router.get("/:id/followers", userController.getFollowers);

module.exports = router;
