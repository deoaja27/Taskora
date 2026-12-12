<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppIcon from '@/components/common/AppIcon.vue';
import UserAvatar from '@/components/common/UserAvatar.vue';
import { authState, logoutUser } from '@/services/authService';
import { globalTaskSearch } from '@/services/personalTaskService';
import { getCalendarTasks } from '@/services/calendarService';
import {
  clearTeamStore,
  ensureMyTeamsLoaded,
  teamStore,
} from '@/services/teamService';

const route = useRoute();
const router = useRouter();

const mobileMenuOpen = ref(false);
const profileDropdownOpen = ref(false);
const notificationOpen = ref(false);
const reminders = ref([]);
const loadingReminders = ref(false);

const teamDotColors = ['#9b3b3b', '#0d9488', '#64748b', '#d97706', '#2563eb'];

const sidebarTeams = computed(() => teamStore.teams.slice(0, 5));

const navItems = [
  { label: 'Dashboard', to: '/dashboard', icon: 'dashboard' },
  { label: 'Calendar', to: '/calendar', icon: 'calendar' },
  { label: 'My Task', to: '/my-tasks', icon: 'tasks' },
  { label: 'My Team', to: '/teams', icon: 'teams' },
];

const userInitials = computed(() => {
  const name = authState.user?.name || 'U';
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
});

function isRouteActive(path) {
  return route.path === path || route.path.startsWith(`${path}/`);
}

function closeDropdowns() {
  profileDropdownOpen.value = false;
  notificationOpen.value = false;
}

async function loadReminders() {
  loadingReminders.value = true;
  try {
    const data = await getCalendarTasks({ type: 'all' });
    const now = Date.now();
    const threeDaysMs = 3 * 24 * 60 * 60 * 1000;

    reminders.value = (data.tasks || []).filter((task) => {
      if (task.status === 'completed' || !task.deadline) return false;
      const diff = new Date(task.deadline).getTime() - now;
      return task.is_overdue || diff <= threeDaysMs;
    });
  } catch {
    reminders.value = [];
  } finally {
    loadingReminders.value = false;
  }
}

function toggleNotifications() {
  const nextState = !notificationOpen.value;
  closeDropdowns();
  notificationOpen.value = nextState;
  if (nextState) {
    loadReminders();
  }
}

function toggleProfileDropdown() {
  const nextState = !profileDropdownOpen.value;
  closeDropdowns();
  profileDropdownOpen.value = nextState;
}

function handleSearchInput() {
  if (route.path !== '/my-tasks' && globalTaskSearch.value.trim()) {
    router.push('/my-tasks');
  }
}

function handleSearchSubmit() {
  if (route.path !== '/my-tasks') {
    router.push('/my-tasks');
  }
}

function clearSearch() {
  globalTaskSearch.value = '';
}

function openReminderTarget(item) {
  notificationOpen.value = false;
  if (item.task_type === 'team' && item.team_id) {
    router.push({
      path: `/teams/${item.team_id}`,
      query: { tab: 'tasks', taskId: String(item.id) },
    });
  } else {
    router.push({
      path: '/my-tasks',
      query: { taskId: String(item.id) },
    });
  }
}

function navigateAccount(path) {
  profileDropdownOpen.value = false;
  mobileMenuOpen.value = false;
  router.push(path);
}

async function handleLogout() {
  profileDropdownOpen.value = false;
  clearTeamStore();
  await logoutUser();
  router.push({ name: 'landing' });
}

function formatShortDate(dateString) {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function handleDocumentClick(event) {
  if (!event.target.closest('[data-dropdown-root]')) {
    closeDropdowns();
  }
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick);
  loadReminders();
  ensureMyTeamsLoaded();
});

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick);
});
</script>

