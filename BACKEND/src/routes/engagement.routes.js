const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");
const engagementController = require("../controllers/engagement.controller");

const router = express.Router();

// Likes
router.post("/:id/like", authMiddleware.authAny, engagementController.toggleLikeMusic);
router.get("/:id/likes", engagementController.getMusicLikes);

// Comments
router.post("/:id/comments", authMiddleware.authAny, engagementController.createComment);
router.get("/:id/comments", engagementController.getMusicComments);
router.delete("/comment/:commentId", authMiddleware.authAny, engagementController.deleteComment);

module.exports = router;
