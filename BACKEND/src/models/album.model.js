const mongoose = require("mongoose");

const albumSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        default: "A curated collection of songs.",
        maxlength: 1000
    },
    coverUrl: {
        type: String,
        default: "https://images.unsplash.com/photo-1487215078519-e21cc028cb29?auto=format&fit=crop&w=870&q=80"
    },
    genre: {
        type: String,
        enum: ["pop", "rock", "hip-hop", "jazz", "electronic", "classical", "indie", "r&b", "country", "other"],
        default: "other"
    },
    releasedAt: {
        type: Date,
        default: Date.now
    },
    music: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "music"
    }],
    artist: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    plays: {
        type: Number,
        default: 0
    },
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],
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

albumSchema.index({ title: "text", genre: 1, createdAt: -1 });

const albumModel = mongoose.model("album", albumSchema);

module.exports = albumModel;