import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Trophy, Play, Pause, RotateCcw, Undo2, Edit3, Trash2, Plus, Check, X,
  Users, Calendar, Clock, Share2, Copy, Download, Printer, Volume2, VolumeX,
  Sun, Moon, Palette, Eye, EyeOff, LogOut, Shield, Activity, BarChart3, Award,
  Settings, HelpCircle, Tv, Radio, CloudRain, Zap, ChevronRight, ChevronDown,
  RefreshCw, AlertTriangle, Lock, User
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, deleteDoc, onSnapshot, collection } from 'firebase/firestore';

// ============================================================================
// 1. BRANDING, SAFE FIREBASE INITIALIZATION & 4 STADIUM THEMES
// ============================================================================
const APP_NAME = 'Tech Explorers Live Cricket Scorer';
const APP_SHORT = 'Tech Explorers';
const DEVELOPER_NAME = 'Umair Ahmad Choudhary';

let fbApp = null;
let fbAuth = null;
let fbDb = null;
const fbAppId = typeof __app_id !== 'undefined' && __app_id ? __app_id : 'tech-explorers-cricket-2026';

try {
  if (typeof __firebase_config !== 'undefined' && __firebase_config) {
    const cfg = typeof __firebase_config === 'string' ? JSON.parse(__firebase_config) : __firebase_config;
    if (cfg && cfg.apiKey) {
      fbApp = initializeApp(cfg);
      fbAuth = getAuth(fbApp);
      fbDb = getFirestore(fbApp);
    }
  }
} catch (e) {
  fbApp = null;
  fbAuth = null;
  fbDb = null;
}

const THEMES = {
  daylightPitch: {
    id: 'daylightPitch',
    name: 'Daylight Pitch',
    isDark: false,
    swatch: '#047857',
    pageBg: 'bg-slate-50',
    sidebarBg: 'bg-white',
    headerBg: 'bg-white/95',
    cardBg: 'bg-white',
    cardSubBg: 'bg-slate-50',
    heroBg: 'bg-gradient-to-br from-emerald-50 via-white to-slate-100 border-emerald-200',
    border: 'border-slate-200',
    borderStrong: 'border-slate-300',
    textMain: 'text-slate-900',
    textSub: 'text-slate-700',
    textMuted: 'text-slate-500',
    inputBg: 'bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-emerald-600 focus:outline-none',
    accentBg: 'bg-emerald-700 hover:bg-emerald-800 text-white',
    accentText: 'text-emerald-700',
    accentSoft: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    btnSecondary: 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200',
    svgText: '#334155',
    svgGrid: '#e2e8f0',
  },
  stadiumNavy: {
    id: 'stadiumNavy',
    name: 'Stadium Navy',
    isDark: true,
    swatch: '#10b981',
    pageBg: 'bg-[#071120]',
    sidebarBg: 'bg-[#0b192e]',
    headerBg: 'bg-[#0b192e]/95',
    cardBg: 'bg-[#0f213b]',
    cardSubBg: 'bg-[#0a1628]',
    heroBg: 'bg-gradient-to-br from-[#0e2a3a] via-[#0f213b] to-[#0a1628] border-emerald-500/30',
    border: 'border-slate-800',
    borderStrong: 'border-slate-700',
    textMain: 'text-white',
    textSub: 'text-slate-200',
    textMuted: 'text-slate-400',
    inputBg: 'bg-[#081324] border-slate-700 text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none',
    accentBg: 'bg-emerald-600 hover:bg-emerald-500 text-white',
    accentText: 'text-emerald-400',
    accentSoft: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    btnSecondary: 'bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700',
    svgText: '#cbd5e1',
    svgGrid: '#1e293b',
  },
  midnightGold: {
    id: 'midnightGold',
    name: 'Midnight Gold',
    isDark: true,
    swatch: '#f59e0b',
    pageBg: 'bg-zinc-950',
    sidebarBg: 'bg-zinc-900',
    headerBg: 'bg-zinc-900/95',
    cardBg: 'bg-zinc-900',
    cardSubBg: 'bg-zinc-950',
    heroBg: 'bg-gradient-to-br from-amber-950/50 via-zinc-900 to-zinc-950 border-amber-500/30',
    border: 'border-zinc-800',
    borderStrong: 'border-zinc-700',
    textMain: 'text-zinc-50',
    textSub: 'text-zinc-200',
    textMuted: 'text-zinc-400',
    inputBg: 'bg-zinc-950 border-zinc-700 text-zinc-100 placeholder-zinc-500 focus:border-amber-500 focus:outline-none',
    accentBg: 'bg-amber-500 hover:bg-amber-400 text-zinc-950',
    accentText: 'text-amber-400',
    accentSoft: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    btnSecondary: 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700',
    svgText: '#d4d4d8',
    svgGrid: '#27272a',
  },
  oceanBroadcast: {
    id: 'oceanBroadcast',
    name: 'Ocean Broadcast',
    isDark: true,
    swatch: '#0ea5e9',
    pageBg: 'bg-[#041524]',
    sidebarBg: 'bg-[#072036]',
    headerBg: 'bg-[#072036]/95',
    cardBg: 'bg-[#0a2942]',
    cardSubBg: 'bg-[#061c2e]',
    heroBg: 'bg-gradient-to-br from-sky-950 via-[#0a2942] to-[#041524] border-sky-500/30',
    border: 'border-sky-900/60',
    borderStrong: 'border-sky-800',
    textMain: 'text-sky-50',
    textSub: 'text-sky-100',
    textMuted: 'text-sky-300/70',
    inputBg: 'bg-[#051829] border-sky-800 text-sky-50 placeholder-sky-400/50 focus:border-sky-400 focus:outline-none',
    accentBg: 'bg-sky-500 hover:bg-sky-400 text-slate-950',
    accentText: 'text-sky-400',
    accentSoft: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    btnSecondary: 'bg-sky-950 hover:bg-sky-900 text-sky-100 border border-sky-800',
    svgText: '#bae6fd',
    svgGrid: '#0c4a6e',
  },
};

const FORMAT_PRESETS = {
  T10: { overs: 10, maxOversPerBowler: 2, powerplayOvers: 3, ballsPerOver: 6, playersPerTeam: 11, ballType: 'Tape Ball' },
  T20: { overs: 20, maxOversPerBowler: 4, powerplayOvers: 6, ballsPerOver: 6, playersPerTeam: 11, ballType: 'Leather Ball' },
  ODI: { overs: 50, maxOversPerBowler: 10, powerplayOvers: 10, ballsPerOver: 6, playersPerTeam: 11, ballType: 'Leather Ball' },
  'Tape Ball': { overs: 8, maxOversPerBowler: 2, powerplayOvers: 2, ballsPerOver: 6, playersPerTeam: 11, ballType: 'Tape Ball' },
  Custom: { overs: 12, maxOversPerBowler: 3, powerplayOvers: 3, ballsPerOver: 6, playersPerTeam: 11, ballType: 'Tennis Ball' },
};

const ROLES = ['Batter', 'Bowler', 'All-rounder', 'Wicketkeeper'];
const BAT_STYLES = ['Right-hand', 'Left-hand'];
const BOWL_STYLES = [
  'Right-arm Fast', 'Left-arm Fast', 'Right-arm Medium', 'Left-arm Medium',
  'Off Spin', 'Leg Spin', 'Left-arm Orthodox', 'Other'
];
const DISMISSAL_TYPES = [
  'Bowled', 'Caught', 'Caught and Bowled', 'LBW', 'Stumped', 'Run Out',
  'Hit Wicket', 'Retired Hurt', 'Retired Out', 'Obstructing the Field',
  'Timed Out', 'Hit the Ball Twice'
];
const BOWLER_WICKET_TYPES = new Set(['Bowled', 'Caught', 'Caught and Bowled', 'LBW', 'Stumped', 'Hit Wicket']);
const FREE_HIT_LEGAL_WICKETS = new Set(['Run Out', 'Obstructing the Field', 'Hit the Ball Twice']);

const SHOT_ZONES = [
  { id: 'straight', label: 'Straight', angle: -90 },
  { id: 'extra_cover', label: 'Cover', angle: -45 },
  { id: 'point', label: 'Point', angle: 0 },
  { id: 'third_man', label: 'Third Man', angle: 45 },
  { id: 'fine_leg', label: 'Fine Leg', angle: 135 },
  { id: 'square_leg', label: 'Sq Leg', angle: 180 },
  { id: 'mid_wicket', label: 'Mid Wkt', angle: -135 },
  { id: 'long_on', label: 'Long On', angle: -115 },
];

const PITCH_ZONES = [
  { id: 'yorker', label: 'Yorker', y: 42 },
  { id: 'full', label: 'Full', y: 78 },
  { id: 'good', label: 'Good', y: 118 },
  { id: 'short', label: 'Short', y: 158 },
];

// ============================================================================
// 2. UTILITIES, DYNAMIC PKT AUTH (DDMM / HHMM) & WEB AUDIO STADIUM SFX
// ============================================================================
function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TM';
  if (parts.length === 1) return parts[0].slice(0, 3).toUpperCase();
  return parts.map(p => p[0]).join('').slice(0, 3).toUpperCase();
}

function formatOvers(legalBalls = 0, bpo = 6) {
  const safeBpo = bpo > 0 ? bpo : 6;
  return `${Math.floor(legalBalls / safeBpo)}.${legalBalls % safeBpo}`;
}

/**
 * Formats a Date in Pakistani Standard Time (Asia/Karachi) as DDMM (e.g., 2911 for 29 Nov).
 */
