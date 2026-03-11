import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Helper to generate a random reachability graph
const NODE_NAMES = ['UserService', 'dbConnection', 'orphanConfig', 'tempString', 'userList', 'cachedImage', 'expiredSession', 'appRouter'];

const generateRandomGraph = () => {
  const nodeCount = Math.floor(Math.random() * 4) + 6; // 6 to 9 nodes
  const nodes = [{ id: 'root', label: 'Stack Variable\n(GC Root)', x: 50, y: 150, type: 'root', reachable: true, swept: false, explanation: 'This is the entry point (e.g., local variable in an active method).' }];
  
  // Shuffle names to make it interesting
  const names = [...NODE_NAMES].sort(() => 0.5 - Math.random());

  // Create object nodes
  for (let i = 0; i < nodeCount; i++) {
    const nodeName = names[i % names.length];
    nodes.push({
      id: `Obj_${i}`,
      label: nodeName,
      x: 150 + (i % 3) * 200 + Math.random() * 50,
      y: 50 + Math.floor(i / 3) * 120 + Math.random() * 50,
      type: 'object',
      reachable: false, // will be computed
      swept: false,
      explanation: '' // will be computed based on reachability
    });
  }

  const edges = [];
  // Connect root to 1 or 2 nodes
  const numRootConns = Math.floor(Math.random() * 2) + 1;
  const rootTargets = [];
  for(let i=0; i<numRootConns; i++) {
    const targetIdx = Math.floor(Math.random() * nodeCount) + 1;
    rootTargets.push(nodes[targetIdx].id);
    edges.push({ from: 'root', to: nodes[targetIdx].id });
  }

  // Add random edges between objects
  const extraEdges = nodeCount + Math.floor(Math.random() * 3);
  for(let i=0; i<extraEdges; i++) {
    const fromIdx = Math.floor(Math.random() * nodeCount) + 1;
    let toIdx = Math.floor(Math.random() * nodeCount) + 1;
    if (fromIdx !== toIdx) {
      edges.push({ from: nodes[fromIdx].id, to: nodes[toIdx].id });
    }
  }

  // Compute reachability via BFS from root
  const adjacencyList = {};
  nodes.forEach(n => adjacencyList[n.id] = []);
  edges.forEach(e => adjacencyList[e.from].push(e.to));

  const visited = new Set(['root']);
  const queue = ['root'];

  while (queue.length > 0) {
    const curr = queue.shift();
    adjacencyList[curr].forEach(neighbor => {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    });
  }

  // We must ensure there is at least ONE unreachable node for the game to be playable, and ONE reachable (non-root)
  let hasReachable = false;
  let hasUnreachable = false;
  nodes.forEach(n => {
    n.reachable = visited.has(n.id);
    if (n.type === 'object') {
       if (n.reachable) {
         hasReachable = true;
         n.explanation = `The object [${n.label}] is still referenced directly or indirectly by the GC Root. It is LIVE.`;
       } else {
         hasUnreachable = true;
         n.explanation = `The object [${n.label}] has lost all paths to the GC Root. It is an isolated Island of Isolation and should be swept.`;
       }
    }
  });

  // If graph is entirely connected or disconnected, tweak it
  if (!hasUnreachable && nodeCount > 0) {
     const targetToDisconnect = nodes[nodeCount]; // picked last node
     targetToDisconnect.reachable = false;
     targetToDisconnect.explanation = `The object [${targetToDisconnect.label}] has lost all paths to the GC Root. It is an isolated Island of Isolation and should be swept.`;
     // remove edges TO this node
     for (let i = edges.length - 1; i >= 0; i--) {
        if (edges[i].to === targetToDisconnect.id) edges.splice(i, 1);
     }
  }

  return { nodes, edges };
};

