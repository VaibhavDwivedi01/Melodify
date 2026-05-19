import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import MusicCard from "../components/MusicCard";

const defaultAvatars = [
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1502685104226-ee32379fefbe?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=300&q=80"
];

export default function UserProfile({ currentUser, onUpdateUser }) {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [musics, setMusics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [bio, setBio] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState("");
  const [customFile, setCustomFile] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [status, setStatus] = useState(null);
  const [removedAvatar, setRemovedAvatar] = useState(false);

  useEffect(() => {
    fetchUserProfile();
  }, [id]);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/users/${id}`);
      const userData = response.data.user;
      setUser(userData);
      setBio(userData.bio || "");
      setSelectedAvatar(userData.avatar || defaultAvatars[0]);
      const currentUserId = currentUser?._id || localStorage.getItem("userId");
      setIsFollowing(userData.followers.some(f => f._id === currentUserId));

      // Fetch user's music
      const musicRes = await api.get(`/music/artist/${id}`);
      setMusics(musicRes.data.musics);
    } catch (err) {
      console.error("Failed to fetch user profile:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    try {
      if (isFollowing) {
        await api.post(`/users/${id}/unfollow`);
      } else {
        await api.post(`/users/${id}/follow`);
      }
      setIsFollowing(!isFollowing);
    } catch (err) {
      console.error("Failed to toggle follow:", err);
    }
  };

  const handleAvatarFile = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setCustomFile(file);
      setSelectedAvatar("");
      setRemovedAvatar(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      const currentUserId = currentUser?._id || localStorage.getItem("userId");
      if (!currentUserId || currentUserId !== id) {
        return;
      }

      const formData = new FormData();
      formData.append("bio", bio);
      if (customFile) {
        formData.append("avatarFile", customFile);
      } else if (removedAvatar) {
        formData.append("removeAvatar", "true");
      } else if (selectedAvatar) {
        formData.append("avatar", selectedAvatar);
      }

      const response = await api.put(`/users/${id}/profile`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      setUser(response.data.user);
      if (onUpdateUser) {
        onUpdateUser(response.data.user);
      }
      setStatus("Profile updated successfully.");
      setEditMode(false);
      setCustomFile(null);
      setRemovedAvatar(false);
      setSelectedAvatar(response.data.user.avatar || defaultAvatars[0]);
    } catch (err) {
      console.error("Failed to save profile:", err);
      setStatus(err.response?.data?.message || "Unable to save profile.");
    }
  };

  const previewAvatar = useMemo(() => {
    return customFile ? URL.createObjectURL(customFile) : null;
  }, [customFile]);

  const isOwner = (currentUser?._id || localStorage.getItem("userId")) === id;

  if (loading) {
    return <div className="alert">Loading profile...</div>;
  }

  if (!user) {
    return <div className="alert">User not found</div>;
  }

  const activeAvatar = previewAvatar
    ? previewAvatar
    : removedAvatar
    ? defaultAvatars[0]
    : selectedAvatar || user.avatar;

  return (
    <section>
      <div className="profile-top-card card">
        <div className="profile-avatar-shell">
          <img src={activeAvatar} alt={user.username} className="profile-avatar" />
          <h1>{user.username}</h1>
          {user.role === "artist" && <div className="tag">🎤 Artist</div>}
          <p className="profile-subtitle">{user.bio || "A music lover with a curated library."}</p>
        </div>

        <div className="profile-stats">
          <div>
            <strong>{musics.length}</strong>
            <p>Tracks</p>
          </div>
          <div>
            <strong>{user.followers.length}</strong>
            <p>Followers</p>
          </div>
          <div>
            <strong>{user.following.length}</strong>
            <p>Following</p>
          </div>
        </div>

        <div className="profile-actions">
          {isOwner ? (
            <button onClick={() => setEditMode(!editMode)}>
              {editMode ? "Cancel Edit" : "Edit Profile"}
            </button>
          ) : (
            <button onClick={handleFollow}>
              {isFollowing ? "Unfollow" : "Follow"}
            </button>
          )}
        </div>
      </div>

      {status && <div className="alert">{status}</div>}

      {editMode && isOwner && (
        <div className="card profile-edit-card">
          <h2>Choose an avatar</h2>
          <div className="avatar-gallery">
            {defaultAvatars.map((avatarUrl) => (
              <button
                type="button"
                key={avatarUrl}
                className={`avatar-option ${selectedAvatar === avatarUrl ? "selected" : ""}`}
                onClick={() => {
                  setSelectedAvatar(avatarUrl);
                  setCustomFile(null);
                  setRemovedAvatar(false);
                }}
              >
                <img src={avatarUrl} alt="avatar" />
              </button>
            ))}
            <button
              type="button"
              className={`avatar-option ${removedAvatar ? "selected" : ""}`}
              onClick={() => {
                setSelectedAvatar("");
                setCustomFile(null);
                setRemovedAvatar(true);
              }}
            >
              <span>Remove</span>
            </button>
          </div>

          <div className="form-card card">
            <div className="input-group">
              <label>Upload a self image</label>
              <input type="file" accept="image/*" onChange={handleAvatarFile} />
            </div>

            <div className="input-group">
              <label>Bio</label>
              <textarea rows="4" value={bio} onChange={(e) => setBio(e.target.value)} />
            </div>

            <button onClick={handleSaveProfile}>Save profile</button>
          </div>
        </div>
      )}

      {musics.length > 0 && (
        <div>
          <div className="section-title">
            <h2>Tracks</h2>
          </div>
          <div className="grid grid-3">
            {musics.map((music, index) => (
              <MusicCard key={music._id} music={music} onPlay={() => {}} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
