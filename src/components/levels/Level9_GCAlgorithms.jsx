import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SCENARIOS = [
  {
    id: 1,
    text: "A single-core embedded device with only 64MB of heap memory. Simplicity and low footprint are the strictly required.",
    answer: "Serial",
    explanation: "Serial GC uses a single thread for garbage collection, making it perfect for environments with single-core processors and small memory footprints."
  },
  {
    id: 2,
    text: "A massive nightly batch processing job calculating billions of data points. You don't care if the system pauses for 5 seconds, you just want maximum overall throughput (CPU time spent on app vs GC).",
    answer: "Parallel",
    explanation: "Parallel GC (Throughput Collector) uses multiple threads to speed up GC, but suffers from long STW pauses. Ideal for offline batch processing."
  },
  {
    id: 3,
    text: "A typical large-scale web backend API. It needs a good balance between overall throughput and avoiding very long pauses that would cause HTTP timeouts.",
    answer: "G1",
    explanation: "G1 (Garbage First) GC splits the heap into regions and prioritizes cleaning areas with the most garbage, offering a predictable, balanced pause time target."
  },
  {
    id: 4,
    text: "A high-frequency trading (HFT) platform with a massive 1TB heap. Any STW pause over 1ms will cost your firm millions of dollars. Latency is everything.",
    answer: "ZGC",
    explanation: "ZGC (Z Garbage Collector) is a scalable low-latency GC that performs expensive work concurrently with the app threads. It guarantees STW pauses under 1ms even for multi-terabyte heaps."
  },
  {
    id: 5,
    text: "An old legacy application running on Java 8, deployed on a multi-core server. It requires low latency for user UI responsiveness, but G1 wasn't fully mature yet.",
    answer: "CMS", // We'll add CMS as an option to the UI
    explanation: "CMS (Concurrent Mark Sweep) was the go-to low-latency collector before G1 and ZGC, attempting to do most GC work concurrently with the application threads."
  }
];

const ALGORITHMS = [
  { name: "Serial", desc: "1 Thread. Footprint." },
  { name: "Parallel", desc: "Max Throughput." },
  { name: "CMS", desc: "Legacy Low-Latency." },
  { name: "G1", desc: "Balanced Tradeoff." },
  { name: "ZGC", desc: "Sub-ms Pause." }
];

const Level9_GCAlgorithms = ({ onLevelComplete, addScore }) => {
  // Randomize scenarios order
  const [scenarios] = useState(() => {
    const shuffled = [...SCENARIOS].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 3); // pick 3 random scenarios to answer
  });
  
  const [currentScenario, setCurrentScenario] = useState(0);
  const [gameStatus, setGameStatus] = useState('playing'); // playing, won
  const [feedback, setFeedback] = useState({ state: '', msg: '', detail: '' });
  const [animKey, setAnimKey] = useState(0); // for remounting animations

  const handleSelect = (choice) => {
    if (gameStatus !== 'playing') return;

    if (choice === scenarios[currentScenario].answer) {
      setFeedback({ state: 'correct', msg: 'CORRECT ALGORITHM DEPLOYED! +500', detail: scenarios[currentScenario].explanation });
      addScore(500);
      setTimeout(() => {
        setFeedback({ state: '', msg: '', detail: '' });
        if (currentScenario + 1 < scenarios.length) {
          setCurrentScenario(prev => prev + 1);
          setAnimKey(prev => prev + 1);
        } else {
          setGameStatus('won');
          addScore(1000); // Final test completion
          setFeedback({ state: 'correct', msg: 'ALL SYSTEMS OPTIMIZED!', detail: 'You master the trade-offs of Garbage Collection.' });
          setTimeout(onLevelComplete, 3500);
        }
      }, 3500); // Give plenty of time to read explanation
    } else {
      setFeedback({ state: 'error', msg: `CRITICAL ERROR: ${choice} IS WRONG HERE! -200`, detail: `Hint: Consider the Trade-off between Throughput and Latency.` });
      addScore(-200);
      setTimeout(() => setFeedback({ state: '', msg: '', detail: '' }), 2500);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '20px' }}>
      <div style={{ textAlign: 'center' }}>
        <h2 className="glow-text-cyan">[LEVEL 9] GC Algorithm Selection</h2>
        <p style={{ color: 'var(--text-muted)' }}>
          Assess the scenario and deploy the perfect GC weapon for the job. <br/>
          Remember the trade-offs: <strong className="glow-text-cyan">Throughput vs Latency</strong>.
        </p>
        
        <div style={{ minHeight: '80px', marginTop: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontWeight: 'bold', fontSize: '1.2rem' }} className={feedback.state === 'error' ? 'glow-text-pink glitch-wrapper' : 'glow-text-green'}>
            {feedback.msg}
          </div>
          {feedback.detail && (
            <div style={{ 
              marginTop: '10px', 
              padding: '15px 25px', 
              background: feedback.state === 'error' ? 'rgba(255, 0, 60, 0.1)' : 'rgba(0, 255, 128, 0.1)',
              border: `1px solid ${feedback.state === 'error' ? 'var(--neon-pink)' : 'var(--neon-green)'}`,
              borderRadius: '5px',
              color: 'var(--text-main)',
              fontSize: '1rem',
              lineHeight: '1.5',
              maxWidth: '80%'
            }}>
              {feedback.detail}
            </div>
          )}
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '40px' }}>
        
        {/* Scenario Display */}
        {gameStatus === 'playing' && (
          <AnimatePresence mode="wait">
            <motion.div
              key={animKey}
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -50, opacity: 0 }}
              className="glass-panel"
              style={{ padding: '30px', maxWidth: '600px', border: '2px dashed var(--neon-pink)', textAlign: 'center' }}
            >
              <h3 className="glow-text-pink" style={{ marginBottom: '10px' }}>SCENARIO {currentScenario + 1} / {SCENARIOS.length}</h3>
              <p style={{ fontSize: '1.2rem', lineHeight: '1.5' }}>
                {SCENARIOS[currentScenario].text}
              </p>
            </motion.div>
          </AnimatePresence>
        )}

        {/* Algorithm Choices */}
        {gameStatus === 'playing' && (
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {ALGORITHMS.map(algo => (
              <motion.button
                key={algo.name}
                onClick={() => handleSelect(algo.name)}
                className="cyber-btn"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                style={{ 
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px',
                  width: '180px', height: '120px', justifyContent: 'center', border: '2px solid var(--neon-cyan)'
                }}
              >
                <span style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>{algo.name}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{algo.desc}</span>
              </motion.button>
            ))}
          </div>
        )}

        {gameStatus === 'won' && (
          <div style={{ textAlign: 'center' }}>
            <h2 className="glow-text-cyan glitch-wrapper" style={{ fontSize: '3rem' }}>SYSTEMS FULLY OPTIMIZED</h2>
            <p style={{ color: 'var(--text-muted)', marginTop: '20px' }}>You master the trade-offs.</p>
          </div>
        )}

      </div>
    </div>
  );
};

export default Level9_GCAlgorithms;
