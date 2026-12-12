<script setup>
import { computed, ref, watch } from 'vue';
import { resolveAssetUrl } from '@/services/api';

const props = defineProps({
  name: {
    type: String,
    default: '',
  },
  avatarUrl: {
    type: String,
    default: null,
  },
  size: {
    type: Number,
    default: 36,
  },
  bgColor: {
    type: String,
    default: '#1f2937',
  },
  bordered: {
    type: Boolean,
    default: false,
  },
});

const imgFailed = ref(false);

watch(
  () => props.avatarUrl,
  () => {
    imgFailed.value = false;
  }
);

const resolvedSrc = computed(() => {
  if (imgFailed.value || !props.avatarUrl) return null;
  return resolveAssetUrl(props.avatarUrl);
});

const initials = computed(() => {
  return (
    (props.name || '')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'U'
  );
});

const fontSizePx = computed(() => Math.max(10, Math.round(props.size * 0.36)));
</script>

<template>
  <span
    class="user-avatar"
    :class="{ 'user-avatar--bordered': bordered }"
    :style="{
      width: `${size}px`,
      height: `${size}px`,
      fontSize: `${fontSizePx}px`,
      backgroundColor: resolvedSrc ? '#e2e8f0' : bgColor,
    }"
    :title="name || undefined"
  >
    <img
      v-if="resolvedSrc"
      :src="resolvedSrc"
      :alt="name || 'User avatar'"
      class="user-avatar-img"
      @error="imgFailed = true"
    />
    <span v-else class="user-avatar-initials">{{ initials }}</span>
  </span>
</template>

<style scoped>
.user-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  color: var(--color-white);
  font-weight: 600;
  overflow: hidden;
  flex-shrink: 0;
  user-select: none;
}

.user-avatar--bordered {
  border: 2px solid var(--color-white);
}

.user-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.user-avatar-initials {
  line-height: 1;
}
</style>
