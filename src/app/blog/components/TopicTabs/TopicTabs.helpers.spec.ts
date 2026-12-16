import { describe, expect, it } from 'vitest';

import { getTabId, getTabIndexForKey } from './TopicTabs.helpers';

describe('fn:getTabIndexForKey', () => {
  it('should move right to the next tab', () => {
    expect(getTabIndexForKey('ArrowRight', 1, 4)).toBe(2);
  });

  it('should wrap from the last tab to the first on ArrowRight', () => {
    expect(getTabIndexForKey('ArrowRight', 3, 4)).toBe(0);
  });

  it('should move left to the previous tab', () => {
    expect(getTabIndexForKey('ArrowLeft', 2, 4)).toBe(1);
  });

  it('should wrap from the first tab to the last on ArrowLeft', () => {
    expect(getTabIndexForKey('ArrowLeft', 0, 4)).toBe(3);
  });

  it('should jump to the first tab on Home', () => {
    expect(getTabIndexForKey('Home', 2, 4)).toBe(0);
  });

  it('should jump to the last tab on End', () => {
    expect(getTabIndexForKey('End', 1, 4)).toBe(3);
  });

  it('should ignore every other key', () => {
    expect(getTabIndexForKey('Enter', 1, 4)).toBeUndefined();
  });
});

describe('fn:getTabId', () => {
  it('should name the tab after its prefix and position', () => {
    expect(getTabId('flight-topic', 2)).toBe('flight-topic-tab-2');
  });
});
