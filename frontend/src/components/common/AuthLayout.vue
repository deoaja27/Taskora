<script setup>
import AppIcon from '@/components/common/AppIcon.vue';
</script>

<template>
  <main class="auth-page">
    <div class="auth-top-nav">
      <router-link to="/" class="auth-home-link">
        <AppIcon name="arrow-left" :size="15" />
        <span class="auth-home-brand">Taskora</span>
      </router-link>
    </div>

    <section class="auth-card">
      <div class="auth-card-brand">Taskora</div>
      <slot />
    </section>
  </main>
</template>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px 16px;
  position: relative;
  background: linear-gradient(
    155deg,
    #ffffff 32%,
    #d6ecee 68%,
    #68aeb7 100%
  );
}

.auth-top-nav {
  width: 100%;
  max-width: 500px;
  margin-bottom: 14px;
  display: flex;
  align-items: center;
}

.auth-home-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  text-decoration: none;
  color: var(--color-primary);
  font-size: 15px;
  font-weight: 800;
  padding: 6px 12px;
  border-radius: 999px;
  background-color: rgba(255, 255, 255, 0.78);
  backdrop-filter: blur(6px);
  transition: background-color 0.15s ease, transform 0.12s ease;
}

.auth-home-link:hover {
  background-color: var(--color-white);
  transform: translateX(-2px);
}

.auth-card {
  width: 100%;
  max-width: 500px;
  background-color: var(--color-white);
  border-radius: 24px;
  padding: 44px 40px;
  box-shadow: 0 20px 50px rgba(30, 134, 146, 0.14);
}

.auth-card-brand {
  text-align: left;
  font-size: 30px;
  font-weight: 800;
  color: var(--color-primary);
  letter-spacing: -0.02em;
  margin-bottom: 30px;
}

@media (max-width: 560px) {
  .auth-card {
    padding: 32px 22px;
    border-radius: 20px;
  }
}
</style>
