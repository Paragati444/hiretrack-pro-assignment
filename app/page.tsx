"use client";

import React, { useState, useEffect } from "react";

interface Applicant {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
  score: number;
}

export default function Home() {
  // 🔐 Auth States (सुरुवातीला सक्तीने फॉल्स - नवीन ब्राउझरमध्ये आधी रजिस्टर दिसेल)
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authMode, setAuthMode] = useState<"register" | "login">("register");
  const [userRole, setUserRole] = useState<"Admin" | "Candidate">("Admin");
  
  // Form Inputs
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState(""); 
  
  // Feedback Messages
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");

  // Applicant Database States
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Frontend Developer");
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState("Applied");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("All");
  const [editingId, setEditingId] = useState<number | null>(null);

  // 🔄 डेटा लोड लॉजिक
  const loadApplicants = () => {
    fetch("/api/applicants")
      .then((res) => res.json())
      .then((data) => {
        if (data && Array.isArray(data)) setApplicants(data);
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (isLoggedIn) {
      loadApplicants();
    }
  }, [isLoggedIn]);

  // 📝 रजिस्ट्रेशन लॉजिक
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");

    localStorage.setItem("stored_email", authEmail.toLowerCase().trim());
    localStorage.setItem("stored_pass", authPassword);
    localStorage.setItem("stored_name", authName);
    localStorage.setItem("stored_role", userRole);

    setAuthSuccess(`✅ ${userRole} Account registered successfully! Switching to login checkpoint...`);
    
    setTimeout(() => {
      setAuthMode("login");
      setAuthPassword(""); 
      setAuthSuccess("");
    }, 1500);
  };

  // 🔐 लॉगिन व्हॅलिडेशन
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    const savedEmail = localStorage.getItem("stored_email");
    const savedPassword = localStorage.getItem("stored_pass");
    const savedRole = localStorage.getItem("stored_role") as "Admin" | "Candidate";

    const currentInputEmail = authEmail.toLowerCase().trim();
    
    if (
      (currentInputEmail === "admin@hiretrack.com" && authPassword === "admin123") ||
      (savedEmail && currentInputEmail === savedEmail && authPassword === savedPassword)
    ) {
      const activeRole = currentInputEmail === "admin@hiretrack.com" ? "Admin" : savedRole;
      setUserRole(activeRole);
      setIsLoggedIn(true); 
    } else {
      setAuthError("❌ Authentication failed! Invalid credentials.");
    }
  };

  // ⚠️ 🌟 MEESHO & ZEE5 पॅटर्न: लॉगआऊट झाल्यावर थेट फक्त LOGIN स्क्रीन उघडणार!
  const handleLogout = () => {
    setIsLoggedIn(false);
    setAuthMode("login"); // 👈 विषय क्लोज! आता युझर पुन्हा रजिस्टरमध्ये जाणार नाही.
    setAuthEmail("");
    setAuthPassword("");
    setAuthName("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const url = "/api/applicants";
    const method = editingId ? "PUT" : "POST";
    const bodyData = editingId 
      ? { id: editingId, name, email, role, score, status }
      : { name, email, role, score };

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyData),
      });

      if (res.ok) {
        setMessage(editingId ? "✅ Updated successfully!" : "✅ Added successfully!");
        resetForm();
        loadApplicants();
      } else {
        setMessage("❌ Action failed.");
      }
    } catch {
      setMessage("❌ Connection error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this applicant?")) return;
    try {
      const res = await fetch(`/api/applicants?id=${id}`, { method: "DELETE" });
      if (res.ok) loadApplicants();
    } catch {
      alert("Delete failed");
    }
  };

  const handleStatusChange = async (app: Applicant, newStatus: string) => {
    setApplicants(prev => 
      prev.map(item => item.id === app.id ? { ...item, status: newStatus } : item)
    );
    try {
      await fetch("/api/applicants", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...app, status: newStatus }),
      });
    } catch {
      loadApplicants();
    }
  };

  const startEdit = (app: Applicant) => {
    setEditingId(app.id);
    setName(app.name);
    setEmail(app.email);
    setRole(app.role);
    setScore(app.score);
    setStatus(app.status);
  };

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setEmail("");
    setScore(0);
    setRole("Frontend Developer");
    setStatus("Applied");
  };

  const totalCount = applicants.length;
  const hiredCount = applicants.filter(a => a.status === "Hired").length;
  const rejectedCount = applicants.filter(a => a.status === "Rejected").length;
  const interviewCount = applicants.filter(a => a.status === "Interviewing").length;

  const filteredApplicants = applicants.filter(app => {
    if (userRole === "Candidate") {
      return app.email.toLowerCase().trim() === authEmail.toLowerCase().trim();
    }
    const matchesSearch = app.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          app.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === "All" || app.role === filterRole;
    return matchesSearch && matchesRole;
  });

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 font-sans relative selection:bg-blue-500 selection:text-white">
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      
      {/* 🛑 AUTH GATEWAY VIEW */}
      {!isLoggedIn ? (
        <div className="min-h-screen flex items-center justify-center p-6 w-full">
          <div className="max-w-md w-full bg-slate-900/60 backdrop-blur-md p-8 rounded-3xl shadow-2xl border border-slate-800/80 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-400" />
            
            <div className="text-center mb-6">
              <h1 className="text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
                HIRETRACK PRO
              </h1>
              <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mt-1.5">
                {authMode === "register" ? "🛠️ GATEWAY REGISTRATION" : "🔐 SECURITY ACCESS PORTAL"}
              </p>
            </div>

            {authMode === "register" ? (
              <form onSubmit={handleRegisterSubmit} className="space-y-4 text-sm">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Select Security Role</label>
                  <select value={userRole} onChange={(e) => setUserRole(e.target.value as "Admin" | "Candidate")} className="w-full bg-slate-950 border border-slate-800 text-blue-400 font-bold focus:border-indigo-500 rounded-xl px-4 py-2.5 focus:outline-none transition cursor-pointer">
                    <option value="Admin">Admin / Recruiter (Full Control)</option>
                    <option value="Candidate">Candidate / Applicant (View Status)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Full Identity Name</label>
                  <input type="text" value={authName} onChange={(e) => setAuthName(e.target.value)} className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-white focus:outline-none transition" placeholder="Pragati Nirali" required />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Email Endpoint Identifier</label>
                  <input type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-white focus:outline-none transition" placeholder="name@domain.com" required />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Secure Account Password</label>
                  <input type="password" value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} className="w-full bg-slate-950/80 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white focus:outline-none transition" placeholder="••••••••" required />
                </div>
                <button type="submit" className="w-full mt-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-2.5 px-4 rounded-xl transition shadow-lg transform active:scale-98">
                  Register Account Profile
                </button>
                <p className="text-center text-xs text-slate-500 mt-4">
                  Already mapped?{" "}
                  <button type="button" onClick={() => { setAuthMode("login"); setAuthError(""); }} className="text-blue-400 hover:underline font-bold">Access Here</button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="space-y-4 text-sm">
                <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/80 text-center text-xs font-semibold text-slate-400 mb-2">
                  Signing in with security configuration cleared by registration.
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Email Endpoint</label>
                  <input type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} className="w-full bg-slate-950/80 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white focus:outline-none transition" placeholder="Enter email" required />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Secure Password</label>
                  <input type="password" value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} className="w-full bg-slate-950/80 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white focus:outline-none transition" placeholder="••••••••" required />
                </div>
                <button type="submit" className="w-full mt-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-2.5 px-4 rounded-xl transition shadow-lg transform active:scale-98">
                  Authenticate Profile
                </button>
                <p className="text-center text-xs text-slate-500 mt-4">
                  Register new profile node?{" "}
                  <button type="button" onClick={() => { setAuthMode("register"); setAuthError(""); }} className="text-blue-400 hover:underline font-bold">Register Profile</button>
                </p>
              </form>
            )}

            {authError && <p className="mt-4 text-xs text-center font-bold p-3 bg-rose-950/40 border border-rose-900/40 text-rose-400 rounded-xl">{authError}</p>}
            {authSuccess && <p className="mt-4 text-xs text-center font-bold p-3 bg-emerald-950/40 border border-emerald-900/40 text-emerald-400 rounded-xl">{authSuccess}</p>}
          </div>
        </div>
      ) : (
        /* 🟢 DASHBOARD AREA VISIBLE ONCE LOGGED IN */
        <div className="max-w-7xl mx-auto p-6 md:p-8 space-y-8 relative z-10">
          
          {/* HEADER */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800/60 pb-6">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-cyan-400">
                HIRETRACK PRO
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-slate-400 text-xs md:text-sm font-medium tracking-wide">Enterprise Applicant Tracking Workspace</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${userRole === 'Admin' ? 'bg-blue-950 text-blue-400 border border-blue-900' : 'bg-purple-950 text-purple-400 border border-purple-900'}`}>
                  Role: {userRole}
                </span>
              </div>
            </div>
            
            <div className="flex w-full sm:w-auto items-center justify-end">
              <button 
                type="button"
                onClick={handleLogout} 
                className="w-full sm:w-auto bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white text-xs md:text-sm font-bold px-5 py-2.5 rounded-xl border border-rose-500/30 shadow-lg cursor-pointer"
              >
                Logout Workspace
              </button>
            </div>
          </div>

          {/* 📊 METRICS GRID */}
          {userRole === "Admin" && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              <div className="bg-slate-900/60 backdrop-blur-md border border-slate-800/80 p-5 rounded-2xl shadow-xl">
                <p className="text-xs font-semibold text-slate-500 tracking-wider uppercase">Total Pool</p>
                <p className="text-3xl font-black text-blue-400 mt-2">{totalCount}</p>
              </div>
              <div className="bg-slate-900/60 backdrop-blur-md border border-slate-800/80 p-5 rounded-2xl shadow-xl">
                <p className="text-xs font-semibold text-slate-500 tracking-wider uppercase">In Pipeline</p>
                <p className="text-3xl font-black text-amber-400 mt-2">{interviewCount}</p>
              </div>
              <div className="bg-slate-900/60 backdrop-blur-md border border-slate-800/80 p-5 rounded-2xl shadow-xl">
                <p className="text-xs font-semibold text-slate-500 tracking-wider uppercase">Offers Extended</p>
                <p className="text-3xl font-black text-emerald-400 mt-2">{hiredCount}</p>
              </div>
              <div className="bg-slate-900/60 backdrop-blur-md border border-slate-800/80 p-5 rounded-2xl shadow-xl">
                <p className="text-xs font-semibold text-slate-500 tracking-wider uppercase">Archived</p>
                <p className="text-3xl font-black text-rose-400 mt-2">{rejectedCount}</p>
              </div>
            </div>
          )}

          {/* 🔍 DISCOVERY BAR */}
          {userRole === "Admin" && (
            <div className="flex flex-col sm:flex-row gap-4 bg-slate-900/40 backdrop-blur-md p-4 rounded-2xl border border-slate-800/60 shadow-lg">
              <input 
                type="text" 
                placeholder="Filter by candidate name or email identifier..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm focus:outline-none text-slate-200 transition"
              />
              <select 
                value={filterRole} 
                onChange={(e) => setFilterRole(e.target.value)}
                className="bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm focus:outline-none text-slate-300 transition cursor-pointer"
              >
                <option value="All">All Core Tracks</option>
                <option value="Frontend Developer">Frontend Developer</option>
                <option value="Backend Java Developer">Backend Java Developer</option>
                <option value="Full Stack Developer">Full Stack Developer</option>
              </select>
            </div>
          )}

          {/* MAIN CONTROLS MATRIX */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* 🚀 CANDIDATE ONBOARDING FORM */}
            {userRole === "Admin" ? (
              <div className="bg-slate-900/70 backdrop-blur-md p-6 rounded-2xl shadow-2xl border border-slate-800/80 relative overflow-hidden">
                <h2 className="text-md font-bold mb-5 tracking-wide text-blue-400">
                  {editingId ? "⚡ MODIFY RECRUIT PROFILE" : "🚀 ONBOARD NEW CANDIDATE"}
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4 text-xs md:text-sm">
                  <div>
                    <label className="block text-slate-400 font-medium mb-1.5">Full Professional Name</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none transition" required />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-medium mb-1.5">Secure Email Endpoint</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none transition" required />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-medium mb-1.5">Target Engineering Track</label>
                    <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none transition cursor-pointer">
                      <option value="Frontend Developer">Frontend Developer</option>
                      <option value="Backend Java Developer">Backend Java Developer</option>
                      <option value="Full Stack Developer">Full Stack Developer</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 font-medium mb-1.5">Technical Assessment Index (0-100)</label>
                    <input type="number" min="0" max="100" value={score} onChange={(e) => setScore(Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none transition" />
                  </div>

                  <div className="flex gap-3 pt-3">
                    <button type="submit" disabled={loading} className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-2.5 px-4 rounded-xl transition disabled:opacity-50">
                      {loading ? "Processing..." : editingId ? "Commit Changes" : "Deploy Candidate"}
                    </button>
                    {editingId && (
                      <button type="button" onClick={resetForm} className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-2.5 px-4 rounded-xl transition">
                        Abort
                      </button>
                    )}
                  </div>
                </form>
                {message && <p className="mt-4 text-xs text-center font-bold p-2.5 rounded-xl border bg-emerald-950/30 border-emerald-900/50 text-emerald-400">{message}</p>}
              </div>
            ) : (
              <div className="bg-gradient-to-b from-purple-950/30 to-slate-900/50 p-6 rounded-2xl shadow-2xl border border-purple-900/40 text-center">
                <h2 className="text-lg font-bold text-purple-400 mb-2">👋 Welcome Applicant!</h2>
                <p className="text-slate-400 text-xs leading-relaxed">
                  You have successfully accessed the candidate portal. In the active matrix on the right, you can monitor your **Live Application Status** and **Technical Assessment Score** in real-time.
                </p>
                <div className="mt-4 text-[11px] text-slate-500 italic bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                  🛡️ Access Level: View-Only Mode authorized for security.
                </div>
              </div>
            )}

            {/* TABLE */}
            <div className="lg:col-span-2 bg-slate-900/50 backdrop-blur-md p-6 rounded-2xl shadow-2xl border border-slate-800/70">
              <h2 className="text-md font-bold mb-5 tracking-wide text-blue-400">
                APPLICATIONS ACTIVE MATRIX
              </h2>
              {filteredApplicants.length === 0 ? (
                <div className="text-center py-16 text-slate-600 text-sm font-medium border border-dashed border-slate-800 rounded-xl">
                  No active records match the current track.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-800/80">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 text-[11px] font-bold uppercase tracking-widest">
                        <th className="p-4">Candidate Identity</th>
                        <th className="p-4">Track</th>
                        <th className="p-4">Index</th>
                        <th className="p-4">Workflow Status</th>
                        {userRole === "Admin" && <th className="p-4 text-center">Controls</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-xs md:text-sm text-slate-300">
                      {filteredApplicants.map((app) => (
                        <tr key={app.id} className="hover:bg-slate-800/30 transition">
                          <td className="p-4">
                            <div className="font-bold text-slate-100">{app.name}</div>
                            <div className="text-[11px] text-slate-500 font-mono mt-0.5">{app.email}</div>
                          </td>
                          <td className="p-4 text-slate-400 font-medium">{app.role}</td>
                          <td className="p-4">
                            <span className="px-2 py-0.5 rounded-md text-xs font-mono font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-900/50">
                              {app.score}/100
                            </span>
                          </td>
                          <td className="p-4">
                            {userRole === "Admin" ? (
                              <select
                                value={app.status}
                                onChange={(e) => handleStatusChange(app, e.target.value)}
                                className="px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer bg-slate-950 border border-slate-800 focus:outline-none text-slate-300"
                              >
                                <option value="Applied">Applied</option>
                                <option value="Interviewing">Interviewing</option>
                                <option value="Hired">Hired</option>
                                <option value="Rejected">Rejected</option>
                              </select>
                            ) : (
                              <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border bg-slate-950 ${
                                app.status === 'Hired' ? 'text-emerald-400 border-emerald-800' :
                                app.status === 'Rejected' ? 'text-rose-400 border-rose-800' :
                                app.status === 'Interviewing' ? 'text-amber-400 border-amber-800' : 'text-cyan-400 border-cyan-800'
                              }`}>
                                {app.status}
                              </span>
                            )}
                          </td>
                          {userRole === "Admin" && (
                            <td className="p-4 text-center space-x-3 text-xs">
                              <button onClick={() => startEdit(app)} className="text-blue-400 hover:text-blue-300 font-bold">Modify</button>
                              <button onClick={() => handleDelete(app.id)} className="text-rose-500 hover:text-rose-400 font-bold">Purge</button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        </div>
      )}
    </main>
  );
}