<script setup>
import AppIcon from '@/components/common/AppIcon.vue';
import {
  celebrationState,
  dismissCelebrationToast,
  triggerCelebrationUndo,
} from '@/services/celebrationStore';
</script>

<template>
  <!-- Layer Confetti (tidak menghalangi klik) -->
  <div class="confetti-layer" aria-hidden="true">
    <span
      v-for="piece in celebrationState.pieces"
      :key="piece.id"
      class="confetti-piece"
      :style="piece.style"
    ></span>
  </div>

  <!-- Toast Apresiasi + Undo -->
  <Transition name="toast-pop">
    <div
      v-if="celebrationState.toast.visible"
      class="celebration-toast"
      :class="{ 'celebration-toast--grand': celebrationState.toast.isGrand }"
      role="status"
      aria-live="polite"
    >
      <div class="toast-check-circle">
        <AppIcon name="check" :size="15" />
      </div>

      <div class="toast-copy">
        <strong class="toast-title">{{ celebrationState.toast.title }}</strong>
        <span v-if="celebrationState.toast.subtitle" class="toast-subtitle">
          {{ celebrationState.toast.subtitle }}
        </span>
      </div>

      <div class="toast-actions">
        <button
          v-if="celebrationState.toast.canUndo"
          type="button"
          class="toast-undo-btn"
          @click="triggerCelebrationUndo"
        >
          Undo
        </button>

        <button
          type="button"
          class="toast-close-btn"
          aria-label="Tutup notifikasi"
          @click="dismissCelebrationToast"
        >
          <AppIcon name="close" :size="14" />
        </button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.confetti-layer {
  position: fixed;
  inset: 0;
  z-index: 999;
  pointer-events: none;
  overflow: hidden;
}

.confetti-piece {
  position: fixed;
  top: 10%;
  opacity: 0;
  transform: translate3d(0, 0, 0) rotate(0deg);
  animation-name: confetti-burst;
  animation-timing-function: cubic-bezier(0.18, 0.72, 0.36, 1);
  animation-fill-mode: forwards;
}

@keyframes confetti-burst {
  0% {
    opacity: 1;
    transform: translate3d(0, -10px, 0) rotate(0deg) scale(0.9);
  }
  20% {
    opacity: 1;
    transform: translate3d(calc(var(--drift-x) * 0.28), -45px, 0)
      rotate(calc(var(--rot) * 0.25)) scale(1.05);
  }
  100% {
    opacity: 0;
    transform: translate3d(var(--drift-x), var(--fall-y), 0) rotate(var(--rot))
      scale(0.85);
  }
}

.celebration-toast {
  position: fixed;
  left: 50%;
  bottom: 26px;
  transform: translateX(-50%);
  z-index: 1000;
  min-width: 280px;
  max-width: min(440px, calc(100vw - 32px));
  background-color: #102a2e;
  color: var(--color-white);
  border-radius: 16px;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow:
    0 18px 40px rgba(15, 23, 42, 0.24),
    0 0 0 1px rgba(255, 255, 255, 0.08);
}

.celebration-toast--grand {
  background: linear-gradient(135deg, #12555e 0%, #159e30 100%);
  box-shadow:
    0 20px 44px rgba(21, 158, 48, 0.28),
    0 0 0 1px rgba(255, 255, 255, 0.16);
}

.toast-check-circle {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background-color: #16a34a;
  color: var(--color-white);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  animation: toast-check-pop 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

.celebration-toast--grand .toast-check-circle {
  background-color: rgba(255, 255, 255, 0.22);
}

@keyframes toast-check-pop {
  0% {
    transform: scale(0.4);
  }
  65% {
    transform: scale(1.18);
  }
  100% {
    transform: scale(1);
  }
}

.toast-copy {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.toast-title {
  font-size: 13px;
  font-weight: 700;
  line-height: 1.3;
}

.toast-subtitle {
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.78);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.toast-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.toast-undo-btn {
  border: 1px solid rgba(255, 255, 255, 0.28);
  background-color: rgba(255, 255, 255, 0.12);
  color: var(--color-white);
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  padding: 5px 11px;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.toast-undo-btn:hover {
  background-color: rgba(255, 255, 255, 0.22);
}

.toast-close-btn {
  width: 26px;
  height: 26px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: rgba(255, 255, 255, 0.7);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.toast-close-btn:hover {
  color: var(--color-white);
  background-color: rgba(255, 255, 255, 0.12);
}

/* Transisi muncul / hilang toast */
.toast-pop-enter-active,
.toast-pop-leave-active {
  transition:
    opacity 0.25s ease,
    transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.toast-pop-enter-from,
.toast-pop-leave-to {
  opacity: 0;
  transform: translate(-50%, 16px) scale(0.96);
}

@media (prefers-reduced-motion: reduce) {
  .confetti-layer {
    display: none;
  }

  .toast-check-circle {
    animation: none;
  }
}
</style>
