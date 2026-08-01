import { useState, useEffect } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  setDoc,
  getDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";

export default function Friends() {
  const { currentUser, userData } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;

    const requestsQuery = query(
      collection(db, "friendRequests"),
      where("toId", "==", currentUser.uid),
      where("status", "==", "pending")
    );

    const unsubscribe = onSnapshot(requestsQuery, (snapshot) => {
      const requests = snapshot.docs.map((doc) => ({
        requestId: doc.id,
        ...doc.data(),
      }));
      setIncomingRequests(requests);
    });

    return () => unsubscribe();
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;

    const sentQuery = query(
      collection(db, "friendRequests"),
      where("fromId", "==", currentUser.uid),
      where("status", "==", "pending")
    );

    const unsubscribe = onSnapshot(sentQuery, (snapshot) => {
      const requests = snapshot.docs.map((doc) => ({
        requestId: doc.id,
        ...doc.data(),
      }));
      setSentRequests(requests);
    });

    return () => unsubscribe();
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) return;

    const friendsRef = collection(db, "users", currentUser.uid, "friends");
    const unsubscribe = onSnapshot(friendsRef, async (snapshot) => {
      const friendIds = snapshot.docs.map((doc) => doc.id);
      const friendsData = [];
      for (const fid of friendIds) {
        const userDoc = await getDoc(doc(db, "users", fid));
        if (userDoc.exists()) {
          friendsData.push({ uid: fid, ...userDoc.data() });
        }
      }
      setFriends(friendsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  async function handleSearch(e) {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const usersSnap = await getDocs(collection(db, "users"));
      const results = usersSnap.docs
        .map((doc) => ({ uid: doc.id, ...doc.data() }))
        .filter(
          (u) =>
            u.uid !== currentUser.uid &&
            u.name?.toLowerCase().includes(searchQuery.toLowerCase())
        );
      setSearchResults(results);
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setSearching(false);
    }
  }

  async function sendFriendRequest(toId, toName) {
    try {
      await addDoc(collection(db, "friendRequests"), {
        fromId: currentUser.uid,
        fromName: userData?.name || currentUser.displayName || "Anonymous",
        toId,
        status: "pending",
        createdAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Send request error:", error);
    }
  }

  async function acceptRequest(request) {
    try {
      const batch = [];

      await updateDoc(doc(db, "friendRequests", request.requestId), {
        status: "accepted",
      });

      await setDoc(
        doc(db, "users", currentUser.uid, "friends", request.fromId),
        { createdAt: new Date().toISOString() }
      );

      await setDoc(
        doc(db, "users", request.fromId, "friends", currentUser.uid),
        { createdAt: new Date().toISOString() }
      );
    } catch (error) {
      console.error("Accept request error:", error);
    }
  }

  async function rejectRequest(requestId) {
    try {
      await updateDoc(doc(db, "friendRequests", requestId), {
        status: "rejected",
      });
    } catch (error) {
      console.error("Reject request error:", error);
    }
  }

  function isFriend(uid) {
    return friends.some((f) => f.uid === uid);
  }

  function hasPendingRequestTo(uid) {
    return sentRequests.some((r) => r.toId === uid);
  }

  return (
    <div className="page friends-page">
      <div className="container">
        <h1>Friends</h1>

        <div className="search-section">
          <form onSubmit={handleSearch} className="search-form">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search users by name..."
            />
            <button type="submit" className="btn btn-primary" disabled={searching}>
              {searching ? "Searching..." : "Search"}
            </button>
          </form>

          {searchResults.length > 0 && (
            <div className="search-results">
              <h3>Search Results</h3>
              {searchResults.map((user) => (
                <div key={user.uid} className="user-card">
                  <div className="user-avatar">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="user-info">
                    <p className="user-name">{user.name}</p>
                    <p className="user-email">{user.email}</p>
                  </div>
                  {isFriend(user.uid) ? (
                    <span className="badge badge-success">Friends</span>
                  ) : hasPendingRequestTo(user.uid) ? (
                    <span className="badge badge-warning">Pending</span>
                  ) : (
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => sendFriendRequest(user.uid, user.name)}
                    >
                      Add Friend
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {incomingRequests.length > 0 && (
          <div className="requests-section">
            <h2>Friend Requests</h2>
            {incomingRequests.map((req) => (
              <div key={req.requestId} className="request-card">
                <div className="user-avatar">
                  {req.fromName?.charAt(0).toUpperCase()}
                </div>
                <div className="request-info">
                  <p className="request-name">{req.fromName}</p>
                  <p className="request-text">wants to be your friend</p>
                </div>
                <div className="request-actions">
                  <button
                    className="btn btn-sm btn-success"
                    onClick={() => acceptRequest(req)}
                  >
                    Accept
                  </button>
                  <button
                    className="btn btn-sm btn-outline"
                    onClick={() => rejectRequest(req.requestId)}
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="friends-list-section">
          <h2>Your Friends ({friends.length})</h2>
          {loading ? (
            <div className="loading-spinner">Loading...</div>
          ) : friends.length === 0 ? (
            <div className="empty-state">
              <p>No friends yet. Search for users and send friend requests!</p>
            </div>
          ) : (
            <div className="friends-grid">
              {friends.map((friend) => (
                <div key={friend.uid} className="friend-card">
                  <div className="user-avatar large">
                    {friend.name?.charAt(0).toUpperCase()}
                  </div>
                  <p className="friend-name">{friend.name}</p>
                  <p className="friend-bio">{friend.bio || "No bio"}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
