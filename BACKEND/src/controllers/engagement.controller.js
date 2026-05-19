const musicModel = require("../models/music.model");
const commentModel = require("../models/comment.model");

// Likes
async function toggleLikeMusic(req, res) {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const music = await musicModel.findById(id);
        if (!music) {
            return res.status(404).json({
                message: "Music not found"
            });
        }

        const alreadyLiked = music.likes.includes(userId);

        if (alreadyLiked) {
            await musicModel.findByIdAndUpdate(id, { $pull: { likes: userId } }, { new: true });
            return res.status(200).json({
                message: "Like removed",
                liked: false
            });
        } else {
            await musicModel.findByIdAndUpdate(id, { $push: { likes: userId } }, { new: true });
            return res.status(200).json({
                message: "Music liked",
                liked: true
            });
        }
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
}

async function getMusicLikes(req, res) {
    try {
        const { id } = req.params;

        const music = await musicModel.findById(id).populate("likes", "username avatar");
        if (!music) {
            return res.status(404).json({
                message: "Music not found"
            });
        }

        res.status(200).json({
            message: "Likes fetched successfully",
            count: music.likes.length,
            likes: music.likes
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
}

// Comments
async function createComment(req, res) {
    try {
        const { id } = req.params;
        const { text } = req.body;
        const userId = req.user.id;

        if (!text || text.trim().length === 0) {
            return res.status(400).json({
                message: "Comment text is required"
            });
        }

        const music = await musicModel.findById(id);
        if (!music) {
            return res.status(404).json({
                message: "Music not found"
            });
        }

        const comment = await commentModel.create({
            text,
            author: userId,
            music: id
        });

        const populatedComment = await comment.populate("author", "username avatar email");

        res.status(201).json({
            message: "Comment created successfully",
            comment: populatedComment
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
}

async function getMusicComments(req, res) {
    try {
        const { id } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const music = await musicModel.findById(id);
        if (!music) {
            return res.status(404).json({
                message: "Music not found"
            });
        }

        const comments = await commentModel
            .find({ music: id })
            .populate("author", "username avatar email")
            .populate("likes", "username")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await commentModel.countDocuments({ music: id });

        res.status(200).json({
            message: "Comments fetched successfully",
            comments,
            pagination: {
                total,
                page,
                limit,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
}

async function deleteComment(req, res) {
    try {
        const { commentId } = req.params;
        const userId = req.user.id;

        const comment = await commentModel.findById(commentId);
        if (!comment) {
            return res.status(404).json({
                message: "Comment not found"
            });
        }

        if (comment.author.toString() !== userId) {
            return res.status(403).json({
                message: "You can only delete your own comments"
            });
        }

        await commentModel.findByIdAndDelete(commentId);

        res.status(200).json({
            message: "Comment deleted successfully"
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
}

module.exports = {
    toggleLikeMusic,
    getMusicLikes,
    createComment,
    getMusicComments,
    deleteComment
};
