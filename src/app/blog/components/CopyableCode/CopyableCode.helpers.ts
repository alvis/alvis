/** the part of the Clipboard API the copy button needs */
export type ClipboardWriter = Pick<Clipboard, 'writeText'>;

/** how long the "Copied" confirmation stays on the button */
export const COPIED_RESET_MS = 2000;

/** state of the copy button */
export type CopyStatus = 'idle' | 'copied' | 'failed';

/**
 * writes text to the clipboard
 * @param text the text that lands on the clipboard
 * @param clipboard clipboard to write to, `undefined` where the browser offers
 * none (insecure contexts, older browsers)
 * @returns whether the text reached the clipboard
 */
export async function copyToClipboard(
  text: string,
  clipboard: ClipboardWriter | undefined,
): Promise<boolean> {
  if (!clipboard) {
    return false;
  }

  try {
    await clipboard.writeText(text);

    return true;
  } catch {
    return false;
  }
}

/**
 * words the copy button shows and announces for a status
 * @param status state of the copy button
 * @returns the visible label
 */
export function getCopyLabel(status: CopyStatus): string {
  const labels: Record<CopyStatus, string> = {
    idle: 'Copy',
    copied: 'Copied',
    failed: 'Copy failed',
  };

  return labels[status];
}
