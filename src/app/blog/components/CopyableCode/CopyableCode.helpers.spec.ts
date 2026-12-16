import { describe, expect, it, vi } from 'vitest';

import { copyToClipboard, getCopyLabel } from './CopyableCode.helpers';

import type { ClipboardWriter } from './CopyableCode.helpers';

describe('fn:copyToClipboard', () => {
  it('should write the text to the clipboard and report success', async () => {
    const writeText = vi.fn<ClipboardWriter['writeText']>(async () => {});

    await expect(copyToClipboard('print(1)', { writeText })).resolves.toBe(
      true,
    );
    expect(writeText.mock.calls).toEqual([['print(1)']]);
  });

  it('should report failure when the browser offers no clipboard', async () => {
    await expect(copyToClipboard('print(1)', undefined)).resolves.toBe(false);
  });

  it('should report failure when the browser refuses the write', async () => {
    const writeText = vi.fn<ClipboardWriter['writeText']>(async () => {
      throw new Error('denied');
    });

    await expect(copyToClipboard('print(1)', { writeText })).resolves.toBe(
      false,
    );
  });
});

describe('fn:getCopyLabel', () => {
  it('should offer to copy while idle', () => {
    expect(getCopyLabel('idle')).toBe('Copy');
  });

  it('should confirm after a successful copy', () => {
    expect(getCopyLabel('copied')).toBe('Copied');
  });

  it('should say so when the copy failed', () => {
    expect(getCopyLabel('failed')).toBe('Copy failed');
  });
});
