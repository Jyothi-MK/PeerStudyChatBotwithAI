import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  onSnapshot,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  doc,
  getDoc
} from "firebase/firestore";

import { auth, db } from "../src/firebase/firebaseConfig";
import Login from "../src/components/auth/StudentLogin";

type Room = {
  id: string;
  name: string;
};

type Message = {
  id: string;
  sender: string;
  content: string;
  role: string;
  timestamp?: any;
};

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<string>("");

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [callAI, setCallAI] = useState(false);

  const [role, setRole] = useState<string>("student");

  // =========================================
  // AUTH LISTENER
  // =========================================
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setLoading(false);

      if (currentUser) {
        const snap = await getDoc(doc(db, "users", currentUser.uid));

        if (snap.exists()) {
          setRole(snap.data().role);
        }
      }
    });

    return () => unsub();
  }, []);

  // =========================================
  // LOAD ROOMS
  // =========================================
  useEffect(() => {
    const q = collection(db, "rooms");

    const unsub = onSnapshot(q, (snapshot) => {
      const list: Room[] = [];

      snapshot.forEach((doc) => {
        const data = doc.data();

        console.log("🔥 ROOM DATA:", doc.id, data);

        list.push({
          id: doc.id,
          name:
            data.name ||
            data.roomName ||
            data.title ||
            data.subject ||
            "Unnamed Room",
        });
      });

      setRooms(list);
    });

    return () => unsub();
  }, []);

  // =========================================
  // REALTIME MESSAGES LISTENER
  // =========================================
  useEffect(() => {
    if (!selectedRoom) return;

    console.log("📌 Selected room:", selectedRoom);

    const msgRef = collection(db, "rooms", selectedRoom, "messages");
    const q = query(msgRef, orderBy("timestamp", "asc"));

    const unsub = onSnapshot(q, (snapshot) => {
      console.log("📩 Messages count:", snapshot.size);

      const list: Message[] = [];

      snapshot.forEach((doc) => {
        list.push({
          id: doc.id,
          ...doc.data(),
        } as Message);
      });

      setMessages(list);
    });

    return () => unsub();
  }, [selectedRoom]);

  // =========================================
  // SEND MESSAGE
  // =========================================
  const sendMessage = async () => {
    if (!input.trim() || !selectedRoom) return;

    const content = callAI ? `/ai ${input}` : input;

    // 1️⃣ Save user message to firebase
    await addDoc(
      collection(db, "rooms", selectedRoom, "messages"),
      {
        sender: user.email,
        content,
        role,
        timestamp: serverTimestamp(),
      }
    );

    // 2️⃣ If AI requested → call backend
    if (callAI) {
      try {
        const res = await fetch("http://127.0.0.1:8000/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            room_id: selectedRoom,
            sender: user.email,
            content,
          }),
        });

        const aiMessagesRaw = await res.json();

        // 🔥 FIX: Make backend response SAFE
        const aiMessages = Array.isArray(aiMessagesRaw)
          ? aiMessagesRaw
          : aiMessagesRaw?.messages
          ? aiMessagesRaw.messages
          : aiMessagesRaw
          ? [aiMessagesRaw]
          : [];

        for (let m of aiMessages) {
          await addDoc(
            collection(db, "rooms", selectedRoom, "messages"),
            {
              sender: "AI",
              content: m.content || m,
              role: "AI",
              timestamp: serverTimestamp(),
            }
          );
        }
      } catch (err) {
        console.error("AI backend error:", err);
      }
    }

    setInput("");
  };

  // =========================================
  // RENDER
  // =========================================
  if (loading) return <p>Loading...</p>;

  if (!user) return <Login />;

  return (
    <div style={{ padding: 20 }}>
      <h2>Peer Study Chat</h2>

      <p>
        Logged in as: <b>{user.email}</b> ({role})
      </p>

      {/* ROOM SELECT */}
      <select
        value={selectedRoom}
        onChange={(e) => setSelectedRoom(e.target.value)}
      >
        <option value="">-- Select Room --</option>

        {rooms.map((r) => (
          <option key={r.id} value={r.id}>
            {r.name}
          </option>
        ))}
      </select>

      {selectedRoom === "" && (
        <p style={{ color: "gray" }}>
          Please select a room to start chatting
        </p>
      )}

      {/* CHAT BOX */}
      <div
        style={{
          border: "1px solid #ccc",
          marginTop: 20,
          height: 350,
          overflowY: "auto",
          padding: 10,
        }}
      >
        {messages.length === 0 && selectedRoom && (
          <p style={{ color: "gray" }}>
            No messages yet in this room
          </p>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            style={{
              background: m.role === "AI" ? "#eef" : "#fff",
              marginBottom: 6,
              padding: 6,
              borderRadius: 5,
            }}
          >
            <b>{m.sender}</b>: {m.content}
          </div>
        ))}
      </div>

      {/* INPUT */}
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Type message..."
        style={{ width: "60%", marginTop: 10 }}
        onKeyDown={(e) => e.key === "Enter" && sendMessage()}
      />

      <button onClick={sendMessage}>Send</button>

      <label style={{ marginLeft: 10 }}>
        <input
          type="checkbox"
          checked={callAI}
          onChange={(e) => setCallAI(e.target.checked)}
        />
        Call AI
      </label>
    </div>
  );
}
