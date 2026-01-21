// import { useEffect, useState } from "react";
// import { onAuthStateChanged } from "firebase/auth";
// import { auth } from "../firebase/firebaseConfig";
// import Login from "./login";

// // ----------------------
// // TypeScript types
// // ----------------------
// type Room = {
//   id: number;
// };

// type Message = {
//   id: number;
//   sender: string;
//   content: string;
//   timestamp: string;
// };

// export default function Home() {
//   const [user, setUser] = useState<any>(null);
//   const [loading, setLoading] = useState(true);

//   const [rooms, setRooms] = useState<Room[]>([]);
//   const [selectedRoom, setSelectedRoom] = useState<number | null>(null);
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [inputMessage, setInputMessage] = useState("");
//   const [callAI, setCallAI] = useState(false);

//   // ----------------------
//   // Firebase auth listener
//   // ----------------------
//   useEffect(() => {
//     const unsub = onAuthStateChanged(auth, (currentUser) => {
//       setUser(currentUser);
//       setLoading(false);
//     });

//     return () => unsub();
//   }, []);

//   // ----------------------
//   // Fetch rooms
//   // ----------------------
//   useEffect(() => {
//     if (!user) return;

//     const fetchRooms = async () => {
//       try {
//         const res = await fetch("http://127.0.0.1:8000/rooms/");
//         const data = await res.json();
//         setRooms(data);
//       } catch (err) {
//         console.error(err);
//       }
//     };

//     fetchRooms();
//   }, [user]);

//   // ----------------------
//   // Fetch messages
//   // ----------------------
//   useEffect(() => {
//     if (!selectedRoom) return;

//     const fetchMessages = async () => {
//       const res = await fetch(
//         `http://127.0.0.1:8000/messages?room_id=${selectedRoom}`
//       );
//       const data = await res.json();
//       setMessages(data);
//     };

//     fetchMessages();
//   }, [selectedRoom]);

//   // ----------------------
//   // Send message
//   // ----------------------
//   const sendMessage = async () => {
//     if (!selectedRoom || !inputMessage.trim()) return;

//     const content = callAI
//       ? `/ai ${inputMessage.trim()}`
//       : inputMessage.trim();

//     const res = await fetch("http://127.0.0.1:8000/messages", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({
//         room_id: selectedRoom,
//         sender: user.email ?? "unknown",
//         content,
//       }),
//     });

//     const newMessages = await res.json();
//     setMessages((prev) => [...prev, ...newMessages]);
//     setInputMessage("");
//   };

//   // ----------------------
//   // Render
//   // ----------------------
//   if (loading) return <p>Loading...</p>;

//   if (!user) return <Login />;

//   return (
//     <div style={{ padding: 20 }}>
//       <h1>Peer Study ChatBot</h1>
//       <p>Logged in as: {user.email}</p>

//       {/* Room selector */}
//       <select
//         value={selectedRoom ?? ""}
//         onChange={(e) => setSelectedRoom(Number(e.target.value))}
//       >
//         <option value="">-- Select Room --</option>
//         {rooms.map((room) => (
//           <option key={room.id} value={room.id}>
//             Room {room.id}
//           </option>
//         ))}
//       </select>

//       {/* Messages */}
//       <div
//         style={{
//           border: "1px solid #ccc",
//           padding: 10,
//           marginTop: 20,
//           height: 300,
//           overflowY: "auto",
//         }}
//       >
//         {messages.map((msg) => (
//           <div
//             key={msg.id}
//             style={{
//               backgroundColor: msg.sender === "AI" ? "#eef6ff" : "#fff",
//               padding: 6,
//               marginBottom: 6,
//               borderRadius: 5,
//             }}
//           >
//             <b>{msg.sender}</b>: {msg.content}
//           </div>
//         ))}
//       </div>

//       {/* Input */}
//       <input
//         value={inputMessage}
//         onChange={(e) => setInputMessage(e.target.value)}
//         placeholder="Type message..."
//         style={{ width: "60%", marginTop: 10 }}
//         onKeyDown={(e) => e.key === "Enter" && sendMessage()}
//       />

//       <button onClick={sendMessage}>Send</button>

//       <label style={{ marginLeft: 10 }}>
//         <input
//           type="checkbox"
//           checked={callAI}
//           onChange={(e) => setCallAI(e.target.checked)}
//         />{" "}
//         Call AI
//       </label>
//     </div>
//   );
// }


import { useState } from "react";
import { auth } from "../src/firebase/firebaseConfig";

import InstructorLogin from "../src/components/auth/InstructorLogin";
import StudentLogin from "../src/components/auth/StudentLogin";

export default function Home() {
  const [tab, setTab] = useState<"student" | "instructor">("student");

  return (
    <div style={{ maxWidth: 500, margin: "auto", padding: 20 }}>
      <h2>Peer Study Login</h2>

      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        <button onClick={() => setTab("student")}>
          Student Login
        </button>

        <button onClick={() => setTab("instructor")}>
          Instructor Login
        </button>
      </div>

      {tab === "student" ? <StudentLogin /> : <InstructorLogin />}
    </div>
  );
}
