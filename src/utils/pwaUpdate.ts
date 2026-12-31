import { registerSW } from 'virtual:pwa-register';

type Listener = (needRefresh: boolean) => void;

let needRefresh = false;
let updateSWFn: ((reloadPage?: boolean) => Promise<void>) | null = null;
const listeners = new Set<Listener>();
let initialized = false;

function notify() {
  listeners.forEach((fn) => fn(needRefresh));
}

export function initPWAUpdate() {
  if (initialized) return;
  initialized = true;

  updateSWFn = registerSW({
    immediate: true,
    onNeedRefresh() {
      needRefresh = true;
      notify();
    },
  });
}

export function subscribePWAUpdate(listener: Listener): () => void {
  listeners.add(listener);
  listener(needRefresh);
  return () => {
    listeners.delete(listener);
  };
}

export function dismissPWAUpdate() {
  needRefresh = false;
  notify();
}

export function applyPWAUpdate() {
  if (updateSWFn) {
    void updateSWFn(true);
    return;
  }
  window.location.reload();
}
