import { useEffect, useRef, useState } from "react";

export default function Player({ tracks = [], currentIndex = -1, setCurrentIndex, track }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState("none"); // "none" | "all" | "one"
  const audioRef = useRef(null);

  const hasQueue = Array.isArray(tracks) && tracks.length > 0 && currentIndex >= 0;
  const currentTrack = hasQueue ? tracks[currentIndex] : track;

  useEffect(() => {
    if (!audioRef.current || !currentTrack) return;

    audioRef.current.pause();
    audioRef.current.load();
    audioRef.current.volume = volume;

    const playPromise = audioRef.current.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      setIsPlaying(true);
    }
  }, [currentTrack]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
        setCurrentTime(audio.currentTime);
        setDuration(audio.duration);
      }
    };

    const handleKeydown = (event) => {
      if (event.target instanceof HTMLElement && ["INPUT", "TEXTAREA", "SELECT"].includes(event.target.tagName)) {
        return;
      }
      if (event.code === "Space") {
        event.preventDefault();
        handlePlayPause();
      }
      if (event.code === "ArrowRight") {
        handleNext();
      }
      if (event.code === "ArrowLeft") {
        handlePrevious();
      }
    };

    audio.addEventListener("timeupdate", updateProgress);
    audio.addEventListener("loadedmetadata", updateProgress);
    window.addEventListener("keydown", handleKeydown);

    return () => {
      audio.removeEventListener("timeupdate", updateProgress);
      audio.removeEventListener("loadedmetadata", updateProgress);
      window.removeEventListener("keydown", handleKeydown);
    };
  }, [currentTrack]);

  if (!currentTrack) return null;

  const handlePlayPause = () => {
    if (!audioRef.current) return;
    if (audioRef.current.paused) {
      audioRef.current.play();
      setIsPlaying(true);
    } else {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleShuffleToggle = () => {
    setIsShuffle((prev) => !prev);
  };

  const handleRepeatToggle = () => {
    setRepeatMode((prev) => {
      if (prev === "none") return "all";
      if (prev === "all") return "one";
      return "none";
    });
  };

  const handlePrevious = () => {
    if (!hasQueue || !setCurrentIndex) return;
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  };

  const handleNext = () => {
    if (!hasQueue || !setCurrentIndex) return;
    if (isShuffle && tracks.length > 1) {
      let randomIndex = currentIndex;
      while (randomIndex === currentIndex) {
        randomIndex = Math.floor(Math.random() * tracks.length);
      }
      setCurrentIndex(randomIndex);
    } else {
      if (currentIndex < tracks.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else if (repeatMode === "all") {
        setCurrentIndex(0);
      }
    }
  };

  const handleEnded = () => {
    if (!audioRef.current) return;

    if (repeatMode === "one") {
      audioRef.current.currentTime = 0;
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      } else {
        setIsPlaying(true);
      }
      setProgress(0);
      setCurrentTime(0);
    } else if (isShuffle && tracks.length > 1) {
      let randomIndex = currentIndex;
      while (randomIndex === currentIndex) {
        randomIndex = Math.floor(Math.random() * tracks.length);
      }
      setCurrentIndex(randomIndex);
    } else if (hasQueue && setCurrentIndex) {
      if (currentIndex < tracks.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else if (repeatMode === "all") {
        setCurrentIndex(0);
      } else {
        setIsPlaying(false);
      }
    } else {
      setIsPlaying(false);
    }
  };

  const handleProgressClick = (e) => {
    if (!audioRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    audioRef.current.currentTime = pos * audioRef.current.duration;
  };

  const handleVolumeClick = (e) => {
    if (!audioRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setVolume(pos);
    audioRef.current.volume = pos;
  };

  const formatTime = (time) => {
    if (!time || isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const defaultCoverToken = "photo-1511671782779-c97d3d27a1d4";
  const coverUrl = currentTrack.coverUrl && !currentTrack.coverUrl.includes(defaultCoverToken) 
    ? currentTrack.coverUrl 
    : currentTrack.artist?.avatar || "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=80&q=80";

  return (
    <div className="player-bar-container animate-fade-in-up">
      <div className="player-bar" role="region" aria-label="Music player">
        
        <div className="player-track-info">
          <img src={coverUrl} alt="Cover" className="player-art" />
          <div className="player-meta">
            <strong>{currentTrack.title}</strong>
            <span>{currentTrack.artist?.username || "Unknown artist"}</span>
          </div>
        </div>

        <div className="player-controls-main">
          <div className="player-buttons">
            <button 
              className={`btn-icon ${isShuffle ? 'active' : ''}`} 
              onClick={handleShuffleToggle} 
              style={{ color: isShuffle ? 'var(--accent-primary)' : 'var(--text-secondary)' }}
              title="Shuffle"
              aria-label="Shuffle"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>
              </svg>
            </button>
            <button 
              className="btn-icon" 
              onClick={handlePrevious} 
              disabled={!hasQueue || (repeatMode !== "all" && currentIndex <= 0)} 
              aria-label="Previous"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="19 20 9 12 19 4 19 20"></polygon>
                <line x1="5" y1="19" x2="5" y2="5"></line>
              </svg>
            </button>
            <button className="btn-icon btn-play-pause" onClick={handlePlayPause} aria-label={isPlaying ? "Pause" : "Play"}>
              {isPlaying ? 
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg> : 
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: "2px" }}><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
              }
            </button>
            <button 
              className="btn-icon" 
              onClick={handleNext} 
              disabled={!hasQueue || (!isShuffle && repeatMode !== "all" && currentIndex >= tracks.length - 1)} 
              aria-label="Next"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="5 4 15 12 5 20 5 4"></polygon>
                <line x1="19" y1="5" x2="19" y2="19"></line>
              </svg>
            </button>
            <button 
              className={`btn-icon ${repeatMode !== 'none' ? 'active' : ''}`} 
              onClick={handleRepeatToggle} 
              style={{ 
                color: repeatMode !== 'none' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                position: 'relative'
              }}
              title={`Repeat: ${repeatMode}`}
              aria-label="Repeat"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="17 1 21 5 17 9"></polyline>
                <path d="M3 11V9a4 4 0 0 1 4-4h14"></path>
                <polyline points="7 23 3 19 7 15"></polyline>
                <path d="M21 13v2a4 4 0 0 1-4 4H3"></path>
              </svg>
              {repeatMode === 'one' && (
                <span style={{
                  position: 'absolute',
                  top: '-4px',
                  right: '-4px',
                  fontSize: '8px',
                  fontWeight: 'bold',
                  background: 'var(--accent-primary)',
                  color: 'white',
                  borderRadius: '50%',
                  width: '12px',
                  height: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid var(--bg-surface)'
                }}>1</span>
              )}
            </button>
          </div>
          
          <div className="player-progress-container">
            <span className="time-label">{formatTime(currentTime)}</span>
            <div className="progress-bar-wrapper" onClick={handleProgressClick}>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>
            <span className="time-label">{formatTime(duration)}</span>
          </div>
        </div>

        <div className="player-volume">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
          <div className="volume-slider" onClick={handleVolumeClick}>
             <div className="volume-fill" style={{ width: `${volume * 100}%` }}></div>
          </div>
        </div>

        <audio ref={audioRef} onEnded={handleEnded} style={{ display: "none" }}>
          <source src={currentTrack.uri} type="audio/mpeg" />
        </audio>
      </div>
    </div>
  );
}
