const playlistModel = require("../models/playlist.model");
const { uploadFile } = require("../services/storage.services");

async function createPlaylist(req, res) {
    try {
        const { name, description, isPublic } = req.body;
        const userId = req.user.id;

        if (!name) {
            return res.status(400).json({
                message: "Playlist name is required"
            });
        }

        let posterUrl;
        if (req.file) {
            const result = await uploadFile(req.file.buffer.toString("base64"));
            posterUrl = result.url;
        }

        const playlist = await playlistModel.create({
            name,
            description,
            isPublic: isPublic || false,
            owner: userId,
            posterUrl: posterUrl
        });

        res.status(201).json({
            message: "Playlist created successfully",
            playlist
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
}

async function updatePlaylistDetails(req, res) {
    try {
        const { id } = req.params;
        const { name, description, isPublic } = req.body;
        const userId = req.user.id;

        const playlist = await playlistModel.findById(id);
        if (!playlist) {
            return res.status(404).json({ message: "Playlist not found" });
        }

        if (playlist.owner.toString() !== userId) {
            return res.status(403).json({ message: "You can only modify your own playlists" });
        }

        if (name) playlist.name = name;
        if (description !== undefined) playlist.description = description;
        if (isPublic !== undefined) playlist.isPublic = isPublic;

        await playlist.save();

        res.status(200).json({
            message: "Playlist updated successfully",
            playlist
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
}

async function updatePlaylistPoster(req, res) {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const playlist = await playlistModel.findById(id);
        if (!playlist) {
            return res.status(404).json({ message: "Playlist not found" });
        }

        if (playlist.owner.toString() !== userId) {
            return res.status(403).json({ message: "You can only modify your own playlists" });
        }

        if (!req.file) {
            return res.status(400).json({ message: "No poster file provided" });
        }

        const result = await uploadFile(req.file.buffer.toString("base64"));
        const updated = await playlistModel.findByIdAndUpdate(id, { posterUrl: result.url }, { new: true })
            .populate("owner", "username avatar")
            .populate({ path: "music", select: "title uri coverUrl artist", populate: { path: "artist", select: "username avatar" } });

        res.status(200).json({ message: "Poster updated", playlist: updated });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
}

async function getUserPlaylists(req, res) {
    try {
        const { id } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const playlists = await playlistModel
            .find({ owner: id })
            .populate("owner", "username avatar")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await playlistModel.countDocuments({ owner: id });

        res.status(200).json({
            message: "Playlists fetched successfully",
            playlists,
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

async function getPlaylistById(req, res) {
    try {
        const { id } = req.params;

        const playlist = await playlistModel
            .findById(id)
            .populate("owner", "username avatar email")
            .populate({
                path: "music",
                select: "title uri coverUrl artist",
                populate: { path: "artist", select: "username avatar" }
            })
            .populate("followers", "username avatar");

        if (!playlist) {
            return res.status(404).json({
                message: "Playlist not found"
            });
        }

        res.status(200).json({
            message: "Playlist fetched successfully",
            playlist
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
}

async function addMusicToPlaylist(req, res) {
    try {
        const { id } = req.params;
        const { musicId } = req.body;
        const userId = req.user.id;

        if (!musicId) {
            return res.status(400).json({
                message: "Music ID is required"
            });
        }

        const playlist = await playlistModel.findById(id);
        if (!playlist) {
            return res.status(404).json({
                message: "Playlist not found"
            });
        }

        if (playlist.owner.toString() !== userId) {
            return res.status(403).json({
                message: "You can only modify your own playlists"
            });
        }

        if (playlist.music.includes(musicId)) {
            return res.status(400).json({
                message: "Music already in playlist"
            });
        }

        const updatedPlaylist = await playlistModel
            .findByIdAndUpdate(
                id,
                { $push: { music: musicId } },
                { new: true }
            )
            .populate("owner", "username avatar")
            .populate({
                path: "music",
                select: "title uri coverUrl artist",
                populate: { path: "artist", select: "username avatar" }
            });

        res.status(200).json({
            message: "Music added to playlist",
            playlist: updatedPlaylist
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
}

async function removeMusicFromPlaylist(req, res) {
    try {
        const { id } = req.params;
        const { musicId } = req.body;
        const userId = req.user.id;

        const playlist = await playlistModel.findById(id);
        if (!playlist) {
            return res.status(404).json({
                message: "Playlist not found"
            });
        }

        if (playlist.owner.toString() !== userId) {
            return res.status(403).json({
                message: "You can only modify your own playlists"
            });
        }

        const updatedPlaylist = await playlistModel
            .findByIdAndUpdate(
                id,
                { $pull: { music: musicId } },
                { new: true }
            )
            .populate("owner", "username avatar")
            .populate({
                path: "music",
                select: "title uri coverUrl artist",
                populate: { path: "artist", select: "username avatar" }
            });

        res.status(200).json({
            message: "Music removed from playlist",
            playlist: updatedPlaylist
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
}

async function deletePlaylist(req, res) {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const playlist = await playlistModel.findById(id);
        if (!playlist) {
            return res.status(404).json({
                message: "Playlist not found"
            });
        }

        if (playlist.owner.toString() !== userId) {
            return res.status(403).json({
                message: "You can only delete your own playlists"
            });
        }

        await playlistModel.findByIdAndDelete(id);

        res.status(200).json({
            message: "Playlist deleted successfully"
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
}

module.exports = {
    createPlaylist,
    updatePlaylistDetails,
    getUserPlaylists,
    getPlaylistById,
    addMusicToPlaylist,
    removeMusicFromPlaylist,
    deletePlaylist,
    updatePlaylistPoster
};
