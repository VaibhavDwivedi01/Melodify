import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import MusicCard from "../components/MusicCard";
import { usePlayer } from "../context/PlayerContext";

export default function Trending() {
  const [musics, setMusics] = useState([]);
  const [loading, setLoading] = useState(true);
  const { playTrack } = usePlayer();

  useEffect(() => {
    fetchTrendingMusic();
  }, []);

  const fetchTrendingMusic = async () => {
    try {
      setLoading(true);
      const response = await api.get("/music/trending");
      setMusics(response.data.musics);
    } catch (err) {
      console.error("Failed to fetch trending music:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="animate-fade-in-up">
      <div className="section-title">
        <div>
          <h1><span className="text-gradient">Trending</span> Now 🔥</h1>
          <p>The hottest tracks on Melodify, updated daily.</p>
        </div>
      </div>

      {loading ? (
        <div className="grid-auto-fill mt-8">
          {[1,2,3,4,5,6].map(i => (
             <div key={i} className="skeleton" style={{ height: '280px', borderRadius: 'var(--radius-xl)' }}></div>
          ))}
        </div>
      ) : musics.length === 0 ? (
        <div className="alert info">No trending music yet. Check back later!</div>
      ) : (
        <div className="grid-auto-fill">
          {musics.map((music, index) => (
            <div key={music._id} style={{ position: "relative" }}>
              <div className="badge-rank">#{index + 1}</div>
              <MusicCard music={music} onPlay={() => playTrack(musics, index)} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

