import { describe, expect, it } from 'vitest';

import { essays } from './essays';

describe('publication order', () => {
  it('should lead the catalogue with the most recent publication date', () => {
    const dates = essays.map(({ date }) => Date.parse(date));
    expect(dates).toEqual([...dates].sort((left, right) => right - left));
  });
});
