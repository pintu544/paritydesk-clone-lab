// Pure logic for ParityDesk: archetype data, checklist, scoring, breakpoint, export, toggles

export interface ComponentNode {
  id: string;
  label: string;
  parent: string | null;
  responsibility: string;
  propsState: string;
  risks: string;
}

export interface StateEntity {
  entity: string;
  fields: string;
  owner: string;
  persistence: string;
}

export interface EdgeCase {
  id: string;
  description: string;
}

export interface Archetype {
  id: string;
  label: string;
  description: string;
  components: ComponentNode[];
  stateModel: StateEntity[];
  edgeCases: EdgeCase[];
  keyboardShortcuts: string[];
}

export interface ChecklistItem {
  id: string;
  category: 'layout' | 'interaction' | 'keyboard' | 'responsive' | 'edge';
  label: string;
  weight: number;
}

// Generic synthetic archetypes (no brand names)
export const archetypes: Archetype[] = [
  {
    id: 'kanban',
    label: 'Kanban Board',
    description: 'Generic task board with columns and draggable cards (synthetic)',
    components: [
      {
        id: 'app',
        label: 'App',
        parent: null,
        responsibility: 'Root orchestrator, layout shell',
        propsState: 'state: boards[], activeBoard, viewMode',
        risks: 'State lift too early; no route-based board switching'
      },
      {
        id: 'board',
        label: 'Board',
        parent: 'app',
        responsibility: 'Render columns, handle drag context',
        propsState: 'props: board; state: dragState',
        risks: 'Drag perf with 100+ cards; ghost image browser diff'
      },
      {
        id: 'column',
        label: 'Column',
        parent: 'board',
        responsibility: 'Drop zone, card list',
        propsState: 'props: column, cards[]; callbacks: onDrop',
        risks: 'Drop zone not full height; empty column invisible'
      },
      {
        id: 'card',
        label: 'Card',
        parent: 'column',
        responsibility: 'Draggable item, quick-edit toggle',
        propsState: 'props: card; state: isEditing',
        risks: 'Drag handle unclear; edit loses focus on re-render'
      },
      {
        id: 'sidebar',
        label: 'Sidebar',
        parent: 'app',
        responsibility: 'Board list, filters, settings',
        propsState: 'props: boards[], onSelect',
        risks: 'Collapsed state not persisted; focus trap missing'
      }
    ],
    stateModel: [
      { entity: 'Board', fields: 'id, title, columns[]', owner: 'App', persistence: 'localStorage' },
      { entity: 'Column', fields: 'id, title, cardIds[]', owner: 'Board', persistence: 'derived' },
      { entity: 'Card', fields: 'id, text, columnId', owner: 'App', persistence: 'localStorage' },
      { entity: 'DragState', fields: 'cardId, fromCol, overCol', owner: 'Board', persistence: 'ephemeral' }
    ],
    edgeCases: [
      { id: 'k-drag-cancel', description: 'Drag cancelled mid-flight (Esc key)' },
      { id: 'k-empty-col', description: 'All cards removed from column' },
      { id: 'k-long-title', description: 'Card text 500+ chars, no line breaks' },
      { id: 'k-duplicate', description: 'Duplicate card IDs in localStorage' },
      { id: 'k-network', description: 'Sync conflict: local edit + remote delete' }
    ],
    keyboardShortcuts: ['n — new card', 'e — edit card', '/ — focus search', 'Esc — close modals', '← → — prev/next board']
  },
  {
    id: 'player',
    label: 'Music Player',
    description: 'Generic audio player with playlist and controls (synthetic)',
    components: [
      {
        id: 'app',
        label: 'App',
        parent: null,
        responsibility: 'Layout, audio element orchestration',
        propsState: 'state: playlist[], nowPlaying, audioRef',
        risks: 'Audio element not singleton; autoplay policy'
      },
      {
        id: 'player-bar',
        label: 'PlayerBar',
        parent: 'app',
        responsibility: 'Transport controls, scrubber, volume',
        propsState: 'props: track, onPlay, onSeek; state: isPlaying, volume',
        risks: 'Scrubber jumps on user drag; volume not persisted'
      },
      {
        id: 'playlist',
        label: 'Playlist',
        parent: 'app',
        responsibility: 'Track list, selection, reorder',
        propsState: 'props: tracks[], activeId, onSelect',
        risks: 'Virtualization missing for 1000+ tracks; reorder unsaved'
      },
      {
        id: 'track-row',
        label: 'TrackRow',
        parent: 'playlist',
        responsibility: 'Single track display, context menu',
        propsState: 'props: track, isActive; callbacks: onPlay, onMenu',
        risks: 'Double-click vs single-click confusion; menu outside viewport'
      },
      {
        id: 'waveform',
        label: 'Waveform',
        parent: 'player-bar',
        responsibility: 'Visual scrubbing, peak display',
        propsState: 'props: peaks[], currentTime, duration',
        risks: 'Canvas not scaled for HiDPI; perf on mobile'
      }
    ],
    stateModel: [
      { entity: 'Track', fields: 'id, title, artist, url, duration', owner: 'App', persistence: 'localStorage' },
      { entity: 'Playlist', fields: 'trackIds[]', owner: 'App', persistence: 'localStorage' },
      { entity: 'PlaybackState', fields: 'trackId, position, isPlaying', owner: 'App', persistence: 'sessionStorage' },
      { entity: 'Volume', fields: 'level (0–1)', owner: 'PlayerBar', persistence: 'localStorage' }
    ],
    edgeCases: [
      { id: 'p-404', description: 'Track URL returns 404 mid-playback' },
      { id: 'p-seek-load', description: 'Seek before track fully loaded' },
      { id: 'p-duplicate', description: 'Same track appears twice in playlist' },
      { id: 'p-unsupported', description: 'Audio format not supported in browser' },
      { id: 'p-bg-tab', description: 'Playback when tab backgrounded' }
    ],
    keyboardShortcuts: ['Space — play/pause', '← → — seek ±5s', '↑ ↓ — volume', 'n — next track', 'Cmd/Ctrl+K — search']
  },
  {
    id: 'editor',
    label: 'Docs Editor',
    description: 'Generic rich-text document editor (synthetic)',
    components: [
      {
        id: 'app',
        label: 'App',
        parent: null,
        responsibility: 'Document state, autosave, undo stack',
        propsState: 'state: doc, undoStack[], redoStack[], savedAt',
        risks: 'Undo breaks on external edits; autosave race'
      },
      {
        id: 'toolbar',
        label: 'Toolbar',
        parent: 'app',
        responsibility: 'Format buttons, insert menu',
        propsState: 'props: selection, onFormat; state: isOpen (menu)',
        risks: 'Selection lost on button click; button state stale'
      },
      {
        id: 'editor-canvas',
        label: 'EditorCanvas',
        parent: 'app',
        responsibility: 'Contenteditable or textarea with caret',
        propsState: 'props: content, onChange; state: selection',
        risks: 'Cursor jumps on re-render; paste strips formatting'
      },
      {
        id: 'sidebar',
        label: 'Sidebar',
        parent: 'app',
        responsibility: 'Doc tree, comments, outline',
        propsState: 'props: docs[], activeId, comments[]',
        risks: 'Tree not virtualized; comments not anchored to ranges'
      },
      {
        id: 'status-bar',
        label: 'StatusBar',
        parent: 'app',
        responsibility: 'Word count, save status, collaborators',
        propsState: 'props: wordCount, saveState, users[]',
        risks: 'Save indicator lies (optimistic); count lags'
      }
    ],
    stateModel: [
      { entity: 'Document', fields: 'id, title, content (rich), createdAt', owner: 'App', persistence: 'localStorage' },
      { entity: 'UndoStack', fields: 'snapshots[]', owner: 'App', persistence: 'ephemeral' },
      { entity: 'Selection', fields: 'start, end, formatMask', owner: 'EditorCanvas', persistence: 'ephemeral' },
      { entity: 'Comment', fields: 'id, range, text, author', owner: 'App', persistence: 'localStorage' }
    ],
    edgeCases: [
      { id: 'e-undo-conflict', description: 'Undo stack invalidated by external edit' },
      { id: 'e-paste-huge', description: 'Paste 10MB text crashes tab' },
      { id: 'e-format-overlap', description: 'Bold + italic ranges overlap incorrectly' },
      { id: 'e-autosave-fail', description: 'localStorage quota exceeded' },
      { id: 'e-emoji', description: 'Emoji rendering breaks line height' }
    ],
    keyboardShortcuts: ['Cmd/Ctrl+B — bold', 'Cmd/Ctrl+I — italic', 'Cmd/Ctrl+Z — undo', 'Cmd/Ctrl+Shift+Z — redo', 'Cmd/Ctrl+/ — comment']
  }
];