function formatPKTDateDDMM(dateObj) {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Karachi',
      day: '2-digit',
      month: '2-digit',
    }).formatToParts(dateObj);
    const day = parts.find(p => p.type === 'day')?.value || '';
    const month = parts.find(p => p.type === 'month')?.value || '';
    if (day && month) return `${day}${month}`;
  } catch (e) {
    // Fallback below
  }
  const pkt = new Date(dateObj.getTime() + (dateObj.getTimezoneOffset() + 300) * 60000);
  return `${String(pkt.getDate()).padStart(2, '0')}${String(pkt.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * Formats a Date in Pakistani Standard Time (Asia/Karachi) as 24-hour HHMM (e.g., 0009, 2212).
 */
function formatPKTTimeHHMM(dateObj) {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Karachi',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(dateObj);
    let hour = parts.find(p => p.type === 'hour')?.value || '';
    const minute = parts.find(p => p.type === 'minute')?.value || '';
    if (hour === '24') hour = '00';
    if (hour && minute) return `${hour}${minute}`;
  } catch (e) {
    // Fallback below
  }
  const pkt = new Date(dateObj.getTime() + (dateObj.getTimezoneOffset() + 300) * 60000);
  return `${String(pkt.getHours()).padStart(2, '0')}${String(pkt.getMinutes()).padStart(2, '0')}`;
}

/**
 * Validates User ID (PKT DDMM) and Password (PKT 24h HHMM) with a 1-minute grace window.
 */
function validatePKTCredentials(userIdInput, passwordInput) {
  const now = new Date();
  const prevMinute = new Date(now.getTime() - 60000);
  const validUserIds = [formatPKTDateDDMM(now), formatPKTDateDDMM(prevMinute)];
  const validPasswords = [formatPKTTimeHHMM(now), formatPKTTimeHHMM(prevMinute)];
  return validUserIds.includes(userIdInput.trim()) && validPasswords.includes(passwordInput.trim());
}

function createQuickSquad(teamName, count = 11) {
  const short = getInitials(teamName || 'Team');
  const safeCount = Math.max(2, Math.min(15, Number(count) || 11));
  return Array.from({ length: safeCount }, (_, i) => ({
    id: uid('pl'),
    name: `${short} Player ${i + 1}`,
    jersey: String(i + 1),
    role: i === 0 ? 'Wicketkeeper' : i < 5 ? 'Batter' : i < 7 ? 'All-rounder' : 'Bowler',
    battingStyle: i % 3 === 0 ? 'Left-hand' : 'Right-hand',
    bowlingStyle: i % 2 === 0 ? 'Right-arm Medium' : 'Off Spin',
    isCaptain: i === 0,
    isWicketkeeper: i === 1,
  }));
}

function playStadiumSfx(type, muted) {
  if (muted) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const beep = (freq, start, dur, wave = 'triangle', vol = 0.12) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now + start);
      gain.gain.setValueAtTime(vol, now + start);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + dur);
    };
    if (type === 'four') { beep(523, 0, 0.14); beep(659, 0.12, 0.22); }
    else if (type === 'six') { beep(523, 0, 0.12); beep(659, 0.1, 0.12); beep(784, 0.2, 0.14); beep(1046, 0.32, 0.3); }
    else if (type === 'wicket') { beep(340, 0, 0.18, 'sawtooth', 0.1); beep(210, 0.16, 0.3, 'sawtooth', 0.1); }
    else if (type === 'milestone') { beep(587, 0, 0.12); beep(740, 0.12, 0.12); beep(880, 0.24, 0.15); beep(1174, 0.38, 0.35); }
  } catch (e) {
    // Audio playback unavailable
  }
}

// ============================================================================
// 3. EVENT-SOURCED BALL-BY-BALL CRICKET SCORING ENGINE
// ============================================================================
function getBallLabel(d) {
  if (d.isDeadBall) return 'DB';
  if (d.isWicket) return d.runsOffBat > 0 ? `${d.runsOffBat}+W` : 'W';
  if (d.extraType === 'wide') return d.extraRuns > 0 ? `${d.extraRuns + 1}WD` : 'WD';
  if (d.extraType === 'noball') {
    const r = (d.runsOffBat || 0) + (d.extraRuns || 0);
    return r > 0 ? `${r}NB` : 'NB';
  }
  if (d.extraType === 'bye') return `${d.extraRuns}B`;
  if (d.extraType === 'legbye') return `${d.extraRuns}LB`;
  if (d.extraType === 'penalty') return `P${d.extraRuns}`;
  return String(d.runsOffBat || 0);
}

function generateAutoCommentary(d, strikerName, bowlerName, fielderName) {
  if (d.isDeadBall) return 'Dead ball signaled by the umpire.';
  if (d.isWicket) {
    if (d.dismissalType === 'Bowled') return `WICKET! ${bowlerName} cleans up ${strikerName}!`;
    if (d.dismissalType === 'Caught') return `WICKET! ${strikerName} caught by ${fielderName || 'fielder'} off ${bowlerName}.`;
    if (d.dismissalType === 'Caught and Bowled') return `WICKET! Sharp return catch by ${bowlerName} to dismiss ${strikerName}!`;
    if (d.dismissalType === 'LBW') return `WICKET! Plumb LBW! ${bowlerName} traps ${strikerName} in front.`;
    if (d.dismissalType === 'Stumped') return `WICKET! Quick glovework by ${fielderName || 'keeper'}! ${strikerName} stumped off ${bowlerName}.`;
    if (d.dismissalType === 'Run Out') return `WICKET! Direct hit! Run out by ${fielderName || 'fielder'}.`;
    if (d.dismissalType === 'Retired Hurt') return `${strikerName} retires hurt and walks off.`;
    return `WICKET! ${strikerName} is out (${d.dismissalType}).`;
  }
  if (d.extraType === 'wide') return `Wide ball from ${bowlerName}.${d.extraRuns > 0 ? ` Plus ${d.extraRuns} run(s).` : ''}`;
  if (d.extraType === 'noball') return `No ball! Free hit coming up. ${(d.runsOffBat || 0) + (d.extraRuns || 0)} extra run(s).`;
  if (d.extraType === 'bye') return `${d.extraRuns} bye(s) taken.`;
  if (d.extraType === 'legbye') return `${d.extraRuns} leg bye(s) taken.`;
  if (d.extraType === 'penalty') return `${d.extraRuns} penalty runs awarded to the batting side.`;
  if (d.runsOffBat === 6) return `SIX! Massive strike by ${strikerName} off ${bowlerName}!`;
  if (d.runsOffBat === 4) return `FOUR! Crisp boundary from ${strikerName}!`;
  if (d.runsOffBat === 0) return `Dot ball. Tight delivery from ${bowlerName}.`;
  return `${d.runsOffBat} run${d.runsOffBat > 1 ? 's' : ''} taken by ${strikerName}.`;
}

function computeInningsState(innings, battingTeam, bowlingTeam, settings, targetScore = null) {
  if (!innings || !battingTeam || !bowlingTeam) return null;
  const bpo = settings?.ballsPerOver || 6;
  const isSuperOver = Boolean(innings.isSuperOver);
  const maxOvers = isSuperOver ? 1 : (innings.revisedOvers || settings?.overs || 20);
  const maxWickets = isSuperOver ? 2 : Math.max(1, (battingTeam.players?.length || 11) - 1);
  const target = innings.revisedTarget || targetScore;

  const batters = {};
  (battingTeam.players || []).forEach((p, idx) => {
    batters[p.id] = {
      id: p.id, name: p.name, role: p.role, order: idx,
      runs: 0, balls: 0, fours: 0, sixes: 0, dots: 0,
      isOut: false, status: 'did_not_bat', dismissalText: '',
    };
  });

  const bowlers = {};
  (bowlingTeam.players || []).forEach((p, idx) => {
    bowlers[p.id] = {
      id: p.id, name: p.name, order: idx,
      legalBalls: 0, maidens: 0, runsConceded: 0, wickets: 0,
      wides: 0, noBalls: 0, dots: 0, fours: 0, sixes: 0,
    };
  });

  let strikerId = innings.opener1Id || battingTeam.players?.[0]?.id || '';
  let nonStrikerId = innings.opener2Id || battingTeam.players?.[1]?.id || '';
  let currentBowlerId = innings.openingBowlerId || bowlingTeam.players?.[0]?.id || '';

  if (batters[strikerId]) batters[strikerId].status = 'batting';
  if (batters[nonStrikerId]) batters[nonStrikerId].status = 'batting';

  let totalRuns = 0;
  let wickets = 0;
  let totalLegalBalls = 0;
  let isFreeHit = false;
  let needsNewBowler = false;
  let needsNewBatter = false;
  let lastOverBowlerId = null;
  let consecutiveWickets = 0;

  const extras = { wides: 0, noBalls: 0, byes: 0, legByes: 0, penalty: 0, total: 0 };
  const fallOfWickets = [];
  const partnerships = [];
  let currentPartnership = {
    batter1Id: strikerId, batter2Id: nonStrikerId,
    batter1Name: batters[strikerId]?.name || '', batter2Name: batters[nonStrikerId]?.name || '',
    runs: 0, balls: 0, isCurrent: true,
  };

  const oversList = [];
  let activeOver = { overNumber: 1, bowlerId: currentBowlerId, balls: [], runsInOver: 0, legalBallsInOver: 0 };
  const h2h = {};
  const wagonWheelShots = [];
  const pitchMapBalls = [];
  const wormPoints = [{ over: 0, runs: 0 }];

  const deliveries = innings.deliveries || [];

  for (let i = 0; i < deliveries.length; i++) {
    const d = deliveries[i];
    if (d.isDeadBall) continue;

    const batId = d.strikerId || strikerId;
    const bwId = d.bowlerId || currentBowlerId;
    currentBowlerId = bwId;
    needsNewBowler = false;

    const batter = batters[batId];
    const bowler = bowlers[bwId];
    if (batter && batter.status === 'did_not_bat') batter.status = 'batting';

    if (!h2h[batId]) h2h[batId] = {};
    if (!h2h[batId][bwId]) h2h[batId][bwId] = { runs: 0, balls: 0, fours: 0, sixes: 0, dots: 0, dismissals: 0 };
    const pair = h2h[batId][bwId];

    const isWide = d.extraType === 'wide';
    const isNoBall = d.extraType === 'noball';
    const isBye = d.extraType === 'bye';
    const isLegBye = d.extraType === 'legbye';
    const isPenalty = d.extraType === 'penalty';
    const isLegal = !isWide && !isNoBall && !isPenalty;

    const runsBat = d.runsOffBat || 0;
    const extraR = d.extraRuns || 0;
    let deliveryTotalRuns = 0;
    let bowlerRuns = 0;

    if (isWide) {
      const wdTotal = (settings?.wideRuns || 1) + extraR;
      extras.wides += wdTotal;
      extras.total += wdTotal;
      deliveryTotalRuns = wdTotal;
      bowlerRuns = wdTotal;
      if (bowler) bowler.wides += 1;
    } else if (isNoBall) {
      const nbPen = settings?.noBallRuns || 1;
      extras.noBalls += nbPen;
      extras.total += nbPen;
      if (d.nbSubType === 'bye') { extras.byes += extraR; extras.total += extraR; }
      else if (d.nbSubType === 'legbye') { extras.legByes += extraR; extras.total += extraR; }
      deliveryTotalRuns = nbPen + runsBat + extraR;
      bowlerRuns = nbPen + runsBat;
      if (bowler) bowler.noBalls += 1;
      if (batter) {
        batter.balls += 1;
        batter.runs += runsBat;
        if (runsBat === 4) batter.fours += 1;
        if (runsBat === 6) batter.sixes += 1;
      }
      pair.balls += 1;
      pair.runs += runsBat;
      if (runsBat === 4) pair.fours += 1;
      if (runsBat === 6) pair.sixes += 1;
    } else if (isBye) {
      extras.byes += extraR;
      extras.total += extraR;
      deliveryTotalRuns = extraR;
      if (batter) batter.balls += 1;
      pair.balls += 1;
    } else if (isLegBye) {
      extras.legByes += extraR;
      extras.total += extraR;
      deliveryTotalRuns = extraR;
      if (batter) batter.balls += 1;
      pair.balls += 1;
    } else if (isPenalty) {
      extras.penalty += extraR;
      extras.total += extraR;
      deliveryTotalRuns = extraR;
    } else {
      deliveryTotalRuns = runsBat;
      bowlerRuns = runsBat;
      if (batter) {
        batter.balls += 1;
        batter.runs += runsBat;
        if (runsBat === 0) batter.dots += 1;
        if (runsBat === 4) batter.fours += 1;
        if (runsBat === 6) batter.sixes += 1;
      }
      pair.balls += 1;
      pair.runs += runsBat;
      if (runsBat === 0) pair.dots += 1;
      if (runsBat === 4) pair.fours += 1;
      if (runsBat === 6) pair.sixes += 1;
    }

    totalRuns += deliveryTotalRuns;
    currentPartnership.runs += deliveryTotalRuns;
    if (isLegal) {
      totalLegalBalls += 1;
      currentPartnership.balls += 1;
      if (bowler) {
        bowler.legalBalls += 1;
        if (deliveryTotalRuns === 0) bowler.dots += 1;
      }
    }
    if (bowler) {
      bowler.runsConceded += bowlerRuns;
      if (runsBat === 4) bowler.fours += 1;
      if (runsBat === 6) bowler.sixes += 1;
    }

    if (d.shotZone && runsBat > 0) {
      wagonWheelShots.push({ zone: d.shotZone, runs: runsBat, batterName: batter?.name || '' });
    }
    if (d.pitchZone) {
      pitchMapBalls.push({ zone: d.pitchZone, runs: runsBat, isWicket: Boolean(d.isWicket) });
    }

    if (isNoBall && settings?.freeHitOnNoBall !== false) isFreeHit = true;
    else if (isLegal) isFreeHit = false;

    activeOver.bowlerId = bwId;
    activeOver.balls.push({ label: getBallLabel(d), delivery: d });
    activeOver.runsInOver += deliveryTotalRuns;
    if (isLegal) activeOver.legalBallsInOver += 1;

    if (d.isWicket) {
      const outId = d.dismissedPlayerId || batId;
      const outBatter = batters[outId];
      const isRetiredHurt = d.dismissalType === 'Retired Hurt';
      const bowlerCredit = BOWLER_WICKET_TYPES.has(d.dismissalType);
      const fielder = bowlingTeam.players?.find(p => p.id === d.fielderId)?.name;

      if (!isRetiredHurt) {
        wickets += 1;
        if (bowlerCredit && bowler) {
          bowler.wickets += 1;
          pair.dismissals += 1;
          consecutiveWickets += 1;
        } else {
          consecutiveWickets = 0;
        }
        if (outBatter) {
          outBatter.isOut = true;
          outBatter.status = 'out';
          outBatter.dismissalText = d.dismissalType === 'Caught'
            ? `c ${fielder || 'sub'} b ${bowler?.name || ''}`
            : d.dismissalType === 'Caught and Bowled'
              ? `c & b ${bowler?.name || ''}`
              : d.dismissalType === 'Bowled'
                ? `b ${bowler?.name || ''}`
                : d.dismissalType === 'LBW'
                  ? `lbw b ${bowler?.name || ''}`
                  : d.dismissalType === 'Stumped'
                    ? `st ${fielder || 'wk'} b ${bowler?.name || ''}`
                    : d.dismissalType === 'Run Out'
                      ? `run out (${fielder || 'sub'})`
                      : d.dismissalType;
        }
        fallOfWickets.push({
          wicketNumber: wickets,
          score: totalRuns,
          over: formatOvers(totalLegalBalls, bpo),
          playerName: outBatter?.name || 'Batter',
          dismissalText: outBatter?.dismissalText || d.dismissalType,
        });
      } else if (outBatter) {
        outBatter.status = 'retired_hurt';
        outBatter.dismissalText = 'retired hurt';
      }

      partnerships.push({ ...currentPartnership, isCurrent: false });

      if (d.incomingBatterId && batters[d.incomingBatterId]) {
        batters[d.incomingBatterId].status = 'batting';
        if (outId === strikerId) strikerId = d.incomingBatterId;
        else nonStrikerId = d.incomingBatterId;
        needsNewBatter = false;
      } else {
        if (outId === strikerId) strikerId = '';
        else nonStrikerId = '';
        needsNewBatter = wickets < maxWickets;
      }

      currentPartnership = {
        batter1Id: strikerId, batter2Id: nonStrikerId,
        batter1Name: batters[strikerId]?.name || '', batter2Name: batters[nonStrikerId]?.name || '',
        runs: 0, balls: 0, isCurrent: true,
      };
    } else if (isLegal) {
      consecutiveWickets = 0;
    }

    // Strike rotation on odd completed runs
    const runsRan = isWide ? extraR : (runsBat + (isBye || isLegBye || (isNoBall && d.nbSubType !== 'bat') ? extraR : 0));
    if (runsRan % 2 === 1 && strikerId && nonStrikerId) {
      const tmp = strikerId;
      strikerId = nonStrikerId;
      nonStrikerId = tmp;
    }

    // Over completion
    if (isLegal && activeOver.legalBallsInOver === bpo) {
      if (activeOver.runsInOver === 0 && bowler) bowler.maidens += 1;
      oversList.push(activeOver);
      wormPoints.push({ over: activeOver.overNumber, runs: totalRuns });
      lastOverBowlerId = bwId;
      needsNewBowler = true;
      if (strikerId && nonStrikerId) {
        const tmp = strikerId;
        strikerId = nonStrikerId;
        nonStrikerId = tmp;
      }
      activeOver = { overNumber: oversList.length + 1, bowlerId: '', balls: [], runsInOver: 0, legalBallsInOver: 0 };
    }
  }

  // Apply scorer manual overrides
  if (innings.pendingBowlerId) {
    currentBowlerId = innings.pendingBowlerId;
    needsNewBowler = false;
  }
  if (innings.pendingStrikerId) {
    strikerId = innings.pendingStrikerId;
    if (batters[strikerId]) batters[strikerId].status = 'batting';
  }
  if (innings.pendingNonStrikerId) {
    nonStrikerId = innings.pendingNonStrikerId;
    if (batters[nonStrikerId]) batters[nonStrikerId].status = 'batting';
  }
  if (strikerId && nonStrikerId) needsNewBatter = false;

  const maxLegalBalls = maxOvers * bpo;
  const targetReached = Boolean(target && totalRuns >= target);
  const allOut = wickets >= maxWickets;
  const oversFinished = totalLegalBalls >= maxLegalBalls;
  const isCompleted = Boolean(innings.isCompleted || targetReached || allOut || oversFinished);

  const allOvers = activeOver.balls.length > 0 ? [...oversList, activeOver] : oversList;
  if (activeOver.balls.length > 0) {
    wormPoints.push({ over: Number((totalLegalBalls / bpo).toFixed(2)), runs: totalRuns });
  }

  const oversFloat = totalLegalBalls / bpo;
  const crr = oversFloat > 0 ? totalRuns / oversFloat : 0;
  const ballsRemaining = Math.max(0, maxLegalBalls - totalLegalBalls);
  const runsRequired = target ? Math.max(0, target - totalRuns) : null;
  const rrr = target && ballsRemaining > 0 ? (runsRequired / (ballsRemaining / bpo)) : 0;

  const sortedBatters = Object.values(batters).sort((a, b) => a.order - b.order);
  const sortedBowlers = Object.values(bowlers).filter(bw => bw.legalBalls > 0 || bw.wides > 0 || bw.noBalls > 0 || bw.id === currentBowlerId);
  const lastSix = deliveries.filter(d => !d.isDeadBall).slice(-6).map(getBallLabel);

  return {
    totalRuns, wickets, totalLegalBalls, maxOvers, maxWickets, bpo,
    oversDisplay: formatOvers(totalLegalBalls, bpo),
    crr, rrr, target, runsRequired, ballsRemaining,
    strikerId, nonStrikerId, currentBowlerId, lastOverBowlerId,
    batters, bowlers, sortedBatters, sortedBowlers,
    extras, fallOfWickets,
    allPartnerships: [...partnerships, currentPartnership].filter(p => p.runs > 0 || p.balls > 0 || p.isCurrent),
    currentPartnership, allOvers, currentOverBalls: activeOver.balls, lastSix,
    isFreeHit, needsNewBowler: !isCompleted && needsNewBowler, needsNewBatter: !isCompleted && needsNewBatter,
    isCompleted, targetReached, allOut, oversFinished, consecutiveWickets,
    h2h, wagonWheelShots, pitchMapBalls, wormPoints,
  };
}

function computeMatchResult(match, s1, s2, so1, so2) {
  if (!s1 || !s2) return null;
  const team1 = match.innings[0]?.battingTeamId === match.teamA.id ? match.teamA : match.teamB;
  const team2 = match.innings[1]?.battingTeamId === match.teamA.id ? match.teamA : match.teamB;

  if (so1 && so2 && so2.isCompleted) {
    const soT1 = match.innings[2]?.battingTeamId === match.teamA.id ? match.teamA : match.teamB;
    const soT2 = match.innings[3]?.battingTeamId === match.teamA.id ? match.teamA : match.teamB;
    if (so2.totalRuns > so1.totalRuns) return { text: `${soT2.name.toUpperCase()} WON THE SUPER OVER!`, winnerName: soT2.name, isTie: false };
    if (so1.totalRuns > so2.totalRuns) return { text: `${soT1.name.toUpperCase()} WON THE SUPER OVER!`, winnerName: soT1.name, isTie: false };
    return { text: 'SUPER OVER TIED! MATCH DRAWN.', winnerName: null, isTie: true };
  }

  if (!s2.isCompleted) return null;
  if (s2.totalRuns > s1.totalRuns) {
    const wktsLeft = Math.max(1, s2.maxWickets - s2.wickets);
    return { text: `${team2.name.toUpperCase()} WON BY ${wktsLeft} WICKET${wktsLeft > 1 ? 'S' : ''}.`, winnerName: team2.name, isTie: false };
  }
  if (s1.totalRuns > s2.totalRuns) {
    const margin = s1.totalRuns - s2.totalRuns;
    return { text: `${team1.name.toUpperCase()} WON BY ${margin} RUN${margin > 1 ? 'S' : ''}.`, winnerName: team1.name, isTie: false };
  }
  return { text: 'MATCH TIED!', winnerName: null, isTie: true, canPlaySuperOver: !so1 };
}

function computeWinProbability(state, inningsIndex) {
  if (!state) return { battingPct: 50, bowlingPct: 50 };
  if (inningsIndex === 0) {
    const scoreFactor = Math.min(30, (state.crr - 6.5) * 4.5);
    const wicketPenalty = state.wickets * 4;
    const batPct = Math.max(10, Math.min(90, Math.round(50 + scoreFactor - wicketPenalty)));
    return { battingPct: batPct, bowlingPct: 100 - batPct };
  }
  if (state.targetReached) return { battingPct: 100, bowlingPct: 0 };
  if (state.isCompleted && state.runsRequired > 0) return { battingPct: 0, bowlingPct: 100 };
  const wktsLeft = Math.max(0, state.maxWickets - state.wickets);
  const rrrDiff = 8.5 - (state.rrr || 0);
  const batPct = Math.max(5, Math.min(95, Math.round(45 + rrrDiff * 5.5 + (wktsLeft - 4) * 4)));
  return { battingPct: batPct, bowlingPct: 100 - batPct };
}

function computeDlsProjection(firstInnRuns, totalOvers, revisedOvers, wicketsLost) {
  const safeTotal = Math.max(1, Number(totalOvers) || 20);
  const safeRev = Math.max(1, Math.min(safeTotal, Number(revisedOvers) || 1));
  const resourceRatio = Math.min(1, 0.15 + 0.85 * (safeRev / safeTotal));
  const wicketFactor = Math.max(0.45, 1 - (wicketsLost || 0) * 0.045);
  const parScore = Math.max(0, Math.round(firstInnRuns * resourceRatio * wicketFactor));
  const revisedTarget = Math.max(2, Math.round(firstInnRuns * resourceRatio) + 1);
  return { parScore, revisedTarget };
}

// ============================================================================
// 4. ERROR BOUNDARY & REUSABLE UI COMPONENTS
// ============================================================================
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }
  static getDerivedStateFromError(err) {
    return { hasError: true, errorMsg: err?.message || 'Unexpected rendering error' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 shadow-xl text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 mx-auto flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-black">{APP_NAME} — Recovery</h2>
            <p className="text-xs text-slate-600">{this.state.errorMsg}</p>
            <button
              onClick={() => { this.setState({ hasError: false, errorMsg: '' }); window.location.reload(); }}
              className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function LiveClock({ theme, compact = false }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  let timeStr = '';
  let dateStr = '';
  try {
    timeStr = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true,
    }).format(now);
    dateStr = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Karachi', weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
    }).format(now);
  } catch (e) {
    timeStr = now.toLocaleTimeString();
    dateStr = now.toDateString();
  }

  if (compact) {
    return (
      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border ${theme.border} ${theme.cardSubBg} text-xs font-mono font-bold ${theme.textMain}`}>
        <Clock className={`w-3.5 h-3.5 ${theme.accentText}`} />
        <span>{timeStr}</span>
        <span className={`text-[10px] font-sans ${theme.textMuted}`}>PKT</span>
      </div>
    );
  }

  return (
    <div className={`px-3.5 py-2 rounded-2xl border ${theme.border} ${theme.cardBg} shadow-sm flex items-center gap-2.5`}>
      <Clock className={`w-4 h-4 ${theme.accentText}`} />
      <div>
        <div className={`text-sm font-mono font-black leading-tight ${theme.textMain}`}>
          {timeStr} <span className={`text-[10px] font-sans ${theme.accentText}`}>PKT</span>
        </div>
        <div className={`text-[10px] font-semibold ${theme.textMuted}`}>{dateStr}</div>
      </div>
    </div>
  );
}

