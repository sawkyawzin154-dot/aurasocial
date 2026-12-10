import React, { useEffect, useState, useCallback } from 'react';
import {
  Home, Users, MessageSquare, User, Plus, Search, Bell, Heart,
  MessageCircle, Send, Bookmark, MoreVertical, Image as ImageIcon,
  Video, Lock, X, LogOut, Music, ChevronUp, ChevronDown, Play
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from './lib/supabase';

export default function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [toast, setToast] = useState('');

  const [navTab, setNavTab] = useState('home');
  const [homeSub, setHomeSub] = useState('feed');
  const [profileTab, setProfileTab] = useState('grid');

  const [posts, setPosts] = useState([]);
  const [creators, setCreators] = useState([]);
  const [followingIds, setFollowingIds] = useState(new Set());
  const [activeReelIdx, setActiveReelIdx] = useState(0);

  // Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [newCaption, setNewCaption] = useState('');
  const [newType, setNewType] = useState('photo');
  const [newFile, setNewFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [commentPostId, setCommentPostId] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const fetchData = useCallback(async (userId) => {
    if (!supabase || !userId) return;

    const [{ data: prof }, { data: allProfiles }, { data: followRows }, { data: postRows }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).single(),
      supabase.from('profiles').select('*').neq('id', userId).limit(20),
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
        .order('created_at', { ascending: false })
    ]);

    if (prof) setProfile(prof);
    if (allProfiles) setCreators(allProfiles);
    if (followRows) setFollowingIds(new Set(followRows.map((f) => f.following_id)));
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

  const handleAuth = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthLoading(true);
    try {
      if (authMode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { display_name: displayName || 'New Creator', username: email.split('@')[0] } },
        });
        if (error) throw error;
        notify('Account created! Check email or sign in.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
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
      const ext = newFile.name.split('.').pop();
      const path = `${session.user.id}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('media').upload(path, newFile);
      if (upErr) throw upErr;

      const { data: { publicUrl } } = supabase.storage.from('media').getPublicUrl(path);
      const { error: insErr } = await supabase.from('posts').insert({
        user_id: session.user.id,
        type: newType,
        caption: newCaption,
        media_url: publicUrl,
      });
      if (insErr) throw insErr;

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

  const saveProfile = async () => {
    if (!supabase || !session?.user) return;
    await supabase.from('profiles').update({ display_name: editName, bio: editBio }).eq('id', session.user.id);
    setEditOpen(false);
    notify('Profile updated');
    fetchData(session.user.id);
  };

  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 ambient-bg">
        <div className="max-w-sm w-full rounded-3xl bg-zinc-900/90 border border-white/10 p-6 text-center space-y-3">
          <h1 className="text-xl font-bold text-amber-400">AuraSocial Setup</h1>
          <p className="text-xs text-zinc-300 leading-relaxed">
            Supabase ချိတ်ဆက်ရန် <code>.env</code> ဖိုင်ထဲတွင် <code>VITE_SUPABASE_URL</code> နှင့်{' '}
            <code>VITE_SUPABASE_ANON_KEY</code> ထည့်သွင်းပြီး <code>supabase/schema.sql</code> ကို Run ပေးပါ။
          </p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 ambient-bg">
        {toast && (
          <div className="fixed top-5 px-4 py-2 rounded-full bg-zinc-800 border border-white/15 text-xs font-semibold z-50">
            {toast}
          </div>
        )}
        <form onSubmit={handleAuth} className="w-full max-w-[380px] rounded-3xl bg-zinc-900/90 border border-white/10 p-6 space-y-4 shadow-2xl">
          <div className="text-center space-y-1">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-400 mx-auto flex items-center justify-center font-bold text-xl text-white shadow-lg shadow-amber-500/30">
              A
            </div>
            <h1 className="text-xl font-bold pt-2">AuraSocial</h1>
            <p className="text-xs text-zinc-400">{authMode === 'login' ? 'Sign in to your account' : 'Create a new creator account'}</p>
          </div>

          {authMode === 'signup' && (
            <input
              type="text"
              placeholder="Display Name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:border-amber-400"
            />
          )}
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:border-amber-400"
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:border-amber-400"
          />

          <button
            type="submit"
            disabled={authLoading}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold text-sm shadow-lg shadow-amber-500/25"
          >
            {authLoading ? 'Please wait...' : authMode === 'login' ? 'Sign In' : 'Create Account'}
          </button>

          <button
            type="button"
            onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
            className="w-full text-xs text-zinc-400 hover:text-amber-400 transition"
          >
            {authMode === 'login' ? "Don't have an account? Sign Up" : 'Already have an account? Sign In'}
          </button>
        </form>
      </div>
    );
  }

  const visiblePosts =
    homeSub === 'following'
      ? posts.filter((p) => followingIds.has(p.user_id) || p.user_id === session.user.id)
      : posts;
  const reels = posts.filter((p) => p.type === 'reel');
  const currentReel = reels.length ? reels[activeReelIdx % reels.length] : null;

  return (
    <div className="min-h-screen flex justify-center bg-[#09090b] text-zinc-100">
      {toast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-zinc-800/95 border border-white/15 text-xs font-semibold shadow-xl">
          {toast}
        </div>
      )}

      <div className="w-full max-w-[430px] min-h-screen ambient-bg relative md:border-x md:border-white/10 pb-24">
        {navTab === 'home' && (
          <section className="relative">
            <header className="sticky top-0 z-30 px-4 pt-4 pb-2 flex items-center justify-between bg-[#09090b]/80 backdrop-blur-md">
              <div className="flex items-center gap-5">
                {['feed', 'following', 'reels'].map((sub) => (
                  <button
                    key={sub}
                    onClick={() => setHomeSub(sub)}
                    className={`relative pb-2 text-sm font-semibold capitalize ${homeSub === sub ? 'text-white' : 'text-zinc-400'}`}
                  >
                    {sub}
                    {homeSub === sub && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-white" />}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setNavTab('friends')} className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center">
                  <Search className="w-4 h-4" />
                </button>
                <button onClick={() => setNavTab('inbox')} className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center">
                  <Bell className="w-4 h-4" />
                </button>
              </div>
            </header>

            {homeSub === 'reels' ? (
              <div className="px-2 pt-1">
                {currentReel ? (
                  <div className="relative h-[calc(100vh-140px)] min-h-[520px] rounded-[28px] overflow-hidden bg-zinc-900 border border-white/10">
                    <img src={currentReel.media_url} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/85 pointer-events-none" />
                    <div className="absolute top-1/2 -translate-y-1/2 left-2.5 flex flex-col gap-2">
                      <button onClick={() => setActiveReelIdx((i) => (i - 1 + reels.length) % reels.length)} className="w-8 h-8 rounded-full bg-black/40 flex items-center justify-center"><ChevronUp className="w-4 h-4" /></button>
                      <button onClick={() => setActiveReelIdx((i) => (i + 1) % reels.length)} className="w-8 h-8 rounded-full bg-black/40 flex items-center justify-center"><ChevronDown className="w-4 h-4" /></button>
                    </div>
                    <div className="absolute right-3.5 bottom-6 flex flex-col items-center gap-4">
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
                    </div>
                    <div className="absolute bottom-6 left-4 right-16 space-y-1">
                      <p className="text-sm font-bold">{currentReel.profiles?.display_name}</p>
                      <p className="text-xs text-zinc-200">{currentReel.caption}</p>
                      <div className="flex items-center gap-1.5 text-[11px] text-zinc-300">
                        <Music className="w-3.5 h-3.5" />
                        <span>Original Audio</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-3xl bg-white/5 p-10 text-center text-xs text-zinc-400">No reels yet. Tap + to post one!</div>
                )}
              </div>
            ) : (
              <div className="px-3.5 space-y-4 pt-2">
                {visiblePosts.length === 0 ? (
                  <div className="rounded-3xl bg-white/5 border border-white/10 p-10 text-center text-xs text-zinc-400">
                    No posts yet. Tap the glowing + button below to create your first post!
                  </div>
                ) : (
                  visiblePosts.map((p) => (
                    <article key={p.id} className="relative rounded-[28px] overflow-hidden bg-zinc-900 border border-white/10 shadow-xl">
                      <img src={p.media_url} alt="" className="w-full h-[380px] object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/85 pointer-events-none" />
                      <div className="absolute top-3.5 left-3.5 bg-black/45 backdrop-blur-md border border-white/10 rounded-full px-3 py-1.5 flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-amber-500 text-xs font-bold flex items-center justify-center">
                          {(p.profiles?.display_name || 'U')[0]}
                        </div>
                        <div>
                          <p className="text-xs font-semibold">{p.profiles?.display_name || 'Creator'}</p>
                          <p className="text-[10px] text-zinc-300">@{p.profiles?.username}</p>
                        </div>
                      </div>
                      <button onClick={() => toggleBookmark(p)} className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center">
                        <MoreVertical className="w-4 h-4" />
                      </button>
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
            {creators.map((c) => {
              const isFol = followingIds.has(c.id);
              return (
                <div key={c.id} className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/10">
                  <div>
                    <p className="text-sm font-semibold">{c.display_name}</p>
                    <p className="text-xs text-zinc-400">@{c.username}</p>
                  </div>
                  <button
                    onClick={() => toggleFollow(c.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${isFol ? 'bg-white/10 text-zinc-200' : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white'}`}
                  >
                    {isFol ? 'Following' : 'Follow'}
                  </button>
                </div>
              );
            })}
          </section>
        )}

        {navTab === 'inbox' && (
          <section className="px-4 pt-5 space-y-4">
            <h2 className="text-lg font-bold">Inbox &amp; Alerts</h2>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-6 text-center text-xs text-zinc-400">
              Real-time notifications appear here as users interact with your posts.
            </div>
          </section>
        )}

        {navTab === 'profile' && (
          <section>
            <div className="h-36 bg-gradient-to-r from-amber-600/40 via-orange-500/30 to-zinc-900 relative">
              <button onClick={() => supabase.auth.signOut()} title="Sign Out" className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/40 flex items-center justify-center">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
            <div className="px-5 -mt-12 text-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-amber-500 to-orange-400 mx-auto ring-4 ring-[#09090b] flex items-center justify-center text-2xl font-bold">
                {(profile?.display_name || 'A')[0]}
              </div>
              <div className="mt-2.5 flex items-center justify-center gap-2">
                <h2 className="text-lg font-bold">{profile?.display_name || 'Creator'}</h2>
                <button
                  onClick={() => {
                    setEditName(profile?.display_name || '');
                    setEditBio(profile?.bio || '');
                    setEditOpen(true);
                  }}
                  className="px-2.5 py-0.5 rounded-full bg-white/10 text-[11px]"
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
                    <img src={p.media_url} alt="" className="w-full h-44 object-cover" />
                    {p.type === 'reel' && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                        <Play className="w-6 h-6 fill-white text-white" />
                      </div>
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
              <button
                onClick={() => setCreateOpen(true)}
                className="w-14 h-14 rounded-full bg-gradient-to-tr from-amber-500 via-orange-400 to-amber-300 text-white flex items-center justify-center shadow-[0_0_24px_rgba(245,158,11,0.55)] ring-4 ring-[#09090b]"
              >
                <Plus className="w-7 h-7" />
              </button>
            </div>

            {[
              { id: 'inbox', label: 'Inbox', Icon: MessageSquare },
              { id: 'profile', label: 'Profile', Icon: User },
            ].map(({ id, label, Icon }) => (
              <button key={id} onClick={() => setNavTab(id)} className={`flex flex-col items-center gap-1 w-14 text-[11px] ${navTab === id ? 'text-white' : 'text-zinc-500'}`}>
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </nav>
      </div>

      {/* Create Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-[400px] bg-zinc-900 border border-white/10 rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">Create Post</h3>
              <button onClick={() => setCreateOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <textarea
              rows="3"
              placeholder="Write a caption..."
              value={newCaption}
              onChange={(e) => setNewCaption(e.target.value)}
              className="w-full rounded-2xl bg-white/5 border border-white/10 p-3 text-sm"
            />
            <div className="flex items-center justify-between">
              <input type="file" accept="image/*,video/*" onChange={(e) => setNewFile(e.target.files?.[0] || null)} className="text-xs text-zinc-400" />
              <select value={newType} onChange={(e) => setNewType(e.target.value)} className="px-3 py-1.5 rounded-xl bg-white/10 text-xs">
                <option value="photo" className="bg-zinc-900">Photo</option>
                <option value="reel" className="bg-zinc-900">Reel</option>
              </select>
            </div>
            <button
              onClick={handlePublish}
              disabled={uploading}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold text-sm"
            >
              {uploading ? 'Uploading...' : 'Publish'}
            </button>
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
              <input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 px-3.5 py-2 rounded-2xl bg-white/5 border border-white/10 text-xs"
              />
              <button onClick={sendComment} className="px-4 py-2 rounded-2xl bg-amber-500 text-xs font-semibold">Send</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {editOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-[380px] bg-zinc-900 border border-white/10 rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">Edit Profile</h3>
              <button onClick={() => setEditOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <input value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="Display Name" className="w-full px-3.5 py-2 rounded-2xl bg-white/5 border border-white/10 text-sm" />
            <textarea rows="3" value={editBio} onChange={(e) => setEditBio(e.target.value)} placeholder="Bio" className="w-full px-3.5 py-2 rounded-2xl bg-white/5 border border-white/10 text-sm" />
            <button onClick={saveProfile} className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-sm font-semibold">Save</button>
          </div>
        </div>
      )}
    </div>
  );
}
