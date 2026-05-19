import { createContext, useContext, useState } from "react";

const PlayerContext = createContext();

export function PlayerProvider({ children }) {
  const [tracks, setTracks] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);

  const playTrack = (queue, index) => {
    setTracks(queue || []);
    setCurrentIndex(index);
  };

  return (
    <PlayerContext.Provider value={{ tracks, currentIndex, playTrack, setCurrentIndex }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  return useContext(PlayerContext);
}
