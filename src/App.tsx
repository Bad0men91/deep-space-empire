import React, { useState, useEffect, useCallback, useRef } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { onAuthStateChanged, getRedirectResult, browserPopupRedirectResolver, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getFirebaseAuth, getDb } from './lib/firebase';
import { safeSessionGet, safeSessionSet } from './lib/storage';
import { useSettings } from './contexts/SettingsContext';
import { CharacterProvider, useCharacter } from './contexts/CharacterContext';
import { GamepadProvider } from './contexts/GamepadContext';

import Starfield from './components/Starfield';
import GalacticBank from './components/GalacticBank';
import Auth from './components/Auth';
import Crawl from './components/Crawl';
import Navigation from './components/Navigation';
import ControllerHudBar from './components/ControllerHudBar';
import Dashboard from './components/Dashboard';
import CharacterCreator from './components/CharacterCreator';
import CharacterProfile from './components/CharacterProfile';
import Store from './components/Store';
import ShipManager from './components/ShipManager';
import AdminPanel from './components/AdminPanel';
import RoleplayHub from './components/RoleplayHub';
import EncryptedComms from './components/EncryptedComms';
import Memorials from './components/Memorials';
import RadioStation from './components/RadioStation';
import LearnRP from './components/LearnRP';
import PrisonDetentionBlock from './components/PrisonDetentionBlock';
import ClickVfx from './components/ClickVfx';
import HologramEffects from './components/HologramEffects';
import HelpManual from './components/HelpManual';
import HolonetRadio from './components/HolonetRadio';
import HoloNetNews from './components/HoloNetNews';
import LightsaberForge from './components/LightsaberForge';
import CasinoGames from './components/CasinoGames';
import Pazaak from './components/Pazaak';
import BountyBoard from './components/BountyBoard';
import HolocronVault from './components/HolocronVault';
import HoloSim from './components/HoloSim';
import ShadowMarket from './components/ShadowMarket';
import TradeNetwork from './components/TradeNetwork';
import GalacticTradeNetwork from './components/GalacticTradeNetwork';
import Syndicates from './components/Syndicates';
import EffectsManager from './components/EffectsManager';
import Cantina from './components/Cantina';
import SlicingTerminal from './components/SlicingTerminal';
import FleetCommand from './components/FleetCommand';
import Achievements from './components/Achievements';
import Companions from './components/Companions';
import Stronghold from './components/Stronghold';
import Navicomputer from './components/Navicomputer';
import ModdingWorkbench from './components/ModdingWorkbench';
import PlanetaryExchange from './components/PlanetaryExchange';
import TerritoryWar from './components/TerritoryWar';
import CaptainsDatapad from './components/CaptainsDatapad';
import BusinessManagement from './components/BusinessManagement';
import TacticalFleetSimulator from './components/TacticalFleetSimulator';
import GalacticSenate from './components/GalacticSenate';
import HoloCommsTransceiver from './components/HoloCommsTransceiver';
import SwoopRacingLeague from './components/SwoopRacingLeague';
import HighRollerCasino from './components/HighRollerCasino';
import KyberCrystalForge from './components/KyberCrystalForge';
import PlanetaryOutposts from './components/PlanetaryOutposts';
import BountyHuntingLocker from './components/BountyHuntingLocker';
import AppUpdates from './components/AppUpdates';
import PublicDirectory from './components/PublicDirectory';
import ForceTrials from './components/ForceTrials';
import BeastMenagerie from './components/BeastMenagerie';
import UserProfile from './components/UserProfile';
import DirectMessagesHub from './components/DirectMessagesHub';
import GalacticAgentsHub from './components/GalacticAgentsHub';

const BLOCKED_IMAGE_HOSTS = [
  'unsplash.com',
  'placehold.co',
  'dicebear.com',
  'pollinations.ai',
  'picsum.photos',
  'placeholder.com',
];

