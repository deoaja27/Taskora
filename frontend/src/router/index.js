import { createRouter, createWebHistory } from 'vue-router';
import { authState, ensureAuthInitialized } from '@/services/authService';
import LandingView from '@/views/LandingView.vue';
import LoginView from '@/views/LoginView.vue';
import RegisterView from '@/views/RegisterView.vue';
import DashboardView from '@/views/DashboardView.vue';
import MyTasksView from '@/views/MyTasksView.vue';
import CalendarView from '@/views/CalendarView.vue';
import MyTeamsView from '@/views/MyTeamsView.vue';
import TeamDetailView from '@/views/TeamDetailView.vue';
import ProfileView from '@/views/ProfileView.vue';
import SettingsView from '@/views/SettingsView.vue';
import ProfilKelompokView from '@/views/ProfilKelompokView.vue'

const routes = [
  {
    path: '/',
    name: 'landing',
    component: LandingView,
    meta: { guestOnly: true },
  },
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { guestOnly: true },
  },
  {
    path: '/register',
    name: 'register',
    component: RegisterView,
    meta: { guestOnly: true },
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: DashboardView,
    meta: { requiresAuth: true },
  },
  {
    path: '/my-tasks',
    name: 'my-tasks',
    component: MyTasksView,
    meta: { requiresAuth: true },
  },
  {
    path: '/calendar',
    name: 'calendar',
    component: CalendarView,
    meta: { requiresAuth: true },
  },
  {
    path: '/teams',
    name: 'teams',
    component: MyTeamsView,
    meta: { requiresAuth: true },
  },
  {
    path: '/teams/:id',
    name: 'team-detail',
    component: TeamDetailView,
    meta: { requiresAuth: true },
  },
  {
    path: '/profile',
    name: 'profile',
    component: ProfileView,
    meta: { requiresAuth: true },
  },
  {
    path: '/settings',
    name: 'settings',
    component: SettingsView,
    meta: { requiresAuth: true },
  },
  {
  path: '/about-us',
  name: 'ProfilKelompok',
  component: ProfilKelompokView
}
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Navigation Guard: menjaga rute privat dan rute tamu sebelum halaman dirender
router.beforeEach(async (to) => {
  await ensureAuthInitialized();
  const isAuthenticated = Boolean(authState.user);

  if (to.meta.requiresAuth && !isAuthenticated) {
    return { name: 'login' };
  }

  if (to.meta.guestOnly && isAuthenticated) {
    return { name: 'dashboard' };
  }

  return true;
});

export default router;
