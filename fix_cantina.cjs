const fs = require('fs');
let code = fs.readFileSync('src/components/Cantina.tsx', 'utf8');

const targetFunction = `  const handleSend = () => {
    if (!input.trim()) return;
    const newMsg = { sender: 'You', text: input, isAi: false };
    setMessages(prev => [...prev, newMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const responses = [
        "I heard the Dark Order is doubling patrols in the outer rim.",
        "You looking for work? Check the Bounty Board.",
        "Another Corellian Ale? Coming right up.",
        "Keep your voice down, there are informants everywhere.",
        "You don't want to mess with the syndicates right now, trust me.",
        "I've seen a lot of folks like you come through here. Most don't leave."
      ];
      setMessages(prev => [...prev, { 
        sender: 'Bartender', 
        text: responses[Math.floor(Math.random() * responses.length)], 
        isAi: true 
      }]);
      setIsTyping(false);
    }, 1500);
  };`;

const replacementFunction = `  const handleSend = async () => {
    if (!input.trim()) return;
    const newMsg = { sender: 'You', text: input, isAi: false };
    const newHistory = [...messages, newMsg];
    setMessages(newHistory);
    setInput('');
    setIsTyping(true);

    try {
      const res = await fetch('/api/ai/cantina/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input, history: newHistory })
      });
      const data = await res.json();
      
      setMessages(prev => [...prev, { 
        sender: 'Bartender', 
        text: data.response || data.error || "...", 
        isAi: true 
      }]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { 
        sender: 'Bartender', 
        text: "*ignores you*", 
        isAi: true 
      }]);
    } finally {
      setIsTyping(false);
    }
  };`;

code = code.replace(targetFunction, replacementFunction);
fs.writeFileSync('src/components/Cantina.tsx', code);