// Parity checklist with categories and weights
export const checklistItems: ChecklistItem[] = [
  // Layout
  { id: 'l-header', category: 'layout', label: 'Header with branding and navigation', weight: 2 },
  { id: 'l-sidebar', category: 'layout', label: 'Sidebar/drawer (collapsible)', weight: 2 },
  { id: 'l-main', category: 'layout', label: 'Main content area with scroll', weight: 3 },
  { id: 'l-footer', category: 'layout', label: 'Footer or status bar', weight: 1 },
  { id: 'l-modals', category: 'layout', label: 'Modal/dialog layer', weight: 2 },
  
  // Interaction
  { id: 'i-click', category: 'interaction', label: 'Primary actions (button clicks, item select)', weight: 3 },
  { id: 'i-drag', category: 'interaction', label: 'Drag-and-drop (if applicable)', weight: 3 },
  { id: 'i-forms', category: 'interaction', label: 'Form inputs with validation', weight: 3 },
  { id: 'i-hover', category: 'interaction', label: 'Hover states and tooltips', weight: 1 },
  { id: 'i-loading', category: 'interaction', label: 'Loading/skeleton states', weight: 2 },
  
  // Keyboard
  { id: 'k-nav', category: 'keyboard', label: 'Tab navigation order', weight: 2 },
  { id: 'k-focus', category: 'keyboard', label: 'Focus indicators (outline)', weight: 2 },
  { id: 'k-shortcuts', category: 'keyboard', label: 'Global shortcuts (search, nav)', weight: 3 },
  { id: 'k-esc', category: 'keyboard', label: 'Escape to close modals', weight: 2 },
  { id: 'k-enter', category: 'keyboard', label: 'Enter to submit forms', weight: 2 },
  
  // Responsive
  { id: 'r-desktop', category: 'responsive', label: 'Desktop layout (1440px)', weight: 2 },
  { id: 'r-tablet', category: 'responsive', label: 'Tablet layout (768px)', weight: 2 },
  { id: 'r-mobile', category: 'responsive', label: 'Mobile layout (390px)', weight: 3 },
  { id: 'r-touch', category: 'responsive', label: 'Touch-friendly tap targets (44px)', weight: 2 },
  { id: 'r-landscape', category: 'responsive', label: 'Landscape orientation', weight: 1 },
  
  // Edge cases
  { id: 'e-empty', category: 'edge', label: 'Empty states (no data)', weight: 2 },
  { id: 'e-error', category: 'edge', label: 'Error boundaries and messages', weight: 3 },
  { id: 'e-long', category: 'edge', label: 'Long text/content overflow', weight: 2 },
  { id: 'e-network', category: 'edge', label: 'Offline/network failure', weight: 2 },
  { id: 'e-storage', category: 'edge', label: 'localStorage quota exceeded', weight: 2 }
];

