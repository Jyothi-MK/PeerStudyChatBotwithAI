import { useState } from "react";
import { auth } from "../src/firebase/firebaseConfig";
import Login from "../src/components/auth/InstructorLogin";


export default function Login() {
  const [tab, setTab] = useState<"student" | "instructor">("student");

  return (
    <div style={{ maxWidth: 500, margin: "auto", padding: 20 }}>
      <h2>Peer Study Login</h2>

      <div style={{ display: "flex", gap: 10 }}>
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
