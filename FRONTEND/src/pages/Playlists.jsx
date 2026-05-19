import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function Playlists({ user }) {
  const [playlists, setPlaylists] = useState([]);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [newPosterFile, setNewPosterFile] = useState(null);
  const [newPosterPreview, setNewPosterPreview] = useState(null);
  const [formError, setFormError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchPlaylists();
    }
  }, [user]);

  const fetchPlaylists = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/playlists/user/${user._id}`);
      setPlaylists(response.data.playlists);
    } catch (err) {
      console.error("Failed to fetch playlists:", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePosterSelection = (file) => {
    if (!file) {
      setNewPosterFile(null);
      setNewPosterPreview(null);
      setFormError("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      setFormError("Please select a valid image file.");
      setNewPosterFile(null);
      setNewPosterPreview(null);
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setFormError("Poster must be smaller than 4MB.");
      setNewPosterFile(null);
      setNewPosterPreview(null);
      return;
    }

    setFormError("");
    setNewPosterFile(file);
    setNewPosterPreview(URL.createObjectURL(file));
  };

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) {
      setFormError("A playlist name is required.");
      return;
    }

    if (formError) return;

    try {
      const formData = new FormData();
      formData.append("name", newPlaylistName);
      formData.append("description", "New playlist");
      if (newPosterFile) {
        formData.append("posterFile", newPosterFile);
      }

      await api.post("/playlists", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setNewPlaylistName("");
      setNewPosterFile(null);
      setNewPosterPreview(null);
      setFormError("");
      setShowForm(false);
      fetchPlaylists();
    } catch (err) {
      console.error("Failed to create playlist:", err);
      setFormError("Could not create playlist. Please try again.");
    }
  };

  const handleDeletePlaylist = async (playlistId) => {
    if (window.confirm("Delete this playlist?")) {
      try {
        await api.delete(`/playlists/${playlistId}`);
        fetchPlaylists();
      } catch (err) {
        console.error("Failed to delete playlist:", err);
      }
    }
  };

  if (!user) {
    return <div className="alert">Please log in to view playlists</div>;
  }

  return (
    <section>
      <div className="section-title">
        <div>
          <h1>My Playlists</h1>
          <p>Organize your favorite music</p>
        </div>
      </div>

      <button onClick={() => setShowForm(!showForm)} className="secondary" style={{ marginBottom: "24px" }}>
        {showForm ? "Cancel" : "+ New Playlist"}
      </button>

      {showForm && (
        <div className="form-card card" style={{ marginBottom: "24px" }}>
          <form className="grid" onSubmit={handleCreatePlaylist}>
            <div className="input-group">
              <label>Playlist Name</label>
              <input
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                placeholder="My favorite tracks"
                required
              />
            </div>
            <div className="input-group">
              <label>Poster (optional)</label>
              <input type="file" accept="image/*" onChange={(e) => handlePosterSelection(e.target.files?.[0] || null)} />
              {newPosterPreview && (
                <img src={newPosterPreview} alt="Poster preview" className="upload-preview" />
              )}
              <small className="file-note">Supported: PNG, JPG, GIF. Max 4MB.</small>
            </div>
            {formError && <div className="alert" style={{ marginTop: 0 }}>{formError}</div>}
            <button type="submit">Create Playlist</button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="alert">Loading playlists...</div>
      ) : playlists.length === 0 ? (
        <div className="alert">No playlists yet. Create one to get started!</div>
      ) : (
        <div className="grid grid-3 playlist-grid">
            {playlists.map((playlist) => (
            <div key={playlist._id} className="card playlist-card">
              <Link to={`/playlist/${playlist._id}`} className="playlist-link">
                <div className="playlist-card-cover">
                  <img src={playlist.posterUrl || playlist.coverUrl || "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=870&q=80"} alt={playlist.name} />
                  <div className="playlist-card-chip">{playlist.music.length} songs</div>
                </div>
                <div className="card-body">
                  <h3>{playlist.name}</h3>
                  <p className="meta">{playlist.description || "Custom playlist"}</p>
                </div>
              </Link>
              <div className="card-footer playlist-footer">
                <div className="artist-row">
                  <img className="artist-avatar" src={playlist.owner?.avatar || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80"} alt={playlist.owner?.username || "Owner"} />
                  <span>{playlist.owner?.username || "Creator"}</span>
                </div>
                <button
                  className="secondary delete-button"
                  onClick={() => handleDeletePlaylist(playlist._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
