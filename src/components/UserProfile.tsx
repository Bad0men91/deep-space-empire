import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getFirebaseAuth, getDb } from '../lib/firebase';
import { 
  doc, getDoc, setDoc, updateDoc, collection, 
  query, where, getDocs, onSnapshot, addDoc, orderBy, 
  deleteDoc, arrayUnion, arrayRemove, increment, limit 
} from 'firebase/firestore';
import { User, Character, HoloNetWallPost, HoloNetComment } from '../types';
import { 
  User as UserIcon, Edit3, MessageSquare, Globe, 
  Shield, Sparkles, Heart, Send, Trash2, Image, 
  Check, X, ThumbsUp, Flame, Zap, Bot, Skull, 
  MapPin, Award, Users, Camera, Link2, ExternalLink,
  ChevronRight, Radio, Search
} from 'lucide-react';
import { playTerminalSound, playTerminalSfx } from '../lib/terminalAudio';
import { cleanAndFormatImageUrl } from '../lib/imageUtils';
import { GALAXY_PLANETS } from '../data/galaxyData';
import { formatFactionLabel } from '../lib/factions';
import DirectMessagesHub from './DirectMessagesHub';

const COVER_PRESETS = [
  { name: 'Aethelgard Prime Skyline', url: '' },
  { name: 'Veyron Abyss Dark Ruins', url: '' },
  { name: 'Deep Space Hyperspace', url: '' },
  { name: 'Dreadnought Cruiser Bridge', url: '' },
  { name: 'Veridia Theed Waters', url: '' },
  { name: 'Void Citadel Superstructure', url: '' },
  { name: 'Valdris Valdrium Foundry', url: '' },
  { name: 'Magnus-Gatto Prime Wilderness', url: '' }
];

const AVATAR_PRESETS = [
  { name: 'Aegis Warden', url: '' },
  { name: 'Obsidian Hunter', url: '' },
  { name: 'Valkyrian Valdrium', url: '' },
  { name: 'Starfighter Pilot', url: '' },
  { name: 'Holo-Cyber Operative', url: '' },
  { name: 'Shadow Smuggler', url: '' }
];

const FACTIONS = [
  'Independent', 'Deep Space Empire', 'Free Star Coalition', 'Aegis Order',
  'Obsidian Order', 'Obsidian Dominion', 'The Obsidian Hand',
  'Iron Vanguard', 'Starlight Concord', 'Bounty Hunter', 'Syndicate', 'Voss Consortium'
];

const THEME_COLORS = [
  { id: 'cyan', name: 'Cyan (Starlight Concord)', border: 'border-cyan-500', text: 'text-cyan-400', bg: 'bg-cyan-500' },
  { id: 'crimson', name: 'Crimson (Obsidian Order)', border: 'border-red-500', text: 'text-red-400', bg: 'bg-red-500' },
  { id: 'emerald', name: 'Emerald (Aegis Consular)', border: 'border-emerald-500', text: 'text-emerald-400', bg: 'bg-emerald-500' },
  { id: 'amber', name: 'Amber (Smuggler/Cartel)', border: 'border-amber-500', text: 'text-amber-400', bg: 'bg-amber-500' },
  { id: 'purple', name: 'Purple (Obsidian Hand)', border: 'border-purple-500', text: 'text-purple-400', bg: 'bg-purple-500' },
  { id: 'beskar', name: 'Valdrium Silver (Iron Vanguard)', border: 'border-slate-300', text: 'text-slate-200', bg: 'bg-slate-300' }
];

