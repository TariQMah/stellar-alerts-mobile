import { afterEach, describe, expect, it, vi } from 'vitest';
import { setHapticsAdapter, triggerHaptic } from './haptics';

describe('haptics wrapper', () => {
  afterEach(() => {
    setHapticsAdapter(null);
  });

  it('safely no-ops when no native haptics adapter is registered', async () => {
    await expect(triggerHaptic('success')).resolves.toBe(true);
  });

  it('delegates to registered adapter and swallows hardware errors', async () => {
    const trigger = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('unsupported'));
    setHapticsAdapter({ trigger });

    await expect(triggerHaptic('selection')).resolves.toBe(true);
    expect(trigger).toHaveBeenCalledWith('selection');

    await expect(triggerHaptic('error')).resolves.toBe(false);
  });
});
