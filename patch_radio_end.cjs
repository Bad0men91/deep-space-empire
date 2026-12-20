const fs = require('fs');

let file = fs.readFileSync('src/components/HolonetRadio.tsx', 'utf8');

const oldRefs = `  const handleNextTrackRef = useRef<(() => void) | null>(null);`;
const newRefs = `  const handleNextTrackRef = useRef<(() => void) | null>(null);
  const handleTrackEndRef = useRef<(() => void) | null>(null);`;
file = file.replace(oldRefs, newRefs);

const oldUseEffect = `  useEffect(() => {
    handleNextTrackRef.current = handleNextTrack;
  });

  useEffect(() => {
    // Initialize audio element
    const onEnded = () => {
      if (handleNextTrackRef.current) {
        handleNextTrackRef.current();
      }
    };`;

const newUseEffect = `  useEffect(() => {
    handleNextTrackRef.current = handleNextTrack;
    handleTrackEndRef.current = handleTrackEnd;
  });

  useEffect(() => {
    // Initialize audio element
    const onEnded = () => {
      if (handleTrackEndRef.current) {
        handleTrackEndRef.current();
      }
    };`;
file = file.replace(oldUseEffect, newUseEffect);

const oldNextTrack = `  const handleNextTrack = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    let nextIndex = Math.floor(Math.random() * TRACKS.length);
    const prevIndex = currentTrackIndexRef.current;
    if (nextIndex === prevIndex) {
      nextIndex = (nextIndex + 1) % TRACKS.length;
    }
    setCurrentTrackIndex(nextIndex);
    playTrackWithDJ(nextIndex, prevIndex);
  };`;

const newNextTrack = `  const handleNextTrack = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    let nextIndex = Math.floor(Math.random() * TRACKS.length);
    const prevIndex = currentTrackIndexRef.current;
    if (nextIndex === prevIndex) {
      nextIndex = (nextIndex + 1) % TRACKS.length;
    }
    setCurrentTrackIndex(nextIndex);
    playTrackWithDJ(nextIndex, prevIndex);
  };

  const handleTrackEnd = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    let nextIndex = Math.floor(Math.random() * TRACKS.length);
    const prevIndex = currentTrackIndexRef.current;
    if (nextIndex === prevIndex) {
      nextIndex = (nextIndex + 1) % TRACKS.length;
    }
    setCurrentTrackIndex(nextIndex);
    
    setIsPlaying(true);
    const track = TRACKS[nextIndex];
    if (audioRef.current) {
      audioRef.current.src = track.url;
      if (isPlayingRef.current) {
        audioRef.current.play().catch(console.error);
      }
    }
  };`;
file = file.replace(oldNextTrack, newNextTrack);

fs.writeFileSync('src/components/HolonetRadio.tsx', file);
