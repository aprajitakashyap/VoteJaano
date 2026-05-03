'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { auth, logActivity } from '@/lib/firebase';
import { signInAnonymously } from 'firebase/auth';
import { askGemini } from '@/lib/gemini';

export default function Home() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isEvmOpen, setIsEvmOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'bot', text: string }[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [voting, setVoting] = useState(false);
  const [slip, setSlip] = useState<string | null>(null);
  
  // Booth Search State
  const [epic, setEpic] = useState('');
  const [boothFound, setBoothFound] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Firebase Anonymous Auth
    if (auth) {
      signInAnonymously(auth).catch(console.error);
    }
    
    // Initial bot message
    setMessages([{ role: 'bot', text: 'Namaste! Main Chunav Mitra hoon. Main election process ke baare mein aapki kya madad kar sakta hoon? (English or Hindi)' }]);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || isTyping) return;
    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsTyping(true);
    
    const response = await askGemini(userMessage);
    setIsTyping(false);
    setMessages(prev => [...prev, { role: 'bot', text: response }]);
  };

  const handleEvmClick = (party: string) => {
    if (voting) return;
    setVoting(true);
    
    // Play visual feedback for beep
    setSlip(party);
    
    // Log the vote
    logActivity('evm_vote', { party });
    
    setTimeout(() => {
      setSlip(null);
      setVoting(false);
    }, 4000);
  };

  const handleBoothSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (epic.length > 5) {
      setBoothFound(true);
      logActivity('booth_search', { epic });
    } else {
      alert("Please enter a valid EPIC number (e.g., ABC1234567)");
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg-color)' }}>
      {/* Simple Navbar */}
      <nav style={{ padding: '1.5rem 0', position: 'fixed', width: '100%', zIndex: 100, background: 'rgba(253, 251, 240, 0.9)', backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <a href="#" className="logo" style={{ color: 'var(--text-primary)', fontWeight: 800, fontSize: '1.6rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
             🗳️ Vote<span style={{ color: 'var(--primary)' }}>Jaano</span>
          </a>
          <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
            <a href="#booth" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 600 }}>Booth Locator</a>
            <a href="#impact" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 600 }}>Impact</a>
            <button className="btn btn-outline" onClick={() => setIsChatOpen(true)}>AI Help</button>
          </div>
        </div>
      </nav>

      {/* Hero Section with Shimmer */}
      <section className="hero" style={{ paddingTop: '160px', paddingBottom: '80px' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '4rem', alignItems: 'center' }}>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="shimmer-text">Know Your Vote.<br />Own Your Democracy.</h1>
            <p style={{ fontSize: '1.5rem', color: 'var(--text-secondary)', marginTop: '1.5rem', maxWidth: '600px', fontWeight: 500 }}>
              Minimal. Powerful. Relatable. <br />Bridge the gap between apathy and action in minutes.
            </p>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '2.5rem' }}>
              <button className="btn btn-primary" onClick={() => setIsEvmOpen(true)}>Try Simulator</button>
              <button className="btn btn-outline" onClick={() => setIsChatOpen(true)}>Ask AI Mitra</button>
            </div>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
          >
             <div style={{ padding: '1rem', background: 'white', borderRadius: '20px', boxShadow: 'var(--box-shadow)', border: '1px solid #eee' }}>
                <img src="/assets/hero.png" alt="Election India" style={{ width: '100%', borderRadius: '15px' }} />
             </div>
          </motion.div>
        </div>
      </section>

      {/* Booth Finder - Tricolor Theme */}
      <section id="booth" className="container" style={{ padding: '6rem 0' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '2.2rem' }}>Apna Booth Khojo</h2>
          <div style={{ width: '50px', height: '4px', background: 'var(--accent)', margin: '1rem auto' }}></div>
        </div>
        <div className="card" style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
          <form onSubmit={handleBoothSearch} style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
             <input 
               type="text" 
               placeholder="Voter ID (EPIC Number)..." 
               value={epic}
               onChange={(e) => setEpic(e.target.value.toUpperCase())}
               style={{ flex: 1, padding: '1rem 1.5rem', borderRadius: '8px', border: '1px solid #ddd', background: 'var(--surface-light)', color: 'var(--text-primary)', fontSize: '1rem', outline: 'none' }}
             />
             <button type="submit" className="btn btn-primary">Search</button>
          </form>
          
          <AnimatePresence>
            {boothFound && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{ background: 'var(--surface-light)', padding: '2rem', borderRadius: '10px', borderLeft: '6px solid var(--accent)', textAlign: 'left' }}
              >
                <h3 style={{ color: 'var(--accent)', marginBottom: '1rem' }}>Location Found</h3>
                <p><strong>Station:</strong> Govt. High School, Sector 4, Mumbai</p>
                <p><strong>Booth No:</strong> 42 | Ground Floor</p>
                <button className="btn btn-outline" style={{ marginTop: '1.5rem', width: '100%', fontSize: '0.8rem' }}>View on Google Maps 📍</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Mission Section */}
      <section style={{ background: '#FFFDF5', padding: '6rem 0', borderTop: '1px solid #eee' }}>
        <div className="container" style={{ maxWidth: '900px', textAlign: 'center' }}>
          <span style={{ background: 'var(--accent)', color: 'white', padding: '0.5rem 1rem', borderRadius: '30px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Our Mission</span>
          <h2 style={{ marginTop: '1.5rem', fontSize: '2.5rem' }}>Bridging the Civic Literacy Gap</h2>
          <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', marginTop: '1rem' }}>
            Many Indians don't vote not because they are lazy, but because the process feels complex. 
            <strong> VoteJaano</strong> is a non-partisan initiative to demystify the EVM, the booth, and the ballot, 
            empowering every citizen to walk into the polling station with confidence.
          </p>
        </div>
      </section>

      {/* Step-by-Step Guide */}
      <section id="guide" style={{ padding: '8rem 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2>The Road to the Booth</h2>
            <p>What happens on election day? It’s simpler than you think.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem' }}>
            {[
              { step: '01', title: 'Identity Check', desc: 'Present your Voter ID or any of the 12 approved documents.' },
              { step: '02', title: 'Ink & Sign', desc: 'The polling officer marks your finger and takes your signature.' },
              { step: '03', title: 'The Slip', desc: 'You receive a small slip to proceed to the voting compartment.' },
              { step: '04', title: 'The Vote', desc: 'Press the blue button on the EVM. Watch the VVPAT for 7 seconds.' },
              { step: '05', title: 'The Beep', desc: 'Wait for the long beep. It confirms your vote is safely recorded.' }
            ].map((item, idx) => (
              <motion.div 
                key={idx}
                whileHover={{ scale: 1.05 }}
                className="card" 
                style={{ textAlign: 'center', background: 'white' }}
              >
                <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--primary)', marginBottom: '1rem', opacity: 0.3 }}>{item.step}</div>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>{item.title}</h3>
                <p style={{ fontSize: '0.85rem' }}>{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Impact Section - Rational Impact */}
      <section id="impact" style={{ padding: '8rem 0', background: '#fcfaf0' }}>
        <div className="container">
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            style={{ textAlign: 'center' }}
          >
            <motion.h2 variants={itemVariants}>Rational Impact</motion.h2>
            <motion.p variants={itemVariants} style={{ maxWidth: '700px', margin: '0 auto 4rem', fontSize: '1.2rem' }}>
              Your vote isn't just a paper; it's a decision on the future of your neighborhood.
            </motion.p>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
              {[
                { title: 'The Power of One', text: 'In a nation of 1.4 billion, your single vote is the decimal point that changes the entire result. Landslides are built one vote at a time.', icon: '🟠', border: 'var(--primary)' },
                { title: 'Taxpayer Choice', text: 'Voting is your direct say in how your local taxes are spent. Don’t let someone else decide the future of your roads, schools, and hospitals.', icon: '⚪', border: '#ddd' },
                { title: 'Social Ripple', text: 'When you share your inked finger, you influence at least 5 others in your circle to take action. It is the most powerful chain reaction in a democracy.', icon: '🟢', border: 'var(--secondary)' }
              ].map((card, idx) => (
                <motion.div 
                  key={idx}
                  variants={itemVariants}
                  whileHover={{ y: -10 }}
                  className="card" 
                  style={{ borderTop: `6px solid ${card.border}`, background: 'white' }}
                >
                  <div style={{ fontSize: '2.5rem', marginBottom: '1.5rem' }}>{card.icon}</div>
                  <h3 style={{ marginBottom: '1rem' }}>{card.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6' }}>{card.text}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* EVM Simulator Modal */}
      <AnimatePresence>
        {isEvmOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay"
            style={{ backdropFilter: 'blur(8px)' }}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 50 }}
              className="modal-content"
              style={{ padding: '3rem', borderRadius: '20px' }}
            >
              <span className="close-btn" onClick={() => setIsEvmOpen(false)}>&times;</span>
              <h2>EVM Simulator</h2>
              <p style={{ marginBottom: '3rem' }}>Experience the 7-second rule. Practice here so you’re ready at the booth.</p>
              
              <div style={{ display: 'flex', gap: '3rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                {/* EVM Unit */}
                <div style={{ background: '#d1d1d1', padding: '2rem', borderRadius: '15px', color: 'black', width: '320px', borderRight: '12px solid #555', boxShadow: 'inset 0 0 20px rgba(0,0,0,0.1)' }}>
                  {['Party A', 'Party B', 'NOTA'].map(party => (
                    <div key={party} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'white', marginBottom: '1rem', borderRadius: '4px', border: '1px solid #aaa' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                         <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: (slip === party) ? 'red' : '#333', boxShadow: (slip === party) ? '0 0 10px red' : 'none' }}></div>
                         <span style={{ fontWeight: 800 }}>{party}</span>
                      </div>
                      <motion.button 
                        whileTap={{ scale: 0.8 }}
                        disabled={voting}
                        style={{ width: '40px', height: '40px', borderRadius: '4px', background: '#2196F3', border: '2px solid #0d47a1', cursor: voting ? 'not-allowed' : 'pointer', boxShadow: '0 4px 0 #0d47a1' }}
                        onClick={() => handleEvmClick(party)}
                      />
                    </div>
                  ))}
                  <div style={{ textAlign: 'center', marginTop: '1.5rem', padding: '1rem', background: voting ? '#FFF3CD' : '#eee', borderRadius: '8px', transition: 'all 0.3s' }}>
                    {voting ? <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 0.5 }} style={{ color: '#856404', fontWeight: 700 }}>⏳ PROCESSING VOTE...</motion.span> : "READY TO VOTE"}
                  </div>
                </div>

                {/* VVPAT Unit */}
                <div style={{ background: '#e1e1e1', padding: '2rem', borderRadius: '15px', width: '240px', display: 'flex', flexDirection: 'column', alignItems: 'center', border: '1px solid #aaa', boxShadow: '5px 5px 15px rgba(0,0,0,0.05)' }}>
                  <div style={{ width: '160px', height: '200px', background: 'black', position: 'relative', overflow: 'hidden', border: '8px solid #666', borderRadius: '4px' }}>
                    <AnimatePresence>
                      {slip && (
                        <motion.div 
                          initial={{ y: -200 }}
                          animate={{ y: 20 }}
                          exit={{ y: 250 }}
                          transition={{ duration: 0.8, ease: "easeOut" }}
                          style={{ width: '120px', height: '150px', background: 'white', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'black', padding: '1rem', textAlign: 'center', border: '1px dashed #ccc' }}
                        >
                          <div style={{ fontSize: '0.6rem', borderBottom: '1px solid #000', width: '100%', marginBottom: '10px' }}>ECI VVPAT SLIP</div>
                          <div style={{ fontSize: '1.4rem', fontWeight: 900 }}>{slip}</div>
                          <div style={{ fontSize: '0.5rem', marginTop: '10px' }}>{new Date().toLocaleDateString()}</div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <p style={{ color: 'black', marginTop: '1.5rem', fontWeight: 700, fontSize: '0.8rem' }}>👀 VIEWING WINDOW (7 SEC)</p>
                </div>
              </div>
              <div style={{ marginTop: '2rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                 Practice here. Your vote in the simulator is anonymous and not recorded for any election.
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chunav Mitra AI Chat Modal */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay"
            style={{ justifyContent: 'flex-end', paddingRight: '2rem' }}
          >
            <motion.div 
              initial={{ y: 500, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 500, opacity: 0 }}
              className="card"
              style={{ width: '450px', height: '85vh', display: 'flex', flexDirection: 'column', borderRadius: '20px 20px 0 0', overflow: 'hidden', padding: 0 }}
            >
              <div style={{ padding: '2rem', background: 'var(--surface-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ width: '40px', height: '40px', background: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>🤖</div>
                  <div>
                    <div style={{ fontWeight: 700 }}>Chunav Mitra AI</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--secondary)' }}>● Online | Gemini 3.1 Flash</div>
                  </div>
                </div>
                <span style={{ cursor: 'pointer', fontSize: '1.5rem' }} onClick={() => setIsChatOpen(false)}>&times;</span>
              </div>
              
              <div style={{ flex: 1, padding: '2rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {messages.map((m, i) => (
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    key={i} 
                    style={{ 
                      alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                      background: m.role === 'user' ? 'var(--primary)' : 'var(--surface-light)',
                      color: m.role === 'user' ? 'black' : 'white',
                      padding: '1rem 1.2rem',
                      borderRadius: m.role === 'user' ? '20px 20px 0 20px' : '20px 20px 20px 0',
                      maxWidth: '85%',
                      boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                    }}
                  >
                    {m.text}
                  </motion.div>
                ))}
                {isTyping && (
                  <div style={{ alignSelf: 'flex-start', background: 'var(--surface-light)', padding: '1rem', borderRadius: '20px', fontSize: '0.8rem' }}>
                    Mitra is thinking...
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <div style={{ padding: '2rem', display: 'flex', gap: '1rem', background: 'var(--surface-light)' }}>
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask in Hindi or English..." 
                  style={{ flex: 1, padding: '1rem 1.5rem', borderRadius: '8px', border: '1px solid #ddd', background: 'white', color: 'var(--text-primary)', outline: 'none' }}
                />
                <button 
                  className="btn btn-primary" 
                  onClick={handleSendMessage}
                  style={{ borderRadius: '8px' }}
                >
                  Send
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer style={{ padding: '6rem 0', textAlign: 'center', background: 'var(--surface-light)', borderTop: '1px solid #ddd' }}>
        <div className="container">
          <div style={{ marginBottom: '2.5rem', background: '#FFF7E6', padding: '1.5rem', borderRadius: '12px', border: '1px solid #FFD8A8', display: 'inline-block', maxWidth: '800px' }}>
            <p style={{ fontSize: '0.9rem', color: '#856404', margin: 0 }}>
              <strong>Disclaimer:</strong> Not affiliated with ECI, any political party, or government body. Always verify with <a href="https://eci.gov.in" target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', fontWeight: 700 }}>eci.gov.in</a>. <br />
              Built with Google Gemini, Firebase & Cloud Run.
            </p>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Built with ❤️ for Indian Democracy</p>
          <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem', justifyContent: 'center', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
            <span>ECI Official Site</span> • <span>Voter Portal</span> • <span>Antigravity Hackathon</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