export interface ScoreResult {
  percent: number;
  byCategory: Record<string, { checked: number; total: number; percent: number }>;
}

// Compute score from checked IDs and all items
export function computeScore(checkedIds: Set<string>, items: ChecklistItem[]): ScoreResult {
  const byCategory: Record<string, { checked: number; total: number; percent: number }> = {};
  
  let totalWeightChecked = 0;
  let totalWeight = 0;
  
  for (const item of items) {
    totalWeight += item.weight;
    if (checkedIds.has(item.id)) {
      totalWeightChecked += item.weight;
    }
    
    if (!byCategory[item.category]) {
      byCategory[item.category] = { checked: 0, total: 0, percent: 0 };
    }
    byCategory[item.category].total += item.weight;
    if (checkedIds.has(item.id)) {
      byCategory[item.category].checked += item.weight;
    }
  }
  
  // Compute category percentages
  for (const cat in byCategory) {
    const c = byCategory[cat];
    c.percent = c.total > 0 ? Math.round((c.checked / c.total) * 100) : 0;
  }
  
  const percent = totalWeight > 0 ? Math.round((totalWeightChecked / totalWeight) * 100) : 0;
  return { percent, byCategory };
}

// Breakpoint class helper
export function breakpointClass(width: number): 'mobile' | 'tablet' | 'desktop' {
  if (width < 768) return 'mobile';
  if (width < 1440) return 'tablet';
  return 'desktop';
}

