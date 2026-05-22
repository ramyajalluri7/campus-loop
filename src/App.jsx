import { useState, useEffect, useRef } from "react";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "firebase/auth";
import app from "./firebase";
import { db } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where
} from "firebase/firestore";
// ─── GLOBAL STYLES ───────────────────────────────────────────────────────────
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,300;1,9..144,400&family=DM+Sans:wght@300;400;500;600&display=swap');

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --sage: #8BAF8B;
      --sage-light: #C4D9C4;
      --sage-dark: #5a7a5a;
      --cream: #F8F4EE;
      --warm-white: #FDFAF6;
      --clay: #C4855A;
      --clay-light: #E8C4A8;
      --ink: #2C2C2C;
      --ink-soft: #4A4A4A;
      --mist: #E8EDE8;
      --mist-dark: #D0D9D0;
      --amber: #D4A84B;
      --blush: #D4897A;
      --sky: #7AB8C4;
      --radius: 16px;
      --radius-sm: 8px;
      --shadow: 0 4px 24px rgba(44,44,44,0.08);
      --shadow-lg: 0 8px 40px rgba(44,44,44,0.12);
    }

    html, body { height: 100%; font-family: 'DM Sans', sans-serif; background: var(--cream); color: var(--ink); }

    #root { height: 100%; }

    h1, h2, h3 { font-family: 'Fraunces', serif; }

    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: var(--mist-dark); border-radius: 2px; }

    input, textarea, select {
      font-family: 'DM Sans', sans-serif;
      font-size: 15px;
      outline: none;
      border: 1.5px solid var(--mist-dark);
      background: var(--warm-white);
      color: var(--ink);
      border-radius: var(--radius-sm);
      padding: 12px 16px;
      width: 100%;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    input:focus, textarea:focus {
      border-color: var(--sage);
      box-shadow: 0 0 0 3px rgba(139,175,139,0.15);
    }

    button { cursor: pointer; font-family: 'DM Sans', sans-serif; border: none; }

    .page { min-height: 100vh; background: var(--cream); }

    .btn-primary {
      background: var(--sage-dark);
      color: white;
      padding: 14px 28px;
      border-radius: var(--radius-sm);
      font-size: 15px;
      font-weight: 500;
      letter-spacing: 0.3px;
      transition: all 0.2s;
      width: 100%;
    }
    .btn-primary:hover { background: var(--sage); transform: translateY(-1px); box-shadow: var(--shadow); }
    .btn-primary:disabled { background: var(--mist-dark); cursor: not-allowed; transform: none; }

    .btn-outline {
      background: transparent;
      color: var(--sage-dark);
      border: 1.5px solid var(--sage-dark);
      padding: 12px 24px;
      border-radius: var(--radius-sm);
      font-size: 14px;
      font-weight: 500;
      transition: all 0.2s;
    }
    .btn-outline:hover { background: var(--mist); }

    .card {
      background: var(--warm-white);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
      border: 1px solid rgba(139,175,139,0.15);
    }

    .tag {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
    }

    .label { font-size: 13px; font-weight: 500; color: var(--ink-soft); margin-bottom: 6px; display: block; }

    .form-group { display: flex; flex-direction: column; margin-bottom: 16px; }

    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.05); } }
    @keyframes shimmer {
      0% { background-position: -200% 0; }
      100% { background-position: 200% 0; }
    }

    .animate-up { animation: fadeUp 0.5s ease forwards; }

    .nav-bar {
      position: fixed; bottom: 0; left: 0; right: 0; z-index: 100;
      background: var(--warm-white);
      border-top: 1px solid var(--mist);
      display: flex; justify-content: space-around; align-items: center;
      padding: 10px 0 16px;
      box-shadow: 0 -4px 20px rgba(44,44,44,0.06);
    }

    .nav-item {
      display: flex; flex-direction: column; align-items: center;
      gap: 4px; padding: 4px 16px; border-radius: var(--radius-sm);
      background: none; color: var(--ink-soft);
      font-size: 11px; font-weight: 500; transition: all 0.2s;
    }
    .nav-item.active { color: var(--sage-dark); }
    .nav-item svg { transition: transform 0.2s; }
    .nav-item.active svg { transform: scale(1.1); }

    .top-bar {
      position: sticky; top: 0; z-index: 50;
      background: rgba(248,244,238,0.92);
      backdrop-filter: blur(12px);
      padding: 16px 20px;
      border-bottom: 1px solid var(--mist);
      display: flex; align-items: center; justify-content: space-between;
    }

    .avatar {
      border-radius: 50%; object-fit: cover;
      background: linear-gradient(135deg, var(--sage-light), var(--clay-light));
      display: flex; align-items: center; justify-content: center;
      font-family: 'Fraunces', serif; font-weight: 500; color: var(--sage-dark);
      flex-shrink: 0;
    }

    .personality-badge {
      padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600;
      letter-spacing: 0.5px; text-transform: uppercase;
    }
    .personality-intro { background: #dce8f5; color: #3a5a82; }
    .personality-extro { background: #fde8d8; color: #8c4a1a; }
    .personality-ambi { background: #e8dce8; color: #5a3a82; }

    .interest-chip {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 6px 14px; border-radius: 20px;
      background: var(--mist); color: var(--ink-soft);
      font-size: 13px; margin: 3px;
    }

    .match-score {
      display: flex; align-items: center; gap: 6px;
      font-size: 12px; color: var(--sage-dark); font-weight: 600;
    }

    .modal-overlay {
      position: fixed; inset: 0; z-index: 200;
      background: rgba(44,44,44,0.4); backdrop-filter: blur(4px);
      display: flex; align-items: center; justify-content: center; padding: 20px;
    }
    .modal { background: var(--warm-white); border-radius: var(--radius); padding: 28px; max-width: 400px; width: 100%; box-shadow: var(--shadow-lg); }

    .chat-bubble {
      max-width: 72%; padding: 10px 14px; border-radius: 16px;
      font-size: 14px; line-height: 1.5; margin-bottom: 4px;
    }
    .chat-bubble.sent { background: var(--sage-dark); color: white; border-bottom-right-radius: 4px; align-self: flex-end; }
    .chat-bubble.recv { background: var(--warm-white); color: var(--ink); border-bottom-left-radius: 4px; box-shadow: var(--shadow); }

    .like-btn {
      display: flex; align-items: center; gap: 6px;
      padding: 8px 16px; border-radius: 20px;
      background: none; border: 1.5px solid var(--mist-dark);
      color: var(--ink-soft); font-size: 13px; font-weight: 500;
      transition: all 0.2s;
    }
    .like-btn.liked { background: #fde8e8; border-color: #e88; color: #c44; }
    .like-btn:hover:not(.liked) { background: var(--mist); }

    .connect-btn {
      display: flex; align-items: center; gap: 6px;
      padding: 8px 16px; border-radius: 20px;
      background: var(--sage-dark); color: white;
      font-size: 13px; font-weight: 500; transition: all 0.2s;
    }
    .connect-btn:hover { background: var(--sage); }
    .connect-btn.pending { background: var(--mist-dark); color: var(--ink-soft); }
    .connect-btn.connected { background: var(--sky); color: white; }

    .otp-input {
      width: 52px !important; height: 60px; text-align: center;
      font-size: 24px; font-family: 'Fraunces', serif; font-weight: 500;
      border-radius: var(--radius-sm); border: 2px solid var(--mist-dark);
    }
    .otp-input:focus { border-color: var(--sage); }

    .step-indicator {
      display: flex; gap: 6px; align-items: center;
    }
    .step-dot {
      width: 8px; height: 8px; border-radius: 50%;
      background: var(--mist-dark); transition: all 0.3s;
    }
    .step-dot.active { background: var(--sage-dark); width: 24px; border-radius: 4px; }
    .step-dot.done { background: var(--sage); }

    .section-title {
      font-family: 'Fraunces', serif; font-size: 22px; font-weight: 400;
      color: var(--ink); margin-bottom: 4px;
    }
    .section-sub { font-size: 14px; color: var(--ink-soft); margin-bottom: 24px; }

    .notification-dot {
      width: 8px; height: 8px; border-radius: 50%;
      background: var(--clay); border: 2px solid var(--warm-white);
    }

    .filter-chip {
      padding: 7px 16px; border-radius: 20px; font-size: 13px; font-weight: 500;
      border: 1.5px solid var(--mist-dark); background: transparent; color: var(--ink-soft);
      transition: all 0.2s; white-space: nowrap;
    }
    .filter-chip.active { background: var(--sage-dark); color: white; border-color: var(--sage-dark); }

    .empty-state {
      display: flex; flex-direction: column; align-items: center;
      padding: 60px 20px; text-align: center; color: var(--ink-soft);
      gap: 12px;
    }
    .empty-state h3 { font-family: 'Fraunces', serif; font-size: 20px; color: var(--ink); }

    textarea { resize: vertical; min-height: 80px; }

    .radio-group { display: flex; gap: 10px; flex-wrap: wrap; }
    .radio-card {
      flex: 1; min-width: 90px;
      padding: 12px; border-radius: var(--radius-sm);
      border: 1.5px solid var(--mist-dark); background: var(--warm-white);
      text-align: center; font-size: 13px; font-weight: 500;
      cursor: pointer; transition: all 0.2s; color: var(--ink-soft);
    }
    .radio-card.selected { border-color: var(--sage-dark); background: rgba(91,122,91,0.06); color: var(--sage-dark); }

    .profile-photo-upload {
      width: 100px; height: 100px; border-radius: 50%;
      border: 2px dashed var(--mist-dark);
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      cursor: pointer; transition: all 0.2s; background: var(--mist); color: var(--ink-soft);
      font-size: 12px; gap: 6px; overflow: hidden; position: relative;
    }
    .profile-photo-upload:hover { border-color: var(--sage); }

    .search-bar {
      display: flex; align-items: center; gap: 10px;
      background: var(--warm-white); border: 1.5px solid var(--mist-dark);
      border-radius: var(--radius-sm); padding: 10px 16px;
    }
    .search-bar input {
      border: none; background: none; padding: 0; width: 100%; font-size: 14px;
      box-shadow: none;
    }

    .requests-badge {
      background: var(--clay); color: white;
      border-radius: 10px; font-size: 11px; font-weight: 600;
      padding: 2px 7px; min-width: 20px; text-align: center;
    }

    .blocked-tag {
      background: #fde8e8; color: #c44; padding: 4px 12px;
      border-radius: 20px; font-size: 12px; font-weight: 500;
    }
  `}</style>
);

// ─── ICONS ───────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 20, color = "currentColor" }) => {
  const icons = {
    home: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
    search: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
    chat: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>,
    user: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    settings: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93l-1.41 1.41M12 2v2M4.93 4.93l1.41 1.41M2 12h2M4.93 19.07l1.41-1.41M12 20v2M19.07 19.07l-1.41-1.41M22 12h-2"/></svg>,
    heart: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>,
    "heart-fill": <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>,
    send: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
    back: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>,
    plus: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    check: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
    x: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    edit: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
    filter: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>,
    bell: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>,
    camera: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>,
    "user-plus": <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>,
    "users": <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>,
    shield: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    logout: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
    star: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
    flag: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>,
    club: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8.56 2.75c4.37 6.03 6.02 9.42 8.03 17.72m2.54-15.38c-3.72 4.35-8.94 5.66-16.88 5.85m19.5 1.9c-3.5-.93-6.63-.82-8.94 0-2.58.92-5.01 2.86-7.44 6.32"/></svg>,
  };
  return icons[name] || null;
};
// ─── UTILITY FUNCTIONS ────────────────────────────────────────────────────────
function getInitials(name) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

function getPersonalityClass(p) {
  if (p === "Introvert") return "personality-intro";
  if (p === "Extrovert") return "personality-extro";
  return "personality-ambi";
}

function computeMatch(user, other) {
  let score = 0;
  const uInterests = user.interests?.toLowerCase() || "";
  const oInterests = other.interests?.toLowerCase() || "";
  const uWords = uInterests.split(/[,\s]+/).filter(Boolean);
  const oWords = oInterests.split(/[,\s]+/).filter(Boolean);
  uWords.forEach(w => { if (w.length > 3 && oWords.includes(w)) score += 10; });
  if (user.branch === other.branch) score += 20;
  if (user.year === other.year) score += 15;
  if (user.personality === other.personality) score += 10;
  return Math.min(score, 95);
}

function getDomainFromEmail(email) {
  return email.split('@')[1] || '';
}

function getCollegeFromDomain(domain) {
  const map = {
    "nitkl.ac.in": "NIT Kalyani",
    "iit.ac.in": "IIT Delhi",
    "bits.edu": "BITS Pilani",
  };
  return map[domain] || domain.split('.')[0].toUpperCase();
}

function isCollegeEmail(email) {
  const domain = getDomainFromEmail(email);
  return domain.includes('.') && !['gmail.com','yahoo.com','hotmail.com','outlook.com'].includes(domain);
}

// ─── AVATAR COMPONENT ─────────────────────────────────────────────────────────
function Avatar({ profile, size = 44 }) {
  const colors = ["#8BAF8B","#C4855A","#7AB8C4","#D4A84B","#D4897A","#9B8BB5"];
  const color = colors[(profile.name?.charCodeAt(0) || 0) % colors.length];
  if (profile.photo) return <img src={profile.photo} alt={profile.name} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover' }} />;
  return (
    <div className="avatar" style={{ width: size, height: size, fontSize: size * 0.36, background: `linear-gradient(135deg, ${color}33, ${color}66)`, color }}>
      {getInitials(profile.name || "?")}
    </div>
  );
}

// ─── LANDING PAGE ─────────────────────────────────────────────────────────────
function LandingPage({ onAuth }) {
  return (
    <div className="page" style={{ background: 'linear-gradient(160deg, #f8f4ee 0%, #e8f0e8 60%, #f4ece4 100%)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Decorative circles */}
      <div style={{ position: 'fixed', top: -80, right: -80, width: 280, height: 280, borderRadius: '50%', background: 'rgba(139,175,139,0.12)', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: -60, left: -60, width: 220, height: 220, borderRadius: '50%', background: 'rgba(196,133,90,0.1)', pointerEvents: 'none' }} />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 28px', gap: 0 }}>
        {/* Logo */}
        <div style={{ marginBottom: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', animation: 'fadeUp 0.6s ease' }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg, var(--sage), var(--sage-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20, boxShadow: '0 8px 32px rgba(91,122,91,0.3)' }}>
            <Icon name="users" size={32} color="white" />
          </div>
          <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: 38, fontWeight: 400, color: 'var(--ink)', letterSpacing: '-0.5px', marginBottom: 6 }}>
            campus<span style={{ color: 'var(--sage-dark)', fontStyle: 'italic' }}>loop</span>
          </h1>
          <p style={{ fontSize: 14, color: 'var(--ink-soft)', letterSpacing: '0.5px' }}>find your people, your way</p>
        </div>

        {/* Feature cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 360, marginBottom: 36, animation: 'fadeUp 0.7s ease' }}>
          {[
            { icon: "shield", title: "College-only", desc: "Connect only with people from your campus" },
            { icon: "user", title: "Your words", desc: "Profiles written by you, not checkbox forms" },
            { icon: "heart", title: "Real connections", desc: "Find people who genuinely share your vibe" },
          ].map(f => (
            <div key={f.title} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px' }}>
              <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'var(--mist)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon name={f.icon} size={18} color="var(--sage-dark)" />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)', marginBottom: 2 }}>{f.title}</div>
                <div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>{f.desc}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', maxWidth: 360, animation: 'fadeUp 0.8s ease' }}>
          <button className="btn-primary" onClick={() => onAuth('signup')} style={{ fontSize: 16, padding: '16px 28px' }}>
            Join with college email
          </button>
          <button className="btn-outline" onClick={() => onAuth('login')} style={{ width: '100%' }}>
            Already have an account? Sign in
          </button>
        </div>

        <p style={{ marginTop: 24, fontSize: 12, color: 'var(--ink-soft)', textAlign: 'center', lineHeight: 1.6, maxWidth: 300 }}>
          For students who find it hard to make friends. No pressure, just people.
        </p>
      </div>
    </div>
  );
}

// ─── AUTH PAGE ────────────────────────────────────────────────────────────────
function AuthPage({ mode, onOTP, onSwitchMode }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = () => {
    setError('');
    if (!email) return setError('Please enter your email');
    if (!isCollegeEmail(email)) return setError('Please use your official college/university email (e.g. you@college.ac.in)');
    if (!password || password.length < 6) return setError('Password must be at least 6 characters');
    setLoading(true);
    setTimeout(() => { setLoading(false); onOTP(email, password, mode); }, 800);
  };

  return (
    <div className="page" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--cream)' }}>
      <div style={{ padding: '20px 20px 0', display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--sage-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="users" size={18} color="white" />
        </div>
        <span style={{ fontFamily: 'Fraunces, serif', fontSize: 20 }}>campusloop</span>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '40px 24px' }}>
        <div style={{ marginBottom: 32 }}>
          <h2 className="section-title">{mode === 'signup' ? 'Create account' : 'Welcome back'}</h2>
          <p className="section-sub">{mode === 'signup' ? 'Use your college email to get started' : 'Sign in to find your people'}</p>
        </div>

        <div className="form-group">
          <label className="label">College email</label>
          <input type="email" placeholder="you@college.ac.in" value={email} onChange={e => setEmail(e.target.value)} />
          <span style={{ fontSize: 11, color: 'var(--ink-soft)', marginTop: 4 }}>Only official college/university emails are accepted</span>
        </div>

        <div className="form-group">
          <label className="label">Password</label>
          <input type="password" placeholder="Min. 6 characters" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && handle()} />
        </div>

        {error && <div style={{ background: '#fde8e8', color: '#c44', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 16 }}>{error}</div>}

        <button className="btn-primary" onClick={handle} disabled={loading} style={{ marginTop: 8 }}>
          {loading ? 'Please wait…' : mode === 'signup' ? 'Continue' : 'Sign in'}
        </button>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: 'var(--ink-soft)' }}>
          {mode === 'signup' ? 'Already have an account? ' : 'New here? '}
          <span style={{ color: 'var(--sage-dark)', fontWeight: 600, cursor: 'pointer' }} onClick={onSwitchMode}>
            {mode === 'signup' ? 'Sign in' : 'Create account'}
          </span>
        </p>
      </div>
    </div>
  );
}

// ─── PROFILE SETUP PAGE ───────────────────────────────────────────────────────
function ProfileSetupPage({ email, onComplete }) {
  const domain = getDomainFromEmail(email);
  const college = getCollegeFromDomain(domain);
  const totalSteps = 4;
  const [step, setStep] = useState(0);
  const [photo, setPhoto] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '', branch: '', year: '', classSection: '', personality: '',
    interests: '', inClub: null, clubNames: '', participatedEvents: null,
    eventDetails: '', preferredInteraction: '',
  });
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (step === 0) { if (!photo) e.photo = 'Profile photo is required'; if (!form.name.trim()) e.name = 'Required'; }
    if (step === 1) { if (!form.branch.trim()) e.branch = 'Required'; if (!form.year.trim()) e.year = 'Required'; if (!form.classSection.trim()) e.classSection = 'Required'; if (!form.personality) e.personality = 'Required'; }
    if (step === 2) { if (!form.interests.trim()) e.interests = 'Required'; if (form.inClub === null) e.inClub = 'Required'; if (form.inClub && !form.clubNames.trim()) e.clubNames = 'Please enter club name(s)'; }
    if (step === 3) { if (!form.preferredInteraction.trim()) e.preferredInteraction = 'Required'; }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => { if (validate()) setStep(s => Math.min(s + 1, totalSteps - 1)); };
  const back = () => setStep(s => Math.max(s - 1, 0));

  const submit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const profileData = {
        ...form,
        email,
        college,
        collegeDomain: domain,
        photo,
        likes: 0,
        connections: [],
      };
      // Save to Firestore and get the generated document ID
      const docRef = await addDoc(collection(db, "users"), profileData);
      console.log("✅ SIGNUP: Profile saved to Firestore with ID:", docRef.id);
      const profile = { ...profileData, id: docRef.id };
      onComplete(profile);
    } catch (error) {
      console.error("Error saving profile:", error);
      alert("Failed to save profile. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (file) { const r = new FileReader(); r.onload = ev => setPhoto(ev.target.result); r.readAsDataURL(file); }
  };

  

  return (
    <div className="page" style={{ minHeight: '100vh' }}>
      <div style={{ position: 'sticky', top: 0, background: 'rgba(248,244,238,0.95)', backdropFilter: 'blur(12px)', padding: '16px 20px', borderBottom: '1px solid var(--mist)', zIndex: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h3 style={{ fontFamily: 'Fraunces, serif', fontSize: 18 }}>Set up your profile</h3>
          <span style={{ fontSize: 12, color: 'var(--ink-soft)' }}>{step + 1} / {totalSteps}</span>
        </div>
        <div className="step-indicator">
          {Array(totalSteps).fill(0).map((_, i) => (
            <div key={i} className={`step-dot ${i === step ? 'active' : i < step ? 'done' : ''}`} />
          ))}
        </div>
      </div>

      <div style={{ padding: '28px 24px 100px' }}>
        {/* Step 0: Photo & Name */}
        {step === 0 && (
          <div style={{ animation: 'fadeUp 0.4s ease' }}>
            <h2 className="section-title">Hello! Let's start with you</h2>
            <p className="section-sub">Add a photo and your name</p>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 28 }}>
              <label htmlFor="photo-upload" style={{ cursor: 'pointer' }}>
                <div className="profile-photo-upload" style={{ width: 110, height: 110 }}>
                  {photo ? <img src={photo} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <>
                    <Icon name="camera" size={26} color="var(--sage-dark)" />
                    <span style={{ fontSize: 11 }}>Add photo</span>
                  </>}
                </div>
              </label>
              <input id="photo-upload" type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto} />
              {!photo && <span style={{ color: 'red', fontSize: 12 }}>
  Required
</span> }
              {photo && <span style={{ fontSize: 12, color: 'var(--sage-dark)', marginTop: 8, fontWeight: 500 }}>✓ Photo added</span>}
            </div>

            <div className="form-group">
              <label className="label">Full Name *</label>
              <input placeholder="Your full name" value={form.name} onChange={e => set('name', e.target.value)} />
              <span style={{ color: 'red', fontSize: 12 }}>
  Required
</span>
            </div>
            <div className="form-group">
              <label className="label">College</label>
              <input value={college} disabled style={{ background: 'var(--mist)', color: 'var(--ink-soft)' }} />
              <span style={{ fontSize: 11, color: 'var(--ink-soft)', marginTop: 4 }}>Derived from your email domain</span>
            </div>
          </div>
        )}

        {/* Step 1: Academic + Personality */}
        {step === 1 && (
          <div style={{ animation: 'fadeUp 0.4s ease' }}>
            <h2 className="section-title">Academic details</h2>
            <p className="section-sub">Help others find people in their batch</p>

            {[['branch', 'Branch / Department *', 'e.g. Computer Science & Engineering'], ['year', 'Year *', 'e.g. 1st Year'], ['classSection', 'Class & Section *', 'e.g. CS-A']].map(([k, label, ph]) => (
              <div className="form-group" key={k}>
                <label className="label">{label}</label>
                <input placeholder={ph} value={form[k]} onChange={e => set(k, e.target.value)} />
                <span style={{ color: 'red', fontSize: 12 }}>
  Required
</span>
              </div>
            ))}

            <div className="form-group">
              <label className="label">Personality Type *</label>
              <div className="radio-group">
                {['Introvert', 'Ambivert', 'Extrovert'].map(p => (
                  <div key={p} className={`radio-card ${form.personality === p ? 'selected' : ''}`} onClick={() => set('personality', p)}>
                    <div style={{ fontSize: 20, marginBottom: 4 }}>{p === 'Introvert' ? '🌿' : p === 'Ambivert' ? '🌊' : '🌟'}</div>
                    {p}
                  </div>
                ))}
              </div>
              <span style={{ color: 'red', fontSize: 12 }}>
  Required
</span>
            </div>
          </div>
        )}

        {/* Step 2: Interests + Clubs */}
        {step === 2 && (
          <div style={{ animation: 'fadeUp 0.4s ease' }}>
            <h2 className="section-title">Your interests</h2>
            <p className="section-sub">This is how people will find you — write freely</p>

            <div className="form-group">
              <label className="label">Interests & Hobbies *</label>
              <textarea placeholder="e.g. Reading sci-fi, playing guitar, hiking, competitive chess, film photography..." value={form.interests} onChange={e => set('interests', e.target.value)} style={{ minHeight: 100 }} />
              <span style={{ color: 'red', fontSize: 12 }}>
  Required
</span>
            </div>

            <div className="form-group">
              <label className="label">Are you part of any club? *</label>
              <div className="radio-group">
                {['Yes', 'No'].map(v => (
                  <div key={v} className={`radio-card ${form.inClub === (v === 'Yes') ? 'selected' : ''}`} onClick={() => set('inClub', v === 'Yes')} style={{ flex: 'none', minWidth: 80 }}>{v}</div>
                ))}
              </div>
              <span style={{ color: 'red', fontSize: 12 }}>
  Required
</span>
            </div>
            {form.inClub && (
              <div className="form-group">
                <label className="label">Club name(s) *</label>
                <input placeholder="e.g. Robotics Club, Literary Society" value={form.clubNames} onChange={e => set('clubNames', e.target.value)} />
                <span style={{ color: 'red', fontSize: 12 }}>
  Required
</span>
              </div>
            )}

            <div className="form-group">
              <label className="label">Have you participated in any events? <span style={{ color: 'var(--ink-soft)', fontWeight: 400 }}>(optional)</span></label>
              <div className="radio-group">
                {['Yes', 'No', 'Skip'].map(v => (
                  <div key={v} className={`radio-card ${form.participatedEvents === (v === 'Yes') && v !== 'Skip' ? 'selected' : form.participatedEvents === null && v === 'Skip' ? 'selected' : ''}`}
                    onClick={() => set('participatedEvents', v === 'Yes' ? true : v === 'No' ? false : null)}
                    style={{ flex: 'none', minWidth: 70 }}>{v}</div>
                ))}
              </div>
            </div>
            {form.participatedEvents === true && (
              <div className="form-group">
                <label className="label">Event details</label>
                <input placeholder="e.g. Techfest 2024, NSS Camp, Literary Fest" value={form.eventDetails} onChange={e => set('eventDetails', e.target.value)} />
              </div>
            )}
          </div>
        )}

        {/* Step 3: Preferred interaction */}
        {step === 3 && (
          <div style={{ animation: 'fadeUp 0.4s ease' }}>
            <h2 className="section-title">How do you like to connect?</h2>
            <p className="section-sub">Let others know how to approach you — your comfort is key</p>

            <div className="form-group" style={{ marginTop: 8 }}>
              <label className="label">Preferred way to interact *</label>
              <textarea placeholder="e.g. I prefer texting to warm up, then maybe a coffee. I'm comfortable in small groups of 2-3 people. Not into loud events but love quiet study sessions or walks." value={form.preferredInteraction} onChange={e => set('preferredInteraction', e.target.value)} style={{ minHeight: 120 }} />
              <span style={{ color: 'red', fontSize: 12 }}>
  Required
</span>
            </div>

            <div className="card" style={{ padding: '16px', background: 'rgba(139,175,139,0.06)', border: '1px solid rgba(139,175,139,0.2)', marginTop: 8 }}>
              <p style={{ fontSize: 13, color: 'var(--sage-dark)', lineHeight: 1.6 }}>
                💚 Your profile will only be visible to people from <strong>{college}</strong>. You're always in control of who you connect with.
              </p>
            </div>
          </div>
        )}
      </div>

      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: 'var(--warm-white)', padding: '16px 24px', borderTop: '1px solid var(--mist)', display: 'flex', gap: 12 }}>
        {step > 0 && <button className="btn-outline" style={{ flex: 1 }} onClick={back}>Back</button>}
        <button className="btn-primary" style={{ flex: 2 }} onClick={step < totalSteps - 1 ? next : submit} disabled={submitting}>
          {step < totalSteps - 1 ? 'Continue' : submitting ? 'Saving…' : 'Complete profile'}
        </button>
      </div>
    </div>
  );
}

// ─── HOME / SUGGESTIONS PAGE ──────────────────────────────────────────────────
function HomePage({ currentUser, allUsers, onViewProfile, onLike, onConnect, likedIds, connections, pendingOut }) {
  const others = allUsers.filter(u => u.id !== currentUser.id && !likedIds.includes(`${u.id}-blocked`));
  const scored = others.map(u => ({ ...u, matchScore: computeMatch(currentUser, u) })).sort((a, b) => b.matchScore - a.matchScore);

  return (
    <div className="page" style={{ paddingBottom: 80 }}>
      <div className="top-bar">
        <div>
          <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 22, fontWeight: 400 }}>
            Hey, {currentUser.name.split(' ')[0]} 👋
          </h2>
          <p style={{ fontSize: 13, color: 'var(--ink-soft)' }}>People from {currentUser.college}</p>
        </div>
        <div style={{ position: 'relative' }}>
          <div style={{ width: 42, height: 42, borderRadius: '50%', overflow: 'hidden', cursor: 'pointer' }} onClick={() => onViewProfile(currentUser)}>
            <Avatar profile={currentUser} size={42} />
          </div>
        </div>
      </div>

      <div style={{ padding: '20px 20px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
          <h3 style={{ fontFamily: 'Fraunces, serif', fontSize: 16, fontWeight: 500, color: 'var(--ink-soft)' }}>Suggested for you</h3>
          <span style={{ fontSize: 12, color: 'var(--sage-dark)', fontWeight: 500 }}>{scored.length} profiles</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: '12px 20px' }}>
        {scored.map((u, i) => (
          <ProfileCard key={u.id} u={u} idx={i} currentUser={currentUser}
            onViewProfile={onViewProfile} onLike={onLike} onConnect={onConnect}
            isLiked={likedIds.includes(u.id)} connectionStatus={connections[u.id]} isPending={pendingOut.includes(u.id)} />
        ))}
      </div>
    </div>
  );
}

function ProfileCard({ u, idx, onViewProfile, onLike, onConnect, isLiked, connectionStatus, isPending }) {
  const interests = u.interests?.split(',').map(s => s.trim()).filter(Boolean).slice(0, 3) || [];

  return (
    <div className="card" style={{ overflow: 'hidden', animation: `fadeUp 0.4s ${idx * 0.06}s ease both` }}>
      <div style={{ padding: '18px 18px 12px', cursor: 'pointer' }} onClick={() => onViewProfile(u)}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          <Avatar profile={u} size={56} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
              <span style={{ fontSize: 16, fontFamily: 'Fraunces, serif', fontWeight: 500 }}>{u.name}</span>
              <span className={`personality-badge ${getPersonalityClass(u.personality)}`}>{u.personality}</span>
            </div>
            <p style={{ fontSize: 13, color: 'var(--ink-soft)', marginBottom: 4 }}>{u.branch} · {u.year}</p>
            <div className="match-score">
              <Icon name="star" size={12} color="var(--amber)" />
              {u.matchScore}% match
            </div>
          </div>
        </div>

        <p style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 12, lineHeight: 1.6, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {u.interests}
        </p>

        {interests.length > 0 && (
          <div style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {interests.map(t => <span key={t} className="interest-chip" style={{ fontSize: 12, padding: '4px 10px' }}>{t}</span>)}
          </div>
        )}
      </div>

      <div style={{ borderTop: '1px solid var(--mist)', padding: '10px 18px', display: 'flex', gap: 8, alignItems: 'center' }}>
        <button className={`like-btn ${isLiked ? 'liked' : ''}`} onClick={() => onLike(u.id)}>
          <Icon name={isLiked ? "heart-fill" : "heart"} size={14} color={isLiked ? "#c44" : "currentColor"} />
          {u.likes + (isLiked ? 1 : 0)}
        </button>
        <div style={{ flex: 1 }} />
        <button
          className={`connect-btn ${isPending ? 'pending' : connectionStatus === 'connected' ? 'connected' : ''}`}
          onClick={() => !isPending && connectionStatus !== 'connected' && onConnect(u.id)}
          style={{ fontSize: 12 }}
        >
          <Icon name={connectionStatus === 'connected' ? "check" : "user-plus"} size={13} color="currentColor" />
          {connectionStatus === 'connected' ? 'Connected' : isPending ? 'Pending' : 'Connect'}
        </button>
      </div>
    </div>
  );
}

// ─── FULL PROFILE PAGE ────────────────────────────────────────────────────────
function ProfilePage({ profile, currentUser, onBack, onEdit, onLike, onConnect, isLiked, connectionStatus, isPending, onBlock, onReport, onChat, isOwnProfile }) {
  const [showMore, setShowMore] = useState(false);

  return (
    <div className="page" style={{ paddingBottom: 100 }}>
      <div className="top-bar">
        <button onClick={onBack} style={{ background: 'none', display: 'flex', alignItems: 'center', gap: 6, color: 'var(--ink)', fontSize: 14, fontWeight: 500 }}>
          <Icon name="back" size={20} /> Back
        </button>
        {isOwnProfile && (
          <button onClick={onEdit} style={{ background: 'none', color: 'var(--sage-dark)', fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Icon name="edit" size={16} /> Edit
          </button>
        )}
        {!isOwnProfile && (
          <button onClick={() => setShowMore(!showMore)} style={{ background: 'none', fontSize: 20, color: 'var(--ink-soft)', lineHeight: 1 }}>···</button>
        )}
      </div>

      {showMore && !isOwnProfile && (
        <div className="modal-overlay" onClick={() => setShowMore(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontFamily: 'Fraunces, serif', fontSize: 18, marginBottom: 16 }}>Options</h3>
            <button className="btn-outline" style={{ width: '100%', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }} onClick={() => { onBlock(profile.id); setShowMore(false); }}>
              <Icon name="shield" size={16} /> Block {profile.name.split(' ')[0]}
            </button>
            <button className="btn-outline" style={{ width: '100%', color: '#c44', borderColor: '#e88', display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }} onClick={() => { onReport(profile.id); setShowMore(false); }}>
              <Icon name="flag" size={16} /> Report
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ background: 'linear-gradient(160deg, rgba(139,175,139,0.15), rgba(196,133,90,0.08))', padding: '28px 24px 24px' }}>
        <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
          <Avatar profile={profile} size={80} />
          <div style={{ flex: 1 }}>
            <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: 24, fontWeight: 500, marginBottom: 4 }}>{profile.name}</h1>
            <p style={{ fontSize: 14, color: 'var(--ink-soft)', marginBottom: 8 }}>{profile.branch} · {profile.year} · {profile.classSection}</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className={`personality-badge ${getPersonalityClass(profile.personality)}`}>{profile.personality}</span>
              <div className="match-score" style={{ background: 'var(--warm-white)', padding: '2px 8px', borderRadius: 20, fontSize: 11 }}>
                <Icon name="star" size={11} color="var(--amber)" /> {computeMatch(currentUser, profile)}% match
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 18 }}>
          {!isOwnProfile && (
            <>
              <button className={`like-btn ${isLiked ? 'liked' : ''}`} onClick={() => onLike(profile.id)} style={{ flex: 1 }}>
                <Icon name={isLiked ? "heart-fill" : "heart"} size={15} color={isLiked ? "#c44" : "currentColor"} />
                {profile.likes + (isLiked ? 1 : 0)} likes
              </button>
              {connectionStatus === 'connected' ? (
                <button className="connect-btn connected" style={{ flex: 2 }} onClick={() => onChat(profile)}>
                  <Icon name="chat" size={15} /> Message
                </button>
              ) : (
                <button className={`connect-btn ${isPending ? 'pending' : ''}`} style={{ flex: 2 }} onClick={() => !isPending && onConnect(profile.id)}>
                  <Icon name="user-plus" size={15} />
                  {isPending ? 'Request Sent' : 'Connect'}
                </button>
              )}
            </>
          )}
          {isOwnProfile && <button className="btn-outline" style={{ flex: 1 }} onClick={onEdit}><Icon name="edit" size={15} /> Edit Profile</button>}
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        <Section title="About & Interests">
          <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--ink-soft)' }}>{profile.interests}</p>
          <div style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap' }}>
            {profile.interests?.split(',').map(s => s.trim()).filter(Boolean).map(t => (
              <span key={t} className="interest-chip">{t}</span>
            ))}
          </div>
        </Section>

        <Section title="College">
          <p style={{ fontSize: 14, color: 'var(--ink-soft)' }}>{profile.college}</p>
        </Section>

        {profile.inClub && (
          <Section title="Clubs">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {profile.clubNames?.split(',').map(c => c.trim()).filter(Boolean).map(c => (
                <span key={c} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(122,184,196,0.12)', color: 'var(--sky)', border: '1px solid rgba(122,184,196,0.3)', padding: '5px 12px', borderRadius: 20, fontSize: 13, fontWeight: 500 }}>
                  <Icon name="club" size={13} /> {c}
                </span>
              ))}
            </div>
          </Section>
        )}

        {profile.participatedEvents && profile.eventDetails && (
          <Section title="Events">
            <p style={{ fontSize: 14, color: 'var(--ink-soft)', lineHeight: 1.7 }}>{profile.eventDetails}</p>
          </Section>
        )}

        <Section title="Preferred way to connect">
          <div style={{ background: 'rgba(139,175,139,0.08)', border: '1px solid rgba(139,175,139,0.2)', borderRadius: 10, padding: '14px' }}>
            <p style={{ fontSize: 14, color: 'var(--ink-soft)', lineHeight: 1.7, fontStyle: 'italic' }}>"{profile.preferredInteraction}"</p>
          </div>
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <h4 style={{ fontFamily: 'Fraunces, serif', fontSize: 15, fontWeight: 500, color: 'var(--ink)', marginBottom: 10, paddingBottom: 6, borderBottom: '1px solid var(--mist)' }}>{title}</h4>
      {children}
    </div>
  );
}

// ─── EDIT PROFILE PAGE ────────────────────────────────────────────────────────
function EditProfilePage({ profile, onSave, onBack }) {
  const [form, setForm] = useState({ ...profile });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (file) { const r = new FileReader(); r.onload = ev => set('photo', ev.target.result); r.readAsDataURL(file); }
  };

  return (
    <div className="page" style={{ paddingBottom: 100 }}>
      <div className="top-bar">
        <button onClick={onBack} style={{ background: 'none', display: 'flex', alignItems: 'center', gap: 6, color: 'var(--ink)', fontSize: 14 }}><Icon name="back" size={20} /> Back</button>
        <h3 style={{ fontFamily: 'Fraunces, serif', fontSize: 18 }}>Edit Profile</h3>
        <div style={{ width: 60 }} />
      </div>

      <div style={{ padding: '24px' }}>
        {/* Photo */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
          <label htmlFor="edit-photo" style={{ cursor: 'pointer' }}>
            <div className="profile-photo-upload" style={{ width: 90, height: 90 }}>
              {form.photo ? <img src={form.photo} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Icon name="camera" size={24} color="var(--sage-dark)" />}
            </div>
          </label>
          <input id="edit-photo" type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto} />
        </div>

        {[['name', 'Full Name', 'text'], ['branch', 'Branch / Department', 'text'], ['year', 'Year', 'text'], ['classSection', 'Class & Section', 'text']].map(([k, label]) => (
          <div className="form-group" key={k}>
            <label className="label">{label}</label>
            <input value={form[k] || ''} onChange={e => set(k, e.target.value)} />
          </div>
        ))}

        <div className="form-group">
          <label className="label">Personality Type</label>
          <div className="radio-group">
            {['Introvert', 'Ambivert', 'Extrovert'].map(p => (
              <div key={p} className={`radio-card ${form.personality === p ? 'selected' : ''}`} onClick={() => set('personality', p)}>{p}</div>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="label">Interests & Hobbies</label>
          <textarea value={form.interests || ''} onChange={e => set('interests', e.target.value)} />
        </div>

        <div className="form-group">
          <label className="label">Part of any club?</label>
          <div className="radio-group">
            {['Yes', 'No'].map(v => (
              <div key={v} className={`radio-card ${form.inClub === (v === 'Yes') ? 'selected' : ''}`} onClick={() => set('inClub', v === 'Yes')} style={{ flex: 'none', minWidth: 80 }}>{v}</div>
            ))}
          </div>
        </div>
        {form.inClub && (
          <div className="form-group">
            <label className="label">Club name(s)</label>
            <input value={form.clubNames || ''} onChange={e => set('clubNames', e.target.value)} />
          </div>
        )}

        <div className="form-group">
          <label className="label">Events participated? <span style={{ color: 'var(--ink-soft)', fontWeight: 400 }}>(optional)</span></label>
          <div className="radio-group">
            {['Yes', 'No'].map(v => (
              <div key={v} className={`radio-card ${form.participatedEvents === (v === 'Yes') ? 'selected' : ''}`} onClick={() => set('participatedEvents', v === 'Yes')} style={{ flex: 'none', minWidth: 80 }}>{v}</div>
            ))}
          </div>
        </div>
        {form.participatedEvents && (
          <div className="form-group">
            <label className="label">Event details</label>
            <input value={form.eventDetails || ''} onChange={e => set('eventDetails', e.target.value)} />
          </div>
        )}

        <div className="form-group">
          <label className="label">Preferred way to interact</label>
          <textarea value={form.preferredInteraction || ''} onChange={e => set('preferredInteraction', e.target.value)} />
        </div>
      </div>

      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: 'var(--warm-white)', padding: '16px 24px', borderTop: '1px solid var(--mist)' }}>
        <button className="btn-primary" onClick={() => onSave(form)}>Save changes</button>
      </div>
    </div>
  );
}

// ─── SEARCH & FILTER PAGE ─────────────────────────────────────────────────────
function SearchPage({ allUsers, currentUser, onViewProfile }) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({ personality: '', year: '', branch: '', inClub: '' });
  const [showFilters, setShowFilters] = useState(false);

  const others = allUsers.filter(u => u.id !== currentUser.id);

  const filtered = others.filter(u => {
    const text = `${u.name} ${u.interests} ${u.branch} ${u.year} ${u.clubNames} ${u.preferredInteraction}`.toLowerCase();
    const q = query.toLowerCase();
    if (q && !text.includes(q)) return false;
    if (filters.personality && u.personality !== filters.personality) return false;
    if (filters.year && u.year !== filters.year) return false;
    if (filters.branch && !u.branch.toLowerCase().includes(filters.branch.toLowerCase())) return false;
    if (filters.inClub === 'yes' && !u.inClub) return false;
    if (filters.inClub === 'no' && u.inClub) return false;
    return true;
  });

  const years = [...new Set(others.map(u => u.year))];
  const setF = (k, v) => setFilters(f => ({ ...f, [k]: f[k] === v ? '' : v }));

  return (
    <div className="page" style={{ paddingBottom: 80 }}>
      <div className="top-bar">
        <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 22, fontWeight: 400 }}>Discover</h2>
        <button onClick={() => setShowFilters(!showFilters)} style={{ background: showFilters ? 'var(--sage-dark)' : 'var(--mist)', color: showFilters ? 'white' : 'var(--ink)', border: 'none', borderRadius: 8, padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500, transition: 'all 0.2s' }}>
          <Icon name="filter" size={14} /> Filters
        </button>
      </div>

      <div style={{ padding: '16px 20px 0' }}>
        <div className="search-bar" style={{ marginBottom: 12 }}>
          <Icon name="search" size={18} color="var(--ink-soft)" />
          <input placeholder="Search by name, interest, branch…" value={query} onChange={e => setQuery(e.target.value)} />
          {query && <button onClick={() => setQuery('')} style={{ background: 'none', color: 'var(--ink-soft)' }}><Icon name="x" size={16} /></button>}
        </div>

        {showFilters && (
          <div style={{ background: 'var(--warm-white)', borderRadius: 12, padding: '16px', marginBottom: 12, border: '1px solid var(--mist)', animation: 'fadeUp 0.3s ease' }}>
            <div style={{ marginBottom: 12 }}>
              <p className="label" style={{ marginBottom: 8 }}>Personality</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['Introvert', 'Ambivert', 'Extrovert'].map(p => (
                  <button key={p} className={`filter-chip ${filters.personality === p ? 'active' : ''}`} onClick={() => setF('personality', p)}>{p}</button>
                ))}
              </div>
            </div>
            <div style={{ marginBottom: 12 }}>
              <p className="label" style={{ marginBottom: 8 }}>Year</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {years.map(y => <button key={y} className={`filter-chip ${filters.year === y ? 'active' : ''}`} onClick={() => setF('year', y)}>{y}</button>)}
              </div>
            </div>
            <div style={{ marginBottom: 12 }}>
              <p className="label" style={{ marginBottom: 8 }}>In a Club?</p>
              <div style={{ display: 'flex', gap: 8 }}>
                {['yes', 'no'].map(v => <button key={v} className={`filter-chip ${filters.inClub === v ? 'active' : ''}`} onClick={() => setF('inClub', v)} style={{ textTransform: 'capitalize' }}>{v}</button>)}
              </div>
            </div>
            <button onClick={() => setFilters({ personality: '', year: '', branch: '', inClub: '' })} style={{ background: 'none', color: 'var(--ink-soft)', fontSize: 13, border: 'none', textDecoration: 'underline' }}>Clear all filters</button>
          </div>
        )}

        <p style={{ fontSize: 13, color: 'var(--ink-soft)', marginBottom: 12 }}>{filtered.length} profile{filtered.length !== 1 ? 's' : ''} found</p>
      </div>

      <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: 40 }}>🔍</div>
            <h3>No profiles found</h3>
            <p style={{ fontSize: 14 }}>Try different keywords or clear filters</p>
          </div>
        ) : filtered.map(u => (
          <div key={u.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', cursor: 'pointer' }} onClick={() => onViewProfile(u)}>
            <Avatar profile={u} size={50} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                <span style={{ fontFamily: 'Fraunces, serif', fontSize: 15, fontWeight: 500 }}>{u.name}</span>
                <span className={`personality-badge ${getPersonalityClass(u.personality)}`} style={{ fontSize: 10 }}>{u.personality}</span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--ink-soft)', marginBottom: 4 }}>{u.branch} · {u.year}</p>
              <p style={{ fontSize: 12, color: 'var(--ink-soft)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.interests}</p>
            </div>
            <div className="match-score" style={{ flexShrink: 0 }}>
              <Icon name="star" size={11} color="var(--amber)" />
              {computeMatch({ interests: '', ...u }, u)}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── CHAT LIST PAGE ────────────────────────────────────────────────────────────
function ChatListPage({ currentUser, allUsers, connections, pendingIn, onAccept, onDecline, onOpenChat }) {
  const connected = allUsers.filter(u => connections[u.id] === 'connected');
  const incoming = allUsers.filter(u => pendingIn.includes(u.id));

  return (
    <div className="page" style={{ paddingBottom: 80 }}>
      <div className="top-bar">
        <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 22, fontWeight: 400 }}>Messages</h2>
        {incoming.length > 0 && <span className="requests-badge">{incoming.length}</span>}
      </div>

      {incoming.length > 0 && (
        <div style={{ padding: '16px 20px 0' }}>
          <p style={{ fontFamily: 'Fraunces, serif', fontSize: 16, marginBottom: 10 }}>Connection Requests</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {incoming.map(u => (
              <div key={u.id} className="card" style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                <Avatar profile={u} size={46} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontFamily: 'Fraunces, serif', fontSize: 15, fontWeight: 500, marginBottom: 2 }}>{u.name}</p>
                  <p style={{ fontSize: 12, color: 'var(--ink-soft)' }}>{u.branch} · {u.year}</p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => onDecline(u.id)} style={{ background: 'var(--mist)', border: 'none', borderRadius: '50%', width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="x" size={16} color="var(--ink-soft)" />
                  </button>
                  <button onClick={() => onAccept(u.id)} style={{ background: 'var(--sage-dark)', border: 'none', borderRadius: '50%', width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="check" size={16} color="white" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div style={{ borderBottom: '1px solid var(--mist)', margin: '16px 0' }} />
        </div>
      )}

      <div style={{ padding: incoming.length > 0 ? '0 20px' : '16px 20px 0' }}>
        <p style={{ fontFamily: 'Fraunces, serif', fontSize: 16, marginBottom: 10 }}>Chats</p>
        {connected.length === 0 ? (
          <div className="empty-state" style={{ paddingTop: 40 }}>
            <div style={{ fontSize: 40 }}>💬</div>
            <h3>No chats yet</h3>
            <p style={{ fontSize: 14 }}>Connect with people to start chatting</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {connected.map(u => (
              <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 4px', cursor: 'pointer', borderBottom: '1px solid var(--mist)' }} onClick={() => onOpenChat(u)}>
                <Avatar profile={u} size={48} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontFamily: 'Fraunces, serif', fontSize: 15, fontWeight: 500, marginBottom: 2 }}>{u.name}</p>
                  <p style={{ fontSize: 13, color: 'var(--ink-soft)' }}>Tap to chat</p>
                </div>
                <Icon name="chat" size={16} color="var(--sage-dark)" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── CHAT PAGE ────────────────────────────────────────────────────────────────
function ChatPage({ currentUser, partner, onBack }) {
  const [msgs, setMsgs] = useState([
    { id: 1, from: partner.id, text: `Hey ${currentUser.name.split(' ')[0]}! Happy we connected 😊`, ts: 1 - 60000 },
  ]);
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);

  const send = () => {
    if (!input.trim()) return;
    setMsgs(m => [...m, { id: Date.now(), from: currentUser.id, text: input.trim(), ts: Date.now() }]);
    setInput('');
    // Simulate reply
    const replies = ["That sounds really interesting!", "I'd love to hear more about that 😊", "Same here! We should meet sometime.", "Wow, didn't know that about you!", "Cool! I'm into that too."];
    setTimeout(() => {
      setMsgs(m => [...m, { id: Date.now() + 1, from: partner.id, text: replies[Math.floor(Math.random() * replies.length)], ts: Date.now() }]);
    }, 1200);
  };

  const fmt = (ts) => {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="page" style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <div className="top-bar" style={{ gap: 12 }}>
        <button onClick={onBack} style={{ background: 'none', display: 'flex', alignItems: 'center', color: 'var(--ink)' }}>
          <Icon name="back" size={22} />
        </button>
        <Avatar profile={partner} size={38} />
        <div style={{ flex: 1 }}>
          <p style={{ fontFamily: 'Fraunces, serif', fontSize: 16, fontWeight: 500 }}>{partner.name}</p>
          <p style={{ fontSize: 12, color: 'var(--ink-soft)' }}>{partner.branch} · {partner.year}</p>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: 8, background: 'linear-gradient(180deg, var(--cream), var(--warm-white))' }}>
        {msgs.map(m => (
          <div key={m.id} style={{ display: 'flex', flexDirection: 'column', alignItems: m.from === currentUser.id ? 'flex-end' : 'flex-start' }}>
            <div className={`chat-bubble ${m.from === currentUser.id ? 'sent' : 'recv'}`}>
              {m.text}
            </div>
            <span style={{ fontSize: 10, color: 'var(--ink-soft)', margin: '2px 4px' }}>{fmt(m.ts)}</span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div style={{ background: 'var(--warm-white)', padding: '12px 16px', borderTop: '1px solid var(--mist)', display: 'flex', gap: 10, alignItems: 'flex-end', paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
        <textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Type a message…"
          style={{ flex: 1, minHeight: 44, maxHeight: 120, resize: 'none', borderRadius: 22, padding: '10px 16px', fontSize: 14 }}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
        />
        <button onClick={send} style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--sage-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon name="send" size={18} color="white" />
        </button>
      </div>
    </div>
  );
}

// ─── SETTINGS PAGE ────────────────────────────────────────────────────────────
function SettingsPage({ currentUser, blockedIds, allUsers, onUnblock, onLogout }) {
  const blocked = allUsers.filter(u => blockedIds.includes(u.id));

  return (
    <div className="page" style={{ paddingBottom: 80 }}>
      <div className="top-bar">
        <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: 22, fontWeight: 400 }}>Settings</h2>
      </div>

      <div style={{ padding: '20px' }}>
        <div className="card" style={{ padding: '20px', marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <Avatar profile={currentUser} size={56} />
            <div>
              <p style={{ fontFamily: 'Fraunces, serif', fontSize: 17, fontWeight: 500 }}>{currentUser.name}</p>
              <p style={{ fontSize: 13, color: 'var(--ink-soft)' }}>{currentUser.email}</p>
              <p style={{ fontSize: 12, color: 'var(--sage-dark)', marginTop: 2 }}>{currentUser.college}</p>
            </div>
          </div>
        </div>

        <div className="card" style={{ overflow: 'hidden', marginBottom: 20 }}>
          {[
            { icon: 'shield', label: 'Privacy', sub: 'Your profile is only visible to your college' },
            { icon: 'bell', label: 'Notifications', sub: 'Manage alerts' },
          ].map((item, i) => (
            <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 18px', borderBottom: i === 0 ? '1px solid var(--mist)' : 'none' }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--mist)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={item.icon} size={17} color="var(--sage-dark)" />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 14, fontWeight: 500 }}>{item.label}</p>
                <p style={{ fontSize: 12, color: 'var(--ink-soft)' }}>{item.sub}</p>
              </div>
              <span style={{ color: 'var(--ink-soft)', fontSize: 18 }}>›</span>
            </div>
          ))}
        </div>

        {blocked.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <p style={{ fontFamily: 'Fraunces, serif', fontSize: 16, marginBottom: 10 }}>Blocked users</p>
            <div className="card" style={{ overflow: 'hidden' }}>
              {blocked.map((u, i) => (
                <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderBottom: i < blocked.length - 1 ? '1px solid var(--mist)' : 'none' }}>
                  <Avatar profile={u} size={40} />
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 14, fontWeight: 500 }}>{u.name}</p>
                    <p style={{ fontSize: 12, color: 'var(--ink-soft)' }}>{u.branch}</p>
                  </div>
                  <button className="blocked-tag" onClick={() => onUnblock(u.id)}>Unblock</button>
                </div>
              ))}
            </div>
          </div>
        )}

        <button onClick={onLogout} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '16px 18px', background: '#fde8e8', border: 'none', borderRadius: 12, color: '#c44', fontFamily: 'DM Sans', fontSize: 15, fontWeight: 500 }}>
          <Icon name="logout" size={18} color="#c44" /> Sign out
        </button>
      </div>
    </div>
  );
}

// ─── NAV BAR ─────────────────────────────────────────────────────────────────
function NavBar({ tab, setTab, pendingIn }) {
  const items = [
    { id: 'home', label: 'Home', icon: 'home' },
    { id: 'search', label: 'Discover', icon: 'search' },
    { id: 'chat', label: 'Messages', icon: 'chat' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
  ];
  return (
    <div className="nav-bar">
      {items.map(it => (
        <button key={it.id} className={`nav-item ${tab === it.id ? 'active' : ''}`} onClick={() => setTab(it.id)}>
          <div style={{ position: 'relative' }}>
            <Icon name={it.icon} size={22} color={tab === it.id ? 'var(--sage-dark)' : 'var(--ink-soft)'} />
            {it.id === 'chat' && pendingIn.length > 0 && (
              <div className="notification-dot" style={{ position: 'absolute', top: -2, right: -2 }} />
            )}
          </div>
          {it.label}
        </button>
      ))}
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const auth = getAuth(app);
  const [screen, setScreen] = useState('landing'); // landing | auth | otp | setup | main
  const [authMode, setAuthMode] = useState('signup');
  const [authEmail, setAuthEmail] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]);

  const fetchAllUsers = async () => {
    try {
      const snapshot = await getDocs(collection(db, "users"));
      const users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAllUsers(users);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchAllUsers();
  }, []);
  const [tab, setTab] = useState('home');
  const [viewingProfile, setViewingProfile] = useState(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [chattingWith, setChattingWith] = useState(null);
  const [likedIds, setLikedIds] = useState([]);
  const [connections, setConnections] = useState({}); // id -> 'pending' | 'connected'
  const [pendingIn, setPendingIn] = useState(['u3', 'u5']); // incoming from seeds
  const [blockedIds, setBlockedIds] = useState([]);
  const pendingOut = Object.entries(connections).filter(([,v]) => v === 'pending').map(([k]) => k);

  const handleAuth = (mode) => { setAuthMode(mode); setScreen('auth'); };
  const handleOTP = async (email, pwd, mode) => {

  try {

    if (mode === 'signup') {

      await createUserWithEmailAndPassword(
        auth,
        email,
        pwd
      );

      setAuthEmail(email);

      setScreen('setup');

    } else {

      await signInWithEmailAndPassword(
        auth,
        email,
        pwd
      );

      const usersRef = collection(db, "users");

      const q = query(
        usersRef,
        where("email", "==", email)
      );

      const snapshot = await getDocs(q);

      console.log("🔍 LOGIN: Firestore query done. Empty?", snapshot.empty);

    if (snapshot.empty) {

      // No profile exists in Firestore — this means signup didn't save properly
      console.log("❌ LOGIN: No profile found in Firestore for", email);
      setAuthEmail(email);
      setScreen('setup');

} else {

  const docSnap = snapshot.docs[0];
  const userData = { id: docSnap.id, ...docSnap.data() };
  console.log("✅ LOGIN: Profile found:", userData);

  // Check profile completeness
  if (
    !userData.name ||
    !userData.interests ||
    !userData.preferredInteraction
  ) {
    console.log("⚠️ LOGIN: Profile incomplete, going to setup");
    setAuthEmail(email);
    setCurrentUser(userData);
    setScreen('setup');

    } else {

      console.log("🚀 LOGIN: Profile complete, going to main");
      // Fully completed profile
      setCurrentUser(userData);
      await fetchAllUsers(); // refetch all users fresh from Firestore
      setScreen('main');
    }
  }
  }
 
  } catch (error) {

    console.log(error);

    alert(error.message);
  }
};

const handleSetupComplete = async (profile) => {
    setCurrentUser(profile);
    await fetchAllUsers(); // refetch fresh from Firestore so all accounts show up
    setScreen('main');
  };

  const handleLike = (id) => {
    setLikedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleConnect = (id) => {
    setConnections(prev => ({ ...prev, [id]: 'pending' }));
  };

  const handleAccept = (id) => {
    setConnections(prev => ({ ...prev, [id]: 'connected' }));
    setPendingIn(prev => prev.filter(i => i !== id));
  };

  const handleDecline = (id) => {
    setPendingIn(prev => prev.filter(i => i !== id));
  };

  const handleBlock = (id) => {
    setBlockedIds(prev => [...prev, id]);
    setViewingProfile(null);
  };

  const handleUnblock = (id) => {
    setBlockedIds(prev => prev.filter(i => i !== id));
  };

  const handleReport = (_id) => {
    alert('Report submitted. Our team will review this profile.');
  };

  const handleSaveEdit = (updated) => {
    setCurrentUser(updated);
    setAllUsers(prev => prev.map(u => u.id === updated.id ? updated : u));
    setEditingProfile(false);
  };

  const visibleUsers = allUsers.filter(u => !blockedIds.includes(u.id));

  // Chat screen
  if (chattingWith) {
    return (
      <>
        <GlobalStyles />
        <ChatPage currentUser={currentUser} partner={chattingWith} onBack={() => setChattingWith(null)} />
      </>
    );
  }

  // Screens before main
  if (screen === 'landing') return <><GlobalStyles /><LandingPage onAuth={handleAuth} /></>;
  if (screen === 'auth') return <><GlobalStyles /><AuthPage mode={authMode} onOTP={handleOTP} onSwitchMode={() => setAuthMode(m => m === 'signup' ? 'login' : 'signup')} /></>;
  if (screen === 'setup') return <><GlobalStyles /><ProfileSetupPage email={authEmail} onComplete={handleSetupComplete} /></>;

  // Main app
  return (
    <>
      <GlobalStyles />
      <div style={{ maxWidth: 480, margin: '0 auto', position: 'relative', minHeight: '100vh' }}>
        {editingProfile && currentUser ? (
          <EditProfilePage profile={currentUser} onSave={handleSaveEdit} onBack={() => setEditingProfile(false)} />
        ) : viewingProfile ? (
          <ProfilePage
            profile={viewingProfile}
            currentUser={currentUser}
            onBack={() => setViewingProfile(null)}
            onEdit={() => { setEditingProfile(true); setViewingProfile(null); }}
            onLike={handleLike}
            onConnect={handleConnect}
            isLiked={likedIds.includes(viewingProfile.id)}
            connectionStatus={connections[viewingProfile.id]}
            isPending={pendingOut.includes(viewingProfile.id)}
            onBlock={handleBlock}
            onReport={handleReport}
            onChat={(u) => { setViewingProfile(null); setChattingWith(u); }}
            isOwnProfile={viewingProfile.id === currentUser?.id}
          />
        ) : (
          <>
            {tab === 'home' && currentUser && (
              <HomePage currentUser={currentUser} allUsers={visibleUsers}
                onViewProfile={setViewingProfile} onLike={handleLike} onConnect={handleConnect}
                likedIds={likedIds} connections={connections} pendingOut={pendingOut}
              />
            )}
            {tab === 'search' && currentUser && (
              <SearchPage allUsers={visibleUsers} currentUser={currentUser} onViewProfile={setViewingProfile} />
            )}
            {tab === 'chat' && currentUser && (
              <ChatListPage currentUser={currentUser} allUsers={visibleUsers} connections={connections}
                pendingIn={pendingIn} onAccept={handleAccept} onDecline={handleDecline}
                onOpenChat={(u) => setChattingWith(u)}
              />
            )}
            {tab === 'settings' && currentUser && (
              <SettingsPage currentUser={currentUser} blockedIds={blockedIds} allUsers={allUsers}
                onUnblock={handleUnblock} onLogout={() => { setScreen('landing'); setCurrentUser(null); setTab('home'); }}
              />
            )}
            <NavBar tab={tab} setTab={setTab} pendingIn={pendingIn} />
          </>
        )}
      </div>
    </>
  );
}