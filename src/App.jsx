import React, { useEffect, useState, useCallback } from 'react';
import {
  Home, Users, MessageSquare, User, Plus, Search, Bell, Heart,
  MessageCircle, Send, Bookmark, MoreVertical, Image as ImageIcon,
  Video, Lock, X, LogOut, Music, ChevronUp, ChevronDown, Play,
  ArrowLeft, Camera, Trash2, Mail, Eye, EyeOff, Sparkles, KeyRound
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from './lib/supabase';

const isVideoUrl = (url = '') => /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url);

function Avatar({ profile, size = 'w-9 h-9', textSize = 'text-xs' }) {
  if (profile?.avatar_url) {
    return (
      <img
        src={profile.avatar_url}
        alt={profile.display_name || ''}
        className={`${size} rounded-full object-cover shrink-0`}
      />
    );
  }
  return (
    <div className={`${size} rounded-full bg-gradient-to-tr from-amber-500 to-orange-400 text-white ${textSize} font-bold flex items-center justify-center shrink-0`}>
      {(profile?.display_name || 'A')[0].toUpperCase()}
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(null);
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
  const [activeReelIdx, setActiveReelIdx] = useState(0);

  // Create Post / Story Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [newCaption, setNewCaption] = useState('');
  const [newType, setNewType] = useState('photo');
  const [newFile, setNewFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [storyModalOpen, setStoryModalOpen] = useState(false);
  const [storyFile, setStoryFile] = useState(null);
  const [storyCaption, setStoryCaption] = useState('');
  const [activeStory, setActiveStory] = useState(null);

  // Comments
  const [commentPostId, setCommentPostId] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');

  // Edit Profile (Name, Bio, Avatar, Cover)
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Direct Chat (Inbox)
  const [messages, setMessages] = useState([]);
  const [activeChatUser, setActiveChatUser] = useState(null);
  const [chatInput, setChatInput] = useState('');

  // Search
  const [friendSearch, setFriendSearch] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const uploadMedia = async (file, folder = 'uploads') => {
    const ext = file.name.split('.').pop();
    const path = `${session.user.id}/${folder}_${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from('media').upload(path, file);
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
      { data: postRows },
      { data: storyRows },
      { data: msgRows }
    ] = await Promise.all([
      supabase.from('profiles').select('*').neq('id', userId).limit(30),
      supabase.from('follows').select('following_id').eq('follower_id', userId),
      supabase
        .from('posts')
        .select(`
          *,
          profiles:user_id (id, username, display_name, avatar_url, verified),
          likes (user_id),
          bookmarks (user_id),
          comments (id)
        `)
        .order('created_at', { ascending: false }),
      supabase
        .from('stories')
        .select('*, profiles:user_id (id, username, display_name, avatar_url)')
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false }),
      supabase
        .from('messages')
        .select('*')
        .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
        .order('created_at', { ascending: true })
    ]);

    if (prof) setProfile(prof);
    if (allProfiles) setCreators(allProfiles);
    if (followRows) setFollowingIds(new Set(followRows.map((f) => f.following_id)));
    if (storyRows) setStories(storyRows);
    if (msgRows) setMessages(msgRows);
    if (postRows) {
      setPosts(
        postRows.map((p) => ({
          ...p,
          likeCount: p.likes?.length || 0,
          likedByMe: p.likes?.some((l) => l.user_id === userId) || false,
          savedByMe: p.bookmarks?.some((b) => b.user_id === userId) || false,
          commentCount: p.comments?.length || 0,
        }))
      );
    }
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      if (s?.user) fetchData(s.user.id);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      if (s?.user) fetchData(s.user.id);
    });
    return () => subscription.unsubscribe();
  }, [fetchData]);

  // Poll messages every 5s when on Inbox
  useEffect(() => {
    if (!session?.user || navTab !== 'inbox') return;
    const timer = setInterval(() => fetchData(session.user.id), 5000);
    return () => clearInterval(timer);
  }, [navTab, session, fetchData]);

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
    if (!newFile) {
      notify('Please select an image or video file.');
      return;
    }
    setUploading(true);
    try {
      const publicUrl = await uploadMedia(newFile, 'post');
      const { error } = await supabase.from('posts').insert({
        user_id: session.user.id,
        type: newType,
        caption: newCaption,
        media_url: publicUrl,
      });
      if (error) throw error;
      setNewCaption('');
      setNewFile(null);
      setCreateOpen(false);
      notify('Published!');
      fetchData(session.user.id);
    } catch (err) {
      notify(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handlePublishStory = async () => {
    if (!supabase || !session?.user || !storyFile) {
      notify('Please select an image for your story.');
      return;
    }
    setUploading(true);
    try {
      const publicUrl = await uploadMedia(storyFile, 'story');
      const { error } = await supabase.from('stories').insert({
        user_id: session.user.id,
        media_url: publicUrl,
        caption: storyCaption,
      });
      if (error) throw error;
      setStoryFile(null);
      setStoryCaption('');
      setStoryModalOpen(false);
      notify('Story added!');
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
    setActiveStory(null);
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
      const { error } = await supabase.from('profiles').upsert({
        id: session.user.id,
        username: uname,
        display_name: editName.trim() || 'Creator',
        bio: editBio,
        avatar_url: avatarUrl,
        cover_url: coverUrl,
      });
      if (error) throw error;
      setAvatarFile(null);
      setCoverFile(null);
      setEditOpen(false);
      notify('Profile updated ✨');
      fetchData(session.user.id);
    } catch (err) {
      notify(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const toggleLike = async (post) => {
    if (!supabase || !session?.user) return;
    if (post.likedByMe) {
      await supabase.from('likes').delete().match({ user_id: session.user.id, post_id: post.id });
    } else {
      await supabase.from('likes').insert({ user_id: session.user.id, post_id: post.id });
    }
    fetchData(session.user.id);
  };

  const toggleBookmark = async (post) => {
    if (!supabase || !session?.user) return;
    if (post.savedByMe) {
      await supabase.from('bookmarks').delete().match({ user_id: session.user.id, post_id: post.id });
    } else {
      await supabase.from('bookmarks').insert({ user_id: session.user.id, post_id: post.id });
    }
    fetchData(session.user.id);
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

  const openComments = async (postId) => {
    setCommentPostId(postId);
    if (!supabase) return;
    const { data } = await supabase
      .from('comments')
      .select('*, profiles:user_id (display_name, username)')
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
    const text = chatInput.trim();
    setChatInput('');
    const { error } = await supabase.from('messages').insert({
      sender_id: session.user.id,
      receiver_id: activeChatUser.id,
      body: text,
    });
    if (error) {
      notify(error.message);
      return;
    }
    fetchData(session.user.id);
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

  if (!session) {
    return (
      <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4 bg-[#09090b] text-zinc-100">
        {/* Ambient Glowing Orbs */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-amber-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-orange-600/20 blur-3xl" />

        {toast && (
          <div className="fixed top-5 px-4 py-2 rounded-full bg-zinc-800/95 border border-white/15 text-xs font-semibold z-50 shadow-xl">
            {toast}
          </div>
        )}

        <div className="relative z-10 w-full max-w-[390px]">
          {/* Brand Header */}
          <div className="text-center mb-6 space-y-2">
            <div className="w-16 h-16 rounded-[22px] bg-gradient-to-tr from-amber-500 via-orange-400 to-yellow-300 mx-auto flex items-center justify-center shadow-[0_0_35px_rgba(245,158,11,0.45)] ring-1 ring-white/20">
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white via-amber-100 to-amber-400 bg-clip-text text-transparent">
              AuraSocial
            </h1>
            <p className="text-xs text-zinc-400">Share moments, Reels &amp; Stories in style</p>
          </div>

          {/* Glassmorphic Card */}
          <form
            onSubmit={handleAuth}
            className="rounded-[32px] bg-zinc-900/75 backdrop-blur-2xl border border-white/10 p-6 space-y-4 shadow-[0_20px_60px_rgba(0,0,0,0.65)]"
          >
            {/* Segmented Mode Switcher */}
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
                Sign In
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
                Sign Up
              </button>
            </div>

            <div className="space-y-3 pt-1">
              {authMode === 'signup' && !otpSent && (
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Display Name"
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
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white/[0.04] border border-white/10 text-sm placeholder:text-zinc-500 focus:outline-none focus:border-amber-400 focus:bg-white/[0.07] transition"
                  />
                </div>
              )}

              {authMethod === 'otp' && otpSent && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-zinc-400 px-1">
                    <span>Code sent to <strong className="text-amber-400">{email}</strong></span>
                    <button type="button" onClick={() => { setOtpSent(false); setOtpCode(''); }} className="text-zinc-300 underline hover:text-white">
                      Change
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
                      placeholder="Enter verification code"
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
                    placeholder="Password"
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
                ? 'Please wait...'
                : authMethod === 'otp'
                  ? (otpSent ? 'Verify Code & Enter' : 'Send Verification Code')
                  : (authMode === 'login' ? 'Sign In to AuraSocial' : 'Create Account')}
            </button>

            <button
              type="button"
              onClick={() => { setAuthMethod((m) => (m === 'otp' ? 'password' : 'otp')); setOtpSent(false); setOtpCode(''); }}
              className="w-full text-[11px] text-zinc-400 hover:text-amber-400 transition pt-1"
            >
              {authMethod === 'otp' ? 'Use Password instead' : 'Use Email Code instead'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const visiblePosts =
    homeSub === 'following'
      ? posts.filter((p) => followingIds.has(p.user_id) || p.user_id === session.user.id)
      : posts;
  const reels = posts.filter((p) => p.type === 'reel');
  const currentReel = reels.length ? reels[activeReelIdx % reels.length] : null;
  const unreadMsgs = messages.filter((m) => m.receiver_id === session.user.id && !m.read).length;

  return (
    <div className="min-h-screen flex justify-center bg-[#09090b] text-zinc-100">
      {toast && <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-zinc-800/95 border border-white/15 text-xs font-semibold shadow-xl">{toast}</div>}

      <div className="w-full max-w-[430px] min-h-screen ambient-bg relative md:border-x md:border-white/10 pb-24">
        {navTab === 'home' && (
          <section className="relative">
            <header className="sticky top-0 z-30 px-4 pt-4 pb-2 flex items-center justify-between bg-[#09090b]/80 backdrop-blur-md">
              <div className="flex items-center gap-5">
                {['feed', 'following', 'reels'].map((sub) => (
                  <button key={sub} onClick={() => setHomeSub(sub)} className={`relative pb-2 text-sm font-semibold capitalize ${homeSub === sub ? 'text-white' : 'text-zinc-400'}`}>
                    {sub}
                    {homeSub === sub && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-white" />}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setNavTab('friends')} className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center"><Search className="w-4 h-4" /></button>
                <button onClick={() => setNavTab('inbox')} className="relative w-9 h-9 rounded-full bg-white/10 flex items-center justify-center">
                  <Bell className="w-4 h-4" />
                  {unreadMsgs > 0 && <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-rose-500" />}
                </button>
              </div>
            </header>

            {homeSub === 'reels' ? (
              <div className="px-2 pt-1">
                {currentReel ? (
                  <div className="relative h-[calc(100vh-140px)] min-h-[520px] rounded-[28px] overflow-hidden bg-zinc-900 border border-white/10">
                    {isVideoUrl(currentReel.media_url) ? (
                      <video src={currentReel.media_url} autoPlay loop muted playsInline controls className="w-full h-full object-cover" />
                    ) : (
                      <img src={currentReel.media_url} alt="" className="w-full h-full object-cover" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/85 pointer-events-none" />
                    <div className="absolute top-1/2 -translate-y-1/2 left-2.5 flex flex-col gap-2">
                      <button onClick={() => setActiveReelIdx((i) => (i - 1 + reels.length) % reels.length)} className="w-8 h-8 rounded-full bg-black/40 flex items-center justify-center"><ChevronUp className="w-4 h-4" /></button>
                      <button onClick={() => setActiveReelIdx((i) => (i + 1) % reels.length)} className="w-8 h-8 rounded-full bg-black/40 flex items-center justify-center"><ChevronDown className="w-4 h-4" /></button>
                    </div>
                    <div className="absolute right-3.5 bottom-6 flex flex-col items-center gap-4">
                      <Avatar profile={currentReel.profiles} size="w-10 h-10" />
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
                      <p className="text-sm font-bold">{currentReel.profiles?.display_name}</p>
                      <p className="text-xs text-zinc-200">{currentReel.caption}</p>
                      <div className="flex items-center gap-1.5 text-[11px] text-zinc-300"><Music className="w-3.5 h-3.5" /><span>Original Audio</span></div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-3xl bg-white/5 p-10 text-center text-xs text-zinc-400">No reels yet. Tap + to post one!</div>
                )}
              </div>
            ) : (
              <div className="px-3.5 space-y-4 pt-1">
                {/* Stories Bar */}
                <div className="flex items-center gap-3.5 overflow-x-auto no-scrollbar py-1">
                  <button onClick={() => setStoryModalOpen(true)} className="flex flex-col items-center gap-1.5 shrink-0">
                    <div className="w-14 h-14 rounded-full bg-white/5 border border-white/20 flex items-center justify-center text-white hover:bg-white/10 transition">
                      <Plus className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] text-zinc-400 font-medium">Add Story</span>
                  </button>
                  {stories.map((s) => (
                    <button key={s.id} onClick={() => setActiveStory(s)} className="flex flex-col items-center gap-1.5 shrink-0">
                      <div className="p-[2.5px] rounded-full bg-gradient-to-tr from-amber-500 via-orange-400 to-yellow-300">
                        <div className="p-[2px] rounded-full bg-[#09090b]">
                          <img src={s.media_url} alt="" className="w-12 h-12 rounded-full object-cover" />
                        </div>
                      </div>
                      <span className="text-[11px] text-zinc-300 font-medium max-w-[58px] truncate">{s.profiles?.display_name || 'Story'}</span>
                    </button>
                  ))}
                </div>

                {/* Feed Posts */}
                {visiblePosts.length === 0 ? (
                  <div className="rounded-3xl bg-white/5 border border-white/10 p-10 text-center text-xs text-zinc-400">
                    No posts yet. Tap the glowing + button below to create your first post!
                  </div>
                ) : (
                  visiblePosts.map((p) => (
                    <article key={p.id} className="relative rounded-[28px] overflow-hidden bg-zinc-900 border border-white/10 shadow-xl">
                      {isVideoUrl(p.media_url) ? (
                        <video src={p.media_url} controls playsInline className="w-full h-[380px] object-cover" />
                      ) : (
                        <img src={p.media_url} alt="" className="w-full h-[380px] object-cover" />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/85 pointer-events-none" />
                      <div className="absolute top-3.5 left-3.5 bg-black/45 backdrop-blur-md border border-white/10 rounded-full pl-1.5 pr-3.5 py-1.5 flex items-center gap-2">
                        <Avatar profile={p.profiles} size="w-8 h-8" />
                        <div>
                          <p className="text-xs font-semibold">{p.profiles?.display_name || 'Creator'}</p>
                          <p className="text-[10px] text-zinc-300">@{p.profiles?.username}</p>
                        </div>
                      </div>
                      <div className="absolute top-3.5 right-3.5 flex items-center gap-2">
                        {p.user_id === session.user.id && (
                          <button onClick={() => deletePost(p)} title="Delete Post" className="w-9 h-9 rounded-full bg-rose-500/80 backdrop-blur-md flex items-center justify-center text-white hover:bg-rose-600 transition">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                        <button onClick={() => toggleBookmark(p)} className="w-9 h-9 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center">
                          <Bookmark className={`w-4 h-4 ${p.savedByMe ? 'fill-amber-400 text-amber-400' : ''}`} />
                        </button>
                      </div>
                      <div className="absolute right-3.5 bottom-12 flex flex-col items-center gap-3.5">
                        <button onClick={() => toggleLike(p)} className="flex flex-col items-center text-[11px] font-semibold">
                          <Heart className={`w-5 h-5 ${p.likedByMe ? 'fill-rose-500 text-rose-500' : ''}`} />
                          <span>{p.likeCount}</span>
                        </button>
                        <button onClick={() => openComments(p.id)} className="flex flex-col items-center text-[11px] font-semibold">
                          <MessageCircle className="w-5 h-5" />
                          <span>{p.commentCount}</span>
                        </button>
                        <button onClick={() => notify('Link copied!')} className="flex flex-col items-center text-[11px] font-semibold">
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="absolute bottom-4 left-4 right-16">
                        <p className="text-xs text-white/95 line-clamp-2">{p.caption}</p>
                      </div>
                    </article>
                  ))
                )}
              </div>
            )}
          </section>
        )}

        {navTab === 'friends' && (
          <section className="px-4 pt-5 space-y-4">
            <h2 className="text-lg font-bold">Friends &amp; Creators</h2>
            <input
              type="text"
              placeholder="Search creators..."
              value={friendSearch}
              onChange={(e) => setFriendSearch(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:border-amber-400"
            />
            {creators
              .filter((c) => !friendSearch.trim() || c.display_name?.toLowerCase().includes(friendSearch.toLowerCase()) || c.username?.toLowerCase().includes(friendSearch.toLowerCase()))
              .map((c) => {
                const isFol = followingIds.has(c.id);
                return (
                  <div key={c.id} className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-white/5 border border-white/10">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar profile={c} size="w-10 h-10" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{c.display_name}</p>
                        <p className="text-xs text-zinc-400 truncate">@{c.username}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => { setActiveChatUser(c); setNavTab('inbox'); }}
                        className="px-3 py-1.5 rounded-full bg-white/10 text-xs font-semibold hover:bg-white/20"
                      >
                        Chat
                      </button>
                      <button
                        onClick={() => toggleFollow(c.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${isFol ? 'bg-white/10 text-zinc-200' : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white'}`}
                      >
                        {isFol ? 'Following' : 'Follow'}
                      </button>
                    </div>
                  </div>
                );
              })}
          </section>
        )}

        {navTab === 'inbox' && (
          <section className="px-4 pt-5 space-y-4">
            {activeChatUser ? (
              <div className="flex flex-col h-[calc(100vh-120px)]">
                <div className="flex items-center gap-3 pb-3 border-b border-white/10">
                  <button onClick={() => setActiveChatUser(null)} className="p-2 rounded-full bg-white/10"><ArrowLeft className="w-4 h-4" /></button>
                  <Avatar profile={activeChatUser} size="w-9 h-9" />
                  <div>
                    <p className="text-sm font-bold">{activeChatUser.display_name}</p>
                    <p className="text-[11px] text-zinc-400">@{activeChatUser.username}</p>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto py-4 space-y-2.5">
                  {messages
                    .filter((m) => (m.sender_id === session.user.id && m.receiver_id === activeChatUser.id) || (m.sender_id === activeChatUser.id && m.receiver_id === session.user.id))
                    .map((m) => {
                      const mine = m.sender_id === session.user.id;
                      return (
                        <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[75%] px-3.5 py-2 rounded-2xl text-xs ${mine ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white' : 'bg-white/10 text-zinc-100'}`}>
                            {m.body}
                          </div>
                        </div>
                      );
                    })}
                </div>
                <div className="flex gap-2 pt-2 border-t border-white/10">
                  <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendDirectMessage()}
                    placeholder="Message..."
                    className="flex-1 px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-xs focus:outline-none focus:border-amber-400"
                  />
                  <button onClick={sendDirectMessage} className="px-4 py-2.5 rounded-2xl bg-amber-500 text-white text-xs font-semibold">Send</button>
                </div>
              </div>
            ) : (
              <>
                <h2 className="text-lg font-bold">Direct Messages</h2>
                {creators.length === 0 ? (
                  <div className="rounded-2xl bg-white/5 border border-white/10 p-6 text-center text-xs text-zinc-400">No other users yet. Share your link to chat with friends!</div>
                ) : (
                  <div className="space-y-2.5">
                    {creators.map((c) => {
                      const thread = messages.filter((m) => (m.sender_id === session.user.id && m.receiver_id === c.id) || (m.sender_id === c.id && m.receiver_id === session.user.id));
                      const lastMsg = thread[thread.length - 1];
                      return (
                        <button key={c.id} onClick={() => setActiveChatUser(c)} className="w-full text-left flex items-center gap-3 p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition">
                          <Avatar profile={c} size="w-11 h-11" />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold truncate">{c.display_name}</p>
                            <p className="text-xs text-zinc-400 truncate">{lastMsg ? lastMsg.body : 'Tap to start chatting...'}</p>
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
              <button onClick={() => supabase.auth.signOut()} title="Sign Out" className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/45 backdrop-blur-md flex items-center justify-center">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
            <div className="px-5 -mt-12 text-center relative z-10">
              <div className="inline-block relative">
                <Avatar profile={profile} size="w-24 h-24 ring-4 ring-[#09090b]" textSize="text-2xl" />
              </div>
              <div className="mt-2.5 flex items-center justify-center gap-2">
                <h2 className="text-lg font-bold">{profile?.display_name || 'Creator'}</h2>
                <button
                  onClick={() => {
                    setEditName(profile?.display_name || '');
                    setEditBio(profile?.bio || '');
                    setEditOpen(true);
                  }}
                  className="px-2.5 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-[11px]"
                >
                  Edit
                </button>
              </div>
              <p className="text-xs text-zinc-400 mt-1">{profile?.bio || 'No bio yet.'}</p>

              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                <div><p className="text-sm font-bold">{followingIds.size}</p><p className="text-[11px] text-zinc-500">Following</p></div>
                <div><p className="text-sm font-bold">{posts.filter((p) => p.user_id === session.user.id).length}</p><p className="text-[11px] text-zinc-500">Posts</p></div>
                <div><p className="text-sm font-bold">{posts.filter((p) => p.savedByMe).length}</p><p className="text-[11px] text-zinc-500">Saved</p></div>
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

            <div className="px-3.5 pt-4 columns-2 gap-3 space-y-3">
              {posts
                .filter((p) => {
                  if (profileTab === 'reels') return p.type === 'reel';
                  if (profileTab === 'liked') return p.likedByMe;
                  if (profileTab === 'saved') return p.savedByMe;
                  if (profileTab === 'private') return false;
                  return p.user_id === session.user.id;
                })
                .map((p) => (
                  <div key={p.id} className="relative break-inside-avoid rounded-2xl overflow-hidden bg-zinc-900 border border-white/10">
                    {isVideoUrl(p.media_url) ? (
                      <video src={p.media_url} className="w-full h-44 object-cover" />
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
                        onClick={() => deletePost(p)}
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
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40">
          <div className="bg-[#121215]/95 backdrop-blur-xl border-t border-white/10 rounded-t-[28px] px-4 h-[68px] flex items-center justify-between">
            {[
              { id: 'home', label: 'Home', Icon: Home },
              { id: 'friends', label: 'Friends', Icon: Users },
            ].map(({ id, label, Icon }) => (
              <button key={id} onClick={() => setNavTab(id)} className={`flex flex-col items-center gap-1 w-14 text-[11px] ${navTab === id ? 'text-white' : 'text-zinc-500'}`}>
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </button>
            ))}

            <div className="relative -top-5">
              <button onClick={() => setCreateOpen(true)} className="w-14 h-14 rounded-full bg-gradient-to-tr from-amber-500 via-orange-400 to-amber-300 text-white flex items-center justify-center shadow-[0_0_24px_rgba(245,158,11,0.55)] ring-4 ring-[#09090b]">
                <Plus className="w-7 h-7" />
              </button>
            </div>

            {[
              { id: 'inbox', label: 'Inbox', Icon: MessageSquare },
              { id: 'profile', label: 'Profile', Icon: User },
            ].map(({ id, label, Icon }) => (
              <button key={id} onClick={() => setNavTab(id)} className={`relative flex flex-col items-center gap-1 w-14 text-[11px] ${navTab === id ? 'text-white' : 'text-zinc-500'}`}>
                <Icon className="w-5 h-5" />
                <span>{label}</span>
                {id === 'inbox' && unreadMsgs > 0 && <span className="absolute top-0 right-3 w-2 h-2 rounded-full bg-rose-500" />}
              </button>
            ))}
          </div>
        </nav>
      </div>

      {/* Create Post Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-[400px] bg-zinc-900 border border-white/10 rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">Create Post / Reel</h3>
              <button onClick={() => setCreateOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <textarea rows="3" placeholder="Write a caption..." value={newCaption} onChange={(e) => setNewCaption(e.target.value)} className="w-full rounded-2xl bg-white/5 border border-white/10 p-3 text-sm" />
            <div className="flex items-center justify-between gap-2">
              <input type="file" accept="image/*,video/*" onChange={(e) => setNewFile(e.target.files?.[0] || null)} className="text-xs text-zinc-400" />
              <select value={newType} onChange={(e) => setNewType(e.target.value)} className="px-3 py-1.5 rounded-xl bg-white/10 text-xs">
                <option value="photo" className="bg-zinc-900">Photo</option>
                <option value="reel" className="bg-zinc-900">Reel</option>
              </select>
            </div>
            <button onClick={handlePublish} disabled={uploading} className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold text-sm">
              {uploading ? 'Uploading...' : 'Publish'}
            </button>
          </div>
        </div>
      )}

      {/* Add Story Modal */}
      {storyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-[400px] bg-zinc-900 border border-white/10 rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">Add 24h Story</h3>
              <button onClick={() => setStoryModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <input type="file" accept="image/*" onChange={(e) => setStoryFile(e.target.files?.[0] || null)} className="text-xs text-zinc-400" />
            <input type="text" placeholder="Story caption..." value={storyCaption} onChange={(e) => setStoryCaption(e.target.value)} className="w-full rounded-2xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm" />
            <button onClick={handlePublishStory} disabled={uploading} className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold text-sm">
              {uploading ? 'Uploading...' : 'Share Story'}
            </button>
          </div>
        </div>
      )}

      {/* View Story Modal */}
      {activeStory && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4">
          <div className="w-full max-w-[380px] rounded-3xl overflow-hidden bg-zinc-900 border border-white/10">
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Avatar profile={activeStory.profiles} size="w-8 h-8" />
                <p className="text-sm font-semibold">{activeStory.profiles?.display_name}</p>
              </div>
              <div className="flex items-center gap-3">
                {activeStory.user_id === session.user.id && (
                  <button onClick={() => deleteStory(activeStory)} title="Delete Story" className="text-rose-400 hover:text-rose-300">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button onClick={() => setActiveStory(null)}><X className="w-5 h-5" /></button>
              </div>
            </div>
            <div className="relative h-96 flex items-end p-5">
              <img src={activeStory.media_url} alt="" className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              {activeStory.caption && <p className="relative z-10 text-sm text-white">{activeStory.caption}</p>}
            </div>
          </div>
        </div>
      )}

      {/* Comments Modal */}
      {commentPostId && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-end justify-center">
          <div className="w-full max-w-[430px] bg-zinc-900 border-t border-white/10 rounded-t-3xl p-5 space-y-4 max-h-[70vh] flex flex-col">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Comments</h3>
              <button onClick={() => setCommentPostId(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2">
              {comments.map((c) => (
                <div key={c.id} className="bg-white/5 rounded-2xl px-3.5 py-2 text-xs">
                  <span className="font-semibold text-amber-400">{c.profiles?.display_name}: </span>
                  <span>{c.body}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder="Write a comment..." className="flex-1 px-3.5 py-2 rounded-2xl bg-white/5 border border-white/10 text-xs" />
              <button onClick={sendComment} className="px-4 py-2 rounded-2xl bg-amber-500 text-xs font-semibold">Send</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Modal (Name, Bio, Avatar, Cover) */}
      {editOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-[380px] bg-zinc-900 border border-white/10 rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">Edit Profile</h3>
              <button onClick={() => setEditOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <input value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="Display Name" className="w-full px-3.5 py-2 rounded-2xl bg-white/5 border border-white/10 text-sm" />
            <textarea rows="3" value={editBio} onChange={(e) => setEditBio(e.target.value)} placeholder="Bio" className="w-full px-3.5 py-2 rounded-2xl bg-white/5 border border-white/10 text-sm" />
            <div className="space-y-2 text-xs text-zinc-300">
              <label className="flex items-center justify-between p-2.5 rounded-2xl bg-white/5 cursor-pointer">
                <span className="flex items-center gap-2"><Camera className="w-4 h-4 text-amber-400" /> Profile Photo</span>
                <input type="file" accept="image/*" onChange={(e) => setAvatarFile(e.target.files?.[0] || null)} className="w-36 text-[11px]" />
              </label>
              <label className="flex items-center justify-between p-2.5 rounded-2xl bg-white/5 cursor-pointer">
                <span className="flex items-center gap-2"><ImageIcon className="w-4 h-4 text-amber-400" /> Cover Photo</span>
                <input type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.[0] || null)} className="w-36 text-[11px]" />
              </label>
            </div>
            <button onClick={saveProfile} disabled={savingProfile} className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-sm font-semibold">
              {savingProfile ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
