import { useState, useEffect } from "react";
import api from "../services/api";

export default function CommentsModal({ musicId, onClose }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const userId = localStorage.getItem("userId");
  const defaultAvatar = "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=80&q=80";

  useEffect(() => {
    fetchComments();
    // Disable body scroll when modal is open
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [musicId]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/engagement/${musicId}/comments`);
      setComments(response.data.comments || []);
    } catch (err) {
      console.error("Failed to fetch comments:", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!userId) {
      alert("Please log in to leave a comment.");
      return;
    }
    if (!newComment.trim()) return;

    setSubmitting(true);
    try {
      const response = await api.post(`/engagement/${musicId}/comments`, {
        text: newComment
      });
      // Add the new comment at the top of the list
      setComments([response.data.comment, ...comments]);
      setNewComment("");
    } catch (err) {
      console.error("Failed to post comment:", err);
      alert(err.response?.data?.message || "Failed to post comment");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Are you sure you want to delete this comment?")) return;
    
    try {
      await api.delete(`/engagement/comment/${commentId}`);
      setComments(comments.filter(c => c._id !== commentId));
    } catch (err) {
      console.error("Failed to delete comment:", err);
      alert("Failed to delete comment");
    }
  };

  return (
    <div 
      className="comments-modal-overlay"
      onClick={onClose}
    >
      <div 
        className="comments-modal-content animate-fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="comments-modal-header">
          <h3>Comments ({comments.length})</h3>
          <button className="comments-modal-close" onClick={onClose} aria-label="Close">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div className="comments-modal-body">
          {loading ? (
            <div className="comments-loading">
              <div className="shimmer-line"></div>
              <div className="shimmer-line"></div>
              <div className="shimmer-line"></div>
            </div>
          ) : comments.length === 0 ? (
            <div className="comments-empty">
              <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
              <p>No comments yet. Start the conversation!</p>
            </div>
          ) : (
            <div className="comments-list">
              {comments.map((comment) => {
                const authorId = comment.author?._id || comment.author?.id;
                const isAuthor = userId && authorId === userId;
                
                return (
                  <div key={comment._id} className="comment-item">
                    <img 
                      src={comment.author?.avatar || defaultAvatar} 
                      alt={comment.author?.username || "User"} 
                      className="comment-item-avatar"
                    />
                    <div className="comment-item-content">
                      <div className="comment-item-header">
                        <span className="comment-item-author">
                          {comment.author?.username || "Anonymous"}
                        </span>
                        <span className="comment-item-date">
                          {new Date(comment.createdAt).toLocaleDateString(undefined, { 
                            month: "short", 
                            day: "numeric", 
                            hour: "2-digit", 
                            minute: "2-digit" 
                          })}
                        </span>
                      </div>
                      <p className="comment-item-text">{comment.text}</p>
                      {isAuthor && (
                        <button 
                          className="comment-item-delete"
                          onClick={() => handleDeleteComment(comment._id)}
                          title="Delete Comment"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="comments-modal-footer">
          {userId ? (
            <form onSubmit={handlePostComment} className="comment-form">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..."
                rows="2"
                required
              />
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={submitting || !newComment.trim()}
              >
                {submitting ? "Posting..." : "Post"}
              </button>
            </form>
          ) : (
            <div className="comments-auth-prompt">
              <p>
                Please <a href="/login" onClick={(e) => { e.preventDefault(); onClose(); window.location.href = "/login"; }}>log in</a> to share your thoughts.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
