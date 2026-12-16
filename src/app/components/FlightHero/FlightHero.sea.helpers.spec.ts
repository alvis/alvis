import { describe, expect, it } from 'vitest';

import { getSeaTranslate, setSeaTranslate } from './FlightHero.sea.helpers';

import type { SeaElement } from './FlightHero.sea.helpers';

const createSea = (): SeaElement => ({ style: { translate: '' } });

describe('fn:getSeaTranslate', () => {
  it('should rest the lake when the pointer is in the middle', () => {
    expect(getSeaTranslate({ across: 0, down: 0 })).toBe('0px 0px');
  });

  it('should drift further across than down', () => {
    expect(getSeaTranslate({ across: 0.5, down: 0.5 })).toBe('13.5px 6px');
  });

  it('should follow the pointer to the left and up', () => {
    expect(getSeaTranslate({ across: -0.5, down: -0.5 })).toBe('-13.5px -6px');
  });
});

describe('fn:setSeaTranslate', () => {
  it('should move the lake', () => {
    const sea = createSea();

    setSeaTranslate(sea, '3px 4px');

    expect(sea.style.translate).toBe('3px 4px');
  });

  it('should let the lake rest again', () => {
    const sea = createSea();

    setSeaTranslate(sea, '3px 4px');
    setSeaTranslate(sea, '');

    expect(sea.style.translate).toBe('');
  });

  it('should do nothing before the lake has mounted', () => {
    expect(() => {
      setSeaTranslate(null, '3px 4px');
    }).not.toThrow();
  });
});