<template>
  <div class="shell-wrapper">
    <!-- Top Header Bar -->
    <header class="topbar">
      <div class="topbar-left">
        <button
          type="button"
          class="hamburger-btn"
          aria-label="Buka menu navigasi"
          @click="mobileMenuOpen = true"
        >
          <AppIcon name="menu" :size="20" />
        </button>

        <router-link to="/dashboard" class="brand-logo">Taskora</router-link>
      </div>

      <form class="topbar-search" @submit.prevent="handleSearchSubmit">
        <span class="topbar-search-icon">
          <AppIcon name="search" :size="16" />
        </span>
        <input
          v-model="globalTaskSearch"
          type="text"
          class="topbar-search-input"
          placeholder="Search Your Task"
          @input="handleSearchInput"
        />
        <button
          v-if="globalTaskSearch"
          type="button"
          class="topbar-search-clear"
          aria-label="Bersihkan pencarian"
          @click="clearSearch"
        >
          <AppIcon name="close" :size="14" />
        </button>
      </form>

      <div class="topbar-right">
        <!-- Notifikasi Lonceng -->
        <div class="dropdown-anchor" data-dropdown-root>
          <button
            type="button"
            class="bell-btn"
            aria-label="Notifikasi tenggat tugas"
            @click.stop="toggleNotifications"
          >
            <AppIcon name="bell" :size="18" />
            <span v-if="reminders.length > 0" class="bell-badge">{{
              reminders.length
            }}</span>
          </button>

          <div v-if="notificationOpen" class="dropdown-panel notification-panel">
            <div class="dropdown-panel-header">
              <span>Pengingat Tugas</span>
              <span class="reminder-count">{{ reminders.length }} item</span>
            </div>

            <div v-if="loadingReminders" class="dropdown-empty">
              Memuat pengingat...
            </div>
            <div v-else-if="reminders.length === 0" class="dropdown-empty">
              Tidak ada tugas overdue atau mendekati deadline.
            </div>
            <ul v-else class="reminder-list">
              <li
                v-for="item in reminders"
                :key="`${item.task_type}-${item.id}`"
                class="reminder-item"
                @click="openReminderTarget(item)"
              >
                <span
                  class="reminder-dot"
                  :class="item.is_overdue ? 'dot-overdue' : 'dot-upcoming'"
                ></span>
                <div class="reminder-info">
                  <div class="reminder-title">{{ item.title }}</div>
                  <div class="reminder-meta">
                    {{ item.is_overdue ? 'Overdue' : 'Segera' }} ·
                    {{
                      item.task_type === 'team'
                        ? item.team_name || 'Team'
                        : 'Personal'
                    }}
                    · {{ formatShortDate(item.deadline) }}
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <!-- Blok Profil User + Dropdown Account -->
        <div class="dropdown-anchor" data-dropdown-root>
          <button
            type="button"
            class="profile-trigger"
            @click.stop="toggleProfileDropdown"
          >
            <div class="profile-text">
              <span class="profile-name">{{ authState.user?.name || 'User' }}</span>
              <span class="profile-sub">{{
                authState.user?.email || 'Personal'
              }}</span>
            </div>
            <UserAvatar
              :name="authState.user?.name"
              :avatar-url="authState.user?.avatar_url"
              :size="38"
            />
          </button>

          <div v-if="profileDropdownOpen" class="dropdown-panel profile-panel">
            <button
              type="button"
              class="dropdown-item"
              @click="navigateAccount('/profile')"
            >
              <AppIcon name="user" :size="16" />
              <span>Profile</span>
            </button>
            <button
              type="button"
              class="dropdown-item"
              @click="navigateAccount('/settings')"
            >
              <AppIcon name="settings" :size="16" />
              <span>Settings</span>
            </button>
            <div class="dropdown-divider"></div>
            <button
              type="button"
              class="dropdown-item dropdown-item--danger"
              @click="handleLogout"
            >
              <AppIcon name="logout" :size="16" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- Body Area: Sidebar + Content Panel -->
    <div class="workspace-frame">
      <!-- Mobile Drawer Backdrop -->
      <div
        v-if="mobileMenuOpen"
        class="sidebar-backdrop"
        @click="mobileMenuOpen = false"
      ></div>

      <aside class="sidebar" :class="{ 'sidebar--open': mobileMenuOpen }">
        <div class="sidebar-mobile-head">
          <span class="brand-logo">Taskora</span>
          <button
            type="button"
            class="sidebar-close-btn"
            aria-label="Tutup menu"
            @click="mobileMenuOpen = false"
          >
            <AppIcon name="close" :size="18" />
          </button>
        </div>

        <nav class="sidebar-nav" aria-label="Navigasi Utama">
          <router-link
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="sidebar-link"
            :class="{ 'sidebar-link--active': isRouteActive(item.to) }"
            @click="mobileMenuOpen = false"
          >
            <AppIcon :name="item.icon" :size="18" />
            <span>{{ item.label }}</span>
          </router-link>
        </nav>

        <div class="sidebar-teams">
          <p class="sidebar-section-label">Your team</p>

          <p v-if="sidebarTeams.length === 0" class="sidebar-empty-teams">
            Belum ada team
          </p>

          <ul v-else class="sidebar-team-list">
            <li v-for="(team, idx) in sidebarTeams" :key="team.id">
              <router-link
                :to="`/teams/${team.id}`"
                class="sidebar-team-pill"
                :class="{
                  'sidebar-team-pill--active':
                    route.path === `/teams/${team.id}`,
                }"
                @click="mobileMenuOpen = false"
              >
                <span
                  class="sidebar-team-dot"
                  :style="{
                    backgroundColor: teamDotColors[idx % teamDotColors.length],
                  }"
                ></span>
                <span class="sidebar-team-name">{{ team.name }}</span>
              </router-link>
            </li>
          </ul>
        </div>
      </aside>

      <main class="main-panel">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
