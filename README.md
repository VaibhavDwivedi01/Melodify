# Melodify 🎵

Welcome to **Melodify**—a premium, responsive full-stack music streaming and community-sharing application. Designed for artists to share their craft and music lovers to discover fresh melodies, Melodify combines a high-fidelity glassmorphic user interface with a custom-engineered persistent audio engine and real-time social engagement features.

👉 **Live Repository**: [https://github.com/VaibhavDwivedi01/Melodify](https://github.com/VaibhavDwivedi01/Melodify)

---

## 🌟 Core Features

### 1. 🔄 Continuous Persistent Playback
Unlike standard websites where music stops as soon as you click a link, Melodify implements a lifted **Global Audio Context System**. The audio engine lives at the top of the root layout shell. This means your music plays uninterrupted as you navigate between home feeds, albums, artist profiles, and playlists. 

### 2. 🎛️ Intelligent Queue Controller
Equipped with a custom queue state machine that mimics premium native media applications:
- **🔀 Activated Shuffle**: Automatically picks randomized, non-repeating indexes from your active queue.
- **🔁 Triple-Cycle Repeat**: Mapped through `none` (ends on queue completion), `all` (loops back to track 0), and `one` (loops a single track indefinitely with an elegant absolute-positioned badge).
- **🛠️ Dynamic Boundary Rules**: Prevents forward/backward action locks at track boundaries if repeat or shuffle settings support boundary skipping.

### 3. 💬 Latency-Resilient Social Interactions
Built with an **Optimistic UI Engine** to make engagement feel instantaneous:
- **❤️ Instant Likes**: Like counters and state indicators toggle immediately on click, matching real-time micro-interactions and falling back gracefully only if the backend API fails.
- **💬 Interactive Comments Sections**: Leave comments on any track instantly. Includes sleek shimmering loading states, empty placeholders, and secure **Author Deletion Authorities** (delete buttons are only visible to the user who wrote the comment).

### 4. 🎨 Glassmorphic Aesthetic Design
Ditched generic templates in favor of custom, hand-crafted vanilla CSS tokens. Built with HSL dynamic colors, sleek gradients, heavy background blurs, shimmering pulse skeleton loading cards, auto-fitting grid alignments, and pixel-perfect SVG icons. 

---

## 🛠️ The Tech Stack
- **Frontend**: React 18, Vite, React Router, Context API, CSS Variables (Tailwind-Free)
- **Backend**: Node.js, Express, REST APIs
- **Database**: MongoDB (Mongoose Object Modeling)
- **Image/Audio Uploads**: Multer (Local storage pipelines)

---

## 🚀 Quick Local Setup Guide

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) (v16 or higher) and [MongoDB](https://www.mongodb.com/) installed and running locally.

### 2. Clone the Repository
```bash
git clone https://github.com/VaibhavDwivedi01/Melodify.git
cd Melodify
```

### 3. Configure Environment Variables
Create a file named `.env` in the `BACKEND` directory:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/melodify
JWT_SECRET=your_jwt_secret_token_here
```

### 4. Install Dependencies & Build
From the root directory of the project, run:
```bash
# Install root, backend, and frontend dependencies
npm install
cd FRONTEND && npm install
cd ../BACKEND && npm install
cd ..

# Build the frontend assets
npm run build:frontend
```

### 5. Launch the Servers
Start the full stack application locally:
```bash
# From the root directory, start the Express backend
npm run dev
```
Open your browser and navigate to `http://localhost:5000` (or the port specified in your server configuration).

---

## 🔒 Security & Optimization
- **Shielded Secrets**: API secrets, database passwords, and local environment tokens are excluded from source control via Git.
- **Unified Bundle**: Compile tasks output statically served files under Express, allowing single-instance host deployment on platforms like Render or Railway.
- **Clean Relational DB Controllers**: Cascading deletors clear references from user playlists and engagement lists on resource deletions.
