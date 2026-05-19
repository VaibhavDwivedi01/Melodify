const mongoose = require("mongoose");

const playlistSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },
    description: {
        type: String,
        default: "",
        maxlength: 500
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    music: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "music"
    }],
    isPublic: {
        type: Boolean,
        default: false
    },
    followers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],
    coverUrl: {
        type: String,
        default: "https://images.unsplash.com/photo-1487215078519-e21cc028cb29?auto=format&fit=crop&w=870&q=80"
    },
    posterUrl: {
        type: String,
        default: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=870&q=80"
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

const playlistModel = mongoose.model("Playlist", playlistSchema);

module.exports = playlistModel;
