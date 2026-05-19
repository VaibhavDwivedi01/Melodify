import { useState } from "react";
import api from "../services/api";
import CommentsModal from "./CommentsModal";

export default function MusicCard({ music, onPlay }) {
  const defaultCoverToken = "photo-1511671782779-c97d3d27a1d4";
  const hasCustomCover = music.coverUrl && !music.coverUrl.includes(defaultCoverToken);
  const avatarSrc = music.artist?.avatar || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80";
  
  const isTrending = typeof music.score === "number";
  const scoreLabel = isTrending ? `🔥 ${music.score.toFixed(1)}` : music.genre || "Track";
  const badgeClass = isTrending ? "badge badge-trending" : "badge badge-genre";

  const [showDropdown, setShowDropdown] = useState(false);
  const [playlists, setPlaylists] = useState([]);
  const [loadingPlaylists, setLoadingPlaylists] = useState(false);
  const userId = localStorage.getItem("userId");

  const [isLiked, setIsLiked] = useState(() => {
    if (!userId || !music.likes) return false;
    return music.likes.some(like => {
      const id = typeof like === 'object' ? like._id || like.id : like;
      return id === userId;
    });
  });
  const [likesCount, setLikesCount] = useState(music.likesCount ?? music.likes?.length ?? 0);
  const [showCommentsModal, setShowCommentsModal] = useState(false);

  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!userId) {
       alert("Please log in to like this track.");
       return;
    }
    
    // Optimistic update
    const nextLikedState = !isLiked;
    setIsLiked(nextLikedState);
    setLikesCount(prev => nextLikedState ? prev + 1 : prev - 1);
    
    try {
       await api.post(`/engagement/${music._id}/like`);
    } catch (err) {
       console.error("Failed to toggle like:", err);
       // Revert on error
       setIsLiked(!nextLikedState);
       setLikesCount(prev => !nextLikedState ? prev + 1 : prev - 1);
    }
  };

  const handlePlusClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!userId) {
       alert("Please log in to add to playlist.");
       return;
    }
    
    if (!showDropdown) {
       setLoadingPlaylists(true);
       setShowDropdown(true);
       try {
          const response = await api.get(`/playlists/user/${userId}`);
          setPlaylists(response.data.playlists || []);
       } catch (err) {
          console.error("Failed to load playlists");
       } finally {
          setLoadingPlaylists(false);
       }
    } else {
       setShowDropdown(false);
    }
  };

  const handleAddToPlaylist = async (e, playlistId) => {
    e.preventDefault();
    e.stopPropagation();
    try {
       await api.post(`/playlists/${playlistId}/add-music`, { musicId: music._id });
       alert("Added to playlist!");
       setShowDropdown(false);
    } catch (err) {
       console.error("Failed to add to playlist");
       alert(err.response?.data?.message || "Failed to add to playlist");
    }
  };

  return (
    <article className="card music-card" style={{ overflow: showDropdown ? 'visible' : 'hidden' }}>
      <div className="music-card-cover-shell">
        {hasCustomCover ? (
          <img className="music-card-cover" src={music.coverUrl} alt={music.title} />
        ) : (
          <div className="music-card-fallback" style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
             <img className="music-card-fallback-avatar" src={avatarSrc} alt={music.artist?.username || "Artist"} style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover' }} />
          </div>
        )}
        <div className="music-card-overlay">
            {onPlay && (
              <button className="play-btn-large" onClick={() => onPlay()} aria-label={`Play ${music.title}`}>
                 <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                    <path d="M8 5v14l11-7z"/>
                 </svg>
              </button>
            )}
        </div>
      </div>

      <div className="music-card-info" style={{ position: 'relative' }}>
        <h3 className="music-card-title" title={music.title}>{music.title}</h3>
        <p className="music-card-artist">{music.artist?.username || "Unknown artist"}</p>
        
        <div className="music-card-footer mt-4" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
             <span className={badgeClass}>{scoreLabel}</span>
             
             <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <button 
                  onClick={handleLike} 
                  title={isLiked ? "Unlike" : "Like"}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px',
                    color: isLiked ? '#ef4444' : 'var(--text-secondary)',
                    transition: 'all 0.2s',
                  }}
                  onMouseOver={e => e.currentTarget.style.color = '#ef4444'}
                  onMouseOut={e => e.currentTarget.style.color = isLiked ? '#ef4444' : 'var(--text-secondary)'}
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" fill={isLiked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                  </svg>
                  <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>{likesCount}</span>
                </button>
                
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowCommentsModal(true);
                  }}
                  title="Comments"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px',
                    color: 'var(--text-secondary)',
                    transition: 'all 0.2s',
                  }}
                  onMouseOver={e => e.currentTarget.style.color = 'var(--text-primary)'}
                  onMouseOut={e => e.currentTarget.style.color = 'var(--text-secondary)'}
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                  </svg>
                </button>
             </div>
          </div>
          
          <button 
             onClick={handlePlusClick} 
             title="Add to Playlist"
             style={{ 
                 background: 'var(--bg-glass)', 
                 border: '1px solid var(--border-strong)', 
                 color: 'var(--text-primary)',
                 width: '28px', height: '28px', 
                 borderRadius: '50%', 
                 display: 'flex', alignItems: 'center', justifyContent: 'center',
                 cursor: 'pointer', transition: 'all 0.2s', zIndex: 10,
                 fontSize: '18px', fontWeight: 'bold', lineHeight: 1
             }}
             onMouseOver={e => e.currentTarget.style.borderColor = 'var(--accent-primary)'}
             onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border-strong)'}
          >
             +
          </button>
        </div>
        
        {/* Dropdown Menu */}
        {showDropdown && (
           <div style={{
              position: 'absolute',
              bottom: '100%',
              right: '0',
              marginBottom: '8px',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-strong)',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-lg)',
              padding: '8px',
              width: '200px',
              maxHeight: '200px',
              overflowY: 'auto',
              zIndex: 100
           }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-secondary)', marginBottom: '8px', padding: '4px' }}>Save to Playlist...</div>
              {loadingPlaylists ? (
                 <div style={{ padding: '8px', textAlign: 'center', fontSize: '0.85rem' }}>Loading...</div>
              ) : playlists.length === 0 ? (
                 <div style={{ padding: '8px', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>No playlists found. Create one first!</div>
              ) : (
                 <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {playlists.map(playlist => (
                       <button 
                          key={playlist._id} 
                          onClick={(e) => handleAddToPlaylist(e, playlist._id)}
                          style={{
                             background: 'transparent', border: 'none', color: 'var(--text-primary)', 
                             textAlign: 'left', padding: '8px', borderRadius: 'var(--radius-sm)', 
                             cursor: 'pointer', fontSize: '0.9rem',
                             display: 'flex', alignItems: 'center', gap: '8px'
                          }}
                          onMouseOver={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                          onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                       >
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{playlist.name}</span>
                       </button>
                    ))}
                 </div>
              )}
            </div>
         )}
      </div>
      {showCommentsModal && (
        <CommentsModal 
          musicId={music._id} 
          onClose={() => setShowCommentsModal(false)} 
        />
      )}
    </article>
  );
}
