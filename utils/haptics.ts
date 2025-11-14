/**
 * Triggers haptic feedback if the browser supports it.
 * 'light': A short, crisp tap.
 * 'success': A notification-style success vibration.
 */
export const triggerHaptic = (type: 'light' | 'success') => {
  if (typeof window !== 'undefined' && 'vibrate' in navigator) {
    try {
      switch (type) {
        case 'light':
          navigator.vibrate(10); // A very short vibration
          break;
        case 'success':
          navigator.vibrate([100, 30, 100]); // Pattern for success
          break;
        default:
          navigator.vibrate(10);
          break;
      }
    } catch (e) {
      // Vibration may be disabled by user settings
      console.log("Haptic feedback failed.", e);
    }
  }
};
