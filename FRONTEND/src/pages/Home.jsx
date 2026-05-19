import { useEffect, useState } from "react";
import api from "../services/api";
import MusicCard from "../components/MusicCard";
import { usePlayer } from "../context/PlayerContext";

export default function Home() {
  const [musics, setMusics] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { playTrack } = usePlayer();

  useEffect(() => {
    api
      .get("/music")
      .then((response) => setMusics(response.data.musics || []))
      .catch((err) => setError(err.response?.data?.message || "Unable to fetch music"))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = async (event) => {
    event.preventDefault();
    if (!search.trim()) return;
    setError(null);
    setLoading(true);

    try {
      const response = await api.get(`/music/search?q=${encodeURIComponent(search)}`);
      setMusics(response.data.musics || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to search");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="hero-section animate-fade-in-up">
        <h1>Discover Your <span className="text-gradient">Sound</span></h1>
        <p className="hero-subtitle">Search millions of tracks, support independent artists, and curate your perfect playlists.</p>
        
        <form className="search-pill" onSubmit={handleSearch}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input
            type="search"
            value={search}
            placeholder="Search for songs, artists, or albums..."
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" style={{ borderRadius: 'var(--radius-full)' }}>Search</button>
        </form>
      </section>

      <section>
        {loading && (
           <div className="grid-auto-fill mt-8">
             {[1,2,3,4].map(i => (
               <div key={i} className="skeleton" style={{ height: '280px', borderRadius: 'var(--radius-xl)' }}></div>
             ))}
           </div>
        )}
        
        {error && <div className="alert mt-4">
           <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
           {error}
        </div>}
        
        {!loading && musics.length === 0 && <div className="alert info mt-4">No tracks found. Try a different search.</div>}

        {!loading && musics.length > 0 && (
          <div className="grid-auto-fill mt-8">
            {musics.map((music, index) => (
              <MusicCard key={music._id} music={music} onPlay={() => playTrack(musics, index)} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
