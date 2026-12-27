import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  Home, Users, MessageSquare, User, Plus, Search, Bell, Heart,
  MessageCircle, Send, Bookmark, Image as ImageIcon,
  Video, Lock, X, LogOut, Music, ChevronUp, ChevronDown, Play,
  ArrowLeft, Camera, Trash2, Mail, Eye, EyeOff, Sparkles, KeyRound, Globe, Phone, PhoneOff, Mic, MicOff, Square, ThumbsUp, VideoOff, Pause, SmilePlus, Reply, Type, Quote, Palette, Check, CheckCheck, Sticker, Settings, Shield, Flag, Ban, FileText, ChevronRight, ChevronLeft, PictureInPicture2
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from './lib/supabase';

const isVideoUrl = (url = '') => /\.(mp4|webm|mov|m4v|3gp|mkv|ogv)(\?|$)/i.test(url);
const DARK_VIDEO_POSTER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1' height='1'%3E%3Crect width='1' height='1' fill='%2309090b'/%3E%3C/svg%3E";

const isProfileVerified = (prof) =>
  Boolean(prof?.verified || prof?.username?.toLowerCase() === 'sawkyawzin154_e485');

const vibrateTap = (ms = 12) => {
  try {
    if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(ms);
  } catch {}
};

const FRAME_OPTIONS = [
  { id: 'none', label: 'None', icon: '○' },
  { id: 'gear-clouds', label: 'Gear Clouds', icon: '⚡', exclusive: true },
  { id: 'fire-aura', label: 'Fire Aura', icon: '🔥' },
  { id: 'neon-cyber', label: 'Neon Cyber', icon: '💠' },
  { id: 'sakura', label: 'Sakura', icon: '🌸' },
];

const getSavedFrame = (userId) => {
  try {
    return userId ? localStorage.getItem(`aura_frame_${userId}`) : null;
  } catch {
    return null;
  }
};

