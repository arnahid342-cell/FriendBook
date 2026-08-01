import { useState } from "react";
import { collection, query, where, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import PostCard from "../components/PostCard";
import { useEffect } from "react";

export default function Profile() {
  const { currentUser, userData, updateUserBio } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingBio, setEditingBio] = useState(false);
  const [bio, setBio] = useState(userData?.bio || "");
  const [savingBio, setSavingBio] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    const postsQuery = query(
      collection(db, "posts"),
      where("authorId", "==", currentUser.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      postsQuery,
      (snapshot) => {
        const postsData = snapshot.docs.map((doc) => ({
          postId: doc.id,
          ...doc.data(),
        }));
        setPosts(postsData);
        setLoading(false);
      },
      (error) => {
        console.error("Profile posts error:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  async function handleSaveBio() {
    setSavingBio(true);
    try {
      await updateUserBio(bio);
      setEditingBio(false);
    } catch (error) {
      console.error("Save bio error:", error);
    } finally {
      setSavingBio(false);
    }
  }

  return (
    <div className="page profile-page">
      <div className="container">
        <div className="profile-card">
          <div className="profile-header">
            <div className="profile-avatar large">
              {userData?.name?.charAt(0).toUpperCase() || "?"}
            </div>
            <div className="profile-info">
              <h1>{userData?.name || "User"}</h1>
              <p className="profile-email">{userData?.email}</p>
            </div>
          </div>

          <div className="profile-bio-section">
            <div className="section-header">
              <h3>About</h3>
              {!editingBio && (
                <button
                  className="btn btn-sm btn-outline"
                  onClick={() => {
                    setBio(userData?.bio || "");
                    setEditingBio(true);
                  }}
                >
                  Edit Bio
                </button>
              )}
            </div>
            {editingBio ? (
              <div className="bio-edit">
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  maxLength={200}
                  placeholder="Tell us about yourself..."
                />
                <div className="bio-edit-actions">
                  <button
                    className="btn btn-sm btn-outline"
                    onClick={() => setEditingBio(false)}
                  >
                    Cancel
                  </button>
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={handleSaveBio}
                    disabled={savingBio}
                  >
                    {savingBio ? "Saving..." : "Save"}
                  </button>
                </div>
              </div>
            ) : (
              <p className="profile-bio">
                {userData?.bio || "No bio yet. Click Edit Bio to add one."}
              </p>
            )}
          </div>
        </div>

        <div className="profile-posts">
          <h2>Your Posts</h2>
          {loading ? (
            <div className="loading-spinner">Loading...</div>
          ) : posts.length === 0 ? (
            <div className="empty-state">
              <p>You haven't posted anything yet.</p>
            </div>
          ) : (
            <div className="posts-feed">
              {posts.map((post) => (
                <PostCard key={post.postId} post={post} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
