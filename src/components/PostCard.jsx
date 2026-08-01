import { useState } from "react";
import { doc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";

export default function PostCard({ post }) {
  const { currentUser } = useAuth();
  const [likes, setLikes] = useState(post.likes || []);
  const [likeLoading, setLikeLoading] = useState(false);

  const isLiked = likes.includes(currentUser?.uid);
  const date = post.createdAt
    ? new Date(post.createdAt).toLocaleString()
    : "Just now";

  async function handleLike() {
    if (!currentUser || likeLoading) return;
    setLikeLoading(true);
    const postRef = doc(db, "posts", post.postId);
    try {
      if (isLiked) {
        await updateDoc(postRef, {
          likes: arrayRemove(currentUser.uid),
        });
        setLikes((prev) => prev.filter((id) => id !== currentUser.uid));
      } else {
        await updateDoc(postRef, {
          likes: arrayUnion(currentUser.uid),
        });
        setLikes((prev) => [...prev, currentUser.uid]);
      }
    } catch (error) {
      console.error("Like error:", error);
    } finally {
      setLikeLoading(false);
    }
  }

  return (
    <div className="post-card">
      <div className="post-header">
        <div className="post-avatar">
          {post.authorName?.charAt(0).toUpperCase() || "?"}
        </div>
        <div className="post-meta">
          <p className="post-author">{post.authorName || "Unknown"}</p>
          <p className="post-time">{date}</p>
        </div>
      </div>
      <p className="post-text">{post.text}</p>
      <div className="post-actions">
        <button
          className={`like-btn ${isLiked ? "liked" : ""}`}
          onClick={handleLike}
          disabled={likeLoading}
        >
          {isLiked ? "❤️" : "🤍"} {likes.length}
        </button>
      </div>
    </div>
  );
}
