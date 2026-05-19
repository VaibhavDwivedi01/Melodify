import { useState, useEffect } from "react";
import api from "../services/api";

export default function CommentsSection({ musicId, user }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchComments();
  }, [musicId]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/engagement/${musicId}/comments`);
      setComments(response.data.comments);
    } catch (err) {
      console.error("Failed to fetch comments:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!user) {
      alert("Please log in to comment");
      return;
    }
    if (!newComment.trim()) return;

    try {
      const response = await api.post(`/engagement/${musicId}/comments`, {
        text: newComment
      });
      setComments([response.data.comment, ...comments]);
      setNewComment("");
    } catch (err) {
      console.error("Failed to add comment:", err);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/engagement/comment/${commentId}`);
      setComments(comments.filter(c => c._id !== commentId));
    } catch (err) {
      console.error("Failed to delete comment:", err);
    }
  };

  const defaultAvatar = "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=80&q=80";

  return (
    <div className="card mt-8 animate-fade-in-up">
      <h3 className="mb-4">Comments ({comments.length})</h3>

      {user && (
        <form onSubmit={handleAddComment} className="mb-4">
          <div className="input-group">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Share your thoughts..."
              rows="3"
            />
          </div>
          <button type="submit" className="btn btn-primary">Post Comment</button>
        </form>
      )}

      {!user && (
        <div className="alert info mb-4">
           <span><a href="/login" style={{ color: "var(--accent-primary)", fontWeight: "bold" }}>Sign in</a> to leave a comment.</span>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column" }}>
        {loading ? (
          <p style={{ color: "var(--text-secondary)" }}>Loading comments...</p>
        ) : comments.length === 0 ? (
          <p style={{ color: "var(--text-secondary)", textAlign: "center", padding: "20px" }}>No comments yet. Be the first to share your thoughts!</p>
        ) : (
          comments.map((comment) => (
            <div key={comment._id} className="comment-card">
              <img src={comment.author.avatar || defaultAvatar} alt={comment.author.username} className="comment-avatar" />
              <div className="comment-content">
                 <div className="comment-header">
                    <span className="comment-author">{comment.author.username}</span>
                    <span className="comment-date">{new Date(comment.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                 </div>
                 <p className="comment-text">{comment.text}</p>
                 {user && user._id === comment.author._id && (
                    <button
                      className="btn-outline"
                      onClick={() => handleDeleteComment(comment._id)}
                      style={{ padding: "4px 10px", fontSize: "0.8rem", marginTop: "8px", borderRadius: "var(--radius-sm)" }}
                    >
                      Delete
                    </button>
                 )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
