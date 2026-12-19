import { useState, useEffect, useMemo } from 'react';
import {
  archetypes,
  checklistItems,
  computeScore,
  toggleId,
  buildProposal,
  breakpointClass
} from './lib/parity';

const STORAGE_KEY = 'paritydesk:v1';
const PROPOSAL_DEADLINE = new Date('2026-12-30T23:59:00+05:30');
const UNSEAL_DEADLINE = new Date('2027-01-03T17:17:00+05:30');

function useCountdown(target: Date) {
  const [now, setNow] = useState(new Date());
  
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  
  const diff = target.getTime() - now.getTime();
  if (diff <= 0) return 'Deadline passed';
  
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const secs = Math.floor((diff % (1000 * 60)) / 1000);
  
  return `${days}d ${hours}h ${mins}m ${secs}s`;
}

function App() {
  const [activeArchetype, setActiveArchetype] = useState<string>(archetypes[0].id);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
  const [simulatorWidth, setSimulatorWidth] = useState<number>(1440);
  const [keyLog, setKeyLog] = useState<string[]>([]);
  
  const proposalCountdown = useCountdown(PROPOSAL_DEADLINE);
  const unsealCountdown = useCountdown(UNSEAL_DEADLINE);
  
  const archetype = useMemo(
    () => archetypes.find(a => a.id === activeArchetype) || archetypes[0],
    [activeArchetype]
  );
  
  const score = useMemo(
    () => computeScore(checkedItems, checklistItems),
    [checkedItems]
  );
  
  // Load persisted state
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        if (data.checkedItems && Array.isArray(data.checkedItems)) {
          setCheckedItems(new Set(data.checkedItems));
        }
      }
    } catch {
      // Ignore parse errors
    }
  }, []);
  
  // Persist checked items
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        checkedItems: Array.from(checkedItems)
      }));
    } catch {
      // Quota exceeded or storage disabled
    }
  }, [checkedItems]);
  
  const handleToggleItem = (id: string) => {
    setCheckedItems(prev => toggleId(prev, id));
  };
  
  const handleExportProposal = () => {
    const md = buildProposal(archetype, checkedItems);
    
    // Copy to clipboard
    navigator.clipboard.writeText(md).catch(() => {
      // Fallback: show alert
      alert('Clipboard write failed. Use download button.');
    });
    
    // Download as .md file
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${archetype.id}-proposal-${new Date().toISOString().split('T')[0]}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const key = e.key;
    const ctrl = e.ctrlKey || e.metaKey;
    const shift = e.shiftKey;
    
    let matched = '';
    if (ctrl && shift && key === 'Z') {
      matched = 'Cmd/Ctrl+Shift+Z (redo)';
    } else if (ctrl && key === 'k') {
      matched = 'Cmd/Ctrl+K (search)';
      e.preventDefault();
    } else if (ctrl && key === 'z') {
      matched = 'Cmd/Ctrl+Z (undo)';
    } else if (ctrl && key === 'b') {
      matched = 'Cmd/Ctrl+B (bold)';
    } else if (ctrl && key === '/') {
      matched = 'Cmd/Ctrl+/ (comment)';
    } else if (key === 'Escape') {
      matched = 'Esc (close)';
    } else if (key === '/') {
      matched = '/ (search)';
    } else if (key === 'n') {
      matched = 'n (new)';
    } else if (key === 'e') {
      matched = 'e (edit)';
    } else if (key === 'ArrowLeft') {
      matched = '← (prev)';
    } else if (key === 'ArrowRight') {
      matched = '→ (next)';
    } else if (key === 'ArrowUp') {
      matched = '↑ (up)';
    } else if (key === 'ArrowDown') {
      matched = '↓ (down)';
    } else if (key === ' ') {
      matched = 'Space (play/pause)';
    } else {
      matched = `${key} (unmatched)`;
    }
    
    setKeyLog(prev => [...prev.slice(-9), matched]);
  };
  
  const selectedComponent = selectedNode
    ? archetype.components.find(c => c.id === selectedNode)
    : null;
  
  return (
    <div className="app">
      <header className="header">
        <h1>ParityDesk</h1>
        <span className="badge">Round-1 prep tool — not the sealed-target clone</span>
        <div className="countdowns">
          <div className="countdown">
            <span className="countdown-label">Proposal due:</span>
            <span className="countdown-value">{proposalCountdown}</span>
          </div>
          <div className="countdown">
            <span className="countdown-label">Unseal:</span>
            <span className="countdown-value">{unsealCountdown}</span>
          </div>
        </div>
      </header>
      
      <nav className="archetype-tabs">
        {archetypes.map(a => (
          <button
            key={a.id}
            className={`tab ${a.id === activeArchetype ? 'active' : ''}`}
            onClick={() => setActiveArchetype(a.id)}
            aria-pressed={a.id === activeArchetype}
          >
            {a.label}
          </button>
        ))}
      </nav>
      
      <div className="main-grid">
        <section className="component-section">
          <h2>Component Tree</h2>
          <p className="synthetic-label">Synthetic archetype data</p>
          <ul className="component-tree">
            {archetype.components.map(comp => (
              <li
                key={comp.id}
                className={`tree-node ${comp.parent ? 'child' : 'root'} ${selectedNode === comp.id ? 'selected' : ''}`}
              >
                <button
                  className="node-button"
                  onClick={() => setSelectedNode(comp.id)}
                  aria-pressed={selectedNode === comp.id}
                >
                  {comp.label}
                </button>
              </li>
            ))}
          </ul>
          
          {selectedComponent && (
            <div className="inspector">
              <h3>Inspector: {selectedComponent.label}</h3>
              <dl>
                <dt>Responsibility</dt>
                <dd>{selectedComponent.responsibility}</dd>
                <dt>Props/State</dt>
                <dd>{selectedComponent.propsState}</dd>
                <dt>Risks</dt>
                <dd>{selectedComponent.risks}</dd>
              </dl>
            </div>
          )}
        </section>
        
        <section className="state-section">
          <h2>State Model</h2>
          <table className="state-table">
            <thead>
              <tr>
                <th>Entity</th>
                <th>Fields</th>
                <th>Owner</th>
                <th>Persistence</th>
              </tr>
            </thead>
            <tbody>
              {archetype.stateModel.map((ent, i) => (
                <tr key={i}>
                  <td>{ent.entity}</td>
                  <td>{ent.fields}</td>
                  <td>{ent.owner}</td>
                  <td>{ent.persistence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
      
      <section className="checklist-section">
        <div className="checklist-header">
          <h2>Parity Checklist</h2>
          <div className="score-dial">
            <div className="score-value">{score.percent}%</div>
            <div className="score-label">Ready</div>
          </div>
        </div>
        
        <div className="checklist-grid">
          {(['layout', 'interaction', 'keyboard', 'responsive', 'edge'] as const).map(cat => {
            const items = checklistItems.filter(it => it.category === cat);
            const catScore = score.byCategory[cat];
            return (
              <div key={cat} className="checklist-category">
                <h3>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  <span className="cat-score">{catScore.percent}%</span>
                </h3>
                <ul>
                  {items.map(item => (
                    <li key={item.id}>
                      <label>
                        <input
                          type="checkbox"
                          checked={checkedItems.has(item.id)}
                          onChange={() => handleToggleItem(item.id)}
                        />
                        <span>{item.label}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
      
      <section className="simulator-section">
        <h2>Breakpoint Simulator</h2>
        <div className="simulator-controls">
          <button
            className={simulatorWidth === 1440 ? 'active' : ''}
            onClick={() => setSimulatorWidth(1440)}
            aria-pressed={simulatorWidth === 1440}
          >
            1440px Desktop
          </button>
          <button
            className={simulatorWidth === 768 ? 'active' : ''}
            onClick={() => setSimulatorWidth(768)}
            aria-pressed={simulatorWidth === 768}
          >
            768px Tablet
          </button>
          <button
            className={simulatorWidth === 390 ? 'active' : ''}
            onClick={() => setSimulatorWidth(390)}
            aria-pressed={simulatorWidth === 390}
          >
            390px Mobile
          </button>
        </div>
        <div className={`simulator-viewport bp-${breakpointClass(simulatorWidth)}`} style={{ width: simulatorWidth }}>
          <div className="wireframe">
            <div className="wf-header">Header</div>
            <div className="wf-body">
              <div className="wf-sidebar">Sidebar</div>
              <div className="wf-main">Main Content</div>
            </div>
            <div className="wf-footer">Footer</div>
          </div>
        </div>
      </section>
      
      <section className="keyboard-section">
        <h2>Keyboard Shortcut Tester</h2>
        <p>Click in the box below and press keys to test shortcuts:</p>
        <div
          className="key-capture"
          tabIndex={0}
          onKeyDown={handleKeyDown}
        >
          {keyLog.length === 0 ? 'Focus here and press keys...' : keyLog.map((log, i) => (
            <div key={i} className="key-log">{log}</div>
          ))}
        </div>
        <details className="shortcuts-reference">
          <summary>Reference shortcuts for {archetype.label}</summary>
          <ul>
            {archetype.keyboardShortcuts.map((sh, i) => (
              <li key={i}>{sh}</li>
            ))}
          </ul>
        </details>
      </section>
      
      <section className="edge-section">
        <h2>Edge Cases & Test Plan</h2>
        <ul className="edge-list">
          {archetype.edgeCases.map(edge => (
            <li key={edge.id}>
              <strong>{edge.id}:</strong> {edge.description}
            </li>
          ))}
        </ul>
      </section>
      
      <section className="export-section">
        <h2>Proposal Export</h2>
        <p>Generate a Round-1 proposal markdown from current archetype and checklist state.</p>
        <button className="export-button" onClick={handleExportProposal}>
          Export Proposal (Copy + Download .md)
        </button>
      </section>
      
      <footer className="footer">
        <p>
          Built with AI coding assistance (Claude via Kiro). Disclosed per Clone Hackathon rules.
          <br />
          ParityDesk is a prep tool for Round 1, not the Round 2 clone. All archetype data is synthetic.
        </p>
      </footer>
    </div>
  );
}

export default App;
