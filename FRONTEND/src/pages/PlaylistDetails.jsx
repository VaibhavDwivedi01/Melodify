import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import { usePlayer } from "../context/PlayerContext";

export default function PlaylistDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [playlist, setPlaylist] = useState(null);
  const { playTrack } = usePlayer();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [posterFile, setPosterFile] = useState(null);
  const [posterPreview, setPosterPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState(null);

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");

  useEffect(() => {
    fetchPlaylist();
  }, [id]);

  useEffect(() => {
    if (playlist && !posterPreview) {
      setPosterPreview(playlist.posterUrl || playlist.coverUrl);
    }
  }, [playlist, posterPreview]);

  const fetchPlaylist = () => {
    api
      .get(`/playlists/${id}`)
      .then((response) => {
         setPlaylist(response.data.playlist);
         setEditName(response.data.playlist.name || "");
         setEditDescription(response.data.playlist.description || "");
      })
      .catch((err) => setError(err.response?.data?.message || "Unable to load playlist"))
      .finally(() => setLoading(false));
  };

  if (loading) return <div className="alert">Loading playlist...</div>;
  if (error) return <div className="alert">{error}</div>;
  if (!playlist) return <div className="alert">Playlist not found.</div>;

  const currentUserId = localStorage.getItem("userId");
  const isOwner = playlist && (playlist.owner?._id || playlist.owner?.id) === currentUserId;

  const handlePosterChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFormError("Please select a valid image.");
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setFormError("Image must be smaller than 4MB.");
      return;
    }

    setFormError(null);
    setPosterFile(file);
    setPosterPreview(URL.createObjectURL(file));
  };

  const handleUploadPoster = async () => {
    if (!posterFile) {
      setFormError("Choose a poster image first.");
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("posterFile", posterFile);
      const res = await api.put(`/playlists/${id}/poster`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setPlaylist(res.data.playlist);
      setPosterFile(null);
      setFormError(null);
    } catch (err) {
      console.error("Failed to upload poster:", err);
      setFormError(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleUpdateDetails = async () => {
      try {
          await api.put(`/playlists/${id}`, { name: editName, description: editDescription });
          setPlaylist({ ...playlist, name: editName, description: editDescription });
          setIsEditing(false);
      } catch (err) {
          console.error("Failed to update playlist");
          setFormError("Failed to update playlist details");
      }
  };

  const handleDeletePlaylist = async () => {
      if (window.confirm("Are you sure you want to delete this playlist?")) {
          try {
              await api.delete(`/playlists/${id}`);
              navigate("/playlists");
          } catch (err) {
              console.error("Failed to delete playlist");
          }
      }
  };

  const handleRemoveTrack = async (musicId) => {
      try {
          await api.post(`/playlists/${id}/remove-music`, { musicId });
          setPlaylist({ ...playlist, music: playlist.music.filter(m => m._id !== musicId) });
      } catch (err) {
          console.error("Failed to remove track");
      }
  };

  return (
    <section className="animate-fade-in-up">
      <div className="section-title">
        <div>
          <h1>Playlist</h1>
        </div>
      </div>

      <div className="card playlist-details-card" style={{ marginBottom: "24px" }}>
        <div className="playlist-details-hero">
          <img src={playlist.posterUrl || playlist.coverUrl || "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=870&q=80"} alt={playlist.name} />
          <div className="playlist-details-info">
            {isEditing ? (
               <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                  <input value={editName} onChange={e => setEditName(e.target.value)} style={{ fontSize: '1.5rem', fontWeight: 'bold' }} />
                  <textarea value={editDescription} onChange={e => setEditDescription(e.target.value)} rows={3} style={{ width: '100%', maxWidth: '500px' }} />
                  <div style={{ display: 'flex', gap: '8px' }}>
                     <button className="btn btn-primary" onClick={handleUpdateDetails}>Save</button>
                     <button className="btn btn-secondary" onClick={() => setIsEditing(false)}>Cancel</button>
                  </div>
               </div>
            ) : (
               <>
                  <h2>{playlist.name}</h2>
                  <p className="meta">By {playlist.owner?.username}</p>
                  <p>{playlist.music.length} songs</p>
                  <p className="card-copy">{playlist.description || "A curated playlist of your favorite tracks."}</p>
               </>
            )}
          </div>
        </div>
      </div>

      {isOwner && !isEditing && (
         <div style={{ display: 'flex', gap: '16px', marginBottom: '32px' }}>
             <button className="btn btn-secondary" onClick={() => setIsEditing(true)}>Edit Details</button>
             <button className="btn btn-secondary" style={{ color: 'var(--danger)' }} onClick={handleDeletePlaylist}>Delete Playlist</button>
         </div>
      )}

      {isOwner && (
        <div className="card playlist-artwork-card" style={{ marginBottom: "32px" }}>
          <h3>Update playlist artwork</h3>
          <p className="card-copy">Upload a fresh poster so your playlist looks polished in feeds.</p>
          <div className="input-group mt-4">
            <input type="file" accept="image/*" onChange={handlePosterChange} />
            <small className="file-note mt-2 block">Supported: PNG, JPG, GIF. Max 4MB.</small>
          </div>
          {posterPreview && posterFile && (
            <div style={{ marginTop: 12 }}>
              <img src={posterPreview} alt="Preview poster" className="upload-preview" />
            </div>
          )}
          {formError && <div className="alert mt-4">{formError}</div>}
          <div style={{ marginTop: 12 }}>
            <button className="btn btn-primary" onClick={handleUploadPoster} disabled={uploading || !posterFile}>
              {uploading ? "Uploading..." : "Upload Poster"}
            </button>
          </div>
        </div>
      )}

      <div>
        <h2 className="mb-4">Tracks</h2>
        {playlist.music.length === 0 ? (
           <p style={{ color: 'var(--text-secondary)' }}>No tracks in this playlist yet. Browse and add some!</p>
        ) : (
           <div className="grid-auto-fill">
             {playlist.music.map((trackItem, index) => (
               <article key={trackItem._id} className="card music-card">
                 <div className="music-card-cover-shell">
                   <img className="music-card-cover" src={trackItem.coverUrl || "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=870&q=80"} alt={trackItem.title} />
                   <div className="music-card-overlay">
                       <button className="play-btn-large" onClick={() => playTrack(playlist.music, index)}>
                          <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                             <path d="M8 5v14l11-7z"/>
                          </svg>
                       </button>
                   </div>
                 </div>
                 <div className="music-card-info">
                   <h3 className="music-card-title">{trackItem.title}</h3>
                   <p className="music-card-artist">{trackItem.artist?.username}</p>
                   
                   {isOwner && (
                      <div className="mt-4">
                         <button className="btn btn-outline" style={{ width: '100%', fontSize: '0.85rem' }} onClick={() => handleRemoveTrack(trackItem._id)}>
                            Remove from playlist
                         </button>
                      </div>
                   )}
                 </div>
               </article>
             ))}
           </div>
        )}
      </div>

    </section>
  );
}
