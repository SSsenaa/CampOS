"use client";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { FirebaseError } from "firebase/app";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { Loader, Lock } from "lucide-react";
import { auth, db } from "@/lib/firebase";

type Access = "checking" | "signed-out" | "denied" | "error" | "admin";

const MINT = "#6ee7c0";
const inputCls = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-[#6ee7c0]/50 transition";
const buttonCls = "w-full py-3 rounded-xl text-sm font-bold transition hover:brightness-110 disabled:opacity-50";
const buttonStyle = { background: "rgba(110,231,192,0.15)", border: `1px solid ${MINT}40`, color: MINT };

function signInError(err: unknown) {
  switch (err instanceof FirebaseError ? err.code : "") {
    case "auth/invalid-credential":
    case "auth/invalid-email":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Wrong email or password.";
    case "auth/user-disabled":
      return "This account is disabled.";
    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";
    case "auth/network-request-failed":
      return "Could not connect. Check your internet connection.";
    case "auth/operation-not-allowed":
      return "Email/password sign-in is not enabled for this Firebase project.";
    default:
      return "Could not sign in. Please try again.";
  }
}

/**
 * Shows the panel only to signed-in users who have an admins/{uid} document.
 * This is the user interface half; firestore.rules is what protects the data.
 */
export default function AdminGate({ children }: { children: ReactNode }) {
  const [access, setAccess] = useState<Access>("checking");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return onAuthStateChanged(auth, async user => {
      if (!user) { setAccess("signed-out"); return; }
      setAccess("checking");
      let next: Access;
      try {
        next = (await getDoc(doc(db, "admins", user.uid))).exists() ? "admin" : "denied";
      } catch (err) {
        console.error("Admin check failed:", err);
        next = "error";
      }
      // Ignore the answer if the user signed out or switched meanwhile.
      if (auth.currentUser?.uid === user.uid) setAccess(next);
    });
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword("");
    } catch (err) {
      setError(signInError(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (access === "admin") return <>{children}</>;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 text-white" style={{ background: "linear-gradient(135deg,#060b18 0%,#0c1428 50%,#060b18 100%)" }}>
      {access === "checking" ? (
        <div role="status" className="flex items-center gap-3 text-sm text-gray-500"><Loader size={18} className="animate-spin" />Checking access…</div>
      ) : (
        <div className="w-full max-w-sm bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg" style={buttonStyle}><Lock size={18} /></div>
            <h1 className="text-xl font-bold">CampOS Admin</h1>
          </div>
          {access === "signed-out" ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-xs font-semibold text-gray-400 mb-2">Email</label>
                <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label htmlFor="admin-password" className="block text-xs font-semibold text-gray-400 mb-2">Password</label>
                <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} className={inputCls} />
              </div>
              {error && <p role="alert" className="text-sm text-[#f5b89a]">{error}</p>}
              <button type="submit" disabled={submitting} className={buttonCls} style={buttonStyle}>{submitting ? "Signing in…" : "Sign in"}</button>
            </form>
          ) : (
            <div className="space-y-5">
              <p role="alert" className="text-sm text-gray-400">
                {access === "denied"
                  ? "This account does not have admin access."
                  : "Your admin access could not be checked. Please try again later."}
              </p>
              <button onClick={() => signOut(auth)} className={buttonCls} style={buttonStyle}>Sign out</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
