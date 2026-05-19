const musicModel = require("../models/music.model.js");
const albumModel = require("../models/album.model.js");
const { uploadFile } = require("../services/storage.services.js");

async function createMusic(req, res) {
    try {

        const { title, albumId, genre, description, coverUrl } = req.body;
        const musicFile = req.files?.music?.[0];
        const coverFile = req.files?.cover?.[0];

        if (!title) {
            return res.status(400).json({
                message: "Title is required"
            });
        }

        if (!musicFile) {
            return res.status(400).json({
                message: "Music file is required"
            });
        }

        const result = await uploadFile(
            musicFile.buffer.toString("base64")
        );

        let coverUrlValue = coverUrl || "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=870&q=80";
        if (coverFile) {
            const coverResult = await uploadFile(coverFile.buffer.toString("base64"));
            coverUrlValue = coverResult.url;
        }

        const music = await musicModel.create({
            title,
            uri: result.url,
            coverUrl: coverUrlValue,
            artist: req.user.id,
            genre: genre || "other",
            description: description || ""
        });

        // If albumId is provided, add music to album
        if (albumId) {
            await albumModel.findByIdAndUpdate(
                albumId,
                { $push: { music: music._id } },
                { new: true }
            );
        }

        return res.status(201).json({
            message: "Music created successfully",
            music
        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: error.message
        });
    }
}

async function createAlbum(req, res) {

    try {

        const { title, music, description, coverUrl, releasedAt } = req.body;

        if (!title) {
            return res.status(400).json({
                message: "Title is required"
            });
        }

        const album = await albumModel.create({
            title,
            artist: req.user.id,
            music,
            description,
            coverUrl,
            releasedAt
        });

        return res.status(201).json({
            message: "Album created successfully",
            album
        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            message: error.message
        });
    }
}

async function updateAlbum(req, res) {
    try {
        const { id } = req.params;
        const { title, description } = req.body;
        
        const album = await albumModel.findById(id);
        if (!album) {
            return res.status(404).json({ message: "Album not found" });
        }

        if (album.artist.toString() !== req.user.id) {
            return res.status(403).json({ message: "You can only update your own albums" });
        }

        // Only update provided fields
        if (title) album.title = title;
        if (description !== undefined) album.description = description;

        await album.save();

        return res.status(200).json({
            message: "Album updated successfully",
            album
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: error.message
        });
    }
}

async function deleteAlbum(req, res) {
    try {
        const { id } = req.params;
        
        const album = await albumModel.findById(id);
        if (!album) {
            return res.status(404).json({ message: "Album not found" });
        }

        if (album.artist.toString() !== req.user.id) {
            return res.status(403).json({ message: "You can only delete your own albums" });
        }

        // We leave the tracks as singles, so we just delete the album
        await albumModel.findByIdAndDelete(id);

        return res.status(200).json({
            message: "Album deleted successfully"
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: error.message
        });
    }
}

async function getAllMusics(req, res) {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 12;
        const skip = (page - 1) * limit;
        const genre = req.query.genre;
        const query = req.query.query || "";

        const filter = {};
        if (query) {
            filter.title = { $regex: query, $options: "i" };
        }
        if (genre) {
            filter.genre = genre;
        }

        const musics = await musicModel
            .find(filter)
            .populate("artist", "username email avatar")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await musicModel.countDocuments(filter);

        res.status(200).json({
            message: "Musics fetched successfully",
            musics,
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

async function searchMusic(req, res) {
    const { q } = req.query;
    const search = q ? q.trim() : "";

    if (!search) {
        return res.status(400).json({
            message: "Search query is required"
        });
    }

    const musics = await musicModel
        .find({
            $or: [
                { title: { $regex: search, $options: "i" } },
            ]
        })
        .limit(50)
        .populate("artist", "username email");

    const albums = await albumModel
        .find({
            $or: [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } }
            ]
        })
        .limit(20)
        .populate("artist", "username email");

    return res.status(200).json({
        message: "Search results",
        musics,
        albums
    });
}

async function getMusicById(req, res) {
    const { id } = req.params;
    const music = await musicModel
        .findById(id)
        .populate("artist", "username email");

    if (!music) {
        return res.status(404).json({
            message: "Music not found"
        });
    }

    return res.status(200).json({
        message: "Music fetched successfully",
        music
    });
}

async function getMusicByArtist(req, res) {
    const { id } = req.params;
    const musics = await musicModel
        .find({ artist: id })
        .populate("artist", "username email");

    return res.status(200).json({
        message: "Artist's music fetched successfully",
        musics
    });
}

async function getAllAlbums(req, res) {

    const albums = await albumModel
        .find()
        .populate("artist", "username email avatar");

    res.status(200).json({
        message: "Albums fetched successfully",
        albums: albums
    });
}

async function getAlbumById(req, res) {
    const { id } = req.params;
    const album = await albumModel
        .findById(id)
        .populate("artist", "username email avatar")
        .populate({
            path: "music",
            select: "title uri coverUrl artist",
            populate: { path: "artist", select: "username avatar" }
        });

    if (!album) {
        return res.status(404).json({
            message: "Album not found"
        });
    }

    return res.status(200).json({
        message: "Album fetched successfully",
        album
    });
}

async function addMusicToAlbum(req, res) {
    try {
        const { id } = req.params;
        const { musicId } = req.body;

        if (!musicId) {
            return res.status(400).json({
                message: "Music ID is required"
            });
        }

        // Verify album exists and belongs to the artist
        const album = await albumModel.findById(id);
        if (!album) {
            return res.status(404).json({
                message: "Album not found"
            });
        }

        if (album.artist.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You can only add music to your own albums"
            });
        }

        // Verify music exists
        const music = await musicModel.findById(musicId);
        if (!music) {
            return res.status(404).json({
                message: "Music not found"
            });
        }

        // Check if music is already in album
        if (album.music.includes(musicId)) {
            return res.status(400).json({
                message: "Music already in album"
            });
        }

        // Add music to album
        const updatedAlbum = await albumModel
            .findByIdAndUpdate(
                id,
                { $push: { music: musicId } },
                { new: true }
            )
            .populate("artist", "username email")
            .populate({ path: "music", select: "title uri coverUrl artist", populate: { path: "artist", select: "username" } });

        return res.status(200).json({
            message: "Music added to album successfully",
            album: updatedAlbum
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: error.message
        });
    }
}