.shell-wrapper {
  min-height: 100vh;
  padding: 16px 22px 22px;
  background-color: #ffffff;
  background-image:
    radial-gradient(
      circle at 6% 96%,
      rgba(30, 134, 146, 0.45) 0%,
      rgba(30, 134, 146, 0.16) 22%,
      transparent 48%
    ),
    radial-gradient(
      circle at 94% 96%,
      rgba(30, 134, 146, 0.48) 0%,
      rgba(30, 134, 146, 0.18) 24%,
      transparent 52%
    );
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* Topbar */
.topbar {
  display: grid;
  grid-template-columns: 220px 1fr auto;
  align-items: center;
  gap: 18px;
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.hamburger-btn {
  display: none;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border: 1px solid #dce7e9;
  border-radius: 10px;
  background-color: var(--color-white);
  color: var(--color-text);
  cursor: pointer;
}

.brand-logo {
  font-size: 24px;
  font-weight: 700;
  color: var(--color-primary);
  text-decoration: none;
  letter-spacing: -0.02em;
}

.topbar-search {
  position: relative;
  width: 100%;
  max-width: 460px;
  justify-self: center;
  display: flex;
  align-items: center;
}

.topbar-search-icon {
  position: absolute;
  left: 16px;
  display: inline-flex;
  color: var(--color-text-subtle);
  pointer-events: none;
}

.topbar-search-input {
  width: 100%;
  height: 40px;
  padding: 0 38px 0 42px;
  border: 1px solid #e5eef0;
  border-radius: 9999px;
  background-color: var(--color-white);
  box-shadow: 0 4px 16px rgba(30, 134, 146, 0.08);
  font-size: 13px;
  font-weight: 300;
  color: var(--color-text);
  outline: none;
}

.topbar-search-input::placeholder {
  color: var(--color-text-subtle);
}

.topbar-search-input:focus {
  border-color: var(--color-primary);
}

.topbar-search-clear {
  position: absolute;
  right: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  border: none;
  background: transparent;
  color: var(--color-text-subtle);
  cursor: pointer;
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 14px;
}

.dropdown-anchor {
  position: relative;
}

.bell-btn {
  position: relative;
  width: 38px;
  height: 38px;
  border: none;
  border-radius: 9999px;
  background-color: var(--color-primary);
  color: var(--color-white);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.bell-btn:hover {
  background-color: var(--color-primary-hover);
}

.bell-badge {
  position: absolute;
  top: -3px;
  right: -3px;
  min-width: 17px;
  height: 17px;
  padding: 0 4px;
  border-radius: 9999px;
  background-color: #dc2626;
  color: var(--color-white);
  font-size: 10px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--color-white);
}

.profile-trigger {
  display: flex;
  align-items: center;
  gap: 10px;
  border: none;
  background: transparent;
  padding: 4px;
  cursor: pointer;
  text-align: right;
}

.profile-text {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
}

.profile-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text);
}

.profile-sub {
  font-size: 11px;
  font-weight: 400;
  color: var(--color-text-muted);
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.profile-avatar {
  width: 38px;
  height: 38px;
  border-radius: 9999px;
  background-color: #1f2937;
  color: var(--color-white);
  font-size: 13px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* Dropdowns */
.dropdown-panel {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: 14px;
  box-shadow: 0 14px 32px rgba(15, 23, 42, 0.12);
  z-index: 40;
}

.profile-panel {
  width: 190px;
  padding: 6px;
}

.notification-panel {
  width: 290px;
  padding: 12px;
}

.dropdown-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text);
  padding-bottom: 8px;
  border-bottom: 1px solid #f1f5f9;
}

.reminder-count {
  font-size: 11px;
  font-weight: 500;
  color: var(--color-primary);
}

.dropdown-empty {
  padding: 14px 4px 6px;
  font-size: 12.5px;
  color: var(--color-text-muted);
  text-align: center;
}

.reminder-list {
  list-style: none;
  margin: 8px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 240px;
  overflow-y: auto;
}