// Toggle helper: add if missing, remove if present
export function toggleId(set: Set<string>, id: string): Set<string> {
  const next = new Set(set);
  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }
  return next;
}

// Build proposal markdown from archetype + checked items
export function buildProposal(archetype: Archetype, checkedIds: Set<string>): string {
  const score = computeScore(checkedIds, checklistItems);
  const now = new Date().toISOString().split('T')[0];
  
  let md = `# Clone Hackathon Round 1 — Architecture Proposal\n\n`;
  md += `**Archetype:** ${archetype.label}\n`;
  md += `**Description:** ${archetype.description}\n`;
  md += `**Parity Score:** ${score.percent}%\n`;
  md += `**Generated:** ${now}\n\n`;
  
  md += `---\n\n## Component Tree\n\n`;
  for (const comp of archetype.components) {
    const indent = comp.parent ? '  ' : '';
    md += `${indent}- **${comp.label}** (${comp.id})\n`;
    md += `${indent}  - Responsibility: ${comp.responsibility}\n`;
    md += `${indent}  - Props/State: ${comp.propsState}\n`;
    md += `${indent}  - Risks: ${comp.risks}\n`;
  }
  
  md += `\n## State Model\n\n`;
  md += `| Entity | Fields | Owner | Persistence |\n`;
  md += `|--------|--------|-------|-------------|\n`;
  for (const ent of archetype.stateModel) {
    md += `| ${ent.entity} | ${ent.fields} | ${ent.owner} | ${ent.persistence} |\n`;
  }
  
  md += `\n## Parity Checklist (${score.percent}% complete)\n\n`;
  const categories = ['layout', 'interaction', 'keyboard', 'responsive', 'edge'] as const;
  for (const cat of categories) {
    const catItems = checklistItems.filter(it => it.category === cat);
    const catScore = score.byCategory[cat];
    md += `\n### ${cat.charAt(0).toUpperCase() + cat.slice(1)} (${catScore.percent}%)\n\n`;
    for (const item of catItems) {
      const checked = checkedIds.has(item.id) ? '[x]' : '[ ]';
      md += `- ${checked} ${item.label}\n`;
    }
  }
  
  md += `\n## Edge Cases & Test Plan\n\n`;
  for (const edge of archetype.edgeCases) {
    md += `- **${edge.id}:** ${edge.description}\n`;
  }
  
  md += `\n## Keyboard Shortcuts\n\n`;
  for (const shortcut of archetype.keyboardShortcuts) {
    md += `- ${shortcut}\n`;
  }
  
  md += `\n---\n\n`;
  md += `*Built with ParityDesk — a Clone Hackathon Round-1 prep tool. AI coding assistance disclosed per hackathon rules.*\n`;
  
  return md;
}
