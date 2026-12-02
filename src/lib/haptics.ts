export type HapticKind = 'success' | 'error' | 'selection';

export interface HapticsAdapter {
  trigger: (kind: HapticKind) => Promise<void>;
}

const noopAdapter: HapticsAdapter = {
  async trigger() {
    // Graceful no-op on web or devices without haptic engine
  },
};

let activeAdapter: HapticsAdapter = noopAdapter;

export function setHapticsAdapter(adapter: HapticsAdapter | null): void {
  activeAdapter = adapter ?? noopAdapter;
}

export async function triggerHaptic(kind: HapticKind): Promise<boolean> {
  try {
    await activeAdapter.trigger(kind);
    return true;
  } catch {
    return false;
  }
}
