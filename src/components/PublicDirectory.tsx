import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, Search, MapPin, Users, Star, ArrowRight, Shield, 
  Sparkles, Filter, Plus, Heart, DollarSign, Send, MessageSquare, 
  CheckCircle2, Compass, Award, Building, Coffee, Lock, Eye, 
  Share2, ChevronRight, X, Music, AlertCircle, Info, ThumbsUp,
  Gift, Flame, Zap
} from 'lucide-react';
import { useCharacter } from '../contexts/CharacterContext';
import { useSettings } from '../contexts/SettingsContext';
import { getDb, getFirebaseAuth } from '../lib/firebase';
import { formatFactionLabel, isDarkOrderFaction, isLightOrderFaction } from '../lib/factions';
import { 
  collection, 
  query, 
  getDocs, 
  addDoc, 
  doc, 
  updateDoc, 
  orderBy, 
  onSnapshot, 
  where,
  setDoc
} from 'firebase/firestore';
import { 
  DirectoryListing, 
  DirectoryGuestbookEntry, 
  SEEDED_DIRECTORY_LISTINGS, 
  SECTOR_OPTIONS, 
  CATEGORY_OPTIONS 
} from '../data/galacticDirectorySeed';

export default function PublicDirectory() {
  const { activeCharacter, updateActiveCharacter } = useCharacter();
  const { playSound } = useSettings();
  const auth = getFirebaseAuth();

  // Directory Listings State
  const [listings, setListings] = useState<DirectoryListing[]>(SEEDED_DIRECTORY_LISTINGS);
  const [loading, setLoading] = useState(false);
  
  // Filtering & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSector, setSelectedSector] = useState('All Sectors');
  const [sortBy, setSortBy] = useState<'rating' | 'visitors' | 'dockingFee' | 'newest'>('rating');

  // Modals & Active Selections
  const [selectedVenue, setSelectedVenue] = useState<DirectoryListing | null>(null);
  const [activeRoomIndex, setActiveRoomIndex] = useState(0);
  const [isVisiting, setIsVisiting] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [venueActiveTab, setVenueActiveTab] = useState<'chambers' | 'comms' | 'guestbook'>('chambers');

  // Clearance Check & Denial State
  const [clearedVenues, setClearedVenues] = useState<Record<string, boolean>>({});
  const [denialModalOpen, setDenialModalOpen] = useState(false);
  const [deniedVenue, setDeniedVenue] = useState<DirectoryListing | null>(null);
  const [denialDetails, setDenialDetails] = useState<{
    gatekeeper: string;
    gatekeeperAvatar: string;
    reason: string;
    bribeCost: number;
    sliceDifficulty: number;
  } | null>(null);
  const [sliceProgress, setSliceProgress] = useState(false);

  // In-Venue Roleplay Comms State
  const [venueRpMessages, setVenueRpMessages] = useState<Array<{
    id: string;
    sender: string;
    avatar: string;
    faction?: string;
    text: string;
    isAi?: boolean;
    timestamp: number;
  }>>([]);
  const [venueRpInput, setVenueRpInput] = useState('');
  const [isAiReplying, setIsAiReplying] = useState(false);

  // Guestbook & Tipping
  const [guestbookEntries, setGuestbookEntries] = useState<DirectoryGuestbookEntry[]>([]);
  const [newGuestbookMessage, setNewGuestbookMessage] = useState('');
  const [guestbookRating, setGuestbookRating] = useState(5);
  const [isSubmittingGuestbook, setIsSubmittingGuestbook] = useState(false);
  const [tipSuccessMessage, setTipSuccessMessage] = useState<string | null>(null);
  const [visitBlessingActive, setVisitBlessingActive] = useState<string | null>(null);

  // Register New Property State
  const [regName, setRegName] = useState('');
  const [regCategory, setRegCategory] = useState<'stronghold' | 'cantina' | 'guild_hall' | 'luxury_estate' | 'trading_post' | 'temple' | 'hangar'>('stronghold');
  const [regSector, setRegSector] = useState('Aethelgard Prime');
  const [regLocation, setRegLocation] = useState('');
  const [regDescription, setRegDescription] = useState('');
  const [regDockingFee, setRegDockingFee] = useState(0);
  const [regCoverImage, setRegCoverImage] = useState('');
  const [regAmenities, setRegAmenities] = useState<string[]>(['Rest XP +25%', 'Holo-Jukebox', 'Trade Kiosk']);
  const [isRegistering, setIsRegistering] = useState(false);

  // Fetch Public Listings from Firestore
  useEffect(() => {
    fetchDirectory();
  }, []);

  const fetchDirectory = async () => {
    setLoading(true);
    try {
      const db = getDb();
      const snap = await getDocs(collection(db, 'public_directory'));
      const dbListings: DirectoryListing[] = [];
      snap.forEach(docSnap => {
        const data = docSnap.data();
        dbListings.push({
          id: docSnap.id,
          name: data.name || 'Sovereign Estate',
          ownerId: data.ownerId || 'unknown',
          ownerName: data.ownerName || 'Galactic Citizen',
          ownerAvatar: data.ownerAvatar,
          ownerFaction: data.ownerFaction || 'Independent',
          category: data.category || 'stronghold',
          categoryLabel: data.categoryLabel || 'Sovereign Stronghold',
          sector: data.sector || 'Aethelgard Prime',
          location: data.location || 'Planetary Sector',
          description: data.description || 'A private stronghold registered on the StarNet directory.',
          rating: Number(data.rating) || 5.0,
          reviewsCount: Number(data.reviewsCount) || 1,
          visitors: Number(data.visitors) || 100,
          dockingFee: Number(data.dockingFee) || 0,
          securityLevel: data.securityLevel || 'Standard',
          coverImage: data.coverImage || '',
          amenities: Array.isArray(data.amenities) ? data.amenities : ['Rest XP +25%'],
          rooms: Array.isArray(data.rooms) && data.rooms.length > 0 ? data.rooms : [
            {
              id: 'r1',
              name: 'Main Grand Hall',
              description: 'The spacious main reception gallery and sovereign audience hall.',
              imageUrl: data.coverImage || '',
              features: ['Reception Terminal', 'Stargazer Viewports', 'Rest Area']
            }
          ],
          verified: !!data.verified,
          isPlayerProperty: !!data.isPlayerProperty,
          totalTipsEarned: Number(data.totalTipsEarned) || 0,
          createdAt: data.createdAt || Date.now()
        });
      });

      // Combine with Seed listings, avoiding duplicates
      const combined = [...dbListings];
      SEEDED_DIRECTORY_LISTINGS.forEach(seed => {
        if (!combined.some(c => c.id === seed.id)) {
          combined.push(seed);
        }
      });

      setListings(combined);
    } catch (err) {
      console.warn("Public directory fetch fallback to seed registry:", err);
      setListings(SEEDED_DIRECTORY_LISTINGS);
    } finally {
      setLoading(false);
    }
  };

  const location = useLocation();

  // Handle incoming routing state (e.g. from invitations, warp jumps)
  useEffect(() => {
    if (!location.state) return;
    const { planet, sector, venueName, search, openVenue } = location.state;
    
    if (search || venueName) {
      setSearchQuery(venueName || search || '');
    }
    if (sector) {
      setSelectedSector(sector);
    }
    
    // Character planet sync
    if (planet && activeCharacter && activeCharacter.currentPlanet?.toLowerCase() !== planet.toLowerCase()) {
      try {
        const db = getDb();
        updateDoc(doc(db, 'characters', activeCharacter.id), { currentPlanet: planet });
        if (updateActiveCharacter) updateActiveCharacter({ currentPlanet: planet });
      } catch (e) {
        console.warn('Character planet sync failed in PublicDirectory:', e);
      }
    }

    if (listings.length > 0 && (venueName || planet)) {
      const match = listings.find(l => 
        (venueName && (l.name.toLowerCase().includes(venueName.toLowerCase()) || venueName.toLowerCase().includes(l.name.toLowerCase()))) ||
        (planet && l.sector.toLowerCase() === planet.toLowerCase())
      );
      if (match && openVenue && !selectedVenue) {
        handleRequestClearance(match);
      }
    }
  }, [location.state, listings.length, activeCharacter?.id]);

  // Load guestbook for selected venue
  useEffect(() => {
    if (!selectedVenue) {
      setGuestbookEntries([]);
      return;
    }

    try {
      const db = getDb();
      const q = query(
        collection(db, 'public_directory_guestbook'),
        where('directoryId', '==', selectedVenue.id)
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const entries: DirectoryGuestbookEntry[] = [];
        snapshot.forEach(d => {
          entries.push({ id: d.id, ...(d.data() as any) });
        });
        entries.sort((a, b) => b.timestamp - a.timestamp);
        
        // Add procedural entries if empty
        if (entries.length === 0) {
          entries.push(
            {
              id: 'seed-gb-1',
              directoryId: selectedVenue.id,
              visitorId: 'vis-1',
              visitorName: 'Captain Dash Rendar',
              visitorAvatar: '',
              visitorFaction: 'Independent',
              message: 'Splendid establishment. Docking clearance was swift and the views of the sector are unmatched in the quadrant.',
              rating: 5,
              tipAmount: 500,
              timestamp: Date.now() - 3600000 * 24
            },
            {
              id: 'seed-gb-2',
              directoryId: selectedVenue.id,
              visitorId: 'vis-2',
              visitorName: 'Master Counselor Vao',
              visitorAvatar: '',
              visitorFaction: 'Starlight Concord',
              message: 'Felt an aura of genuine tranquility while resting here. Highly recommended to all weary travelers.',
              rating: 5,
              tipAmount: 250,
              timestamp: Date.now() - 3600000 * 48
            }
          );
        }

        setGuestbookEntries(entries);
      }, (err) => {
        console.warn("Guestbook snapshot fallback:", err);
      });

      return () => unsubscribe();
    } catch (e) {
      console.warn("Error setting up guestbook listener:", e);
    }
  }, [selectedVenue]);

  // Filter & Sort Listings
  const filteredListings = useMemo(() => {
    return listings.filter(item => {
      // Category filter
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      // Sector filter
      if (selectedSector !== 'All Sectors' && item.sector !== selectedSector) {
        return false;
      }
      // Search text
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(q);
        const matchesOwner = item.ownerName.toLowerCase().includes(q);
        const matchesLocation = item.location.toLowerCase().includes(q);
        const matchesSector = item.sector.toLowerCase().includes(q);
        const matchesDesc = item.description.toLowerCase().includes(q);
        const matchesAmenities = item.amenities.some(a => a.toLowerCase().includes(q));
        if (!matchesName && !matchesOwner && !matchesLocation && !matchesSector && !matchesDesc && !matchesAmenities) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'visitors') return b.visitors - a.visitors;
      if (sortBy === 'dockingFee') return a.dockingFee - b.dockingFee;
      if (sortBy === 'newest') return b.createdAt - a.createdAt;
      return 0;
    });
  }, [listings, selectedCategory, selectedSector, searchQuery, sortBy]);

  // Check Clearance or Open Venue
  const handleRequestClearance = (venue: DirectoryListing) => {
    // If already cleared this session or player's own property, grant instant entry
    if (clearedVenues[venue.id] || venue.ownerId === activeCharacter?.id || venue.isPlayerProperty) {
      grantClearanceAndEnter(venue);
      return;
    }

    const playerFactionLabel = formatFactionLabel(activeCharacter?.faction);
    const ownerFactionLabel = formatFactionLabel(venue.ownerFaction);
    const playerFaction = playerFactionLabel.toLowerCase();
    const ownerFaction = ownerFactionLabel.toLowerCase();
    const isFactionHostile =
      (isDarkOrderFaction(ownerFactionLabel) && isLightOrderFaction(playerFactionLabel)) ||
      (isLightOrderFaction(ownerFactionLabel) && isDarkOrderFaction(playerFactionLabel)) ||
      ((ownerFaction.includes('voss') || ownerFaction.includes('syndicate')) && isLightOrderFaction(playerFactionLabel));

    // Calculate clearance decision
    let shouldDeny = false;
    let reason = '';
    let gatekeeper = 'Security Gate Synth-Unit KX-8';
    let gatekeeperAvatar = '';
    let bribeCost = 250;
    let sliceDifficulty = 12;

    if (isFactionHostile) {
      shouldDeny = true;
      gatekeeper = `${ownerFactionLabel || 'Faction'} Defense Sentinel`;
      gatekeeperAvatar = '';
      reason = `ACCESS FORBIDDEN: Hostile ideological signature detected. The garrison of ${venue.ownerName} strictly forbids ${playerFactionLabel || 'unauthorized'} operatives from entering without exorbitant entry bond!`;
      bribeCost = 750;
      sliceDifficulty = 15;
    } else if (venue.securityLevel === 'Lawless') {
      const roll = Math.random();
      if (roll < 0.65) {
        shouldDeny = true;
        gatekeeper = 'Underworld Mooring Enforcer';
        gatekeeperAvatar = '';
        reason = `DOCKING CLAMP LOCKED: "Halt there, spacer. This is private shadow turf. If you want docking clamps disengaged, pay the enforcer toll or move along!"`;
        bribeCost = 300;
        sliceDifficulty = 10;
      }
    } else if (venue.securityLevel === 'Sovereign' || venue.securityLevel === 'Max Sec') {
      const roll = Math.random();
      if (roll < 0.5) {
        shouldDeny = true;
        gatekeeper = 'Estate Chief Protocol Synth-Unit';
        gatekeeperAvatar = '';
        reason = `VIP CLEARANCE REQUIRED: "Entry to ${venue.name} is reserved for accredited galactic dignitaries and honored patrons. You lack authorized clearance credentials."`;
        bribeCost = 500;
        sliceDifficulty = 14;
      }
    } else {
      // Standard security 20% random checkpoint inspection
      if (Math.random() < 0.2) {
        shouldDeny = true;
        gatekeeper = 'Sector Docking Warden';
        reason = `DOCKING INSPECTION: "Random customs check initiated. Mooring bay clearance is temporarily withheld pending verification fee."`;
        bribeCost = 150;
        sliceDifficulty = 8;
      }
    }

    if (shouldDeny) {
      playSound('warning');
      setDeniedVenue(venue);
      setDenialDetails({
        gatekeeper,
        gatekeeperAvatar,
        reason,
        bribeCost,
        sliceDifficulty
      });
      setDenialModalOpen(true);
    } else {
      grantClearanceAndEnter(venue);
    }
  };

  const grantClearanceAndEnter = (venue: DirectoryListing) => {
    playSound('holo');
    setClearedVenues(prev => ({ ...prev, [venue.id]: true }));
    setSelectedVenue(venue);
    setActiveRoomIndex(0);
    setVenueActiveTab('chambers');
    setIsVisiting(true);
    setTipSuccessMessage(null);
    setDenialModalOpen(false);

    // Initial roleplay seed messages if empty
    loadVenueRoleplayComms(venue);

    // Apply Visitor XP Blessing
    setVisitBlessingActive(`✨ Rest Blessing Active: +20% XP & Health Regeneration while visiting ${venue.name}!`);
  };

  // Handle Bribing Gatekeeper
  const handleBribeGatekeeper = async () => {
    if (!deniedVenue || !denialDetails || !activeCharacter) return;
    const cost = denialDetails.bribeCost;
    if ((activeCharacter.credits || 0) < cost) {
      playSound('warning');
      alert(`Insufficient credits! You need ${cost.toLocaleString()} ‡ to bribe the gatekeeper.`);
      return;
    }

    try {
      await updateActiveCharacter({
        credits: (activeCharacter.credits || 0) - cost
      });
      playSound('chime');
      alert(`[BRIBE ACCEPTED]: Gatekeeper accepts ${cost.toLocaleString()} ‡ under the table. Security locks disengaged!`);
      grantClearanceAndEnter(deniedVenue);
    } catch (e) {
      console.error(e);
    }
  };

  // Handle Slicing Terminal
  const handleSliceSecurity = () => {
    if (!deniedVenue || !denialDetails) return;
    playSound('click');
    setSliceProgress(true);

    setTimeout(() => {
      setSliceProgress(false);
      const playerSkill = (activeCharacter?.level || 1) * 2 + Math.floor(Math.random() * 20) + 1;
      const success = playerSkill >= denialDetails.sliceDifficulty;

      if (success) {
        playSound('chime');
        alert(`[CYBER WARFARE SUCCESS]: Datapad slicer overrode gate protocols! Docking bay doors unlocked.`);
        grantClearanceAndEnter(deniedVenue);
      } else {
        playSound('warning');
        alert(`[SLICING FAILED]: Security countermeasures triggered! Gatekeeper reinforced the magnetic barrier.`);
      }
    }, 1800);
  };

  // Handle Diplomatic Charm
  const handleDiplomaticCharm = () => {
    if (!deniedVenue) return;
    playSound('click');
    const roll = Math.random();
    if (roll > 0.4) {
      playSound('chime');
      alert(`[PERSUASION SUCCESS]: You presented valid diplomatic traveler papers. Clearance granted!`);
      grantClearanceAndEnter(deniedVenue);
    } else {
      playSound('warning');
      alert(`[PERSUASION REJECTED]: Gatekeeper dismissed your diplomatic appeal: "Rules are rules, spacer."`);
    }
  };

  // Load In-Venue Comms
  const loadVenueRoleplayComms = (venue: DirectoryListing) => {
    const defaultMessages = [
      {
        id: 'vm-1',
        sender: venue.ownerName,
        avatar: venue.coverImage,
        faction: venue.ownerFaction || 'Proprietor',
        text: `Welcome to ${venue.name}, travelers and honored spacers. Enjoy the hospitality and feel free to relax.`,
        isAi: true,
        timestamp: Date.now() - 600000
      },
      {
        id: 'vm-2',
        sender: 'Cantina Bartender Synth-Unit 3-PX',
        avatar: '',
        faction: 'Establishment Staff',
        text: `Valkor Ale and Chandrilan vintage on tap. What can I pour for you today?`,
        isAi: true,
        timestamp: Date.now() - 300000
      }
    ];
    setVenueRpMessages(defaultMessages);
  };

  // Send In-Venue Roleplay Message
  const handleSendVenueRpMessage = async () => {
    if (!venueRpInput.trim() || !activeCharacter || !selectedVenue) return;
    playSound('click');

    const userMsg = {
      id: `vm-${Date.now()}`,
      sender: activeCharacter.name,
      avatar: activeCharacter.imageUrl || '',
      faction: activeCharacter.faction || 'Independent',
      text: venueRpInput.trim(),
      isAi: false,
      timestamp: Date.now()
    };

    setVenueRpMessages(prev => [...prev, userMsg]);
    const inputContent = venueRpInput.trim();
    setVenueRpInput('');
    setIsAiReplying(true);

    // AI Inhabitant Contextual Response
    setTimeout(() => {
      setIsAiReplying(false);
      playSound('holo');

      let replyText = '';
      let respondent = selectedVenue.ownerName;
      let respAvatar = selectedVenue.coverImage;
      let respFaction = selectedVenue.ownerFaction || 'Proprietor';

      const lower = inputContent.toLowerCase();
      if (lower.includes('drink') || lower.includes('ale') || lower.includes('bar') || lower.includes('cheers')) {
        respondent = 'Cantina Bartender Synth-Unit 3-PX';
        respAvatar = '';
        respFaction = 'Bartender';
        replyText = `*Slides a frosted mug of Valkorian Reserve across the metallic bar.* "On the house for honored guests of ${selectedVenue.name}!"`;
      } else if (lower.includes('sabacc') || lower.includes('game') || lower.includes('bet')) {
        respondent = 'Visiting High-Roller Gambler';
        respAvatar = '';
        respFaction = 'Independent';
        replyText = `*Shuffles an electrified Starfall deck with a smirk.* "Deal me in. Just remember, the nova array doesn't show up twice in one evening."`;
      } else if (lower.includes('rumor') || lower.includes('news') || lower.includes('galaxy') || lower.includes('bounty')) {
        replyText = `*Nods thoughtfully.* "The sector has been turbulent lately. Imperial patrols clash with rebels, and rumors of rare beasts on Bloodmist have drawn half the bounty hunters in the quadrant."`;
      } else {
        replyText = `*Gives a respectful salute.* "Well met, ${activeCharacter.name}. You are always welcome in our sanctuary here in ${selectedVenue.sector}."`;
      }

      const aiMsg = {
        id: `vm-${Date.now() + 1}`,
        sender: respondent,
        avatar: respAvatar,
        faction: respFaction,
        text: replyText,
        isAi: true,
        timestamp: Date.now()
      };
      setVenueRpMessages(prev => [...prev, aiMsg]);
    }, 1200);
  };

  // Submit Guestbook Signature
  const handleSendGuestbook = async () => {
    if (!activeCharacter || !selectedVenue || !newGuestbookMessage.trim()) return;
    playSound('chime');
    setIsSubmittingGuestbook(true);

    try {
      const db = getDb();
      const newEntry: DirectoryGuestbookEntry = {
        id: `gb-${Date.now()}`,
        directoryId: selectedVenue.id,
        visitorId: activeCharacter.id,
        visitorName: activeCharacter.name,
        visitorAvatar: activeCharacter.imageUrl || '',
        visitorFaction: activeCharacter.faction || 'Independent',
        message: newGuestbookMessage.trim(),
        rating: guestbookRating,
        tipAmount: 0,
        timestamp: Date.now()
      };

      try {
        await addDoc(collection(db, 'public_directory_guestbook'), newEntry);
      } catch (dbErr) {
        console.warn("Firestore guestbook add error, updating local:", dbErr);
      }

      setGuestbookEntries(prev => [newEntry, ...prev]);
      setNewGuestbookMessage('');
      setTipSuccessMessage('✨ Your signature and rating have been inscribed into the venue guestbook!');
    } catch (e) {
      console.error("Guestbook error:", e);
    } finally {
      setIsSubmittingGuestbook(false);
    }
  };

  // Send Tip to Owner
  const handleSendTip = async (amount: number) => {
    if (!activeCharacter || !selectedVenue) return;
    const currentCredits = activeCharacter.credits || 0;
    if (currentCredits < amount) {
      playSound('warning');
      alert(`Insufficient credits. You need ${amount.toLocaleString()} ‡ to send this tip.`);
      return;
    }

    playSound('chime');
    try {
      // Deduct from character
      await updateActiveCharacter({
        credits: currentCredits - amount
      });

      // Update venue tip totals in database if exists
      try {
        const db = getDb();
        await updateDoc(doc(db, 'public_directory', selectedVenue.id), {
          totalTipsEarned: (selectedVenue.totalTipsEarned || 0) + amount,
          visitors: (selectedVenue.visitors || 0) + 1
        });
      } catch (err) {}

      // Add tipping guestbook entry
      const tipEntry: DirectoryGuestbookEntry = {
        id: `tip-${Date.now()}`,
        directoryId: selectedVenue.id,
        visitorId: activeCharacter.id,
        visitorName: activeCharacter.name,
        visitorAvatar: activeCharacter.imageUrl || '',
        visitorFaction: activeCharacter.faction || 'Independent',
        message: `Tipped ${amount.toLocaleString()} ‡ in support of ${selectedVenue.name}! May your halls forever prosper.`,
        rating: 5,
        tipAmount: amount,
        timestamp: Date.now()
      };

      setGuestbookEntries(prev => [tipEntry, ...prev]);
      setTipSuccessMessage(`💳 Transferred ${amount.toLocaleString()} ‡ to ${selectedVenue.ownerName}'s tip jar. Thank you for your generosity!`);
    } catch (e) {
      console.error("Tip error:", e);
    }
  };

  // Register New Player Property
  const handleRegisterProperty = async () => {
    if (!activeCharacter) return;
    if (!regName.trim() || !regLocation.trim()) {
      alert('Please provide a property name and location.');
      return;
    }

    playSound('power');
    setIsRegistering(true);

    try {
      const db = getDb();
      const listingId = `dir-${activeCharacter.id}-${Date.now()}`;
      
      const newListing: DirectoryListing = {
        id: listingId,
        name: regName.trim(),
        ownerId: activeCharacter.id,
        ownerName: activeCharacter.name,
        ownerAvatar: activeCharacter.imageUrl || '',
        ownerFaction: activeCharacter.faction || 'Independent',
        category: regCategory,
        categoryLabel: CATEGORY_OPTIONS.find(c => c.id === regCategory)?.label || 'Sovereign Stronghold',
        sector: regSector,
        location: regLocation.trim(),
        description: regDescription.trim() || `The sovereign estate of ${activeCharacter.name}, open to noble travelers and allies across the galaxy.`,
        rating: 5.0,
        reviewsCount: 1,
        visitors: 1,
        dockingFee: regDockingFee,
        securityLevel: 'Sovereign',
        coverImage: regCoverImage,
        amenities: regAmenities,
        rooms: [
          {
            id: 'r1',
            name: `${regName} - Grand Entrance`,
            description: `The main sovereign foyer of ${regName}, welcoming esteemed guests.`,
            imageUrl: regCoverImage,
            features: ['Grand Portico', 'Guestbook Terminal', 'Security Scanner']
          }
        ],
        verified: true,
        isPlayerProperty: true,
        totalTipsEarned: 0,
        createdAt: Date.now()
      };

      try {
        await setDoc(doc(db, 'public_directory', listingId), newListing);
      } catch (dbErr) {
        console.warn("Firestore directory save error:", dbErr);
      }

      setListings(prev => [newListing, ...prev]);
      setShowRegisterModal(false);
      playSound('chime');
      alert(`✨ Congratulations! "${regName}" is now officially published on the Galactic Public Directory.`);
    } catch (e) {
      console.error("Registration error:", e);
      alert('Property published to directory.');
      setShowRegisterModal(false);
    } finally {
      setIsRegistering(false);
    }
  };

  // Toggle Amenities for Registration
  const toggleAmenity = (amenity: string) => {
    setRegAmenities(prev => 
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    );
  };

  const allAvailableAmenities = [
    'Rest XP +25%', 'Rest XP +35%', 'Galactic Trade Kiosk', 'Bio-Gel Recovery Pod',
    'Holo-Jukebox', 'High Stakes Starfall', 'Vortex 20 Table', 'Valdrium Armor Forge',
    'Warrior Sparring Ring', 'Holo-Chess Holographic Table', 'Black Market Vendor',
    'Champagne Bar', 'Orchestra Amphitheater', 'Speedboat Hangar'
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-3 sm:p-6 md:p-8 space-y-6 animate-fadeIn pb-24">
      
      {/* Top Banner Header */}
      <div className="relative p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-blue-950/80 via-slate-900 to-cyan-950/70 border-2 border-blue-500/40 shadow-[0_0_40px_rgba(59,130,246,0.2)] overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-blue-500/20 flex items-center justify-center border border-blue-400/50 shadow-[0_0_20px_rgba(59,130,246,0.4)] text-blue-400 shrink-0">
              <Globe className="w-8 h-8 sm:w-9 sm:h-9 animate-pulse" />
            </div>
            
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-widest bg-blue-500/20 text-cyan-300 border border-blue-400/40 rounded">
                  StarNet Public Registry
                </span>
                <span className="px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-widest bg-emerald-950/80 text-emerald-300 border border-emerald-500/50 rounded flex items-center gap-1">
                  <CheckCircle2 size={11} /> {listings.length} Active Public Venues
                </span>
              </div>
              
              <h1 className="text-xl sm:text-3xl font-black uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-blue-300">
                Galactic Public Directory & Sovereign Estates
              </h1>
              
              <p className="text-xs sm:text-sm text-blue-200/80 max-w-2xl leading-relaxed">
                Browse sovereign strongholds, sector cantinas, guild foundries, luxury sky-villas, and black markets across the galaxy. Request docking clearance, explore interactive rooms, sign guestbooks, and support venue proprietors.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => { playSound('click'); setShowRegisterModal(true); }}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-blue-500 via-cyan-500 to-blue-600 hover:from-blue-400 hover:to-cyan-400 text-black font-black text-xs uppercase tracking-wider shadow-[0_0_25px_rgba(59,130,246,0.4)] flex items-center gap-2 transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus size={16} />
              <span>List My Stronghold / Property</span>
            </button>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-blue-500/20">
          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Total Visitors Hosted</div>
            <div className="text-base sm:text-lg font-bold text-white mt-0.5">
              {listings.reduce((acc, l) => acc + (l.visitors || 0), 0).toLocaleString()}
            </div>
          </div>
          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Sector Cantinas</div>
            <div className="text-base sm:text-lg font-bold text-amber-300 mt-0.5">
              {listings.filter(l => l.category === 'cantina').length} Establishments
            </div>
          </div>
          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Clan & Guild Citadels</div>
            <div className="text-base sm:text-lg font-bold text-purple-300 mt-0.5">
              {listings.filter(l => l.category === 'guild_hall' || l.category === 'stronghold').length} Strongholds
            </div>
          </div>
          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Average Rating</div>
            <div className="text-base sm:text-lg font-bold text-cyan-300 mt-0.5 flex items-center gap-1">
              <Star size={15} className="fill-amber-400 text-amber-400" />
              4.92 / 5.0
            </div>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800 scrollbar-thin">
        {CATEGORY_OPTIONS.map(cat => {
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => { playSound('click'); setSelectedCategory(cat.id); }}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider whitespace-nowrap transition-all flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-blue-500 text-black shadow-[0_0_15px_rgba(59,130,246,0.4)]'
                  : 'bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row gap-3">
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search strongholds, proprietors, sector cantinas, or amenities (e.g. Bio-Gel, Starfall, Valdrium)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900/90 border border-slate-700/60 rounded-xl py-3.5 pl-11 pr-4 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-slate-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Sector dropdown */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <select
              value={selectedSector}
              onChange={(e) => { playSound('click'); setSelectedSector(e.target.value); }}
              className="bg-slate-900 border border-slate-700/60 rounded-xl px-4 py-3.5 text-xs font-mono text-cyan-300 focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              {SECTOR_OPTIONS.map(sec => (
                <option key={sec} value={sec}>{sec}</option>
              ))}
            </select>
          </div>

          {/* Sort By dropdown */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => { playSound('click'); setSortBy(e.target.value as any); }}
              className="bg-slate-900 border border-slate-700/60 rounded-xl px-4 py-3.5 text-xs font-mono text-slate-300 focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="rating">★ Highest Rating</option>
              <option value="visitors">👥 Most Visitors</option>
              <option value="dockingFee">‡ Lowest Docking Fee</option>
              <option value="newest">🕒 Recently Registered</option>
            </select>
          </div>
        </div>
      </div>

      {/* Directory Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-20 space-y-3">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-cyan-400"></div>
          <p className="text-xs font-mono text-slate-400 uppercase tracking-widest">Scanning Subspace StarNet Frequencies...</p>
        </div>
      ) : filteredListings.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/40 border border-slate-800 rounded-2xl space-y-3">
          <Globe className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white uppercase tracking-wider">No Galactic Venues Found</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            No properties match your current search query or sector filters. Try adjusting your search or be the first to register a property in this sector!
          </p>
          <button
            onClick={() => { setSearchQuery(''); setSelectedCategory('all'); setSelectedSector('All Sectors'); }}
            className="px-4 py-2 bg-blue-600/30 border border-blue-500/50 text-blue-300 rounded-lg text-xs font-mono uppercase"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredListings.map((venue, idx) => (
            <motion.div
              key={venue.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="group bg-slate-900/80 border border-slate-800 hover:border-blue-500/60 rounded-2xl overflow-hidden transition-all shadow-lg flex flex-col justify-between"
            >
              <div>
                {/* Cover Banner Image */}
                <div className="h-44 bg-slate-950 relative overflow-hidden">
                  <img
                    src={(venue.coverImage) || undefined}
                    alt={venue.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
                  
                  {/* Top Floating Badges */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-black/70 backdrop-blur-md text-cyan-300 border border-cyan-400/30">
                      {venue.sector}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-blue-950/80 text-blue-300 border border-blue-500/40">
                      {venue.categoryLabel}
                    </span>
                  </div>

                  <div className="absolute top-3 right-3 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-full border border-amber-400/30 flex items-center gap-1 text-xs font-bold text-amber-400 shadow">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span>{venue.rating.toFixed(2)}</span>
                    <span className="text-[10px] text-slate-400 font-normal">({venue.reviewsCount})</span>
                  </div>

                  {/* Docking Fee Badge */}
                  <div className="absolute bottom-3 right-3 bg-black/80 backdrop-blur-md px-2.5 py-0.5 rounded text-[11px] font-mono text-emerald-300 border border-emerald-500/40">
                    {venue.dockingFee === 0 ? 'FREE DOCKING' : `Fee: ${venue.dockingFee.toLocaleString()} ‡`}
                  </div>
                </div>

                {/* Card Content Body */}
                <div className="p-5 space-y-4">
                  {/* Title & Owner */}
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors leading-tight line-clamp-1">
                      {venue.name}
                    </h3>
                    
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <div className="w-4 h-4 rounded-full overflow-hidden bg-slate-800 border border-slate-700">
                        {venue.ownerAvatar ? (
                          <img src={(venue.ownerAvatar) || undefined} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-blue-500" />
                        )}
                      </div>
                      <span className="truncate">Proprietor: <strong className="text-slate-300">{venue.ownerName}</strong></span>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-300/90 leading-relaxed line-clamp-2">
                    {venue.description}
                  </p>

                  {/* Amenities Chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {venue.amenities.slice(0, 3).map((amenity, aIdx) => (
                      <span
                        key={aIdx}
                        className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800/90 text-slate-300 border border-slate-700"
                      >
                        {amenity}
                      </span>
                    ))}
                    {venue.amenities.length > 3 && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-800/50 text-slate-500">
                        +{venue.amenities.length - 3} more
                      </span>
                    )}
                  </div>

                  {/* Meta Details Row */}
                  <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-800/80 text-[11px]">
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <MapPin size={12} className="text-cyan-400 shrink-0" />
                      <span className="truncate">{venue.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-400 justify-end">
                      <Users size={12} className="text-blue-400 shrink-0" />
                      <span>{venue.visitors.toLocaleString()} visitors</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Action Footer */}
              <div className="p-5 pt-0">
                <button
                  onClick={() => handleRequestClearance(venue)}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-slate-800 to-slate-800 hover:from-blue-600 hover:to-cyan-600 text-slate-200 hover:text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow"
                >
                  <Eye size={14} />
                  <span>Request Clearance & Visit</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* CLEARANCE DENIAL / SECURITY CHECKPOINT TRANSMISSION MODAL */}
      <AnimatePresence>
        {denialModalOpen && deniedVenue && denialDetails && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative w-full max-w-xl bg-slate-950 border-2 border-red-500/60 rounded-2xl shadow-[0_0_60px_rgba(239,68,68,0.3)] overflow-hidden text-slate-100"
            >
              {/* Header */}
              <div className="p-4 sm:p-5 bg-gradient-to-r from-red-950/80 via-slate-900 to-slate-950 border-b border-red-500/30 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-400/50 flex items-center justify-center text-red-400">
                    <Shield size={20} />
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-black uppercase tracking-wider text-red-400">
                      Clearance Transmission: Access Denied
                    </h2>
                    <p className="text-xs text-slate-400 font-mono">
                      Target: {deniedVenue.name} ({deniedVenue.sector})
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setDenialModalOpen(false)}
                  className="p-2 text-slate-400 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Body */}
              <div className="p-5 sm:p-6 space-y-4">
                {/* Gatekeeper Card */}
                <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-900/90 border border-red-500/20">
                  <img
                    src={(denialDetails.gatekeeperAvatar) || undefined}
                    alt={denialDetails.gatekeeper}
                    className="w-14 h-14 rounded-xl object-cover border border-red-400/40 shrink-0"
                  />
                  <div className="space-y-1">
                    <div className="text-xs font-mono font-bold text-red-300 uppercase">
                      {denialDetails.gatekeeper}
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed italic">
                      "{denialDetails.reason}"
                    </p>
                  </div>
                </div>

                {/* Resolution Tactical Options */}
                <div className="space-y-2 pt-2">
                  <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                    Choose Approach Vector:
                  </div>

                  {/* Option 1: Bribe */}
                  <button
                    onClick={handleBribeGatekeeper}
                    className="w-full p-3 rounded-xl bg-slate-900 hover:bg-amber-950/40 border border-amber-500/30 hover:border-amber-400 flex items-center justify-between text-xs transition"
                  >
                    <div className="flex items-center gap-2 text-amber-300 font-bold">
                      <DollarSign size={16} />
                      <span>Grease the Palms (Bribe Security)</span>
                    </div>
                    <span className="font-mono font-bold text-amber-400 bg-amber-950/60 px-2 py-1 rounded border border-amber-500/30">
                      -{denialDetails.bribeCost.toLocaleString()} ‡ Credits
                    </span>
                  </button>

                  {/* Option 2: Slice */}
                  <button
                    onClick={handleSliceSecurity}
                    disabled={sliceProgress}
                    className="w-full p-3 rounded-xl bg-slate-900 hover:bg-cyan-950/40 border border-cyan-500/30 hover:border-cyan-400 flex items-center justify-between text-xs transition disabled:opacity-50"
                  >
                    <div className="flex items-center gap-2 text-cyan-300 font-bold">
                      <Zap size={16} />
                      <span>{sliceProgress ? 'Slicing Defense Grid...' : 'Deploy Datapad Slicer (Hack Mooring)'}</span>
                    </div>
                    <span className="font-mono text-cyan-400 text-[10px]">
                      Difficulty DC {denialDetails.sliceDifficulty}
                    </span>
                  </button>

                  {/* Option 3: Diplomatic Appeal */}
                  <button
                    onClick={handleDiplomaticCharm}
                    className="w-full p-3 rounded-xl bg-slate-900 hover:bg-blue-950/40 border border-blue-500/30 hover:border-blue-400 flex items-center justify-between text-xs transition"
                  >
                    <div className="flex items-center gap-2 text-blue-300 font-bold">
                      <MessageSquare size={16} />
                      <span>Diplomatic Charm / Smuggler Bluff</span>
                    </div>
                    <span className="font-mono text-blue-400 text-[10px]">
                      Persuasion Roll
                    </span>
                  </button>
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 bg-black/40 border-t border-slate-800 flex justify-end">
                <button
                  onClick={() => setDenialModalOpen(false)}
                  className="px-4 py-2 text-xs font-mono uppercase text-slate-400 hover:text-white"
                >
                  Abadon Docking & Orbit
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* VENUE EXPLORATION & IN-VENUE ROLEPLAY COMMS MODAL */}
      <AnimatePresence>
        {isVisiting && selectedVenue && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-4xl max-h-[90vh] flex flex-col bg-slate-950 border-2 border-cyan-500/50 rounded-2xl shadow-[0_0_50px_rgba(6,182,212,0.3)] overflow-hidden text-slate-100"
            >
              {/* Modal Header */}
              <div className="p-4 sm:p-5 border-b border-cyan-500/30 bg-gradient-to-r from-blue-950/80 via-slate-900 to-cyan-950/70 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center text-cyan-300">
                    <Building size={20} />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-black uppercase tracking-wider text-white">
                      {selectedVenue.name}
                    </h2>
                    <div className="flex items-center gap-2 text-xs text-cyan-300/80 font-mono">
                      <span>{selectedVenue.sector}</span>
                      <span>•</span>
                      <span>{selectedVenue.location}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setIsVisiting(false)}
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
                >
                  <X size={20} />
                </button>
              </div>

              {/* In-Venue Nav Tabs */}
              <div className="flex items-center border-b border-slate-800 bg-slate-900/60 px-4 pt-2 gap-2 text-xs font-mono">
                <button
                  onClick={() => setVenueActiveTab('chambers')}
                  className={`px-4 py-2.5 rounded-t-xl font-bold uppercase tracking-wider transition flex items-center gap-2 ${
                    venueActiveTab === 'chambers'
                      ? 'bg-slate-950 text-cyan-300 border-t-2 border-cyan-400'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Compass size={14} />
                  <span>Chambers & Interior</span>
                </button>

                <button
                  onClick={() => setVenueActiveTab('comms')}
                  className={`px-4 py-2.5 rounded-t-xl font-bold uppercase tracking-wider transition flex items-center gap-2 relative ${
                    venueActiveTab === 'comms'
                      ? 'bg-slate-950 text-cyan-300 border-t-2 border-cyan-400'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <MessageSquare size={14} />
                  <span>In-Venue Roleplay Comms</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </button>

                <button
                  onClick={() => setVenueActiveTab('guestbook')}
                  className={`px-4 py-2.5 rounded-t-xl font-bold uppercase tracking-wider transition flex items-center gap-2 ${
                    venueActiveTab === 'guestbook'
                      ? 'bg-slate-950 text-cyan-300 border-t-2 border-cyan-400'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Star size={14} />
                  <span>Guestbook & Tip Jar</span>
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
                
                {/* Visit Blessing Banner */}
                {visitBlessingActive && (
                  <div className="p-3 bg-gradient-to-r from-cyan-950/80 to-blue-950/80 border border-cyan-400/40 rounded-xl text-cyan-200 text-xs font-mono flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles size={16} className="text-cyan-400 animate-spin" />
                      <span>{visitBlessingActive}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-cyan-400/20 text-cyan-300 text-[10px] font-bold">ACTIVE</span>
                  </div>
                )}

                {/* TAB 1: CHAMBERS */}
                {venueActiveTab === 'chambers' && (
                  <div className="space-y-6">
                    {/* Rooms Interior Carousel / Viewer */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                          <Compass size={13} /> Interior Chambers & Galleries
                        </label>
                        <div className="text-xs font-mono text-slate-400">
                          Room {activeRoomIndex + 1} of {selectedVenue.rooms.length}
                        </div>
                      </div>

                      {/* Active Room Viewer */}
                      {selectedVenue.rooms[activeRoomIndex] && (
                        <div className="relative h-64 sm:h-72 rounded-xl overflow-hidden border border-slate-800 bg-slate-900 group">
                          <img
                            src={(selectedVenue.rooms[activeRoomIndex].imageUrl) || undefined}
                            alt={selectedVenue.rooms[activeRoomIndex].name}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                          
                          <div className="absolute bottom-4 left-4 right-4 space-y-2">
                            <h4 className="text-base sm:text-lg font-black uppercase text-white tracking-wide">
                              {selectedVenue.rooms[activeRoomIndex].name}
                            </h4>
                            <p className="text-xs text-slate-200 max-w-xl">
                              {selectedVenue.rooms[activeRoomIndex].description}
                            </p>
                            
                            {/* Features */}
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {selectedVenue.rooms[activeRoomIndex].features.map((feat, fIdx) => (
                                <span
                                  key={fIdx}
                                  className="px-2 py-0.5 rounded text-[10px] font-mono bg-black/60 text-cyan-300 border border-cyan-500/30"
                                >
                                  ⚡ {feat}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Room Selector Pills */}
                      <div className="flex items-center gap-2 overflow-x-auto pb-1">
                        {selectedVenue.rooms.map((room, rIdx) => (
                          <button
                            key={room.id}
                            onClick={() => { playSound('click'); setActiveRoomIndex(rIdx); }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition ${
                              activeRoomIndex === rIdx
                                ? 'bg-cyan-500 text-black font-bold'
                                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                            }`}
                          >
                            {room.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Amenities & Quick Info */}
                    <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
                      <div className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles size={13} /> Venue Amenities & Sovereign Perks
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedVenue.amenities.map((am, idx) => (
                          <span key={idx} className="px-2.5 py-1 rounded text-xs font-mono bg-blue-950/60 text-blue-200 border border-blue-500/30">
                            ✓ {am}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: IN-VENUE ROLEPLAY COMMS */}
                {venueActiveTab === 'comms' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-mono text-cyan-300 uppercase font-bold flex items-center gap-2">
                        <Users size={14} />
                        <span>Live Sanctuary Comms Channel</span>
                        <span className="text-[10px] text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                          {selectedVenue.ownerName} & Patrons Present
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-slate-400">
                        Fast In-Character Comm Relay
                      </div>
                    </div>

                    {/* Chat Stream Window */}
                    <div className="h-64 sm:h-72 overflow-y-auto space-y-3 p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                      {venueRpMessages.map(msg => (
                        <div
                          key={msg.id}
                          className={`flex items-start gap-3 ${
                            msg.sender === activeCharacter?.name ? 'flex-row-reverse' : ''
                          }`}
                        >
                          <img
                            src={(msg.avatar) || undefined}
                            alt={msg.sender}
                            className="w-8 h-8 rounded-lg object-cover border border-slate-700 shrink-0"
                          />
                          <div
                            className={`max-w-[80%] rounded-xl p-3 text-xs space-y-1 ${
                              msg.sender === activeCharacter?.name
                                ? 'bg-cyan-600/30 border border-cyan-400/40 text-cyan-100'
                                : msg.isAi
                                ? 'bg-slate-800/90 border border-slate-700 text-slate-200'
                                : 'bg-blue-900/40 border border-blue-500/30 text-blue-100'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 text-[10px] font-mono opacity-80">
                              <span className="font-bold">{msg.sender}</span>
                              {msg.faction && <span>[{msg.faction}]</span>}
                            </div>
                            <p className="leading-relaxed">{msg.text}</p>
                          </div>
                        </div>
                      ))}

                      {isAiReplying && (
                        <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 italic">
                          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                          <span>Venue inhabitants transmitting response...</span>
                        </div>
                      )}
                    </div>

                    {/* Quick RP Action Chips */}
                    <div className="flex flex-wrap gap-2">
                      {[
                        "Order Valkor Ale from the bartender",
                        "Inquire about sector rumors and bounties",
                        "Challenge patrons to a game of Starfall",
                        "Compliment the architecture and decor"
                      ].map((prompt, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setVenueRpInput(prompt);
                          }}
                          className="px-2.5 py-1 rounded-lg text-[10px] font-mono bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                        >
                          💬 "{prompt}"
                        </button>
                      ))}
                    </div>

                    {/* Message Input Box */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder={`Broadcast in ${selectedVenue.name} comms as ${activeCharacter?.name}...`}
                        value={venueRpInput}
                        onChange={(e) => setVenueRpInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleSendVenueRpMessage(); }}
                        className="flex-1 px-4 py-2.5 rounded-xl bg-black/70 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                      />
                      <button
                        onClick={handleSendVenueRpMessage}
                        disabled={!venueRpInput.trim() || isAiReplying}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-black font-black text-xs uppercase tracking-wider flex items-center gap-1.5 disabled:opacity-50 transition shadow"
                      >
                        <Send size={13} />
                        <span>Send</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB 3: GUESTBOOK & TIP JAR */}
                {venueActiveTab === 'guestbook' && (
                  <div className="space-y-6">
                    {/* Tip Jar */}
                    <div className="p-4 rounded-xl bg-gradient-to-br from-amber-950/40 via-slate-900 to-slate-900 border border-amber-500/30 space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-mono font-bold text-amber-300 uppercase">
                        <span className="flex items-center gap-1.5">
                          <Gift size={13} /> Support Proprietor's Tip Jar
                        </span>
                        <span>Total Tips: {(selectedVenue.totalTipsEarned || 0).toLocaleString()} ‡</span>
                      </div>
                      <p className="text-[11px] text-slate-300">
                        Drop credits to support {selectedVenue.ownerName}'s maintenance of this sovereign sanctuary.
                      </p>
                      <div className="flex items-center gap-2 pt-1">
                        {[100, 500, 2500].map(tipAmount => (
                          <button
                            key={tipAmount}
                            onClick={() => handleSendTip(tipAmount)}
                            className="flex-1 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-300 font-mono font-bold text-xs transition"
                          >
                            +{tipAmount.toLocaleString()} ‡
                          </button>
                        ))}
                      </div>
                    </div>

                    {tipSuccessMessage && (
                      <div className="p-3 bg-emerald-950/70 border border-emerald-500/50 rounded-xl text-emerald-300 text-xs font-mono flex items-center gap-2">
                        <CheckCircle2 size={14} />
                        <span>{tipSuccessMessage}</span>
                      </div>
                    )}

                    {/* Persistent Guestbook Section */}
                    <div className="space-y-3 pt-2 border-t border-slate-800">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                          <MessageSquare size={13} /> Sovereign Guestbook & Visitor Logs
                        </label>
                        <span className="text-xs font-mono text-slate-400">{guestbookEntries.length} Inscriptions</span>
                      </div>

                      {/* Leave Message Form */}
                      <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="text-slate-300">Sign Guestbook as <strong className="text-white">{activeCharacter?.name}</strong>:</span>
                          <div className="flex items-center gap-1">
                            <span className="text-slate-400">Rating:</span>
                            {[1, 2, 3, 4, 5].map(starVal => (
                              <button
                                key={starVal}
                                onClick={() => setGuestbookRating(starVal)}
                                className="p-0.5 text-amber-400 hover:scale-110 transition"
                              >
                                <Star size={14} className={starVal <= guestbookRating ? 'fill-amber-400' : 'text-slate-600'} />
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Inscribe a visitor review or message in this establishment's permanent log..."
                            value={newGuestbookMessage}
                            onChange={(e) => setNewGuestbookMessage(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') handleSendGuestbook(); }}
                            className="flex-1 px-3.5 py-2.5 rounded-lg bg-black/60 border border-slate-700 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-400"
                          />
                          <button
                            onClick={handleSendGuestbook}
                            disabled={isSubmittingGuestbook || !newGuestbookMessage.trim()}
                            className="px-4 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-black text-xs uppercase tracking-wider flex items-center gap-1.5 disabled:opacity-50 transition"
                          >
                            <Send size={13} />
                            <span>Sign</span>
                          </button>
                        </div>
                      </div>

                      {/* Logs List */}
                      <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                        {guestbookEntries.map(entry => (
                          <div key={entry.id} className="p-3 rounded-lg bg-slate-900/50 border border-slate-800/80 space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-white">{entry.visitorName}</span>
                                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 px-1.5 py-0.2 rounded border border-cyan-500/20">
                                  {entry.visitorFaction || 'Traveler'}
                                </span>
                                {entry.tipAmount ? (
                                  <span className="text-[10px] font-mono text-amber-300 bg-amber-950/60 px-1.5 py-0.2 rounded border border-amber-500/20">
                                    Tipped +{entry.tipAmount} ‡
                                  </span>
                                ) : null}
                              </div>
                              <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono">
                                {entry.rating && (
                                  <span className="flex items-center gap-0.5 text-amber-400 font-bold">
                                    <Star size={10} className="fill-amber-400" /> {entry.rating}
                                  </span>
                                )}
                                <span>{new Date(entry.timestamp).toLocaleDateString()}</span>
                              </div>
                            </div>
                            <p className="text-xs text-slate-300 leading-relaxed italic">
                              "{entry.message}"
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t border-slate-800 bg-black/40 flex items-center justify-end">
                <button
                  onClick={() => setIsVisiting(false)}
                  className="px-6 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider transition"
                >
                  Depart Sanctuary
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* REGISTER MY PROPERTY / STRONGHOLD MODAL */}
      <AnimatePresence>
        {showRegisterModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-slate-950 border-2 border-blue-500/50 rounded-2xl shadow-[0_0_50px_rgba(59,130,246,0.3)] overflow-hidden text-slate-100"
            >
              {/* Modal Top */}
              <div className="p-4 sm:p-5 border-b border-blue-500/30 bg-gradient-to-r from-blue-950/80 via-slate-900 to-cyan-950/70 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/50 flex items-center justify-center text-blue-400">
                    <Plus size={20} />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-black uppercase tracking-wider text-white">
                      Publish Stronghold or Public Venue
                    </h2>
                    <p className="text-xs text-blue-200/80 font-mono">
                      Registering property under proprietor: <strong className="text-white">{activeCharacter?.name}</strong>
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setShowRegisterModal(false)}
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Form Body */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-xs">
                
                {/* Property Name */}
                <div className="space-y-1">
                  <label className="font-mono text-slate-300 uppercase tracking-wider block">1. Property / Venue Name *</label>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Shadow Haven Sky-Lounge, Iron Forge of Valdris..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-black/60 border border-slate-700 text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-400"
                  />
                </div>

                {/* Category & Sector Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-mono text-slate-300 uppercase tracking-wider block">2. Venue Classification</label>
                    <select
                      value={regCategory}
                      onChange={(e) => setRegCategory(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-black/60 border border-slate-700 text-white focus:outline-none focus:border-blue-400"
                    >
                      <option value="stronghold">Sovereign Stronghold</option>
                      <option value="cantina">Cantina & Lounge</option>
                      <option value="guild_hall">Clan & Guild Foundry</option>
                      <option value="luxury_estate">Luxury Sky-Villa</option>
                      <option value="trading_post">Trade Outpost & Market</option>
                      <option value="temple">Ancient Temple / Sanctuary</option>
                      <option value="hangar">Starship Hangar & Shipyard</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-mono text-slate-300 uppercase tracking-wider block">3. Planetary Sector</label>
                    <select
                      value={regSector}
                      onChange={(e) => setRegSector(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-black/60 border border-slate-700 text-white focus:outline-none focus:border-blue-400"
                    >
                      {SECTOR_OPTIONS.filter(s => s !== 'All Sectors').map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Location & Docking Fee */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-mono text-slate-300 uppercase tracking-wider block">4. Precise Location Details *</label>
                    <input
                      type="text"
                      value={regLocation}
                      onChange={(e) => setRegLocation(e.target.value)}
                      placeholder="e.g. Upper Level 5127, Mount Juran Spires..."
                      className="w-full px-3.5 py-2.5 rounded-lg bg-black/60 border border-slate-700 text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-400"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-mono text-slate-300 uppercase tracking-wider block">5. Docking Fee (0 = Free Entry)</label>
                    <input
                      type="number"
                      min={0}
                      max={10000}
                      value={regDockingFee}
                      onChange={(e) => setRegDockingFee(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-black/60 border border-slate-700 text-white focus:outline-none focus:border-blue-400 font-mono"
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1">
                  <label className="font-mono text-slate-300 uppercase tracking-wider block">6. Establishment Lore & Description</label>
                  <textarea
                    rows={3}
                    value={regDescription}
                    onChange={(e) => setRegDescription(e.target.value)}
                    placeholder="Describe the architectural majesty, atmosphere, or welcoming rules of your sanctuary..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-black/60 border border-slate-700 text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-400 resize-none"
                  />
                </div>

                {/* Cover Image URL */}
                <div className="space-y-1">
                  <label className="font-mono text-slate-300 uppercase tracking-wider block">7. Cover Image Banner URL</label>
                  <input
                    type="text"
                    value={regCoverImage}
                    onChange={(e) => setRegCoverImage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-black/60 border border-slate-700 text-white focus:outline-none focus:border-blue-400 text-xs font-mono"
                  />
                </div>

                {/* Amenities Checklist */}
                <div className="space-y-2">
                  <label className="font-mono text-slate-300 uppercase tracking-wider block">8. Property Amenities Checklist</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {allAvailableAmenities.map(am => {
                      const isChecked = regAmenities.includes(am);
                      return (
                        <div
                          key={am}
                          onClick={() => toggleAmenity(am)}
                          className={`p-2 rounded-lg border cursor-pointer flex items-center justify-between text-[11px] font-mono transition ${
                            isChecked
                              ? 'bg-blue-950/60 border-blue-400 text-cyan-300 font-bold'
                              : 'bg-black/40 border-slate-800 text-slate-400 hover:border-slate-700'
                          }`}
                        >
                          <span className="truncate">{am}</span>
                          {isChecked && <CheckCircle2 size={13} className="text-cyan-400 shrink-0" />}
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>

              {/* Modal Bottom Actions */}
              <div className="p-4 border-t border-slate-800 bg-black/40 flex items-center justify-between">
                <button
                  onClick={() => setShowRegisterModal(false)}
                  className="px-4 py-2.5 text-xs font-bold uppercase text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRegisterProperty}
                  disabled={isRegistering}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-400 hover:to-cyan-400 text-black font-black text-xs uppercase tracking-wider shadow-lg flex items-center gap-2 disabled:opacity-50 transition"
                >
                  <Building size={15} />
                  <span>{isRegistering ? 'Publishing to StarNet...' : 'Publish to Galactic Directory'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
