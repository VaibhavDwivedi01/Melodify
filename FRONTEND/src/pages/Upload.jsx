import { useEffect, useState } from "react";
import api from "../services/api";

export default function Upload({ user }) {
  const [title, setTitle] = useState("");
  const [musicFile, setMusicFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [albums, setAlbums] = useState([]);
  const [selectedAlbumId, setSelectedAlbumId] = useState("");
  const [newAlbumTitle, setNewAlbumTitle] = useState("");
  const [showNewAlbum, setShowNewAlbum] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!user || user.role !== "artist") {
      setError("Only artists can use upload tools.");
      return;
    }
    fetchArtistAlbums();
  }, [user]);

  const fetchArtistAlbums = async () => {
    try {
      const response = await api.get("/music/albums");
      const artistAlbums = response.data.albums.filter(
        (album) => album.artist._id === user._id
      );
      setAlbums(artistAlbums);
    } catch (err) {
      console.error("Failed to fetch albums:", err);
    }
  };

  const handleCreateAlbum = async (e) => {
    e.preventDefault();
    if (!newAlbumTitle) {
      setError("Album title is required");
      return;
    }
    try {
      const response = await api.post("/music/album", {
        title: newAlbumTitle,
        description: "New album"
      });
      setAlbums([...albums, response.data.album]);
      setSelectedAlbumId(response.data.album._id);
      setNewAlbumTitle("");
      setShowNewAlbum(false);
      setStatus("Album created successfully");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create album");
    }
  };

  const handleUpload = async (event) => {
    event.preventDefault();
    if (!musicFile || !title) {
      setError("Please provide a title and audio file.");
      return;
    }

    setUploading(true);
    setStatus("");
    setError("");

    const formData = new FormData();
    formData.append("title", title);
    formData.append("music", musicFile);
    if (coverFile) {
      formData.append("cover", coverFile);
    }
    if (selectedAlbumId) {
      formData.append("albumId", selectedAlbumId);
    }

    try {
      await api.post("/music/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setStatus("Music uploaded successfully.");
      setError(null);
      setTitle("");
      setMusicFile(null);
      setCoverFile(null);
      setCoverPreview(null);
      setSelectedAlbumId("");
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed.");
      setStatus("");
    } finally {
      setUploading(false);
    }
  };

  if (!user || user.role !== "artist") {
    return <div className="alert info mt-8">Only artists can access this page. <a href="/" style={{color:"var(--accent-primary)"}}>Go home</a></div>;
  }

  return (
    <section className="animate-fade-in-up">
      <div className="section-title text-center mt-8">
        <h1>Artist <span className="text-gradient">Studio</span></h1>
        <p>Share your latest tracks with the world.</p>
      </div>

      {status && <div className="alert success" style={{ maxWidth: "600px", margin: "0 auto 24px" }}>{status}</div>}
      {error && <div className="alert" style={{ maxWidth: "600px", margin: "0 auto 24px" }}>{error}</div>}
      
      {/* Album Section */}
      <div className="form-card card" style={{ marginBottom: "24px", maxWidth: "600px" }}>
        <h3 className="mb-4">Select or Create Album</h3>
        <div className="input-group">
          <label>Album</label>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ flex: 1 }}>
              {albums.length > 0 ? (
                <select
                  value={selectedAlbumId}
                  onChange={(e) => {
                    setSelectedAlbumId(e.target.value);
                    setShowNewAlbum(false);
                  }}
                >
                  <option value="">Single Track (No Album)</option>
                  {albums.map((album) => (
                    <option key={album._id} value={album._id}>
                      {album.title}
                    </option>
                  ))}
                </select>
              ) : (
                <p style={{ color: "var(--text-muted)", margin: 0, padding: "12px 0" }}>No albums yet. Create one below.</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowNewAlbum(!showNewAlbum)}
              className="btn btn-secondary"
            >
              {showNewAlbum ? "Cancel" : "+ New Album"}
            </button>
          </div>
        </div>

        {showNewAlbum && (
          <form onSubmit={handleCreateAlbum} style={{ marginTop: "24px", padding: "20px", background: "var(--bg-base)", borderRadius: "var(--radius-md)", border: "1px dashed var(--border-strong)" }}>
            <div className="input-group">
              <label>Album Title</label>
              <input
                value={newAlbumTitle}
                onChange={(e) => setNewAlbumTitle(e.target.value)}
                placeholder="E.g., Summer Vibes EP"
                required
              />
            </div>
            <button type="submit" className="btn btn-primary">Create Album</button>
          </form>
        )}
      </div>

      {/* Upload Section */}
      <div className="form-card card" style={{ maxWidth: "600px" }}>
        <h3 className="mb-4">Upload Track</h3>
        <form onSubmit={handleUpload}>
          <div className="input-group">
            <label>Song title *</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your track a name"
              required
            />
          </div>
          
          <div className="input-group">
            <label>Audio file (MP3, WAV) *</label>
            <div style={{ padding: "24px", border: "2px dashed var(--border-strong)", borderRadius: "var(--radius-md)", textAlign: "center", background: "var(--bg-base)", transition: "all 0.2s" }}
                 onMouseOver={e => e.currentTarget.style.borderColor = "var(--accent-primary)"}
                 onMouseOut={e => e.currentTarget.style.borderColor = "var(--border-strong)"}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" style={{ marginBottom: "12px" }}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
              <input
                type="file"
                accept="audio/*"
                onChange={(e) => setMusicFile(e.target.files?.[0])}
                required
                style={{ width: "100%", padding: "10px", background: "transparent", border: "none" }}
              />
            </div>
          </div>
          
          <div className="input-group">
            <label>Cover Art (Optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                setCoverFile(file || null);
                setCoverPreview(file ? URL.createObjectURL(file) : null);
              }}
            />
            {coverPreview && (
              <div className="mt-4" style={{ textAlign: "center" }}>
                <img src={coverPreview} alt="Cover preview" style={{ width: "200px", height: "200px", objectFit: "cover", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-md)" }} />
              </div>
            )}
          </div>
          
          <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "16px" }} disabled={uploading}>
            {uploading ? (
               <><svg className="spinner" viewBox="0 0 50 50" style={{ width: "20px", height: "20px", animation: "spin 1s linear infinite" }}><circle cx="25" cy="25" r="20" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeDasharray="31.4 31.4" /></svg> Uploading...</>
            ) : "Publish Track"}
          </button>
        </form>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}} />
    </section>
  );
}