const Level2_Reachability = ({ onLevelComplete, addScore }) => {
  const [graph, setGraph] = useState(() => generateRandomGraph());
  const [nodes, setNodes] = useState(graph.nodes);
  const [feedback, setFeedback] = useState({ state: '', msg: '', detail: '' });
  const [gameStatus, setGameStatus] = useState('playing'); // playing, won, lost

  const handleNodeClick = (nodeId) => {
    if (gameStatus !== 'playing') return;
    
    const node = nodes.find(n => n.id === nodeId);
    if (node.type === 'root') return;

    if (node.reachable) {
      setFeedback({ state: 'error', msg: 'ERROR: ALIVE OBJECT! System Crash! -300', detail: node.explanation });
      addScore(-300);
      setGameStatus('lost');
    } else {
      setFeedback({ state: 'correct', msg: 'CORRECT! Unreachable object swept. +150', detail: node.explanation });
      addScore(150);
      setNodes(prev => prev.map(n => n.id === nodeId ? { ...n, swept: true } : n));
    }
  };

  // Check win condition
  useEffect(() => {
    const allUnreachableSwept = nodes.filter(n => !n.reachable).every(n => n.swept);
    if (allUnreachableSwept && gameStatus === 'playing') {
      setFeedback({ state: 'correct', msg: 'LEVEL COMPLETE! Memory leak prevented. Bonus +500', detail: 'You successfully identified all Garbage objects by tracing reachability.' });
      addScore(500);
      setGameStatus('won');
      setTimeout(onLevelComplete, 3500);
    }
  }, [nodes, gameStatus, onLevelComplete, addScore]);

  // SVG Line drawing helper
  const drawEdges = () => {
    return graph.edges.map((edge, i) => {
      const fromNode = nodes.find(n => n.id === edge.from);
      const toNode = nodes.find(n => n.id === edge.to);
      if (!fromNode || !toNode) return null;
      if (fromNode.swept || toNode.swept) return null;

      return (
        <line
          key={i}
          x1={fromNode.x + 60}
          y1={fromNode.y + 40}
          x2={toNode.x + 60}
          y2={toNode.y + 40}
          stroke={fromNode.reachable ? 'var(--neon-cyan)' : 'var(--text-muted)'}
          strokeWidth="3"
          strokeDasharray={fromNode.reachable ? "0" : "5,5"}
        />
      );
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '20px' }}>
      <div style={{ textAlign: 'center' }}>
        <h2 className="glow-text-cyan">[LEVEL 2] GC Reachability Analysis</h2>
        <p style={{ color: 'var(--text-muted)' }}>Find and click objects that are NOT connected to the GC Root.</p>
        
        <div style={{ minHeight: '80px', marginTop: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontWeight: 'bold', fontSize: '1.2rem' }} className={feedback.state === 'error' ? 'glow-text-pink' : 'glow-text-green'}>
            {feedback.msg}
          </div>
          {feedback.detail && (
            <div style={{ 
              marginTop: '5px', 
              padding: '10px 20px', 
              background: feedback.state === 'error' ? 'rgba(255, 0, 60, 0.1)' : 'rgba(0, 255, 128, 0.1)',
              border: `1px solid ${feedback.state === 'error' ? 'var(--neon-pink)' : 'var(--neon-green)'}`,
              borderRadius: '5px',
              color: 'var(--text-main)',
              fontSize: '0.95rem',
              maxWidth: '80%',
              zIndex: 100
            }}>
              {feedback.detail}
            </div>
          )}
        </div>
      </div>

      <div className="glass-panel" style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
          {drawEdges()}
        </svg>

        <AnimatePresence>
          {nodes.map(node => !node.swept && (
            <motion.div
              key={node.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0, rotate: 180 }}
              onClick={() => handleNodeClick(node.id)}
              style={{
                position: 'absolute',
                left: node.x,
                top: node.y,
                width: '120px',
                padding: '10px',
                textAlign: 'center',
                background: node.type === 'root' ? 'var(--area-stack)' : 'var(--bg-panel)',
                border: `2px solid ${node.type === 'root' ? 'var(--neon-green)' : 'var(--border-cyan)'}`,
                borderRadius: '8px',
                cursor: node.type === 'root' ? 'default' : 'pointer',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.9rem',
                userSelect: 'none',
                boxShadow: node.type === 'root' ? '0 0 15px var(--neon-green)' : 'none',
                zIndex: 10
              }}
              whileHover={{ scale: node.type !== 'root' ? 1.1 : 1, borderColor: node.type !== 'root' ? 'var(--neon-pink)' : 'var(--neon-green)' }}
            >
              <div style={{ whiteSpace: 'pre-line' }}>{node.label}</div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      
      {gameStatus === 'lost' && (
        <div style={{ textAlign: 'center' }}>
          <button className="cyber-btn danger" onClick={() => {
            const newGraph = generateRandomGraph();
            setGraph(newGraph);
            setNodes(newGraph.nodes);
            setGameStatus('playing');
            setFeedback('');
          }}>REBOOT NODE</button>
        </div>
      )}
    </div>
  );
};

export default Level2_Reachability;
