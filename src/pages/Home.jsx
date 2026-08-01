import { useState, useEffect } from "react";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  getDocs,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import PostCard from "../components/PostCard";

export default function Home() {
  const { currentUser, userData } = useAuth();
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [friends, setFriends] = useState([]);

  useEffect(() => {
    if (!currentUser) return;

    async function fetchFriends() {
      const friendsSnap = await getDocs(
        collection(db, "users", currentUser.uid, "friends")
      );
      const friendIds = friendsSnap.docs.map((doc) => doc.id);
      setFriends(friendIds);
    }
    fetchFriends();
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;

    const allAuthorIds = [currentUser.uid, ...friends];

    if (allAuthorIds.length === 0) {
      setPosts([]);
      setLoading(false);
      return;
    }

    const postsQuery = query(
      collection(db, "posts"),
      where("authorId", "in", allAuthorIds.slice(0, 10)),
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
        console.error("Posts error:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser, friends]);

  async function handleCreatePost(e) {
    e.preventDefault();
    if (!newPost.trim() || posting) return;
    setPosting(true);
    try {
      await addDoc(collection(db, "posts"), {
        authorId: currentUser.uid,
        authorName: userData?.name || currentUser.displayName || "Anonymous",
        text: newPost.trim(),
        likes: [],
        createdAt: new Date().toISOString(),
      });
      setNewPost("");
    } catch (error) {
      console.error("Create post error:", error);
    } finally {
      setPosting(false);
    }
  }

  return (
    <div className="page home-page">
      <div className="container">
        <div className="create-post-card">
          <form onSubmit={handleCreatePost}>
            <textarea
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              placeholder={`What's on your mind, ${userData?.name || "Friend"}?`}
              rows={3}
              maxLength={500}
            />
            <div className="create-post-footer">
              <span className="char-count">{newPost.length}/500</span>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!newPost.trim() || posting}
              >
                {posting ? "Posting..." : "Post"}
              </button>
            </div>
          </form>
        </div>

        {loading ? (
          <div className="loading-spinner">Loading posts...</div>
        ) : posts.length === 0 ? (
          <div className="empty-state">
            <p>No posts yet. Be the first to share something!</p>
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
  );
}