.reminder-item {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 8px;
  border-radius: 10px;
  cursor: pointer;
}

.reminder-item:hover {
  background-color: #f4f8f9;
}

.reminder-dot {
  width: 8px;
  height: 8px;
  border-radius: 9999px;
  margin-top: 5px;
  flex-shrink: 0;
}

.dot-overdue {
  background-color: #dc2626;
}

.dot-upcoming {
  background-color: #d97706;
}

.reminder-info {
  min-width: 0;
}

.reminder-title {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.reminder-meta {
  font-size: 11px;
  color: var(--color-text-muted);
}

.dropdown-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border: none;
  border-radius: 9px;
  background: transparent;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text);
  cursor: pointer;
  text-align: left;
}

.dropdown-item:hover {
  background-color: #f4f8f9;
  color: var(--color-primary);
}

.dropdown-item--danger {
  color: #dc2626;
}

.dropdown-item--danger:hover {
  background-color: #fef2f2;
  color: #b91c1c;
}

.dropdown-divider {
  height: 1px;
  background-color: #f1f5f9;
  margin: 4px 0;
}

/* Workspace Body */
.workspace-frame {
  flex: 1;
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: 16px;
  min-height: 0;
}

.sidebar {
  background-color: var(--color-primary);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 22px;
  padding: 20px 14px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  box-shadow: 0 14px 32px rgba(30, 134, 146, 0.22);
}

.sidebar-mobile-head {
  display: none;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}

.sidebar-mobile-head .brand-logo {
  color: var(--color-white);
}

.sidebar-close-btn {
  border: none;
  background: transparent;
  color: var(--color-white);
  cursor: pointer;
  padding: 4px;
  display: inline-flex;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.sidebar-link {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 10px 14px;
  border-radius: 12px;
  text-decoration: none;
  font-size: 13.5px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
  transition: background-color 0.15s ease, color 0.15s ease;
}

.sidebar-link:hover {
  background-color: rgba(255, 255, 255, 0.14);
  color: var(--color-white);
}

.sidebar-link--active {
  background-color: var(--color-white);
  color: var(--color-primary);
  font-weight: 600;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
}

.sidebar-teams {
  padding: 12px 10px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.sidebar-section-label {
  margin: 0 0 10px;
  font-size: 11.5px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.78);
}

.sidebar-empty-teams {
  margin: 0;
  font-size: 12px;
  font-weight: 500;
  color: var(--color-primary);
  padding: 8px 12px;
  border-radius: 9999px;
  background-color: var(--color-white);
  text-align: center;
}

.sidebar-team-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sidebar-team-pill {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 12px;
  border-radius: 9999px;
  background-color: var(--color-white);
  text-decoration: none;
  color: var(--color-text);
  font-size: 12px;
  font-weight: 500;
  transition: transform 0.12s ease, box-shadow 0.12s ease;
}

.sidebar-team-pill:hover,
.sidebar-team-pill--active {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  color: var(--color-primary);
}

.sidebar-team-dot {
  width: 12px;
  height: 12px;
  border-radius: 9999px;
  flex-shrink: 0;
}

.sidebar-team-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.main-panel {
  background-color: rgba(244, 249, 250, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.95);
  border-radius: 22px;
  padding: 24px 26px;
  min-width: 0;
  box-shadow: 0 14px 36px rgba(30, 134, 146, 0.08);
}

.sidebar-backdrop {
  display: none;
}

@media (max-width: 900px) {
  .shell-wrapper {
    padding: 12px 12px 18px;
  }

  .topbar {
    grid-template-columns: auto 1fr;
    gap: 10px;
  }

  .topbar-search {
    grid-column: 1 / -1;
    order: 3;
    max-width: none;
  }

  .topbar-right {
    justify-self: end;
  }

  .hamburger-btn {
    display: inline-flex;
  }

  .profile-text {
    display: none;
  }

  .workspace-frame {
    grid-template-columns: 1fr;
  }

  .sidebar-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    background-color: rgba(15, 23, 42, 0.35);
    z-index: 45;
  }

  .sidebar {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    width: 260px;
    border-radius: 0 20px 20px 0;
    background-color: var(--color-primary);
    z-index: 50;
    transform: translateX(-100%);
    transition: transform 0.2s ease;
  }

  .sidebar--open {
    transform: translateX(0);
  }

  .sidebar-mobile-head {
    display: flex;
  }

  .main-panel {
    padding: 18px 14px;
    border-radius: 18px;
  }
}
</style>