export default function UserProfile() {
  const { userId: paramUserId } = useParams<{ userId?: string }>();
  const navigate = useNavigate();
  const auth = getFirebaseAuth();
  const db = getDb();
  const currentUser = auth.currentUser;

  // Target User ID (defaults to current user if no param)
  const targetUserId = paramUserId || currentUser?.uid;
  const isOwnProfile = currentUser?.uid === targetUserId;

  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [wallPosts, setWallPosts] = useState<HoloNetWallPost[]>([]);
  const [activeTab, setActiveTab] = useState<'wall' | 'about' | 'characters' | 'directory'>('wall');
  const [loading, setLoading] = useState(true);

  // Edit Modal State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editHandle, setEditHandle] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editStatus, setEditStatus] = useState('');
  const [editHomeworld, setEditHomeworld] = useState('');
  const [editFaction, setEditFaction] = useState('Independent');
  const [editTitle, setEditTitle] = useState('');
  const [editRelationshipStatus, setEditRelationshipStatus] = useState('');
  const [editOocInfo, setEditOocInfo] = useState('');
  const [editDiscordTag, setEditDiscordTag] = useState('');
  const [editPhotoURL, setEditPhotoURL] = useState('');
  const [editCoverUrl, setEditCoverUrl] = useState('');
  const [editThemeColor, setEditThemeColor] = useState<'cyan' | 'crimson' | 'emerald' | 'amber' | 'purple' | 'beskar'>('cyan');

  // Wall Post Composer State
  const [newPostText, setNewPostText] = useState('');
  const [newPostImage, setNewPostImage] = useState('');
  const [newPostCategory, setNewPostCategory] = useState<'General' | 'Roleplay' | 'Trade' | 'Looking for Crew' | 'Lore' | 'OOC Comms' | 'Meme'>('General');
  const [showImageComposer, setShowImageComposer] = useState(false);
  const [isSubmittingPost, setIsSubmittingPost] = useState(false);

  // Comments State
  const [expandedCommentsPostId, setExpandedCommentsPostId] = useState<string | null>(null);
  const [commentsMap, setCommentsMap] = useState<Record<string, HoloNetComment[]>>({});
  const [commentInputText, setCommentInputText] = useState('');

  // DM Modal State
  const [showDirectMessages, setShowDirectMessages] = useState(false);
  const [dmTargetId, setDmTargetId] = useState<string | null>(null);

  // Load Profile User Data
  useEffect(() => {
    if (!targetUserId) return;
    setLoading(true);

    const unsubUser = onSnapshot(doc(db, 'users', targetUserId), (docSnap) => {
      if (docSnap.exists()) {
        const u = { id: docSnap.id, ...docSnap.data() } as User;
        setProfileUser(u);

        // Pre-fill edit form
        setEditDisplayName(u.displayName || currentUser?.displayName || 'Galactic Citizen');
        setEditHandle(u.handle || (u.displayName ? u.displayName.toLowerCase().replace(/[^a-z0-9_]/g, '_') : 'citizen'));
        setEditBio(u.bio || 'Citizen of the Galaxy. Traversing hyperspace and logging transmissions.');
        setEditStatus(u.status || 'Active on StarNet comms');
        setEditHomeworld(u.homeworld || 'Aethelgard Prime');
        setEditFaction(formatFactionLabel(u.faction));
        setEditTitle(u.title || 'StarNet Traveler');
        setEditRelationshipStatus(u.relationshipStatus || 'Solo Operative');
        setEditOocInfo(u.oocInfo || 'Available for roleplay scenes, fleet ops, or casual out-of-character chat!');
        setEditDiscordTag(u.discordTag || '');
        setEditPhotoURL(u.photoURL || currentUser?.photoURL || '');
        setEditCoverUrl(u.coverUrl || COVER_PRESETS[0].url);
        setEditThemeColor(u.themeColor || 'cyan');
      } else if (isOwnProfile && currentUser) {
        // Create initial profile if missing
        const initialUser: User = {
          id: currentUser.uid,
          email: currentUser.email || '',
          displayName: currentUser.displayName || 'Galactic Citizen',
          handle: currentUser.displayName ? currentUser.displayName.toLowerCase().replace(/[^a-z0-9_]/g, '_') : `citizen_${currentUser.uid.slice(0, 5)}`,
          photoURL: currentUser.photoURL || '',
          coverUrl: COVER_PRESETS[0].url,
          bio: 'Citizen of the Galaxy. Traversing hyperspace and logging transmissions.',
          status: 'Active on StarNet comms',
          homeworld: 'Aethelgard Prime',
          faction: 'Independent',
          title: 'StarNet Traveler',
          relationshipStatus: 'Solo Operative',
          oocInfo: 'Available for roleplay scenes, fleet ops, or casual out-of-character chat!',
          discordTag: '',
          themeColor: 'cyan',
          badges: ['StarNet Citizen', 'Hyperspace Traveler'],
          role: 'player',
          credits: 1000,
          createdAt: Date.now(),
          lastSeen: Date.now()
        };
        setDoc(doc(db, 'users', currentUser.uid), initialUser);
        setProfileUser(initialUser);
      }
      setLoading(false);
    });

    // Load Characters owned by this user
    const fetchCharacters = async () => {
      const q = query(collection(db, 'characters'), where('userId', '==', targetUserId));
      const snap = await getDocs(q);
      setCharacters(snap.docs.map(d => ({ id: d.id, ...d.data() } as Character)));
    };
    fetchCharacters();

    // Load Wall Posts (where targetUserId == this user, or authorId == this user)
    const qPosts = query(
      collection(db, 'holonet_wall_posts'),
      where('targetUserId', '==', targetUserId),
      orderBy('createdAt', 'desc')
    );

    const unsubPosts = onSnapshot(qPosts, (snap) => {
      const posts = snap.docs.map(d => ({ id: d.id, ...d.data() } as HoloNetWallPost));
      setWallPosts(posts);
    });

    return () => {
      unsubUser();
      unsubPosts();
    };
  }, [targetUserId, isOwnProfile, currentUser, db]);

  // Load comments for expanded post
  useEffect(() => {
    if (!expandedCommentsPostId) return;

    const q = query(
      collection(db, 'holonet_comments'),
      where('postId', '==', expandedCommentsPostId),
      orderBy('createdAt', 'asc')
    );

    const unsub = onSnapshot(q, (snap) => {
      const comments = snap.docs.map(d => ({ id: d.id, ...d.data() } as HoloNetComment));
      setCommentsMap(prev => ({ ...prev, [expandedCommentsPostId]: comments }));
    });

    return () => unsub();
  }, [expandedCommentsPostId, db]);

  // Handle Direct Device Image Upload (Base64 Data URL)
  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'avatar' | 'cover' | 'post') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      if (target === 'avatar') setEditPhotoURL(dataUrl);
      else if (target === 'cover') setEditCoverUrl(dataUrl);
      else if (target === 'post') setNewPostImage(dataUrl);
      playTerminalSfx('confirm');
    };
    reader.readAsDataURL(file);
  };

  // Save Profile Changes
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    try {
      const cleanHandle = editHandle.toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 20);
      const cleanedAvatar = cleanAndFormatImageUrl(editPhotoURL);
      const cleanedCover = cleanAndFormatImageUrl(editCoverUrl);

      const updateData: Partial<User> = {
        displayName: editDisplayName.trim() || 'Galactic Citizen',
        handle: cleanHandle || 'citizen',
        bio: editBio.trim(),
        status: editStatus.trim() || 'Active on StarNet comms',
        homeworld: editHomeworld.trim() || 'Aethelgard Prime',
        faction: editFaction as any,
        title: editTitle.trim(),
        relationshipStatus: editRelationshipStatus.trim(),
        oocInfo: editOocInfo.trim(),
        discordTag: editDiscordTag.trim(),
        photoURL: cleanedAvatar || '',
        coverUrl: cleanedCover || COVER_PRESETS[0].url,
        themeColor: editThemeColor,
        lastSeen: Date.now()
      };

      await updateDoc(doc(db, 'users', currentUser.uid), updateData);
      setIsEditingProfile(false);
      playTerminalSfx('confirm');
    } catch (err) {
      console.error("Failed to update profile:", err);
      playTerminalSound('warning', 0.5);
    }
  };

  // Submit Wall Post
  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || (!newPostText.trim() && !newPostImage.trim())) return;

    setIsSubmittingPost(true);
    try {
      const myUserDoc = await getDoc(doc(db, 'users', currentUser.uid));
      const myData = myUserDoc.data() || {};
      const authorName = myData.displayName || currentUser.displayName || 'Galactic Citizen';
      const authorHandle = myData.handle || 'citizen';
      const authorAvatar = cleanAndFormatImageUrl(myData.photoURL || currentUser.photoURL || '');

      const newPost: Omit<HoloNetWallPost, 'id'> = {
        authorId: currentUser.uid,
        authorName,
        authorHandle,
        authorAvatar,
        targetUserId: targetUserId || currentUser.uid,
        targetUserName: profileUser?.displayName || 'Galactic Citizen',
        content: newPostText.trim(),
        imageUrl: newPostImage.trim() ? cleanAndFormatImageUrl(newPostImage.trim()) : undefined,
        category: newPostCategory,
        reactions: {},
        commentsCount: 0,
        createdAt: Date.now()
      };

      await addDoc(collection(db, 'holonet_wall_posts'), newPost);

      // If posting on someone else's wall, notify them!
      if (!isOwnProfile && targetUserId) {
        await addDoc(collection(db, 'notifications'), {
          userId: targetUserId,
          title: 'StarNet Wall Post',
          message: `${authorName} posted on your Deep Space Empire StarNet Profile wall!`,
          read: false,
          createdAt: Date.now()
        });
      }

      setNewPostText('');
      setNewPostImage('');
      setShowImageComposer(false);
      playTerminalSound('chime', 0.7);
    } catch (err) {
      console.error("Failed to publish wall post:", err);
      playTerminalSound('warning', 0.5);
    } finally {
      setIsSubmittingPost(false);
    }
  };

  // Toggle Reaction on Wall Post
  const handleToggleReaction = async (postId: string, reactionType: string) => {
    if (!currentUser) return;
    const postRef = doc(db, 'holonet_wall_posts', postId);
    const post = wallPosts.find(p => p.id === postId);
    if (!post) return;

    const currentReactions = post.reactions || {};
    const usersWhoReacted = currentReactions[reactionType] || [];
    const hasReacted = usersWhoReacted.includes(currentUser.uid);

    let updatedUsers = hasReacted
      ? usersWhoReacted.filter(id => id !== currentUser.uid)
      : [...usersWhoReacted, currentUser.uid];

    try {
      await updateDoc(postRef, {
        [`reactions.${reactionType}`]: updatedUsers
      });
      playTerminalSfx('click');
    } catch (err) {
      console.error("Failed to toggle reaction:", err);
    }
  };

  // Submit Comment on Post
  const handleAddComment = async (postId: string) => {
    if (!currentUser || !commentInputText.trim()) return;

    try {
      const myUserDoc = await getDoc(doc(db, 'users', currentUser.uid));
      const myData = myUserDoc.data() || {};

      const commentData: Omit<HoloNetComment, 'id'> = {
        postId,
        authorId: currentUser.uid,
        authorName: myData.displayName || currentUser.displayName || 'Galactic Citizen',
        authorHandle: myData.handle || 'citizen',
        authorAvatar: myData.photoURL || currentUser.photoURL || '',
        text: commentInputText.trim(),
        createdAt: Date.now()
      };

      await addDoc(collection(db, 'holonet_comments'), commentData);
      await updateDoc(doc(db, 'holonet_wall_posts', postId), {
        commentsCount: increment(1)
      });

      setCommentInputText('');
      playTerminalSfx('click');
    } catch (err) {
      console.error("Failed to add comment:", err);
    }
  };

  // Delete Wall Post
  const handleDeletePost = async (postId: string) => {
    try {
      await deleteDoc(doc(db, 'holonet_wall_posts', postId));
      playTerminalSfx('click');
    } catch (err) {
      console.error("Failed to delete post:", err);
    }
  };

  const getThemeClass = () => {
    const theme = profileUser?.themeColor || 'cyan';
    switch (theme) {
      case 'crimson': return { border: 'border-red-500', text: 'text-red-400', bg: 'bg-red-500', glow: 'shadow-red-500/20' };
      case 'emerald': return { border: 'border-emerald-500', text: 'text-emerald-400', bg: 'bg-emerald-500', glow: 'shadow-emerald-500/20' };
      case 'amber': return { border: 'border-amber-500', text: 'text-amber-400', bg: 'bg-amber-500', glow: 'shadow-amber-500/20' };
      case 'purple': return { border: 'border-purple-500', text: 'text-purple-400', bg: 'bg-purple-500', glow: 'shadow-purple-500/20' };
      case 'beskar': return { border: 'border-slate-300', text: 'text-slate-200', bg: 'bg-slate-300', glow: 'shadow-slate-300/20' };
      default: return { border: 'border-cyan-500', text: 'text-cyan-400', bg: 'bg-cyan-500', glow: 'shadow-cyan-500/20' };
    }
  };

  const themeStyle = getThemeClass();

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full border-2 border-[var(--color-primary)] border-t-transparent animate-spin"></div>
          <span className="text-xs font-mono uppercase tracking-widest text-[var(--color-primary)]">
            Deciphering StarNet Citizen Identity...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* 1. STAR WARS FACEBOOK COVER BANNER & PROFILE HEADER */}
      <div className="bg-[#05070a] border border-[var(--color-border)] rounded-2xl overflow-hidden shadow-2xl relative">
        {/* Cover Photo */}
        <div className="h-48 md:h-72 w-full relative bg-slate-900 overflow-hidden">
          <img 
            src={(profileUser?.coverUrl || COVER_PRESETS[0].url) || undefined} 
            alt="StarNet Cover" 
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#05070a] via-transparent to-black/30"></div>

          {/* Quick Edit Cover Button (Owner only) */}
          {isOwnProfile && (
            <button
              onClick={() => setIsEditingProfile(true)}
              className="absolute top-4 right-4 bg-black/70 hover:bg-black text-white px-3 py-1.5 rounded-lg border border-white/20 text-xs font-mono font-bold flex items-center gap-1.5 backdrop-blur-md transition cursor-pointer"
            >
              <Camera size={14} /> Customize Holo-Cover
            </button>
          )}

          {/* Planetary Homeworld Badge */}
          <div className="absolute bottom-4 right-4 bg-black/80 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 flex items-center gap-2 text-xs font-mono text-slate-300">
            <MapPin size={12} className={themeStyle.text} />
            <span>Homeworld: <strong className="text-white">{profileUser?.homeworld || 'Aethelgard Prime'}</strong></span>
          </div>
        </div>

        {/* Profile Info Bar */}
        <div className="px-6 pb-6 pt-0 relative flex flex-col md:flex-row items-start md:items-end justify-between gap-4 -mt-16 md:-mt-20">
          
          {/* Avatar & Core Bio */}
          <div className="flex flex-col md:flex-row items-start md:items-end gap-4 z-10">
            {/* Avatar with Status Ring */}
            <div className="relative">
              <div className={`w-28 h-28 md:w-36 md:h-36 rounded-2xl bg-[#05070a] border-4 ${themeStyle.border} overflow-hidden shadow-2xl flex items-center justify-center relative group`}>
                {profileUser?.photoURL ? (
                  <img 
                    src={(profileUser.photoURL) || undefined} 
                    alt={profileUser.displayName} 
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <UserIcon size={56} className="text-slate-500" />
                )}
                {isOwnProfile && (
                  <button
                    onClick={() => setIsEditingProfile(true)}
                    className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white text-[10px] font-mono font-bold transition gap-1 cursor-pointer"
                  >
                    <Edit3 size={16} /> Edit Photo
                  </button>
                )}
              </div>
              <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-black flex items-center justify-center text-[10px] text-black font-bold shadow-lg" title="Online on StarNet">
                ✓
              </span>
            </div>

            {/* Name, Handle, Title & Status */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl md:text-3xl font-black text-white tracking-wide uppercase font-mono">
                  {profileUser?.displayName || profileUser?.email?.split('@')[0] || 'Galactic Citizen'}
                </h1>
                {profileUser?.role === 'admin' && (
                  <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-red-500/20 text-red-400 border border-red-500/40 rounded uppercase">
                    Admin
                  </span>
                )}
                <span className={`px-2 py-0.5 text-[10px] font-mono font-bold bg-cyan-500/15 ${themeStyle.text} border border-cyan-500/30 rounded uppercase`}>
                  {formatFactionLabel(profileUser?.faction)}
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs font-mono text-slate-400 flex-wrap">
                <span className="text-[var(--color-primary)] font-bold">@{profileUser?.handle || 'citizen'}</span>
                <span>•</span>
                <span>{profileUser?.title || 'StarNet Traveler'}</span>
                {profileUser?.relationshipStatus && (
                  <>
                    <span>•</span>
                    <span className="text-pink-400 flex items-center gap-1">
                      <Heart size={12} className="fill-pink-400" /> {profileUser.relationshipStatus}
                    </span>
                  </>
                )}
              </div>

              {/* Status Message / "What's on your comms datapad?" */}
              {profileUser?.status && (
                <div className="pt-1.5 flex items-center gap-2 text-xs font-sans text-slate-200">
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider">
                    TRANSMISSION
                  </span>
                  <span className="italic opacity-90">"{profileUser.status}"</span>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 w-full md:w-auto shrink-0 pt-2 md:pt-0">
            {isOwnProfile ? (
              <button
                onClick={() => setIsEditingProfile(true)}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-mono font-bold text-xs uppercase tracking-wider border border-slate-700 transition cursor-pointer"
              >
                <Edit3 size={14} className={themeStyle.text} /> Edit Holo-Profile
              </button>
            ) : (
              <button
                onClick={() => {
                  setDmTargetId(targetUserId || null);
                  setShowDirectMessages(true);
                  playTerminalSfx('select');
                }}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-mono font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/20 transition cursor-pointer"
              >
                <MessageSquare size={14} /> Send Direct Message (OOC)
              </button>
            )}

            <button
              onClick={() => {
                setShowDirectMessages(true);
                setDmTargetId(isOwnProfile ? null : targetUserId || null);
                playTerminalSfx('click');
              }}
              className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white font-mono text-xs font-bold transition flex items-center gap-2 cursor-pointer"
              title="Open StarNet Comms"
            >
              <Radio size={14} className="text-cyan-400 animate-pulse" /> Comms Hub
            </button>
          </div>
        </div>

        {/* Profile Navigation Tabs */}
        <div className="border-t border-slate-800/80 bg-slate-950/60 px-6 flex items-center gap-2 md:gap-6 overflow-x-auto">
          {[
            { id: 'wall', label: 'StarNet Wall & Feed', icon: Globe },
            { id: 'about', label: 'About & Holo-ID', icon: UserIcon },
            { id: 'characters', label: `Characters (${characters.length})`, icon: Shield },
            { id: 'directory', label: 'Galactic Citizens', icon: Users }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                playTerminalSfx('click');
              }}
              className={`flex items-center gap-2 py-3.5 px-2 border-b-2 font-mono text-xs font-bold uppercase tracking-wider transition whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? `${themeStyle.border} ${themeStyle.text}`
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <tab.icon size={14} /> {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. TAB CONTENTS */}
      {activeTab === 'wall' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Quick Intro & Badges */}
          <div className="space-y-6">
            {/* Quick Intro Card */}
            <div className="bg-[#05070a] border border-slate-800/80 rounded-2xl p-5 space-y-4">
              <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <Sparkles size={14} className={themeStyle.text} /> Galactic Citizen Dossier
              </h3>

              <p className="text-xs text-slate-300 font-sans leading-relaxed">
                {profileUser?.bio || 'No public StarNet bio recorded for this citizen.'}
              </p>

              <div className="space-y-2 text-xs font-mono text-slate-300 border-t border-slate-800/80 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Allegiance:</span>
                  <span className="font-bold text-white">{formatFactionLabel(profileUser?.faction)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Sector Origin:</span>
                  <span className="font-bold text-white">{profileUser?.homeworld || 'Aethelgard Prime'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Registered Credits:</span>
                  <span className="font-bold text-amber-400">{profileUser?.credits?.toLocaleString() || 1000} ‡</span>
                </div>
                {profileUser?.discordTag && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Discord OOC:</span>
                    <span className="font-bold text-indigo-400">{profileUser.discordTag}</span>
                  </div>
                )}
              </div>

              {/* Accolade Badges */}
              <div className="border-t border-slate-800/80 pt-3">
                <span className="text-[10px] font-mono text-slate-500 uppercase block mb-2">Holo-Accolades:</span>
                <div className="flex flex-wrap gap-1.5">
                  {(profileUser?.badges || ['StarNet Citizen', 'Hyperspace Traveler']).map((badge, idx) => (
                    <span key={idx} className="px-2 py-1 bg-slate-900 border border-slate-700 text-slate-200 text-[10px] font-mono rounded flex items-center gap-1">
                      <Award size={10} className="text-amber-400" /> {badge}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Characters Card */}
            <div className="bg-[#05070a] border border-slate-800/80 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                  <Shield size={14} className={themeStyle.text} /> Active Personas ({characters.length})
                </h3>
                <button
                  onClick={() => setActiveTab('characters')}
                  className="text-[10px] font-mono text-[var(--color-primary)] hover:underline"
                >
                  View All
                </button>
              </div>

              <div className="space-y-2">
                {characters.slice(0, 3).map(char => (
                  <Link
                    key={char.id}
                    to={`/character/${char.id}`}
                    className="flex items-center gap-3 p-2 rounded-xl bg-slate-900/60 hover:bg-slate-800 border border-slate-800/60 transition group"
                  >
                    <div className="w-10 h-10 rounded-lg bg-slate-800 overflow-hidden shrink-0 border border-slate-700">
                      {char.imageUrl ? (
                        <img src={(char.imageUrl) || undefined} alt={char.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      ) : (
                        <UserIcon size={16} className="text-slate-500 m-auto mt-2.5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-white truncate group-hover:text-cyan-400 transition">
                        {char.name}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 truncate">
                        Lv.{char.level || 1} • {formatFactionLabel(char.faction)}
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-slate-500 group-hover:text-white transition" />
                  </Link>
                ))}
                {characters.length === 0 && (
                  <div className="text-center py-4 text-xs font-mono text-slate-500">
                    No characters created yet.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right 2 Columns: Star Wars Facebook Wall Composer & Feed */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Post Composer ("Transmit to HoloNet Wall") */}
            <div className="bg-[#05070a] border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 overflow-hidden shrink-0">
                  {currentUser?.photoURL ? (
                    <img src={(currentUser.photoURL) || undefined} alt="Avatar" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  ) : (
                    <UserIcon size={20} className="text-slate-400 m-auto mt-2" />
                  )}
                </div>
                <div className="flex-1">
                  <span className="text-xs font-mono font-bold text-slate-200">
                    {isOwnProfile ? "What's on your comms datapad?" : `Write on ${profileUser?.displayName || 'Citizen'}'s StarNet Wall...`}
                  </span>
                </div>
              </div>

              <form onSubmit={handleCreatePost} className="space-y-3">
                <textarea
                  value={newPostText}
                  onChange={(e) => setNewPostText(e.target.value)}
                  placeholder="Transmit your roleplay log, galactic news, fleet callout, trade offer, or OOC thoughts to the StarNet..."
                  rows={3}
                  className="w-full bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 font-sans resize-none"
                />

                {showImageComposer && (
                  <div className="flex items-center gap-2 bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                    <Image size={16} className="text-cyan-400 shrink-0" />
                    <input
                      type="text"
                      placeholder="Paste Image / Holo-Photo URL..."
                      value={newPostImage}
                      onChange={(e) => setNewPostImage(e.target.value)}
                      className="flex-1 bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => { setShowImageComposer(false); setNewPostImage(''); }}
                      className="text-slate-400 hover:text-white"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                {/* Category Tags & Actions */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setShowImageComposer(!showImageComposer)}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-mono transition cursor-pointer ${
                        showImageComposer ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40' : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      <Image size={14} /> Attach Holo-Photo
                    </button>

                    <select
                      value={newPostCategory}
                      onChange={(e) => setNewPostCategory(e.target.value as any)}
                      className="bg-slate-900 border border-slate-800 text-slate-300 text-xs font-mono px-3 py-1.5 rounded-lg outline-none"
                    >
                      <option value="General">#General</option>
                      <option value="Roleplay">#Roleplay Scene</option>
                      <option value="Looking for Crew">#Looking for Crew</option>
                      <option value="Trade">#Trade / Market</option>
                      <option value="Lore">#Galactic Lore</option>
                      <option value="OOC Comms">#OOC Comms</option>
                      <option value="Meme">#Galactic Meme</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingPost || (!newPostText.trim() && !newPostImage.trim())}
                    className="flex items-center justify-center gap-2 px-6 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-mono font-bold text-xs uppercase tracking-wider transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-lg shadow-cyan-500/20"
                  >
                    <Send size={14} /> {isSubmittingPost ? 'Broadcasting...' : 'Broadcast'}
                  </button>
                </div>
              </form>
            </div>

            {/* HoloNet Wall Posts Feed */}
            <div className="space-y-4">
              {wallPosts.map(post => {
                const totalReactions = Object.values(post.reactions || {}).reduce((acc, arr) => acc + arr.length, 0);
                const isMyPost = post.authorId === currentUser?.uid;
                const isWallOwner = targetUserId === currentUser?.uid;
                const canDelete = isMyPost || isWallOwner;
                const comments = commentsMap[post.id] || [];
                const isCommentsOpen = expandedCommentsPostId === post.id;

                return (
                  <div key={post.id} className="bg-[#05070a] border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
                    
                    {/* Post Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Link to={`/profile/${post.authorId}`} className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 overflow-hidden shrink-0 flex items-center justify-center">
                          {post.authorAvatar ? (
                            <img src={(post.authorAvatar) || undefined} alt={post.authorName} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                          ) : (
                            <UserIcon size={18} className="text-slate-400" />
                          )}
                        </Link>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <Link to={`/profile/${post.authorId}`} className="text-xs font-bold text-white hover:text-cyan-400 transition font-mono">
                              {post.authorName}
                            </Link>
                            <span className="text-[10px] font-mono text-[var(--color-primary)]">
                              @{post.authorHandle}
                            </span>
                            {post.category && (
                              <span className="px-2 py-0.2 text-[9px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 rounded">
                                #{post.category}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] font-mono text-slate-500">
                            {new Date(post.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {canDelete && (
                        <button
                          onClick={() => handleDeletePost(post.id)}
                          className="text-slate-500 hover:text-red-400 p-1 rounded transition"
                          title="Delete transmission"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>

                    {/* Post Content */}
                    <div className="text-xs text-slate-200 font-sans leading-relaxed whitespace-pre-wrap">
                      {post.content}
                    </div>

                    {/* Post Image Attachment */}
                    {post.imageUrl && (
                      <div className="rounded-xl overflow-hidden border border-slate-800 max-h-96">
                        <img src={(post.imageUrl) || undefined} alt="Holo transmission" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      </div>
                    )}

                    {/* Reactions & Comments Bar */}
                    <div className="border-t border-slate-800/80 pt-3 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
                      
                      {/* Star Wars Reactions */}
                      <div className="flex items-center gap-1 flex-wrap">
                        {[
                          { type: 'beskar', label: 'Valdrium', icon: ThumbsUp, color: 'text-slate-300 hover:text-cyan-400' },
                          { type: 'force', label: 'Aether Bond', icon: Heart, color: 'text-pink-400' },
                          { type: 'blaster', label: 'Fire', icon: Flame, color: 'text-amber-400' },
                          { type: 'lightning', label: 'Obsidian', icon: Zap, color: 'text-purple-400' },
                          { type: 'droid', label: 'Synth-Unit', icon: Bot, color: 'text-blue-400' },
                          { type: 'carbonite', label: 'Freeze', icon: Skull, color: 'text-red-400' }
                        ].map(rx => {
                          const count = (post.reactions?.[rx.type] || []).length;
                          const hasReacted = currentUser && (post.reactions?.[rx.type] || []).includes(currentUser.uid);

                          return (
                            <button
                              key={rx.type}
                              onClick={() => handleToggleReaction(post.id, rx.type)}
                              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] transition cursor-pointer ${
                                hasReacted 
                                  ? 'bg-cyan-500/20 text-white border-cyan-500/50 shadow-sm' 
                                  : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-white'
                              }`}
                              title={rx.label}
                            >
                              <rx.icon size={12} className={hasReacted ? rx.color : ''} />
                              {count > 0 && <span>{count}</span>}
                            </button>
                          );
                        })}
                      </div>

                      {/* Comments Toggle Button */}
                      <button
                        onClick={() => {
                          setExpandedCommentsPostId(isCommentsOpen ? null : post.id);
                          playTerminalSfx('click');
                        }}
                        className="flex items-center gap-1.5 text-slate-400 hover:text-white text-xs font-mono transition cursor-pointer"
                      >
                        <MessageSquare size={14} />
                        <span>{post.commentsCount || comments.length || 0} Replies</span>
                      </button>
                    </div>

                    {/* Comments Section */}
                    {isCommentsOpen && (
                      <div className="border-t border-slate-800/80 pt-3 space-y-3 bg-slate-950/40 -mx-5 -mb-5 p-5 rounded-b-2xl">
                        
                        {/* List Comments */}
                        <div className="space-y-2.5 max-h-60 overflow-y-auto">
                          {comments.map(c => (
                            <div key={c.id} className="flex items-start gap-2.5 text-xs">
                              <Link to={`/profile/${c.authorId}`} className="w-7 h-7 rounded-full bg-slate-800 overflow-hidden shrink-0 mt-0.5 border border-slate-700">
                                {c.authorAvatar ? (
                                  <img src={(c.authorAvatar) || undefined} alt={c.authorName} className="w-full h-full object-cover" />
                                ) : (
                                  <UserIcon size={12} className="text-slate-400 m-auto mt-1.5" />
                                )}
                              </Link>
                              <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-2.5 space-y-1">
                                <div className="flex items-center justify-between">
                                  <Link to={`/profile/${c.authorId}`} className="font-bold text-white hover:text-cyan-400 font-mono text-[11px]">
                                    {c.authorName}
                                  </Link>
                                  <span className="text-[9px] font-mono text-slate-500">
                                    {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                </div>
                                <p className="text-slate-300 font-sans text-xs">{c.text}</p>
                              </div>
                            </div>
                          ))}
                          {comments.length === 0 && (
                            <div className="text-center py-2 text-[10px] font-mono text-slate-500">
                              No comms replies yet. Be the first to reply!
                            </div>
                          )}
                        </div>

                        {/* Comment Input */}
                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="text"
                            placeholder="Write a StarNet reply..."
                            value={commentInputText}
                            onChange={(e) => setCommentInputText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleAddComment(post.id);
                            }}
                            className="flex-1 bg-slate-900 border border-slate-800 text-xs text-white px-3 py-2 rounded-xl focus:outline-none focus:border-cyan-500 font-sans"
                          />
                          <button
                            onClick={() => handleAddComment(post.id)}
                            disabled={!commentInputText.trim()}
                            className="px-4 py-2 bg-cyan-500 text-slate-950 font-mono font-bold text-xs rounded-xl hover:bg-white transition disabled:opacity-40"
                          >
                            Reply
                          </button>
                        </div>
                      </div>
                    )}

                  </div>
                );
              })}

              {wallPosts.length === 0 && (
                <div className="p-12 text-center bg-[#05070a] border border-slate-800 rounded-2xl space-y-3">
                  <Globe size={36} className="mx-auto text-slate-600" />
                  <h4 className="text-sm font-mono font-bold text-white uppercase tracking-wider">
                    StarNet Wall is Empty
                  </h4>
                  <p className="text-xs font-mono text-slate-400 max-w-sm mx-auto">
                    {isOwnProfile ? "Broadcast your first transmission to establish your StarNet presence!" : "Leave a transmission on this citizen's wall to start interacting."}
                  </p>
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* 3. ABOUT & HOLO-ID TAB */}
      {activeTab === 'about' && (
        <div className="bg-[#05070a] border border-slate-800 rounded-2xl p-6 md:p-8 space-y-8 shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-black text-white uppercase font-mono tracking-wider flex items-center gap-2">
                <UserIcon size={18} className={themeStyle.text} /> Deep Space Empire StarNet Identity & Out-Of-Character Dossier
              </h2>
              <p className="text-xs font-mono text-slate-400 mt-0.5">
                Public citizen registry and roleplay preferences.
              </p>
            </div>
            {isOwnProfile && (
              <button
                onClick={() => setIsEditingProfile(true)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-mono text-xs font-bold uppercase transition"
              >
                Edit Dossier
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Left: General Info */}
            <div className="space-y-4">
              <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-cyan-400">
                // Citizen Registry
              </h3>

              <div className="space-y-3 font-mono text-xs">
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Display Name:</span>
                  <span className="font-bold text-white">{profileUser?.displayName}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">StarNet Handle:</span>
                  <span className="font-bold text-cyan-400">@{profileUser?.handle}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Homeworld System:</span>
                  <span className="font-bold text-white">{profileUser?.homeworld || 'Aethelgard Prime'}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Primary Faction:</span>
                  <span className="font-bold text-white">{formatFactionLabel(profileUser?.faction)}</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Social Status:</span>
                  <span className="font-bold text-pink-400">{profileUser?.relationshipStatus || 'Solo Operative'}</span>
                </div>
              </div>
            </div>

            {/* Right: OOC Preferences & Roleplay Notes */}
            <div className="space-y-4">
              <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-cyan-400">
                // Out-Of-Character (OOC) Rules & Contact
              </h3>

              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
                <div className="text-[10px] font-mono uppercase text-slate-400">Roleplay Style & Notes:</div>
                <p className="text-xs text-slate-200 font-sans leading-relaxed whitespace-pre-wrap">
                  {profileUser?.oocInfo || 'No specific out-of-character preferences specified. Open to roleplay interactions!'}
                </p>
              </div>

              {profileUser?.discordTag && (
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex justify-between items-center font-mono text-xs">
                  <span className="text-slate-400">Discord Comms:</span>
                  <span className="font-bold text-indigo-400">{profileUser.discordTag}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4. CHARACTERS SHOWCASE TAB */}
      {activeTab === 'characters' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-mono font-bold text-white uppercase tracking-wider">
              Linked Character Personas ({characters.length})
            </h2>
            {isOwnProfile && (
              <Link
                to="/create-character"
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-white text-slate-950 font-mono font-bold text-xs uppercase tracking-wider transition"
              >
                + Forge New Persona
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {characters.map(char => (
              <div key={char.id} className="bg-[#05070a] border border-slate-800 rounded-2xl overflow-hidden p-5 space-y-4 shadow-xl hover:border-cyan-500/50 transition">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-slate-800 border border-slate-700 overflow-hidden shrink-0">
                    {char.imageUrl ? (
                      <img src={(char.imageUrl) || undefined} alt={char.name} className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon size={32} className="text-slate-500 m-auto mt-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-white truncate font-mono">{char.name}</h3>
                    <div className="text-[10px] font-mono text-cyan-400">{formatFactionLabel(char.faction)}</div>
                    <div className="text-[10px] font-mono text-slate-400">Level {char.level || 1} • {char.credits?.toLocaleString() || 0} ‡</div>
                  </div>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2 font-sans">
                  {char.bio || 'No background logs entered.'}
                </p>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-500">Current: {char.currentPlanet || 'Aethelgard Prime'}</span>
                  <Link
                    to={`/character/${char.id}`}
                    className="text-xs font-mono font-bold text-cyan-400 hover:underline flex items-center gap-1"
                  >
                    Dossier <ChevronRight size={12} />
                  </Link>
                </div>
              </div>
            ))}

            {characters.length === 0 && (
              <div className="col-span-full p-12 text-center bg-[#05070a] border border-slate-800 rounded-2xl">
                <Shield size={36} className="mx-auto text-slate-600 mb-2" />
                <h4 className="text-sm font-mono font-bold text-white uppercase">No Personas Found</h4>
                <p className="text-xs font-mono text-slate-400 mt-1">This user has not established any active galactic personas.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. GALACTIC CITIZENS DIRECTORY TAB */}
      {activeTab === 'directory' && (
        <GalacticCitizensDirectory currentUserId={currentUser?.uid} onOpenDm={(uid) => {
          setDmTargetId(uid);
          setShowDirectMessages(true);
        }} />
      )}

      {/* EDIT PROFILE MODAL */}
      {isEditingProfile && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#080c14] border border-cyan-500/50 rounded-2xl w-full max-w-2xl p-6 md:p-8 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-black text-white uppercase font-mono tracking-wider flex items-center gap-2">
                  <Edit3 size={18} className="text-cyan-400" /> Customize Deep Space Empire Holo-Profile
                </h2>
                <p className="text-xs font-mono text-slate-400">Modify your Deep Space Empire Facebook appearance & OOC dossier.</p>
              </div>
              <button
                onClick={() => setIsEditingProfile(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-5 text-xs font-mono">
              
              {/* Cover Photo Selection */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-slate-300 font-bold uppercase block">Holo-Cover Banner Preset:</label>
                  <label className="text-[10px] text-cyan-400 font-bold uppercase cursor-pointer hover:underline flex items-center gap-1">
                    <Camera size={12} /> Upload Banner File
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageFileUpload(e, 'cover')}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {COVER_PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setEditCoverUrl(preset.url)}
                      className={`h-16 rounded-lg overflow-hidden border relative group text-left ${editCoverUrl === preset.url ? 'border-cyan-400 ring-2 ring-cyan-500/30' : 'border-slate-800 opacity-60 hover:opacity-100'}`}
                    >
                      <img src={(preset.url) || undefined} alt={preset.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/50 p-1 flex items-end">
                        <span className="text-[8px] text-white font-bold truncate">{preset.name}</span>
                      </div>
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  placeholder="Or paste custom Cover Image URL (Google AI, web, etc.)..."
                  value={editCoverUrl}
                  onChange={(e) => setEditCoverUrl(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Avatar Photo Section with Live Preview & File Upload */}
              <div className="space-y-3 p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="flex items-center justify-between">
                  <label className="text-slate-300 font-bold uppercase block text-xs">
                    Avatar Photo & Holo-Portrait:
                  </label>
                  <label className="px-2.5 py-1 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[10px] font-bold uppercase cursor-pointer hover:bg-cyan-500 hover:text-black transition flex items-center gap-1">
                    <Camera size={12} /> Upload from Device / Gallery
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageFileUpload(e, 'avatar')}
                    />
                  </label>
                </div>

                <div className="flex items-center gap-4">
                  {/* Live Avatar Preview */}
                  <div className="w-16 h-16 rounded-2xl bg-slate-950 border-2 border-cyan-500 overflow-hidden shrink-0 flex items-center justify-center shadow-lg relative">
                    {editPhotoURL ? (
                      <img 
                        src={(editPhotoURL) || undefined} 
                        alt="Preview" 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <UserIcon size={24} className="text-slate-500" />
                    )}
                  </div>

                  <div className="flex-1 space-y-1">
                    <span className="text-[10px] text-slate-400 font-mono block">
                      Paste any Google AI image URL, Google avatar, or upload directly:
                    </span>
                    <input
                      type="text"
                      placeholder="Paste Image URL (Google AI, Discord, Imgur, etc.)..."
                      value={editPhotoURL}
                      onChange={(e) => setEditPhotoURL(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500 text-xs font-mono"
                    />
                  </div>
                </div>

                {/* Avatar Presets Grid */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] text-slate-400 font-mono block uppercase tracking-wider">
                    Or select a Deep Space Empire Persona Preset:
                  </span>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {AVATAR_PRESETS.map((av, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setEditPhotoURL(av.url);
                          playTerminalSfx('click');
                        }}
                        className={`p-1 rounded-xl border flex flex-col items-center gap-1 transition ${
                          editPhotoURL === av.url ? 'border-cyan-400 bg-cyan-500/10' : 'border-slate-800 hover:border-slate-700 bg-slate-950'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-700">
                          <img src={(av.url) || undefined} alt={av.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        </div>
                        <span className="text-[8px] font-mono text-slate-300 truncate w-full text-center">{av.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Display Name & Handle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-300 font-bold uppercase block">Display Name:</label>
                  <input
                    type="text"
                    required
                    value={editDisplayName}
                    onChange={(e) => setEditDisplayName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-300 font-bold uppercase block">StarNet Handle (@):</label>
                  <input
                    type="text"
                    required
                    value={editHandle}
                    onChange={(e) => setEditHandle(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-cyan-400 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              {/* Status Message */}
              <div className="space-y-1">
                <label className="text-slate-300 font-bold uppercase block">Holo-Comms Status Tagline:</label>
                <input
                  type="text"
                  placeholder="e.g. Traversing Outer Rim / Trading on Neon Spire / Open for DMs"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Homeworld & Faction */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-300 font-bold uppercase block">Homeworld ({GALAXY_PLANETS.length} Worlds):</label>
                  <input
                    type="text"
                    list="profile-homeworlds-list"
                    placeholder="e.g. Aethelgard Prime / Valdris / Kryllia Prime..."
                    value={editHomeworld}
                    onChange={(e) => setEditHomeworld(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500"
                  />
                  <datalist id="profile-homeworlds-list">
                    {GALAXY_PLANETS.map(p => (
                      <option key={p.id} value={`${p.name} (${p.sector})`} />
                    ))}
                  </datalist>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-300 font-bold uppercase block">Primary Faction Allegiance:</label>
                  <select
                    value={editFaction}
                    onChange={(e) => setEditFaction(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500"
                  >
                    {FACTIONS.map(f => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Relationship Status & Discord Tag */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-slate-300 font-bold uppercase block">Holo-Bond / Relationship Status:</label>
                  <input
                    type="text"
                    placeholder="e.g. Master & Apprentice / Syndicate Partner / Solo Operative"
                    value={editRelationshipStatus}
                    onChange={(e) => setEditRelationshipStatus(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-300 font-bold uppercase block">Discord Handle (OOC Comms):</label>
                  <input
                    type="text"
                    placeholder="e.g. username#1234 or @username"
                    value={editDiscordTag}
                    onChange={(e) => setEditDiscordTag(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-indigo-400 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              {/* Theme Accent */}
              <div className="space-y-2">
                <label className="text-slate-300 font-bold uppercase block">Profile Theme Color Accent:</label>
                <div className="flex gap-3 flex-wrap">
                  {THEME_COLORS.map(tc => (
                    <button
                      key={tc.id}
                      type="button"
                      onClick={() => setEditThemeColor(tc.id as any)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-mono flex items-center gap-1.5 transition ${editThemeColor === tc.id ? `${tc.border} bg-slate-900 text-white` : 'border-slate-800 text-slate-500 hover:text-slate-300'}`}
                    >
                      <span className={`w-3 h-3 rounded-full ${tc.bg}`}></span>
                      {tc.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bio */}
              <div className="space-y-1">
                <label className="text-slate-300 font-bold uppercase block">About You / Citizen Bio:</label>
                <textarea
                  rows={3}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500 font-sans"
                />
              </div>

              {/* OOC Notes */}
              <div className="space-y-1">
                <label className="text-slate-300 font-bold uppercase block">Out-Of-Character (OOC) RP Guidelines:</label>
                <textarea
                  rows={2}
                  placeholder="Your preferred RP style, scene availability, OOC boundaries..."
                  value={editOocInfo}
                  onChange={(e) => setEditOocInfo(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500 font-sans"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 uppercase font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-white text-slate-950 uppercase font-bold shadow-lg shadow-cyan-500/20"
                >
                  Save Profile
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* DIRECT MESSAGES MODAL */}
      {showDirectMessages && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-2 md:p-6">
          <div className="w-full max-w-4xl h-[90vh] rounded-2xl overflow-hidden shadow-2xl border border-cyan-500/40">
            <DirectMessagesHub
              initialRecipientId={dmTargetId}
              onClose={() => setShowDirectMessages(false)}
              isModal={true}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// Sub-component: Galactic Citizens Directory
function GalacticCitizensDirectory({ currentUserId, onOpenDm }: { currentUserId?: string; onOpenDm: (userId: string) => void }) {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [factionFilter, setFactionFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const db = getDb();

  useEffect(() => {
    const fetchCitizens = async () => {
      setLoading(true);
      try {
        const q = query(collection(db, 'users'), limit(50));
        const snap = await getDocs(q);
        setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() } as User)));
      } catch (err) {
        console.error("Failed to load citizens directory:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCitizens();
  }, [db]);

  const filtered = users.filter(u => {
    const matchesSearch = !search || 
      (u.displayName && u.displayName.toLowerCase().includes(search.toLowerCase())) ||
      (u.handle && u.handle.toLowerCase().includes(search.toLowerCase())) ||
      (u.homeworld && u.homeworld.toLowerCase().includes(search.toLowerCase()));

    const matchesFaction = factionFilter === 'ALL' || formatFactionLabel(u.faction) === factionFilter;
    return matchesSearch && matchesFaction;
  });

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="bg-[#05070a] border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search citizens by name, handle, homeworld..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-slate-500 font-mono focus:outline-none focus:border-cyan-500"
          />
        </div>

        <select
          value={factionFilter}
          onChange={(e) => setFactionFilter(e.target.value)}
          className="w-full md:w-48 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-xs font-mono text-white outline-none"
        >
          <option value="ALL">All Factions</option>
          {FACTIONS.map(f => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
      </div>

      {/* Citizens Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(u => (
          <div key={u.id} className="bg-[#05070a] border border-slate-800 rounded-2xl overflow-hidden p-5 space-y-4 shadow-xl hover:border-cyan-500/40 transition">
            <div className="flex items-center gap-3.5">
              <Link to={`/profile/${u.id}`} className="w-14 h-14 rounded-2xl bg-slate-800 border border-slate-700 overflow-hidden shrink-0 flex items-center justify-center">
                {u.photoURL ? (
                  <img src={(u.photoURL) || undefined} alt={u.displayName} className="w-full h-full object-cover" />
                ) : (
                  <UserIcon size={24} className="text-slate-400" />
                )}
              </Link>
              <div className="flex-1 min-w-0">
                <Link to={`/profile/${u.id}`} className="text-sm font-bold text-white truncate font-mono hover:text-cyan-400 block">
                  {u.displayName || u.email?.split('@')[0]}
                </Link>
                <div className="text-[10px] font-mono text-[var(--color-primary)]">@{u.handle || 'citizen'}</div>
                <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1 mt-0.5">
                  <MapPin size={10} /> {u.homeworld || 'Aethelgard Prime'} • {formatFactionLabel(u.faction)}
                </div>
              </div>
            </div>

            {u.status && (
              <p className="text-xs text-slate-300 italic line-clamp-2 bg-slate-900/60 p-2 rounded-lg border border-slate-800/60 font-sans">
                "{u.status}"
              </p>
            )}

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
              <Link
                to={`/profile/${u.id}`}
                className="flex-1 text-center py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-mono text-xs font-bold transition"
              >
                View Profile
              </Link>
              {u.id !== currentUserId && (
                <button
                  onClick={() => onOpenDm(u.id)}
                  className="px-3.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500 hover:text-slate-950 text-cyan-400 font-mono text-xs font-bold transition border border-cyan-500/40"
                  title="Send Direct Message"
                >
                  <MessageSquare size={14} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
