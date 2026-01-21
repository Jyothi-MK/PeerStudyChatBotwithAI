import { useState } from "react";
import { useRouter } from "next/router";
import { auth, db } from "../../firebase/firebaseConfig";
import {
  GoogleAuthProvider,
  signInWithPopup,
  RecaptchaVerifier,
  signInWithPhoneNumber,
} from "firebase/auth";

import { doc, setDoc } from "firebase/firestore";

export default function InstructorLogin() {
  const router = useRouter();

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [confirm, setConfirm] = useState<any>(null);

  // -------- GOOGLE LOGIN --------
  const googleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();

      const res = await signInWithPopup(auth, provider);

      // Save role in Firestore
      await setDoc(doc(db, "users", res.user.uid), {
        email: res.user.email,
        role: "instructor",
        method: "google",
      });

      alert("Instructor logged in via Google");

      router.push("/home"); // redirect to home
    } catch (error) {
      console.error("Google login error:", error);
      alert("Google login failed");
    }
  };

  // -------- PHONE LOGIN --------
  const sendOtp = async () => {
    try {
      const verifier = new RecaptchaVerifier(
        "recaptcha",
        { size: "invisible" }, // invisible reCAPTCHA
        auth
      );

      const confirmation = await signInWithPhoneNumber(auth, phone, verifier);

      setConfirm(confirmation);
      alert("OTP sent to your phone");
    } catch (error) {
      console.error("Send OTP error:", error);
      alert("Failed to send OTP");
    }
  };

  const verifyOtp = async () => {
    try {
      const res = await confirm.confirm(otp);

      await setDoc(doc(db, "users", res.user.uid), {
        phone,
        role: "instructor",
        method: "phone",
      });

      alert("Instructor logged in via Phone");

      router.push("/home"); // redirect to home
    } catch (error) {
      console.error("OTP verification error:", error);
      alert("OTP verification failed");
    }
  };

  return (
    <div>
      <h3>Instructor Login</h3>

      {/* GOOGLE LOGIN */}
      <button onClick={googleLogin}>Login with Google</button>

      <hr />

      {/* PHONE LOGIN */}
      <h4>Phone Login</h4>
      <input
        placeholder="+491234567"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />
      <button onClick={sendOtp}>Send OTP</button>

      <div id="recaptcha"></div>

      {confirm && (
        <>
          <input
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
          />
          <button onClick={verifyOtp}>Verify OTP</button>
        </>
      )}
    </div>
  );
}
