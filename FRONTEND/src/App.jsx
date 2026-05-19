import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import api from "./services/api";
import NavBar from "./components/NavBar";
import Home from "./pages/Home";
import Albums from "./pages/Albums";
import AlbumDetails from "./pages/AlbumDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Upload from "./pages/Upload";
import Trending from "./pages/Trending";
import UserProfile from "./pages/UserProfile";
import Playlists from "./pages/Playlists";
import PlaylistDetails from "./pages/PlaylistDetails";
import { PlayerProvider, usePlayer } from "./context/PlayerContext";
import Player from "./components/Player";

function AppContent({ user, error, handleLogout, handleUserUpdate, authGuard }) {
  const { tracks, currentIndex, setCurrentIndex } = usePlayer();

  return (
    <div className="app-shell">
      <NavBar user={user} onLogout={handleLogout} />
      <main className="content">
        {error && <div className="alert">{error}</div>}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/albums" element={<Albums />} />
          <Route path="/album/:id" element={<AlbumDetails user={user} />} />
          <Route path="/trending" element={<Trending />} />
          <Route path="/profile/:id" element={<UserProfile currentUser={user} onUpdateUser={handleUserUpdate} />} />
          <Route path="/playlists" element={authGuard(<Playlists user={user} />)} />
          <Route path="/playlist/:id" element={authGuard(<PlaylistDetails user={user} />)} />
          <Route path="/login" element={<Login onSuccess={handleUserUpdate} />} />
          <Route path="/register" element={<Register onSuccess={handleUserUpdate} />} />
          <Route path="/upload" element={authGuard(<Upload user={user} />)} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Player tracks={tracks} currentIndex={currentIndex} setCurrentIndex={setCurrentIndex} />
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  const handleUserUpdate = (userData) => {
    setUser(userData);
    localStorage.setItem("userId", userData._id || userData.id);
  };

  useEffect(() => {
    api
      .get("/auth/me")
      .then((response) => {
        handleUserUpdate(response.data.user);
      })
      .catch(() => setUser(null));
  }, []);

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      setUser(null);
      localStorage.removeItem("userId");
    } catch (err) {
      setError("Unable to log out");
    }
  };

  const authGuard = (component) => {
    return user ? component : <Navigate to="/login" replace />;
  };

  return (
    <PlayerProvider>
      <BrowserRouter>
        <AppContent 
          user={user} 
          error={error} 
          handleLogout={handleLogout} 
          handleUserUpdate={handleUserUpdate} 
          authGuard={authGuard} 
        />
      </BrowserRouter>
    </PlayerProvider>
  );
}

export default App;

