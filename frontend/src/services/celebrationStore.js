import { reactive, readonly } from 'vue';

const CONFETTI_COLORS = [
  '#1e8692',
  '#28a7b5',
  '#159e30',
  '#22c55e',
  '#eab308',
  '#f59e0b',
  '#d8f0f2',
];

const state = reactive({
  pieces: [],
  toast: {
    visible: false,
    title: '',
    subtitle: '',
    isGrand: false,
    canUndo: false,
  },
});

let undoHandler = null;
let toastTimer = null;
let pieceIdCounter = 1;

export const celebrationState = readonly(state);

function spawnConfetti(isGrand = false) {
  const count = isGrand ? 54 : 26;
  const originLeft = isGrand ? 22 : 34;
  const originSpread = isGrand ? 56 : 32;
  const batchIds = [];

  for (let i = 0; i < count; i += 1) {
    const id = pieceIdCounter++;
    batchIds.push(id);

    const isCircle = i % 5 === 0;
    const width = isCircle ? 8 : 7 + (i % 4) * 2;
    const height = isCircle ? 8 : 11 + (i % 3) * 3;
    const startX = originLeft + Math.random() * originSpread;
    const driftX = (Math.random() - 0.5) * (isGrand ? 360 : 210);
    const fallY = 260 + Math.random() * (isGrand ? 280 : 190);
    const rotation = (Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 540);
    const delay = Math.random() * (isGrand ? 0.35 : 0.18);
    const duration = (isGrand ? 1.45 : 1.05) + Math.random() * 0.55;

    state.pieces.push({
      id,
      style: {
        left: `${startX}%`,
        width: `${width}px`,
        height: `${height}px`,
        backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        borderRadius: isCircle ? '50%' : '2px',
        '--drift-x': `${driftX.toFixed(0)}px`,
        '--fall-y': `${fallY.toFixed(0)}px`,
        '--rot': `${rotation.toFixed(0)}deg`,
        animationDelay: `${delay.toFixed(2)}s`,
        animationDuration: `${duration.toFixed(2)}s`,
      },
    });
  }

  const cleanupMs = isGrand ? 2600 : 2000;
  setTimeout(() => {
    const idSet = new Set(batchIds);
    state.pieces = state.pieces.filter((p) => !idSet.has(p.id));
  }, cleanupMs);
}

const NORMAL_MESSAGES = [
  'Mantap! Satu tugas selesai',
  'Kerja bagus! Terus lanjutkan',
  'Selesai! Beban berkurang satu',
  'Lega rasanya! Tugas tuntas',
];

export function celebrateTaskCompletion({
  title = '',
  isGrand = false,
  onUndo = null,
} = {}) {
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }

  undoHandler = typeof onUndo === 'function' ? onUndo : null;

  state.toast.isGrand = Boolean(isGrand);
  state.toast.title = isGrand
    ? 'Luar biasa! Semua tugas tuntas 100%!'
    : NORMAL_MESSAGES[Math.floor(Math.random() * NORMAL_MESSAGES.length)];
  state.toast.subtitle = title;
  state.toast.canUndo = Boolean(undoHandler);
  state.toast.visible = true;

  spawnConfetti(isGrand);

  toastTimer = setTimeout(() => {
    dismissCelebrationToast();
  }, isGrand ? 5500 : 4200);
}

export function dismissCelebrationToast() {
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }
  state.toast.visible = false;
  undoHandler = null;
}

export async function triggerCelebrationUndo() {
  const fn = undoHandler;
  dismissCelebrationToast();
  if (fn) {
    await fn();
  }
}
