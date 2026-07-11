"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

export default function AuthPage() {
  // युझर सध्या लॉगिनवर आहे की रजिस्टरवर हे ठरवण्यासाठी स्टेट
  const [isRegisterMode, setIsRegisterMode] = useState(true); 

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMessage("");

    if (isRegisterMode) {
      // 📝 REGISTER LOGIC
      if (password !== confirmPassword) {
        setError("❌ Passwords do not match!");
        setLoading(false);
        return;
      }
      
      // रजिस्ट्रेशन यशस्वी दाखवून लॉगिन फॉर्मवर पाठवणे
      setSuccessMessage("✅ Account registered successfully! Please login now.");
      setIsRegisterMode(false); // स्वयंचलितपणे लॉगिन फॉर्मवर घेऊन जाईल
      setPassword("");
      setConfirmPassword("");
      setLoading(false);
    } else {
      // 🔑 LOGIN LOGIC
      if (email === "admin@hiretrack.com" && password === "admin123") {
        document.cookie = "isLoggedIn=true; path=/; max-age=86400"; 
        router.push("/"); 
      } else {
        setError("❌ Invalid Email or Password!");
        setLoading(false);
      }
    }
  };

  return (
    <main className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="bg-gray-800 p-8 rounded-xl shadow-2xl border border-gray-700 w-full max-w-md">
        
        <div className="text-center mb-6">
          <h1 className="text-3xl font-extrabold text-blue-500">HireTrack Security</h1>
          <p className="text-gray-400 mt-2">
            {isRegisterMode ? "Create a new admin account" : "Sign in to manage your dashboard"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {successMessage && (
            <p className="text-sm text-green-400 text-center font-semibold bg-green-950/50 p-2 rounded border border-green-900">
              {successMessage}
            </p>
          )}

          {error && (
            <p className="text-sm text-red-400 text-center font-semibold bg-red-950/50 p-2 rounded border border-red-900">
              {error}
            </p>
          )}

          {isRegisterMode && (
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Full Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500" placeholder="Pragati Nirali" required />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Email Address</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500" placeholder="admin@hiretrack.com" required />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500" placeholder="••••••••" required />
          </div>

          {isRegisterMode && (
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Confirm Password</label>
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500" placeholder="••••••••" required />
            </div>
          )}

          <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg disabled:opacity-50 transition duration-200">
            {loading ? "Processing..." : isRegisterMode ? "Register Account" : "Login"}
          </button>
        </form>

        <div className="text-center mt-6 text-sm">
          <button 
            type="button"
            onClick={() => {
              setIsRegisterMode(!isRegisterMode);
              setError("");
              setSuccessMessage("");
            }} 
            className="text-blue-400 hover:underline"
          >
            {isRegisterMode ? "Already have an account? Login here" : "Don't have an account? Register here"}
          </button>
        </div>

      </div>
    </main>
  );
}