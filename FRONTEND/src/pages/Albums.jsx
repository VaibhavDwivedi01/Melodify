import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function Albums() {
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get("/music/albums")
      .then((response) => setAlbums(response.data.albums || []))
      .catch((err) => setError(err.response?.data?.message || "Unable to fetch albums"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="animate-fade-in-up">
      <div className="section-title text-center mt-8 mb-8">
        <h1>Explore <span className="text-gradient">Albums</span></h1>
        <p>Curated collections from your favorite artists.</p>
        <div className="mt-4">
          <Link className="btn btn-outline" to="/">← Back to Discover</Link>
        </div>
      </div>

      {loading && (
         <div className="grid-auto-fill mt-8">
           {[1,2,3,4,5,6].map(i => (
             <div key={i} className="skeleton" style={{ height: '320px', borderRadius: 'var(--radius-xl)' }}></div>
           ))}
         </div>
      )}
      {error && <div className="alert">{error}</div>}

      {!loading && albums.length === 0 && !error && (
        <div className="alert info">No albums found. Check back later!</div>
      )}

      <div className="grid-auto-fill">
        {albums.map((album) => {
          const defaultCoverToken = "photo-1511671782779-c97d3d27a1d4";
          const hasCustomCover = album.coverUrl && !album.coverUrl.includes(defaultCoverToken);
          const avatarSrc = album.artist?.avatar || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80";

          return (
            <article className="card music-card" key={album._id}>
              <Link to={`/album/${album._id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', height: '100%', gap: '16px' }}>
                <div className="music-card-cover-shell">
                  {hasCustomCover ? (
                    <img className="music-card-cover" src={album.coverUrl} alt={album.title} />
                  ) : (
                    <div className="music-card-fallback" style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                       <img className="music-card-fallback-avatar" src={avatarSrc} alt={album.artist?.username || "Artist"} style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover' }} />
                    </div>
                  )}
                  <div className="music-card-overlay">
                    <div className="play-btn-large">
                       <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    </div>
                  </div>
                </div>
                <div className="music-card-info" style={{ flex: 1 }}>
                  <h3 className="music-card-title">{album.title}</h3>
                  <p className="music-card-artist">{album.artist?.username || "Unknown artist"}</p>
                  
                  <div className="music-card-footer mt-4">
                    <span className="badge badge-genre">💿 {album.music?.length || 0} Tracks</span>
                  </div>
                </div>
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
