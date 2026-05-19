const mongoose = require("mongoose");

const musicSchema = new mongoose.Schema({
    uri: {
        type: String,
        required: true,
    },

    title: {
        type: String,
        required: true,
        trim: true,
    },

    description: {
        type: String,
        default: "",
        maxlength: 1000
    },

    genre: {
        type: String,
        enum: ["pop", "rock", "hip-hop", "jazz", "electronic", "classical", "indie", "r&b", "country", "other"],
        default: "other"
    },

    coverUrl: {
        type: String,
        default: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=870&q=80"
    },

    artist: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },

    album: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "album"
    },

    plays: {
        type: Number,
        default: 0
    },

    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],

    duration: {
        type: Number, // in seconds
        default: 0
    },

    isPublic: {
        type: Boolean,
        default: true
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

// Add index for faster searches
musicSchema.index({ title: "text", genre: 1, createdAt: -1 });

const musicModel = mongoose.model("music", musicSchema);

module.exports = musicModel;