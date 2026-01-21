import { useState } from "react";
import { auth, db } from "../../firebase/firebaseConfig";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "firebase/auth";
import { useRouter } from "next/router";

import { doc, setDoc } from "firebase/firestore";

export default function StudentLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const router = useRouter();

  const register = async () => {
    const res = await createUserWithEmailAndPassword(
        auth,
        email,
        password
    );

    // Save role in Firestore
    await setDoc(doc(db, "users", res.user.uid), {
      email,
      role: "student",
      method: "email"
    });

    alert("Student Registered!");
  };

const login = async () => {
  await signInWithEmailAndPassword(auth, email, password);
  router.push("/home"); // Redirect to chat page
};


  return (
    <div>
      <h3>Student Email Login</h3>

      <input
        placeholder="email"
        value={email}
        onChange={e => setEmail(e.target.value)}
      />

      <input
        placeholder="password"
        type="password"
        value={password}
        onChange={e => setPassword(e.target.value)}
      />

      <button onClick={login}>Login</button>
      <button onClick={register}>Register</button>
    </div>
  );
}
