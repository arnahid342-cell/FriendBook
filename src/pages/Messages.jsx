import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  collection,
  query,
  where,
  onSnapshot,
  orderBy,
  limit,
  getDoc,
  getDocs,
  doc,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";

export default function Messages() {
  const { currentUser } = useAuth();
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) return;

    const chatsQuery = query(
      collection(db, "chats"),
      where("participants", "array-contains", currentUser.uid)
    );

    const unsubscribe = onSnapshot(chatsQuery, async (snapshot) => {
      const chatsData = [];
      for (const chatDoc of snapshot.docs) {
        const chat = { chatId: chatDoc.id, ...chatDoc.data() };
        const otherUid = chat.participants.find((id) => id !== currentUser.uid);

        let otherUser = { name: "Unknown" };
        if (otherUid) {
          const userSnap = await getDoc(doc(db, "users", otherUid));
          if (userSnap.exists()) {
            otherUser = userSnap.data();
          }
        }

        let lastMessage = null;
        const messagesQuery = query(
          collection(db, "chats", chat.chatId, "messages"),
          orderBy("createdAt", "desc"),
          limit(1)
        );
        const messagesSnap = await getDoc(doc(db, "chats", chat.chatId));
        // We'll fetch last message separately
        const lastMsgSnap = await getDocs(
          query(
            collection(db, "chats", chat.chatId, "messages"),
            orderBy("createdAt", "desc"),
            limit(1)
          )
        );
        if (!lastMsgSnap.empty) {
          lastMessage = lastMsgSnap.docs[0].data();
        }

        chatsData.push({
          ...chat,
          otherUser,
          otherUid,
          lastMessage,
        });
      }

      chatsData.sort((a, b) => {
        const aTime = a.lastMessage?.createdAt || a.createdAt || "";
        const bTime = b.lastMessage?.createdAt || b.createdAt || "";
        return bTime.localeCompare(aTime);
      });

      setChats(chatsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  return (
    <div className="page messages-page">
      <div className="container">
        <h1>Messages</h1>
        {loading ? (
          <div className="loading-spinner">Loading conversations...</div>
        ) : chats.length === 0 ? (
          <div className="empty-state">
            <p>No conversations yet.</p>
            <p className="empty-subtitle">
              Go to Friends and start chatting with someone!
            </p>
          </div>
        ) : (
          <div className="chats-list">
            {chats.map((chat) => (
              <div
                key={chat.chatId}
                className="chat-preview-card"
                onClick={() => navigate(`/chat/${chat.chatId}`)}
              >
                <div className="user-avatar">
                  {chat.otherUser.name?.charAt(0).toUpperCase()}
                </div>
                <div className="chat-preview-info">
                  <p className="chat-preview-name">{chat.otherUser.name}</p>
                  <p className="chat-preview-message">
                    {chat.lastMessage
                      ? chat.lastMessage.text
                      : "No messages yet"}
                  </p>
                </div>
                {chat.lastMessage && (
                  <span className="chat-preview-time">
                    {new Date(chat.lastMessage.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