async function removeMusicFromAlbum(req, res) {
    try {
        const { id } = req.params;
        const { musicId } = req.body;

        if (!musicId) {
            return res.status(400).json({
                message: "Music ID is required"
            });
        }

        // Verify album exists and belongs to the artist
        const album = await albumModel.findById(id);
        if (!album) {
            return res.status(404).json({
                message: "Album not found"
            });
        }

        if (album.artist.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You can only modify your own albums"
            });
        }

        // Remove music from album
        const updatedAlbum = await albumModel
            .findByIdAndUpdate(
                id,
                { $pull: { music: musicId } },
                { new: true }
            )
            .populate("artist", "username email")
            .populate({ path: "music", select: "title uri coverUrl artist", populate: { path: "artist", select: "username" } });

        return res.status(200).json({
            message: "Music removed from album successfully",
            album: updatedAlbum
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: error.message
        });
    }
}

async function getTrendingMusic(req, res) {
    try {
        const limit = parseInt(req.query.limit) || 20;
        // Weighted trending score combining total plays, likes count and recency
        // score = plays * 0.5 + likesCount * 1.2 + recencyFactor * 100
        const pipeline = [
            { $match: { isPublic: true } },
            { $addFields: { likesCount: { $size: { $ifNull: ["$likes", []] } } } },
            { $addFields: {
                daysOld: {
                    $divide: [ { $subtract: ["$$NOW", "$createdAt"] }, 1000 * 60 * 60 * 24 ]
                }
            } },
            { $addFields: {
                recencyScore: { $divide: [1, { $add: ["$daysOld", 1 ] }] }
            } },
            { $addFields: {
                score: {
                    $add: [
                        { $multiply: ["$plays", 0.5] },
                        { $multiply: ["$likesCount", 1.2] },
                        { $multiply: ["$recencyScore", 100] }
                    ]
                }
            } },
            { $sort: { score: -1 } },
            { $limit: limit },
            // lookup artist details
            { $lookup: { from: "users", localField: "artist", foreignField: "_id", as: "artist" } },
            { $unwind: { path: "$artist", preserveNullAndEmptyArrays: true } },
            { $project: { uri:1, title:1, coverUrl:1, genre:1, plays:1, likesCount:1, score:1, createdAt:1, artist: { username: "$artist.username", avatar: "$artist.avatar", _id: "$artist._id" } } }
        ];

        const musics = await musicModel.aggregate(pipeline);

        res.status(200).json({
            message: "Trending music fetched successfully",
            musics
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
}

async function incrementPlayCount(req, res) {
    try {
        const { id } = req.params;

        const music = await musicModel.findByIdAndUpdate(
            id,
            { $inc: { plays: 1 } },
            { new: true }
        ).populate("artist", "username email avatar");

        if (!music) {
            return res.status(404).json({
                message: "Music not found"
            });
        }

        res.status(200).json({
            message: "Play count incremented",
            music
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
}

async function getGenres(req, res) {
    try {
        const genres = [
            "pop", "rock", "hip-hop", "jazz", "electronic", 
            "classical", "indie", "r&b", "country", "other"
        ];

        res.status(200).json({
            message: "Genres fetched successfully",
            genres
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
}

module.exports = {
    createMusic,
    createAlbum,
    updateAlbum,
    deleteAlbum,
    getAllMusics,
    searchMusic,
    getMusicById,
    getAllAlbums,
    getAlbumById,
    getMusicByArtist,
    addMusicToAlbum,
    removeMusicFromAlbum,
    getTrendingMusic,
    incrementPlayCount,
    getGenres
};