function ThemeSwitcher({ themeId, onChangeTheme, theme }) {
  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border ${theme.border} ${theme.cardSubBg}`}>
      {theme.isDark ? <Moon className={`w-3.5 h-3.5 ${theme.accentText}`} /> : <Sun className={`w-3.5 h-3.5 ${theme.accentText}`} />}
      <select
        value={themeId}
        onChange={e => onChangeTheme(e.target.value)}
        aria-label="Select Theme"
        className={`bg-transparent text-xs font-bold outline-none cursor-pointer ${theme.textMain}`}
      >
        {Object.values(THEMES).map(t => (
          <option key={t.id} value={t.id} className="text-slate-900 bg-white">{t.name}</option>
        ))}
      </select>
    </div>
  );
}

function BallChip({ label }) {
  const str = String(label || '0');
  let cls = 'bg-slate-200 text-slate-800 border-slate-300';
  if (str.includes('W') && !str.includes('WD')) cls = 'bg-rose-600 text-white border-rose-500';
  else if (str === '6') cls = 'bg-amber-500 text-slate-950 border-amber-400';
  else if (str === '4') cls = 'bg-emerald-600 text-white border-emerald-500';
  else if (str.includes('WD') || str.includes('NB')) cls = 'bg-sky-600 text-white border-sky-500';
  else if (str === '0') cls = 'bg-slate-100 text-slate-500 border-slate-300';
  return (
    <span className={`inline-flex items-center justify-center min-w-[28px] h-7 px-1.5 rounded-full text-[11px] font-black border ${cls}`}>
      {str}
    </span>
  );
}

function WinProbabilityBar({ battingName, bowlingName, battingPct, bowlingPct, theme }) {
  return (
    <div className={`${theme.cardBg} border ${theme.border} rounded-2xl p-3 space-y-1.5 shadow-sm`}>
      <div className="flex justify-between text-[11px] font-extrabold">
        <span className={theme.accentText}>{battingName} {battingPct}%</span>
        <span className={theme.textMuted}>LIVE WIN PROBABILITY</span>
        <span className="text-amber-600">{bowlingPct}% {bowlingName}</span>
      </div>
      <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-slate-200">
        <div className="bg-emerald-600 transition-all duration-500" style={{ width: `${battingPct}%` }} />
        <div className="bg-amber-500 transition-all duration-500" style={{ width: `${bowlingPct}%` }} />
      </div>
    </div>
  );
}

function Modal({ open, onClose, title, children, maxWidth = 'max-w-lg', theme }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className={`w-full ${maxWidth} ${theme.cardBg} border ${theme.borderStrong} rounded-2xl shadow-2xl overflow-hidden`}>
        <div className={`flex items-center justify-between px-4 py-3 border-b ${theme.border} ${theme.cardSubBg}`}>
          <h3 className={`text-sm font-black ${theme.textMain}`}>{title}</h3>
          <button onClick={onClose} className={`p-1 rounded-lg ${theme.textMuted} hover:opacity-75`}><X className="w-4 h-4" /></button>
        </div>
        <div className="p-4 max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

// ============================================================================
// 5. PURE INLINE SVG ANALYTICS CHARTS
// ============================================================================
function RunWormSVG({ s1, s2, team1Name, team2Name, theme }) {
  const pts1 = s1?.wormPoints || [{ over: 0, runs: 0 }];
  const pts2 = s2?.wormPoints || [];
  const maxOver = Math.max(1, ...pts1.map(p => p.over), ...pts2.map(p => p.over));
  const maxRuns = Math.max(10, ...pts1.map(p => p.runs), ...pts2.map(p => p.runs));
  const W = 360, H = 180, pad = 28;
  const toX = ov => pad + (ov / maxOver) * (W - pad * 2);
  const toY = r => H - pad - (r / maxRuns) * (H - pad * 2);
  const poly = pts => pts.map(p => `${toX(p.over).toFixed(1)},${toY(p.runs).toFixed(1)}`).join(' ');

  return (
    <div className="space-y-2">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-44">
        {[0, 0.5, 1].map(f => {
          const y = H - pad - f * (H - pad * 2);
          return (
            <g key={f}>
              <line x1={pad} y1={y} x2={W - pad} y2={y} stroke={theme.svgGrid} strokeDasharray="3 3" />
              <text x={4} y={y + 3} fontSize="9" fill={theme.svgText}>{Math.round(maxRuns * f)}</text>
            </g>
          );
        })}
        {pts1.length > 1 && <polyline fill="none" stroke="#059669" strokeWidth="2.5" points={poly(pts1)} />}
        {pts2.length > 1 && <polyline fill="none" stroke="#f59e0b" strokeWidth="2.5" points={poly(pts2)} />}
      </svg>
      <div className="flex gap-4 text-[11px] font-bold justify-center">
        <span className="text-emerald-600">● {team1Name || 'Inn 1'}</span>
        {pts2.length > 0 && <span className="text-amber-500">● {team2Name || 'Inn 2'}</span>}
      </div>
    </div>
  );
}

function ManhattanSVG({ overs = [], theme }) {
  if (!overs.length) return <div className={`text-xs text-center py-12 ${theme.textMuted}`}>Bowl overs to populate Manhattan chart.</div>;
  const maxR = Math.max(6, ...overs.map(o => o.runsInOver));
  const W = 360, H = 175, pad = 24;
  const barW = Math.max(8, Math.min(26, (W - pad * 2) / overs.length - 4));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-44">
      {overs.map((ov, i) => {
        const x = pad + i * ((W - pad * 2) / overs.length) + 2;
        const barH = (ov.runsInOver / maxR) * (H - pad * 2);
        const y = H - pad - barH;
        const hasWkt = ov.balls.some(b => b.delivery?.isWicket);
        return (
          <g key={ov.overNumber}>
            <rect x={x} y={y} width={barW} height={Math.max(2, barH)} rx="3" fill="#059669" />
            {hasWkt && <circle cx={x + barW / 2} cy={Math.max(10, y - 6)} r="4" fill="#e11d48" />}
            <text x={x + barW / 2} y={H - 8} fontSize="9" textAnchor="middle" fill={theme.svgText}>{ov.overNumber}</text>
            <text x={x + barW / 2} y={Math.max(12, y - 2)} fontSize="8" textAnchor="middle" fill={theme.svgText}>{ov.runsInOver}</text>
          </g>
        );
      })}
    </svg>
  );
}

function BowlingEconomySVG({ bowlers = [], bpo = 6, theme }) {
  const list = bowlers.filter(b => b.legalBalls > 0);
  if (!list.length) return <div className={`text-xs text-center py-12 ${theme.textMuted}`}>No completed deliveries yet.</div>;
  const maxEco = Math.max(6, ...list.map(b => b.runsConceded / (b.legalBalls / bpo)));
  return (
    <div className="space-y-2">
      {list.map(b => {
        const eco = b.runsConceded / (b.legalBalls / bpo);
        const pct = Math.min(100, Math.round((eco / maxEco) * 100));
        return (
          <div key={b.id} className="space-y-1 text-xs">
            <div className="flex justify-between font-bold">
              <span className={theme.textMain}>{b.name}</span>
              <span className={theme.accentText}>{eco.toFixed(2)} ECO ({b.wickets}W)</span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
              <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function WagonWheelSVG({ shots = [], theme }) {
  const cx = 100, cy = 100, r = 84;
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 200 200" className="w-44 h-44">
        <circle cx={cx} cy={cy} r={r} fill="#065f46" stroke="#34d399" strokeWidth="2" />
        <circle cx={cx} cy={cy} r={r * 0.5} fill="none" stroke="#6ee7b7" strokeDasharray="3 3" strokeOpacity="0.6" />
        <rect x={95} y={84} width={10} height={32} rx="2" fill="#fde68a" />
        {shots.map((s, i) => {
          const z = SHOT_ZONES.find(item => item.id === s.zone);
          if (!z) return null;
          const rad = (z.angle * Math.PI) / 180;
          const dist = s.runs >= 6 ? r : s.runs === 4 ? r * 0.88 : r * 0.55;
          const color = s.runs >= 6 ? '#fbbf24' : s.runs === 4 ? '#38bdf8' : '#a7f3d0';
          return <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(rad) * dist} y2={cy + Math.sin(rad) * dist} stroke={color} strokeWidth={s.runs >= 4 ? 2.5 : 1.5} />;
        })}
      </svg>
      <div className={`text-[10px] font-bold ${theme.textMuted}`}>
        {shots.length ? `${shots.length} tagged shot(s) · Gold=6, Blue=4, Green=1-3` : 'Tag Shot Direction while scoring'}
      </div>
    </div>
  );
}

function PitchMapSVG({ balls = [], theme }) {
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 140 200" className="w-36 h-44">
        <rect x="25" y="10" width="90" height="180" rx="8" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
        <line x1="25" y1="30" x2="115" y2="30" stroke="#92400e" strokeWidth="1.5" />
        <line x1="25" y1="170" x2="115" y2="170" stroke="#92400e" strokeWidth="1.5" />
        {PITCH_ZONES.map(z => (
          <text key={z.id} x="112" y={z.y} fontSize="8" textAnchor="end" fill="#92400e">{z.label}</text>
        ))}
        {balls.map((b, i) => {
          const z = PITCH_ZONES.find(item => item.id === b.zone);
          if (!z) return null;
          const x = 48 + ((i * 19) % 44);
          const color = b.isWicket ? '#e11d48' : b.runs >= 4 ? '#0284c7' : '#059669';
          return <circle key={i} cx={x} cy={z.y} r="4.5" fill={color} stroke="#ffffff" strokeWidth="1" />;
        })}
      </svg>
      <div className={`text-[10px] font-bold ${theme.textMuted}`}>
        {balls.length ? `${balls.length} pitched ball(s) · Red=Wkt, Blue=4/6` : 'Tag Pitch Length while scoring'}
      </div>
    </div>
  );
}

// ============================================================================
// 6. LOGIN-ONLY SCREEN (EMPTY USER ID = PKT DDMM, EMPTY PASSWORD = PKT HHMM)
// ============================================================================
function LoginScreen({ onLogin, theme, themeId, onChangeTheme }) {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!userId.trim() || !password.trim()) {
      setError('Please enter both User ID and Password.');
      return;
    }
    if (!validatePKTCredentials(userId, password)) {
      setError('Invalid User ID or Password.');
      return;
    }
    setError('');
    onLogin({
      id: 'scorer_umair',
      displayName: DEVELOPER_NAME,
      role: 'Chief Scorer',
    });
  };

  return (
    <div className={`min-h-screen ${theme.pageBg} ${theme.textMain} flex flex-col justify-between p-4 sm:p-6`}>
      <div className="max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 flex items-center justify-center text-white font-black text-sm shadow">TE</div>
          <div>
            <div className={`text-sm font-black ${theme.textMain}`}>{APP_SHORT}</div>
            <div className={`text-[10px] font-bold uppercase tracking-widest ${theme.accentText}`}>Live Cricket Scorer</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <LiveClock theme={theme} compact />
          <ThemeSwitcher themeId={themeId} onChangeTheme={onChangeTheme} theme={theme} />
        </div>
      </div>

      <div className="w-full max-w-md mx-auto my-8">
        <div className={`${theme.cardBg} border ${theme.borderStrong} rounded-3xl p-6 sm:p-8 shadow-xl space-y-6`}>
          <div className="text-center space-y-1.5">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${theme.accentSoft}`}>
              <Shield className="w-3.5 h-3.5" /> SCORER LOGIN
            </span>
            <h1 className={`text-xl sm:text-2xl font-black tracking-tight ${theme.textMain}`}>{APP_NAME}</h1>
            <p className={`text-xs ${theme.textMuted}`}>Developed by <strong className={theme.accentText}>{DEVELOPER_NAME}</strong></p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-700 text-xs font-bold text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={`block text-xs font-bold mb-1 ${theme.textSub}`}>User ID</label>
              <div className="relative">
                <User className={`w-4 h-4 absolute left-3.5 top-3 ${theme.textMuted}`} />
                <input
                  type="text"
                  value={userId}
                  onChange={e => setUserId(e.target.value)}
                  placeholder="Enter User ID"
                  autoComplete="off"
                  className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-sm font-semibold ${theme.inputBg}`}
                />
              </div>
            </div>
            <div>
              <label className={`block text-xs font-bold mb-1 ${theme.textSub}`}>Password</label>
              <div className="relative">
                <Lock className={`w-4 h-4 absolute left-3.5 top-3 ${theme.textMuted}`} />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter Password"
                  autoComplete="off"
                  className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-sm font-semibold ${theme.inputBg}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(s => !s)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className={`absolute right-3 top-2.5 ${theme.textMuted}`}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" className={`w-full py-3 rounded-xl font-extrabold text-sm shadow-md ${theme.accentBg}`}>
              Sign In
            </button>
          </form>
        </div>
      </div>

      <footer className={`text-center text-xs py-2 ${theme.textMuted}`}>
        {APP_NAME} — Developed by <strong className={theme.accentText}>{DEVELOPER_NAME}</strong>
      </footer>
    </div>
  );
}

// ============================================================================
// 7. NEW MATCH SETUP WIZARD (MATCH INFO, SQUADS, TOSS & OPENERS)
// ============================================================================
function NewMatchWizard({ savedTeams, onSaveTeam, onCreateMatch, theme }) {
  const [step, setStep] = useState(1);
  const [title, setTitle] = useState('');
  const [tournamentName, setTournamentName] = useState('');
  const [venue, setVenue] = useState('Tech Explorers Stadium');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [pitchInfo, setPitchInfo] = useState('Balanced Turf');
  const [umpires, setUmpires] = useState('');
  const [referee, setReferee] = useState('');
  const [format, setFormat] = useState('T20');
  const [settings, setSettings] = useState({
    overs: 20, ballsPerOver: 6, playersPerTeam: 11, maxOversPerBowler: 4, powerplayOvers: 6,
    ballType: 'Leather Ball', wideRuns: 1, noBallRuns: 1,
    freeHitOnNoBall: true, allowConsecutiveOvers: false,
  });

  const [teamA, setTeamA] = useState({ id: uid('teamA'), name: 'Team Tigers', short: 'TIG', players: createQuickSquad('Team Tigers', 11) });
  const [teamB, setTeamB] = useState({ id: uid('teamB'), name: 'Team Eagles', short: 'EAG', players: createQuickSquad('Team Eagles', 11) });
  const [squadTab, setSquadTab] = useState('A');
  const [newPName, setNewPName] = useState('');
  const [newPRole, setNewPRole] = useState('Batter');
  const [newPBat, setNewPBat] = useState('Right-hand');
  const [newPBowl, setNewPBowl] = useState('Right-arm Medium');
  const [squadErr, setSquadErr] = useState('');

  const [tossWinnerId, setTossWinnerId] = useState('');
  const [tossDecision, setTossDecision] = useState('bat');
  const [opener1Id, setOpener1Id] = useState('');
  const [opener2Id, setOpener2Id] = useState('');
  const [openingBowlerId, setOpeningBowlerId] = useState('');

  const editingTeam = squadTab === 'A' ? teamA : teamB;
  const setEditingTeam = squadTab === 'A' ? setTeamA : setTeamB;

  const battingFirst = useMemo(() => {
    const winId = tossWinnerId || teamA.id;
    return winId === teamA.id
      ? (tossDecision === 'bat' ? teamA : teamB)
      : (tossDecision === 'bat' ? teamB : teamA);
  }, [tossWinnerId, tossDecision, teamA, teamB]);
  const bowlingFirst = battingFirst.id === teamA.id ? teamB : teamA;

  useEffect(() => {
    if (step === 3) {
      if (!tossWinnerId) setTossWinnerId(teamA.id);
      setOpener1Id(battingFirst.players[0]?.id || '');
      setOpener2Id(battingFirst.players[1]?.id || '');
      setOpeningBowlerId(bowlingFirst.players[bowlingFirst.players.length - 1]?.id || bowlingFirst.players[0]?.id || '');
    }
  }, [step, battingFirst.id, bowlingFirst.id]);

  const addPlayer = () => {
    const n = newPName.trim();
    if (!n) return;
    if (editingTeam.players.some(p => p.name.toLowerCase() === n.toLowerCase())) {
      setSquadErr('Duplicate player name not allowed in the same team.');
      return;
    }
    setSquadErr('');
    setEditingTeam({
      ...editingTeam,
      players: [...editingTeam.players, {
        id: uid('pl'), name: n, jersey: String(editingTeam.players.length + 1),
        role: newPRole, battingStyle: newPBat, bowlingStyle: newPBowl, isCaptain: false, isWicketkeeper: false,
      }],
    });
    setNewPName('');
  };

  const applySavedTeam = (side, id) => {
    const found = savedTeams.find(t => t.id === id);
    if (!found) return;
    const clone = { ...found, id: uid(side === 'A' ? 'teamA' : 'teamB'), players: found.players.map(p => ({ ...p, id: uid('pl') })) };
    if (side === 'A') setTeamA(clone); else setTeamB(clone);
  };

  const startMatch = () => {
    if (!opener1Id || !opener2Id || opener1Id === opener2Id || !openingBowlerId) return;
    onCreateMatch({
      id: uid('match'),
      title: title.trim() || `${teamA.name} vs ${teamB.name}`,
      tournamentName: tournamentName.trim(),
      venue: venue.trim() || 'Tech Explorers Stadium',
      date, pitchInfo: pitchInfo.trim(), umpires: umpires.trim(), referee: referee.trim(),
      format, settings, teamA, teamB,
      toss: { winnerId: tossWinnerId || teamA.id, decision: tossDecision },
      currentInningsIndex: 0,
      innings: [{
        battingTeamId: battingFirst.id, bowlingTeamId: bowlingFirst.id,
        opener1Id, opener2Id, openingBowlerId, deliveries: [], isCompleted: false,
      }],
      playerOfMatchId: '',
      createdAt: Date.now(), updatedAt: Date.now(),
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className={`text-xl font-black ${theme.textMain}`}>Create New Match</h2>
        <div className="flex gap-1.5 text-xs font-bold">
          {[1, 2, 3].map(n => (
            <button key={n} onClick={() => setStep(n)} className={`px-3 py-1.5 rounded-xl border ${step === n ? theme.accentBg : theme.btnSecondary}`}>
              {n === 1 ? '1. Match Info' : n === 2 ? '2. Playing XI' : '3. Toss & Openers'}
            </button>
          ))}
        </div>
      </div>

      {step === 1 && (
        <div className={`${theme.cardBg} border ${theme.border} rounded-2xl p-5 space-y-4 shadow-sm`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Match Title (e.g., Final)" className={`border rounded-xl px-3 py-2 text-sm ${theme.inputBg}`} />
            <input value={tournamentName} onChange={e => setTournamentName(e.target.value)} placeholder="Tournament Name (optional)" className={`border rounded-xl px-3 py-2 text-sm ${theme.inputBg}`} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[{ side: 'A', team: teamA, set: setTeamA, lbl: 'TEAM A' }, { side: 'B', team: teamB, set: setTeamB, lbl: 'TEAM B' }].map(item => (
              <div key={item.side} className={`p-3 rounded-xl border ${theme.border} ${theme.cardSubBg} space-y-2`}>
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-extrabold ${theme.accentText}`}>{item.lbl} ({item.team.short})</span>
                  {savedTeams.length > 0 && (
                    <select defaultValue="" onChange={e => applySavedTeam(item.side, e.target.value)} className={`text-[11px] border rounded-lg px-2 py-1 ${theme.inputBg}`}>
                      <option value="">Load Saved Team...</option>
                      {savedTeams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  )}
                </div>
                <input
                  value={item.team.name}
                  onChange={e => item.set({ ...item.team, name: e.target.value, short: getInitials(e.target.value) })}
                  className={`w-full border rounded-xl px-3 py-2 text-sm font-bold ${theme.inputBg}`}
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {Object.keys(FORMAT_PRESETS).map(fmt => (
              <button key={fmt} onClick={() => { setFormat(fmt); setSettings(prev => ({ ...prev, ...FORMAT_PRESETS[fmt] })); }} className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border ${format === fmt ? theme.accentBg : theme.btnSecondary}`}>
                {fmt}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            <label className="space-y-1"><span className={theme.textMuted}>Overs / Inn</span><input type="number" min="1" max="90" value={settings.overs} onChange={e => setSettings({ ...settings, overs: Math.max(1, Number(e.target.value) || 1) })} className={`w-full border rounded-xl px-3 py-2 ${theme.inputBg}`} /></label>
            <label className="space-y-1"><span className={theme.textMuted}>Max Ov / Bowler</span><input type="number" min="1" max="50" value={settings.maxOversPerBowler} onChange={e => setSettings({ ...settings, maxOversPerBowler: Math.max(1, Number(e.target.value) || 1) })} className={`w-full border rounded-xl px-3 py-2 ${theme.inputBg}`} /></label>
            <label className="space-y-1"><span className={theme.textMuted}>Balls / Over</span><input type="number" min="4" max="8" value={settings.ballsPerOver} onChange={e => setSettings({ ...settings, ballsPerOver: Math.max(4, Number(e.target.value) || 6) })} className={`w-full border rounded-xl px-3 py-2 ${theme.inputBg}`} /></label>
            <label className="space-y-1"><span className={theme.textMuted}>Players / Team</span><input type="number" min="2" max="15" value={settings.playersPerTeam} onChange={e => setSettings({ ...settings, playersPerTeam: Math.max(2, Number(e.target.value) || 11) })} className={`w-full border rounded-xl px-3 py-2 ${theme.inputBg}`} /></label>
            <label className="space-y-1"><span className={theme.textMuted}>Ball Type</span><select value={settings.ballType} onChange={e => setSettings({ ...settings, ballType: e.target.value })} className={`w-full border rounded-xl px-3 py-2 ${theme.inputBg}`}><option>Leather Ball</option><option>Tape Ball</option><option>Tennis Ball</option></select></label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input value={venue} onChange={e => setVenue(e.target.value)} placeholder="Venue" className={`border rounded-xl px-3 py-2 text-sm ${theme.inputBg}`} />
            <input type="date" value={date} onChange={e => setDate(e.target.value)} className={`border rounded-xl px-3 py-2 text-sm ${theme.inputBg}`} />
            <input value={pitchInfo} onChange={e => setPitchInfo(e.target.value)} placeholder="Pitch Info" className={`border rounded-xl px-3 py-2 text-sm ${theme.inputBg}`} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input value={umpires} onChange={e => setUmpires(e.target.value)} placeholder="Umpires (optional)" className={`border rounded-xl px-3 py-2 text-sm ${theme.inputBg}`} />
            <input value={referee} onChange={e => setReferee(e.target.value)} placeholder="Match Referee (optional)" className={`border rounded-xl px-3 py-2 text-sm ${theme.inputBg}`} />
          </div>

          <div className={`flex flex-wrap justify-between items-center gap-3 pt-2 border-t ${theme.border}`}>
            <div className="flex flex-wrap gap-4 text-xs font-semibold">
              <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={settings.freeHitOnNoBall} onChange={e => setSettings({ ...settings, freeHitOnNoBall: e.target.checked })} className="accent-emerald-600" /> Free Hit on NB</label>
              <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={settings.allowConsecutiveOvers} onChange={e => setSettings({ ...settings, allowConsecutiveOvers: e.target.checked })} className="accent-emerald-600" /> Consecutive Overs</label>
            </div>
            <button onClick={() => setStep(2)} className={`px-6 py-2.5 rounded-xl font-bold text-sm inline-flex items-center gap-1 ${theme.accentBg}`}>
              Next: Playing XI <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className={`${theme.cardBg} border ${theme.border} rounded-2xl p-5 space-y-4 shadow-sm`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button onClick={() => setSquadTab('A')} className={`px-4 py-2 rounded-xl text-xs font-bold ${squadTab === 'A' ? theme.accentBg : theme.btnSecondary}`}>{teamA.name} ({teamA.players.length})</button>
              <button onClick={() => setSquadTab('B')} className={`px-4 py-2 rounded-xl text-xs font-bold ${squadTab === 'B' ? theme.accentBg : theme.btnSecondary}`}>{teamB.name} ({teamB.players.length})</button>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setEditingTeam({ ...editingTeam, players: createQuickSquad(editingTeam.name, settings.playersPerTeam) })} className={`px-3 py-1.5 rounded-xl text-xs font-bold ${theme.btnSecondary}`}>Quick Fill {settings.playersPerTeam}</button>
              <button onClick={() => onSaveTeam({ ...editingTeam, id: uid('saved_team') })} className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${theme.accentSoft}`}>Save Team</button>
            </div>
          </div>

          {squadErr && <div className="text-xs font-bold text-rose-600">{squadErr}</div>}

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
            <input value={newPName} onChange={e => setNewPName(e.target.value)} placeholder="Player Name" className={`col-span-2 border rounded-xl px-3 py-2 text-xs ${theme.inputBg}`} />
            <select value={newPRole} onChange={e => setNewPRole(e.target.value)} className={`border rounded-xl px-2 py-2 text-xs ${theme.inputBg}`}>{ROLES.map(r => <option key={r}>{r}</option>)}</select>
            <select value={newPBat} onChange={e => setNewPBat(e.target.value)} className={`border rounded-xl px-2 py-2 text-xs ${theme.inputBg}`}>{BAT_STYLES.map(r => <option key={r}>{r}</option>)}</select>
            <select value={newPBowl} onChange={e => setNewPBowl(e.target.value)} className={`border rounded-xl px-2 py-2 text-xs ${theme.inputBg}`}>{BOWL_STYLES.map(r => <option key={r}>{r}</option>)}</select>
            <button onClick={addPlayer} className={`rounded-xl px-3 py-2 text-xs font-bold ${theme.accentBg}`}>+ Add</button>
          </div>

          <div className={`max-h-72 overflow-y-auto border ${theme.border} rounded-xl divide-y ${theme.border}`}>
            {editingTeam.players.map((p, idx) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold ${theme.cardSubBg} ${theme.textMuted}`}>{idx + 1}</span>
                  <input
                    value={p.name}
                    onChange={e => {
                      const next = [...editingTeam.players];
                      next[idx] = { ...p, name: e.target.value };
                      setEditingTeam({ ...editingTeam, players: next });
                    }}
                    className={`font-bold bg-transparent outline-none ${theme.textMain}`}
                  />
                  <span className={`text-[10px] ${theme.textMuted}`}>{p.role} · {p.battingStyle}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button onClick={() => setEditingTeam({ ...editingTeam, players: editingTeam.players.map(pl => ({ ...pl, isCaptain: pl.id === p.id })) })} className={`px-2 py-0.5 rounded text-[10px] font-bold ${p.isCaptain ? 'bg-amber-500 text-slate-950' : theme.btnSecondary}`}>C</button>
                  <button onClick={() => setEditingTeam({ ...editingTeam, players: editingTeam.players.map(pl => ({ ...pl, isWicketkeeper: pl.id === p.id })) })} className={`px-2 py-0.5 rounded text-[10px] font-bold ${p.isWicketkeeper ? 'bg-sky-600 text-white' : theme.btnSecondary}`}>WK</button>
                  <button onClick={() => editingTeam.players.length > 2 && setEditingTeam({ ...editingTeam, players: editingTeam.players.filter(pl => pl.id !== p.id) })} className="p-1 text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between">
            <button onClick={() => setStep(1)} className={`px-4 py-2 rounded-xl text-xs font-bold ${theme.btnSecondary}`}>Back</button>
            <button onClick={() => setStep(3)} className={`px-6 py-2.5 rounded-xl font-bold text-sm inline-flex items-center gap-1 ${theme.accentBg}`}>
              Next: Toss & Openers <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className={`${theme.cardBg} border ${theme.border} rounded-2xl p-5 space-y-4 shadow-sm`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className={`text-xs font-bold ${theme.textSub}`}>Toss Winner</div>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setTossWinnerId(teamA.id)} className={`py-3 rounded-xl font-bold text-xs border ${(tossWinnerId || teamA.id) === teamA.id ? theme.accentBg : theme.btnSecondary}`}>{teamA.name}</button>
                <button onClick={() => setTossWinnerId(teamB.id)} className={`py-3 rounded-xl font-bold text-xs border ${tossWinnerId === teamB.id ? theme.accentBg : theme.btnSecondary}`}>{teamB.name}</button>
              </div>
            </div>
            <div className="space-y-2">
              <div className={`text-xs font-bold ${theme.textSub}`}>Elected To</div>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setTossDecision('bat')} className={`py-3 rounded-xl font-bold text-xs border ${tossDecision === 'bat' ? theme.accentBg : theme.btnSecondary}`}>Bat First</button>
                <button onClick={() => setTossDecision('bowl')} className={`py-3 rounded-xl font-bold text-xs border ${tossDecision === 'bowl' ? theme.accentBg : theme.btnSecondary}`}>Bowl First</button>
              </div>
            </div>
          </div>

          <div className={`p-3 rounded-xl border text-xs font-bold ${theme.accentSoft}`}>
            Batting First: {battingFirst.name} · Bowling First: {bowlingFirst.name}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <label className="space-y-1">
              <span className={`font-bold ${theme.textSub}`}>Opening Striker</span>
              <select value={opener1Id} onChange={e => setOpener1Id(e.target.value)} className={`w-full border rounded-xl px-3 py-2.5 text-sm ${theme.inputBg}`}>
                {battingFirst.players.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <label className="space-y-1">
              <span className={`font-bold ${theme.textSub}`}>Non-Striker</span>
              <select value={opener2Id} onChange={e => setOpener2Id(e.target.value)} className={`w-full border rounded-xl px-3 py-2.5 text-sm ${theme.inputBg}`}>
                {battingFirst.players.filter(p => p.id !== opener1Id).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <label className="space-y-1">
              <span className={`font-bold ${theme.textSub}`}>Opening Bowler</span>
              <select value={openingBowlerId} onChange={e => setOpeningBowlerId(e.target.value)} className={`w-full border rounded-xl px-3 py-2.5 text-sm ${theme.inputBg}`}>
                {bowlingFirst.players.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
          </div>

          <div className="flex justify-between pt-2">
            <button onClick={() => setStep(2)} className={`px-4 py-2 rounded-xl text-xs font-bold ${theme.btnSecondary}`}>Back</button>
            <button onClick={startMatch} className={`px-7 py-3 rounded-xl font-black text-sm shadow-lg inline-flex items-center gap-2 ${theme.accentBg}`}>
              <Play className="w-4 h-4" /> Start Live Match
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 8. LIVE SCORING DASHBOARD (KEYPAD, DLS, SUPER OVER, WICKETS, SFX)
// ============================================================================
function LiveScoringView({ match, onUpdateMatch, onOpenShare, onOpenPreview, sfxMuted, theme }) {
  const innIdx = match.currentInningsIndex || 0;
  const inn = match.innings[innIdx];
  const batT = inn?.battingTeamId === match.teamA.id ? match.teamA : match.teamB;
  const bowlT = inn?.bowlingTeamId === match.teamA.id ? match.teamA : match.teamB;

  const s1 = useMemo(() => match.innings[0] ? computeInningsState(match.innings[0], match.innings[0].battingTeamId === match.teamA.id ? match.teamA : match.teamB, match.innings[0].bowlingTeamId === match.teamA.id ? match.teamA : match.teamB, match.settings, null) : null, [match]);
  const s2 = useMemo(() => match.innings[1] ? computeInningsState(match.innings[1], match.innings[1].battingTeamId === match.teamA.id ? match.teamA : match.teamB, match.innings[1].bowlingTeamId === match.teamA.id ? match.teamA : match.teamB, match.settings, s1 ? s1.totalRuns + 1 : null) : null, [match, s1]);
  const so1 = useMemo(() => match.innings[2] ? computeInningsState(match.innings[2], match.innings[2].battingTeamId === match.teamA.id ? match.teamA : match.teamB, match.innings[2].bowlingTeamId === match.teamA.id ? match.teamA : match.teamB, match.settings, null) : null, [match]);
  const so2 = useMemo(() => match.innings[3] ? computeInningsState(match.innings[3], match.innings[3].battingTeamId === match.teamA.id ? match.teamA : match.teamB, match.innings[3].bowlingTeamId === match.teamA.id ? match.teamA : match.teamB, match.settings, so1 ? so1.totalRuns + 1 : null) : null, [match, so1]);

  const state = [s1, s2, so1, so2][innIdx];
  const result = useMemo(() => computeMatchResult(match, s1, s2, so1, so2), [match, s1, s2, so1, so2]);

  const [shotZone, setShotZone] = useState('');
  const [pitchZone, setPitchZone] = useState('');
  const [extrasModal, setExtrasModal] = useState(null);
  const [extraRuns, setExtraRuns] = useState(0);
  const [nbSub, setNbSub] = useState('bat');
  const [wicketOpen, setWicketOpen] = useState(false);
  const [dismissal, setDismissal] = useState('Bowled');
  const [outWho, setOutWho] = useState('striker');
  const [fielderId, setFielderId] = useState('');
  const [nextBatId, setNextBatId] = useState('');
  const [bowlerModal, setBowlerModal] = useState(false);
  const [incomingModal, setIncomingModal] = useState(false);
  const [dlsOpen, setDlsOpen] = useState(false);
  const [dlsOvers, setDlsOvers] = useState(10);
  const [nextInnModal, setNextInnModal] = useState(null);
  const [nOp1, setNOp1] = useState('');
  const [nOp2, setNOp2] = useState('');
  const [nBowl, setNBowl] = useState('');
  const [editBall, setEditBall] = useState(null);
  const [banner, setBanner] = useState(null);

  const flash = useCallback((text, tone = 'emerald') => {
    setBanner({ text, tone });
    setTimeout(() => setBanner(null), 2600);
  }, []);

  const availableBatters = useMemo(() => {
    if (!state) return [];
    return (batT.players || []).filter(p => {
      const b = state.batters[p.id];
      return b && !b.isOut && p.id !== state.strikerId && p.id !== state.nonStrikerId;
    });
  }, [state, batT]);

  useEffect(() => {
    if (state && !state.isCompleted && state.needsNewBowler) setBowlerModal(true);
  }, [state?.needsNewBowler, state?.isCompleted, state?.totalLegalBalls]);

  useEffect(() => {
    if (state && !state.isCompleted && state.needsNewBatter && availableBatters.length > 0) setIncomingModal(true);
  }, [state?.needsNewBatter, state?.isCompleted, availableBatters.length]);

  if (!state || !inn) return <div className={`p-8 text-center text-sm ${theme.textMuted}`}>No active innings.</div>;

  const striker = state.batters[state.strikerId];
  const nonStriker = state.batters[state.nonStrikerId];
  const bowler = state.bowlers[state.currentBowlerId];
  const winProb = computeWinProbability(state, innIdx);
  const dlsCalc = s1 ? computeDlsProjection(s1.totalRuns, match.settings.overs, dlsOvers, state.wickets) : { parScore: 0, revisedTarget: 0 };

  const recordBall = (payload) => {
    if (state.isCompleted) return;
    const prevRuns = striker?.runs || 0;
    const prevWkts = bowler?.wickets || 0;
    const fName = bowlT.players.find(p => p.id === payload.fielderId)?.name;

    const d = {
      id: uid('b'), timestamp: Date.now(),
      strikerId: state.strikerId, nonStrikerId: state.nonStrikerId, bowlerId: state.currentBowlerId,
      runsOffBat: payload.runsOffBat || 0, extraType: payload.extraType || 'none',
      extraRuns: payload.extraRuns || 0, nbSubType: payload.nbSubType || 'bat',
      isWicket: Boolean(payload.isWicket), dismissalType: payload.dismissalType || '',
      dismissedPlayerId: payload.dismissedPlayerId || state.strikerId,
      fielderId: payload.fielderId || '', incomingBatterId: payload.incomingBatterId || '',
      isDeadBall: Boolean(payload.isDeadBall), shotZone, pitchZone,
    };
    d.commentary = generateAutoCommentary(d, striker?.name || 'Batter', bowler?.name || 'Bowler', fName);

    const nextInnings = [...match.innings];
    nextInnings[innIdx] = {
      ...inn, deliveries: [...(inn.deliveries || []), d],
      pendingBowlerId: null, pendingStrikerId: null, pendingNonStrikerId: null,
    };
    onUpdateMatch({ ...match, innings: nextInnings, updatedAt: Date.now() });
    setShotZone('');
    setPitchZone('');

    const newRuns = prevRuns + d.runsOffBat;
    if (d.isWicket && d.dismissalType !== 'Retired Hurt') {
      const newW = prevWkts + (BOWLER_WICKET_TYPES.has(d.dismissalType) ? 1 : 0);
      if (state.consecutiveWickets >= 2 && BOWLER_WICKET_TYPES.has(d.dismissalType)) {
        playStadiumSfx('milestone', sfxMuted); flash(`HAT-TRICK! ${bowler?.name}!`, 'amber');
      } else if (newW === 5 && prevWkts < 5) {
        playStadiumSfx('milestone', sfxMuted); flash(`5-WICKET HAUL! ${bowler?.name}!`, 'amber');
      } else {
        playStadiumSfx('wicket', sfxMuted); flash(`WICKET! ${d.dismissalType}`, 'rose');
      }
    } else if (prevRuns < 100 && newRuns >= 100) {
      playStadiumSfx('milestone', sfxMuted); flash(`CENTURY! ${striker?.name} 100!`, 'amber');
    } else if (prevRuns < 50 && newRuns >= 50) {
      playStadiumSfx('milestone', sfxMuted); flash(`FIFTY! ${striker?.name} 50!`, 'amber');
    } else if (d.runsOffBat === 6) {
      playStadiumSfx('six', sfxMuted); flash('MAXIMUM SIX!', 'amber');
    } else if (d.runsOffBat === 4) {
      playStadiumSfx('four', sfxMuted); flash('CRACKING FOUR!', 'emerald');
    }
  };

  const undoBall = () => {
    if (!inn.deliveries?.length) return;
    const nextInnings = [...match.innings];
    nextInnings[innIdx] = { ...inn, deliveries: inn.deliveries.slice(0, -1), isCompleted: false, pendingBowlerId: null, pendingStrikerId: null, pendingNonStrikerId: null };
    onUpdateMatch({ ...match, innings: nextInnings, updatedAt: Date.now() });
  };

  const reopenInnings = () => {
    const nextInnings = [...match.innings];
    nextInnings[innIdx] = { ...inn, isCompleted: false };
    onUpdateMatch({ ...match, innings: nextInnings, updatedAt: Date.now() });
  };

  const swapStrike = () => {
    const nextInnings = [...match.innings];
    nextInnings[innIdx] = { ...inn, pendingStrikerId: state.nonStrikerId, pendingNonStrikerId: state.strikerId };
    onUpdateMatch({ ...match, innings: nextInnings, updatedAt: Date.now() });
  };

  const openNextInnings = (isSO = false) => {
    const nextBat = isSO ? (match.innings.length === 2 ? bowlT : batT) : bowlT;
    const nextBowl = nextBat.id === match.teamA.id ? match.teamB : match.teamA;
    setNOp1(nextBat.players[0]?.id || '');
    setNOp2(nextBat.players[1]?.id || '');
    setNBowl(nextBowl.players[nextBowl.players.length - 1]?.id || nextBowl.players[0]?.id || '');
    setNextInnModal({ isSO, nextBat, nextBowl });
  };

  const startNextInnings = () => {
    if (!nextInnModal || !nOp1 || !nOp2 || nOp1 === nOp2 || !nBowl) return;
    const nextInnings = [...match.innings, {
      battingTeamId: nextInnModal.nextBat.id, bowlingTeamId: nextInnModal.nextBowl.id,
      opener1Id: nOp1, opener2Id: nOp2, openingBowlerId: nBowl,
      deliveries: [], isCompleted: false, isSuperOver: nextInnModal.isSO,
    }];
    onUpdateMatch({ ...match, innings: nextInnings, currentInningsIndex: nextInnings.length - 1, updatedAt: Date.now() });
    setNextInnModal(null);
  };

  // Top performers for Player of the Match summary
  const topPerfs = useMemo(() => {
    const allBat = [...(s1?.sortedBatters || []), ...(s2?.sortedBatters || [])].filter(b => b.balls > 0);
    const allBowl = [...(s1?.sortedBowlers || []), ...(s2?.sortedBowlers || [])].filter(b => b.legalBalls > 0);
    const bestBat = allBat.sort((a, b) => b.runs - a.runs)[0];
    const bestBowl = allBowl.sort((a, b) => b.wickets - a.wickets || a.runsConceded - b.runsConceded)[0];
    return { bestBat, bestBowl };
  }, [s1, s2]);

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {banner && (
        <div className={`px-4 py-3 rounded-2xl text-center font-black text-sm shadow-lg ${
          banner.tone === 'rose' ? 'bg-rose-600 text-white' : banner.tone === 'amber' ? 'bg-amber-500 text-slate-950' : 'bg-emerald-600 text-white'
        }`}>
          {banner.text}
        </div>
      )}

      {/* Main Scoreboard Header */}
      <div className={`${theme.heroBg} border rounded-3xl p-4 sm:p-5 space-y-3 shadow-sm`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black">{result ? 'FINAL' : inn.isSuperOver ? 'SUPER OVER' : 'LIVE'}</span>
              <span className={`text-xs font-bold ${theme.textMuted}`}>{match.title} · {match.format}</span>
            </div>
            <h2 className={`text-xl sm:text-2xl font-black mt-1 ${theme.textMain}`}>
              {batT.name}: <span className={theme.accentText}>{state.totalRuns}/{state.wickets}</span>
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {innIdx === 1 && !state.isCompleted && (
              <button onClick={() => { setDlsOvers(Math.max(1, Math.floor((match.settings.overs || 20) * 0.7))); setDlsOpen(true); }} className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 ${theme.btnSecondary}`}>
                <CloudRain className="w-3.5 h-3.5 text-sky-600" /> DLS Rain
              </button>
            )}
            <button onClick={() => onOpenShare(match.id)} className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 ${theme.accentBg}`}>
              <Share2 className="w-3.5 h-3.5" /> Share Live
            </button>
            <button onClick={() => onOpenPreview('tv', match.id)} className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 ${theme.btnSecondary}`}>
              <Tv className="w-3.5 h-3.5" /> TV Overlay
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className={`${theme.cardBg} border ${theme.border} rounded-xl p-2.5`}><div className={theme.textMuted}>Overs</div><div className={`text-base font-black ${theme.textMain}`}>{state.oversDisplay} / {state.maxOvers}</div></div>
          <div className={`${theme.cardBg} border ${theme.border} rounded-xl p-2.5`}><div className={theme.textMuted}>CRR</div><div className={`text-base font-black ${theme.accentText}`}>{state.crr.toFixed(2)}</div></div>
          <div className={`${theme.cardBg} border ${theme.border} rounded-xl p-2.5`}><div className={theme.textMuted}>{state.target ? 'Target / RRR' : 'Partnership'}</div><div className={`text-base font-black ${theme.textMain}`}>{state.target ? `${state.target} (${state.rrr.toFixed(2)})` : `${state.currentPartnership.runs} (${state.currentPartnership.balls})`}</div></div>
          <div className={`${theme.cardBg} border ${theme.border} rounded-xl p-2.5`}><div className={theme.textMuted}>{state.target ? 'Required' : 'Extras'}</div><div className={`text-sm font-black ${theme.textMain}`}>{state.target ? `${state.runsRequired} off ${state.ballsRemaining}b` : `${state.extras.total} (WD ${state.extras.wides}, NB ${state.extras.noBalls})`}</div></div>
        </div>

        {state.isFreeHit && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500 text-slate-950 font-black text-xs">
            <Zap className="w-3.5 h-3.5" /> FREE HIT ACTIVE
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>This Over:</span>
            {state.currentOverBalls.length ? state.currentOverBalls.map((b, i) => <BallChip key={i} label={b.label} />) : <span className={`text-xs ${theme.textMuted}`}>New Over</span>}
          </div>
          <div className="flex items-center gap-1 flex-wrap">
            <span className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Last 6:</span>
            {state.lastSix.map((l, i) => <BallChip key={i} label={l} />)}
          </div>
        </div>

        {state.isCompleted && (
          <div className={`p-3.5 rounded-2xl border ${theme.borderStrong} ${theme.cardBg} space-y-2.5`}>
            {result ? (
              <>
                <div className={`text-base font-black flex items-center gap-2 ${theme.accentText}`}><Trophy className="w-5 h-5 text-amber-500" /> {result.text}</div>
                <div className="flex flex-wrap gap-3 text-xs">
                  {topPerfs.bestBat && <span className={theme.textSub}>Top Batter: <strong>{topPerfs.bestBat.name} ({topPerfs.bestBat.runs} off {topPerfs.bestBat.balls})</strong></span>}
                  {topPerfs.bestBowl && <span className={theme.textSub}>Best Bowler: <strong>{topPerfs.bestBowl.name} ({topPerfs.bestBowl.wickets}/{topPerfs.bestBowl.runsConceded})</strong></span>}
                </div>
                {result.canPlaySuperOver && <button onClick={() => openNextInnings(true)} className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-black text-xs">Play Super Over</button>}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Award className="w-4 h-4 text-amber-500" />
                  <span className="font-bold">Player of the Match:</span>
                  <select value={match.playerOfMatchId || ''} onChange={e => onUpdateMatch({ ...match, playerOfMatchId: e.target.value, updatedAt: Date.now() })} className={`border rounded-xl px-3 py-1.5 font-bold ${theme.inputBg}`}>
                    <option value="">Select Player...</option>
                    {[...match.teamA.players, ...match.teamB.players].map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              </>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold">Innings Complete! Target for {bowlT.name}: <strong className={theme.accentText}>{state.totalRuns + 1}</strong></span>
                <div className="flex gap-2">
                  {inn.isCompleted && <button onClick={reopenInnings} className={`px-3 py-2 rounded-xl font-bold text-xs ${theme.btnSecondary}`}>Reopen</button>}
                  <button onClick={() => openNextInnings(inn.isSuperOver)} className={`px-4 py-2 rounded-xl font-bold text-xs ${theme.accentBg}`}>Start {inn.isSuperOver ? 'Super Over Chase' : '2nd Innings'}</button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <WinProbabilityBar battingName={batT.short} bowlingName={bowlT.short} battingPct={winProb.battingPct} bowlingPct={winProb.bowlingPct} theme={theme} />

      {/* Active Batters & Bowler */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className={`lg:col-span-2 ${theme.cardBg} border ${theme.border} rounded-2xl p-3.5 shadow-sm`}>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-extrabold uppercase ${theme.textMuted}`}>Active Batters</span>
            <button onClick={swapStrike} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 ${theme.btnSecondary}`}><RefreshCw className="w-3 h-3" /> Swap Strike</button>
          </div>
          <table className="w-full text-xs">
            <thead className={theme.textMuted}><tr className={`border-b ${theme.border}`}><th className="text-left py-1">Batter</th><th className="text-right py-1">R</th><th className="text-right py-1">B</th><th className="text-right py-1">4s</th><th className="text-right py-1">6s</th><th className="text-right py-1">SR</th></tr></thead>
            <tbody className={`divide-y ${theme.border}`}>
              {[striker, nonStriker].filter(Boolean).map((b, i) => (
                <tr key={b.id} className={i === 0 ? theme.accentSoft : ''}>
                  <td className={`py-2 px-1 font-bold ${theme.textMain}`}>{b.name}{i === 0 ? ' *' : ''}</td>
                  <td className="py-2 text-right font-black">{b.runs}</td>
                  <td className="py-2 text-right">{b.balls}</td>
                  <td className="py-2 text-right">{b.fours}</td>
                  <td className="py-2 text-right">{b.sixes}</td>
                  <td className="py-2 px-1 text-right font-mono">{b.balls > 0 ? ((b.runs / b.balls) * 100).toFixed(1) : '0.0'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={`${theme.cardBg} border ${theme.border} rounded-2xl p-3.5 shadow-sm flex flex-col justify-between`}>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-extrabold uppercase ${theme.textMuted}`}>Current Bowler</span>
            <button onClick={() => setBowlerModal(true)} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${theme.btnSecondary}`}>Change</button>
          </div>
          {bowler ? (
            <div className="space-y-2">
              <div className={`text-sm font-black ${theme.textMain}`}>{bowler.name}</div>
              <div className="grid grid-cols-5 gap-1 text-center text-xs">
                {[
                  { l: 'O', v: formatOvers(bowler.legalBalls, state.bpo) },
                  { l: 'M', v: bowler.maidens },
                  { l: 'R', v: bowler.runsConceded },
                  { l: 'W', v: bowler.wickets },
                  { l: 'ECO', v: bowler.legalBalls > 0 ? (bowler.runsConceded / (bowler.legalBalls / state.bpo)).toFixed(1) : '0.0' },
                ].map(x => (
                  <div key={x.l} className={`p-1.5 rounded-lg ${theme.cardSubBg}`}><div className={`text-[10px] ${theme.textMuted}`}>{x.l}</div><div className="font-black">{x.v}</div></div>
                ))}
              </div>
            </div>
          ) : <div className={`text-xs ${theme.textMuted}`}>Select a bowler</div>}
        </div>
      </div>

      {/* Ball-by-Ball Scoring Keypad */}
      {!state.isCompleted && (
        <div className={`${theme.cardBg} border ${theme.border} rounded-2xl p-4 space-y-3 shadow-sm`}>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`text-[10px] font-bold uppercase ${theme.textMuted}`}>Shot:</span>
            {SHOT_ZONES.map(z => <button key={z.id} onClick={() => setShotZone(shotZone === z.id ? '' : z.id)} className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${shotZone === z.id ? theme.accentBg : theme.btnSecondary}`}>{z.label}</button>)}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`text-[10px] font-bold uppercase ${theme.textMuted}`}>Pitch:</span>
            {PITCH_ZONES.map(z => <button key={z.id} onClick={() => setPitchZone(pitchZone === z.id ? '' : z.id)} className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${pitchZone === z.id ? theme.accentBg : theme.btnSecondary}`}>{z.label}</button>)}
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {[0, 1, 2, 3, 4, 5, 6].map(r => (
              <button key={r} onClick={() => recordBall({ runsOffBat: r })} className={`h-14 sm:h-16 rounded-2xl font-black text-lg sm:text-xl border shadow-sm active:scale-95 transition ${r === 6 ? 'bg-amber-500 text-slate-950 border-amber-400' : r === 4 ? 'bg-emerald-600 text-white border-emerald-500' : theme.btnSecondary}`}>
                {r}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            <button onClick={() => { setExtrasModal('wide'); setExtraRuns(0); }} className="h-12 rounded-xl border border-sky-400/50 bg-sky-500/15 text-sky-700 font-extrabold text-xs">WIDE</button>
            <button onClick={() => { setExtrasModal('noball'); setExtraRuns(0); setNbSub('bat'); }} className="h-12 rounded-xl border border-sky-400/50 bg-sky-500/15 text-sky-700 font-extrabold text-xs">NO BALL</button>
            <button onClick={() => { setExtrasModal('bye'); setExtraRuns(1); }} className="h-12 rounded-xl border border-indigo-400/50 bg-indigo-500/15 text-indigo-700 font-extrabold text-xs">BYE</button>
            <button onClick={() => { setExtrasModal('legbye'); setExtraRuns(1); }} className="h-12 rounded-xl border border-indigo-400/50 bg-indigo-500/15 text-indigo-700 font-extrabold text-xs">LEG BYE</button>
            <button onClick={() => recordBall({ extraType: 'penalty', extraRuns: 5 })} className="h-12 rounded-xl border border-purple-400/50 bg-purple-500/15 text-purple-700 font-extrabold text-xs">PEN +5</button>
            <button onClick={() => { setDismissal(state.isFreeHit ? 'Run Out' : 'Bowled'); setOutWho('striker'); setFielderId(bowlT.players[0]?.id || ''); setNextBatId(availableBatters[0]?.id || ''); setWicketOpen(true); }} className="h-12 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-sm shadow">WICKET</button>
          </div>

          <div className={`flex flex-wrap items-center justify-between gap-2 pt-2 border-t ${theme.border}`}>
            <div className="flex flex-wrap gap-1.5">
              <button onClick={undoBall} disabled={!inn.deliveries?.length} className={`px-3 py-2 rounded-xl disabled:opacity-40 text-xs font-bold inline-flex items-center gap-1 ${theme.btnSecondary}`}><Undo2 className="w-3.5 h-3.5" /> Undo</button>
              <button onClick={() => recordBall({ isDeadBall: true })} className={`px-3 py-2 rounded-xl text-xs font-bold ${theme.btnSecondary}`}>Dead Ball</button>
              <button onClick={() => { setDismissal('Retired Hurt'); setOutWho('striker'); setNextBatId(availableBatters[0]?.id || ''); setWicketOpen(true); }} className={`px-3 py-2 rounded-xl text-xs font-bold ${theme.btnSecondary}`}>Ret. Hurt</button>
              <button onClick={() => { setDismissal('Retired Out'); setOutWho('striker'); setNextBatId(availableBatters[0]?.id || ''); setWicketOpen(true); }} className={`px-3 py-2 rounded-xl text-xs font-bold ${theme.btnSecondary}`}>Ret. Out</button>
            </div>
            <button onClick={() => {
              const nextInnings = [...match.innings];
              nextInnings[innIdx] = { ...inn, isCompleted: true };
              onUpdateMatch({ ...match, innings: nextInnings, updatedAt: Date.now() });
            }} className="px-3 py-2 rounded-xl bg-rose-600/10 text-rose-600 border border-rose-500/30 text-xs font-bold">End Innings</button>
          </div>
        </div>
      )}

      {/* Editable Ball-by-Ball Commentary */}
      <div className={`${theme.cardBg} border ${theme.border} rounded-2xl p-4 space-y-2 shadow-sm`}>
        <h4 className={`text-xs font-extrabold uppercase ${theme.textMuted}`}>Live Commentary (Tap Edit to Customize)</h4>
        <div className="space-y-1.5 max-h-52 overflow-y-auto">
          {(inn.deliveries || []).slice().reverse().slice(0, 15).map((d, revI) => {
            const origI = inn.deliveries.length - 1 - revI;
            return (
              <div key={d.id} className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border ${theme.border} ${theme.cardSubBg} text-xs`}>
                <div className="flex items-center gap-2 min-w-0"><BallChip label={getBallLabel(d)} /><span className={`truncate ${theme.textSub}`}>{d.commentary}</span></div>
                <button onClick={() => setEditBall({ index: origI, runsOffBat: d.runsOffBat || 0, commentary: d.commentary || '' })} className={`p-1 ${theme.textMuted}`}><Edit3 className="w-3.5 h-3.5" /></button>
              </div>
            );
          })}
          {!inn.deliveries?.length && <div className={`text-xs text-center py-4 ${theme.textMuted}`}>Ball-by-ball commentary appears here.</div>}
        </div>
      </div>

      {/* Scoring Modals */}
      <Modal open={Boolean(extrasModal)} onClose={() => setExtrasModal(null)} title={`Record ${String(extrasModal || '').toUpperCase()}`} maxWidth="max-w-sm" theme={theme}>
        <div className="space-y-4">
          {extrasModal === 'noball' && (
            <div className="grid grid-cols-3 gap-1.5">
              {['bat', 'bye', 'legbye'].map(st => <button key={st} onClick={() => setNbSub(st)} className={`py-2 rounded-xl text-xs font-bold capitalize border ${nbSub === st ? theme.accentBg : theme.btnSecondary}`}>{st}</button>)}
            </div>
          )}
          <div className="grid grid-cols-4 gap-2">
            {[0, 1, 2, 3, 4, 5, 6].map(n => <button key={n} onClick={() => setExtraRuns(n)} className={`py-2.5 rounded-xl font-black text-sm border ${extraRuns === n ? theme.accentBg : theme.btnSecondary}`}>{n}</button>)}
          </div>
          <button onClick={() => {
            if (extrasModal === 'noball') recordBall({ extraType: 'noball', nbSubType: nbSub, runsOffBat: nbSub === 'bat' ? extraRuns : 0, extraRuns: nbSub !== 'bat' ? extraRuns : 0 });
            else recordBall({ extraType: extrasModal, extraRuns });
            setExtrasModal(null);
          }} className={`w-full py-2.5 rounded-xl font-bold text-sm ${theme.accentBg}`}>Confirm Delivery</button>
        </div>
      </Modal>

      <Modal open={wicketOpen} onClose={() => setWicketOpen(false)} title="Record Wicket" maxWidth="max-w-md" theme={theme}>
        <div className="space-y-3">
          {state.isFreeHit && <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-700 text-xs font-bold">FREE HIT — Only Run Out, Obstructing the Field, or Hit the Ball Twice apply.</div>}
          <select value={dismissal} onChange={e => setDismissal(e.target.value)} className={`w-full border rounded-xl px-3 py-2 text-sm ${theme.inputBg}`}>
            {DISMISSAL_TYPES.map(t => <option key={t} value={t} disabled={state.isFreeHit && !FREE_HIT_LEGAL_WICKETS.has(t)}>{t}</option>)}
          </select>
          {['Run Out', 'Retired Hurt', 'Retired Out'].includes(dismissal) && (
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setOutWho('striker')} className={`py-2 rounded-xl text-xs font-bold border ${outWho === 'striker' ? theme.accentBg : theme.btnSecondary}`}>Striker ({striker?.name})</button>
              <button onClick={() => setOutWho('nonStriker')} className={`py-2 rounded-xl text-xs font-bold border ${outWho === 'nonStriker' ? theme.accentBg : theme.btnSecondary}`}>Non-Striker ({nonStriker?.name})</button>
            </div>
          )}
          {['Caught', 'Stumped', 'Run Out'].includes(dismissal) && (
            <select value={fielderId} onChange={e => setFielderId(e.target.value)} className={`w-full border rounded-xl px-3 py-2 text-sm ${theme.inputBg}`}>
              {bowlT.players.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          )}
          {availableBatters.length > 0 && (
            <select value={nextBatId} onChange={e => setNextBatId(e.target.value)} className={`w-full border rounded-xl px-3 py-2 text-sm ${theme.inputBg}`}>
              {availableBatters.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          )}
          <button onClick={() => {
            recordBall({
              isWicket: true, dismissalType: dismissal,
              dismissedPlayerId: outWho === 'nonStriker' ? state.nonStrikerId : state.strikerId,
              fielderId, incomingBatterId: availableBatters.length ? (nextBatId || availableBatters[0]?.id) : '',
            });
            setWicketOpen(false);
          }} className="w-full py-2.5 rounded-xl bg-rose-600 text-white font-black text-sm">Confirm Wicket</button>
        </div>
      </Modal>

      <Modal open={bowlerModal} onClose={() => setBowlerModal(false)} title="Select Next Bowler" maxWidth="max-w-md" theme={theme}>
        <div className="space-y-2">
          {bowlT.players.map(p => {
            const bw = state.bowlers[p.id];
            const maxOv = inn.isSuperOver ? 1 : (match.settings.maxOversPerBowler || 4);
            const atLimit = bw && (bw.legalBalls / state.bpo) >= maxOv;
            const consec = !match.settings.allowConsecutiveOvers && state.lastOverBowlerId === p.id && state.needsNewBowler;
            const disabled = atLimit || consec;
            return (
              <button key={p.id} disabled={disabled} onClick={() => {
                const nextInnings = [...match.innings];
                nextInnings[innIdx] = { ...inn, pendingBowlerId: p.id };
                onUpdateMatch({ ...match, innings: nextInnings, updatedAt: Date.now() });
                setBowlerModal(false);
              }} className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left ${disabled ? 'opacity-40 cursor-not-allowed' : ''} ${theme.cardSubBg} ${theme.border}`}>
                <div>
                  <div className={`font-bold text-sm ${theme.textMain}`}>{p.name}</div>
                  <div className={`text-[11px] ${theme.textMuted}`}>
                    {bw ? `${formatOvers(bw.legalBalls, state.bpo)}-${bw.maidens}-${bw.runsConceded}-${bw.wickets}` : '0.0-0-0-0'}
                    {atLimit ? ' · Max Overs Reached' : consec ? ' · Bowled Last Over' : ''}
                  </div>
                </div>
                <Check className={`w-4 h-4 ${theme.accentText}`} />
              </button>
            );
          })}
        </div>
      </Modal>

      <Modal open={incomingModal} onClose={() => setIncomingModal(false)} title="Select Incoming Batter" maxWidth="max-w-md" theme={theme}>
        <div className="space-y-2">
          {availableBatters.map(p => (
            <button key={p.id} onClick={() => {
              const nextInnings = [...match.innings];
              nextInnings[innIdx] = { ...inn, pendingStrikerId: state.strikerId || p.id, pendingNonStrikerId: state.strikerId ? (state.nonStrikerId || p.id) : state.nonStrikerId };
              onUpdateMatch({ ...match, innings: nextInnings, updatedAt: Date.now() });
              setIncomingModal(false);
            }} className={`w-full flex justify-between px-3.5 py-2.5 rounded-xl border ${theme.cardSubBg} ${theme.border}`}>
              <span className={`font-bold text-sm ${theme.textMain}`}>{p.name}</span>
              <span className={`text-xs ${theme.textMuted}`}>{p.role}</span>
            </button>
          ))}
        </div>
      </Modal>

      <Modal open={dlsOpen} onClose={() => setDlsOpen(false)} title="DLS Rain Target Calculator" maxWidth="max-w-sm" theme={theme}>
        <div className="space-y-3">
          <label className="block text-xs font-bold">Revised Overs (Max {match.settings.overs})
            <input type="number" min="1" max={match.settings.overs} value={dlsOvers} onChange={e => setDlsOvers(e.target.value)} className={`mt-1 w-full border rounded-xl px-3 py-2 text-sm ${theme.inputBg}`} />
          </label>
          <div className={`p-3 rounded-xl border text-xs space-y-1 ${theme.accentSoft}`}>
            <div>DLS Par Score (at {state.wickets} wkts): <strong className="text-sm">{dlsCalc.parScore}</strong></div>
            <div>Revised Target: <strong className="text-base font-black">{dlsCalc.revisedTarget}</strong> in {dlsOvers} ov</div>
          </div>
          <button onClick={() => {
            const nextInnings = [...match.innings];
            nextInnings[innIdx] = { ...inn, revisedOvers: Math.max(1, Number(dlsOvers) || 1), revisedTarget: dlsCalc.revisedTarget };
            onUpdateMatch({ ...match, innings: nextInnings, updatedAt: Date.now() });
            setDlsOpen(false);
            flash(`DLS Target: ${dlsCalc.revisedTarget} in ${dlsOvers} ov`, 'emerald');
          }} className={`w-full py-2.5 rounded-xl font-bold text-sm ${theme.accentBg}`}>Apply DLS Target</button>
        </div>
      </Modal>

      <Modal open={Boolean(nextInnModal)} onClose={() => setNextInnModal(null)} title={nextInnModal?.isSO ? 'Super Over Setup' : 'Start 2nd Innings'} maxWidth="max-w-md" theme={theme}>
        {nextInnModal && (
          <div className="space-y-3 text-xs">
            <div className={`p-2.5 rounded-xl border font-bold ${theme.accentSoft}`}>Batting: {nextInnModal.nextBat.name} · Bowling: {nextInnModal.nextBowl.name}</div>
            <select value={nOp1} onChange={e => setNOp1(e.target.value)} className={`w-full border rounded-xl px-3 py-2 text-sm ${theme.inputBg}`}>{nextInnModal.nextBat.players.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
            <select value={nOp2} onChange={e => setNOp2(e.target.value)} className={`w-full border rounded-xl px-3 py-2 text-sm ${theme.inputBg}`}>{nextInnModal.nextBat.players.filter(p => p.id !== nOp1).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
            <select value={nBowl} onChange={e => setNBowl(e.target.value)} className={`w-full border rounded-xl px-3 py-2 text-sm ${theme.inputBg}`}>{nextInnModal.nextBowl.players.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
            <button onClick={startNextInnings} className={`w-full py-2.5 rounded-xl font-bold text-sm ${theme.accentBg}`}>Begin Innings</button>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(editBall)} onClose={() => setEditBall(null)} title="Edit Previous Ball" maxWidth="max-w-sm" theme={theme}>
        {editBall && (
          <div className="space-y-3">
            <label className="block text-xs font-bold">Runs off Bat
              <input type="number" min="0" max="7" value={editBall.runsOffBat} onChange={e => setEditBall({ ...editBall, runsOffBat: e.target.value })} className={`mt-1 w-full border rounded-xl px-3 py-2 text-sm ${theme.inputBg}`} />
            </label>
            <label className="block text-xs font-bold">Commentary
              <textarea rows={3} value={editBall.commentary} onChange={e => setEditBall({ ...editBall, commentary: e.target.value })} className={`mt-1 w-full border rounded-xl px-3 py-2 text-xs ${theme.inputBg}`} />
            </label>
            <button onClick={() => {
              const deliv = [...inn.deliveries];
              deliv[editBall.index] = { ...deliv[editBall.index], runsOffBat: Number(editBall.runsOffBat) || 0, commentary: editBall.commentary };
              const nextInnings = [...match.innings];
              nextInnings[innIdx] = { ...inn, deliveries: deliv };
              onUpdateMatch({ ...match, innings: nextInnings, updatedAt: Date.now() });
              setEditBall(null);
            }} className={`w-full py-2.5 rounded-xl font-bold text-sm ${theme.accentBg}`}>Save Changes</button>
          </div>
        )}
      </Modal>
    </div>
  );
}

// ============================================================================
// 9. FULL SCORECARD, ANALYTICS, TOURNAMENTS & BROADCAST OVERLAYS
// ============================================================================
function FullScorecardView({ match, theme }) {
  const [innTab, setInnTab] = useState(0);
  const [subTab, setSubTab] = useState('batting');
  const states = useMemo(() => (match.innings || []).map((inn, i) => {
    const batT = inn.battingTeamId === match.teamA.id ? match.teamA : match.teamB;
    const bowlT = inn.bowlingTeamId === match.teamA.id ? match.teamA : match.teamB;
    const prevSt = i === 1 && match.innings[0] ? computeInningsState(match.innings[0], match.innings[0].battingTeamId === match.teamA.id ? match.teamA : match.teamB, match.innings[0].bowlingTeamId === match.teamA.id ? match.teamA : match.teamB, match.settings, null) : null;
    return { inn, batT, state: computeInningsState(inn, batT, bowlT, match.settings, prevSt ? prevSt.totalRuns + 1 : null) };
  }), [match]);

  const active = states[innTab] || states[0];
  if (!active?.state) return <div className={`p-8 text-center text-xs ${theme.textMuted}`}>No scorecard data yet.</div>;
  const st = active.state;

  const exportCSV = () => {
    const rows = [
      [APP_NAME, `Developed by ${DEVELOPER_NAME}`],
      ['Match', match.title, 'Venue', match.venue, 'Score', `${st.totalRuns}/${st.wickets} (${st.oversDisplay})`],
      ['Batter', 'Dismissal', 'R', 'B', '4s', '6s', 'SR'],
      ...st.sortedBatters.map(b => [b.name, b.isOut ? b.dismissalText : b.status, b.runs, b.balls, b.fours, b.sixes, b.balls ? ((b.runs / b.balls) * 100).toFixed(1) : '0.0']),
    ];
    const csv = rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${match.title.replace(/\s+/g, '_')}_Scorecard.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {states.map((s, i) => <button key={i} onClick={() => setInnTab(i)} className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${innTab === i ? theme.accentBg : theme.btnSecondary}`}>{s.batT.short}: {s.state?.totalRuns}/{s.state?.wickets} ({s.state?.oversDisplay})</button>)}
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 ${theme.btnSecondary}`}><Download className="w-3.5 h-3.5" /> CSV</button>
          <button onClick={() => window.print()} className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 ${theme.accentBg}`}><Printer className="w-3.5 h-3.5" /> Print / PDF</button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {['batting', 'bowling', 'fow', 'partnerships', 'overs', 'commentary'].map(t => (
          <button key={t} onClick={() => setSubTab(t)} className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize border ${subTab === t ? theme.accentBg : theme.btnSecondary}`}>{t === 'fow' ? 'Fall of Wickets' : t}</button>
        ))}
      </div>

      <div className={`${theme.cardBg} border ${theme.border} rounded-2xl overflow-hidden shadow-sm`}>
        {subTab === 'batting' && (
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm">
              <thead className={`${theme.cardSubBg} ${theme.textMuted}`}><tr><th className="text-left px-4 py-2">Batter</th><th className="text-left px-3 py-2">Status</th><th className="text-right px-3 py-2">R</th><th className="text-right px-3 py-2">B</th><th className="text-right px-3 py-2">4s</th><th className="text-right px-3 py-2">6s</th><th className="text-right px-4 py-2">SR</th></tr></thead>
              <tbody className={`divide-y ${theme.border}`}>
                {st.sortedBatters.map(b => (
                  <tr key={b.id}><td className={`px-4 py-2 font-bold ${theme.textMain}`}>{b.name}</td><td className={`px-3 py-2 text-xs ${theme.textMuted}`}>{b.status === 'did_not_bat' ? 'DNB' : b.isOut ? b.dismissalText : 'not out'}</td><td className="px-3 py-2 text-right font-black">{b.runs}</td><td className="px-3 py-2 text-right">{b.balls}</td><td className="px-3 py-2 text-right">{b.fours}</td><td className="px-3 py-2 text-right">{b.sixes}</td><td className="px-4 py-2 text-right font-mono text-xs">{b.balls ? ((b.runs / b.balls) * 100).toFixed(1) : '0.0'}</td></tr>
                ))}
              </tbody>
            </table>
            <div className={`px-4 py-3 border-t ${theme.border} ${theme.cardSubBg} text-xs flex flex-wrap justify-between`}>
              <span>Extras: {st.extras.total} (WD {st.extras.wides}, NB {st.extras.noBalls}, B {st.extras.byes}, LB {st.extras.legByes}, P {st.extras.penalty})</span>
              <span className="font-black">Total: {st.totalRuns}/{st.wickets} ({st.oversDisplay} ov)</span>
            </div>
          </div>
        )}
        {subTab === 'bowling' && (
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm">
              <thead className={`${theme.cardSubBg} ${theme.textMuted}`}><tr><th className="text-left px-4 py-2">Bowler</th><th className="text-right px-3 py-2">O</th><th className="text-right px-3 py-2">M</th><th className="text-right px-3 py-2">R</th><th className="text-right px-3 py-2">W</th><th className="text-right px-3 py-2">WD</th><th className="text-right px-3 py-2">NB</th><th className="text-right px-4 py-2">ECO</th></tr></thead>
              <tbody className={`divide-y ${theme.border}`}>
                {st.sortedBowlers.map(bw => (
                  <tr key={bw.id}><td className={`px-4 py-2 font-bold ${theme.textMain}`}>{bw.name}</td><td className="px-3 py-2 text-right">{formatOvers(bw.legalBalls, st.bpo)}</td><td className="px-3 py-2 text-right">{bw.maidens}</td><td className="px-3 py-2 text-right">{bw.runsConceded}</td><td className="px-3 py-2 text-right font-black text-rose-600">{bw.wickets}</td><td className="px-3 py-2 text-right">{bw.wides}</td><td className="px-3 py-2 text-right">{bw.noBalls}</td><td className="px-4 py-2 text-right font-mono text-xs">{bw.legalBalls ? (bw.runsConceded / (bw.legalBalls / st.bpo)).toFixed(2) : '0.00'}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {subTab === 'fow' && <div className="p-4 space-y-2">{st.fallOfWickets.length ? st.fallOfWickets.map(f => <div key={f.wicketNumber} className={`flex justify-between px-3 py-2 rounded-xl border ${theme.border} ${theme.cardSubBg} text-xs`}><span className="font-bold">{f.wicketNumber}-{f.score} ({f.playerName}, {f.over} ov)</span><span className={theme.textMuted}>{f.dismissalText}</span></div>) : <div className={`text-xs text-center py-6 ${theme.textMuted}`}>No wickets fallen.</div>}</div>}
        {subTab === 'partnerships' && <div className="p-4 space-y-2">{st.allPartnerships.map((p, i) => <div key={i} className={`flex justify-between px-3 py-2 rounded-xl border ${theme.border} ${theme.cardSubBg} text-xs`}><span className="font-bold">{p.batter1Name} & {p.batter2Name}</span><span className={`font-black ${theme.accentText}`}>{p.runs} ({p.balls}b)</span></div>)}</div>}
        {subTab === 'overs' && <div className="p-4 space-y-2">{st.allOvers.map(ov => <div key={ov.overNumber} className={`flex flex-wrap justify-between gap-2 px-3 py-2 rounded-xl border ${theme.border} ${theme.cardSubBg} text-xs`}><span className="font-bold">Over {ov.overNumber} ({ov.runsInOver}r)</span><div className="flex flex-wrap gap-1">{ov.balls.map((b, i) => <BallChip key={i} label={b.label} />)}</div></div>)}</div>}
        {subTab === 'commentary' && (
          <div className="p-4 space-y-1.5 max-h-96 overflow-y-auto">
            {(active.inn.deliveries || []).slice().reverse().map(d => (
              <div key={d.id} className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${theme.border} ${theme.cardSubBg} text-xs`}>
                <BallChip label={getBallLabel(d)} /><span className={theme.textSub}>{d.commentary}</span>
              </div>
            ))}
            {!active.inn.deliveries?.length && <div className={`text-xs text-center py-6 ${theme.textMuted}`}>No commentary recorded yet.</div>}
          </div>
        )}
      </div>
    </div>
  );
}

function AnalyticsView({ match, theme }) {
  const [innIdx, setInnIdx] = useState(0);
  const s1 = useMemo(() => match.innings[0] ? computeInningsState(match.innings[0], match.innings[0].battingTeamId === match.teamA.id ? match.teamA : match.teamB, match.innings[0].bowlingTeamId === match.teamA.id ? match.teamA : match.teamB, match.settings, null) : null, [match]);
  const s2 = useMemo(() => match.innings[1] ? computeInningsState(match.innings[1], match.innings[1].battingTeamId === match.teamA.id ? match.teamA : match.teamB, match.innings[1].bowlingTeamId === match.teamA.id ? match.teamA : match.teamB, match.settings, s1 ? s1.totalRuns + 1 : null) : null, [match, s1]);
  const activeState = innIdx === 1 && s2 ? s2 : s1;
  const activeInn = match.innings[innIdx] || match.innings[0];
  const batT = activeInn?.battingTeamId === match.teamA.id ? match.teamA : match.teamB;
  const bowlT = activeInn?.bowlingTeamId === match.teamA.id ? match.teamA : match.teamB;

  const [selBat, setSelBat] = useState(batT?.players?.[0]?.id || '');
  const [selBowl, setSelBowl] = useState(bowlT?.players?.[0]?.id || '');
  const h2h = activeState?.h2h?.[selBat]?.[selBowl] || { runs: 0, balls: 0, fours: 0, sixes: 0, dots: 0, dismissals: 0 };

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className={`text-xl font-black ${theme.textMain}`}>Match Analytics & SVG Visuals</h2>
        <div className="flex gap-2">
          {s1 && <button onClick={() => setInnIdx(0)} className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${innIdx === 0 ? theme.accentBg : theme.btnSecondary}`}>Innings 1</button>}
          {s2 && <button onClick={() => setInnIdx(1)} className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${innIdx === 1 ? theme.accentBg : theme.btnSecondary}`}>Innings 2</button>}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className={`${theme.cardBg} border ${theme.border} rounded-2xl p-4 shadow-sm`}><h4 className="text-sm font-extrabold mb-2">Run Worm</h4><RunWormSVG s1={s1} s2={s2} team1Name={match.teamA.short} team2Name={match.teamB.short} theme={theme} /></div>
        <div className={`${theme.cardBg} border ${theme.border} rounded-2xl p-4 shadow-sm`}><h4 className="text-sm font-extrabold mb-2">Manhattan (Runs/Over)</h4><ManhattanSVG overs={activeState?.allOvers} theme={theme} /></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className={`${theme.cardBg} border ${theme.border} rounded-2xl p-4 shadow-sm`}><h4 className="text-sm font-extrabold mb-2">Wagon Wheel</h4><WagonWheelSVG shots={activeState?.wagonWheelShots} theme={theme} /></div>
        <div className={`${theme.cardBg} border ${theme.border} rounded-2xl p-4 shadow-sm`}><h4 className="text-sm font-extrabold mb-2">Pitch Map</h4><PitchMapSVG balls={activeState?.pitchMapBalls} theme={theme} /></div>
        <div className={`${theme.cardBg} border ${theme.border} rounded-2xl p-4 shadow-sm`}><h4 className="text-sm font-extrabold mb-2">Bowling Economy</h4><BowlingEconomySVG bowlers={activeState?.sortedBowlers} bpo={match.settings?.ballsPerOver || 6} theme={theme} /></div>
      </div>

      <div className={`${theme.cardBg} border ${theme.border} rounded-2xl p-4 space-y-3 shadow-sm`}>
        <h4 className="text-sm font-extrabold">Batter vs Bowler Head-to-Head</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <select value={selBat} onChange={e => setSelBat(e.target.value)} className={`border rounded-xl px-3 py-2 text-xs font-bold ${theme.inputBg}`}>{(batT?.players || []).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
          <select value={selBowl} onChange={e => setSelBowl(e.target.value)} className={`border rounded-xl px-3 py-2 text-xs font-bold ${theme.inputBg}`}>{(bowlT?.players || []).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-xs">
          {[
            { l: 'Runs', v: h2h.runs }, { l: 'Balls', v: h2h.balls },
            { l: 'SR', v: h2h.balls ? ((h2h.runs / h2h.balls) * 100).toFixed(1) : '0.0' },
            { l: '4s / 6s', v: `${h2h.fours}/${h2h.sixes}` }, { l: 'Dots', v: h2h.dots }, { l: 'Outs', v: h2h.dismissals },
          ].map(x => <div key={x.l} className={`p-2 rounded-xl border ${theme.border} ${theme.cardSubBg}`}><div className={`text-[10px] ${theme.textMuted}`}>{x.l}</div><div className="text-sm font-black">{x.v}</div></div>)}
        </div>
      </div>
    </div>
  );
}

function PublicLiveView({ match, onBack, theme }) {
  if (!match) return <div className={`min-h-screen ${theme.pageBg} ${theme.textMain} flex items-center justify-center p-6`}><div className="text-center space-y-3"><p className="font-bold">Match not found or syncing...</p>{onBack && <button onClick={onBack} className={`px-4 py-2 rounded-xl text-xs font-bold ${theme.accentBg}`}>Back</button>}</div></div>;
  const innIdx = match.currentInningsIndex || 0;
  const inn = match.innings[innIdx];
  const batT = inn?.battingTeamId === match.teamA.id ? match.teamA : match.teamB;
  const bowlT = inn?.bowlingTeamId === match.teamA.id ? match.teamA : match.teamB;
  const s1 = match.innings[0] ? computeInningsState(match.innings[0], match.innings[0].battingTeamId === match.teamA.id ? match.teamA : match.teamB, match.innings[0].bowlingTeamId === match.teamA.id ? match.teamA : match.teamB, match.settings, null) : null;
  const state = computeInningsState(inn, batT, bowlT, match.settings, innIdx === 1 && s1 ? s1.totalRuns + 1 : null);
  const wp = computeWinProbability(state, innIdx);

  return (
    <div className={`min-h-screen ${theme.pageBg} ${theme.textMain} p-4 sm:p-6`}>
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div><div className={`text-sm font-black ${theme.accentText}`}>{APP_NAME} — LIVE</div><div className={`text-[11px] ${theme.textMuted}`}>Developed by {DEVELOPER_NAME}</div></div>
          <div className="flex items-center gap-2"><LiveClock theme={theme} compact />{onBack && <button onClick={onBack} className={`px-3 py-1.5 rounded-xl text-xs font-bold ${theme.btnSecondary}`}>Exit Preview</button>}</div>
        </div>
        {state && (
          <div className={`${theme.heroBg} border rounded-3xl p-5 space-y-2 shadow-sm`}>
            <div className="text-xs font-black text-rose-600">● LIVE · {match.venue}</div>
            <div className="text-2xl sm:text-3xl font-black">{batT.name}: <span className={theme.accentText}>{state.totalRuns}/{state.wickets}</span> <span className={`text-base ${theme.textMuted}`}>({state.oversDisplay}/{state.maxOvers})</span></div>
            <div className="flex flex-wrap gap-3 text-xs font-bold"><span>CRR {state.crr.toFixed(2)}</span>{state.target && <span>Target {state.target} · Need {state.runsRequired} off {state.ballsRemaining}b</span>}</div>
            <div className="flex flex-wrap gap-1.5">{state.lastSix.map((l, i) => <BallChip key={i} label={l} />)}</div>
          </div>
        )}
        <WinProbabilityBar battingName={batT.short} bowlingName={bowlT.short} battingPct={wp.battingPct} bowlingPct={wp.bowlingPct} theme={theme} />
        <FullScorecardView match={match} theme={theme} />
      </div>
    </div>
  );
}

function OBSTvOverlay({ match, onBack }) {
  if (!match) return <div className="min-h-screen bg-slate-950 text-white p-6">Loading TV Overlay...</div>;
  const innIdx = match.currentInningsIndex || 0;
  const inn = match.innings[innIdx];
  const batT = inn?.battingTeamId === match.teamA.id ? match.teamA : match.teamB;
  const bowlT = inn?.bowlingTeamId === match.teamA.id ? match.teamA : match.teamB;
  const s1 = match.innings[0] ? computeInningsState(match.innings[0], match.innings[0].battingTeamId === match.teamA.id ? match.teamA : match.teamB, match.innings[0].bowlingTeamId === match.teamA.id ? match.teamA : match.teamB, match.settings, null) : null;
  const state = computeInningsState(inn, batT, bowlT, match.settings, innIdx === 1 && s1 ? s1.totalRuns + 1 : null);
  const st = state?.batters?.[state.strikerId];
  const nst = state?.batters?.[state.nonStrikerId];
  const bw = state?.bowlers?.[state.currentBowlerId];
  const lastDelivery = (inn?.deliveries || [])[(inn?.deliveries?.length || 0) - 1];
  const flashTag = lastDelivery?.isWicket ? 'WICKET!' : lastDelivery?.runsOffBat === 6 ? 'SIX!' : lastDelivery?.runsOffBat === 4 ? 'FOUR!' : '';

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-end p-4 sm:p-8 relative">
      {onBack && <button onClick={onBack} className="absolute top-4 right-4 px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-bold">Exit TV Overlay</button>}
      {flashTag && (
        <div className={`max-w-xs mx-auto mb-4 px-6 py-2 rounded-full font-black text-sm tracking-widest animate-bounce shadow-xl ${flashTag === 'WICKET!' ? 'bg-rose-600' : flashTag === 'SIX!' ? 'bg-amber-500 text-slate-950' : 'bg-emerald-500 text-slate-950'}`}>
          {flashTag}
        </div>
      )}
      <div className="max-w-5xl w-full mx-auto rounded-2xl overflow-hidden shadow-2xl border border-emerald-500/40 bg-gradient-to-r from-[#091529] via-[#0f2438] to-[#091529]">
        <div className="px-4 py-1.5 bg-emerald-600 text-slate-950 text-[11px] font-black flex justify-between"><span>{APP_NAME} · {match.title}</span><span>Developed by {DEVELOPER_NAME}</span></div>
        <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-500 text-slate-950 font-black flex items-center justify-center text-lg">{batT.short}</div>
            <div><div className="text-2xl font-black">{state?.totalRuns}/{state?.wickets} <span className="text-sm text-emerald-400">({state?.oversDisplay})</span></div><div className="text-xs text-slate-300">CRR {state?.crr.toFixed(2)}{state?.target ? ` · Need ${state.runsRequired} off ${state.ballsRemaining}b` : ''}</div></div>
          </div>
          <div className="text-xs space-y-1 border-y md:border-y-0 md:border-x border-slate-700 py-2 md:py-0 md:px-4">
            {st && <div className="flex justify-between font-bold text-emerald-300"><span>{st.name} *</span><span>{st.runs} ({st.balls})</span></div>}
            {nst && <div className="flex justify-between text-slate-300"><span>{nst.name}</span><span>{nst.runs} ({nst.balls})</span></div>}
          </div>
          <div className="space-y-1.5">
            {bw && <div className="flex justify-between text-xs font-bold"><span>{bw.name}</span><span className="text-amber-400">{bw.wickets}-{bw.runsConceded} ({formatOvers(bw.legalBalls, state?.bpo)})</span></div>}
            <div className="flex flex-wrap gap-1">{state?.lastSix.map((l, i) => <BallChip key={i} label={l} />)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TournamentView({ tournaments, matches, onSave, onDelete, theme }) {
  const [name, setName] = useState('');
  const [teamsStr, setTeamsStr] = useState('');
  const [selId, setSelId] = useState(tournaments[0]?.id || null);
  const [fA, setFA] = useState('');
  const [fB, setFB] = useState('');
  const [fDate, setFDate] = useState(() => new Date().toISOString().slice(0, 10));
  const active = tournaments.find(t => t.id === selId) || tournaments[0];

  const table = useMemo(() => {
    if (!active) return [];
    const map = {};
    (active.teams || []).forEach(t => { map[t] = { team: t, p: 0, w: 0, l: 0, t: 0, nr: 0, pts: 0, rf: 0, of: 0, ra: 0, oa: 0 }; });
    matches.filter(m => m.tournamentName?.toLowerCase() === active.name.toLowerCase()).forEach(m => {
      if (m.innings?.length < 2) return;
      const b1 = m.innings[0].battingTeamId === m.teamA.id ? m.teamA : m.teamB;
      const b2 = m.innings[1].battingTeamId === m.teamA.id ? m.teamA : m.teamB;
      const st1 = computeInningsState(m.innings[0], b1, b2, m.settings, null);
      const st2 = computeInningsState(m.innings[1], b2, b1, m.settings, st1 ? st1.totalRuns + 1 : null);
      const res = computeMatchResult(m, st1, st2, null, null);
      if (!res || !st1 || !st2) return;
      [b1.name, b2.name].forEach(tn => { if (!map[tn]) map[tn] = { team: tn, p: 0, w: 0, l: 0, t: 0, nr: 0, pts: 0, rf: 0, of: 0, ra: 0, oa: 0 }; });
      const bpo = m.settings?.ballsPerOver || 6;
      const o1 = Math.max(0.1, st1.totalLegalBalls / bpo), o2 = Math.max(0.1, st2.totalLegalBalls / bpo);
      map[b1.name].p++; map[b2.name].p++;
      map[b1.name].rf += st1.totalRuns; map[b1.name].of += o1; map[b1.name].ra += st2.totalRuns; map[b1.name].oa += o2;
      map[b2.name].rf += st2.totalRuns; map[b2.name].of += o2; map[b2.name].ra += st1.totalRuns; map[b2.name].oa += o1;
      if (res.isTie) { map[b1.name].t++; map[b2.name].t++; map[b1.name].pts++; map[b2.name].pts++; }
      else if (res.winnerName === b1.name) { map[b1.name].w++; map[b1.name].pts += 2; map[b2.name].l++; }
      else { map[b2.name].w++; map[b2.name].pts += 2; map[b1.name].l++; }
    });
    return Object.values(map).map(r => ({ ...r, nrr: (r.of ? r.rf / r.of : 0) - (r.oa ? r.ra / r.oa : 0) })).sort((a, b) => b.pts - a.pts || b.nrr - a.nrr);
  }, [active, matches]);

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <h2 className={`text-xl font-black ${theme.textMain}`}>Tournament Management</h2>
      <div className={`${theme.cardBg} border ${theme.border} rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-2 shadow-sm`}>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Tournament Name" className={`border rounded-xl px-3 py-2 text-xs ${theme.inputBg}`} />
        <input value={teamsStr} onChange={e => setTeamsStr(e.target.value)} placeholder="Teams (comma separated)" className={`border rounded-xl px-3 py-2 text-xs ${theme.inputBg}`} />
        <button onClick={() => {
          if (!name.trim()) return;
          const t = { id: uid('tour'), name: name.trim(), teams: teamsStr.split(',').map(s => s.trim()).filter(Boolean), fixtures: [], createdAt: Date.now() };
          if (!t.teams.length) t.teams = ['Team Tigers', 'Team Eagles'];
          onSave(t); setSelId(t.id); setName(''); setTeamsStr('');
        }} className={`rounded-xl px-4 py-2 text-xs font-bold ${theme.accentBg}`}>+ Create Tournament</button>
      </div>

      {tournaments.length > 0 && <div className="flex flex-wrap gap-2">{tournaments.map(t => <button key={t.id} onClick={() => setSelId(t.id)} className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${active?.id === t.id ? theme.accentBg : theme.btnSecondary}`}>{t.name}</button>)}</div>}

      {active ? (
        <div className="space-y-4">
          <div className={`${theme.cardBg} border ${theme.border} rounded-2xl overflow-hidden shadow-sm`}>
            <div className={`px-4 py-3 ${theme.cardSubBg} border-b ${theme.border} flex justify-between items-center`}>
              <span className="font-extrabold text-sm">{active.name} — Points Table</span>
              <button onClick={() => onDelete(active.id)} className="text-xs font-bold text-rose-600">Delete</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm">
                <thead className={`${theme.cardSubBg} ${theme.textMuted}`}><tr><th className="text-left px-4 py-2">Team</th><th className="text-right px-3 py-2">P</th><th className="text-right px-3 py-2">W</th><th className="text-right px-3 py-2">L</th><th className="text-right px-3 py-2">T</th><th className="text-right px-3 py-2">NR</th><th className="text-right px-3 py-2">PTS</th><th className="text-right px-4 py-2">NRR</th></tr></thead>
                <tbody className={`divide-y ${theme.border}`}>
                  {table.map(r => <tr key={r.team}><td className="px-4 py-2 font-bold">{r.team}</td><td className="px-3 py-2 text-right">{r.p}</td><td className={`px-3 py-2 text-right font-bold ${theme.accentText}`}>{r.w}</td><td className="px-3 py-2 text-right text-rose-600">{r.l}</td><td className="px-3 py-2 text-right">{r.t}</td><td className="px-3 py-2 text-right">{r.nr}</td><td className="px-3 py-2 text-right font-black">{r.pts}</td><td className="px-4 py-2 text-right font-mono text-xs">{r.nrr >= 0 ? `+${r.nrr.toFixed(3)}` : r.nrr.toFixed(3)}</td></tr>)}
                </tbody>
              </table>
            </div>
          </div>

          <div className={`${theme.cardBg} border ${theme.border} rounded-2xl p-4 space-y-3 shadow-sm`}>
            <h4 className={`text-xs font-extrabold uppercase ${theme.textMuted}`}>Scheduled Fixtures</h4>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input value={fA} onChange={e => setFA(e.target.value)} placeholder="Team A" className={`border rounded-xl px-3 py-2 text-xs ${theme.inputBg}`} />
              <input value={fB} onChange={e => setFB(e.target.value)} placeholder="Team B" className={`border rounded-xl px-3 py-2 text-xs ${theme.inputBg}`} />
              <input type="date" value={fDate} onChange={e => setFDate(e.target.value)} className={`border rounded-xl px-3 py-2 text-xs ${theme.inputBg}`} />
              <button onClick={() => { if (!fA.trim() || !fB.trim()) return; onSave({ ...active, fixtures: [...(active.fixtures || []), { id: uid('fix'), a: fA.trim(), b: fB.trim(), date: fDate }] }); setFA(''); setFB(''); }} className={`rounded-xl px-3 py-2 text-xs font-bold ${theme.accentBg}`}>+ Add Fixture</button>
            </div>
            {(active.fixtures || []).map(f => <div key={f.id} className={`flex justify-between px-3 py-2 rounded-xl border ${theme.border} ${theme.cardSubBg} text-xs`}><span className="font-bold">{f.a} vs {f.b}</span><span className={theme.textMuted}>{f.date}</span></div>)}
          </div>
        </div>
      ) : <div className={`${theme.cardBg} border ${theme.border} rounded-2xl p-8 text-center text-xs ${theme.textMuted}`}>Create a tournament above to manage points tables & fixtures.</div>}
    </div>
  );
}

// ============================================================================
// 10. MAIN APPLICATION CONTROLLER
// ============================================================================
function CricketScorerApp() {
  const initialRoute = useMemo(() => {
    try {
      const p = new URLSearchParams(window.location.search);
      if (p.get('live')) return { mode: 'public', matchId: p.get('live') };
      if (p.get('tv')) return { mode: 'tv', matchId: p.get('tv') };
    } catch (e) { /* ignore */ }
    return { mode: 'app', matchId: null };
  }, []);

  const [fbUser, setFbUser] = useState(null);
  const [cloudReady, setCloudReady] = useState(false);
  const [scorer, setScorer] = useState(() => {
    try {
      const raw = window.sessionStorage?.getItem('te_scorer_session');
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  });
  const [themeId, setThemeId] = useState('daylightPitch');
  const [sfxMuted, setSfxMuted] = useState(false);

  const [matches, setMatches] = useState([]);
  const [savedTeams, setSavedTeams] = useState([]);
  const [tournaments, setTournaments] = useState([]);
  const [activeMatchId, setActiveMatchId] = useState(initialRoute.matchId);
  const [page, setPage] = useState('home');
  const [overlay, setOverlay] = useState(initialRoute.mode !== 'app' ? initialRoute : null);
  const [shareId, setShareId] = useState(null);
  const [copied, setCopied] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const theme = THEMES[themeId] || THEMES.daylightPitch;

  const handleLogin = useCallback((userObj) => {
    setScorer(userObj);
    try { window.sessionStorage?.setItem('te_scorer_session', JSON.stringify(userObj)); } catch (e) {}
  }, []);

  const handleLogout = useCallback(() => {
    setScorer(null);
    try { window.sessionStorage?.removeItem('te_scorer_session'); } catch (e) {}
  }, []);

  // Firebase Auth (RULE 3: Auth before queries)
  useEffect(() => {
    if (!fbAuth) return;
    let unsub = () => {};
    (async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) await signInWithCustomToken(fbAuth, __initial_auth_token);
        else await signInAnonymously(fbAuth);
      } catch (e) { /* local fallback */ }
    })();
    try { unsub = onAuthStateChanged(fbAuth, setFbUser); } catch (e) { /* ignore */ }
    return () => { try { unsub(); } catch (e) {} };
  }, []);

  // Firestore Real-Time Sync (RULE 1 & RULE 2)
  useEffect(() => {
    if (!fbDb || !fbUser) return;
    const unsubs = [];
    const sub = (col, setter) => {
      try {
        const u = onSnapshot(collection(fbDb, 'artifacts', fbAppId, 'public', 'data', col), snap => {
          setter(snap.docs.map(d => d.data()).sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0)));
          setCloudReady(true);
        }, () => setCloudReady(false));
        unsubs.push(u);
      } catch (e) { setCloudReady(false); }
    };
    sub('matches', setMatches);
    sub('teams', setSavedTeams);
    sub('tournaments', setTournaments);
    return () => unsubs.forEach(u => { try { u(); } catch (e) {} });
  }, [fbUser]);

  const writeDoc = useCallback(async (col, id, data) => {
    if (!fbDb || !fbUser) return;
    try { await setDoc(doc(fbDb, 'artifacts', fbAppId, 'public', 'data', col, id), data); } catch (e) {}
  }, [fbUser]);

  const delDoc = useCallback(async (col, id) => {
    if (!fbDb || !fbUser) return;
    try { await deleteDoc(doc(fbDb, 'artifacts', fbAppId, 'public', 'data', col, id)); } catch (e) {}
  }, [fbUser]);

  const saveMatch = useCallback(m => { setMatches(prev => [m, ...prev.filter(x => x.id !== m.id)]); setActiveMatchId(m.id); writeDoc('matches', m.id, m); }, [writeDoc]);
  const deleteMatch = useCallback(id => { setMatches(prev => prev.filter(x => x.id !== id)); if (activeMatchId === id) setActiveMatchId(null); delDoc('matches', id); setDeleteTarget(null); }, [activeMatchId, delDoc]);
  const saveTeam = useCallback(t => { setSavedTeams(prev => [t, ...prev.filter(x => x.id !== t.id)]); writeDoc('teams', t.id, t); }, [writeDoc]);
  const saveTour = useCallback(t => { setTournaments(prev => [t, ...prev.filter(x => x.id !== t.id)]); writeDoc('tournaments', t.id, t); }, [writeDoc]);
  const deleteTour = useCallback(id => { setTournaments(prev => prev.filter(x => x.id !== id)); delDoc('tournaments', id); }, [delDoc]);

  const activeMatch = useMemo(() => matches.find(m => m.id === activeMatchId) || matches[0] || null, [matches, activeMatchId]);

  const leaderboards = useMemo(() => {
    const bat = {}, bowl = {};
    matches.forEach(m => (m.innings || []).forEach(inn => {
      const bT = inn.battingTeamId === m.teamA.id ? m.teamA : m.teamB;
      const bwT = inn.bowlingTeamId === m.teamA.id ? m.teamA : m.teamB;
      const st = computeInningsState(inn, bT, bwT, m.settings, null);
      if (!st) return;
      Object.values(st.batters).forEach(b => {
        if (!b.balls && !b.runs) return;
        const k = b.name.toLowerCase();
        if (!bat[k]) bat[k] = { name: b.name, runs: 0, balls: 0, sixes: 0 };
        bat[k].runs += b.runs; bat[k].balls += b.balls; bat[k].sixes += b.sixes;
      });
      Object.values(st.bowlers).forEach(bw => {
        if (!bw.legalBalls && !bw.wickets) return;
        const k = bw.name.toLowerCase();
        if (!bowl[k]) bowl[k] = { name: bw.name, wickets: 0, runs: 0 };
        bowl[k].wickets += bw.wickets; bowl[k].runs += bw.runsConceded;
      });
    }));
    return {
      runs: Object.values(bat).sort((a, b) => b.runs - a.runs).slice(0, 5),
      wickets: Object.values(bowl).sort((a, b) => b.wickets - a.wickets || a.runs - b.runs).slice(0, 5),
      sixes: Object.values(bat).sort((a, b) => b.sixes - a.sixes).slice(0, 5),
    };
  }, [matches]);

  // Public ?live= and ?tv= routes bypass login completely
  if (overlay) {
    const m = matches.find(x => x.id === overlay.matchId) || activeMatch;
    const onBack = initialRoute.mode === 'app' ? () => setOverlay(null) : null;
    return overlay.mode === 'tv' ? <OBSTvOverlay match={m} onBack={onBack} /> : <PublicLiveView match={m} onBack={onBack} theme={theme} />;
  }

  if (!scorer) {
    return <LoginScreen onLogin={handleLogin} theme={theme} themeId={themeId} onChangeTheme={setThemeId} />;
  }

  const navItems = [
    { id: 'home', label: 'Home Dashboard', icon: Activity },
    { id: 'create', label: 'Create Match', icon: Plus },
    { id: 'live', label: 'Live Scoring', icon: Play },
    { id: 'scorecard', label: 'Full Scorecard', icon: Radio },
    { id: 'teams', label: 'Teams & Players', icon: Users },
    { id: 'history', label: 'Match History', icon: Calendar },
    { id: 'tournaments', label: 'Tournaments', icon: Trophy },
    { id: 'analytics', label: 'Analytics & SVG', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'help', label: 'Help & Guide', icon: HelpCircle },
  ];

  const baseUrl = (() => { try { return `${window.location.origin}${window.location.pathname}`; } catch (e) { return ''; } })();
  const liveUrl = shareId ? `${baseUrl}?live=${shareId}` : '';
  const tvUrl = shareId ? `${baseUrl}?tv=${shareId}` : '';
  const copy = (txt, k) => { try { navigator.clipboard?.writeText(txt); } catch (e) {} setCopied(k); setTimeout(() => setCopied(''), 1800); };

  return (
    <div className={`min-h-screen ${theme.pageBg} ${theme.textMain} flex flex-col lg:flex-row transition-colors`}>
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:flex lg:flex-col w-60 shrink-0 ${theme.sidebarBg} border-r ${theme.border} p-4 justify-between`}>
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 text-white font-black text-xs flex items-center justify-center shadow">TE</div>
            <div><div className="text-sm font-black">{APP_SHORT}</div><div className={`text-[10px] font-bold uppercase ${theme.accentText}`}>Cricket Scorer</div></div>
          </div>
          <nav className="space-y-1">
            {navItems.map(item => {
              const Icon = item.icon;
              return (
                <button key={item.id} onClick={() => setPage(item.id)} className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold ${page === item.id ? theme.accentBg : `${theme.textSub} hover:opacity-80`}`}>
                  <Icon className="w-4 h-4" /> <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
        <div className={`pt-3 border-t ${theme.border} text-[11px] ${theme.textMuted}`}>
          Developed by <strong className={theme.accentText}>{DEVELOPER_NAME}</strong>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className={`sticky top-0 z-30 ${theme.headerBg} backdrop-blur border-b ${theme.border} px-4 py-2.5 flex flex-wrap items-center justify-between gap-2`}>
          <div>
            <h1 className="text-sm sm:text-base font-black leading-tight">{APP_NAME}</h1>
            <div className={`text-[10px] font-semibold ${theme.textMuted}`}>{cloudReady ? '● Cloud Sync Active' : '● Session Mode'} · {scorer.displayName}</div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <LiveClock theme={theme} compact />
            <ThemeSwitcher themeId={themeId} onChangeTheme={setThemeId} theme={theme} />
            <button onClick={() => setSfxMuted(m => !m)} className={`p-2 rounded-xl border ${theme.border} ${theme.cardSubBg}`} title="Toggle SFX">
              {sfxMuted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className={`w-4 h-4 ${theme.accentText}`} />}
            </button>
            <button onClick={handleLogout} className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 ${theme.btnSecondary}`}>
              <LogOut className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        {/* Mobile Nav */}
        <div className={`lg:hidden flex items-center gap-1.5 overflow-x-auto px-3 py-2 border-b ${theme.border} ${theme.sidebarBg}`}>
          {navItems.map(item => {
            const Icon = item.icon;
            return <button key={item.id} onClick={() => setPage(item.id)} className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 inline-flex items-center gap-1 ${page === item.id ? theme.accentBg : theme.btnSecondary}`}><Icon className="w-3.5 h-3.5" /> {item.label}</button>;
          })}
        </div>

        <main className="flex-1 p-4 sm:p-6">
          {page === 'home' && (
            <div className="max-w-5xl mx-auto space-y-5">
              <div className={`${theme.heroBg} border rounded-3xl p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm`}>
                <div className="space-y-1.5">
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${theme.accentSoft}`}>LIVE CRICKET SCORING 2026</span>
                  <h2 className="text-2xl sm:text-3xl font-black">{APP_NAME}</h2>
                  <p className={`text-xs sm:text-sm ${theme.textSub}`}>Developed by <strong className={theme.accentText}>{DEVELOPER_NAME}</strong></p>
                </div>
                <div className="flex flex-col sm:items-end gap-2.5">
                  <LiveClock theme={theme} />
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => setPage('create')} className={`px-4 py-2.5 rounded-xl font-bold text-xs inline-flex items-center gap-1.5 shadow ${theme.accentBg}`}><Plus className="w-4 h-4" /> Create Match</button>
                    {activeMatch && <button onClick={() => setPage('live')} className={`px-4 py-2.5 rounded-xl font-bold text-xs inline-flex items-center gap-1.5 ${theme.btnSecondary}`}><Play className="w-4 h-4" /> Resume Scoring</button>}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[{ l: 'Matches', v: matches.length }, { l: 'Saved Teams', v: savedTeams.length }, { l: 'Tournaments', v: tournaments.length }, { l: 'Theme', v: theme.name }].map(c => (
                  <div key={c.l} className={`${theme.cardBg} border ${theme.border} rounded-2xl p-4 shadow-sm`}><div className={`text-xs ${theme.textMuted}`}>{c.l}</div><div className="text-lg font-black mt-0.5">{c.v}</div></div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  { t: 'Orange Cap (Runs)', l: leaderboards.runs, f: x => `${x.runs}r` },
                  { t: 'Purple Cap (Wickets)', l: leaderboards.wickets, f: x => `${x.wickets}w` },
                  { t: 'Six Kings', l: leaderboards.sixes, f: x => `${x.sixes} x 6s` },
                ].map(b => (
                  <div key={b.t} className={`${theme.cardBg} border ${theme.border} rounded-2xl p-4 space-y-2 shadow-sm`}>
                    <h4 className={`text-xs font-extrabold uppercase ${theme.accentText}`}>{b.t}</h4>
                    {b.l.length ? b.l.slice(0, 3).map((p, i) => <div key={i} className="flex justify-between text-xs"><span className="font-bold">{i + 1}. {p.name}</span><span>{b.f(p)}</span></div>) : <div className={`text-xs ${theme.textMuted}`}>Score matches to populate.</div>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {page === 'create' && <NewMatchWizard savedTeams={savedTeams} onSaveTeam={saveTeam} onCreateMatch={m => { saveMatch(m); setPage('live'); }} theme={theme} />}
          {page === 'live' && (activeMatch ? <LiveScoringView match={activeMatch} onUpdateMatch={saveMatch} onOpenShare={setShareId} onOpenPreview={(mode, matchId) => setOverlay({ mode, matchId })} sfxMuted={sfxMuted} theme={theme} /> : <div className="text-center py-12 space-y-3"><p className="font-bold">No active match.</p><button onClick={() => setPage('create')} className={`px-4 py-2 rounded-xl text-xs font-bold ${theme.accentBg}`}>Create New Match</button></div>)}
          {page === 'scorecard' && (activeMatch ? <FullScorecardView match={activeMatch} theme={theme} /> : <div className={`text-center py-12 text-xs ${theme.textMuted}`}>Select or create a match first.</div>)}
          {page === 'analytics' && (activeMatch ? <AnalyticsView match={activeMatch} theme={theme} /> : <div className={`text-center py-12 text-xs ${theme.textMuted}`}>Select or create a match first.</div>)}

          {page === 'teams' && (
            <div className="max-w-5xl mx-auto space-y-4">
              <h2 className="text-xl font-black">Teams & Career Leaderboards</h2>
              <div className={`${theme.cardBg} border ${theme.border} rounded-2xl p-4 space-y-3 shadow-sm`}>
                <h4 className="text-sm font-extrabold">Reusable Teams ({savedTeams.length})</h4>
                {savedTeams.length ? <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{savedTeams.map(t => <div key={t.id} className={`p-3 rounded-xl border ${theme.border} ${theme.cardSubBg}`}><div className="font-bold text-sm">{t.name} ({t.players?.length || 0})</div><div className={`text-xs ${theme.textMuted}`}>{t.players?.slice(0, 5).map(p => p.name).join(', ')}...</div></div>)}</div> : <div className={`text-xs ${theme.textMuted}`}>Save teams during Match Setup to reuse them.</div>}
              </div>
            </div>
          )}

          {page === 'history' && (
            <div className="max-w-5xl mx-auto space-y-4">
              <h2 className="text-xl font-black">Match History</h2>
              {matches.length ? matches.map(m => (
                <div key={m.id} className={`${theme.cardBg} border ${theme.border} rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2 shadow-sm`}>
                  <div><div className="font-extrabold text-sm">{m.title}</div><div className={`text-xs ${theme.textMuted}`}>{m.venue} · {m.date} · {m.format}</div></div>
                  <div className="flex flex-wrap gap-1.5">
                    <button onClick={() => { setActiveMatchId(m.id); setPage('live'); }} className={`px-3 py-1.5 rounded-xl text-xs font-bold ${theme.accentBg}`}>Resume</button>
                    <button onClick={() => { setActiveMatchId(m.id); setPage('scorecard'); }} className={`px-3 py-1.5 rounded-xl text-xs font-bold ${theme.btnSecondary}`}>Card</button>
                    <button onClick={() => setShareId(m.id)} className={`px-3 py-1.5 rounded-xl text-xs font-bold ${theme.btnSecondary}`}>Share</button>
                    <button onClick={() => setDeleteTarget(m)} className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-rose-600 bg-rose-500/10">Delete</button>
                  </div>
                </div>
              )) : <div className={`${theme.cardBg} border ${theme.border} rounded-2xl p-8 text-center text-xs ${theme.textMuted}`}>No matches recorded yet.</div>}
            </div>
          )}

          {page === 'tournaments' && <TournamentView tournaments={tournaments} matches={matches} onSave={saveTour} onDelete={deleteTour} theme={theme} />}

          {page === 'settings' && (
            <div className="max-w-3xl mx-auto space-y-4">
              <h2 className="text-xl font-black">Settings</h2>
              <div className={`${theme.cardBg} border ${theme.border} rounded-2xl p-5 space-y-4 shadow-sm`}>
                <div>
                  <h4 className="text-sm font-bold mb-2 flex items-center gap-1.5"><Palette className="w-4 h-4" /> Stadium Theme</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {Object.values(THEMES).map(t => (
                      <button key={t.id} onClick={() => setThemeId(t.id)} className={`p-3 rounded-xl border text-left ${themeId === t.id ? theme.accentBg : theme.btnSecondary}`}>
                        <span className="w-4 h-4 rounded-full inline-block mb-1 border border-white/40" style={{ backgroundColor: t.swatch }} />
                        <div className="text-xs font-bold">{t.name}</div>
                      </button>
                    ))}
                  </div>
                </div>
                <div className={`flex items-center justify-between pt-3 border-t ${theme.border}`}>
                  <div><div className="text-sm font-bold">Stadium Sound Effects</div><div className={`text-xs ${theme.textMuted}`}>Audio chimes on boundaries, wickets & milestones.</div></div>
                  <button onClick={() => setSfxMuted(m => !m)} className={`px-4 py-2 rounded-xl text-xs font-bold ${sfxMuted ? theme.btnSecondary : theme.accentBg}`}>{sfxMuted ? 'Muted' : 'Enabled'}</button>
                </div>
              </div>
            </div>
          )}

          {page === 'help' && (
            <div className="max-w-3xl mx-auto space-y-3">
              <h2 className="text-xl font-black">Help & Guide</h2>
              {[
                { t: '1. Match Setup & Playing XI', d: 'Create T10, T20, ODI, Tape Ball, or Custom matches. Use Quick Fill, assign Captain (C) & Wicketkeeper (WK), complete the Toss, and select openers.' },
                { t: '2. Ball-by-Ball Scoring', d: 'Tap 0-6, WD, NB (triggers Free Hit), B, LB, Penalty, or Wicket. Optional Shot & Pitch pills plot live SVG Wagon Wheel & Pitch Map.' },
                { t: '3. Undo, DLS & Super Over', d: 'Undo Ball and Edit Ball recalculate every stat and chart automatically. Use DLS Rain in 2nd innings and Super Over on ties.' },
                { t: '4. Live Share & OBS TV Overlay', d: 'Share ?live=ID for viewers (no login needed) or ?tv=ID as an OBS Browser Source for live streaming.' },
              ].map(x => <div key={x.t} className={`${theme.cardBg} border ${theme.border} rounded-2xl p-4 shadow-sm`}><h3 className={`text-sm font-extrabold ${theme.accentText}`}>{x.t}</h3><p className={`text-xs mt-1 ${theme.textSub}`}>{x.d}</p></div>)}
            </div>
          )}
        </main>

        <footer className={`text-center text-xs py-3 border-t ${theme.border} ${theme.textMuted}`}>
          {APP_NAME} — Developed by <strong className={theme.accentText}>{DEVELOPER_NAME}</strong>
        </footer>
      </div>

      {/* Share Modal */}
      <Modal open={Boolean(shareId)} onClose={() => setShareId(null)} title="Share Live Scorecard & TV Overlay" maxWidth="max-w-md" theme={theme}>
        <div className="space-y-4 text-xs">
          <div className="space-y-1.5">
            <div className="font-bold">Public Live Scorecard URL (No Login)</div>
            <div className="flex gap-1.5">
              <input readOnly value={liveUrl} className={`flex-1 border rounded-xl px-3 py-2 ${theme.inputBg}`} />
              <button onClick={() => copy(liveUrl, 'live')} className={`px-3 py-2 rounded-xl font-bold inline-flex items-center gap-1 ${theme.accentBg}`}><Copy className="w-3.5 h-3.5" /> {copied === 'live' ? 'Copied' : 'Copy'}</button>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <a href={`https://wa.me/?text=${encodeURIComponent(`Watch Live Cricket Score: ${liveUrl}`)}`} target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-lg bg-emerald-600/15 text-emerald-700 font-bold">WhatsApp</a>
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(liveUrl)}`} target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-lg bg-blue-600/15 text-blue-700 font-bold">Facebook</a>
              <a href={`https://t.me/share/url?url=${encodeURIComponent(liveUrl)}`} target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-lg bg-sky-600/15 text-sky-700 font-bold">Telegram</a>
              <button onClick={() => { const id = shareId; setShareId(null); setOverlay({ mode: 'public', matchId: id }); }} className={`ml-auto px-3 py-1.5 rounded-lg font-bold ${theme.btnSecondary}`}>Preview</button>
            </div>
          </div>
          <div className={`pt-3 border-t ${theme.border} space-y-1.5`}>
            <div className="font-bold">OBS TV Broadcast Overlay URL</div>
            <div className="flex gap-1.5">
              <input readOnly value={tvUrl} className={`flex-1 border rounded-xl px-3 py-2 ${theme.inputBg}`} />
              <button onClick={() => copy(tvUrl, 'tv')} className={`px-3 py-2 rounded-xl font-bold inline-flex items-center gap-1 ${theme.btnSecondary}`}><Copy className="w-3.5 h-3.5" /> {copied === 'tv' ? 'Copied' : 'Copy'}</button>
            </div>
            <button onClick={() => { const id = shareId; setShareId(null); setOverlay({ mode: 'tv', matchId: id }); }} className={`px-3 py-1.5 rounded-lg font-bold ${theme.btnSecondary}`}>Preview TV Overlay</button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title="Delete Match" maxWidth="max-w-sm" theme={theme}>
        <div className="space-y-4 text-xs">
          <p>Permanently delete <strong>{deleteTarget?.title}</strong>?</p>
          <div className="flex justify-end gap-2">
            <button onClick={() => setDeleteTarget(null)} className={`px-4 py-2 rounded-xl font-bold ${theme.btnSecondary}`}>Cancel</button>
            <button onClick={() => deleteMatch(deleteTarget.id)} className="px-4 py-2 rounded-xl bg-rose-600 text-white font-bold">Delete</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CricketScorerApp />
    </ErrorBoundary>
  );
}