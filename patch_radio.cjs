const fs = require('fs');
let code = fs.readFileSync('src/components/HolonetRadio.tsx', 'utf8');

// Replace the useEffect for audio init with a safer version
code = code.replace(
  "audioRef.current.addEventListener('ended', onEnded);",
  "audioRef.current.onended = onEnded;"
);

// Remove the event listener cleanup since we use onended
code = code.replace(
  "audioRef.current.removeEventListener('ended', onEnded);",
  "audioRef.current.onended = null;"
);

// Sometimes onended doesn't fire if the browser suspends. Let's add a timeupdate check? No, onended usually works.
// Wait, is 'onEnded' triggering? 

fs.writeFileSync('src/components/HolonetRadio.tsx', code);