function AppShell() {
  const { activeCharacter } = useCharacter();
  const location = useLocation();

  const isJailed = activeCharacter?.isJailed;
  const isAllowedPath =
    location.pathname.startsWith('/character/') || location.pathname.startsWith('/admin');

  return (
    <main className="relative z-10 px-3 sm:px-5 py-4 pb-14 w-full max-w-[1440px] mx-auto overflow-x-hidden">
      {isJailed && !isAllowedPath ? (
        <PrisonDetentionBlock />
      ) : (
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/create-character" element={<CharacterCreator />} />
          <Route path="/character/:id" element={<CharacterProfile />} />
          <Route path="/store" element={<Store />} />
          <Route path="/ship/:id" element={<ShipManager />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="/roleplay" element={<RoleplayHub />} />
          <Route path="/learn-rp" element={<LearnRP />} />
          <Route path="/prison" element={<PrisonDetentionBlock />} />
          <Route path="/comms" element={<EncryptedComms />} />
          <Route path="/memorials" element={<Memorials />} />
          <Route path="/help" element={<HelpManual />} />
          <Route path="/casino" element={<CasinoGames />} />
          <Route path="/pazaak" element={<Pazaak />} />
          <Route path="/navicomputer" element={<Navicomputer />} />
          <Route path="/workbench" element={<ModdingWorkbench />} />
          <Route path="/exchange" element={<PlanetaryExchange />} />
          <Route path="/territory" element={<TerritoryWar />} />
          <Route path="/datapad" element={<CaptainsDatapad />} />
          <Route path="/bounties" element={<BountyBoard />} />
          <Route path="/radio" element={<RadioStation />} />
          <Route path="/holonet-news" element={<HoloNetNews />} />
          <Route path="/forge" element={<LightsaberForge />} />
          <Route path="/holocron" element={<HolocronVault />} />
          <Route path="/holo-sim" element={<HoloSim />} />
          <Route path="/shadow-market" element={<ShadowMarket />} />
          <Route path="/trade" element={<TradeNetwork />} />
          <Route path="/gtn" element={<GalacticTradeNetwork />} />
          <Route path="/cantina" element={<Cantina />} />
          <Route path="/slicing" element={<SlicingTerminal />} />
          <Route path="/strongholds" element={<Stronghold />} />
          <Route path="/fleet" element={<TacticalFleetSimulator />} />
          <Route path="/fleet-command" element={<FleetCommand />} />
          <Route path="/fleet-simulator" element={<TacticalFleetSimulator />} />
          <Route path="/senate" element={<GalacticSenate />} />
          <Route path="/holo-comms" element={<HoloCommsTransceiver />} />
          <Route path="/swoop-racing" element={<SwoopRacingLeague />} />
          <Route path="/achievements" element={<Achievements />} />
          <Route path="/companions" element={<Companions />} />
          <Route path="/syndicates" element={<Syndicates />} />
          <Route path="/bank" element={<GalacticBank />} />
          <Route path="/business" element={<BusinessManagement />} />
          <Route path="/high-roller-casino" element={<HighRollerCasino />} />
          <Route path="/kyber-forge" element={<KyberCrystalForge />} />
          <Route path="/outposts" element={<PlanetaryOutposts />} />
          <Route path="/bounty-locker" element={<BountyHuntingLocker />} />
          <Route path="/updates" element={<AppUpdates />} />
          <Route path="/directory" element={<PublicDirectory />} />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/profile/:userId" element={<UserProfile />} />
          <Route path="/dms" element={<DirectMessagesHub />} />
          <Route path="/force-trials" element={<ForceTrials />} />
          <Route path="/menagerie" element={<BeastMenagerie />} />
          <Route path="/agents" element={<GalacticAgentsHub />} />
          <Route path="/operatives" element={<GalacticAgentsHub />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      )}
    </main>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(() => getFirebaseAuth().currentUser);
  const [loading, setLoading] = useState<boolean>(() => !getFirebaseAuth().currentUser);
  const [authError, setAuthError] = useState<string>('');
  const [showCrawl, setShowCrawl] = useState(false);
  const { crtEnabled, scanlinesEnabled } = useSettings();
  const prevUidRef = useRef<string | null>(getFirebaseAuth().currentUser?.uid || null);
  const crawlTriggeredRef = useRef<boolean>(false);

  const ensureUserProfile = useCallback(async (currentUser: User) => {
    try {
      const db = getDb();
      const userRef = doc(db, 'users', currentUser.uid);
      const userDoc = await getDoc(userRef);
      const cleanHandle = currentUser.displayName
        ? currentUser.displayName.toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 20)
        : `citizen_${currentUser.uid.slice(0, 6)}`;

      if (!userDoc.exists()) {
        await setDoc(userRef, {
          email: currentUser.email || '',
          displayName: currentUser.displayName || currentUser.email?.split('@')[0] || 'Galactic Citizen',
          handle: cleanHandle,
          photoURL: currentUser.photoURL || '',
          coverUrl: '',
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
          lastSeen: Date.now(),
        });
      } else {
        const existing = userDoc.data();
        const updates: Record<string, unknown> = { lastSeen: Date.now() };
        if (!existing.displayName && currentUser.displayName) updates.displayName = currentUser.displayName;
        if (!existing.photoURL && currentUser.photoURL) updates.photoURL = currentUser.photoURL;
        if (!existing.handle) updates.handle = cleanHandle;
        await setDoc(userRef, updates, { merge: true });
      }
    } catch (err) {
      console.warn('Could not sync user profile document:', err);
    }
  }, []);

  const applyAuthUser = useCallback(
    (currentUser: User | null) => {
      if (currentUser && !prevUidRef.current) {
        const hasSeenCrawl = crawlTriggeredRef.current || safeSessionGet('resurgence_crawl_seen') === '1';
        if (!hasSeenCrawl) {
          crawlTriggeredRef.current = true;
          safeSessionSet('resurgence_crawl_seen', '1');
          setShowCrawl(true);
        }
        ensureUserProfile(currentUser);
      }
      prevUidRef.current = currentUser?.uid || null;
      if (currentUser) {
        setAuthError('');
      }
      setUser(currentUser);
      setLoading(false);
    },
    [ensureUserProfile]
  );

  // Defense-in-depth: scrub any legacy Firestore stock/generated image URLs and prevent broken image icons
  useEffect(() => {
    const sanitizeImages = () => {
      document.querySelectorAll<HTMLImageElement>('img').forEach((img) => {
        const rawSrc = img.getAttribute('src') || '';
        const src = rawSrc.toLowerCase();
        if (!src || BLOCKED_IMAGE_HOSTS.some((host) => src.includes(host))) {
          if (rawSrc) img.removeAttribute('src');
          img.style.display = 'none';
        } else if (img.style.display === 'none' && img.dataset.imgBroken !== '1') {
          img.style.display = '';
        }
      });
    };

    const onImageError = (e: Event) => {
      const target = e.target as HTMLImageElement | null;
      if (target && target.tagName === 'IMG') {
        target.dataset.imgBroken = '1';
        target.style.display = 'none';
      }
    };

    const onImageLoad = (e: Event) => {
      const target = e.target as HTMLImageElement | null;
      if (target && target.tagName === 'IMG') {
        delete target.dataset.imgBroken;
        target.style.display = '';
      }
    };

    sanitizeImages();
    const observer = new MutationObserver(sanitizeImages);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
    document.addEventListener('error', onImageError, true);
    document.addEventListener('load', onImageLoad, true);

    return () => {
      observer.disconnect();
      document.removeEventListener('error', onImageError, true);
      document.removeEventListener('load', onImageLoad, true);
    };
  }, []);

  useEffect(() => {
    const auth = getFirebaseAuth();
    let mounted = true;
    let redirectResolved = false;
    let authStateEmitted = false;
    let latestAuthUser: User | null = auth.currentUser;

    const finalizeIfReady = () => {
      if (!mounted) return;
      if (redirectResolved && authStateEmitted) {
        applyAuthUser(latestAuthUser);
      }
    };

    // Safety guard so loading screen can never stall indefinitely
    const safetyTimer = setTimeout(() => {
      if (mounted) {
        setLoading(false);
      }
    }, 4000);

    getRedirectResult(auth, browserPopupRedirectResolver)
      .then((result) => {
        if (!mounted) return;
        if (result?.user) {
          latestAuthUser = result.user;
          applyAuthUser(result.user);
        }
      })
      .catch((err: any) => {
        if (!mounted) return;
        const code = String(err?.code || '');
        if (code && code !== 'auth/no-auth-event') {
          console.error('Redirect sign-in error:', err);
          setAuthError(`Google Sign-In could not finish (${code}). Please tap Sign in with Google again.`);
        }
      })
      .finally(() => {
        redirectResolved = true;
        finalizeIfReady();
      });

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!mounted) return;
      latestAuthUser = currentUser;
      authStateEmitted = true;
      if (currentUser || redirectResolved) {
        applyAuthUser(currentUser);
      }
    });

    return () => {
      mounted = false;
      clearTimeout(safetyTimer);
      unsubscribe();
    };
  }, [applyAuthUser]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#070a0f]">
        <div className="w-8 h-8 border-2 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin" />
        <span className="font-display text-xs tracking-widest uppercase text-slate-300">
          Loading Deep Space Empire
        </span>
      </div>
    );
  }

  if (!user) {
    return <Auth onAuthSuccess={applyAuthUser} initialError={authError} />;
  }

  if (showCrawl) {
    return <Crawl onComplete={() => setShowCrawl(false)} />;
  }

  return (
    <CharacterProvider>
      <HashRouter>
        <GamepadProvider>
          <EffectsManager />
          <div className="min-h-screen font-sans selection:bg-[var(--color-primary)] selection:text-[#05080d]">
            <Starfield />
            {crtEnabled && <div className="crt-overlay" />}
            {scanlinesEnabled && <div className="holo-scanlines" />}
            <HologramEffects />
            <ClickVfx />
            <HolonetRadio />
            <Navigation />
            <AppShell />
            <ControllerHudBar />
          </div>
        </GamepadProvider>
      </HashRouter>
    </CharacterProvider>
  );
}
