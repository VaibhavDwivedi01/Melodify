import { useState, useEffect } from "react";
import api from "../services/api";

export default function LikeButton({ musicId, user }) {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  useEffect(() => {
    fetchLikes();
  }, [musicId]);

  const fetchLikes = async () => {
    try {
      const response = await api.get(`/engagement/${musicId}/likes`);
      setLikeCount(response.data.count);
      if (user) {
        setIsLiked(response.data.likes.some(like => like._id === user._id));
      }
    } catch (err) {
      console.error("Failed to fetch likes:", err);
    }
  };

  const handleToggleLike = async () => {
    if (!user) {
      alert("Please log in to like this track");
      return;
    }

    try {
      await api.post(`/engagement/${musicId}/like`);
      setIsLiked(!isLiked);
      setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
    } catch (err) {
      console.error("Failed to toggle like:", err);
    }
  };

  return (
    <button
      onClick={handleToggleLike}
      className={isLiked ? "" : "secondary"}
      style={{ marginRight: "8px" }}
    >
      {isLiked ? "❤️" : "🤍"} {likeCount}
    </button>
  );
}
