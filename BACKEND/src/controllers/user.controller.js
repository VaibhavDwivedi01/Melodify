const userModel = require("../models/user.model");
const { uploadFile } = require("../services/storage.services");

async function getUserProfile(req, res) {
    try {
        const { id } = req.params;

        const user = await userModel
            .findById(id)
            .select("-password")
            .populate("followers", "username avatar")
            .populate("following", "username avatar");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User profile fetched successfully",
            user
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
}

async function updateUserProfile(req, res) {
    try {
        const { id } = req.params;
        const { bio, avatar, removeAvatar } = req.body;

        // Verify user is updating their own profile
        if (req.user.id !== id) {
            return res.status(403).json({
                message: "You can only update your own profile"
            });
        }

        let avatarUrl = avatar;
        if (removeAvatar === "true" || removeAvatar === true) {
            avatarUrl = "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=60";
        }

        if (req.file) {
            const result = await uploadFile(req.file.buffer.toString("base64"));
            avatarUrl = result.url;
        }

        const updatePayload = { bio };
        if (avatarUrl !== undefined) {
            updatePayload.avatar = avatarUrl;
        }

        const updatedUser = await userModel.findByIdAndUpdate(
            id,
            updatePayload,
            { new: true, runValidators: true }
        ).select("-password");

        res.status(200).json({
            message: "Profile updated successfully",
            user: updatedUser
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
}

async function followUser(req, res) {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        if (id === userId) {
            return res.status(400).json({
                message: "You cannot follow yourself"
            });
        }

        const userToFollow = await userModel.findById(id);
        if (!userToFollow) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const currentUser = await userModel.findById(userId);

        // Check if already following
        if (currentUser.following.includes(id)) {
            return res.status(400).json({
                message: "Already following this user"
            });
        }

        // Add to following and followers
        await userModel.findByIdAndUpdate(userId, { $push: { following: id } });
        await userModel.findByIdAndUpdate(id, { $push: { followers: userId } });

        res.status(200).json({
            message: "Successfully followed user"
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
}

async function unfollowUser(req, res) {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const currentUser = await userModel.findById(userId);

        if (!currentUser.following.includes(id)) {
            return res.status(400).json({
                message: "You are not following this user"
            });
        }

        await userModel.findByIdAndUpdate(userId, { $pull: { following: id } });
        await userModel.findByIdAndUpdate(id, { $pull: { followers: userId } });

        res.status(200).json({
            message: "Successfully unfollowed user"
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
}

async function getFollowers(req, res) {
    try {
        const { id } = req.params;

        const user = await userModel.findById(id).populate("followers", "username avatar email");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "Followers fetched successfully",
            followers: user.followers
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
}

module.exports = {
    getUserProfile,
    updateUserProfile,
    followUser,
    unfollowUser,
    getFollowers
};
