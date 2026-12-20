const fs = require('fs');
let code = fs.readFileSync('src/components/ShipManager.tsx', 'utf8');

const logsAndCrewContent = `
        ) : activeTab === 'logs' ? (
          <div className="bg-[#0b141e]/80 backdrop-blur-sm p-6 border border-[var(--color-border)] max-w-3xl mx-auto mt-4">
            <h3 className="text-sm font-bold text-[#34d399] uppercase tracking-widest mb-6 flex items-center gap-2 border-b border-[var(--color-border)] pb-2">
              <Book size={16} /> Captain's Log
            </h3>
            
            <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
              {shipLogs.length === 0 ? (
                <div className="text-[10px] uppercase font-mono opacity-50 text-center py-4">No log entries found.</div>
              ) : (
                shipLogs.map((log, i) => (
                  <div key={i} className="bg-[var(--color-bg-deep)] border border-[var(--color-border)] p-4">
                    <div className="text-[10px] text-[var(--color-primary)] font-mono mb-2">{new Date(log.createdAt).toLocaleString()}</div>
                    <div className="text-sm text-white font-mono">{log.text}</div>
                  </div>
                ))
              )}
            </div>
            
            <div className="flex gap-2">
              <input 
                type="text"
                value={newLog}
                onChange={e => setNewLog(e.target.value)}
                placeholder="Enter new log entry..."
                className="flex-1 bg-[var(--color-bg-deep)] border border-[var(--color-border)] text-white px-4 py-2 font-mono text-sm focus:border-[#34d399] focus:outline-none"
                onKeyDown={e => {
                  if (e.key === 'Enter' && newLog.trim()) {
                    setShipLogs([{ text: newLog, createdAt: Date.now() }, ...shipLogs]);
                    setNewLog('');
                  }
                }}
              />
              <button 
                onClick={() => {
                  if (newLog.trim()) {
                    setShipLogs([{ text: newLog, createdAt: Date.now() }, ...shipLogs]);
                    setNewLog('');
                  }
                }}
                className="bg-[var(--color-bg-deep)] border border-[#34d399] text-[#34d399] hover:bg-[#34d399] hover:text-black px-4 font-bold uppercase tracking-widest transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        ) : activeTab === 'crew' ? (
          <div className="bg-[#0b141e]/80 backdrop-blur-sm p-6 border border-[var(--color-border)] max-w-3xl mx-auto mt-4">
            <h3 className="text-sm font-bold text-[#a78bfa] uppercase tracking-widest mb-6 flex items-center gap-2 border-b border-[var(--color-border)] pb-2">
              <Users size={16} /> AI Crew Comms
            </h3>
            
            <div className="flex flex-col h-[50vh]">
              <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-4 mb-4">
                {crewChat.map((msg, i) => (
                  <div key={i} className={\`flex \${msg.sender === 'Captain' ? 'justify-end' : 'justify-start'}\`}>
                    <div className={\`max-w-[80%] p-3 border \${msg.sender === 'Captain' ? 'bg-[var(--color-bg-panel)] border-[var(--color-primary)] text-white' : 'bg-[#a78bfa]/10 border-[#a78bfa]/50 text-[#eaddff]'}\`}>
                      <div className="text-[10px] uppercase font-bold tracking-widest mb-1 opacity-70 flex items-center gap-2">
                         {msg.sender === 'Captain' ? '' : <Bot size={12} />} {msg.sender}
                      </div>
                      <div className="text-sm font-mono leading-relaxed">{msg.text}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input 
                  type="text"
                  value={crewInput}
                  onChange={e => setCrewInput(e.target.value)}
                  placeholder="Give orders to the crew..."
                  className="flex-1 bg-[var(--color-bg-deep)] border border-[var(--color-border)] text-white px-4 py-3 font-mono text-sm focus:border-[#a78bfa] focus:outline-none"
                  onKeyDown={e => {
                    if (e.key === 'Enter' && crewInput.trim()) {
                      const newMsg = { sender: 'Captain', text: crewInput };
                      setCrewChat([...crewChat, newMsg]);
                      setCrewInput('');
                      setTimeout(() => {
                        const responses = [
                          "Order acknowledged, Captain.",
                          "Calculating vectors now.",
                          "We're on it.",
                          "Systems nominal. Proceeding.",
                          "I wouldn't advise that, but adjusting.",
                          "Aye, Captain."
                        ];
                        setCrewChat(prev => [...prev, { sender: 'AI Crew', text: responses[Math.floor(Math.random() * responses.length)] }]);
                      }, 1000);
                    }
                  }}
                />
                <button 
                  onClick={() => {
                    if (crewInput.trim()) {
                      const newMsg = { sender: 'Captain', text: crewInput };
                      setCrewChat([...crewChat, newMsg]);
                      setCrewInput('');
                      setTimeout(() => {
                        setCrewChat(prev => [...prev, { sender: 'AI Crew', text: "Executing order." }]);
                      }, 1000);
                    }
                  }}
                  className="bg-[var(--color-bg-deep)] border border-[#a78bfa] text-[#a78bfa] hover:bg-[#a78bfa] hover:text-black px-6 font-bold flex items-center transition-colors"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </div>
`;

code = code.replace(
  "import { ChevronLeft, Wrench, Settings, MessageSquare, Package, PaintBucket, Book, Users, Send } from 'lucide-react';",
  "import { ChevronLeft, Wrench, Settings, MessageSquare, Package, PaintBucket, Book, Users, Send, Bot } from 'lucide-react';"
);

code = code.replace(
  ") : activeTab === 'roleplay' ? (",
  logsAndCrewContent + "\n        ) : activeTab === 'roleplay' ? ("
);

fs.writeFileSync('src/components/ShipManager.tsx', code);