const getSavedMusic = (userId) => {
  try {
    if (!userId) return null;
    const raw = localStorage.getItem(`aura_music_${userId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const normalizeFrame = (val) => {
  if (!val) return undefined;
  if (val === 'none') return null;
  if (val === 'gear-clouds') return '/frames/gear-clouds.png';
  if (['fire-aura', 'neon-cyber', 'sakura'].includes(val)) return `css:${val}`;
  return val;
};

const getProfileMusic = (prof) => {
  if (prof?.profile_music) {
    try {
      return typeof prof.profile_music === 'string'
        ? JSON.parse(prof.profile_music)
        : prof.profile_music;
    } catch {}
  }
  return getSavedMusic(prof?.id);
};

const getProfileFrame = (prof) => {
  const dbVal = normalizeFrame(prof?.avatar_frame);
  if (dbVal !== undefined) return dbVal;
  const localVal = normalizeFrame(getSavedFrame(prof?.id));
  if (localVal !== undefined) return localVal;
  if (prof?.username?.toLowerCase() === 'sawkyawzin154_e485') return '/frames/gear-clouds.png';
  return null;
};

const VerifiedBadge = ({ profile, className = 'w-4 h-4' }) => {
  if (!isProfileVerified(profile)) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      className={`${className} shrink-0 inline-block drop-shadow-[0_0_6px_rgba(29,155,240,0.5)]`}
      aria-label="Verified"
      title="Verified"
    >
      <path
        fill="#1D9BF0"
        d="M12 2l2.1 1.7 2.7-.2 1.1 2.5 2.5 1.1-.2 2.7L22 12l-1.7 2.1.2 2.7-2.5 1.1-1.1 2.5-2.7-.2L12 22l-2.1-1.7-2.7.2-1.1-2.5-2.5-1.1.2-2.7L2 12l1.7-2.1-.2-2.7 2.5-1.1 1.1-2.5 2.7.2L12 2z"
      />
      <path
        fill="none"
        stroke="#fff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8.5 12.4l2.3 2.3 4.8-5.2"
      />
    </svg>
  );
};

const STORY_GRADIENTS = [
  { id: 'amber', name: 'Sunset', bg: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 50%, #7c2d12 100%)' },
  { id: 'violet', name: 'Aurora', bg: 'linear-gradient(135deg, #7c3aed 0%, #db2777 55%, #1e1b4b 100%)' },
  { id: 'ocean', name: 'Ocean', bg: 'linear-gradient(135deg, #06b6d4 0%, #2563eb 55%, #0f172a 100%)' },
  { id: 'rose', name: 'Crimson', bg: 'linear-gradient(135deg, #f43f5e 0%, #be123c 55%, #4c0519 100%)' },
  { id: 'gold', name: 'Midnight', bg: 'linear-gradient(135deg, #18181b 0%, #3f3f46 50%, #b45309 100%)' },
  { id: 'emerald', name: 'Emerald', bg: 'linear-gradient(135deg, #10b981 0%, #0f766e 55%, #022c22 100%)' },
];

const getTextStoryBg = (mediaUrl = '') => {
  if (!mediaUrl.startsWith('text://')) return null;
  const idx = parseInt(mediaUrl.replace('text://', ''), 10);
  return STORY_GRADIENTS[Number.isNaN(idx) ? 0 : idx % STORY_GRADIENTS.length]?.bg || STORY_GRADIENTS[0].bg;
};

const THEMES = {
  amber: {
    name: 'Amber Gold',
    dot: 'bg-amber-400',
    glow: 'radial-gradient(circle at 50% -10%, rgba(245,158,11,0.22), transparent 55%)',
    btn: 'from-amber-500 via-orange-400 to-amber-300',
    shadow: 'shadow-[0_0_24px_rgba(245,158,11,0.55)]',
  },
  rose: {
    name: 'Rose Pink',
    dot: 'bg-rose-400',
    glow: 'radial-gradient(circle at 50% -10%, rgba(244,63,94,0.24), transparent 55%)',
    btn: 'from-rose-500 via-pink-500 to-amber-300',
    shadow: 'shadow-[0_0_24px_rgba(244,63,94,0.55)]',
  },
  cyan: {
    name: 'Neon Cyan',
    dot: 'bg-cyan-400',
    glow: 'radial-gradient(circle at 50% -10%, rgba(6,182,212,0.24), transparent 55%)',
    btn: 'from-cyan-500 via-sky-400 to-indigo-400',
    shadow: 'shadow-[0_0_24px_rgba(6,182,212,0.55)]',
  },
  emerald: {
    name: 'Emerald',
    dot: 'bg-emerald-400',
    glow: 'radial-gradient(circle at 50% -10%, rgba(16,185,129,0.24), transparent 55%)',
    btn: 'from-emerald-500 via-teal-400 to-lime-300',
    shadow: 'shadow-[0_0_24px_rgba(16,185,129,0.55)]',
  },
};

const WALLPAPERS = [
  { id: 'none', name: 'Default', bg: '' },
  { id: 'rose', name: 'Rose', bg: 'radial-gradient(circle at 25% 20%, rgba(244,63,94,0.24), transparent 55%), radial-gradient(circle at 80% 85%, rgba(245,158,11,0.18), transparent 50%)' },
  { id: 'starry', name: 'Starry', bg: 'radial-gradient(circle at 20% 15%, rgba(56,189,248,0.22), transparent 50%), radial-gradient(circle at 80% 85%, rgba(168,85,247,0.22), transparent 55%)' },
  { id: 'gold', name: 'Gold', bg: 'radial-gradient(circle at 50% 25%, rgba(245,158,11,0.26), transparent 60%)' },
  { id: 'emerald', name: 'Emerald', bg: 'radial-gradient(circle at 75% 20%, rgba(16,185,129,0.24), transparent 55%)' },
];

const NOTE_EMOJIS = ['🎵', '☕', '💻', '❤️', '😴', '✨', '🔥', '🥹'];

const LIQUID_GLASS_STYLE = {
  background: 'linear-gradient(145deg, rgba(255,255,255,0.16) 0%, rgba(20,20,24,0.58) 52%, rgba(255,255,255,0.10) 100%)',
  backdropFilter: 'blur(10px) saturate(140%)',
  WebkitBackdropFilter: 'blur(10px) saturate(140%)',
  boxShadow: 'inset 0 1px 1.5px rgba(255,255,255,0.42), inset 0 -1px 1.5px rgba(255,255,255,0.10), 0 10px 24px rgba(0,0,0,0.55)',
  transform: 'translateZ(0)',
};

const AURA_STICKERS = [
  { id: 'love', my: 'ချစ်တယ် ❤️', en: 'Love you ❤️' },
  { id: 'plead', my: 'ချွဲနေ 🥺', en: 'Please 🥺' },
  { id: 'sleep', my: 'အိပ်တော့မယ် 😴', en: 'Goodnight 😴' },
  { id: 'laugh', my: 'ဟားဟား 😂', en: 'Haha 😂' },
  { id: 'kiss', my: 'မွ 😘', en: 'Mwah 😘' },
  { id: 'ok', my: 'အိုခေ 👍', en: 'Okay 👍' },
];

function StickerCard({ stickerId, lang = 'my', compact = false }) {
  const s = AURA_STICKERS.find((x) => x.id === stickerId) || AURA_STICKERS[0];
  return (
    <div className={`inline-flex flex-col items-center justify-center ${compact ? 'p-1.5 rounded-2xl hover:bg-white/10 transition' : ''}`}>
      <img
        src={`/stickers/${s.id}.png`}
        alt={s.en}
        className={`${compact ? 'w-16 h-16' : 'w-28 h-28'} object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.55)] select-none`}
      />
      <span className={`mt-1 px-2 py-0.5 rounded-full bg-black/45 text-white/95 font-semibold text-center leading-tight ${compact ? 'text-[10px]' : 'text-[11px] backdrop-blur-sm border border-white/10'}`}>
        {lang === 'my' ? s.my : s.en}
      </span>
    </div>
  );
}


const TEXT = {
  en: {
    tagline: 'Share moments, Reels & Stories in style',
    signIn: 'Sign In',
    signUp: 'Sign Up',
    displayName: 'Display Name',
    email: 'Email address',
    password: 'Password',
    sendCode: 'Send Verification Code',
    verifyCode: 'Verify Code & Enter',
    signInBtn: 'Sign In to AuraSocial',
    createAcc: 'Create Account',
    usePwd: 'Use Password instead',
    useCode: 'Use Email Code instead',
    enterCode: 'Enter verification code',
    codeSentTo: 'Code sent to',
    change: 'Change',
    feed: 'Feed',
    following: 'Following',
    reels: 'Reels',
    home: 'Home',
    friends: 'Friends',
    inbox: 'Inbox',
    profile: 'Profile',
    addStory: 'Add Story',
    noPosts: 'No posts yet. Tap the glowing + button below to create your first post!',
    noReels: 'No reels yet. Tap + to post one!',
    friendsTitle: 'Friends & Creators',
    searchCreators: 'Search creators...',
    chat: 'Chat',
    follow: 'Follow',
    followingBtn: 'Following',
    dmTitle: 'Direct Messages',
    noUsers: 'No other users yet. Share your link to chat with friends!',
    tapChat: 'Tap to start chatting...',
    msgPlaceholder: 'Message...',
    send: 'Send',
    edit: 'Edit',
    posts: 'Posts',
    followers: 'Followers',
    likesLabel: 'Likes',
    saved: 'Saved',
    noBio: 'No bio yet.',
    createTitle: 'Create Post / Reel',
    captionPlaceholder: 'Write a caption...',
    photo: 'Photo',
    reel: 'Reel',
    publish: 'Publish',
    uploading: 'Uploading...',
    addStoryTitle: 'Add 24h Story',
    storyCaption: 'Story caption...',
    shareStory: 'Share Story',
    comments: 'Comments',
    writeComment: 'Write a comment...',
    editProfile: 'Edit Profile',
    profilePhoto: 'Profile Photo',
    coverPhoto: 'Cover Photo',
    save: 'Save',
    saving: 'Saving...',
    notifications: 'Notifications',
    noNotifs: 'No notifications yet. When someone likes, comments, or follows you, it will appear here!',
    likedYourPost: 'liked your post',
    commented: 'commented:',
    followedYou: 'started following you',
    pleaseWait: 'Please wait...',
    pickMedia: 'Select Photo / Video',
    pickStoryPhoto: 'Select Photos / Videos',
    changeCover: 'Change Cover Photo',
    cancel: 'Cancel',
    nameLabel: 'Name',
    recording: 'Recording',
    incomingCall: 'Incoming Call',
    calling: 'Calling...',
    accept: 'Accept',
    decline: 'Decline',
    voiceMsg: 'Voice Message',
    statusPost: 'Status',
    activeNow: 'Active now',
    replyingTo: 'Replying to',
    replyStory: 'Reply to story...',
    shareTo: 'Share to Friend',
    copyLink: 'Copy App Link',
    newGroup: 'New Group',
    groupName: 'Group Name',
    createGroup: 'Create Group',
    groupsLabel: 'Group Chats',
    typing: 'typing...',
    seen: 'Seen',
    yourNote: 'Your Note',
    noteTitle: '24h Mood Note',
    notePlaceholder: 'What are you listening to or doing?',
    shareNote: 'Share Note',
    deleteNote: 'Delete Note',
    chatWallpaper: 'Chat Wallpaper',
    uploadPhoto: 'Upload Custom Photo',
    searchAll: 'Search people or posts...',
    noSaved: 'No saved posts yet. Tap the Bookmark icon on any post!',
    changedWp: 'changed the chat wallpaper',
    videoCallLabel: 'Video Call',
    voiceCallLabel: 'Voice Call',
    missedCallLabel: 'Missed Call',
    callAgain: 'Tap to call back',
    privateOnly: 'Private (Only Me)',
    noPrivate: 'No private posts yet. Toggle Private when creating a post!',
    settings: 'Settings',
    languageLabel: 'Language',
    themeLabel: 'Aura Theme',
    blockedUsers: 'Blocked Users',
    noBlocked: 'No blocked users',
    unblock: 'Unblock',
    blockUser: 'Block User',
    reportPost: 'Report',
    privacyTerms: 'Privacy Policy & Terms',
    signOut: 'Sign Out',
    deleteAccount: 'Delete Account',
    deleteAccConfirm: 'Permanently delete your account and all your posts/messages? This cannot be undone.',
    reportTitle: 'Report Content / User',
    reportSent: 'Report submitted. Thank you for keeping AuraSocial safe!',
  },
  my: {
    tagline: 'ဓာတ်ပုံ၊ Reels နဲ့ Story များကို စတိုင်ကျကျ မျှဝေပါ',
    signIn: 'ဝင်မည် (Sign In)',
    signUp: 'အကောင့်သစ် (Sign Up)',
    displayName: 'နာမည် (Display Name)',
    email: 'Email လိပ်စာ',
    password: 'စကားဝှက် (Password)',
    sendCode: 'Code ပို့မည်',
    verifyCode: 'Code စစ်ပြီး ဝင်မည်',
    signInBtn: 'AuraSocial ထဲ ဝင်မည်',
    createAcc: 'အကောင့်သစ် ဖွင့်မည်',
    usePwd: 'Password ဖြင့် ဝင်မည်',
    useCode: 'Email Code ဖြင့် ဝင်မည်',
    enterCode: 'Code နံပါတ် ရိုက်ထည့်ပါ',
    codeSentTo: 'Code ပို့ထားသော Email:',
    change: 'ပြောင်းမည်',
    feed: 'Feed',
    following: 'Following',
    reels: 'Reels',
    home: 'ပင်မ',
    friends: 'သူငယ်ချင်း',
    inbox: 'စကားပြော',
    profile: 'ပရိုဖိုင်',
    addStory: 'Story တင်',
    noPosts: 'Post မရှိသေးပါ။ အောက်ခြေက + ခလုတ်ကို နှိပ်ပြီး စတင်တင်လိုက်ပါ!',
    noReels: 'Reel မရှိသေးပါ။ + ခလုတ်နှိပ်ပြီး တင်ကြည့်ပါ!',
    friendsTitle: 'သူငယ်ချင်းများ',
    searchCreators: 'နာမည် ရိုက်ရှာပါ...',
    chat: 'စာပို့',
    follow: 'Follow',
    followingBtn: 'Following',
    dmTitle: 'စကားပြောခန်း (Inbox)',
    noUsers: 'တခြားသူ မရှိသေးပါ။ သူငယ်ချင်းတွေကို Link ပို့ပြီး ဖိတ်ခေါ်လိုက်ပါ!',
    tapChat: 'နှိပ်ပြီး စကားစပြောပါ...',
    msgPlaceholder: 'စာရိုက်ပါ...',
    send: 'ပို့မည်',
    edit: 'ပြင်မည်',
    posts: 'Post များ',
    followers: 'Followers',
    likesLabel: 'Likes',
    saved: 'သိမ်းထား',
    noBio: 'Bio မထည့်ရသေးပါ။',
    createTitle: 'Post / Reel တင်မည်',
    captionPlaceholder: 'စာသား ရေးပါ...',
    photo: 'ဓာတ်ပုံ',
    reel: 'Reel ဗီဒီယို',
    publish: 'တင်မည်',
    uploading: 'တင်နေသည်...',
    addStoryTitle: '24h Story တင်မည်',
    storyCaption: 'Story စာသား...',
    shareStory: 'Story တင်မည်',
    comments: 'မှတ်ချက်များ',
    writeComment: 'မှတ်ချက် ရေးပါ...',
    editProfile: 'ပရိုဖိုင် ပြင်မည်',
    profilePhoto: 'ပရိုဖိုင်ပုံ',
    coverPhoto: 'ကာဗာပုံ',
    save: 'သိမ်းမည်',
    saving: 'သိမ်းနေသည်...',
    notifications: 'အသိပေးချက်များ',
    noNotifs: 'အသိပေးချက် မရှိသေးပါ။ Like၊ Comment သို့ Follow လုပ်သူရှိရင် ဒီမှာ ပေါ်လာပါမယ်!',
    likedYourPost: 'က သင့် Post ကို Like ပေးခဲ့သည်',
    commented: 'မှတ်ချက်ရေးသည်:',
    followedYou: 'က သင့်ကို Follow လုပ်ခဲ့သည်',
    pleaseWait: 'ခဏစောင့်ပါ...',
    pickMedia: 'ဓာတ်ပုံ / ဗီဒီယို ရွေးမည်',
    pickStoryPhoto: 'ပုံ / ဗီဒီယို ရွေးမည် (အများကြီးရ)',
    changeCover: 'ကာဗာပုံ ပြောင်းမည်',
    cancel: 'ပယ်ဖျက်',
    nameLabel: 'အမည်',
    recording: 'အသံသွင်းနေသည်',
    incomingCall: 'ဖုန်းခေါ်ဆိုမှု ဝင်နေသည်',
    calling: 'ခေါ်ဆိုနေသည်...',
    accept: 'ကိုင်မည်',
    decline: 'ချမည်',
    voiceMsg: 'အသံဖိုင်',
    statusPost: 'စာသား',
    activeNow: 'အွန်လိုင်းရှိ',
    replyingTo: 'ပြန်ဖြေနေသည်:',
    replyStory: 'Story ကို စာပြန်မည်...',
    shareTo: 'သူငယ်ချင်းထံ Share မည်',
    copyLink: 'App Link ကူးယူမည်',
    newGroup: 'Group အသစ်',
    groupName: 'Group နာမည်',
    createGroup: 'Group ဖွဲ့မည်',
    groupsLabel: 'Group များ',
    typing: 'စာရိုက်နေသည်...',
    seen: 'ဖတ်ပြီး',
    yourNote: 'Note တင်',
    noteTitle: '၂၄ နာရီ Mood Note',
    notePlaceholder: 'ဘာလုပ်နေလဲ / ဘာသီချင်းနားထောင်နေလဲ...',
    shareNote: 'တင်မည်',
    deleteNote: 'Note ဖျက်မည်',
    chatWallpaper: 'စကားပြောခန်း နောက်ခံ',
    uploadPhoto: 'ဓာတ်ပုံ ရွေးထည့်မည်',
    searchAll: 'လူနာမည် သို့ Post စာသား ရှာပါ...',
    noSaved: 'သိမ်းထားတဲ့ Post မရှိသေးပါ။ Post ပေါ်က Bookmark ကို နှိပ်သိမ်းနိုင်ပါတယ်!',
    changedWp: 'က စကားပြောခန်း နောက်ခံပုံကို ပြောင်းလဲခဲ့သည်',
    videoCallLabel: 'Video Call',
    voiceCallLabel: 'Voice Call',
    missedCallLabel: 'ဖုန်းခေါ်ဆိုမှု မကိုင်လိုက်ပါ',
    callAgain: 'ပြန်ခေါ်ရန် နှိပ်ပါ',
    privateOnly: 'ကိုယ်ပိုင်သီးသန့် (Private)',
    noPrivate: 'Private သိမ်းထားတဲ့ Post မရှိသေးပါ။ Post တင်တဲ့အခါ Private ကို ရွေးတင်နိုင်ပါတယ်!',
    settings: 'ဆက်တင် (Settings)',
    languageLabel: 'ဘာသာစကား',
    themeLabel: 'Aura အရောင်',
    blockedUsers: 'Block ထားသူများ',
    noBlocked: 'Block ထားသူ မရှိပါ',
    unblock: 'Unblock',
    blockUser: 'Block မည်',
    reportPost: 'Report တင်မည်',
    privacyTerms: 'Privacy Policy & စည်းကမ်းချက်များ',
    signOut: 'အကောင့်ထွက်မည် (Sign Out)',
    deleteAccount: 'အကောင့်အပြီးဖျက်မည် (Delete Account)',
    deleteAccConfirm: 'သင့်အကောင့်နှင့် Post/စာများအားလုံးကို အပြီးတိုင် ဖျက်သိမ်းမှာ သေချာပါသလား?',
    reportTitle: 'Report တင်ရန် အကြောင်းအရင်း',
    reportSent: 'Report ပို့ပြီးပါပြီ! စစ်ဆေးဆောင်ရွက်ပေးပါမယ်။',
  },
};

function Avatar({ profile, size = 'w-9 h-9', textSize = 'text-xs', online = false }) {
  const frameUrl = getProfileFrame(profile);
  return (
    <div className="relative inline-block shrink-0">
      {profile?.avatar_url ? (
        <img
          src={profile.avatar_url}
          alt={profile.display_name || ''}
          className={`relative z-[1] ${size} rounded-full object-cover`}
        />
      ) : (
        <div className={`relative z-[1] ${size} rounded-full bg-gradient-to-tr from-amber-500 to-orange-400 text-white ${textSize} font-bold flex items-center justify-center`}>
          {(profile?.display_name || 'A')[0].toUpperCase()}
        </div>
      )}
      {frameUrl && (
        frameUrl.includes('gear-clouds') ? (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none select-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[138%] h-[138%] z-0 flex items-center justify-center"
            >
              <span className="gear-aura-anim block w-full h-full rounded-full bg-[radial-gradient(circle,rgba(216,180,254,0.48)_45%,rgba(168,85,247,0.22)_66%,transparent_76%)]" />
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none select-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[142%] h-[142%] z-10 flex items-center justify-center"
            >
              <img
                src={frameUrl}
                alt=""
                className="gear-clouds-anim w-full h-full max-w-none object-contain"
              />
            </span>
            <svg
              viewBox="0 0 120 120"
              aria-hidden="true"
              className="pointer-events-none select-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[156%] h-[156%] max-w-none z-10 overflow-visible"
            >
              <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path
                  d="M78 12 L88 22 L81 26 L92 38"
                  stroke="#f5f3ff"
                  strokeWidth="2.4"
                  className="gear-bolt gear-bolt-1 drop-shadow-[0_0_5px_#d8b4fe]"
                />
                <path
                  d="M42 108 L34 97 L41 93 L30 82"
                  stroke="#e9d5ff"
                  strokeWidth="2.4"
                  className="gear-bolt gear-bolt-2 drop-shadow-[0_0_6px_#a855f7]"
                />
                <path
                  d="M14 48 L24 40 L20 34 L34 26"
                  stroke="#ffffff"
                  strokeWidth="2.1"
                  className="gear-bolt gear-bolt-3 drop-shadow-[0_0_5px_#c084fc]"
                />
                <path
                  d="M107 68 L97 76 L101 82 L88 92"
                  stroke="#f3e8ff"
                  strokeWidth="2.2"
                  className="gear-bolt gear-bolt-4 drop-shadow-[0_0_6px_#e879f9]"
                />
              </g>
            </svg>
          </>
        ) : frameUrl.startsWith('css:') ? (
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[111%] h-[111%] z-0 flex items-center justify-center"
          >
            <span
              className={`block w-full h-full rounded-full ${
                frameUrl === 'css:fire-aura'
                  ? 'aura-frame-fire'
                  : frameUrl === 'css:neon-cyber'
                  ? 'aura-frame-neon'
                  : 'aura-frame-sakura'
              }`}
            />
          </span>
        ) : (
          <img
            src={frameUrl}
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[142%] h-[142%] max-w-none object-contain z-10 drop-shadow-[0_0_6px_rgba(192,132,252,0.55)]"
          />
        )
      )}
      {online && (
        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#09090b] z-20" />
      )}
    </div>
  );
}


function ProfileMusicCard({ music }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  if (!music || (!music.title && !music.url)) return null;
  const isDirectAudio = /\.(mp3|m4a|wav|ogg|aac|flac)(\?|$)/i.test(music.url || '');

  const togglePlay = async () => {
    vibrateTap(10);
    if (!isDirectAudio) {
      if (music.url) window.open(music.url, '_blank', 'noopener,noreferrer');
      return;
    }
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      try {
        await el.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    }
  };

  return (
    <div className="mt-3 mx-auto max-w-[300px] px-3 py-2 rounded-2xl liquid-glass flex items-center gap-2.5 text-left">
      {isDirectAudio && (
        <audio
          ref={audioRef}
          src={music.url}
          preload="none"
          onEnded={() => setPlaying(false)}
          onPause={() => setPlaying(false)}
        />
      )}
      <div className={`w-9 h-9 rounded-full shrink-0 relative overflow-hidden bg-gradient-to-tr from-zinc-950 via-zinc-800 to-amber-500/40 border border-white/20 flex items-center justify-center ${playing ? 'aura-vinyl-spin' : ''}`}>
        {music.cover ? (
          <img src={music.cover} alt="" className="w-full h-full object-cover" />
        ) : null}
        <div className="absolute w-2.5 h-2.5 rounded-full bg-amber-400 border border-zinc-950" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold text-white truncate">{music.title || 'Favorite Track'}</p>
        <p className="text-[10px] text-zinc-400 truncate flex items-center gap-1.5">
          <Music className="w-2.5 h-2.5 text-amber-400 shrink-0" />
          <span className="truncate">{music.artist || 'Profile Music'}</span>
        </p>
      </div>
      {playing && (
        <div className="flex items-end gap-[2px] h-4 shrink-0 mr-0.5">
          <span className="w-[2.5px] bg-amber-400 rounded-full aura-eq-bar" />
          <span className="w-[2.5px] bg-amber-300 rounded-full aura-eq-bar" />
          <span className="w-[2.5px] bg-orange-400 rounded-full aura-eq-bar" />
          <span className="w-[2.5px] bg-amber-400 rounded-full aura-eq-bar" />
        </div>
      )}
      {music.url && (
        <button
          type="button"
          onClick={togglePlay}
          className="w-7 h-7 rounded-full bg-amber-400/90 hover:bg-amber-300 text-zinc-950 flex items-center justify-center shrink-0 transition"
          title={isDirectAudio ? (playing ? 'Pause' : 'Play') : 'Open Song'}
        >
          {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
        </button>
      )}
    </div>
  );
}

const WAVE_BARS = [35, 65, 45, 85, 55, 95, 70, 40, 80, 60, 90, 50, 75, 45, 60, 35, 70, 50];

function VoiceBubble({ url, mine }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [current, setCurrent] = useState(0);

  const toggle = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      try {
        await el.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    }
  };

  const fmt = (s) => {
    if (!s || !isFinite(s)) return '0:00';
    const sec = Math.round(s);
    return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  };

  const progress = duration > 0 ? current / duration : 0;

  return (
    <div
      className={`flex items-center gap-2.5 px-3 py-2 rounded-full min-w-[205px] ${
        mine
          ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-[0_6px_20px_rgba(245,158,11,0.28)]'
          : 'bg-white/10 border border-white/15 text-zinc-100 backdrop-blur-md'
      }`}
    >
      <audio
        ref={audioRef}
        src={url}
        preload="metadata"
        playsInline
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
        onEnded={() => { setPlaying(false); setCurrent(0); }}
      />
      <button
        type="button"
        onClick={toggle}
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition active:scale-95 ${
          mine ? 'bg-white text-orange-500' : 'bg-amber-400 text-zinc-950'
        }`}
      >
        {playing ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
      </button>
      <div className="flex items-center gap-[2.5px] h-6 flex-1">
        {WAVE_BARS.map((h, i) => {
          const active = i / WAVE_BARS.length <= progress;
          return (
            <span
              key={i}
              style={{ height: `${h}%` }}
              className={`w-[2.5px] rounded-full transition-all ${
                mine
                  ? active || playing ? 'bg-white' : 'bg-white/45'
                  : active || playing ? 'bg-amber-400' : 'bg-zinc-500'
              }`}
            />
          );
        })}
      </div>
      <span className={`text-[11px] font-semibold tabular-nums shrink-0 ${mine ? 'text-white/95' : 'text-zinc-300'}`}>
        {fmt(playing ? current : duration)}
      </span>
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState(() => localStorage.getItem('aura_lang') || 'my');
  const [themeKey, setThemeKey] = useState(() => localStorage.getItem('aura_theme') || 'amber');
  const [themePickerOpen, setThemePickerOpen] = useState(false);
  const theme = THEMES[themeKey] || THEMES.amber;
  const selectTheme = (k) => {
    setThemeKey(k);
    localStorage.setItem('aura_theme', k);
    setThemePickerOpen(false);
  };
  const t = TEXT[lang] || TEXT.en;
  const toggleLang = () => {
    const next = lang === 'my' ? 'en' : 'my';
    setLang(next);
    localStorage.setItem('aura_lang', next);
  };

  const [session, setSession] = useState(null);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [profile, setProfile] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [authMethod, setAuthMethod] = useState('otp');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [toast, setToast] = useState('');

  const [navTab, setNavTab] = useState('home');
  const [homeSub, setHomeSub] = useState('feed');
  const [profileTab, setProfileTab] = useState('grid');

  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);
  const [creators, setCreators] = useState([]);
  const [followingIds, setFollowingIds] = useState(new Set());
  const [followerCount, setFollowerCount] = useState(0);
  const [viewingStats, setViewingStats] = useState({ followers: 0, following: 0 });
  const [notifications, setNotifications] = useState([]);
  const [activeReelIdx, setActiveReelIdx] = useState(0);

  // Viewing another creator's profile
  const [viewingUser, setViewingUser] = useState(null);

  // Create Post / Story Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [newCaption, setNewCaption] = useState('');
  const [newType, setNewType] = useState('photo');
  const [newFile, setNewFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [storyModalOpen, setStoryModalOpen] = useState(false);
  const [storyFiles, setStoryFiles] = useState([]);
  const [storyMode, setStoryMode] = useState('media');
  const [storyBgIdx, setStoryBgIdx] = useState(0);
  const [storyCaption, setStoryCaption] = useState('');
  const [activeStoryGroup, setActiveStoryGroup] = useState(null);
  const [activeStoryIdx, setActiveStoryIdx] = useState(0);
  const activeStory = activeStoryGroup ? activeStoryGroup[activeStoryIdx] || activeStoryGroup[0] : null;
  const [storyReply, setStoryReply] = useState('');
  const [sharePost, setSharePost] = useState(null);

  // Comments
  const [commentPostId, setCommentPostId] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');

  // Edit Profile
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editFrame, setEditFrame] = useState('none');
  const [editMusicTitle, setEditMusicTitle] = useState('');
  const [editMusicArtist, setEditMusicArtist] = useState('');
  const [editMusicUrl, setEditMusicUrl] = useState('');
  const [editMusicCover, setEditMusicCover] = useState('');
  const [songQuery, setSongQuery] = useState('');
  const [songResults, setSongResults] = useState([]);
  const [searchingSongs, setSearchingSongs] = useState(false);

  const searchSongs = async (q) => {
    const term = (q ?? songQuery).trim();
    if (!term) return;
    setSearchingSongs(true);
    setSongResults([]);
    try {
      const res = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&entity=song&limit=6`);
      const data = await res.json();
      const items = (data?.results || [])
        .filter((r) => r.trackName && r.previewUrl)
        .map((r) => ({
          id: r.trackId,
          title: r.trackName,
          artist: r.artistName || '',
          cover: (r.artworkUrl100 || '').replace('100x100bb', '200x200bb'),
          url: r.previewUrl,
        }));
      setSongResults(items);
      if (items.length === 0) notify('သီချင်း ရှာမတွေ့ပါ');
    } catch {
      notify('သီချင်းရှာရာတွင် error ဖြစ်နေပါသည်');
    } finally {
      setSearchingSongs(false);
    }
  };
  const swipeStartRef = useRef({ x: 0, y: 0, id: null });
  const [avatarFile, setAvatarFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Direct Chat (Inbox)
  const [messages, setMessages] = useState([]);
  const [activeChatUser, setActiveChatUser] = useState(null);
  const [groups, setGroups] = useState([]);
  const [groupMessages, setGroupMessages] = useState([]);
  const [activeGroup, setActiveGroup] = useState(null);
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [selectedGroupMembers, setSelectedGroupMembers] = useState(new Set());
  const [chatInput, setChatInput] = useState('');
  const [sendingPhoto, setSendingPhoto] = useState(false);
  const chatPhotoRef = useRef(null);
  const postFileRef = useRef(null);
  const storyFileRef = useRef(null);
  const avatarFileRef = useRef(null);
  const coverFileRef = useRef(null);

  // Voice Note Recording
  const [recording, setRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recTimerRef = useRef(null);

  // WebRTC Video / Voice Call
  const [callState, setCallState] = useState(null); // null | { status: 'calling'|'incoming'|'connected', peer, video: bool, offer? }
  const [micMuted, setMicMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const pcRef = useRef(null);
  const localStreamRef = useRef(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const wakeLockRef = useRef(null);
  const callStateRef = useRef(null);
  const [isPiP, setIsPiP] = useState(false);
  const callChannelRef = useRef(null);
  const remoteStreamRef = useRef(null);
  const pendingIceRef = useRef([]);
  const offerRetryRef = useRef(null);
  const activeCallIdRef = useRef(null);
  const [callSeconds, setCallSeconds] = useState(0);
  const [pipPos, setPipPos] = useState({ x: null, y: null });
  const dragRef = useRef(null);

  // Search
  const [friendSearch, setFriendSearch] = useState('');
  const [onlineIds, setOnlineIds] = useState(new Set());
  const [msgReactions, setMsgReactions] = useState(() => {
    try { return JSON.parse(localStorage.getItem('aura_reactions') || '{}'); } catch { return {}; }
  });
  const [reactMenuId, setReactMenuId] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const ringTimerRef = useRef(null);
  const reactChannelRef = useRef(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [feedSearch, setFeedSearch] = useState('');
  const [heartBurstId, setHeartBurstId] = useState(null);
  const lastTapRef = useRef({ id: null, time: 0 });
  const [peerTyping, setPeerTyping] = useState(false);
  const typingChannelRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const lastTypingSentRef = useRef(0);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [noteEmoji, setNoteEmoji] = useState('🎵');
  const [wallpapers, setWallpapers] = useState(() => {
    try { return JSON.parse(localStorage.getItem('aura_wallpapers') || '{}'); } catch { return {}; }
  });
  const [wallpaperModalOpen, setWallpaperModalOpen] = useState(false);
  const wallpaperFileRef = useRef(null);
  const [stickerTrayOpen, setStickerTrayOpen] = useState(false);
  const [viewingPost, setViewingPost] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [reportTarget, setReportTarget] = useState(null);
  const [blockedIds, setBlockedIds] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem('aura_blocked') || '[]')); } catch { return new Set(); }
  });
  const [isPrivatePost, setIsPrivatePost] = useState(false);
  const groupPhotoRef = useRef(null);
  const recordingTargetRef = useRef('dm');
  const [incomingBanner, setIncomingBanner] = useState(null);
  const audioCtxRef = useRef(null);
  const msgPingChannelRef = useRef(null);
  const bannerTimerRef = useRef(null);
  const activeChatIdRef = useRef(null);
  const navTabRef = useRef('home');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const uploadMedia = async (file, folder = 'uploads') => {
    const rawName = file.name || '';
    const ext = rawName.includes('.') ? rawName.split('.').pop().toLowerCase() : (file.type?.split('/')[1]?.split(';')[0] || 'jpg');
    const path = `${session.user.id}/${folder}_${Date.now()}.${ext}`;
    const opts = file.type ? { contentType: file.type } : undefined;
    const { error } = await supabase.storage.from('media').upload(path, file, opts);
    if (error) throw error;
    const { data: { publicUrl } } = supabase.storage.from('media').getPublicUrl(path);
    return publicUrl;
  };

  const fetchData = useCallback(async (userId) => {
    if (!supabase || !userId) return;

    let { data: prof } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    if (!prof) {
      const { data: userData } = await supabase.auth.getUser();
      const u = userData?.user;
      const fallbackName = u?.user_metadata?.display_name || u?.email?.split('@')[0] || 'Creator';
      const fallbackUser = (u?.email?.split('@')[0] || 'user') + '_' + userId.slice(0, 4);
      const { data: created } = await supabase
        .from('profiles')
        .upsert({ id: userId, username: fallbackUser, display_name: fallbackName })
        .select()
        .single();
      prof = created;
    }

    const [
      { data: allProfiles },
      { data: followRows },
      { data: followerRows, count: myFollowerTotal },
      { data: postRows, error: postErr },
      { data: storyRows },
      { data: msgRows }
    ] = await Promise.all([
      supabase.from('profiles').select('*').neq('id', userId).limit(50),
      supabase.from('follows').select('following_id').eq('follower_id', userId),
      supabase
        .from('follows')
        .select('created_at, profiles:follower_id (id, username, display_name, avatar_url)', { count: 'exact' })
        .eq('following_id', userId)
        .order('created_at', { ascending: false })
        .limit(20),
      supabase
        .from('posts')
        .select(`
          *,
          profiles:user_id (id, username, display_name, avatar_url, cover_url, bio, verified),
          likes (user_id, created_at, profiles:user_id (id, username, display_name, avatar_url)),
          bookmarks (user_id),
          comments (id, body, created_at, user_id, profiles:user_id (id, username, display_name, avatar_url, verified))
        `)
        .order('created_at', { ascending: false }),
      supabase
        .from('stories')
        .select('*, profiles:user_id (id, username, display_name, avatar_url, cover_url, bio, verified)')
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false }),
      supabase
        .from('messages')
        .select('*')
        .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
        .order('created_at', { ascending: true })
    ]);

    // Fetch Group Chats safely (if tables exist)
    try {
      const { data: myGroups } = await supabase
        .from('groups')
        .select('*')
        .order('created_at', { ascending: false });
      if (myGroups) {
        setGroups(myGroups);
        if (myGroups.length > 0) {
          const gIds = myGroups.map((g) => g.id);
          const { data: gMsgs } = await supabase
            .from('group_messages')
            .select('*, profiles:sender_id (id, display_name, username, avatar_url)')
            .in('group_id', gIds)
            .order('created_at', { ascending: true });
          if (gMsgs) setGroupMessages(gMsgs);
        } else {
          setGroupMessages([]);
        }
      }
    } catch {}

    let finalPosts = postRows;
    if (postErr || !finalPosts) {
      const { data: simplePosts } = await supabase
        .from('posts')
        .select('*, profiles:user_id (id, username, display_name, avatar_url, cover_url, bio, verified)')
        .order('created_at', { ascending: false });
      if (simplePosts) finalPosts = simplePosts;
    }

    if (prof) setProfile(prof);
    if (allProfiles) setCreators(allProfiles);
    if (followRows) setFollowingIds(new Set(followRows.map((f) => f.following_id)));
    setFollowerCount(myFollowerTotal ?? (followerRows?.length || 0));
    if (storyRows) setStories(storyRows);
    if (msgRows) setMessages(msgRows);

    if (finalPosts) {
      setPosts(
        finalPosts.map((p) => ({
          ...p,
          likeCount: p.likes?.length || 0,
          likedByMe: p.likes?.some((l) => l.user_id === userId) || false,
          savedByMe: p.bookmarks?.some((b) => b.user_id === userId) || false,
          commentCount: p.comments?.length || 0,
        }))
      );

      // Build Notifications from likes, comments on my posts + new followers
      const notifs = [];
      finalPosts
        .filter((p) => p.user_id === userId)
        .forEach((p) => {
          (p.likes || []).forEach((l) => {
            if (l.user_id !== userId) {
              notifs.push({
                id: `like_${p.id}_${l.user_id}`,
                kind: 'like',
                actor: l.profiles,
                post: p,
                created_at: l.created_at || p.created_at,
              });
            }
          });
          (p.comments || []).forEach((c) => {
            if (c.user_id !== userId) {
              notifs.push({
                id: `cmt_${c.id}`,
                kind: 'comment',
                actor: c.profiles,
                body: c.body,
                post: p,
                created_at: c.created_at,
              });
            }
          });
        });

      (followerRows || []).forEach((f) => {
        if (f.profiles) {
          notifs.push({
            id: `fol_${f.profiles.id}`,
            kind: 'follow',
            actor: f.profiles,
            created_at: f.created_at,
          });
        }
      });

      notifs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      setNotifications(notifs.slice(0, 40));
    }
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setSessionChecked(true);
      if (s?.user) fetchData(s.user.id);
    }).catch(() => {
      setSessionChecked(true);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setSessionChecked(true);
      if (s?.user) fetchData(s.user.id);
    });
    return () => subscription.unsubscribe();
  }, [fetchData]);

  // Realtime Direct Messages + lightweight fallback polling
  useEffect(() => {
    if (!supabase || !session?.user) return;
    const userId = session.user.id;
    const channel = supabase
      .channel('realtime-messages')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const m = payload.new;
          if (m.sender_id === userId || m.receiver_id === userId) {
            setMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));

          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'messages' },
        (payload) => {
          const m = payload.new;
          if (m.sender_id === userId || m.receiver_id === userId) {
            setMessages((prev) => prev.map((x) => (x.id === m.id ? { ...x, ...m } : x)));
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'messages' },
        (payload) => {
          const oldId = payload.old?.id;
          if (oldId) setMessages((prev) => prev.filter((x) => x.id !== oldId));
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'group_messages' },
        () => fetchData(userId)
      )
      .subscribe();

    const timer = navTab === 'inbox' ? setInterval(() => fetchData(userId), 10000) : null;
    const socialCh = supabase
      .channel('realtime-social')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => fetchData(userId))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'likes' }, () => fetchData(userId))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'comments' }, () => fetchData(userId))
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
      supabase.removeChannel(socialCh);
      if (timer) clearInterval(timer);
    };
  }, [navTab, session, fetchData]);

  useEffect(() => {
    activeChatIdRef.current = activeChatUser?.id || null;
    navTabRef.current = navTab;
  }, [activeChatUser?.id, navTab]);

  // Unlock Web Audio on first user tap + request browser notification permission
  useEffect(() => {
    const unlock = () => {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx && !audioCtxRef.current) audioCtxRef.current = new Ctx();
        if (audioCtxRef.current?.state === 'suspended') audioCtxRef.current.resume();
        if ('Notification' in window && Notification.permission === 'default') {
          Notification.requestPermission().catch(() => {});
        }
      } catch {}
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  const playMsgSound = useCallback(() => {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      [880, 1174.66].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.09, ctx.currentTime + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.09 + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.09);
        osc.stop(ctx.currentTime + idx * 0.09 + 0.19);
      });
    } catch {}
  }, []);

  // Instant Message Ping & Notification Banner (Broadcast - works without SQL replication)
  useEffect(() => {
    if (!supabase || !session?.user?.id) return;
    const myId = session.user.id;
    const ch = supabase.channel('aura-msg-ping', { config: { broadcast: { self: false } } });
    msgPingChannelRef.current = ch;
    ch.on('broadcast', { event: 'msg' }, ({ payload }) => {
      if (payload.to !== myId) return;
      playMsgSound();
      fetchData(myId);
      const inSameChat = navTabRef.current === 'inbox' && activeChatIdRef.current === payload.from;
      if (!inSameChat) {
        setIncomingBanner({ peer: payload.fromProfile, text: payload.preview });
        clearTimeout(bannerTimerRef.current);
        bannerTimerRef.current = setTimeout(() => setIncomingBanner(null), 4500);
        if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
          try {
            new Notification(payload.fromProfile?.display_name || 'AuraSocial', {
              body: payload.preview,
              icon: '/icon.svg',
            });
          } catch {}
        }
      }
    }).subscribe();
    return () => {
      supabase.removeChannel(ch);
      msgPingChannelRef.current = null;
      clearTimeout(bannerTimerRef.current);
    };
  }, [session?.user?.id, playMsgSound, fetchData]);

  const pingPeerMessage = (toId, preview) => {
    if (!msgPingChannelRef.current || !session?.user || !toId) return;
    msgPingChannelRef.current.send({
      type: 'broadcast',
      event: 'msg',
      payload: {
        to: toId,
        from: session.user.id,
        fromProfile: profile || { id: session.user.id, display_name: 'Creator' },
        preview,
      },
    });
  };

  // Typing Indicator Broadcast
  useEffect(() => {
    if (!supabase || !session?.user) return;
    const myId = session.user.id;
    const ch = supabase.channel('aura-typing', { config: { broadcast: { self: false } } });
    typingChannelRef.current = ch;
    ch.on('broadcast', { event: 'typing' }, ({ payload }) => {
      if (payload.to === myId && payload.from === activeChatUser?.id) {
        setPeerTyping(true);
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => setPeerTyping(false), 2600);
      }
    }).subscribe();
    return () => {
      supabase.removeChannel(ch);
      typingChannelRef.current = null;
      clearTimeout(typingTimeoutRef.current);
    };
  }, [session, activeChatUser?.id]);

  useEffect(() => {
    setPeerTyping(false);
  }, [activeChatUser?.id]);

  // Auto Mark Messages as Read when opening chat
  useEffect(() => {
    if (!supabase || !session?.user || navTab !== 'inbox' || !activeChatUser) return;
    const unreadFromPeer = messages.some(
      (m) => m.sender_id === activeChatUser.id && m.receiver_id === session.user.id && !m.read
    );
    if (!unreadFromPeer) return;
    setMessages((prev) =>
      prev.map((m) =>
        m.sender_id === activeChatUser.id && m.receiver_id === session.user.id && !m.read
          ? { ...m, read: true }
          : m
      )
    );
    supabase
      .from('messages')
      .update({ read: true })
      .eq('sender_id', activeChatUser.id)
      .eq('receiver_id', session.user.id)
      .eq('read', false)
      .then(() => {});
  }, [navTab, activeChatUser, messages, session]);

  // Global Call Signaling Channel (WebRTC over Supabase Realtime Broadcast)
  const cleanupCall = useCallback(() => {
    clearInterval(offerRetryRef.current);
    offerRetryRef.current = null;
    activeCallIdRef.current = null;
    pendingIceRef.current = [];
    remoteStreamRef.current = null;
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((tr) => tr.stop());
      localStreamRef.current = null;
    }
    setCallState(null);
    setCallSeconds(0);
    setPipPos({ x: null, y: null });
    if (document.pictureInPictureElement) {
      document.exitPictureInPicture?.().catch(() => {});
    }
    setIsPiP(false);
    if (wakeLockRef.current) {
      wakeLockRef.current.release?.().catch(() => {});
      wakeLockRef.current = null;
    }
    setMicMuted(false);
    setCamOff(false);
  }, []);

  useEffect(() => {
    if (!supabase || !session?.user?.id) return;
    const saveToken = async (tok) => {
      if (!tok || typeof tok !== 'string') return;
      try {
        await supabase.from('profiles').update({ fcm_token: tok }).eq('id', session.user.id);
      } catch {}
    };
    try {
      const existing = window.AuraNative?.getFcmToken?.();
      if (existing) saveToken(existing);
    } catch {}
    const onTok = (e) => { if (e?.detail) saveToken(e.detail); };
    window.addEventListener('aura-fcm-token', onTok);
    return () => window.removeEventListener('aura-fcm-token', onTok);
  }, [session?.user?.id]);

  useEffect(() => {
    callStateRef.current = callState;
    const isConnected = callState?.status === 'connected';
    const peerName = callState?.peer?.display_name || callState?.peer?.username || 'AuraSocial Call';
    const modeLabel = callState?.mode === 'video' ? 'Video Call' : 'Voice Call';
    try {
      if (window.AuraNative?.setCallActiveWithInfo) {
        window.AuraNative.setCallActiveWithInfo(isConnected, peerName, modeLabel);
      } else {
        window.AuraNative?.setCallActive?.(isConnected);
      }
    } catch {}
  }, [callState]);

  useEffect(() => {
    if (callState?.status !== 'connected') {
      setCallSeconds(0);
      return;
    }
    setCallSeconds(0);
    const id = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [callState?.status]);

  // Keep screen awake + auto-reconnect when returning from another app (e.g. TikTok)
  useEffect(() => {
    if (!callState) {
      if (wakeLockRef.current) {
        wakeLockRef.current.release?.().catch(() => {});
        wakeLockRef.current = null;
      }
      return;
    }
    const reqWake = async () => {
      try {
        if ('wakeLock' in navigator && !wakeLockRef.current) {
          wakeLockRef.current = await navigator.wakeLock.request('screen');
        }
      } catch {}
    };
    reqWake();

    const tryReconnect = async () => {
      const pc = pcRef.current;
      const st = callStateRef.current;
      if (!pc || !st || st.status !== 'connected' || !callChannelRef.current) return;
      if (remoteVideoRef.current && remoteStreamRef.current) {
        remoteVideoRef.current.srcObject = remoteStreamRef.current;
        remoteVideoRef.current.play?.().catch(() => {});
      }
      if (pc.iceConnectionState === 'disconnected' || pc.iceConnectionState === 'failed') {
        try {
          pc.restartIce?.();
          const offer = await pc.createOffer({ iceRestart: true });
          await pc.setLocalDescription(offer);
          callChannelRef.current.send({
            type: 'broadcast',
            event: 'call-signal',
            payload: {
              type: 'offer',
              to: st.peer.id,
              video: st.video,
              sdp: offer,
              callId: activeCallIdRef.current,
              renegotiate: true,
              fromProfile: {
                id: session?.user?.id,
                display_name: profile?.display_name || 'User',
                avatar_url: profile?.avatar_url || '',
              },
            },
          });
          notify(lang === 'my' ? 'ဖုန်းလိုင်း ပြန်ချိတ်နေပါသည်...' : 'Reconnecting call...');
        } catch {}
      }
    };

    const onVis = () => {
      if (document.visibilityState === 'visible') {
        reqWake();
        setTimeout(tryReconnect, 500);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [callState?.status, callState?.peer?.id, session?.user?.id, profile?.display_name, profile?.avatar_url, lang]);

  // Track PiP enter/leave on remote video
  useEffect(() => {
    const el = remoteVideoRef.current;
    if (!el) return;
    const onEnter = () => setIsPiP(true);
    const onLeave = () => setIsPiP(false);
    el.addEventListener?.('enterpictureinpicture', onEnter);
    el.addEventListener?.('leavepictureinpicture', onLeave);
    return () => {
      el.removeEventListener?.('enterpictureinpicture', onEnter);
      el.removeEventListener?.('leavepictureinpicture', onLeave);
    };
  }, [callState?.status, callState?.video]);

  const togglePiP = async () => {
    if (window.AuraNative?.enterPiP) {
      try { window.AuraNative.enterPiP(); return; } catch {}
    }
    const el = remoteVideoRef.current;
    if (!el || !callState?.video) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        return;
      }
      if (!document.pictureInPictureEnabled || typeof el.requestPictureInPicture !== 'function') {
        notify(lang === 'my' ? 'ဒီ Browser မှာ PiP မထောက်ပံ့ပါ — Floating Window သုံးကြည့်ပါ' : 'PiP is not supported in this browser.');
        return;
      }
      await el.requestPictureInPicture();
    } catch {
      notify(lang === 'my' ? 'PiP ဖွင့်မရပါ — Video ပေါ်လာမှ ထပ်နှိပ်ကြည့်ပါ' : 'Could not open PiP right now.');
    }
  };

  // Online Presence + Live Emoji Reactions
  useEffect(() => {
    if (!supabase || !session?.user) return;
    const myId = session.user.id;

    const presCh = supabase.channel('aura-presence', { config: { presence: { key: myId } } });
    presCh
      .on('presence', { event: 'sync' }, () => {
        const state = presCh.presenceState();
        setOnlineIds(new Set(Object.keys(state)));
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await presCh.track({ online_at: new Date().toISOString() });
        }
      });

    const reactCh = supabase.channel('aura-reactions', { config: { broadcast: { self: false } } });
    reactChannelRef.current = reactCh;
    reactCh.on('broadcast', { event: 'react' }, ({ payload }) => {
      setMsgReactions((prev) => {
        const next = { ...prev, [payload.msgId]: payload.emoji };
        localStorage.setItem('aura_reactions', JSON.stringify(next));
        return next;
      });
    }).subscribe();

    return () => {
      supabase.removeChannel(presCh);
      supabase.removeChannel(reactCh);
      reactChannelRef.current = null;
    };
  }, [session]);

  // Web Audio In-App Call Ringtone
  useEffect(() => {
    const playChime = () => {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        const ctx = new Ctx();
        [523.25, 659.25].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.16);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.16 + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + idx * 0.16);
          osc.stop(ctx.currentTime + idx * 0.16 + 0.36);
        });
      } catch {}
    };

    if (callState?.status === 'incoming') {
      playChime();
      ringTimerRef.current = setInterval(playChime, 1800);
    } else {
      clearInterval(ringTimerRef.current);
    }
    return () => clearInterval(ringTimerRef.current);
  }, [callState?.status]);

  // Keep local & remote media elements bound whenever call UI updates
  useEffect(() => {
    if (localVideoRef.current && localStreamRef.current) {
      localVideoRef.current.srcObject = localStreamRef.current;
      localVideoRef.current.play?.().catch(() => {});
    }
    if (remoteVideoRef.current && remoteStreamRef.current) {
      remoteVideoRef.current.srcObject = remoteStreamRef.current;
      remoteVideoRef.current.play?.().catch(() => {});
    }
  }, [callState?.status, callState?.video]);

  useEffect(() => {
    if (!supabase || !session?.user?.id) return;
    const myId = session.user.id;
    const ch = supabase.channel('aura-calls', { config: { broadcast: { self: false } } });
    callChannelRef.current = ch;

    ch.on('broadcast', { event: 'call-signal' }, async ({ payload }) => {
      if (payload.to !== myId) return;
      if (payload.type === 'offer') {
        if (payload.renegotiate && pcRef.current) {
          try {
            await pcRef.current.setRemoteDescription(new RTCSessionDescription(payload.sdp));
            const answer = await pcRef.current.createAnswer();
            await pcRef.current.setLocalDescription(answer);
            ch.send({
              type: 'broadcast',
              event: 'call-signal',
              payload: { type: 'answer', to: payload.fromProfile?.id, sdp: answer },
            });
          } catch {}
          return;
        }
        if (payload.callId && activeCallIdRef.current === payload.callId) return;
        activeCallIdRef.current = payload.callId || 'incoming';
        setCallState({
          status: 'incoming',
          peer: payload.fromProfile,
          video: payload.video,
          offer: payload.sdp,
          callId: payload.callId,
        });
      } else if (payload.type === 'answer' && pcRef.current) {
        clearInterval(offerRetryRef.current);
        offerRetryRef.current = null;
        if (!pcRef.current.currentRemoteDescription) {
          await pcRef.current.setRemoteDescription(new RTCSessionDescription(payload.sdp));
          for (const cand of pendingIceRef.current) {
            try { await pcRef.current.addIceCandidate(new RTCIceCandidate(cand)); } catch {}
          }
          pendingIceRef.current = [];
        }
        setCallState((prev) => (prev ? { ...prev, status: 'connected' } : null));
      } else if (payload.type === 'ice' && payload.candidate) {
        if (pcRef.current && pcRef.current.remoteDescription) {
          try {
            await pcRef.current.addIceCandidate(new RTCIceCandidate(payload.candidate));
          } catch {}
        } else {
          pendingIceRef.current.push(payload.candidate);
        }
      } else if (payload.type === 'hangup') {
        cleanupCall();
        notify('Call ended');
      }
    }).subscribe();

    return () => {
      supabase.removeChannel(ch);
      callChannelRef.current = null;
    };
  }, [session?.user?.id, cleanupCall]);

  const createPeerConnection = (peerId) => {
    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' },
        { urls: 'stun:stun.cloudflare.com:3478' },
        {
          urls: 'turn:openrelay.metered.ca:80',
          username: 'openrelayproject',
          credential: 'openrelayproject',
        },
        {
          urls: 'turn:openrelay.metered.ca:443',
          username: 'openrelayproject',
          credential: 'openrelayproject',
        },
      ],
    });
    pc.onicecandidate = (ev) => {
      if (ev.candidate && callChannelRef.current) {
        callChannelRef.current.send({
          type: 'broadcast',
          event: 'call-signal',
          payload: { type: 'ice', to: peerId, candidate: ev.candidate },
        });
      }
    };
    pc.ontrack = (ev) => {
      if (!remoteStreamRef.current) remoteStreamRef.current = new MediaStream();
      if (!remoteStreamRef.current.getTracks().some((t) => t.id === ev.track.id)) {
        remoteStreamRef.current.addTrack(ev.track);
      }
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = remoteStreamRef.current;
        remoteVideoRef.current.play?.().catch(() => {});
      }
    };
    pc.oniceconnectionstatechange = () => {
      if (pc.iceConnectionState === 'failed' && callStateRef.current?.status === 'connected' && callChannelRef.current) {
        pc.restartIce?.();
      }
    };
    pcRef.current = pc;
    return pc;
  };

  const startCall = async (peer, withVideo = true) => {
    if (!peer || !session?.user || !callChannelRef.current) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      notify('Chrome သို့ Safari Browser ဖြင့် ဖွင့်မှ ဖုန်းခေါ်လို့ရပါမယ်');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: withVideo });
      localStreamRef.current = stream;
      const callId = `${session.user.id}_${Date.now()}`;
      activeCallIdRef.current = callId;
      pendingIceRef.current = [];
      setCallState({ status: 'calling', peer, video: withVideo, callId });

      const pc = createPeerConnection(peer.id);
      stream.getTracks().forEach((tr) => pc.addTrack(tr, stream));
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      const sendOffer = () =>
        callChannelRef.current?.send({
          type: 'broadcast',
          event: 'call-signal',
          payload: {
            type: 'offer',
            callId,
            to: peer.id,
            from: session.user.id,
            fromProfile: profile || { id: session.user.id, display_name: 'Creator' },
            video: withVideo,
            sdp: offer,
          },
        });

      // Trigger FCM incoming call push notification via Supabase webhook
      supabase.from('messages').insert({
        sender_id: session.user.id,
        receiver_id: peer.id,
        body: `call::ringing::${withVideo ? 'video' : 'voice'}`,
      }).then(() => {});
      await sendOffer();
      let tries = 0;
      clearInterval(offerRetryRef.current);
      offerRetryRef.current = setInterval(() => {
        tries += 1;
        if (tries >= 5 || !pcRef.current) {
          clearInterval(offerRetryRef.current);
          return;
        }
        sendOffer();
      }, 2500);
    } catch (err) {
      cleanupCall();
      notify('Chrome / Safari တွင် ဖွင့်ပြီး Mic/Camera ခွင့်ပြုပေးပါ: ' + err.message);
    }
  };

  const acceptCall = async () => {
    if (!callState?.offer || !callChannelRef.current) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      notify('Chrome သို့ Safari Browser ဖြင့် ဖွင့်မှ ဖုန်းကိုင်လို့ရပါမယ်');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: callState.video });
      localStreamRef.current = stream;
      const peerId = callState.peer.id;
      const pc = createPeerConnection(peerId);
      stream.getTracks().forEach((tr) => pc.addTrack(tr, stream));
      await pc.setRemoteDescription(new RTCSessionDescription(callState.offer));
      for (const cand of pendingIceRef.current) {
        try { await pc.addIceCandidate(new RTCIceCandidate(cand)); } catch {}
      }
      pendingIceRef.current = [];

      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      setCallState((prev) => (prev ? { ...prev, status: 'connected' } : null));

      await callChannelRef.current.send({
        type: 'broadcast',
        event: 'call-signal',
        payload: { type: 'answer', to: peerId, sdp: answer },
      });
    } catch (err) {
      cleanupCall();
      notify('Camera/Mic error: ' + err.message);
    }
  };

  const endCall = async () => {
    const peerId = callState?.peer?.id;
    const wasConnected = callState?.status === 'connected';
    const wasCalling = callState?.status === 'calling';
    const wasVideo = !!callState?.video;
    const secs = callSeconds;
    if (peerId && callChannelRef.current) {
      await callChannelRef.current.send({
        type: 'broadcast',
        event: 'call-signal',
        payload: { type: 'hangup', to: peerId },
      });
    }
    cleanupCall();
    if (supabase && session?.user && peerId && (wasConnected || wasCalling)) {
      const kind = wasConnected ? 'ended' : 'missed';
      const media = wasVideo ? 'video' : 'voice';
      await supabase.from('messages').insert({
        sender_id: session.user.id,
        receiver_id: peerId,
        body: `<<call:${kind}|${media}|${secs}>>`,
      });
      fetchData(session.user.id);
    }
  };

  const toggleMicMute = () => {
    if (!localStreamRef.current) return;
    localStreamRef.current.getAudioTracks().forEach((tr) => { tr.enabled = micMuted; });
    setMicMuted((v) => !v);
  };

  const toggleCam = () => {
    if (!localStreamRef.current) return;
    localStreamRef.current.getVideoTracks().forEach((tr) => { tr.enabled = camOff; });
    setCamOff((v) => !v);
  };

  const startVoiceRecord = async (target = 'dm') => {
    if (recording) return;
    if (target === 'dm' && !activeChatUser) return;
    if (target === 'group' && !activeGroup) return;
    recordingTargetRef.current = target;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const candidates = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'];
      const mime = candidates.find((c) => MediaRecorder.isTypeSupported(c)) || '';
      const mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      const actualMime = mr.mimeType || mime || 'audio/mp4';
      audioChunksRef.current = [];
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      mr.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        if (audioChunksRef.current.length === 0) return;
        const ext = actualMime.includes('mp4') ? 'm4a' : 'webm';
        const blob = new Blob(audioChunksRef.current, { type: actualMime });
        const path = `${session.user.id}/voice_${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage.from('media').upload(path, blob, { contentType: actualMime });
        if (upErr) {
          notify(upErr.message);
          return;
        }
        const { data: { publicUrl } } = supabase.storage.from('media').getPublicUrl(path);
        if (recordingTargetRef.current === 'group' && activeGroup) {
          await supabase.from('group_messages').insert({
            group_id: activeGroup.id,
            sender_id: session.user.id,
            body: `[voice]${publicUrl}`,
          });
        } else if (activeChatUser) {
          await supabase.from('messages').insert({
            sender_id: session.user.id,
            receiver_id: activeChatUser.id,
            body: `[voice]${publicUrl}`,
          });
          pingPeerMessage(activeChatUser.id, '🎙️ Voice Message');
        }
        fetchData(session.user.id);
      };
      mediaRecorderRef.current = mr;
      mr.start();
      setRecording(true);
      setRecSeconds(0);
      recTimerRef.current = setInterval(() => setRecSeconds((s) => s + 1), 1000);
    } catch (err) {
      notify('Microphone permission needed: ' + err.message);
    }
  };

  const stopVoiceRecord = (cancel = false) => {
    clearInterval(recTimerRef.current);
    setRecording(false);
    setRecSeconds(0);
    if (cancel) audioChunksRef.current = [];
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const sendSticker = async (stickerId) => {
    if (!supabase || !session?.user) return;
    setStickerTrayOpen(false);
    const body = `<<sticker:${stickerId}>>`;
    if (activeChatUser) {
      await supabase.from('messages').insert({
        sender_id: session.user.id,
        receiver_id: activeChatUser.id,
        body,
      });
      pingPeerMessage(activeChatUser.id, '✨ Sticker');
      fetchData(session.user.id);
    } else if (activeGroup) {
      await supabase.from('group_messages').insert({
        group_id: activeGroup.id,
        sender_id: session.user.id,
        body,
      });
      fetchData(session.user.id);
    }
  };

  const sendThumbsUp = async () => {
    if (!supabase || !session?.user || !activeChatUser) return;
    await supabase.from('messages').insert({
      sender_id: session.user.id,
      receiver_id: activeChatUser.id,
      body: '👍',
    });
    pingPeerMessage(activeChatUser.id, '👍');
    fetchData(session.user.id);
  };

  const sendStoryReply = async (textOverride) => {
    if (!supabase || !session?.user || !activeStory || activeStory.user_id === session.user.id) return;
    const msgText = (textOverride ?? storyReply).trim();
    if (!msgText) return;
    const { error } = await supabase.from('messages').insert({
      sender_id: session.user.id,
      receiver_id: activeStory.user_id,
      body: `<<story:${activeStory.media_url}>>${activeStory.media_url?.startsWith('text://') && activeStory.caption ? `${activeStory.caption} — ` : ''}${msgText}`,
    });
    if (error) {
      notify(error.message);
      return;
    }
    setStoryReply('');
    notify('Sent to Inbox! 💌');
    fetchData(session.user.id);
  };

  const forwardPostToFriend = async (friend) => {
    if (!supabase || !session?.user || !sharePost || !friend) return;
    const cap = (sharePost.caption || 'Shared Post').replace(/[|>]/g, ' ').slice(0, 45);
    const { error } = await supabase.from('messages').insert({
      sender_id: session.user.id,
      receiver_id: friend.id,
      body: `<<post:${sharePost.id}|${sharePost.media_url}|${cap}>>`,
    });
    if (error) {
      notify(error.message);
      return;
    }
    setSharePost(null);
    notify(`Shared to ${friend.display_name}!`);
    fetchData(session.user.id);
  };

  const createGroup = async () => {
    if (!supabase || !session?.user || !newGroupName.trim()) return;
    const { data: grp, error } = await supabase
      .from('groups')
      .insert({ name: newGroupName.trim(), created_by: session.user.id })
      .select()
      .single();
    if (error) {
      notify('Run Group SQL in Supabase first: ' + error.message);
      return;
    }
    const members = [session.user.id, ...Array.from(selectedGroupMembers)].map((uid) => ({
      group_id: grp.id,
      user_id: uid,
    }));
    await supabase.from('group_members').insert(members);
    setNewGroupName('');
    setSelectedGroupMembers(new Set());
    setGroupModalOpen(false);
    setActiveGroup(grp);
    notify('Group created!');
    fetchData(session.user.id);
  };

  const sendGroupPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !supabase || !session?.user || !activeGroup) return;
    setSendingPhoto(true);
    try {
      const publicUrl = await uploadMedia(file, 'group_chat');
      const { error } = await supabase.from('group_messages').insert({
        group_id: activeGroup.id,
        sender_id: session.user.id,
        body: `[img]${publicUrl}`,
      });
      if (error) throw error;
      fetchData(session.user.id);
    } catch (err) {
      notify(err.message);
    } finally {
      setSendingPhoto(false);
      e.target.value = '';
    }
  };

  const sendGroupMessage = async (bodyOverride) => {
    if (!supabase || !session?.user || !activeGroup) return;
    const text = (bodyOverride ?? chatInput).trim();
    if (!text) return;
    if (!bodyOverride) setChatInput('');
    const { error } = await supabase.from('group_messages').insert({
      group_id: activeGroup.id,
      sender_id: session.user.id,
      body: text,
    });
    if (error) {
      notify(error.message);
      return;
    }
    fetchData(session.user.id);
  };

  const deleteGroupMessage = async (msg) => {
    if (!supabase || !session?.user || msg.sender_id !== session.user.id) return;
    if (!window.confirm('Delete this message?')) return;
    const { error } = await supabase.from('group_messages').delete().eq('id', msg.id).eq('sender_id', session.user.id);
    if (error) { notify(error.message); return; }
    setGroupMessages((prev) => prev.filter((x) => x.id !== msg.id));
    notify('Deleted!');
  };

  const deleteMessage = async (msg) => {
    if (!supabase || !session?.user || msg.sender_id !== session.user.id) return;
    if (!window.confirm('Delete this message?')) return;
    const { error } = await supabase
      .from('messages')
      .delete()
      .eq('id', msg.id)
      .eq('sender_id', session.user.id);
    if (error) {
      notify(error.message);
      return;
    }
    setMessages((prev) => prev.filter((x) => x.id !== msg.id));
    notify('Deleted!');
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthLoading(true);
    try {
      if (authMethod === 'otp') {
        if (!otpSent) {
          const { error } = await supabase.auth.signInWithOtp({
            email: email.trim(),
            options: {
              shouldCreateUser: true,
              data: authMode === 'signup'
                ? { display_name: displayName.trim() || email.split('@')[0], username: email.split('@')[0] }
                : undefined,
            },
          });
          if (error) throw error;
          setOtpSent(true);
          notify('Verification code sent to your email!');
        } else {
          const { error } = await supabase.auth.verifyOtp({
            email: email.trim(),
            token: otpCode.trim(),
            type: 'email',
          });
          if (error) throw error;
          setOtpSent(false);
          setOtpCode('');
        }
      } else {
        if (authMode === 'signup') {
          const { error } = await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: { data: { display_name: displayName.trim() || 'New Creator', username: email.split('@')[0] } },
          });
          if (error) throw error;
          notify('Account created! Check email or sign in.');
        } else {
          const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
          if (error) throw error;
        }
      }
    } catch (err) {
      notify(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handlePublish = async () => {
    if (!supabase || !session?.user) return;
    if (newType === 'status') {
      if (!newCaption.trim()) {
        notify('Please write something for your status.');
        return;
      }
    } else if (!newFile) {
      notify('Please select an image or video file.');
      return;
    }
    setUploading(true);
    try {
      const publicUrl = newType === 'status' ? 'status://amber' : await uploadMedia(newFile, 'post');
      const finalCaption = isPrivatePost ? `<<private>>${newCaption}` : newCaption;
      const { data: inserted, error } = await supabase
        .from('posts')
        .insert({
          user_id: session.user.id,
          type: newType === 'status' ? 'photo' : newType,
          caption: finalCaption,
          media_url: publicUrl,
        })
        .select('*')
        .single();
      if (error) throw error;
      if (inserted) {
        setPosts((prev) => [
          {
            ...inserted,
            profiles: profile || { id: session.user.id, display_name: 'Creator', username: 'creator' },
            likes: [],
            bookmarks: [],
            comments: [],
            likeCount: 0,
            likedByMe: false,
            savedByMe: false,
            commentCount: 0,
          },
          ...prev,
        ]);
      }
      setNewCaption('');
      setNewFile(null);
      setIsPrivatePost(false);
      setCreateOpen(false);
      notify('Published! ✨');
      fetchData(session.user.id);
    } catch (err) {
      notify(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handlePublishStory = async () => {
    if (!supabase || !session?.user) return;
    if (storyMode === 'text') {
      if (!storyCaption.trim()) {
        notify(lang === 'my' ? 'Story စာသား ရေးထည့်ပေးပါ' : 'Please write text for your story.');
        return;
      }
      setUploading(true);
      try {
        const { error } = await supabase.from('stories').insert({
          user_id: session.user.id,
          media_url: `text://${storyBgIdx}`,
          caption: storyCaption.trim(),
        });
        if (error) throw error;
        setStoryCaption('');
        setStoryMode('media');
        setStoryModalOpen(false);
        notify(lang === 'my' ? 'Text Story တင်ပြီးပါပြီ!' : 'Text Story added!');
        fetchData(session.user.id);
      } catch (err) {
        notify(err.message);
      } finally {
        setUploading(false);
      }
      return;
    }
    if (!storyFiles.length) {
      notify(lang === 'my' ? 'ပုံ သို့မဟုတ် ဗီဒီယို အနည်းဆုံး ၁ ခု ရွေးပေးပါ' : 'Please select at least one photo or video.');
      return;
    }
    setUploading(true);
    try {
      for (let i = 0; i < storyFiles.length; i += 1) {
        const publicUrl = await uploadMedia(storyFiles[i], 'story');
        const { error } = await supabase.from('stories').insert({
          user_id: session.user.id,
          media_url: publicUrl,
          caption: storyCaption.trim(),
        });
        if (error) throw error;
      }
      setStoryFiles([]);
      setStoryCaption('');
      setStoryModalOpen(false);
      notify(lang === 'my' ? `Story ${storyFiles.length} ခု တင်ပြီးပါပြီ!` : `${storyFiles.length} story item(s) added!`);
      fetchData(session.user.id);
    } catch (err) {
      notify(err.message);
    } finally {
      setUploading(false);
    }
  };

  const deletePost = async (post) => {
    if (!supabase || !session?.user || post.user_id !== session.user.id) return;
    if (!window.confirm('Delete this post?')) return;
    const { error } = await supabase
      .from('posts')
      .delete()
      .eq('id', post.id)
      .eq('user_id', session.user.id);
    if (error) {
      notify(error.message);
      return;
    }
    notify('Post deleted!');
    fetchData(session.user.id);
  };

  const deleteStory = async (story) => {
    if (!supabase || !session?.user || story.user_id !== session.user.id) return;
    if (!window.confirm('Delete this story?')) return;
    const { error } = await supabase
      .from('stories')
      .delete()
      .eq('id', story.id)
      .eq('user_id', session.user.id);
    if (error) {
      notify(error.message);
      return;
    }
    const remaining = (activeStoryGroup || []).filter((s) => s.id !== story.id);
    if (remaining.length > 0) {
      setActiveStoryGroup(remaining);
      setActiveStoryIdx(Math.min(activeStoryIdx, remaining.length - 1));
    } else {
      setActiveStoryGroup(null);
      setActiveStoryIdx(0);
    }
    notify('Story deleted!');
    fetchData(session.user.id);
  };

  const saveProfile = async () => {
    if (!supabase || !session?.user) return;
    setSavingProfile(true);
    try {
      let avatarUrl = profile?.avatar_url || '';
      let coverUrl = profile?.cover_url || '';
      if (avatarFile) avatarUrl = await uploadMedia(avatarFile, 'avatar');
      if (coverFile) coverUrl = await uploadMedia(coverFile, 'cover');

      const uname = profile?.username || (session.user.email?.split('@')[0] + '_' + session.user.id.slice(0, 4));
      const musicObj = {
        title: editMusicTitle.trim(),
        artist: editMusicArtist.trim(),
        url: editMusicUrl.trim(),
        cover: editMusicCover || '',
      };
      const hasMusic = Boolean(musicObj.title || musicObj.url);
      const { error } = await supabase.from('profiles').upsert({
        id: session.user.id,
        username: uname,
        display_name: editName.trim() || 'Creator',
        bio: editBio,
        avatar_url: avatarUrl,
        cover_url: coverUrl,
        avatar_frame: editFrame || 'none',
        profile_music: hasMusic ? JSON.stringify(musicObj) : null,
      });
      if (error) throw error;
      setAvatarFile(null);
      setCoverFile(null);
      setEditOpen(false);
      try {
        if (editFrame) localStorage.setItem(`aura_frame_${session.user.id}`, editFrame);
        const musicObj = {
          title: editMusicTitle.trim(),
          artist: editMusicArtist.trim(),
          url: editMusicUrl.trim(),
          cover: editMusicCover || '',
        };
        if (musicObj.title || musicObj.url) {
          localStorage.setItem(`aura_music_${session.user.id}`, JSON.stringify(musicObj));
        } else {
          localStorage.removeItem(`aura_music_${session.user.id}`);
        }
      } catch {}
      notify('Profile updated ✨');
      fetchData(session.user.id);
    } catch (err) {
      notify(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const toggleLike = async (post) => {
    vibrateTap(12);
    if (!supabase || !session?.user) return;
    if (post.likedByMe) {
      await supabase.from('likes').delete().match({ user_id: session.user.id, post_id: post.id });
    } else {
      await supabase.from('likes').insert({ user_id: session.user.id, post_id: post.id });
    }
    fetchData(session.user.id);
  };

  const toggleBookmark = async (post) => {
    vibrateTap(10);
    if (!supabase || !session?.user) return;
    if (post.savedByMe) {
      await supabase.from('bookmarks').delete().match({ user_id: session.user.id, post_id: post.id });
      notify('Removed from Saved');
    } else {
      await supabase.from('bookmarks').insert({ user_id: session.user.id, post_id: post.id });
      notify('Saved! 🔖');
    }
    fetchData(session.user.id);
  };

  const handleMediaTap = (post) => {
    const now = Date.now();
    if (lastTapRef.current.id === post.id && now - lastTapRef.current.time < 320) {
      lastTapRef.current = { id: null, time: 0 };
      vibrateTap(18);
      setHeartBurstId(post.id);
      setTimeout(() => setHeartBurstId((id) => (id === post.id ? null : id)), 750);
      if (!post.likedByMe) toggleLike(post);
    } else {
      lastTapRef.current = { id: post.id, time: now };
    }
  };

  const emitTyping = () => {
    if (!typingChannelRef.current || !session?.user || !activeChatUser) return;
    const now = Date.now();
    if (now - lastTypingSentRef.current < 1200) return;
    lastTypingSentRef.current = now;
    typingChannelRef.current.send({
      type: 'broadcast',
      event: 'typing',
      payload: { from: session.user.id, to: activeChatUser.id },
    });
  };

  const setChatWallpaper = async (chatId, value) => {
    setWallpapers((prev) => {
      const next = { ...prev, [chatId]: value };
      localStorage.setItem('aura_wallpapers', JSON.stringify(next));
      return next;
    });
    setWallpaperModalOpen(false);
    if (supabase && session?.user && chatId) {
      await supabase.from('messages').insert({
        sender_id: session.user.id,
        receiver_id: chatId,
        body: `<<wallpaper:${value}>>`,
      });
      fetchData(session.user.id);
    }
  };

  const handleWallpaperUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !activeChatUser || !session?.user) return;
    try {
      const url = await uploadMedia(file, 'wallpaper');
      setChatWallpaper(activeChatUser.id, url);
      notify('Wallpaper updated ✨');
    } catch (err) {
      notify(err.message);
    } finally {
      e.target.value = '';
    }
  };

  const saveNote = async () => {
    if (!supabase || !session?.user || !noteText.trim()) return;
    setUploading(true);
    try {
      const existing = stories.find((s) => s.user_id === session.user.id && s.media_url?.startsWith('note://'));
      if (existing) {
        await supabase.from('stories').delete().eq('id', existing.id).eq('user_id', session.user.id);
      }
      const { error } = await supabase.from('stories').insert({
        user_id: session.user.id,
        media_url: `note://${noteEmoji}`,
        caption: noteText.trim().slice(0, 60),
      });
      if (error) throw error;
      setNoteText('');
      setNoteModalOpen(false);
      notify('Note shared! ✨');
      fetchData(session.user.id);
    } catch (err) {
      notify(err.message);
    } finally {
      setUploading(false);
    }
  };

  const deleteMyNote = async () => {
    if (!supabase || !session?.user) return;
    const existing = stories.find((s) => s.user_id === session.user.id && s.media_url?.startsWith('note://'));
    if (!existing) return;
    await supabase.from('stories').delete().eq('id', existing.id).eq('user_id', session.user.id);
    setNoteText('');
    setNoteModalOpen(false);
    notify('Note deleted!');
    fetchData(session.user.id);
  };

  const blockUser = (uid) => {
    if (!uid) return;
    setBlockedIds((prev) => {
      const next = new Set(prev);
      next.add(uid);
      localStorage.setItem('aura_blocked', JSON.stringify(Array.from(next)));
      return next;
    });
    if (activeChatUser?.id === uid) setActiveChatUser(null);
    if (viewingUser?.id === uid) setViewingUser(null);
    notify('User blocked');
  };

  const unblockUser = (uid) => {
    setBlockedIds((prev) => {
      const next = new Set(prev);
      next.delete(uid);
      localStorage.setItem('aura_blocked', JSON.stringify(Array.from(next)));
      return next;
    });
    notify('User unblocked');
  };

  const submitReport = (reason) => {
    setReportTarget(null);
    notify(t.reportSent + ` (${reason})`);
  };

  const deleteAccount = async () => {
    if (!supabase || !session?.user) return;
    if (!window.confirm(t.deleteAccConfirm)) return;
    try {
      const uid = session.user.id;
      await supabase.from('posts').delete().eq('user_id', uid);
      await supabase.from('stories').delete().eq('user_id', uid);
      await supabase.from('messages').delete().eq('sender_id', uid);
      await supabase.from('profiles').delete().eq('id', uid);
      localStorage.clear();
      await supabase.auth.signOut();
      setSettingsOpen(false);
      notify('Account deleted');
    } catch (err) {
      notify(err.message);
    }
  };

  const toggleFollow = async (targetId) => {
    if (!supabase || !session?.user) return;
    if (followingIds.has(targetId)) {
      await supabase.from('follows').delete().match({ follower_id: session.user.id, following_id: targetId });
    } else {
      await supabase.from('follows').insert({ follower_id: session.user.id, following_id: targetId });
    }
    fetchData(session.user.id);
  };

  const openCreatorProfile = async (targetProfile) => {
    if (!targetProfile) return;
    if (targetProfile.id === session?.user?.id) {
      setViewingUser(null);
      setNavTab('profile');
      return;
    }
    const full = creators.find((c) => c.id === targetProfile.id) || targetProfile;
    setViewingUser(full);
    if (supabase && targetProfile.id) {
      const [{ count: fwers }, { count: fwing }] = await Promise.all([
        supabase.from('follows').select('*', { count: 'exact', head: true }).eq('following_id', targetProfile.id),
        supabase.from('follows').select('*', { count: 'exact', head: true }).eq('follower_id', targetProfile.id),
      ]);
      setViewingStats({ followers: fwers || 0, following: fwing || 0 });
    }
  };

  const openComments = async (postId) => {
    setCommentPostId(postId);
    if (!supabase) return;
    const { data } = await supabase
      .from('comments')
      .select('*, profiles:user_id (id, display_name, username, avatar_url, verified)')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });
    setComments(data || []);
  };

  const sendComment = async () => {
    if (!supabase || !session?.user || !commentText.trim()) return;
    await supabase.from('comments').insert({
      post_id: commentPostId,
      user_id: session.user.id,
      body: commentText.trim(),
    });
    setCommentText('');
    openComments(commentPostId);
    fetchData(session.user.id);
  };

  const sendDirectMessage = async () => {
    if (!supabase || !session?.user || !activeChatUser || !chatInput.trim()) return;
    const raw = chatInput.trim();
    const quoteSnippet = replyTo
      ? (replyTo.body?.startsWith('[img]') ? '📷 Photo' : replyTo.body?.startsWith('[voice]') ? '🎙️ Voice' : replyTo.body.replace(/^<<reply:[^>]+>>/, '').slice(0, 45))
      : '';
    const text = replyTo ? `<<reply:${quoteSnippet}>>${raw}` : raw;
    setChatInput('');
    setReplyTo(null);
    const { error } = await supabase.from('messages').insert({
      sender_id: session.user.id,
      receiver_id: activeChatUser.id,
      body: text,
    });
    if (error) {
      notify(error.message);
      return;
    }
    pingPeerMessage(activeChatUser.id, raw);
    fetchData(session.user.id);
  };

  const reactToMessage = async (msgId, emoji) => {
    setReactMenuId(null);
    setMsgReactions((prev) => {
      const next = { ...prev, [msgId]: prev[msgId] === emoji ? '' : emoji };
      localStorage.setItem('aura_reactions', JSON.stringify(next));
      return next;
    });
    if (reactChannelRef.current) {
      await reactChannelRef.current.send({
        type: 'broadcast',
        event: 'react',
        payload: { msgId, emoji },
      });
    }
  };

  const sendChatPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !supabase || !session?.user || !activeChatUser) return;
    setSendingPhoto(true);
    try {
      const publicUrl = await uploadMedia(file, 'chat');
      const { error } = await supabase.from('messages').insert({
        sender_id: session.user.id,
        receiver_id: activeChatUser.id,
        body: `[img]${publicUrl}`,
      });
      if (error) throw error;
      pingPeerMessage(activeChatUser.id, '📷 Photo');
      fetchData(session.user.id);
    } catch (err) {
      notify(err.message);
    } finally {
      setSendingPhoto(false);
      e.target.value = '';
    }
  };

  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 ambient-bg">
        <div className="max-w-sm w-full rounded-3xl bg-zinc-900/90 border border-white/10 p-6 text-center space-y-3">
          <h1 className="text-xl font-bold text-amber-400">AuraSocial Setup</h1>
          <p className="text-xs text-zinc-300">Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.</p>
        </div>
      </div>
    );
  }

  if (!sessionChecked) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#050507] text-zinc-100 gap-4">
        <div className="w-24 h-24 rounded-[28px] overflow-hidden border border-indigo-400/40 shadow-[0_0_38px_rgba(79,70,229,0.45),0_0_60px_rgba(139,92,246,0.28)] animate-pulse" style={{ backgroundColor: '#eeeeee' }}>
          <img src="/icon-512.png" alt="AuraSocial" className="w-full h-full object-cover" />
        </div>
        <p className="text-base font-extrabold tracking-wide bg-gradient-to-r from-white via-indigo-200 to-violet-400 bg-clip-text text-transparent">AuraSocial</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4 bg-[#09090b] text-zinc-100">
        <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-amber-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-orange-600/20 blur-3xl" />

        <button
          type="button"
          onClick={toggleLang}
          style={LIQUID_GLASS_STYLE} className="fixed top-4 right-4 z-50 px-3.5 py-1.5 rounded-full border border-white/30 text-xs font-semibold flex items-center gap-1.5 hover:brightness-110 transition"
        >
          <Globe className="w-3.5 h-3.5 text-amber-400" />
          <span>{lang === 'my' ? 'မြန်မာ' : 'EN'}</span>
        </button>

        {toast && (
          <div className="fixed top-5 px-4 py-2 rounded-full bg-zinc-800/95 border border-white/15 text-xs font-semibold z-50 shadow-xl">
            {toast}
          </div>
        )}

        <div className="relative z-10 w-full max-w-[390px]">
          <div className="text-center mb-6 space-y-2">
            <div className="w-20 h-20 rounded-[24px] overflow-hidden mx-auto border border-indigo-400/40 shadow-[0_0_30px_rgba(79,70,229,0.42),0_0_48px_rgba(139,92,246,0.25)]" style={{ backgroundColor: '#eeeeee' }}>
              <img src="/icon-512.png" alt="AuraSocial" className="w-full h-full object-cover" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white via-amber-100 to-amber-400 bg-clip-text text-transparent">
              AuraSocial
            </h1>
            <p className="text-xs text-zinc-400">{t.tagline}</p>
          </div>

          <form
            onSubmit={handleAuth}
            style={LIQUID_GLASS_STYLE} className="rounded-[34px] border border-white/30 p-6 space-y-4"
          >
            <div className="grid grid-cols-2 p-1 rounded-2xl bg-black/40 border border-white/5">
              <button
                type="button"
                onClick={() => { setAuthMode('login'); setOtpSent(false); setOtpCode(''); }}
                className={`py-2 rounded-xl text-xs font-semibold transition ${
                  authMode === 'login'
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {t.signIn}
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode('signup'); setOtpSent(false); setOtpCode(''); }}
                className={`py-2 rounded-xl text-xs font-semibold transition ${
                  authMode === 'signup'
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {t.signUp}
              </button>
            </div>

            <div className="space-y-3 pt-1">
              {authMode === 'signup' && !otpSent && (
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder={t.displayName}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white/[0.04] border border-white/10 text-sm placeholder:text-zinc-500 focus:outline-none focus:border-amber-400 focus:bg-white/[0.07] transition"
                  />
                </div>
              )}

              {!otpSent && (
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder={t.email}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white/[0.04] border border-white/10 text-sm placeholder:text-zinc-500 focus:outline-none focus:border-amber-400 focus:bg-white/[0.07] transition"
                  />
                </div>
              )}

              {authMethod === 'otp' && otpSent && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-zinc-400 px-1">
                    <span className="truncate">{t.codeSentTo} <strong className="text-amber-400">{email}</strong></span>
                    <button type="button" onClick={() => { setOtpSent(false); setOtpCode(''); }} className="text-zinc-300 underline hover:text-white shrink-0 ml-2">
                      {t.change}
                    </button>
                  </div>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-amber-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={8}
                      required
                      autoFocus
                      placeholder={t.enterCode}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 8))}
                      className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white/[0.06] border border-amber-500/40 text-center text-lg font-bold tracking-[0.45em] placeholder:tracking-normal placeholder:text-sm placeholder:font-normal placeholder:text-zinc-500 focus:outline-none focus:border-amber-400 transition"
                    />
                  </div>
                </div>
              )}

              {authMethod === 'password' && (
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder={t.password}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-11 pr-11 py-3 rounded-2xl bg-white/[0.04] border border-white/10 text-sm placeholder:text-zinc-500 focus:outline-none focus:border-amber-400 focus:bg-white/[0.07] transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-400 text-white font-bold text-sm shadow-[0_8px_25px_rgba(245,158,11,0.35)] hover:brightness-110 active:scale-[0.99] transition disabled:opacity-60"
            >
              {authLoading
                ? t.pleaseWait
                : authMethod === 'otp'
                  ? (otpSent ? t.verifyCode : t.sendCode)
                  : (authMode === 'login' ? t.signInBtn : t.createAcc)}
            </button>

            <button
              type="button"
              onClick={() => { setAuthMethod((m) => (m === 'otp' ? 'password' : 'otp')); setOtpSent(false); setOtpCode(''); }}
              className="w-full text-[11px] text-zinc-400 hover:text-amber-400 transition pt-1"
            >
              {authMethod === 'otp' ? t.usePwd : t.useCode}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const photoStories = stories.filter((s) => !s.media_url?.startsWith('note://') && !blockedIds.has(s.user_id));
  const groupedStories = Object.values(
    photoStories.reduce((acc, s) => {
      if (!acc[s.user_id]) acc[s.user_id] = [];
      acc[s.user_id].push(s);
      return acc;
    }, {})
  ).map((grp) => grp.slice().sort((a, b) => new Date(a.created_at) - new Date(b.created_at)));
  const noteStories = stories.filter((s) => s.media_url?.startsWith('note://'));
  const myNote = noteStories.find((n) => n.user_id === session.user.id);
  const publicPosts = posts.filter((p) => !p.caption?.startsWith('<<private>>') && !blockedIds.has(p.user_id));
  const basePosts =
    homeSub === 'following'
      ? publicPosts.filter((p) => followingIds.has(p.user_id) || p.user_id === session.user.id)
      : publicPosts;
  const q = feedSearch.trim().toLowerCase();
  const visiblePosts = q
    ? basePosts.filter(
        (p) =>
          p.caption?.toLowerCase().includes(q) ||
          p.profiles?.display_name?.toLowerCase().includes(q) ||
          p.profiles?.username?.toLowerCase().includes(q)
      )
    : basePosts;
  const matchedCreators = q
    ? creators.filter(
        (c) =>
          c.display_name?.toLowerCase().includes(q) ||
          c.username?.toLowerCase().includes(q)
      )
    : [];
  const reels = publicPosts.filter((p) => p.type === 'reel');
  const currentReel = reels.length ? reels[activeReelIdx % reels.length] : null;
  const unreadMsgs = messages.filter((m) => m.receiver_id === session.user.id && !m.read).length;

  return (
    <div className="min-h-screen flex justify-center bg-[#09090b] text-zinc-100">
      {toast && <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-zinc-800/95 border border-white/15 text-xs font-semibold shadow-xl">{toast}</div>}
      {incomingBanner && (
        <button
          onClick={() => {
            if (incomingBanner.peer) {
              setActiveChatUser(incomingBanner.peer);
              setNavTab('inbox');
            }
            setIncomingBanner(null);
          }}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-[395px] flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-zinc-900/95 backdrop-blur-xl border border-amber-400/40 shadow-[0_12px_35px_rgba(0,0,0,0.75)] text-left"
        >
          <Avatar profile={incomingBanner.peer} size="w-9 h-9" online />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-amber-300 truncate">{incomingBanner.peer?.display_name || 'New Message'}</p>
            <p className="text-[11px] text-zinc-200 truncate">{incomingBanner.text}</p>
          </div>
          <span className="text-[10px] font-semibold text-amber-400 shrink-0">Reply</span>
        </button>
      )}

      <div style={{ backgroundImage: theme.glow }} className="w-full max-w-[430px] min-h-screen bg-[#09090b] relative overflow-hidden md:border-x md:border-white/10 pb-24">
        <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[380px] h-44 rounded-full bg-amber-500/20 blur-[80px] z-0" />
        <div className="pointer-events-none fixed bottom-2 left-1/2 -translate-x-1/2 w-[360px] h-28 rounded-full bg-orange-500/25 blur-[65px] z-0" />
        {navTab === 'home' && (
          <section className="relative">
            <header style={LIQUID_GLASS_STYLE} className="sticky top-2.5 z-30 mx-3 mb-2 px-3.5 py-2 rounded-[28px] border border-white/30 flex items-center justify-between">
              <div className="flex items-center gap-4">
                {[
                  { id: 'feed', label: t.feed },
                  { id: 'following', label: t.following },
                  { id: 'reels', label: t.reels },
                ].map(({ id, label }) => (
                  <button key={id} onClick={() => setHomeSub(id)} className={`relative pb-2 text-sm font-semibold ${homeSub === id ? 'text-white' : 'text-zinc-400'}`}>
                    {label}
                    {homeSub === id && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-white" />}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button onClick={() => { setSearchOpen((v) => !v); if (searchOpen) setFeedSearch(''); }} className={`w-8 h-8 rounded-full flex items-center justify-center transition ${searchOpen ? 'bg-amber-500 text-zinc-950' : 'bg-white/10'}`}><Search className="w-4 h-4" /></button>
                <button onClick={() => setNavTab('notifications')} className="relative w-8 h-8 rounded-full liquid-pill flex items-center justify-center hover:brightness-110 transition">
                  <Bell className="w-4 h-4" />
                  {notifications.length > 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-400" />}
                </button>
              </div>
            </header>

            {searchOpen && homeSub !== 'reels' && (
              <div className="px-3.5 pb-3 space-y-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    value={feedSearch}
                    onChange={(e) => setFeedSearch(e.target.value)}
                    placeholder={t.searchAll}
                    autoFocus
                    className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-white/[0.06] border border-white/15 text-xs placeholder:text-zinc-500 focus:outline-none focus:border-amber-400"
                  />
                  {feedSearch && (
                    <button onClick={() => setFeedSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                {matchedCreators.length > 0 && (
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                    {matchedCreators.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => openCreatorProfile(c)}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-white/10 border border-white/10 shrink-0 hover:bg-white/15 transition"
                      >
                        <Avatar profile={c} size="w-5 h-5" />
                        <span className="text-[11px] font-semibold flex items-center gap-1">{c.display_name}<VerifiedBadge profile={c} className="w-3 h-3" /></span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {homeSub === 'reels' ? (
              <div className="px-2 pt-1">
                {currentReel ? (
                  <div className="relative h-[calc(100vh-140px)] min-h-[520px] rounded-[28px] overflow-hidden bg-zinc-900 border border-white/10">
                    <div onClick={() => handleMediaTap(currentReel)} className="w-full h-full">
                      {isVideoUrl(currentReel.media_url) ? (
                        <video src={currentReel.media_url} poster={DARK_VIDEO_POSTER} preload="metadata" autoPlay loop muted playsInline controls className="w-full h-full object-cover bg-zinc-950" />
                      ) : (
                        <img src={currentReel.media_url} alt="" className="w-full h-full object-cover" />
                      )}
                    </div>
                    {heartBurstId === currentReel.id && (
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-20">
                        <Heart className="w-24 h-24 fill-rose-500 text-rose-500 animate-ping opacity-90" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/85 pointer-events-none" />
                    <div className="absolute top-1/2 -translate-y-1/2 left-2.5 flex flex-col gap-2">
                      <button onClick={() => setActiveReelIdx((i) => (i - 1 + reels.length) % reels.length)} className="w-8 h-8 rounded-full bg-black/40 flex items-center justify-center"><ChevronUp className="w-4 h-4" /></button>
                      <button onClick={() => setActiveReelIdx((i) => (i + 1) % reels.length)} className="w-8 h-8 rounded-full bg-black/40 flex items-center justify-center"><ChevronDown className="w-4 h-4" /></button>
                    </div>
                    <div className="absolute right-3.5 bottom-6 flex flex-col items-center gap-4">
                      <button onClick={() => openCreatorProfile(currentReel.profiles)}>
                        <Avatar profile={currentReel.profiles} size="w-10 h-10 ring-2 ring-amber-400/60" />
                      </button>
                      <button onClick={() => toggleLike(currentReel)} className="flex flex-col items-center text-xs">
                        <Heart className={`w-6 h-6 ${currentReel.likedByMe ? 'fill-rose-500 text-rose-500' : ''}`} />
                        <span>{currentReel.likeCount}</span>
                      </button>
                      <button onClick={() => openComments(currentReel.id)} className="flex flex-col items-center text-xs">
                        <MessageCircle className="w-6 h-6" />
                        <span>{currentReel.commentCount}</span>
                      </button>
                      <button onClick={() => toggleBookmark(currentReel)} className="flex flex-col items-center text-xs">
                        <Bookmark className={`w-5 h-5 ${currentReel.savedByMe ? 'fill-amber-400 text-amber-400' : ''}`} />
                      </button>
                      {currentReel.user_id === session.user.id && (
                        <button onClick={() => deletePost(currentReel)} title="Delete Reel" className="w-9 h-9 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <div className="absolute bottom-6 left-4 right-16 space-y-1">
                      <button onClick={() => openCreatorProfile(currentReel.profiles)} className="text-sm font-bold hover:text-amber-300 transition flex items-center gap-1">
                        <span>{currentReel.profiles?.display_name}</span>
                        <VerifiedBadge profile={currentReel.profiles} className="w-4 h-4" />
                      </button>
                      <p className="text-xs text-zinc-200">{currentReel.caption}</p>
                      <div className="flex items-center gap-1.5 text-[11px] text-zinc-300"><Music className="w-3.5 h-3.5" /><span>Original Audio</span></div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-3xl bg-white/5 p-10 text-center text-xs text-zinc-400">{t.noReels}</div>
                )}
              </div>
            ) : (
              <div className="px-3.5 space-y-4 pt-1">
                {/* Stories Bar */}
                <div className="flex items-center gap-3.5 overflow-x-auto no-scrollbar py-1">
                  <button onClick={() => setStoryModalOpen(true)} className="flex flex-col items-center gap-1.5 shrink-0">
                    <div style={LIQUID_GLASS_STYLE} className="w-14 h-14 rounded-full border border-white/30 flex items-center justify-center text-white hover:brightness-110 transition">
                      <Plus className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] text-zinc-400 font-medium">{t.addStory}</span>
                  </button>
                  {groupedStories.map((grp) => {
                    const latest = grp[grp.length - 1];
                    const textBg = getTextStoryBg(latest.media_url);
                    const vid = isVideoUrl(latest.media_url);
                    return (
                      <button
                        key={latest.user_id}
                        onClick={() => { setActiveStoryGroup(grp); setActiveStoryIdx(0); }}
                        className="flex flex-col items-center gap-1.5 shrink-0 relative"
                      >
                        <div className="p-[2.5px] rounded-full bg-gradient-to-tr from-amber-500 via-orange-400 to-yellow-300 relative">
                          <div className="p-[2px] rounded-full bg-[#09090b]">
                            {textBg ? (
                              <div style={{ background: textBg }} className="w-12 h-12 rounded-full flex items-center justify-center p-1 overflow-hidden">
                                <span className="text-[8px] font-bold text-white leading-tight text-center line-clamp-2">{latest.caption || 'Aa'}</span>
                              </div>
                            ) : vid ? (
                              <div className="w-12 h-12 rounded-full overflow-hidden relative bg-zinc-900">
                                <video src={`${latest.media_url}#t=0.1`} poster={DARK_VIDEO_POSTER} preload="metadata" muted playsInline className="w-full h-full object-cover bg-zinc-950" />
                                <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                                  <Play className="w-4 h-4 text-white fill-white" />
                                </span>
                              </div>
                            ) : (
                              <img src={latest.media_url} alt="" className="w-12 h-12 rounded-full object-cover" />
                            )}
                          </div>
                          {grp.length > 1 && (
                            <span className="absolute -bottom-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-400 text-zinc-950 text-[9px] font-bold flex items-center justify-center border border-[#09090b]">
                              {grp.length}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-zinc-300 font-medium max-w-[58px] truncate">{latest.profiles?.display_name || 'Story'}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Feed Posts */}
                {visiblePosts.length === 0 ? (
                  <div className="rounded-3xl bg-white/5 border border-white/10 p-10 text-center text-xs text-zinc-400">
                    {t.noPosts}
                  </div>
                ) : (
                  visiblePosts.map((p) => (
                    <article key={p.id} className="relative rounded-[30px] overflow-hidden bg-zinc-900/90 border border-white/20 shadow-[0_18px_45px_rgba(0,0,0,0.6)]">
                      <div onClick={() => handleMediaTap(p)} className="relative cursor-pointer select-none">
                        {p.media_url?.startsWith('status://') ? (
                          <div className="w-full min-h-[290px] bg-gradient-to-br from-amber-950/90 via-zinc-900 to-orange-950/80 flex flex-col items-center justify-center p-8 text-center">
                            <Quote className="w-8 h-8 text-amber-400/50 mb-3" />
                            <p className="text-lg font-bold leading-relaxed text-amber-50">{p.caption}</p>
                          </div>
                        ) : isVideoUrl(p.media_url) ? (
                          <video src={p.media_url} poster={DARK_VIDEO_POSTER} preload="metadata" controls playsInline className="w-full h-[380px] object-cover bg-zinc-950" />
                        ) : (
                          <img src={p.media_url} alt="" className="w-full h-[380px] object-cover" />
                        )}
                        {heartBurstId === p.id && (
                          <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-20">
                            <Heart className="w-20 h-20 fill-rose-500 text-rose-500 animate-ping opacity-90" />
                          </div>
                        )}
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/85 pointer-events-none" />
                      <button
                        onClick={() => openCreatorProfile(p.profiles)}
                        className="absolute top-3.5 left-3.5 liquid-pill rounded-full pl-1.5 pr-3.5 py-1.5 flex items-center gap-2 text-left hover:brightness-110 transition"
                      >
                        <Avatar profile={p.profiles} size="w-8 h-8" />
                        <div>
                          <p className="text-xs font-semibold flex items-center gap-1"><span>{p.profiles?.display_name || 'Creator'}</span><VerifiedBadge profile={p.profiles} className="w-3.5 h-3.5" /></p>
                          <p className="text-[10px] text-zinc-300">@{p.profiles?.username}</p>
                        </div>
                      </button>
                      <div className="absolute top-3.5 right-3.5 flex items-center gap-2">
                        {p.user_id === session.user.id && (
                          <button onClick={(e) => { e.stopPropagation(); deletePost(p); }} title="Delete Post" className="w-9 h-9 rounded-full bg-rose-500/80 backdrop-blur-md flex items-center justify-center text-white hover:bg-rose-600 transition">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                        <button onClick={() => toggleBookmark(p)} className="w-9 h-9 rounded-full liquid-pill flex items-center justify-center hover:brightness-110 transition">
                          <Bookmark className={`w-4 h-4 ${p.savedByMe ? 'fill-amber-400 text-amber-400' : ''}`} />
                        </button>
                        {p.user_id !== session.user.id && (
                          <button onClick={() => setReportTarget({ type: 'post', id: p.id, user: p.profiles })} title={t.reportPost} className="w-9 h-9 rounded-full liquid-pill flex items-center justify-center text-zinc-300 hover:text-rose-400 transition">
                            <Flag className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <div className="absolute right-3 bottom-4 flex flex-col items-center gap-2.5 px-2 py-2.5 rounded-full liquid-glass">
                        <button onClick={() => toggleLike(p)} className="flex flex-col items-center text-[11px] font-semibold">
                          <Heart className={`w-5 h-5 ${p.likedByMe ? 'fill-rose-500 text-rose-500' : ''}`} />
                          <span>{p.likeCount}</span>
                        </button>
                        <button onClick={() => openComments(p.id)} className="flex flex-col items-center text-[11px] font-semibold">
                          <MessageCircle className="w-5 h-5" />
                          <span>{p.commentCount}</span>
                        </button>
                        <button onClick={() => setSharePost(p)} className="flex flex-col items-center text-[11px] font-semibold">
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                      {!p.media_url?.startsWith('status://') && (
                        <div className="absolute bottom-4 left-4 right-16">
                          <p className="text-xs text-white/95 line-clamp-2">{p.caption}</p>
                        </div>
                      )}
                    </article>
                  ))
                )}
              </div>
            )}
          </section>
        )}

        {navTab === 'notifications' && (
          <section className="px-4 pt-5 space-y-4">
            <div className="flex items-center gap-3">
              <button onClick={() => setNavTab('home')} className="p-2 rounded-full bg-white/10"><ArrowLeft className="w-4 h-4" /></button>
              <h2 className="text-lg font-bold">{t.notifications}</h2>
            </div>
            {notifications.length === 0 ? (
              <div className="rounded-2xl bg-white/5 border border-white/10 p-6 text-center text-xs text-zinc-400">{t.noNotifs}</div>
            ) : (
              <div className="space-y-2.5">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => openCreatorProfile(n.actor)}
                    className="w-full text-left flex items-center gap-3 p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition"
                  >
                    <Avatar profile={n.actor} size="w-10 h-10" />
                    <div className="min-w-0 flex-1 text-xs">
                      <span className="font-bold text-amber-400">{n.actor?.display_name || 'Someone'} </span>
                      <span className="text-zinc-200">
                        {n.kind === 'like' && t.likedYourPost}
                        {n.kind === 'comment' && `${t.commented} "${n.body}"`}
                        {n.kind === 'follow' && t.followedYou}
                      </span>
                    </div>
                    {n.post?.media_url && !isVideoUrl(n.post.media_url) && (
                      <img src={n.post.media_url} alt="" className="w-10 h-10 rounded-xl object-cover shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        {navTab === 'friends' && (() => {
          const filteredCreators = creators.filter(
            (c) =>
              !friendSearch.trim() ||
              c.display_name?.toLowerCase().includes(friendSearch.toLowerCase()) ||
              c.username?.toLowerCase().includes(friendSearch.toLowerCase())
          );
          const orbitFriends = filteredCreators.slice(0, 8);
          return (
            <section className="px-4 pt-5 pb-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <span>{t.friendsTitle}</span>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-[10px] font-bold text-indigo-200">
                    {filteredCreators.length}
                  </span>
                </h2>
              </div>

              <input
                type="text"
                placeholder={t.searchCreators}
                value={friendSearch}
                onChange={(e) => setFriendSearch(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-white/[0.06] border border-white/12 text-sm focus:outline-none focus:border-indigo-400/70"
              />

              {/* Aura Planet Orbit Radar */}
              {!friendSearch.trim() && orbitFriends.length > 0 && (
                <div className="relative w-full h-[270px] rounded-[28px] overflow-hidden border border-indigo-400/25 bg-[radial-gradient(circle_at_50%_50%,rgba(79,70,229,0.22)_0%,rgba(15,15,26,0.94)_58%,#06060b_100%)] shadow-[0_18px_40px_rgba(0,0,0,0.55)]">
                  {/* Concentric glowing orbit rings */}
                  <div className="aura-orbit-ring pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[132px] h-[132px] rounded-full border border-indigo-400/35" />
                  <div className="aura-orbit-ring pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[224px] h-[224px] rounded-full border border-violet-400/25" style={{ animationDelay: '1.2s' }} />

                  {/* Center User (You) */}
                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center">
                    <div className="p-[2px] rounded-full shadow-[0_0_24px_rgba(99,102,241,0.65)]">
                      <Avatar profile={profile} size="w-12 h-12 ring-2 ring-indigo-400/70" />
                    </div>
                    <span className="mt-1 px-2 py-0.5 rounded-full bg-indigo-500/30 border border-indigo-300/30 text-[9px] font-bold text-indigo-100">
                      You
                    </span>
                  </div>

                  {/* Orbiting Friends */}
                  {orbitFriends.map((c, idx) => {
                    const isInner = idx < 3;
                    const groupCount = isInner ? Math.min(3, orbitFriends.length) : Math.max(1, orbitFriends.length - 3);
                    const groupIdx = isInner ? idx : idx - 3;
                    const baseAngle = isInner ? -Math.PI / 2 : -Math.PI / 3;
                    const angle = baseAngle + (groupIdx * 2 * Math.PI) / groupCount;
                    const rx = isInner ? 68 : 114;
                    const ry = isInner ? 62 : 96;
                    const xPct = 50 + (rx * Math.cos(angle) / 185) * 50;
                    const yPct = 50 + (ry * Math.sin(angle) / 135) * 50;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => { vibrateTap(10); openCreatorProfile(c); }}
                        style={{
                          left: `${Math.max(13, Math.min(87, xPct))}%`,
                          top: `${Math.max(18, Math.min(82, yPct))}%`,
                          animationDelay: `${idx * 0.45}s`,
                        }}
                        className="aura-orbit-node absolute z-10 flex flex-col items-center group"
                      >
                        <Avatar profile={c} size={isInner ? 'w-10 h-10 ring-2 ring-[#07070c]' : 'w-9 h-9 ring-2 ring-[#07070c]'} online={onlineIds.has(c.id)} />
                        <span className="mt-0.5 px-1.5 py-[1px] rounded-full bg-black/70 border border-white/15 text-[9px] font-semibold text-zinc-100 max-w-[66px] truncate group-hover:border-indigo-400">
                          {c.display_name || c.username}
                        </span>
                      </button>
                    );
                  })}

                  <span className="pointer-events-none absolute top-2.5 left-3.5 text-[10px] font-bold tracking-wider uppercase text-indigo-200/75">
                    Aura Orbit
                  </span>
                </div>
              )}

              {/* 2-Column Cover Card Grid */}
              <div className="grid grid-cols-2 gap-3">
                {filteredCreators.map((c) => {
                  const isFol = followingIds.has(c.id);
                  return (
                    <div
                      key={c.id}
                      className="rounded-[22px] overflow-hidden bg-white/[0.05] border border-white/12 flex flex-col shadow-[0_10px_28px_rgba(0,0,0,0.4)]"
                    >
                      <button
                        type="button"
                        onClick={() => openCreatorProfile(c)}
                        className="relative h-16 w-full bg-gradient-to-br from-indigo-600/45 via-violet-500/30 to-zinc-900 overflow-hidden shrink-0"
                      >
                        {c.cover_url && (
                          <img src={c.cover_url} alt="" className="w-full h-full object-cover opacity-85" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#111118]/90" />
                      </button>

                      <div className="px-3 pb-3 -mt-6 flex flex-col items-center text-center flex-1 relative z-10">
                        <button type="button" onClick={() => openCreatorProfile(c)} className="shrink-0">
                          <Avatar profile={c} size="w-12 h-12 ring-2 ring-[#111118]" online={onlineIds.has(c.id)} />
                        </button>
                        <button type="button" onClick={() => openCreatorProfile(c)} className="mt-1.5 w-full min-w-0">
                          <p className="text-xs font-bold text-white truncate flex items-center justify-center gap-1">
                            <span className="truncate">{c.display_name}</span>
                            <VerifiedBadge profile={c} className="w-3 h-3" />
                          </p>
                          <p className="text-[10px] text-zinc-400 truncate">@{c.username}</p>
                        </button>

                        <div className="mt-2.5 w-full flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => { setActiveChatUser(c); setNavTab('inbox'); }}
                            className="flex-1 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[10px] font-semibold text-zinc-100 transition"
                          >
                            {t.chat}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFollow(c.id)}
                            className={`flex-1 py-1.5 rounded-full text-[10px] font-semibold transition ${
                              isFol
                                ? 'bg-white/10 text-zinc-200 border border-white/10'
                                : 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-[0_0_12px_rgba(99,102,241,0.4)]'
                            }`}
                          >
                            {isFol ? t.followingBtn : t.follow}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })()}

        {navTab === 'inbox' && (
          <section className={activeChatUser ? '' : 'px-4 pt-5 space-y-4'}>
            {activeChatUser ? (() => {
              const threadMsgs = messages.filter(
                (m) =>
                  (m.sender_id === session.user.id && m.receiver_id === activeChatUser.id) ||
                  (m.sender_id === activeChatUser.id && m.receiver_id === session.user.id)
              );
              const latestWpMsg = [...threadMsgs].reverse().find((m) => m.body?.startsWith('<<wallpaper:') && m.body?.endsWith('>>'));
              const syncedWp = latestWpMsg ? latestWpMsg.body.slice(12, -2) : wallpapers[activeChatUser.id];
              return (
              <div
                style={!syncedWp?.startsWith('http') && syncedWp ? { backgroundImage: syncedWp } : undefined}
                className="fixed inset-0 pb-[82px] z-20 max-w-[430px] mx-auto flex flex-col bg-[#09090b] overflow-hidden"
              >
                {syncedWp?.startsWith('http') && (
                  <>
                    <img src={syncedWp} alt="" className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-50" />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#09090b]/80 via-[#09090b]/45 to-[#09090b]/90" />
                  </>
                )}
                <div className="relative z-10 flex items-center justify-between mx-3 mt-2.5 px-3.5 py-2.5 rounded-[24px] liquid-glass">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button onClick={() => setActiveChatUser(null)} className="p-2 rounded-full bg-white/10 shrink-0"><ArrowLeft className="w-4 h-4" /></button>
                    <button onClick={() => openCreatorProfile(activeChatUser)} className="flex items-center gap-2.5 text-left min-w-0">
                      <Avatar profile={activeChatUser} size="w-9 h-9" online={onlineIds.has(activeChatUser.id)} />
                      <div className="min-w-0">
                        <p className="text-sm font-bold truncate flex items-center gap-1"><span className="truncate">{activeChatUser.display_name}</span><VerifiedBadge profile={activeChatUser} className="w-3.5 h-3.5" /></p>
                        <p className={`text-[11px] truncate ${peerTyping ? 'text-amber-400 font-semibold animate-pulse' : onlineIds.has(activeChatUser.id) ? 'text-emerald-400 font-medium' : 'text-zinc-400'}`}>
                          {peerTyping ? t.typing : onlineIds.has(activeChatUser.id) ? t.activeNow : `@${activeChatUser.username}`}
                        </p>
                      </div>
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => setWallpaperModalOpen(true)}
                      title={t.chatWallpaper}
                      className="w-9 h-9 rounded-full bg-white/10 hover:bg-amber-500/20 text-amber-300 flex items-center justify-center transition"
                    >
                      <Palette className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => startCall(activeChatUser, false)}
                      title="Voice Call"
                      className="w-9 h-9 rounded-full bg-white/10 hover:bg-amber-500/20 text-amber-400 flex items-center justify-center transition"
                    >
                      <Phone className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => startCall(activeChatUser, true)}
                      title="Video Call"
                      className="w-9 h-9 rounded-full bg-white/10 hover:bg-amber-500/20 text-amber-400 flex items-center justify-center transition"
                    >
                      <Video className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="relative z-10 flex-1 overflow-y-auto px-3.5 py-4 space-y-2.5">
                  {messages
                    .filter((m) => (m.sender_id === session.user.id && m.receiver_id === activeChatUser.id) || (m.sender_id === activeChatUser.id && m.receiver_id === session.user.id))
                    .map((m) => {
                      const mine = m.sender_id === session.user.id;
                      if (m.body?.startsWith('<<wallpaper:') && m.body?.endsWith('>>')) {
                        const actorName = mine ? (profile?.display_name || 'You') : activeChatUser.display_name;
                        return (
                          <div key={m.id} className="flex justify-center py-1">
                            <span className="px-3 py-1 rounded-full bg-black/50 border border-white/10 text-[10px] text-zinc-300 backdrop-blur-md">
                              🎨 {actorName} {t.changedWp}
                            </span>
                          </div>
                        );
                      }
                      const callMatch = m.body?.match(/^<<call:(ended|missed)\|(video|voice)\|(\d+)>>$/);
                      if (callMatch) {
                        const [, kind, media, secsStr] = callMatch;
                        const secs = parseInt(secsStr, 10) || 0;
                        const dur = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
                        const isVid = media === 'video';
                        return (
                          <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                            <button
                              onClick={() => startCall(activeChatUser, isVid)}
                              className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 backdrop-blur-md text-left transition"
                            >
                              <div className={`w-9 h-9 rounded-full flex items-center justify-center ${kind === 'missed' ? 'bg-rose-500/25 text-rose-400' : 'bg-amber-500/25 text-amber-300'}`}>
                                {kind === 'missed' ? <PhoneOff className="w-4 h-4" /> : isVid ? <Video className="w-4 h-4" /> : <Phone className="w-4 h-4" />}
                              </div>
                              <div>
                                <p className="text-xs font-semibold text-white">
                                  {kind === 'missed' ? t.missedCallLabel : isVid ? t.videoCallLabel : t.voiceCallLabel}
                                </p>
                                <p className="text-[10px] text-zinc-300">
                                  {kind === 'ended' ? dur : t.callAgain}
                                </p>
                              </div>
                            </button>
                          </div>
                        );
                      }
                      if (m.body?.startsWith('call::ringing::')) return null;
                      const isImg = m.body?.startsWith('[img]');
                      const isVoice = m.body?.startsWith('[voice]');
                      const replyMatch = m.body?.match(/^<<reply:([^>]+)>>(.*)$/s);
                      const replySnippet = replyMatch ? replyMatch[1] : null;
                      const cleanBody = replyMatch ? replyMatch[2] : m.body;
                      const reaction = msgReactions[m.id];
                      return (
                        <div
                          key={m.id}
                          className="space-y-1"
                          onTouchStart={(e) => {
                            const t0 = e.touches?.[0];
                            if (t0) swipeStartRef.current = { x: t0.clientX, y: t0.clientY, id: m.id };
                          }}
                          onTouchEnd={(e) => {
                            const t1 = e.changedTouches?.[0];
                            const s = swipeStartRef.current;
                            if (!t1 || s.id !== m.id) return;
                            const dx = t1.clientX - s.x;
                            const dy = Math.abs(t1.clientY - s.y);
                            if (dy < 36 && ((mine && dx < -52) || (!mine && dx > 52))) {
                              vibrateTap(16);
                              setReplyTo(m);
                            }
                            swipeStartRef.current = { x: 0, y: 0, id: null };
                          }}
                        >
                          <div className={`flex items-center gap-1 ${mine ? 'justify-end' : 'justify-start'}`}>
                            {mine && (
                              <button
                                onClick={() => deleteMessage(m)}
                                title="Delete message"
                                className="p-1 rounded-full text-zinc-500 hover:text-rose-400 transition shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              onClick={() => setReplyTo(m)}
                              title="Reply"
                              className={`p-1 rounded-full text-zinc-500 hover:text-amber-400 transition shrink-0 ${mine ? '' : 'order-last'}`}
                            >
                              <Reply className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setReactMenuId((id) => (id === m.id ? null : m.id))}
                              title="React"
                              className={`p-1 rounded-full text-zinc-500 hover:text-amber-400 transition shrink-0 ${mine ? '' : 'order-last'}`}
                            >
                              <SmilePlus className="w-3.5 h-3.5" />
                            </button>

                            <div className="relative max-w-[72%]">
                              {replySnippet && (
                                <div className={`mb-1 px-3 py-1 rounded-xl bg-white/5 border-l-2 border-amber-400 text-[10px] text-zinc-400 truncate ${mine ? 'text-right' : ''}`}>
                                  {replySnippet}
                                </div>
                              )}
                              {(() => {
                                const storyMatch = cleanBody?.match(/^<<story:([^>]+)>>(.*)$/s);
                                const postMatch = cleanBody?.match(/^<<post:([^|]+)\|([^|]+)\|([^>]*)>>$/s);
                                if (storyMatch) {
                                  const sUrl = storyMatch[1];
                                  const sTextBg = getTextStoryBg(sUrl);
                                  const sIsVid = isVideoUrl(sUrl);
                                  return (
                                    <div className="space-y-1">
                                      <div className="rounded-2xl overflow-hidden border border-amber-400/30 w-32 h-40 relative flex items-center justify-center">
                                        {sTextBg ? (
                                          <div style={{ background: sTextBg }} className="w-full h-full flex items-center justify-center p-2.5 text-center">
                                            <span className="text-[10px] font-bold text-white line-clamp-4">Story</span>
                                          </div>
                                        ) : sIsVid ? (
                                          <>
                                            <video src={`${sUrl}#t=0.1`} poster={DARK_VIDEO_POSTER} preload="metadata" muted playsInline className="w-full h-full object-cover bg-zinc-950" />
                                            <span className="absolute inset-0 flex items-center justify-center bg-black/30"><Play className="w-6 h-6 text-white fill-white" /></span>
                                          </>
                                        ) : (
                                          <img src={sUrl} alt="" className="w-full h-full object-cover" />
                                        )}
                                        <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-black/65 text-[9px] text-amber-300">Story</span>
                                      </div>
                                      <div className={`px-3.5 py-2 rounded-2xl text-xs ${mine ? 'liquid-amber text-white' : 'liquid-pill text-zinc-100'}`}>
                                        {storyMatch[2]}
                                      </div>
                                    </div>
                                  );
                                }
                                const stickerMatch = cleanBody?.match(/^<<sticker:([a-z]+)>>$/);
                                if (stickerMatch) {
                                  return <StickerCard stickerId={stickerMatch[1]} lang={lang} />;
                                }
                                if (postMatch) {
                                  return (
                                    <div className="rounded-2xl overflow-hidden bg-white/[0.06] border border-white/15 w-48">
                                      {postMatch[2].startsWith('status://') ? (
                                        <div className="p-4 bg-gradient-to-br from-amber-950 to-zinc-900 text-xs font-semibold text-amber-100">{postMatch[3]}</div>
                                      ) : isVideoUrl(postMatch[2]) ? (
                                        <video src={`${postMatch[2]}#t=0.1`} poster={DARK_VIDEO_POSTER} preload="metadata" controls playsInline className="w-full h-36 object-cover bg-zinc-950" />
                                      ) : (
                                        <img src={postMatch[2]} alt="" className="w-full h-36 object-cover" />
                                      )}
                                      {!postMatch[2].startsWith('status://') && (
                                        <p className="px-3 py-2 text-[11px] text-zinc-200 truncate">{postMatch[3]}</p>
                                      )}
                                    </div>
                                  );
                                }
                                if (isImg) {
                                  return (
                                    <a href={cleanBody.slice(5)} target="_blank" rel="noreferrer" className="block rounded-2xl overflow-hidden border border-white/15">
                                      <img src={cleanBody.slice(5)} alt="" className="max-h-60 object-cover" />
                                    </a>
                                  );
                                }
                                if (isVoice) {
                                  return <VoiceBubble url={cleanBody.slice(7)} mine={mine} />;
                                }
                                return (
                                  <div className={cleanBody === '👍' || cleanBody === '❤️' ? 'text-5xl leading-none bg-transparent px-1 py-1 select-none drop-shadow-md' : `px-3.5 py-2 rounded-2xl text-xs ${mine ? 'liquid-amber text-white' : 'liquid-pill text-zinc-100'}`}>
                                    {cleanBody}
                                  </div>
                                );
                              })()}
                              {reaction && (
                                <span className={`absolute -bottom-2.5 ${mine ? 'left-1' : 'right-1'} px-1.5 py-0.5 rounded-full bg-zinc-900 border border-white/15 text-[11px] shadow`}>
                                  {reaction}
                                </span>
                              )}
                            </div>
                            {mine && (
                              <span title={m.read ? t.seen : 'Sent'} className="self-end pb-0.5 shrink-0">
                                <CheckCheck className={`w-3.5 h-3.5 ${m.read ? 'text-amber-400' : 'text-zinc-500'}`} />
                              </span>
                            )}
                          </div>

                          {reactMenuId === m.id && (
                            <div className={`flex gap-1.5 ${mine ? 'justify-end' : 'justify-start'}`}>
                              <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-900 border border-white/15 shadow-xl">
                                {['❤️', '😂', '😮', '😢', '👍'].map((em) => (
                                  <button key={em} onClick={() => reactToMessage(m.id, em)} className="text-sm hover:scale-125 transition">
                                    {em}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  {peerTyping && (
                    <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white/10 w-fit text-xs text-amber-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce" />
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce [animation-delay:0.15s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce [animation-delay:0.3s]" />
                    </div>
                  )}
                </div>

                {replyTo && (
                  <div className="flex items-center justify-between px-3 py-1.5 mb-1 rounded-2xl bg-white/5 border-l-2 border-amber-400 text-[11px] text-zinc-300">
                    <span className="truncate">
                      <strong className="text-amber-400">{t.replyingTo}</strong>{' '}
                      {replyTo.body?.startsWith('[img]') ? '📷 Photo' : replyTo.body?.startsWith('[voice]') ? '🎙️ Voice' : replyTo.body.replace(/^<<reply:[^>]+>>/, '')}
                    </span>
                    <button onClick={() => setReplyTo(null)} className="ml-2 text-zinc-400 hover:text-white"><X className="w-3.5 h-3.5" /></button>
                  </div>
                )}

                {/* Messenger-style Bottom Bar */}
                {recording ? (
                  <div className="relative z-10 flex items-center justify-between gap-2 px-3 py-2.5 border-t border-white/10 bg-[#09090b]/70 backdrop-blur-md">
                    <button onClick={() => stopVoiceRecord(true)} className="p-2.5 rounded-full bg-white/10 text-zinc-300"><X className="w-4 h-4" /></button>
                    <div className="flex-1 flex items-center justify-center gap-2 py-2 rounded-full bg-rose-500/20 border border-rose-500/40 text-xs font-semibold text-rose-300">
                      <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                      <span>{t.recording} {recSeconds}s</span>
                    </div>
                    <button onClick={() => stopVoiceRecord(false)} className="px-4 py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold flex items-center gap-1.5">
                      <Send className="w-3.5 h-3.5" />
                      <span>{t.send}</span>
                    </button>
                  </div>
                ) : (
                  <>
                    {stickerTrayOpen && (
                      <div className="relative z-10 px-4 py-3 border-t border-amber-200/15 bg-[#111114]/95 backdrop-blur-2xl grid grid-cols-3 gap-2.5">
                        {AURA_STICKERS.map((st) => (
                          <button key={st.id} type="button" onClick={() => sendSticker(st.id)} className="active:scale-95 transition">
                            <StickerCard stickerId={st.id} lang={lang} compact />
                          </button>
                        ))}
                      </div>
                    )}
                    <div style={LIQUID_GLASS_STYLE} className="relative z-10 flex items-center gap-1 mx-2 mb-2 px-2 py-1.5 rounded-[26px] border border-white/30">
                    <input ref={chatPhotoRef} type="file" accept="image/*" onChange={sendChatPhoto} className="hidden" />
                    <button
                      type="button"
                      disabled={sendingPhoto}
                      onClick={() => chatPhotoRef.current?.click()}
                      className="p-1.5 rounded-full text-amber-400 hover:bg-white/10 shrink-0"
                      title="Send Photo"
                    >
                      <ImageIcon className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => startVoiceRecord('dm')}
                      className="p-1.5 rounded-full text-amber-400 hover:bg-white/10 shrink-0"
                      title="Voice Message"
                    >
                      <Mic className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setStickerTrayOpen((v) => !v)}
                      className={`p-1.5 rounded-full hover:bg-white/10 shrink-0 transition ${stickerTrayOpen ? 'bg-amber-500/20 text-amber-300' : 'text-amber-400'}`}
                      title="Stickers"
                    >
                      <Sticker className="w-5 h-5" />
                    </button>
                    <input
                      value={chatInput}
                      onChange={(e) => { setChatInput(e.target.value); emitTyping(); }}
                      onKeyDown={(e) => e.key === 'Enter' && sendDirectMessage()}
                      placeholder={sendingPhoto ? t.uploading : t.msgPlaceholder}
                      className="flex-1 min-w-0 px-3 py-2 rounded-full bg-white/[0.06] border border-white/10 text-xs focus:outline-none focus:border-amber-400"
                    />
                    {chatInput.trim() ? (
                      <button onClick={sendDirectMessage} className="p-2 rounded-full bg-amber-500 text-white shrink-0">
                        <Send className="w-4 h-4" />
                      </button>
                    ) : (
                      <button onClick={sendThumbsUp} className="p-1.5 rounded-full text-amber-400 hover:bg-white/10 shrink-0" title="Like">
                        <ThumbsUp className="w-5 h-5" />
                      </button>
                    )}
                    </div>
                  </>
                )}
              </div>
              );
            })() : activeGroup ? (
              <div className="flex flex-col h-[calc(100vh-120px)]">
                <div className="flex items-center gap-3 pb-3 border-b border-white/10">
                  <button onClick={() => setActiveGroup(null)} className="p-2 rounded-full bg-white/10"><ArrowLeft className="w-4 h-4" /></button>
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-500 to-orange-400 flex items-center justify-center font-bold text-sm text-white">
                    {activeGroup.name[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-bold">{activeGroup.name}</p>
                    <p className="text-[11px] text-zinc-400">{t.groupsLabel}</p>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto py-4 space-y-2.5">
                  {groupMessages
                    .filter((m) => m.group_id === activeGroup.id)
                    .map((m) => {
                      const mine = m.sender_id === session.user.id;
                      return (
                        <div key={m.id} className={`flex items-end gap-2 ${mine ? 'justify-end' : 'justify-start'}`}>
                          {!mine && <Avatar profile={m.profiles} size="w-7 h-7" />}
                          {mine && (
                            <button onClick={() => deleteGroupMessage(m)} className="p-1 text-zinc-500 hover:text-rose-400">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <div className="max-w-[75%]">
                            {!mine && <p className="text-[10px] text-amber-400 mb-0.5 px-1">{m.profiles?.display_name}</p>}
                            {m.body?.match(/^<<sticker:([a-z]+)>>$/) ? (
                              <StickerCard stickerId={m.body.match(/^<<sticker:([a-z]+)>>$/)[1]} lang={lang} />
                            ) : m.body?.startsWith('[img]') ? (
                              <a href={m.body.slice(5)} target="_blank" rel="noreferrer" className="block rounded-2xl overflow-hidden border border-white/15">
                                <img src={m.body.slice(5)} alt="" className="max-h-60 object-cover" />
                              </a>
                            ) : m.body?.startsWith('[voice]') ? (
                              <VoiceBubble url={m.body.slice(7)} mine={mine} />
                            ) : (
                              <div className={`px-3.5 py-2 rounded-2xl text-xs ${mine ? 'liquid-amber text-white' : 'liquid-pill text-zinc-100'}`}>
                                {m.body}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
                {recording ? (
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                    <button onClick={() => stopVoiceRecord(true)} className="p-2.5 rounded-full bg-white/10 text-zinc-300"><X className="w-4 h-4" /></button>
                    <div className="flex-1 flex items-center justify-center gap-2 py-2 rounded-full bg-rose-500/20 border border-rose-500/40 text-xs font-semibold text-rose-300">
                      <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                      <span>{t.recording} {recSeconds}s</span>
                    </div>
                    <button onClick={() => stopVoiceRecord(false)} className="px-4 py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold flex items-center gap-1.5">
                      <Send className="w-3.5 h-3.5" />
                      <span>{t.send}</span>
                    </button>
                  </div>
                ) : (
                  <>
                    {stickerTrayOpen && (
                      <div className="px-4 py-3 border-t border-amber-200/15 bg-[#111114]/95 backdrop-blur-2xl grid grid-cols-3 gap-2.5">
                        {AURA_STICKERS.map((st) => (
                          <button key={st.id} type="button" onClick={() => sendSticker(st.id)} className="active:scale-95 transition">
                            <StickerCard stickerId={st.id} lang={lang} compact />
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 pt-2 border-t border-white/10">
                      <input ref={groupPhotoRef} type="file" accept="image/*" onChange={sendGroupPhoto} className="hidden" />
                      <button type="button" disabled={sendingPhoto} onClick={() => groupPhotoRef.current?.click()} className="p-2 rounded-full text-amber-400 hover:bg-white/10 shrink-0">
                        <ImageIcon className="w-5 h-5" />
                      </button>
                      <button type="button" onClick={() => startVoiceRecord('group')} className="p-2 rounded-full text-amber-400 hover:bg-white/10 shrink-0">
                        <Mic className="w-5 h-5" />
                      </button>
                      <button type="button" onClick={() => setStickerTrayOpen((v) => !v)} className={`p-2 rounded-full hover:bg-white/10 shrink-0 ${stickerTrayOpen ? 'bg-amber-500/20 text-amber-300' : 'text-amber-400'}`}>
                        <Sticker className="w-5 h-5" />
                      </button>
                      <input
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && sendGroupMessage()}
                        placeholder={sendingPhoto ? t.uploading : t.msgPlaceholder}
                        className="flex-1 min-w-0 px-3 py-2 rounded-full bg-white/[0.06] border border-white/10 text-xs focus:outline-none focus:border-amber-400"
                      />
                      <button onClick={() => sendGroupMessage()} className="p-2.5 rounded-full bg-amber-500 text-white shrink-0">
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold">{t.dmTitle}</h2>
                  <button
                    onClick={() => setGroupModalOpen(true)}
                    className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-semibold flex items-center gap-1.5 text-amber-300"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.newGroup}</span>
                  </button>
                </div>
                {/* 24h Mood Notes Row */}
                <div className="flex items-start gap-5 overflow-x-auto no-scrollbar pt-4 pb-3 pl-4 pr-3">
                  <button
                    onClick={() => {
                      if (myNote) {
                        setNoteEmoji(myNote.media_url.slice(7) || '🎵');
                        setNoteText(myNote.caption || '');
                      }
                      setNoteModalOpen(true);
                    }}
                    className="flex flex-col items-center gap-2.5 shrink-0 relative pt-8"
                  >
                    <span className="absolute top-0 z-20 px-2.5 py-0.5 rounded-2xl bg-zinc-800/95 border border-amber-400/30 text-[10px] text-amber-200 max-w-[84px] truncate shadow-md">
                      {myNote ? `${myNote.media_url.slice(7)} ${myNote.caption}` : t.yourNote}
                    </span>
                    <div className="relative">
                      <Avatar profile={profile} size="w-12 h-12 ring-2 ring-[#09090b]" />
                      <span className="absolute -bottom-0.5 -right-0.5 z-20 w-4 h-4 rounded-full bg-amber-400 text-zinc-950 ring-2 ring-[#09090b] flex items-center justify-center text-[10px] font-bold">+</span>
                    </div>
                    <span className="text-[11px] text-zinc-400 max-w-[64px] truncate">{t.yourNote}</span>
                  </button>
                  {noteStories
                    .filter((n) => n.user_id !== session.user.id)
                    .map((n) => (
                      <button
                        key={n.id}
                        onClick={() => {
                          const cr = creators.find((c) => c.id === n.user_id) || n.profiles;
                          if (cr) setActiveChatUser(cr);
                        }}
                        className="flex flex-col items-center gap-2.5 shrink-0 relative pt-8"
                      >
                        <span className="absolute top-0 z-20 px-2.5 py-0.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/15 text-[10px] text-white max-w-[86px] truncate shadow-md">
                          {n.media_url.slice(7)} {n.caption}
                        </span>
                        <Avatar profile={n.profiles} size="w-12 h-12 ring-2 ring-white/20" online={onlineIds.has(n.user_id)} />
                        <span className="text-[11px] text-zinc-300 max-w-[60px] truncate">{n.profiles?.display_name}</span>
                      </button>
                    ))}
                </div>
                {groups.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">{t.groupsLabel}</p>
                    {groups.map((g) => (
                      <button key={g.id} onClick={() => setActiveGroup(g)} className="w-full text-left flex items-center gap-3 p-3 rounded-2xl bg-amber-500/10 hover:bg-amber-500/15 border border-amber-400/20 transition">
                        <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-amber-500 to-orange-400 flex items-center justify-center font-bold text-white shrink-0">
                          {g.name[0].toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold truncate">{g.name}</p>
                          <p className="text-xs text-amber-300/80 truncate">{t.tapChat}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
                {creators.length === 0 ? (
                  <div className="rounded-2xl bg-white/5 border border-white/10 p-6 text-center text-xs text-zinc-400">{t.noUsers}</div>
                ) : (
                  <div className="space-y-2.5">
                    {creators.map((c) => {
                      const thread = messages.filter((m) => (m.sender_id === session.user.id && m.receiver_id === c.id) || (m.sender_id === c.id && m.receiver_id === session.user.id));
                      const lastMsg = thread[thread.length - 1];
                      const preview = lastMsg ? (lastMsg.body?.startsWith('[img]') ? '📷 Photo' : lastMsg.body?.startsWith('[voice]') ? '🎙️ ' + t.voiceMsg : lastMsg.body?.startsWith('<<wallpaper:') ? '🎨 Wallpaper' : lastMsg.body?.startsWith('<<call:') ? '📞 Call' : lastMsg.body?.startsWith('<<sticker:') ? '✨ Sticker' : lastMsg.body) : t.tapChat;
                      return (
                        <button key={c.id} onClick={() => setActiveChatUser(c)} className="w-full text-left flex items-center gap-3 p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition">
                          <Avatar profile={c} size="w-11 h-11" online={onlineIds.has(c.id)} />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold truncate flex items-center gap-1"><span className="truncate">{c.display_name}</span><VerifiedBadge profile={c} className="w-3.5 h-3.5" /></p>
                            <p className="text-xs text-zinc-400 truncate">{preview}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {navTab === 'profile' && (
          <section>
            <div className="h-40 relative overflow-hidden bg-gradient-to-r from-amber-600/40 via-orange-500/30 to-zinc-900">
              {profile?.cover_url && <img src={profile.cover_url} alt="Cover" className="w-full h-full object-cover" />}
              <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-[#09090b]" />
              <button onClick={() => setSettingsOpen(true)} title={t.settings} className="absolute top-4 right-4 w-9 h-9 rounded-full liquid-pill flex items-center justify-center hover:brightness-110 transition">
                <Settings className="w-4 h-4" />
              </button>
            </div>
            <div className="px-5 -mt-12 text-center relative z-10">
              <div className="inline-block relative">
                <Avatar profile={profile} size="w-24 h-24 ring-4 ring-[#09090b]" textSize="text-2xl" />
              </div>
              <div className="mt-2.5 flex items-center justify-center gap-2">
                <h2 className="text-lg font-bold flex items-center gap-1.5"><span>{profile?.display_name || 'Creator'}</span><VerifiedBadge profile={profile} className="w-4 h-4" /></h2>
                <button
                  onClick={() => {
                    setEditName(profile?.display_name || '');
                    setEditBio(profile?.bio || '');
                    const curF = profile?.avatar_frame || getSavedFrame(session?.user?.id);
                    setEditFrame(curF || (profile?.username?.toLowerCase() === 'sawkyawzin154_e485' ? 'gear-clouds' : 'none'));
                    const curM = getProfileMusic(profile) || {};
                    setEditMusicTitle(curM.title || '');
                    setEditMusicArtist(curM.artist || '');
                    setEditMusicUrl(curM.url || '');
                    setEditMusicCover(curM.cover || '');
                    setSongQuery('');
                    setSongResults([]);
                    setEditOpen(true);
                  }}
                  className="px-2.5 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-[11px]"
                >
                  {t.edit}
                </button>
              </div>
              <p className="text-xs text-zinc-400 mt-1">{profile?.bio || t.noBio}</p>
              <ProfileMusicCard music={getProfileMusic(profile)} />

              <div className="mt-5 grid grid-cols-3 divide-x divide-white/15 rounded-3xl liquid-glass py-3.5 text-center">
                <div>
                  <p className="text-sm font-bold text-white">{followerCount}</p>
                  <p className="text-[11px] text-zinc-400">{t.followers}</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{followingIds.size}</p>
                  <p className="text-[11px] text-zinc-400">{t.following}</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-amber-400">{posts.filter((p) => p.user_id === session.user.id).reduce((s, p) => s + p.likeCount, 0)}</p>
                  <p className="text-[11px] text-zinc-400">{t.likesLabel}</p>
                </div>
              </div>

              <div className="mt-5 flex justify-around border-b border-white/10 pb-2">
                {[
                  { id: 'grid', Icon: ImageIcon },
                  { id: 'reels', Icon: Video },
                  { id: 'private', Icon: Lock },
                  { id: 'liked', Icon: Heart },
                  { id: 'saved', Icon: Bookmark },
                ].map(({ id, Icon }) => (
                  <button key={id} onClick={() => setProfileTab(id)} className={`pb-2 px-3 ${profileTab === id ? 'text-white border-b-2 border-white' : 'text-zinc-500'}`}>
                    <Icon className="w-5 h-5" />
                  </button>
                ))}
              </div>
            </div>

            {profileTab === 'saved' && !posts.some((p) => p.savedByMe) && (
              <div className="mx-4 mt-4 rounded-2xl bg-white/5 border border-white/10 p-6 text-center text-xs text-zinc-400">
                {t.noSaved}
              </div>
            )}
            {profileTab === 'private' && !posts.some((p) => p.user_id === session.user.id && p.caption?.startsWith('<<private>>')) && (
              <div className="mx-4 mt-4 rounded-2xl bg-white/5 border border-white/10 p-6 text-center text-xs text-zinc-400">
                {t.noPrivate}
              </div>
            )}
            <div className="px-3.5 pt-4 columns-2 gap-3 space-y-3">
              {posts
                .filter((p) => {
                  const isPriv = p.caption?.startsWith('<<private>>');
                  if (profileTab === 'reels') return p.user_id === session.user.id && p.type === 'reel' && !isPriv;
                  if (profileTab === 'liked') return p.likedByMe && !isPriv;
                  if (profileTab === 'saved') return p.savedByMe && !isPriv;
                  if (profileTab === 'private') return p.user_id === session.user.id && isPriv;
                  return p.user_id === session.user.id && !isPriv;
                })
                .map((p) => (
                  <div key={p.id} onClick={() => setViewingPost(p)} className="relative break-inside-avoid rounded-2xl overflow-hidden bg-zinc-900 border border-white/10 cursor-pointer">
                    {p.media_url?.startsWith('status://') ? (
                      <div className="w-full h-44 bg-gradient-to-br from-amber-950/90 via-zinc-900 to-orange-950/80 p-4 flex items-center justify-center text-center">
                        <p className="text-xs font-semibold text-amber-100 line-clamp-5">{p.caption?.replace(/^<<private>>/, "")}</p>
                      </div>
                    ) : isVideoUrl(p.media_url) ? (
                      <>
                        <video src={`${p.media_url}#t=0.1`} poster={DARK_VIDEO_POSTER} preload="metadata" muted playsInline className="w-full h-44 object-cover bg-zinc-950" />
                        <span className="absolute bottom-2 left-2 w-6 h-6 rounded-full bg-black/65 backdrop-blur-md border border-white/20 flex items-center justify-center pointer-events-none"><Play className="w-3 h-3 text-white fill-white ml-0.5" /></span>
                      </>
                    ) : (
                      <img src={p.media_url} alt="" className="w-full h-44 object-cover" />
                    )}
                    {p.type === 'reel' && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20 pointer-events-none">
                        <Play className="w-6 h-6 fill-white text-white" />
                      </div>
                    )}
                    {p.user_id === session.user.id && (
                      <button
                        onClick={(e) => { e.stopPropagation(); deletePost(p); }}
                        title="Delete Post"
                        className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-black/60 hover:bg-rose-600 text-white flex items-center justify-center transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* Bottom Navigation */}
        <nav className="fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[406px] z-40">
          <div style={LIQUID_GLASS_STYLE} className="rounded-[34px] border border-white/30 px-3 h-[66px] flex items-center justify-between">
            {[
              { id: 'home', label: t.home, Icon: Home },
              { id: 'friends', label: t.friends, Icon: Users },
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                onClick={() => setNavTab(id)}
                className={`flex flex-col items-center justify-center gap-0.5 w-14 h-12 rounded-2xl text-[10px] transition ${
                  navTab === id
                    ? 'bg-white/15 border border-white/25 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="truncate max-w-[52px]">{label}</span>
              </button>
            ))}

            <div className="relative -top-5">
              <button
                onClick={() => setCreateOpen(true)}
                className={`w-14 h-14 rounded-full bg-gradient-to-tr ${theme.btn} text-white flex items-center justify-center ${theme.shadow} border border-white/45 shadow-[inset_0_2px_5px_rgba(255,255,255,0.65)] hover:scale-105 active:scale-95 transition`}
              >
                <Plus className="w-7 h-7" />
              </button>
            </div>

            {[
              { id: 'inbox', label: t.inbox, Icon: MessageSquare },
              { id: 'profile', label: t.profile, Icon: User },
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                onClick={() => setNavTab(id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 w-14 h-12 rounded-2xl text-[10px] transition ${
                  navTab === id
                    ? 'bg-white/15 border border-white/25 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="truncate max-w-[52px]">{label}</span>
                {id === 'inbox' && unreadMsgs > 0 && <span className="absolute top-1.5 right-3 w-2 h-2 rounded-full bg-rose-500" />}
              </button>
            ))}
          </div>
        </nav>
      </div>

      {/* View Another Creator's Profile Modal */}
      {viewingUser && (
        <div className="fixed inset-0 z-50 bg-black/85 flex justify-center overflow-y-auto">
          <div className="w-full max-w-[430px] min-h-screen bg-[#09090b] pb-10">
            <div className="h-40 relative overflow-hidden bg-gradient-to-r from-amber-600/40 via-orange-500/30 to-zinc-900">
              {viewingUser.cover_url && <img src={viewingUser.cover_url} alt="" className="w-full h-full object-cover" />}
              <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-[#09090b]" />
              <button onClick={() => setViewingUser(null)} className="absolute top-4 left-4 w-9 h-9 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center">
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
            <div className="px-5 -mt-12 text-center relative z-10">
              <div className="inline-block">
                <Avatar profile={viewingUser} size="w-24 h-24 ring-4 ring-[#09090b]" textSize="text-2xl" />
              </div>
              <h2 className="mt-2.5 text-lg font-bold flex items-center justify-center gap-1.5"><span>{viewingUser.display_name}</span><VerifiedBadge profile={viewingUser} className="w-4 h-4" /></h2>
              <p className="text-xs text-zinc-400">@{viewingUser.username}</p>
              <p className="text-xs text-zinc-300 mt-1.5">{viewingUser.bio || t.noBio}</p>
              <ProfileMusicCard music={getProfileMusic(viewingUser)} />
              <div className="mt-4 grid grid-cols-3 divide-x divide-white/10 rounded-2xl bg-white/[0.04] border border-white/10 py-3 text-center backdrop-blur-md">
                <div>
                  <p className="text-sm font-bold text-white">{viewingStats.followers}</p>
                  <p className="text-[11px] text-zinc-400">{t.followers}</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{viewingStats.following}</p>
                  <p className="text-[11px] text-zinc-400">{t.following}</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-amber-400">{posts.filter((p) => p.user_id === viewingUser.id).reduce((s, p) => s + p.likeCount, 0)}</p>
                  <p className="text-[11px] text-zinc-400">{t.likesLabel}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-center gap-3">
                <button
                  onClick={() => toggleFollow(viewingUser.id)}
                  className={`px-5 py-2 rounded-full text-xs font-semibold ${
                    followingIds.has(viewingUser.id)
                      ? 'bg-white/10 text-zinc-200'
                      : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white'
                  }`}
                >
                  {followingIds.has(viewingUser.id) ? t.followingBtn : t.follow}
                </button>
                <button
                  onClick={() => {
                    setActiveChatUser(viewingUser);
                    setViewingUser(null);
                    setNavTab('inbox');
                  }}
                  className="px-5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold"
                >
                  {t.chat}
                </button>
                <button
                  onClick={() => blockUser(viewingUser.id)}
                  title={t.blockUser}
                  className="p-2 rounded-full bg-rose-500/15 hover:bg-rose-500/25 text-rose-400"
                >
                  <Ban className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setReportTarget({ type: 'user', id: viewingUser.id, user: viewingUser })}
                  title={t.reportPost}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-zinc-300"
                >
                  <Flag className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="px-3.5 pt-6 columns-2 gap-3 space-y-3">
              {posts
                .filter((p) => p.user_id === viewingUser.id)
                .map((p) => (
                  <div key={p.id} className="relative break-inside-avoid rounded-2xl overflow-hidden bg-zinc-900 border border-white/10">
                    {p.media_url?.startsWith('status://') ? (
                      <div className="w-full h-44 bg-gradient-to-br from-amber-950/90 via-zinc-900 to-orange-950/80 p-4 flex items-center justify-center text-center">
                        <p className="text-xs font-semibold text-amber-100 line-clamp-5">{p.caption}</p>
                      </div>
                    ) : isVideoUrl(p.media_url) ? (
                      <video src={`${p.media_url}#t=0.1`} poster={DARK_VIDEO_POSTER} preload="metadata" controls playsInline className="w-full h-44 object-cover bg-zinc-950" />
                    ) : (
                      <img src={p.media_url} alt="" className="w-full h-44 object-cover" />
                    )}
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Create Post Modal - Luxury iOS Glass */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-4">
          <div style={LIQUID_GLASS_STYLE} className="w-full max-w-[400px] rounded-[32px] border border-white/30 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <button onClick={() => { setCreateOpen(false); setNewFile(null); }} className="text-xs text-zinc-400 hover:text-white">{t.cancel}</button>
              <h3 className="text-sm font-bold flex items-center gap-1.5"><Sparkles className="w-4 h-4 text-amber-400" /> {t.createTitle}</h3>
              <button
                onClick={handlePublish}
                disabled={uploading}
                className="px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 text-zinc-950 font-bold text-xs shadow-[0_0_20px_rgba(245,158,11,0.35)] disabled:opacity-50"
              >
                {uploading ? t.uploading : t.publish}
              </button>
            </div>

            <div className="grid grid-cols-3 p-1 rounded-2xl bg-white/[0.04] border border-white/10">
              {[
                { id: 'photo', label: t.photo, Icon: ImageIcon },
                { id: 'reel', label: t.reel, Icon: Video },
                { id: 'status', label: t.statusPost, Icon: Type },
              ].map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setNewType(id)}
                  className={`py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                    newType === id ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <input ref={postFileRef} type="file" accept="image/*,video/*" onChange={(e) => setNewFile(e.target.files?.[0] || null)} className="hidden" />
            {newType !== 'status' && (
            <div
              onClick={() => postFileRef.current?.click()}
              className="relative h-52 rounded-2xl bg-gradient-to-b from-white/[0.05] to-white/[0.02] border border-white/10 overflow-hidden flex items-center justify-center cursor-pointer group"
            >
              {newFile ? (
                <>
                  {newFile.type?.startsWith('video/') ? (
                    <video src={URL.createObjectURL(newFile)} poster={DARK_VIDEO_POSTER} preload="metadata" playsInline className="w-full h-full object-cover bg-zinc-950" controls />
                  ) : (
                    <img src={URL.createObjectURL(newFile)} alt="" className="w-full h-full object-cover" />
                  )}
                  <span className="absolute bottom-2.5 right-2.5 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-[11px] font-medium text-white">
                    {t.change}
                  </span>
                </>
              ) : (
                <div className="px-4 py-2.5 rounded-full bg-white/10 backdrop-blur-md border border-amber-200/20 text-xs font-semibold text-zinc-100 flex items-center gap-2 group-hover:bg-white/15 transition shadow-lg">
                  <Plus className="w-4 h-4 text-amber-400" />
                  <ImageIcon className="w-4 h-4 text-amber-300" />
                  <span>{t.pickMedia}</span>
                </div>
              )}
            </div>
            )}

            <textarea
              rows="2"
              placeholder={t.captionPlaceholder}
              value={newCaption}
              onChange={(e) => setNewCaption(e.target.value)}
              className="w-full rounded-2xl bg-white/[0.04] border border-white/10 px-4 py-3 text-sm placeholder:text-zinc-500 focus:outline-none focus:border-amber-400/60"
            />
            <button
              type="button"
              onClick={() => setIsPrivatePost((v) => !v)}
              className={`w-full py-2.5 px-4 rounded-2xl border text-xs font-semibold flex items-center justify-between transition ${
                isPrivatePost ? 'bg-amber-500/15 border-amber-400/40 text-amber-300' : 'bg-white/[0.03] border-white/10 text-zinc-400'
              }`}
            >
              <span className="flex items-center gap-2"><Lock className="w-3.5 h-3.5" /> {t.privateOnly}</span>
              <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${isPrivatePost ? 'bg-amber-400 border-amber-400 text-zinc-950' : 'border-zinc-500'}`}>
                {isPrivatePost && <Check className="w-3 h-3" />}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Add Story Modal - Luxury iOS Glass (Photo, Video, Multi & Text) */}
      {storyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-4">
          <div style={LIQUID_GLASS_STYLE} className="w-full max-w-[400px] rounded-[32px] border border-white/30 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <button onClick={() => { setStoryModalOpen(false); setStoryFiles([]); setStoryCaption(''); setStoryMode('media'); }} className="text-xs text-zinc-400 hover:text-white">{t.cancel}</button>
              <h3 className="text-sm font-bold flex items-center gap-1.5"><Sparkles className="w-4 h-4 text-amber-400" /> {t.addStoryTitle}</h3>
              <button
                onClick={handlePublishStory}
                disabled={uploading}
                className="px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 text-zinc-950 font-bold text-xs shadow-[0_0_20px_rgba(245,158,11,0.35)] disabled:opacity-50"
              >
                {uploading ? t.uploading : t.shareStory}
              </button>
            </div>

            <div className="flex p-1 rounded-full bg-white/[0.07] border border-white/15">
              <button
                type="button"
                onClick={() => setStoryMode('media')}
                className={`flex-1 py-1.5 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition ${storyMode === 'media' ? 'bg-amber-400 text-zinc-950 shadow' : 'text-zinc-300'}`}
              >
                <ImageIcon className="w-3.5 h-3.5" /> {lang === 'my' ? 'ပုံ / ဗီဒီယို' : 'Photo / Video'}
              </button>
              <button
                type="button"
                onClick={() => setStoryMode('text')}
                className={`flex-1 py-1.5 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition ${storyMode === 'text' ? 'bg-amber-400 text-zinc-950 shadow' : 'text-zinc-300'}`}
              >
                <Type className="w-3.5 h-3.5" /> {lang === 'my' ? 'စာသား' : 'Text'}
              </button>
            </div>

            {storyMode === 'media' ? (
              <>
                <input
                  ref={storyFileRef}
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  onChange={(e) => {
                    const picked = Array.from(e.target.files || []);
                    if (picked.length) setStoryFiles((prev) => [...prev, ...picked]);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
                <div
                  onClick={() => storyFileRef.current?.click()}
                  className="relative h-56 rounded-2xl bg-gradient-to-b from-amber-500/10 via-white/[0.03] to-black/40 border border-white/10 overflow-hidden flex items-center justify-center cursor-pointer group"
                >
                  {storyFiles.length > 0 ? (
                    <>
                      {storyFiles[storyFiles.length - 1].type?.startsWith('video/') ? (
                        <video src={URL.createObjectURL(storyFiles[storyFiles.length - 1])} poster={DARK_VIDEO_POSTER} preload="metadata" muted playsInline controls className="w-full h-full object-cover bg-zinc-950" />
                      ) : (
                        <img src={URL.createObjectURL(storyFiles[storyFiles.length - 1])} alt="" className="w-full h-full object-cover" />
                      )}
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[10px] font-bold text-amber-300">
                        {storyFiles.length} {lang === 'my' ? 'ခု ရွေးထားသည်' : 'selected'}
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-[11px] font-medium text-white flex items-center gap-1">
                        <Plus className="w-3.5 h-3.5 text-amber-400" /> {lang === 'my' ? 'ထပ်ထည့်မည်' : 'Add more'}
                      </span>
                    </>
                  ) : (
                    <div className="px-4 py-2.5 rounded-full bg-white/10 backdrop-blur-md border border-amber-200/20 text-xs font-semibold text-zinc-100 flex items-center gap-2 group-hover:bg-white/15 transition shadow-lg">
                      <Plus className="w-4 h-4 text-amber-400" />
                      <ImageIcon className="w-4 h-4 text-amber-300" />
                      <Video className="w-4 h-4 text-amber-300" />
                      <span>{t.pickStoryPhoto}</span>
                    </div>
                  )}
                </div>

                {storyFiles.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                    {storyFiles.map((f, idx) => (
                      <div key={`${f.name}-${idx}`} className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-white/20">
                        {f.type?.startsWith('video/') ? (
                          <div className="w-full h-full bg-zinc-900 flex items-center justify-center"><Video className="w-4 h-4 text-amber-400" /></div>
                        ) : (
                          <img src={URL.createObjectURL(f)} alt="" className="w-full h-full object-cover" />
                        )}
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); setStoryFiles((prev) => prev.filter((_, i) => i !== idx)); }}
                          className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/80 text-white flex items-center justify-center"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <input
                  type="text"
                  placeholder={t.storyCaption}
                  value={storyCaption}
                  onChange={(e) => setStoryCaption(e.target.value)}
                  className="w-full rounded-2xl bg-white/[0.04] border border-white/10 px-4 py-3 text-sm placeholder:text-zinc-500 focus:outline-none focus:border-amber-400/60"
                />
              </>
            ) : (
              <>
                <div
                  style={{ background: STORY_GRADIENTS[storyBgIdx].bg }}
                  className="h-60 rounded-2xl p-5 flex items-center justify-center border border-white/20 shadow-inner"
                >
                  <textarea
                    value={storyCaption}
                    onChange={(e) => setStoryCaption(e.target.value)}
                    placeholder={lang === 'my' ? 'ဒီနေ့ စိတ်ခံစားချက်ကို ရေးပါ...' : 'Write your story...'}
                    rows={4}
                    className="w-full bg-transparent text-center text-white text-lg font-bold placeholder:text-white/60 focus:outline-none resize-none leading-relaxed"
                  />
                </div>
                <div className="flex items-center justify-center gap-2.5">
                  {STORY_GRADIENTS.map((g, idx) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setStoryBgIdx(idx)}
                      style={{ background: g.bg }}
                      className={`w-8 h-8 rounded-full border-2 transition ${storyBgIdx === idx ? 'border-white scale-110 shadow-lg' : 'border-white/20 opacity-80'}`}
                      title={g.name}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* View Story Modal (Multi-Slide, Video & Text) */}
      {activeStory && activeStoryGroup && (() => {
        const textBg = getTextStoryBg(activeStory.media_url);
        const isVid = isVideoUrl(activeStory.media_url);
        const hasPrev = activeStoryIdx > 0;
        const hasNext = activeStoryIdx < activeStoryGroup.length - 1;
        return (
          <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4">
            <div style={LIQUID_GLASS_STYLE} className="w-full max-w-[380px] rounded-[32px] overflow-hidden border border-white/30">
              {activeStoryGroup.length > 1 && (
                <div className="px-4 pt-3 flex items-center gap-1">
                  {activeStoryGroup.map((item, idx) => (
                    <button
                      key={item.id}
                      onClick={() => setActiveStoryIdx(idx)}
                      className="flex-1 h-1 rounded-full overflow-hidden bg-white/25"
                    >
                      <div className={`h-full rounded-full ${idx <= activeStoryIdx ? 'bg-amber-400 w-full' : 'w-0'}`} />
                    </button>
                  ))}
                </div>
              )}
              <div className="p-4 flex items-center justify-between">
                <button onClick={() => { openCreatorProfile(activeStory.profiles); setActiveStoryGroup(null); }} className="flex items-center gap-2.5 text-left">
                  <Avatar profile={activeStory.profiles} size="w-8 h-8" />
                  <div>
                    <p className="text-sm font-semibold leading-tight flex items-center gap-1"><span>{activeStory.profiles?.display_name}</span><VerifiedBadge profile={activeStory.profiles} className="w-3.5 h-3.5" /></p>
                    {activeStoryGroup.length > 1 && (
                      <p className="text-[10px] text-zinc-400">{activeStoryIdx + 1} / {activeStoryGroup.length}</p>
                    )}
                  </div>
                </button>
                <div className="flex items-center gap-3">
                  {activeStory.user_id === session.user.id && (
                    <button onClick={() => deleteStory(activeStory)} title="Delete Story" className="text-rose-400 hover:text-rose-300">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                  <button onClick={() => setActiveStoryGroup(null)}><X className="w-5 h-5" /></button>
                </div>
              </div>
              <div className="relative h-96 flex items-end p-5">
                {textBg ? (
                  <div style={{ background: textBg }} className="absolute inset-0 flex items-center justify-center p-7 text-center">
                    <p className="text-xl font-bold text-white leading-relaxed whitespace-pre-wrap">{activeStory.caption}</p>
                  </div>
                ) : isVid ? (
                  <video key={activeStory.id} src={activeStory.media_url} poster={DARK_VIDEO_POSTER} preload="metadata" autoPlay playsInline controls loop className="absolute inset-0 w-full h-full object-cover bg-black" />
                ) : (
                  <img key={activeStory.id} src={activeStory.media_url} alt="" className="absolute inset-0 w-full h-full object-cover" />
                )}
                {!textBg && (
                  <>
                    <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    {activeStory.caption && <p className="relative z-10 text-sm text-white pointer-events-none">{activeStory.caption}</p>}
                  </>
                )}
                {hasPrev && (
                  <button
                    onClick={() => setActiveStoryIdx((i) => Math.max(0, i - 1))}
                    className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                )}
                {hasNext && (
                  <button
                    onClick={() => setActiveStoryIdx((i) => Math.min(activeStoryGroup.length - 1, i + 1))}
                    className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
              {activeStory.user_id !== session.user.id && (
                <div className="p-3 border-t border-white/10 flex items-center gap-2 bg-zinc-950/80">
                  <input
                    value={storyReply}
                    onChange={(e) => setStoryReply(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendStoryReply()}
                    placeholder={t.replyStory}
                    className="flex-1 px-3.5 py-2 rounded-full bg-white/[0.06] border border-white/10 text-xs focus:outline-none focus:border-amber-400"
                  />
                  <button onClick={() => sendStoryReply('❤️')} className="p-2 rounded-full bg-white/10 hover:bg-rose-500/20 text-rose-400">
                    <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
                  </button>
                  <button onClick={() => sendStoryReply()} className="p-2 rounded-full bg-amber-500 text-white">
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* Comments Modal - TikTok/IG Liquid Glass Sheet */}
      {commentPostId && (
        <div
          onClick={() => setCommentPostId(null)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={LIQUID_GLASS_STYLE}
            className="w-full max-w-[430px] border-t border-white/30 rounded-t-[32px] h-[68vh] flex flex-col overflow-hidden"
          >
            {/* Top Grabber & Header */}
            <div className="pt-2.5 pb-3 px-5 border-b border-white/10 shrink-0">
              <div className="w-10 h-1 rounded-full bg-white/30 mx-auto mb-3" />
              <div className="relative flex items-center justify-center">
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <MessageCircle className="w-4 h-4 text-amber-400" />
                  <span>{t.comments}</span>
                  <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-semibold text-amber-300">
                    {comments.length}
                  </span>
                </h3>
                <button
                  onClick={() => setCommentPostId(null)}
                  className="absolute right-0 w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-zinc-200 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Comments List */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3.5">
              {comments.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center gap-2 py-10">
                  <div className="w-12 h-12 shrink-0 rounded-full bg-white/10 border border-white/15 flex items-center justify-center">
                    <MessageCircle className="w-5 h-5 text-amber-300" />
                  </div>
                  <p className="text-xs font-medium text-zinc-300">
                    {lang === 'my' ? 'မှတ်ချက် မရှိသေးပါဘူး' : 'No comments yet'}
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    {lang === 'my' ? 'ပထမဆုံး မှတ်ချက်လေး ရေးလိုက်ပါ ✨' : 'Be the first to share your thoughts ✨'}
                  </p>
                </div>
              ) : (
                comments.map((c) => (
                  <div key={c.id} className="flex items-start gap-2.5">
                    <button
                      onClick={() => { openCreatorProfile(c.profiles); setCommentPostId(null); }}
                      className="shrink-0 mt-0.5"
                    >
                      <Avatar profile={c.profiles} size="w-8 h-8" />
                    </button>
                    <div className="flex-1 min-w-0 bg-white/[0.07] border border-white/10 rounded-2xl rounded-tl-md px-3.5 py-2.5">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <button
                          onClick={() => { openCreatorProfile(c.profiles); setCommentPostId(null); }}
                          className="text-xs font-bold text-amber-300 hover:underline truncate flex items-center gap-1"
                        >
                          <span className="truncate">{c.profiles?.display_name || 'User'}</span>
                          <VerifiedBadge profile={c.profiles} className="w-3.5 h-3.5" />
                        </button>
                        {c.created_at && (
                          <span className="text-[10px] text-zinc-400 shrink-0">
                            {new Date(c.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] text-zinc-100 leading-relaxed break-words">{c.body}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Quick Emoji Strip + Modern Glass Input */}
            <div className="px-4 pt-2 pb-5 border-t border-white/10 bg-black/30 backdrop-blur-xl space-y-2.5 shrink-0">
              <div className="flex items-center justify-between px-1">
                {['❤️', '🔥', '😂', '😍', '👏', '🥺', '✨'].map((emo) => (
                  <button
                    key={emo}
                    type="button"
                    onClick={() => setCommentText((prev) => `${prev}${emo}`)}
                    className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/15 active:scale-90 flex items-center justify-center text-base transition"
                  >
                    {emo}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2.5">
                <Avatar profile={profile} size="w-9 h-9 shrink-0" />
                <div className="flex-1 flex items-center gap-2 rounded-full bg-white/[0.1] border border-white/20 pl-4 pr-1.5 py-1.5 focus-within:border-amber-400/70 transition">
                  <input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && commentText.trim() && sendComment()}
                    placeholder={t.writeComment}
                    className="flex-1 bg-transparent text-[13px] text-white placeholder:text-zinc-400 focus:outline-none min-w-0"
                  />
                  <button
                    type="button"
                    onClick={sendComment}
                    disabled={!commentText.trim()}
                    className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 via-amber-400 to-orange-400 text-zinc-950 flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(245,158,11,0.45)] disabled:opacity-40 active:scale-95 transition"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Video / Voice Call Overlay */}
      {callState && (
        <div
          onPointerMove={(e) => {
            if (!dragRef.current) return;
            const x = Math.max(12, Math.min(window.innerWidth - 108, e.clientX - dragRef.current.ox));
            const y = Math.max(12, Math.min(window.innerHeight - 156, e.clientY - dragRef.current.oy));
            setPipPos({ x, y });
          }}
          onPointerUp={() => { dragRef.current = null; }}
          onPointerCancel={() => { dragRef.current = null; }}
          className="fixed inset-0 z-50 bg-[#09090b] flex flex-col items-center justify-between overflow-hidden select-none"
        >
          {callState.video && callState.status !== 'incoming' && (
            <video ref={remoteVideoRef} poster={DARK_VIDEO_POSTER} autoPlay playsInline className="absolute inset-0 w-full h-full object-cover bg-zinc-950" />
          )}

          {!callState.video && callState.status === 'connected' && (
            <audio ref={remoteVideoRef} autoPlay className="hidden" />
          )}

          <div
            className={`relative z-20 w-full text-center ${
              callState.video && callState.status !== 'incoming'
                ? 'pt-10 pb-6 px-6 bg-gradient-to-b from-black/75 via-black/30 to-transparent'
                : 'pt-16 space-y-2.5 px-6'
            }`}
          >
            {(!callState.video || callState.status === 'incoming') && (
              <Avatar profile={callState.peer} size="w-24 h-24 mx-auto ring-4 ring-amber-400/40" textSize="text-2xl" />
            )}
            <h3 className="text-xl font-bold drop-shadow">{callState.peer?.display_name}</h3>
            <p className="text-xs font-semibold tabular-nums text-amber-300 drop-shadow">
              {callState.status === 'incoming'
                ? t.incomingCall
                : callState.status === 'calling'
                  ? t.calling
                  : `${String(Math.floor(callSeconds / 60)).padStart(2, '0')}:${String(callSeconds % 60).padStart(2, '0')}`}
            </p>
          </div>

          {callState.video && callState.status !== 'incoming' && (
            <div
              onPointerDown={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                dragRef.current = { ox: e.clientX - rect.left, oy: e.clientY - rect.top };
                e.currentTarget.setPointerCapture?.(e.pointerId);
              }}
              style={
                pipPos.x !== null
                  ? { left: `${pipPos.x}px`, top: `${pipPos.y}px` }
                  : { right: '16px', bottom: '112px' }
              }
              className="fixed z-30 w-24 h-36 rounded-2xl overflow-hidden border-2 border-amber-400/75 bg-black shadow-2xl touch-none cursor-grab active:cursor-grabbing"
            >
              <video ref={localVideoRef} poster={DARK_VIDEO_POSTER} autoPlay muted playsInline className="w-full h-full object-cover scale-x-[-1] pointer-events-none" />
            </div>
          )}

          <div
            className={`relative z-20 w-full flex items-center justify-center gap-5 ${
              callState.video && callState.status !== 'incoming'
                ? 'pb-10 pt-8 bg-gradient-to-t from-black/80 via-black/35 to-transparent'
                : 'pb-12'
            }`}
          >
            {callState.status === 'incoming' ? (
              <>
                <button onClick={endCall} className="w-16 h-16 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg">
                  <PhoneOff className="w-6 h-6" />
                </button>
                <button onClick={acceptCall} className="w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg animate-pulse">
                  <Phone className="w-6 h-6" />
                </button>
              </>
            ) : (
              <>
                <button onClick={toggleMicMute} className={`w-12 h-12 rounded-full backdrop-blur-md flex items-center justify-center ${micMuted ? 'bg-white text-black' : 'bg-white/20 text-white'}`}>
                  {micMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>
                {callState.video && (
                  <>
                    <button onClick={toggleCam} className={`w-12 h-12 rounded-full backdrop-blur-md flex items-center justify-center ${camOff ? 'bg-white text-black' : 'bg-white/20 text-white'}`}>
                      {camOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
                    </button>
                    {callState.status === 'connected' && (
                      <button
                        onClick={togglePiP}
                        title="Floating Video (PiP)"
                        className={`w-12 h-12 rounded-full backdrop-blur-md flex items-center justify-center ${isPiP ? 'bg-amber-400 text-zinc-950' : 'bg-white/20 text-white'}`}
                      >
                        <PictureInPicture2 className="w-5 h-5" />
                      </button>
                    )}
                  </>
                )}
                <button onClick={endCall} className="w-14 h-14 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg">
                  <PhoneOff className="w-6 h-6" />
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Share Post to Friend Modal */}
      {sharePost && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div style={LIQUID_GLASS_STYLE} className="w-full max-w-[390px] rounded-[32px] border border-white/30 p-5 space-y-3 max-h-[70vh] flex flex-col">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">{t.shareTo}</h3>
              <button onClick={() => setSharePost(null)}><X className="w-5 h-5" /></button>
            </div>
            <button
              onClick={() => { navigator.clipboard?.writeText(window.location.href); setSharePost(null); notify('Link copied!'); }}
              className="w-full py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 text-xs font-semibold"
            >
              {t.copyLink}
            </button>
            <div className="flex-1 overflow-y-auto space-y-2">
              {creators.map((c) => (
                <div key={c.id} className="flex items-center justify-between p-2.5 rounded-2xl bg-white/5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar profile={c} size="w-9 h-9" online={onlineIds.has(c.id)} />
                    <span className="text-xs font-semibold truncate flex items-center gap-1"><span className="truncate">{c.display_name}</span><VerifiedBadge profile={c} className="w-3.5 h-3.5" /></span>
                  </div>
                  <button
                    onClick={() => forwardPostToFriend(c)}
                    className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-semibold shrink-0"
                  >
                    {t.send}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Create Group Modal */}
      {groupModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div style={LIQUID_GLASS_STYLE} className="w-full max-w-[390px] rounded-[32px] border border-white/30 p-5 space-y-4 max-h-[75vh] flex flex-col">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">{t.newGroup}</h3>
              <button onClick={() => setGroupModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <input
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder={t.groupName}
              className="w-full px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:border-amber-400"
            />
            <div className="flex-1 overflow-y-auto space-y-2">
              {creators.map((c) => {
                const picked = selectedGroupMembers.has(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedGroupMembers((prev) => {
                        const next = new Set(prev);
                        if (next.has(c.id)) next.delete(c.id);
                        else next.add(c.id);
                        return next;
                      });
                    }}
                    className={`w-full flex items-center justify-between p-2.5 rounded-2xl border transition ${
                      picked ? 'bg-amber-500/15 border-amber-400/50' : 'bg-white/5 border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Avatar profile={c} size="w-8 h-8" />
                      <span className="text-xs font-semibold flex items-center gap-1">{c.display_name}<VerifiedBadge profile={c} className="w-3.5 h-3.5" /></span>
                    </div>
                    {picked && <Check className="w-4 h-4 text-amber-400" />}
                  </button>
                );
              })}
            </div>
            <button
              onClick={createGroup}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-bold"
            >
              {t.createGroup}
            </button>
          </div>
        </div>
      )}

      {/* 24h Note Modal */}
      {noteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-4">
          <div style={LIQUID_GLASS_STYLE} className="w-full max-w-[380px] rounded-[32px] border border-white/30 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <button onClick={() => setNoteModalOpen(false)} className="text-xs text-zinc-400 hover:text-white">{t.cancel}</button>
              <h3 className="text-sm font-bold">{t.noteTitle}</h3>
              <button
                onClick={saveNote}
                disabled={uploading}
                className="px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 text-zinc-950 font-bold text-xs"
              >
                {t.shareNote}
              </button>
            </div>
            <div className="flex items-center justify-between gap-1 bg-white/[0.04] p-2 rounded-2xl">
              {NOTE_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setNoteEmoji(em)}
                  className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center transition ${noteEmoji === em ? 'bg-amber-400/25 ring-1 ring-amber-400 scale-110' : 'opacity-70 hover:opacity-100'}`}
                >
                  {em}
                </button>
              ))}
            </div>
            <input
              value={noteText}
              onChange={(e) => setNoteText(e.target.value.slice(0, 60))}
              placeholder={t.notePlaceholder}
              className="w-full px-4 py-3 rounded-2xl bg-white/[0.05] border border-white/10 text-sm focus:outline-none focus:border-amber-400"
            />
            {myNote && (
              <button onClick={deleteMyNote} className="w-full py-2 rounded-xl bg-rose-500/15 text-rose-400 text-xs font-semibold">
                {t.deleteNote}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Chat Wallpaper Modal */}
      {wallpaperModalOpen && activeChatUser && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-4">
          <div style={LIQUID_GLASS_STYLE} className="w-full max-w-[380px] rounded-[32px] border border-white/30 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center gap-2"><Palette className="w-4 h-4 text-amber-400" /> {t.chatWallpaper}</h3>
              <button onClick={() => setWallpaperModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {WALLPAPERS.map((w) => (
                <button
                  key={w.id}
                  onClick={() => setChatWallpaper(activeChatUser.id, w.bg)}
                  style={w.bg ? { backgroundImage: w.bg } : undefined}
                  className={`h-14 rounded-2xl bg-zinc-900 border text-[10px] font-medium flex items-end justify-center pb-1.5 ${
                    (wallpapers[activeChatUser.id] || '') === w.bg ? 'border-amber-400 ring-2 ring-amber-400/40' : 'border-white/15'
                  }`}
                >
                  {w.name}
                </button>
              ))}
            </div>
            <input ref={wallpaperFileRef} type="file" accept="image/*" onChange={handleWallpaperUpload} className="hidden" />
            <button
              onClick={() => wallpaperFileRef.current?.click()}
              className="w-full py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold flex items-center justify-center gap-2"
            >
              <ImageIcon className="w-4 h-4 text-amber-400" />
              <span>{t.uploadPhoto}</span>
            </button>
          </div>
        </div>
      )}

      {/* Post Lightbox Modal */}
      {viewingPost && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-[390px] rounded-[28px] overflow-hidden bg-zinc-900 border border-white/15 shadow-2xl">
            <div className="p-3.5 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <Avatar profile={viewingPost.profiles} size="w-8 h-8" />
                <div>
                  <p className="text-xs font-bold flex items-center gap-1"><span>{viewingPost.profiles?.display_name}</span><VerifiedBadge profile={viewingPost.profiles} className="w-3.5 h-3.5" /></p>
                  <p className="text-[10px] text-zinc-400">@{viewingPost.profiles?.username}</p>
                </div>
              </div>
              <button onClick={() => setViewingPost(null)} className="p-1.5 rounded-full bg-white/10"><X className="w-4 h-4" /></button>
            </div>
            {viewingPost.media_url?.startsWith('status://') ? (
              <div className="min-h-[240px] bg-gradient-to-br from-amber-950/90 via-zinc-900 to-orange-950/80 p-8 flex items-center justify-center text-center">
                <p className="text-base font-bold text-amber-50">{viewingPost.caption?.replace(/^<<private>>/, '')}</p>
              </div>
            ) : isVideoUrl(viewingPost.media_url) ? (
              <video src={viewingPost.media_url} poster={DARK_VIDEO_POSTER} preload="metadata" controls autoPlay playsInline className="w-full max-h-[60vh] object-contain bg-black" />
            ) : (
              <img src={viewingPost.media_url} alt="" className="w-full max-h-[60vh] object-contain bg-black" />
            )}
            {!viewingPost.media_url?.startsWith('status://') && viewingPost.caption && (
              <p className="px-4 py-3 text-xs text-zinc-200">{viewingPost.caption?.replace(/^<<private>>/, '')}</p>
            )}
            <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button onClick={() => toggleLike(viewingPost)} className="flex items-center gap-1.5 text-xs">
                  <Heart className={`w-5 h-5 ${viewingPost.likedByMe ? 'fill-rose-500 text-rose-500' : ''}`} />
                  <span>{viewingPost.likeCount}</span>
                </button>
                <button onClick={() => { setViewingPost(null); openComments(viewingPost.id); }} className="flex items-center gap-1.5 text-xs">
                  <MessageCircle className="w-5 h-5" />
                  <span>{viewingPost.commentCount}</span>
                </button>
              </div>
              {viewingPost.user_id === session.user.id && (
                <button onClick={() => { const p = viewingPost; setViewingPost(null); deletePost(p); }} className="p-2 rounded-full bg-rose-500/20 text-rose-400">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal - Liquid Glass */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-4">
          <div style={LIQUID_GLASS_STYLE} className="w-full max-w-[390px] rounded-[32px] border border-white/30 p-5 space-y-4 max-h-[82vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center gap-2"><Settings className="w-4 h-4 text-amber-400" /> {t.settings}</h3>
              <button onClick={() => setSettingsOpen(false)} className="p-1.5 rounded-full bg-white/10"><X className="w-4 h-4" /></button>
            </div>

            <div className="space-y-2.5">
              <button
                onClick={toggleLang}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.06] border border-white/10 text-xs"
              >
                <span className="flex items-center gap-2.5 font-semibold"><Globe className="w-4 h-4 text-amber-400" /> {t.languageLabel}</span>
                <span className="text-amber-300 font-bold">{lang === 'my' ? 'မြန်မာ' : 'English'}</span>
              </button>

              <div className="p-3.5 rounded-2xl bg-white/[0.06] border border-white/10 space-y-2.5">
                <span className="flex items-center gap-2.5 text-xs font-semibold"><Palette className="w-4 h-4 text-amber-400" /> {t.themeLabel}</span>
                <div className="flex items-center gap-3">
                  {Object.entries(THEMES).map(([k, th]) => (
                    <button
                      key={k}
                      onClick={() => selectTheme(k)}
                      className={`w-7 h-7 rounded-full ${th.dot} ${themeKey === k ? 'ring-2 ring-white scale-110' : 'opacity-70'} transition`}
                      title={th.name}
                    />
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/[0.06] border border-white/10 space-y-2">
                <span className="flex items-center gap-2.5 text-xs font-semibold"><Ban className="w-4 h-4 text-rose-400" /> {t.blockedUsers}</span>
                {blockedIds.size === 0 ? (
                  <p className="text-[11px] text-zinc-400">{t.noBlocked}</p>
                ) : (
                  <div className="space-y-1.5">
                    {Array.from(blockedIds).map((bid) => {
                      const bu = creators.find((c) => c.id === bid);
                      return (
                        <div key={bid} className="flex items-center justify-between text-xs bg-black/30 px-3 py-2 rounded-xl">
                          <span>{bu?.display_name || 'User'}</span>
                          <button onClick={() => unblockUser(bid)} className="text-amber-400 font-semibold">{t.unblock}</button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                onClick={() => setPrivacyOpen(true)}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.06] border border-white/10 text-xs"
              >
                <span className="flex items-center gap-2.5 font-semibold"><Shield className="w-4 h-4 text-emerald-400" /> {t.privacyTerms}</span>
                <ChevronRight className="w-4 h-4 text-zinc-400" />
              </button>

              <button
                onClick={() => { setSettingsOpen(false); supabase.auth.signOut(); }}
                className="w-full flex items-center justify-center gap-2 p-3.5 rounded-2xl bg-white/10 hover:bg-white/15 text-xs font-semibold"
              >
                <LogOut className="w-4 h-4" /> {t.signOut}
              </button>

              <button
                onClick={deleteAccount}
                className="w-full flex items-center justify-center gap-2 p-3.5 rounded-2xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-400 text-xs font-bold"
              >
                <Trash2 className="w-4 h-4" /> {t.deleteAccount}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Privacy Policy & Terms Modal */}
      {privacyOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div style={LIQUID_GLASS_STYLE} className="w-full max-w-[390px] rounded-[32px] border border-white/30 p-5 space-y-3 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center gap-2"><FileText className="w-4 h-4 text-emerald-400" /> {t.privacyTerms}</h3>
              <button onClick={() => setPrivacyOpen(false)} className="p-1.5 rounded-full bg-white/10"><X className="w-4 h-4" /></button>
            </div>
            <div className="flex-1 overflow-y-auto text-xs text-zinc-300 space-y-3 leading-relaxed pr-1">
              <p><strong className="text-white">1. Data & Account:</strong> AuraSocial stores your email, profile, posts, stories, and messages securely via Supabase. You can delete your account anytime from Settings.</p>
              <p><strong className="text-white">2. Permissions:</strong> Camera and Microphone are used only when you record Voice Messages or join Video/Voice Calls.</p>
              <p><strong className="text-white">3. Community Safety:</strong> Harassment, spam, or harmful content is prohibited. Users can Report posts or Block accounts anytime.</p>
              <p><strong className="text-white">4. Contact:</strong> sawkyawzin154@gmail.com</p>
            </div>
          </div>
        </div>
      )}

      {/* Report Content / User Modal */}
      {reportTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-4">
          <div style={LIQUID_GLASS_STYLE} className="w-full max-w-[380px] rounded-[32px] border border-white/30 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center gap-2"><Flag className="w-4 h-4 text-rose-400" /> {t.reportTitle}</h3>
              <button onClick={() => setReportTarget(null)}><X className="w-5 h-5" /></button>
            </div>
            {['Spam / Scam', 'Inappropriate Content', 'Harassment / Abuse', 'Fake Account'].map((reason) => (
              <button
                key={reason}
                onClick={() => submitReport(reason)}
                className="w-full text-left px-4 py-3 rounded-2xl bg-white/[0.06] hover:bg-white/15 border border-white/10 text-xs font-semibold"
              >
                {reason}
              </button>
            ))}
            {reportTarget.user?.id && (
              <button
                onClick={() => { blockUser(reportTarget.user.id); setReportTarget(null); }}
                className="w-full py-2.5 rounded-2xl bg-rose-500/20 text-rose-300 text-xs font-bold"
              >
                {t.blockUser} ({reportTarget.user.display_name})
              </button>
            )}
          </div>
        </div>
      )}

      {/* Edit Profile Modal - Luxury iOS Glass */}
      {editOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-4">
          <div style={LIQUID_GLASS_STYLE} className="w-full max-w-[390px] max-h-[88vh] overflow-y-auto no-scrollbar rounded-[32px] border border-white/30 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <button onClick={() => { setEditOpen(false); setAvatarFile(null); setCoverFile(null); }} className="text-xs text-zinc-400 hover:text-white">{t.cancel}</button>
              <h3 className="text-sm font-bold">{t.editProfile}</h3>
              <button
                onClick={saveProfile}
                disabled={savingProfile}
                className="px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 text-zinc-950 font-bold text-xs shadow-[0_0_20px_rgba(245,158,11,0.35)] disabled:opacity-50"
              >
                {savingProfile ? t.saving : t.save}
              </button>
            </div>

            <input ref={avatarFileRef} type="file" accept="image/*" onChange={(e) => setAvatarFile(e.target.files?.[0] || null)} className="hidden" />
            <input ref={coverFileRef} type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.[0] || null)} className="hidden" />

            <div className="flex flex-col items-center gap-3">
              {(coverFile || profile?.cover_url) && (
                <div className="w-full h-20 rounded-2xl overflow-hidden border border-white/10 -mb-10">
                  <img src={coverFile ? URL.createObjectURL(coverFile) : profile.cover_url} alt="" className="w-full h-full object-cover opacity-80" />
                </div>
              )}

              <button
                type="button"
                onClick={() => avatarFileRef.current?.click()}
                className="relative group"
              >
                <div className="w-24 h-24 rounded-full p-[3px] bg-gradient-to-tr from-amber-400 via-yellow-200 to-orange-400 shadow-[0_0_25px_rgba(245,158,11,0.35)]">
                  {avatarFile ? (
                    <img src={URL.createObjectURL(avatarFile)} alt="" className="w-full h-full rounded-full object-cover bg-[#09090b]" />
                  ) : profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="" className="w-full h-full rounded-full object-cover bg-[#09090b]" />
                  ) : (
                    <div className="w-full h-full rounded-full bg-zinc-900 flex items-center justify-center text-2xl font-bold text-amber-300">
                      {(editName || profile?.display_name || 'A')[0].toUpperCase()}
                    </div>
                  )}
                </div>
                <span className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-200 text-zinc-950 flex items-center justify-center ring-2 ring-[#111114] shadow-md group-hover:scale-105 transition">
                  <Camera className="w-4 h-4" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => coverFileRef.current?.click()}
                className="px-4 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs font-medium text-zinc-200 flex items-center gap-2 transition"
              >
                <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
                <span>{t.changeCover}</span>
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] text-zinc-400 px-1">{t.nameLabel}</label>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder={t.displayName}
                  className="mt-1 w-full px-4 py-2.5 rounded-2xl bg-white/[0.04] border border-white/10 text-sm focus:outline-none focus:border-amber-400/60"
                />
              </div>
              <div>
                <label className="text-[11px] text-zinc-400 px-1">Bio</label>
                <textarea
                  rows="2"
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Bio..."
                  className="mt-1 w-full px-4 py-2.5 rounded-2xl bg-white/[0.04] border border-white/10 text-sm focus:outline-none focus:border-amber-400/60"
                />
              </div>

              <div>
                <label className="text-[11px] text-zinc-400 px-1">Profile Frame</label>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {FRAME_OPTIONS.filter((f) => !f.exclusive || profile?.username?.toLowerCase() === 'sawkyawzin154_e485').map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => { vibrateTap(10); setEditFrame(f.id); }}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition flex items-center gap-1 ${
                        editFrame === f.id
                          ? 'bg-amber-400/25 border-amber-400 text-amber-200'
                          : 'bg-white/[0.05] border-white/10 text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      <span>{f.icon}</span>
                      <span>{f.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-white/10 space-y-2">
                <label className="text-[11px] text-zinc-400 px-1 flex items-center gap-1.5">
                  <Music className="w-3 h-3 text-amber-400" />
                  <span>Profile Music</span>
                </label>

                <div className="flex items-center gap-1.5">
                  <input
                    value={songQuery}
                    onChange={(e) => setSongQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        searchSongs();
                      }
                    }}
                    placeholder="သီချင်းအမည် ရိုက်ရှာပါ..."
                    className="min-w-0 flex-1 px-3 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-xs focus:outline-none focus:border-amber-400/60"
                  />
                  <button
                    type="button"
                    onClick={() => searchSongs()}
                    disabled={searchingSongs || !songQuery.trim()}
                    className="px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold text-xs shrink-0 disabled:opacity-40 flex items-center gap-1 transition"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>{searchingSongs ? '...' : 'ရှာမည်'}</span>
                  </button>
                </div>

                {songResults.length > 0 && (
                  <div className="max-h-44 overflow-y-auto no-scrollbar rounded-2xl bg-black/50 border border-white/10 divide-y divide-white/5">
                    {songResults.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          vibrateTap(10);
                          setEditMusicTitle(s.title);
                          setEditMusicArtist(s.artist);
                          setEditMusicUrl(s.url);
                          setEditMusicCover(s.cover);
                          setSongResults([]);
                        }}
                        className="w-full px-2.5 py-2 flex items-center gap-2.5 text-left hover:bg-white/10 transition"
                      >
                        <img src={s.cover} alt="" className="w-9 h-9 rounded-lg object-cover shrink-0 bg-zinc-900" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-white truncate">{s.title}</p>
                          <p className="text-[10px] text-zinc-400 truncate">{s.artist}</p>
                        </div>
                        <span className="text-[10px] font-bold text-amber-400 shrink-0">ရွေးမည်</span>
                      </button>
                    ))}
                  </div>
                )}

                {(editMusicTitle || editMusicUrl) && (
                  <div className="px-2.5 py-2 rounded-2xl bg-amber-400/10 border border-amber-400/30 flex items-center gap-2.5">
                    {editMusicCover ? (
                      <img src={editMusicCover} alt="" className="w-9 h-9 rounded-full object-cover shrink-0" />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-amber-400/20 flex items-center justify-center shrink-0">
                        <Music className="w-4 h-4 text-amber-300" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-amber-100 truncate">{editMusicTitle || 'Selected Song'}</p>
                      <p className="text-[10px] text-amber-200/70 truncate">{editMusicArtist || ''}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditMusicTitle('');
                        setEditMusicArtist('');
                        setEditMusicUrl('');
                        setEditMusicCover('');
                      }}
                      className="p-1.5 rounded-full hover:bg-white/10 text-zinc-300 shrink-0"
                      title="Remove song"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
