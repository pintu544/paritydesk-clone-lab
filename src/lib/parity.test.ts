// Tests for pure logic in parity.ts
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  checklistItems,
  computeScore,
  breakpointClass,
  toggleId,
  buildProposal,
  archetypes
} from './parity.js';

describe('parity logic', () => {
  test('computeScore returns 0% when nothing checked', () => {
    const result = computeScore(new Set(), checklistItems);
    assert.equal(result.percent, 0);
    for (const cat in result.byCategory) {
      assert.equal(result.byCategory[cat].percent, 0);
    }
  });

  test('computeScore returns 100% when all checked', () => {
    const allIds = new Set(checklistItems.map(it => it.id));
    const result = computeScore(allIds, checklistItems);
    assert.equal(result.percent, 100);
    for (const cat in result.byCategory) {
      assert.equal(result.byCategory[cat].percent, 100);
    }
  });

  test('computeScore partial check', () => {
    // Check only layout items
    const layoutIds = new Set(checklistItems.filter(it => it.category === 'layout').map(it => it.id));
    const result = computeScore(layoutIds, checklistItems);
    
    assert.equal(result.byCategory.layout.percent, 100);
    assert.equal(result.byCategory.interaction.percent, 0);
    
    // Overall should be less than 100%
    assert.ok(result.percent > 0 && result.percent < 100);
  });

  test('breakpointClass mobile', () => {
    assert.equal(breakpointClass(390), 'mobile');
    assert.equal(breakpointClass(767), 'mobile');
  });

  test('breakpointClass tablet', () => {
    assert.equal(breakpointClass(768), 'tablet');
    assert.equal(breakpointClass(1024), 'tablet');
    assert.equal(breakpointClass(1439), 'tablet');
  });

  test('breakpointClass desktop', () => {
    assert.equal(breakpointClass(1440), 'desktop');
    assert.equal(breakpointClass(1920), 'desktop');
  });

  test('toggleId adds when missing', () => {
    const set = new Set(['a', 'b']);
    const result = toggleId(set, 'c');
    assert.ok(result.has('a'));
    assert.ok(result.has('b'));
    assert.ok(result.has('c'));
    assert.equal(result.size, 3);
  });

  test('toggleId removes when present', () => {
    const set = new Set(['a', 'b', 'c']);
    const result = toggleId(set, 'b');
    assert.ok(result.has('a'));
    assert.ok(!result.has('b'));
    assert.ok(result.has('c'));
    assert.equal(result.size, 2);
  });

  test('toggleId immutable', () => {
    const original = new Set(['a']);
    const result = toggleId(original, 'b');
    assert.equal(original.size, 1);
    assert.equal(result.size, 2);
  });

  test('buildProposal returns markdown string', () => {
    const archetype = archetypes[0]; // kanban
    const checkedIds = new Set(['l-header', 'l-main', 'i-click']);
    const md = buildProposal(archetype, checkedIds);
    
    assert.ok(md.includes('# Clone Hackathon Round 1'));
    assert.ok(md.includes(archetype.label));
    assert.ok(md.includes('## Component Tree'));
    assert.ok(md.includes('## State Model'));
    assert.ok(md.includes('## Parity Checklist'));
    assert.ok(md.includes('## Edge Cases'));
    assert.ok(md.includes('## Keyboard Shortcuts'));
    assert.ok(md.includes('[x]')); // some checked
    assert.ok(md.includes('[ ]')); // some unchecked
  });

  test('archetypes have required structure', () => {
    assert.equal(archetypes.length, 3);
    for (const arch of archetypes) {
      assert.ok(arch.id);
      assert.ok(arch.label);
      assert.ok(arch.description.includes('synthetic'));
      assert.ok(arch.components.length > 0);
      assert.ok(arch.stateModel.length > 0);
      assert.ok(arch.edgeCases.length > 0);
      assert.ok(arch.keyboardShortcuts.length > 0);
    }
  });

  test('checklistItems have weights', () => {
    assert.ok(checklistItems.length > 0);
    for (const item of checklistItems) {
      assert.ok(item.id);
      assert.ok(item.label);
      assert.ok(item.weight > 0);
      assert.ok(['layout', 'interaction', 'keyboard', 'responsive', 'edge'].includes(item.category));
    }
  });
});
