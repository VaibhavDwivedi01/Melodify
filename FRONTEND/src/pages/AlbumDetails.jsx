import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { usePlayer } from "../context/PlayerContext";
import MusicCard from "../components/MusicCard";

export default function AlbumDetails({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [album, setAlbum] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { playTrack } = usePlayer();
  
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");

  useEffect(() => {
    api
      .get(`/music/album/${id}`)
      .then((response) => {
          setAlbum(response.data.album);
          setEditTitle(response.data.album.title || "");
          setEditDescription(response.data.album.description || "");
      })
      .catch((err) => setError(err.response?.data?.message || "Unable to load album"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <section className="animate-fade-in-up">
        <div className="skeleton mt-8" style={{ height: '300px', borderRadius: 'var(--radius-xl)' }}></div>
        <div className="grid-auto-fill mt-8">
           {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: '280px', borderRadius: 'var(--radius-xl)' }}></div>)}
        </div>
      </section>
    );
  }
  
  if (error) return <div className="alert mt-8">{error}</div>;
  if (!album) return <div className="alert info mt-8">Album not found.</div>;

  const defaultCoverToken = "photo-1511671782779-c97d3d27a1d4";
  const hasCustomCover = album.coverUrl && !album.coverUrl.includes(defaultCoverToken);
  const avatarSrc = album.artist?.avatar || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80";
  const displayCover = hasCustomCover ? album.coverUrl : avatarSrc;

  const isOwner = user && (album.artist?._id || album.artist?.id) === user._id;

  const handleUpdate = async () => {
     try {
       await api.put(`/music/album/${id}`, { title: editTitle, description: editDescription });
       setAlbum({ ...album, title: editTitle, description: editDescription });
       setIsEditing(false);
     } catch (err) {
       console.error("Failed to update album");
       alert("Failed to update album");
     }
  };

  const handleDelete = async () => {
     if (window.confirm("Are you sure you want to delete this album? The tracks will remain as singles.")) {
       try {
         await api.delete(`/music/album/${id}`);
         navigate("/albums");
       } catch (err) {
         console.error("Failed to delete album");
         alert("Failed to delete album");
       }
     }
  };

  return (
    <section className="animate-fade-in-up pb-24">
      {/* Hero Banner */}
      <div style={{
        position: 'relative',
        borderRadius: 'var(--radius-xl)',
        overflow: 'hidden',
        marginTop: '32px',
        marginBottom: '40px',
        boxShadow: 'var(--shadow-lg)'
      }}>
        {/* Background Blur */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `url(${displayCover})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(40px) brightness(0.4)',
          transform: 'scale(1.2)',
          zIndex: 0
        }}></div>
        
        {/* Content */}
        <div style={{
          position: 'relative',
          zIndex: 1,
          padding: '40px',
          display: 'flex',
          gap: '32px',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          background: 'linear-gradient(to top, rgba(15,23,42,0.9) 0%, rgba(15,23,42,0.4) 100%)'
        }}>
          <img 
            src={displayCover} 
            alt={album.title} 
            style={{
              width: '240px',
              height: '240px',
              objectFit: 'cover',
              borderRadius: 'var(--radius-lg)',
              boxShadow: '0 24px 40px rgba(0,0,0,0.5)',
              border: '1px solid rgba(255,255,255,0.1)'
            }} 
          />
          <div style={{ flex: 1, minWidth: '300px' }}>
            <p style={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: '700', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Album</p>
            
            {isEditing ? (
               <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                  <input value={editTitle} onChange={e => setEditTitle(e.target.value)} style={{ fontSize: '2rem', fontWeight: 'bold' }} />
                  <textarea value={editDescription} onChange={e => setEditDescription(e.target.value)} rows={3} style={{ width: '100%', maxWidth: '600px' }} />
                  <div style={{ display: 'flex', gap: '8px' }}>
                     <button className="btn btn-primary" onClick={handleUpdate}>Save</button>
                     <button className="btn btn-secondary" onClick={() => setIsEditing(false)}>Cancel</button>
                  </div>
               </div>
            ) : (
               <>
                  <h1 style={{ fontSize: 'clamp(3rem, 5vw, 5rem)', margin: '0 0 16px 0', lineHeight: 1.1, textShadow: '0 4px 12px rgba(0,0,0,0.5)' }}>{album.title}</h1>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                     <img src={album.artist?.avatar || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80"} alt="Artist" style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
                     <Link to={`/profile/${album.artist?._id}`} style={{ fontWeight: '700', color: 'white', textDecoration: 'none' }}>{album.artist?.username || "Unknown"}</Link>
                     <span style={{ color: 'var(--text-secondary)' }}>•</span>
                     <span style={{ color: 'var(--text-secondary)' }}>{album.music?.length || 0} tracks</span>
                  </div>
                  
                  <p style={{ marginTop: '20px', color: 'var(--text-secondary)', maxWidth: '600px', lineHeight: 1.6 }}>
                     {album.description || "No description available."}
                  </p>
               </>
            )}
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap' }}>
         <button className="play-btn-large" onClick={() => { if(album.music?.length > 0) playTrack(album.music.map(t => ({ ...t, artist: t.artist || album.artist, coverUrl: t.coverUrl || album.coverUrl })), 0); }} style={{ transform: 'none', width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
               <path d="M8 5v14l11-7z"/>
            </svg>
         </button>
         
         {isOwner && !isEditing && (
            <>
               <button className="btn btn-secondary" onClick={() => setIsEditing(true)}>Edit</button>
               <button className="btn btn-secondary" style={{ color: 'var(--danger)' }} onClick={handleDelete}>Delete</button>
            </>
         )}
         
         <Link to="/albums" className="btn btn-outline" style={{ marginLeft: 'auto' }}>Back to Albums</Link>
      </div>

      <div style={{ marginTop: "24px" }}>
        <h2 style={{ marginBottom: "24px" }}>Tracks</h2>
        
        {album.music?.length === 0 ? (
           <p style={{ color: 'var(--text-secondary)' }}>No tracks have been added to this album yet.</p>
        ) : (
          <div className="grid-auto-fill">
            {album.music?.map((trackItem, index) => {
              // Ensure track has artist info if missing, inherited from album
              const enrichedTrack = {
                 ...trackItem,
                 artist: trackItem.artist || album.artist,
                 coverUrl: trackItem.coverUrl || album.coverUrl
              };
              
              const enrichedQueue = album.music.map(t => ({
                 ...t,
                 artist: t.artist || album.artist,
                 coverUrl: t.coverUrl || album.coverUrl
              }));
              
              return (
                <MusicCard key={trackItem._id} music={enrichedTrack} onPlay={() => playTrack(enrichedQueue, index)} />
              )
            })}
          </div>
        )}
      </div>

    </section>
  );
}
