<script setup>
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppIcon from '@/components/common/AppIcon.vue';

const router = useRouter();

const mobileNavOpen = ref(false);

// Interactive Section 2 ("Dua Ruang Kerja dalam Satu Ekosistem") state
const activeWorkspace = ref('personal'); // 'personal' | 'team'
const personalSubTab = ref('tasks'); // 'tasks' | 'calendar'
const teamSubTab = ref('overview'); // 'overview' | 'tasks' | 'members'
const demoCodeCopied = ref(false);

const demoPersonalTasks = ref([
  {
    id: 1,
    title: 'Finalisasi Laporan Basis Data & ERD',
    deadline: '15 Des 2026',
    priority: 'high',
    status: 'completed',
  },
  {
    id: 2,
    title: 'Implementasi REST API & Validasi RBAC',
    deadline: '17 Des 2026',
    priority: 'high',
    status: 'in_progress',
  },
  {
    id: 3,
    title: 'Review Mockup UI Kalender & Dashboard',
    deadline: '19 Des 2026',
    priority: 'medium',
    status: 'in_progress',
  },
  {
    id: 4,
    title: 'Persiapan Demo Presentasi Kelompok',
    deadline: '22 Des 2026',
    priority: 'low',
    status: 'todo',
  },
]);

const demoPersonalStats = computed(() => {
  const total = demoPersonalTasks.value.length;
  const completed = demoPersonalTasks.value.filter(
    (t) => t.status === 'completed'
  ).length;
  const inProgress = demoPersonalTasks.value.filter(
    (t) => t.status === 'in_progress'
  ).length;
  const todo = demoPersonalTasks.value.filter((t) => t.status === 'todo').length;
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, completed, inProgress, todo, pct };
});

const statusCycle = {
  todo: 'in_progress',
  in_progress: 'completed',
  completed: 'todo',
};

const statusLabelMap = {
  todo: 'To do',
  in_progress: 'In Progress',
  completed: 'Completed',
};

const priorityLabelMap = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

const demoCalendarDays = [
  {
    dayName: 'Sun',
    num: 13,
    chips: [],
  },
  {
    dayName: 'Mon',
    num: 14,
    chips: [{ title: 'Riset Kebutuhan Tim', priority: 'low', isTeam: true }],
  },
  {
    dayName: 'Tue',
    num: 15,
    isToday: true,
    chips: [
      { title: 'Laporan Basis Data', priority: 'high', isTeam: false },
      { title: 'Sync Sprint Mingguan', priority: 'medium', isTeam: true },
    ],
  },
  {
    dayName: 'Wed',
    num: 16,
    chips: [],
  },
  {
    dayName: 'Thu',
    num: 17,
    chips: [{ title: 'Validasi RBAC API', priority: 'high', isTeam: true }],
  },
  {
    dayName: 'Fri',
    num: 18,
    chips: [{ title: 'Review UI Kalender', priority: 'medium', isTeam: false }],
  },
  {
    dayName: 'Sat',
    num: 19,
    chips: [{ title: 'persiapan Demo MVP', priority: 'low', isTeam: true }],
  },
];

const demoTeamTasks = [
  {
    id: 101,
    title: 'Integrasi Endpoint Team Join Request',
    assignee: 'Budi Utama',
    initials: 'BU',
    deadline: '16 Des 2026',
    priority: 'high',
    status: 'in_progress',
  },
  {
    id: 102,
    title: 'Desain Komponen Kartu Statistik Bento',
    assignee: 'Sarah Wija',
    initials: 'SW',
    deadline: '18 Des 2026',
    priority: 'medium',
    status: 'completed',
  },
  {
    id: 103,
    title: 'Pengujian Hak Akses Owner & Manager',
    assignee: 'Ani Wijaya',
    initials: 'AW',
    deadline: '20 Des 2026',
    priority: 'low',
    status: 'todo',
  },
];

const demoTeamMembers = [
  { name: 'Budi Utama', role: 'Owner', initials: 'BU', pct: 85, color: '#1e8692' },
  { name: 'Sarah Wija', role: 'Manager', initials: 'SW', pct: 75, color: '#148f82' },
  { name: 'Ani Wijaya', role: 'Member', initials: 'AW', pct: 60, color: '#5c6b73' },
  { name: 'Raka Pratama', role: 'Member', initials: 'RP', pct: 50, color: '#8f5d38' },
];

function cycleDemoTaskStatus(task) {
  task.status = statusCycle[task.status] || 'todo';
}

function handleCopyDemoCode() {
  demoCodeCopied.value = true;
  setTimeout(() => {
    demoCodeCopied.value = false;
  }, 1800);
}

function scrollToSection(sectionId) {
  mobileNavOpen.value = false;
  const el = document.getElementById(sectionId);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function goLogin() {
  mobileNavOpen.value = false;
  router.push('/login');
}

function goRegister() {
  mobileNavOpen.value = false;
  router.push('/register');
}

function goAboutUs() {
  mobileNavOpen.value = false;
  router.push('/about-us');
}
</script>

<template>
  <div class="landing-root">
    <!-- 1. TOP NAVBAR -->
    <header class="landing-navbar">
      <div class="container nav-inner">
        <a href="#top" class="brand-logo" @click.prevent="scrollToSection('top')">
          Taskora
        </a>

        <nav class="nav-links" aria-label="Navigasi Landing Page">
          <a href="#fitur" class="nav-link" @click.prevent="scrollToSection('fitur')"
            >Fitur</a
          >
          <a
            href="#cara-kerja"
            class="nav-link"
            @click.prevent="scrollToSection('cara-kerja')"
            >Cara Kerja</a
          >
          <a href="#peran" class="nav-link" @click.prevent="scrollToSection('peran')"
            >Peran</a
          >
          <a href="#solusi" class="nav-link" @click.prevent="scrollToSection('solusi')"
            >Solusi</a
          >
          <a
            href="/about-us"
            class="nav-link"
            @click.prevent="goAboutUs"
          >
            Tentang Kami
          </a>
        </nav>

        <div class="nav-actions">
          <button type="button" class="btn-ghost" @click="goLogin">Masuk</button>
          <button type="button" class="btn-primary-pill" @click="goRegister">
            Daftar Gratis
          </button>
        </div>

        <button
          type="button"
          class="mobile-menu-btn"
          aria-label="Menu navigasi"
          @click="mobileNavOpen = !mobileNavOpen"
        >
          <AppIcon :name="mobileNavOpen ? 'close' : 'menu'" :size="20" />
        </button>
      </div>

      <!-- Mobile Dropdown Menu -->
      <div v-if="mobileNavOpen" class="mobile-nav-drawer">
        <a href="#fitur" class="mobile-link" @click.prevent="scrollToSection('fitur')"
          >Fitur</a
        >
        <a
          href="#cara-kerja"
          class="mobile-link"
          @click.prevent="scrollToSection('cara-kerja')"
          >Cara Kerja</a
        >
        <a href="#peran" class="mobile-link" @click.prevent="scrollToSection('peran')"
          >Peran</a
        >
        <a href="#solusi" class="mobile-link" @click.prevent="scrollToSection('solusi')"
          >Solusi</a
        >
        <a
          href="/about-us"
          class="mobile-link"
          @click.prevent="goAboutUs"
        >
          Tentang Kami
        </a>
        <div class="mobile-drawer-cta">
          <button type="button" class="btn-outline-pill" @click="goLogin">
            Masuk
          </button>
          <button type="button" class="btn-primary-pill" @click="goRegister">
            Daftar Gratis
          </button>
        </div>
      </div>
    </header>

    <!-- 2. HERO SECTION -->
    <section id="top" class="hero-section">
      <div class="container hero-grid">
        <!-- Kolom Teks Kiri -->
        <div class="hero-copy">
          <h1 class="hero-title">
            Satu Platform Terpadu untuk
            <span class="hero-title-accent"
              >Produktivitas Pribadi dan Kolaborasi Tim.</span
            >
          </h1>

          <p class="hero-description">
            Kelola daftar tugas harian, pantau tenggat waktu lewat kalender
            terintegrasi, hingga atur ruang kerja tim dengan kontrol hak akses
            terstruktur semuanya dalam satu dashboard.
          </p>

          <div class="hero-cta-row">
            <button
              type="button"
              class="btn-primary-pill btn-hero"
              @click="goRegister"
            >
              <span>Mulai Gratis</span>
              <AppIcon name="arrow-right" :size="16" />
            </button>
            <button
              type="button"
              class="btn-outline-pill btn-hero-secondary"
              @click="scrollToSection('fitur')"
            >
              Lihat Pratinjau
            </button>
          </div>

          <p class="hero-footnote">
            <strong>Gratis untuk pengguna individu &amp; tim</strong> • Langsung
            aktif di browser Anda
          </p>
        </div>

        <!-- Kolom Visual Kanan: Mockup Perangkat dengan UI Asli Taskora -->
        <div class="hero-showcase" aria-hidden="true">
          <!-- Bingkai Aplikasi Web Taskora -->
          <div class="device-web">
            <div class="device-web-topbar">
              <span class="mini-brand">Taskora</span>
              <div class="mini-topbar-pill">
                <span class="mini-search-bar">
                  <AppIcon name="search" :size="10" />
                  <span>Search Your Task</span>
                </span>
                <span class="mini-bell-circle">
                  <AppIcon name="bell" :size="10" />
                </span>
                <span class="mini-user-chip">
                  <span>Budi Utama</span>
                  <span class="mini-avatar">BU</span>
                </span>
              </div>
            </div>

            <div class="device-web-body">
              <!-- Sidebar Hijau #1E8692 Asli Taskora -->
              <aside class="mini-sidebar">
                <div class="mini-nav-item is-active">
                  <AppIcon name="dashboard" :size="11" />
                  <span>Dashboard</span>
                </div>
                <div class="mini-nav-item">
                  <AppIcon name="calendar" :size="11" />
                  <span>Calendar</span>
                </div>
                <div class="mini-nav-item">
                  <AppIcon name="tasks" :size="11" />
                  <span>My Task</span>
                </div>
                <div class="mini-nav-item">
                  <AppIcon name="teams" :size="11" />
                  <span>My Team</span>
                </div>

                <div class="mini-team-caption">Your team</div>
                <div class="mini-team-pill">
                  <span class="dot" style="background: #8f3d38"></span>
                  <span>Team Designer</span>
                </div>
                <div class="mini-team-pill">
                  <span class="dot" style="background: #148f82"></span>
                  <span>Kelompok Web</span>
                </div>
              </aside>

              <!-- Kanvas Konten Utama Asli Taskora -->
              <div class="mini-canvas">
                <div class="mini-canvas-head">
                  <span>Welcome back, Budi!</span>
                  <span class="mini-new-btn">+ New Task</span>
                </div>

                <!-- Mini Bento 6 Kartu Statistik -->
                <div class="mini-bento">
                  <div class="m-tile m-tile--total">
                    <span>Total Task</span>
                    <strong>20</strong>
                  </div>
                  <div class="m-tile m-tile--soft">
                    <span>In Progress</span>
                    <strong>5</strong>
                  </div>
                  <div class="m-tile m-tile--green">
                    <span>Completed</span>
                    <strong>12</strong>
                  </div>
                  <div class="m-tile m-tile--pct">
                    <span>Pct</span>
                    <strong>60%</strong>
                  </div>
                  <div class="m-tile m-tile--soft">
                    <span>To do</span>
                    <strong>2</strong>
                  </div>
                  <div class="m-tile m-tile--red">
                    <span>Overdue</span>
                    <strong>1</strong>
                  </div>
                </div>

                <!-- Mini Kartu Tugas & Progres Tim -->
                <div class="mini-cards-stack">
                  <div class="mini-task-row">
                    <div>
                      <div class="mini-task-title">
                        Finalize Research Proposal
                      </div>
                      <div class="mini-task-sub">Team Designer · 18 Des</div>
                    </div>
                    <span class="mini-prio mini-prio--high">High</span>
                  </div>
                  <div class="mini-task-row">
                    <div>
                      <div class="mini-task-title">Integrasi Skema Database</div>
                      <div class="mini-task-sub">My Task · 20 Des</div>
                    </div>
                    <span class="mini-prio mini-prio--low">Low</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Bingkai HP Responsif Mengambang di Kanan Bawah -->
          <div class="device-phone">
            <div class="phone-notch"></div>
            <div class="phone-topbar">
              <span class="mini-brand">Taskora</span>
              <span class="mini-bell-circle">
                <AppIcon name="calendar" :size="10" />
              </span>
            </div>

            <div class="phone-card">
              <div class="phone-card-head">
                <strong>December 2026</strong>
                <div class="phone-arrows">
                  <span>‹</span>
                  <span>›</span>
                </div>
              </div>

              <div class="phone-chip phone-chip--red">
                <AppIcon name="teams" :size="10" />
                <span>Sprint UI Design</span>
              </div>
              <div class="phone-chip phone-chip--amber">
                <span>Presentasi Basis Data</span>
              </div>
              <div class="phone-chip phone-chip--green">
                <AppIcon name="teams" :size="10" />
                <span>Review Kode RBAC</span>
              </div>
            </div>

            <div class="phone-mini-upcoming">
              <span class="phone-section-label">Upcoming</span>
              <div class="phone-upcoming-row">
                <span class="phone-upcoming-dot"></span>
                <div class="phone-upcoming-copy">
                  <strong>Finalize Proposal</strong>
                  <span>18 Des · High</span>
                </div>
              </div>
            </div>

            <div class="phone-progress-box">
              <div class="phone-prog-row">
                <span>Team Progress</span>
                <strong>75%</strong>
              </div>
              <div class="phone-prog-track">
                <div class="phone-prog-fill"></div>
              </div>
            </div>

            <div class="phone-home-bar"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. SEKSI PRATINJAU INTERAKTIF: DUA RUANG KERJA DALAM SATU EKOSISTEM -->
    <section id="fitur" class="workspace-section">
      <div class="container">
        <div class="section-head">
          <h2 class="section-title">Dua Ruang Kerja dalam Satu Ekosistem</h2>
          <p class="section-subtitle">
            Pisahkan fokus pekerjaan individu dan koordinasi tim tanpa berpindah
            aplikasi. Klik tab di bawah untuk mencoba langsung kedua ruang kerja
            Taskora.
          </p>
        </div>

        <!-- Tab Switcher Utama (Horizontal 1 Baris Sesuai Desain) -->
        <div class="workspace-switcher-wrap">
          <div class="workspace-switcher" role="tablist">
            <button
              type="button"
              role="tab"
              :aria-selected="activeWorkspace === 'personal'"
              class="ws-switch-btn"
              :class="{ 'is-active': activeWorkspace === 'personal' }"
              @click="activeWorkspace = 'personal'"
            >
              <AppIcon name="tasks" :size="15" />
              <span>Personal Workspace (My Task &amp; Calendar)</span>
            </button>

            <button
              type="button"
              role="tab"
              :aria-selected="activeWorkspace === 'team'"
              class="ws-switch-btn"
              :class="{ 'is-active': activeWorkspace === 'team' }"
              @click="activeWorkspace = 'team'"
            >
              <AppIcon name="teams" :size="15" />
              <span>Team Workspace (Overview, Task &amp; Members)</span>
            </button>
          </div>
        </div>

        <!-- Jendela Pratinjau UI Taskora Interaktif -->
        <div class="preview-shell">
          <!-- Sidebar Kiri #1E8692 Asli Taskora -->
          <aside class="preview-sidebar">
            <div class="preview-sidebar-brand">Taskora</div>

            <button
              type="button"
              class="preview-nav-link"
              :class="{
                'is-active':
                  activeWorkspace === 'personal' &&
                  personalSubTab === 'calendar',
              }"
              @click="
                activeWorkspace = 'personal';
                personalSubTab = 'calendar';
              "
            >
              <AppIcon name="calendar" :size="15" />
              <span>Calendar</span>
            </button>

            <button
              type="button"
              class="preview-nav-link"
              :class="{
                'is-active':
                  activeWorkspace === 'personal' && personalSubTab === 'tasks',
              }"
              @click="
                activeWorkspace = 'personal';
                personalSubTab = 'tasks';
              "
            >
              <AppIcon name="tasks" :size="15" />
              <span>My Task</span>
            </button>

            <button
              type="button"
              class="preview-nav-link"
              :class="{ 'is-active': activeWorkspace === 'team' }"
              @click="activeWorkspace = 'team'"
            >
              <AppIcon name="teams" :size="15" />
              <span>My Team</span>
            </button>

            <div class="preview-team-group">
              <span class="preview-team-label">Your team</span>
              <button
                type="button"
                class="preview-team-pill"
                @click="activeWorkspace = 'team'"
              >
                <span class="dot" style="background: #8f3d38"></span>
                <span>Team Designer</span>
              </button>
              <button
                type="button"
                class="preview-team-pill"
                @click="activeWorkspace = 'team'"
              >
                <span class="dot" style="background: #148f82"></span>
                <span>Proyek Web</span>
              </button>
            </div>
          </aside>

          <!-- Area Utama Pratinjau -->
          <div class="preview-main">
            <!-- MODE A: PERSONAL WORKSPACE -->
            <template v-if="activeWorkspace === 'personal'">
              <div class="preview-header">
                <div>
                  <h3 class="preview-title">
                    {{
                      personalSubTab === 'tasks'
                        ? 'Here is your Task'
                        : 'Calendar — December 2026'
                    }}
                  </h3>
                  <p class="preview-sub">
                    {{
                      personalSubTab === 'tasks'
                        ? 'Klik badge status pada kartu tugas di bawah untuk mencoba mengubah progres secara langsung.'
                        : 'Penanda tugas berwarna sesuai Priority, lengkap dengan ikon grup untuk tugas Team.'
                    }}
                  </p>
                </div>

                <div class="subtab-toggle">
                  <button
                    type="button"
                    class="subtab-btn"
                    :class="{ 'is-active': personalSubTab === 'tasks' }"
                    @click="personalSubTab = 'tasks'"
                  >
                    My Task
                  </button>
                  <button
                    type="button"
                    class="subtab-btn"
                    :class="{ 'is-active': personalSubTab === 'calendar' }"
                    @click="personalSubTab = 'calendar'"
                  >
                    Calendar
                  </button>
                </div>
              </div>

              <!-- Sub-view 1: My Task + Your Progress -->
              <div v-if="personalSubTab === 'tasks'" class="personal-demo-grid">
                <div class="demo-soft-box">
                  <div class="demo-box-head">
                    <strong>Daftar Tugas Pribadi</strong>
                    <span class="demo-hint-tag">Klik status untuk ubah</span>
                  </div>

                  <div class="demo-task-list">
                    <div
                      v-for="task in demoPersonalTasks"
                      :key="task.id"
                      class="demo-task-card"
                    >
                      <div class="demo-task-info">
                        <span
                          class="demo-task-name"
                          :class="{
                            'is-done': task.status === 'completed',
                          }"
                        >
                          {{ task.title }}
                        </span>
                        <span class="demo-task-date"
                          >Deadline: {{ task.deadline }}</span
                        >
                      </div>

                      <div class="demo-task-meta">
                        <span
                          class="demo-priority"
                          :class="`prio-${task.priority}`"
                        >
                          {{ priorityLabelMap[task.priority] }}
                        </span>

                        <button
                          type="button"
                          class="demo-status-btn"
                          :class="`st-${task.status}`"
                          @click="cycleDemoTaskStatus(task)"
                        >
                          {{ statusLabelMap[task.status] }} ↻
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Kartu Your Progress serasi dengan PersonalProgressCard -->
                <div class="demo-progress-card">
                  <div class="demo-prog-top">
                    <div>
                      <h4 class="demo-prog-title">Your Progress</h4>
                      <p class="demo-prog-sub">Ringkasan penyelesaian tugasmu</p>
                    </div>
                    <span class="demo-pct-badge"
                      >{{ demoPersonalStats.pct }}%</span
                    >
                  </div>

                  <div class="demo-big-count">
                    <strong>{{ demoPersonalStats.completed }}</strong>
                    <span>/ {{ demoPersonalStats.total }} tugas selesai</span>
                  </div>

                  <div class="demo-bar-track">
                    <div
                      class="demo-bar-fill"
                      :style="{ width: `${demoPersonalStats.pct}%` }"
                    ></div>
                  </div>

                  <ul class="demo-stat-rows">
                    <li>
                      <span class="stat-dot dot-green"></span>
                      <span>Completed</span>
                      <strong>{{ demoPersonalStats.completed }} tugas</strong>
                    </li>
                    <li>
                      <span class="stat-dot dot-amber"></span>
                      <span>In Progress</span>
                      <strong>{{ demoPersonalStats.inProgress }} tugas</strong>
                    </li>
                    <li>
                      <span class="stat-dot dot-gray"></span>
                      <span>To do</span>
                      <strong>{{ demoPersonalStats.todo }} tugas</strong>
                    </li>
                  </ul>
                </div>
              </div>

              <!-- Sub-view 2: Calendar Gabungan -->
              <div v-else class="calendar-demo-surface">
                <div class="cal-demo-grid">
                  <div
                    v-for="col in demoCalendarDays"
                    :key="col.dayName"
                    class="cal-demo-col"
                    :class="{ 'is-today': col.isToday }"
                  >
                    <div class="cal-demo-head">
                      <span class="cal-day-name">{{ col.dayName }}</span>
                      <span
                        class="cal-day-num"
                        :class="{ 'is-today': col.isToday }"
                        >{{ col.num }}</span
                      >
                    </div>

                    <div class="cal-demo-chips">
                      <div
                        v-for="(chip, idx) in col.chips"
                        :key="idx"
                        class="cal-chip"
                        :class="`cal-chip--${chip.priority}`"
                      >
                        <AppIcon v-if="chip.isTeam" name="teams" :size="11" />
                        <span>{{ chip.title }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </template>

            <!-- MODE B: TEAM WORKSPACE -->
            <template v-else>
              <div class="preview-header">
                <div>
                  <h3 class="preview-title">Team Designer</h3>
                  <p class="preview-sub">
                    Ruang kerja kolaboratif lengkap dengan Bento Statistik,
                    Invitation Code, dan kontrol peran RBAC.
                  </p>
                </div>

                <div class="subtab-toggle">
                  <button
                    type="button"
                    class="subtab-btn"
                    :class="{ 'is-active': teamSubTab === 'overview' }"
                    @click="teamSubTab = 'overview'"
                  >
                    Overview
                  </button>
                  <button
                    type="button"
                    class="subtab-btn"
                    :class="{ 'is-active': teamSubTab === 'tasks' }"
                    @click="teamSubTab = 'tasks'"
                  >
                    Task
                  </button>
                  <button
                    type="button"
                    class="subtab-btn"
                    :class="{ 'is-active': teamSubTab === 'members' }"
                    @click="teamSubTab = 'members'"
                  >
                    Members
                  </button>
                </div>
              </div>

              <!-- Team Sub-view 1: Overview Bento + Invitation Code -->
              <div v-if="teamSubTab === 'overview'" class="team-overview-demo">
                <div class="demo-bento-grid">
                  <div class="db-tile db-tile--total">
                    <span>Total Task</span>
                    <strong>20</strong>
                  </div>
                  <div class="db-tile db-tile--neutral">
                    <span>In Progress</span>
                    <strong>5</strong>
                  </div>
                  <div class="db-tile db-tile--neutral">
                    <span>To do</span>
                    <strong>5</strong>
                  </div>
                  <div class="db-tile db-tile--completed">
                    <span>Completed</span>
                    <strong>8</strong>
                  </div>
                  <div class="db-tile db-tile--overdue">
                    <span>Overdue</span>
                    <strong>2</strong>
                  </div>
                  <div class="db-tile db-tile--pct">
                    <span>Percentage</span>
                    <strong>40%</strong>
                  </div>
                </div>

                <div class="demo-invite-box">
                  <div>
                    <span class="demo-invite-label">Invitation Code</span>
                    <div class="demo-invite-code">5FF8CF75</div>
                  </div>
                  <button
                    type="button"
                    class="btn-primary-pill btn-copy-demo"
                    @click="handleCopyDemoCode"
                  >
                    <AppIcon name="copy" :size="14" />
                    <span>{{
                      demoCodeCopied ? 'Kode Tersalin!' : 'Salin Kode'
                    }}</span>
                  </button>
                </div>
              </div>

              <!-- Team Sub-view 2: Team Tasks -->
              <div
                v-else-if="teamSubTab === 'tasks'"
                class="demo-soft-box"
              >
                <div class="demo-box-head">
                  <strong>Team Tasks — Team Designer</strong>
                  <span class="demo-hint-tag">Owner &amp; Manager Assign</span>
                </div>

                <div class="demo-task-list">
                  <div
                    v-for="task in demoTeamTasks"
                    :key="task.id"
                    class="demo-task-card"
                  >
                    <div class="demo-task-info">
                      <span class="demo-task-name">{{ task.title }}</span>
                      <span class="demo-task-date">
                        Ditugaskan ke <strong>{{ task.assignee }}</strong> ·
                        Deadline {{ task.deadline }}
                      </span>
                    </div>

                    <div class="demo-task-meta">
                      <span
                        class="demo-priority"
                        :class="`prio-${task.priority}`"
                      >
                        {{ priorityLabelMap[task.priority] }}
                      </span>
                      <span class="demo-status-static" :class="`st-${task.status}`">
                        {{ statusLabelMap[task.status] }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Team Sub-view 3: Team Members -->
              <div v-else class="demo-members-grid">
                <div
                  v-for="member in demoTeamMembers"
                  :key="member.name"
                  class="demo-member-card"
                >
                  <div class="demo-member-top">
                    <span
                      class="demo-member-avatar"
                      :style="{ backgroundColor: member.color }"
                    >
                      {{ member.initials }}
                    </span>
                    <div>
                      <strong class="demo-member-name">{{
                        member.name
                      }}</strong>
                      <span class="demo-member-role">{{ member.role }}</span>
                    </div>
                  </div>

                  <div class="demo-member-prog">
                    <span class="demo-member-pct">{{ member.pct }}%</span>
                    <div class="demo-bar-track">
                      <div
                        class="demo-bar-fill"
                        :style="{ width: `${member.pct}%` }"
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. SEKSI TATA KELOLA TIM & RBAC (#cara-kerja & #peran) -->
    <section id="cara-kerja" class="governance-section">
      <div class="container">
        <div class="section-head">
          <h2 class="section-title">
            Tata Kelola Tim Terstruktur dengan Kontrol Hak Akses
          </h2>
          <p class="section-subtitle">
            Setiap anggota memiliki batas otoritas yang jelas di dalam ruang
            kerja, mulai dari proses undangan masuk hingga pengelolaan tugas
            harian yang tervalidasi di sisi server.
          </p>
        </div>

        <!-- Panel Sistem Invitation Code + Approval -->
        <div class="approval-showcase-card">
          <div class="approval-head">
            <div>
              <h3 class="approval-title">Sistem Invitation Code + Approval</h3>
              <p class="approval-sub">
                Mencegah anggota tak dikenal masuk ke dalam ruang kerja tim
                tanpa persetujuan pengelola.
              </p>
            </div>

            <div class="approval-badges">
              <span class="code-chip">Kode Unik: <strong>5FF8CF75</strong></span>
              <span class="verify-chip">Verifikasi Owner / Manager</span>
            </div>
          </div>

          <div class="steps-grid">
            <div class="step-card">
              <span class="step-num">1</span>
              <h4 class="step-title">Buat Team &amp; Bagikan Kode</h4>
              <p class="step-desc">
                Owner atau Manager membagikan kode unik 8 karakter dari tab
                <em>Overview</em> kepada calon anggota tim.
              </p>
            </div>

            <div class="step-card">
              <span class="step-num">2</span>
              <h4 class="step-title">Anggota Ajukan Permintaan</h4>
              <p class="step-desc">
                Calon anggota memasukkan kode melalui modal
                <em>Join Team</em>, memeriksa informasi tim, lalu mengirim
                permintaan bergabung.
              </p>
            </div>

            <div class="step-card step-card--highlight">
              <span class="step-num">3</span>
              <h4 class="step-title">Persetujuan Owner / Manager</h4>
              <div class="mini-request-ui">
                <div class="mini-req-user">
                  <span class="mini-req-avatar">AW</span>
                  <div>
                    <strong>Ani Wijaya</strong>
                    <span>Menunggu persetujuan</span>
                  </div>
                </div>
                <div class="mini-req-btns">
                  <span class="req-approve">Approve</span>
                  <span class="req-reject">Reject</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 3 Kartu Peran RBAC (#peran) -->
        <div id="peran" class="roles-grid">
          <article class="role-card">
            <div class="role-icon role-icon--owner">
              <AppIcon name="settings" :size="18" />
            </div>
            <h3 class="role-title">Owner</h3>
            <p class="role-desc">
              Pemegang kendali penuh atas ruang kerja tim yang dibuat beserta
              struktur anggotanya.
            </p>
            <ul class="role-perks">
              <li>
                <AppIcon name="check" :size="14" />
                <span>Edit informasi Team &amp; hapus ruang kerja</span>
              </li>
              <li>
                <AppIcon name="check" :size="14" />
                <span>Angkat atau turunkan peran Manager</span>
              </li>
              <li>
                <AppIcon name="check" :size="14" />
                <span>Kelola kode undangan, Join Request, &amp; seluruh tugas</span>
              </li>
            </ul>
          </article>

          <article class="role-card">
            <div class="role-icon role-icon--manager">
              <AppIcon name="teams" :size="18" />
            </div>
            <h3 class="role-title">Manager</h3>
            <p class="role-desc">
              Koordinator operasional yang membantu Owner mendistribusikan
              pekerjaan dan meninjau anggota baru.
            </p>
            <ul class="role-perks">
              <li>
                <AppIcon name="check" :size="14" />
                <span>Buat, edit, hapus, &amp; tugaskan (assign) tugas tim</span>
              </li>
              <li>
                <AppIcon name="check" :size="14" />
                <span>Setujui atau tolak permintaan Join Request</span>
              </li>
              <li>
                <AppIcon name="check" :size="14" />
                <span>Pantau statistik kinerja tiap anggota tim</span>
              </li>
            </ul>
          </article>

          <article class="role-card">
            <div class="role-icon role-icon--member">
              <AppIcon name="tasks" :size="18" />
            </div>
            <h3 class="role-title">Member</h3>
            <p class="role-desc">
              Pelaksana kolaborasi yang fokus menuntaskan tugas yang dipercayakan
              kepadanya dengan transparan.
            </p>
            <ul class="role-perks">
              <li>
                <AppIcon name="check" :size="14" />
                <span>Perbarui status tugas tim yang ditugaskan kepadanya</span>
              </li>
              <li>
                <AppIcon name="check" :size="14" />
                <span>Akses penuh papan Overview, Calendar, &amp; detail tugas</span>
              </li>
              <li>
                <AppIcon name="check" :size="14" />
                <span>Kelola ruang kerja My Task pribadi secara mandiri</span>
              </li>
            </ul>
          </article>
        </div>
      </div>
    </section>

    <!-- 5. SEKSI SKALA KOLABORASI (#solusi) -->
    <section id="solusi" class="scale-section">
      <div class="container">
        <div class="section-head">
          <h2 class="section-title">Dirancang untuk Berbagai Skala Kolaborasi</h2>
          <p class="section-subtitle">
            Mulai dari manajemen tugas kuliah pribadi hingga koordinasi lintas
            divisi, Taskora menyesuaikan alur kerja dengan kebutuhan tim Anda.
          </p>
        </div>

        <div class="scale-grid">
          <!-- Kartu 1 -->
          <article class="scale-card">
            <div class="scale-visual">
              <div class="sv-mini-card">
                <div class="sv-top">
                  <strong>Laporan Akhir Pemrograman Web</strong>
                  <span class="sv-prio-high">High</span>
                </div>
                <div class="sv-bottom">
                  <span>Deadline: 20 Des 2026</span>
                  <span class="sv-status">In Progress</span>
                </div>
              </div>
            </div>

            <div class="scale-body">
              <h3 class="scale-title">Mahasiswa &amp; Kelompok Akademik</h3>
              <p class="scale-desc">
                Satukan jadwal tugas individu dan pembagian tugas proyek
                kelompok kuliah tanpa tumpang tindih tenggat waktu.
              </p>
              <ul class="scale-list">
                <li>Pantau semua deadline kuliah di satu Calendar</li>
                <li>Pembagian tugas kelompok jelas beserta penanggung jawab</li>
              </ul>
            </div>
          </article>

          <!-- Kartu 2 -->
          <article class="scale-card">
            <div class="scale-visual">
              <div class="sv-mini-card">
                <div class="sv-top">
                  <strong>Kepanitiaan Acara Kampus</strong>
                  <span class="sv-role-pill">Manager</span>
                </div>
                <div class="sv-bottom">
                  <span>15 Anggota Terverifikasi</span>
                  <span class="sv-teal-tag">Approval Aktif</span>
                </div>
              </div>
            </div>

            <div class="scale-body">
              <h3 class="scale-title">Organisasi &amp; Komunitas</h3>
              <p class="scale-desc">
                Koordinasikan program kerja kepanitiaan dengan sistem undangan
                tertutup dan pembagian hak akses pengurus.
              </p>
              <ul class="scale-list">
                <li>Kontrol anggota masuk lewat persetujuan Join Request</li>
                <li>Statistik penyelesaian tugas tiap anggota terukur</li>
              </ul>
            </div>
          </article>

          <!-- Kartu 3 -->
          <article class="scale-card">
            <div class="scale-visual">
              <div class="sv-mini-card">
                <div class="sv-top">
                  <strong>Sprint Peluncuran Produk MVP</strong>
                  <strong class="sv-pct">85%</strong>
                </div>
                <div class="sv-bar-track">
                  <div class="sv-bar-fill"></div>
                </div>
              </div>
            </div>

            <div class="scale-body">
              <h3 class="scale-title">Tim Kecil &amp; Startup Awal</h3>
              <p class="scale-desc">
                Eksekusi target mingguan lebih cepat dengan dashboard ringkas
                tanpa kerumitan konfigurasi yang berlebihan.
              </p>
              <ul class="scale-list">
                <li>Bento statistik real-time termasuk deteksi tugas Overdue</li>
                <li>Transisi mulus antara fokus individu &amp; sinkronisasi tim</li>
              </ul>
            </div>
          </article>
        </div>

        <!-- 6. BOTTOM CTA BANNER -->
        <div class="cta-banner">
          <h2 class="cta-title">
            Siap Menyatukan Tugas Pribadi dan Kolaborasi Tim Anda?
          </h2>
          <p class="cta-desc">
            Mulai atur daftar pekerjaan harian, jadwal tenggat waktu, dan
            pembagian tugas tim dalam satu platform yang rapi.
          </p>
          <button type="button" class="cta-white-btn" @click="goRegister">
            Daftar Gratis
          </button>
        </div>
      </div>
    </section>

    <!-- 7. FOOTER -->
    <footer class="landing-footer">
      <div class="container footer-grid">
        <div class="footer-brand-col">
          <span class="footer-logo">Taskora</span>
          <p class="footer-tagline">
            <strong>Plan Together. Achieve Together.</strong> Platform manajemen
            tugas pribadi dan ruang kolaborasi tim berbasis kontrol hak akses.
          </p>
        </div>

        <div class="footer-links-col">
          <h4 class="footer-heading">Ruang Kerja</h4>
          <a href="#fitur" @click.prevent="scrollToSection('fitur')"
            >Personal Workspace</a
          >
          <a href="#fitur" @click.prevent="scrollToSection('fitur')"
            >Team Workspace</a
          >
          <a href="#cara-kerja" @click.prevent="scrollToSection('cara-kerja')"
            >Invitation &amp; Approval</a
          >
          <a href="#peran" @click.prevent="scrollToSection('peran')"
            >Kontrol Peran RBAC</a
          >
        </div>

        <div class="footer-links-col">
          <h4 class="footer-heading">Akses Akun</h4>
          <a href="/login" @click.prevent="goLogin">Masuk ke Akun</a>
          <a href="/register" @click.prevent="goRegister">Daftar Akun Baru</a>
          <a href="#solusi" @click.prevent="scrollToSection('solusi')"
            >Skala Kolaborasi</a
          >
        </div>
      </div>

      <div class="container footer-bottom">
        <span>© {{ new Date().getFullYear() }} Taskora. All rights reserved.</span>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.landing-root {
  min-height: 100vh;
  background-color: var(--color-white);
  color: var(--color-text);
}

.container {
  width: 100%;
  max-width: 1140px;
  margin: 0 auto;
  padding: 0 24px;
}

/* 1. NAVBAR */
.landing-navbar {
  position: sticky;
  top: 0;
  z-index: 60;
  background-color: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(214, 228, 232, 0.7);
}

.nav-inner {
  height: 70px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.brand-logo {
  font-size: 24px;
  font-weight: 800;
  color: var(--color-primary);
  text-decoration: none;
  letter-spacing: -0.02em;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 28px;
}

.nav-link {
  font-size: 13.5px;
  font-weight: 500;
  color: #4b5a61;
  text-decoration: none;
  transition: color 0.15s ease;
}

.nav-link:hover {
  color: var(--color-primary);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.btn-ghost {
  border: none;
  background: transparent;
  color: var(--color-text);
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 600;
  padding: 8px 14px;
  border-radius: 999px;
  cursor: pointer;
  transition: color 0.15s ease, background-color 0.15s ease;
}

.btn-ghost:hover {
  color: var(--color-primary);
  background-color: #eef6f7;
}

.btn-primary-pill {
  border: none;
  background-color: var(--color-primary);
  color: var(--color-white);
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 600;
  padding: 9px 20px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  cursor: pointer;
  transition:
    background-color 0.16s ease,
    transform 0.12s ease,
    box-shadow 0.16s ease;
}

.btn-primary-pill:hover {
  background-color: var(--color-primary-hover);
  box-shadow: 0 6px 16px rgba(30, 134, 146, 0.22);
}

.btn-primary-pill:active {
  transform: scale(0.98);
}

.btn-outline-pill {
  border: 1px solid #cce0e3;
  background-color: var(--color-white);
  color: var(--color-primary);
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 600;
  padding: 9px 20px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.btn-outline-pill:hover {
  border-color: var(--color-primary);
  background-color: #f2f9fa;
}

.mobile-menu-btn {
  display: none;
  border: 1px solid #dce7ea;
  background-color: var(--color-white);
  color: var(--color-text);
  width: 38px;
  height: 38px;
  border-radius: 10px;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.mobile-nav-drawer {
  display: none;
}

/* 2. HERO SECTION */
.hero-section {
  padding: 64px 0 80px;
  background:
    radial-gradient(
      circle at 12% 16%,
      rgba(30, 134, 146, 0.14) 0%,
      rgba(30, 134, 146, 0) 44%
    ),
    radial-gradient(
      circle at 86% 24%,
      rgba(30, 134, 146, 0.17) 0%,
      rgba(30, 134, 146, 0) 48%
    ),
    linear-gradient(180deg, #eff8f9 0%, #ffffff 100%);
  overflow: hidden;
}

.hero-grid {
  display: grid;
  grid-template-columns: 1.02fr 1.08fr;
  gap: 44px;
  align-items: center;
}

.hero-title {
  margin: 0 0 18px;
  font-size: 40px;
  font-weight: 800;
  line-height: 1.18;
  letter-spacing: -0.025em;
  color: var(--color-text);
}

.hero-title-accent {
  display: block;
  color: var(--color-primary);
}

.hero-description {
  margin: 0 0 26px;
  font-size: 15px;
  line-height: 1.68;
  color: #526168;
  max-width: 500px;
}

.hero-cta-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.btn-hero {
  padding: 16px 34px;
  font-size: 16px;
  font-weight: 700;
  gap: 9px;
}

.btn-hero-secondary {
  padding: 16px 28px;
  font-size: 16px;
}

.hero-footnote {
  margin: 0;
  font-size: 12px;
  color: #67777e;
}

/* Mockup Perangkat dengan UI Asli Taskora */
.hero-showcase {
  position: relative;
  padding-bottom: 56px;
  padding-right: 48px;
}

.device-web {
  background: linear-gradient(145deg, #ffffff 0%, #eaf3f5 100%);
  border: 1px solid rgba(30, 134, 146, 0.2);
  border-radius: 20px;
  padding: 14px;
  box-shadow:
    0 24px 50px rgba(17, 54, 60, 0.13),
    0 4px 14px rgba(30, 134, 146, 0.08);
}

.device-web-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}

.mini-brand {
  font-size: 14px;
  font-weight: 800;
  color: var(--color-primary);
}

.mini-topbar-pill {
  display: flex;
  align-items: center;
  gap: 6px;
  background-color: var(--color-white);
  border-radius: 999px;
  padding: 4px 8px;
  box-shadow: 0 2px 8px rgba(17, 24, 39, 0.05);
}

.mini-search-bar {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background-color: #f1f5f7;
  color: #88969d;
  font-size: 9.5px;
  padding: 3px 10px;
  border-radius: 999px;
}

.mini-bell-circle {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: var(--color-primary);
  color: var(--color-white);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.mini-user-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 9.5px;
  font-weight: 600;
  color: var(--color-text);
}

.mini-avatar {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: #166a74;
  color: var(--color-white);
  font-size: 8.5px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.device-web-body {
  display: grid;
  grid-template-columns: 118px 1fr;
  gap: 10px;
}

.mini-sidebar {
  background-color: var(--color-primary);
  border-radius: 14px;
  padding: 12px 9px;
  color: var(--color-white);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.mini-nav-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 10px;
  font-weight: 500;
  padding: 5px 8px;
  border-radius: 999px;
  opacity: 0.9;
}

.mini-nav-item.is-active {
  background-color: var(--color-white);
  color: var(--color-primary);
  font-weight: 700;
  opacity: 1;
}

.mini-team-caption {
  font-size: 8.5px;
  opacity: 0.78;
  margin: 6px 0 2px 6px;
}

.mini-team-pill {
  background-color: var(--color-white);
  color: var(--color-text);
  border-radius: 999px;
  padding: 4px 7px;
  font-size: 9px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
  overflow: hidden;
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.mini-canvas {
  background-color: var(--color-white);
  border-radius: 14px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.mini-canvas-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  font-weight: 700;
}

.mini-new-btn {
  background-color: var(--color-primary);
  color: var(--color-white);
  font-size: 9px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 999px;
}

.mini-bento {
  display: grid;
  grid-template-columns: 1.05fr 1fr 1fr 0.75fr;
  grid-template-rows: 38px 38px;
  gap: 6px;
}

.m-tile {
  border-radius: 9px;
  padding: 5px 7px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 8.5px;
  font-weight: 500;
}

.m-tile strong {
  font-size: 13px;
  font-weight: 700;
}

.m-tile--total {
  grid-column: 1;
  grid-row: 1 / 3;
  background-color: var(--color-primary);
  color: var(--color-white);
  flex-direction: column;
  align-items: flex-start;
}

.m-tile--total strong {
  font-size: 20px;
  align-self: flex-end;
}

.m-tile--pct {
  grid-column: 4;
  grid-row: 1 / 3;
  background-color: #eaf1f3;
  flex-direction: column;
  align-items: flex-start;
}

.m-tile--pct strong {
  font-size: 13px;
  align-self: flex-end;
}

.m-tile--soft {
  background-color: #eaf1f3;
  color: var(--color-text);
}

.m-tile--green {
  background-color: #159e30;
  color: var(--color-white);
}

.m-tile--red {
  background-color: #c93333;
  color: var(--color-white);
}

.mini-cards-stack {
  display: flex;
  flex-direction: column;
  gap: 6px;
  background-color: #eaf1f3;
  padding: 8px;
  border-radius: 10px;
}

.mini-task-row {
  background-color: var(--color-white);
  border-radius: 8px;
  padding: 6px 9px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.mini-task-title {
  font-size: 10px;
  font-weight: 600;
}

.mini-task-sub {
  font-size: 8.5px;
  color: var(--color-text-muted);
}

.mini-prio {
  font-size: 9px;
  font-weight: 700;
}

.mini-prio--high {
  color: #e02424;
}

.mini-prio--low {
  color: #159e30;
}

/* Bingkai HP Responsif (proporsi smartphone memanjang) */
.device-phone {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 162px;
  min-height: 318px;
  display: flex;
  flex-direction: column;
  background-color: var(--color-white);
  border: 4px solid #162b30;
  border-radius: 28px;
  padding: 9px 10px 8px;
  box-shadow:
    0 24px 48px rgba(15, 36, 41, 0.24),
    0 4px 12px rgba(30, 134, 146, 0.12);
}

.phone-notch {
  width: 46px;
  height: 11px;
  border-radius: 999px;
  background-color: #162b30;
  margin: 0 auto 10px;
}

.phone-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.phone-card {
  background-color: #f4f8f9;
  border-radius: 12px;
  padding: 9px 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 9px;
}

.phone-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 9px;
  margin-bottom: 2px;
}

.phone-arrows {
  display: flex;
  gap: 3px;
}

.phone-arrows span {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background-color: var(--color-primary);
  color: var(--color-white);
  font-size: 9.5px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.phone-chip {
  border-radius: 6px;
  padding: 5px 6px;
  color: var(--color-white);
  font-size: 8px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
  overflow: hidden;
}

.phone-chip--red {
  background-color: #f42829;
}

.phone-chip--amber {
  background-color: #e09600;
}

.phone-chip--green {
  background-color: #198f28;
}

.phone-mini-upcoming {
  background-color: #f4f8f9;
  border-radius: 11px;
  padding: 8px;
  margin-bottom: 9px;
}

.phone-section-label {
  display: block;
  font-size: 7.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--color-text-muted);
  margin-bottom: 5px;
}

.phone-upcoming-row {
  display: flex;
  align-items: center;
  gap: 6px;
  background-color: var(--color-white);
  border-radius: 8px;
  padding: 6px 7px;
}

.phone-upcoming-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  border: 1.6px solid var(--color-primary);
  flex-shrink: 0;
}

.phone-upcoming-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.phone-upcoming-copy strong {
  font-size: 8.2px;
  font-weight: 600;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.phone-upcoming-copy span {
  font-size: 7.3px;
  color: #dc2626;
  font-weight: 500;
}

.phone-progress-box {
  background-color: #eaf1f3;
  border-radius: 10px;
  padding: 8px 9px;
  margin-top: auto;
}

.phone-prog-row {
  display: flex;
  justify-content: space-between;
  font-size: 8.5px;
  margin-bottom: 5px;
}

.phone-prog-row strong {
  color: var(--color-primary);
}

.phone-prog-track {
  height: 5px;
  border-radius: 999px;
  background-color: #d3e1e4;
  overflow: hidden;
}

.phone-prog-fill {
  width: 75%;
  height: 100%;
  background-color: var(--color-primary);
  border-radius: 999px;
}

.phone-home-bar {
  width: 52px;
  height: 4px;
  border-radius: 999px;
  background-color: #cbd5d9;
  margin: 10px auto 2px;
}

/* 3. SEKSI PRATINJAU DUA RUANG KERJA */
.workspace-section {
  padding: 76px 0 84px;
}

.section-head {
  text-align: center;
  max-width: 680px;
  margin: 0 auto 32px;
}

.section-title {
  margin: 0 0 10px;
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--color-text);
}

.section-subtitle {
  margin: 0;
  font-size: 14px;
  line-height: 1.65;
  color: var(--color-text-muted);
}

.workspace-switcher-wrap {
  display: flex;
  justify-content: center;
  margin: -8px auto 30px;
}

.workspace-switcher {
  display: inline-flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: 6px;
  background-color: #eaf1f3;
  padding: 5px;
  border-radius: 999px;
  max-width: 100%;
  overflow-x: auto;
}

.ws-switch-btn {
  border: none;
  background: transparent;
  color: #526269;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  padding: 9px 18px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  transition:
    background-color 0.16s ease,
    color 0.16s ease,
    box-shadow 0.16s ease;
}

.ws-switch-btn.is-active {
  background-color: var(--color-white);
  color: var(--color-primary);
  box-shadow: 0 2px 8px rgba(17, 24, 39, 0.08);
}

/* Interactive AppShell Preview Box */
.preview-shell {
  background: linear-gradient(155deg, #f4f9fa 0%, #e7f1f3 100%);
  border: 1px solid #d5e5e8;
  border-radius: 24px;
  padding: 18px;
  display: grid;
  grid-template-columns: 188px 1fr;
  gap: 16px;
  box-shadow: 0 18px 44px rgba(22, 65, 72, 0.08);
}

.preview-sidebar {
  background-color: var(--color-primary);
  border-radius: 18px;
  padding: 18px 14px;
  color: var(--color-white);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.preview-sidebar-brand {
  font-size: 18px;
  font-weight: 800;
  margin: 0 0 10px 8px;
}

.preview-nav-link {
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.9);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  padding: 9px 12px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  gap: 9px;
  cursor: pointer;
  text-align: left;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.preview-nav-link:hover {
  background-color: rgba(255, 255, 255, 0.13);
}

.preview-nav-link.is-active {
  background-color: var(--color-white);
  color: var(--color-primary);
  font-weight: 700;
}

.preview-team-group {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.preview-team-label {
  font-size: 11px;
  opacity: 0.8;
  padding-left: 10px;
}

.preview-team-pill {
  border: none;
  background-color: var(--color-white);
  color: var(--color-text);
  border-radius: 999px;
  padding: 7px 11px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
}

.preview-main {
  background-color: var(--color-white);
  border-radius: 18px;
  padding: 20px 22px;
  min-width: 0;
}

.preview-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}

.preview-title {
  margin: 0 0 4px;
  font-size: 18px;
  font-weight: 700;
}

.preview-sub {
  margin: 0;
  font-size: 12.5px;
  color: var(--color-text-muted);
}

.subtab-toggle {
  display: inline-flex;
  background-color: #eaf1f3;
  padding: 4px;
  border-radius: 999px;
  gap: 4px;
}

.subtab-btn {
  border: none;
  background: transparent;
  color: #536269;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  padding: 6px 14px;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.subtab-btn.is-active {
  background-color: var(--color-primary);
  color: var(--color-white);
}

.personal-demo-grid {
  display: grid;
  grid-template-columns: 1.35fr 0.85fr;
  gap: 14px;
  align-items: start;
}

.demo-soft-box {
  background-color: #eaf1f3;
  border-radius: 16px;
  padding: 15px;
}

.demo-box-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
  font-size: 13.5px;
}

.demo-hint-tag {
  font-size: 11px;
  font-weight: 600;
  color: var(--color-primary);
  background-color: var(--color-white);
  padding: 3px 10px;
  border-radius: 999px;
}

.demo-task-list {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.demo-task-card {
  background-color: var(--color-white);
  border-radius: 12px;
  padding: 11px 13px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.demo-task-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.demo-task-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text);
}

.demo-task-name.is-done {
  text-decoration: line-through;
  color: #829198;
}

.demo-task-date {
  font-size: 11px;
  color: var(--color-text-muted);
}

.demo-task-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.demo-priority {
  font-size: 11.5px;
  font-weight: 700;
}

.prio-high {
  color: #e02424;
}

.prio-medium {
  color: #d98a06;
}

.prio-low {
  color: #159e30;
}

.demo-status-btn,
.demo-status-static {
  border: none;
  border-radius: 999px;
  padding: 4px 11px;
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
}

.demo-status-btn {
  cursor: pointer;
  transition: transform 0.12s ease, filter 0.15s ease;
}

.demo-status-btn:hover {
  filter: brightness(0.95);
}

.st-completed {
  background-color: #e1f6e6;
  color: #138229;
}

.st-in_progress {
  background-color: #e2f2f4;
  color: var(--color-primary);
}

.st-todo {
  background-color: #eef2f4;
  color: #55636a;
}

.demo-progress-card {
  background-color: #f6fafa;
  border: 1px solid #dfecee;
  border-radius: 16px;
  padding: 16px;
}

.demo-prog-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 10px;
}

.demo-prog-title {
  margin: 0 0 2px;
  font-size: 15px;
  font-weight: 700;
}

.demo-prog-sub {
  margin: 0;
  font-size: 11.5px;
  color: var(--color-text-muted);
}

.demo-pct-badge {
  background-color: #e3f2f4;
  color: var(--color-primary);
  font-size: 12px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 999px;
}

.demo-big-count {
  margin-bottom: 8px;
}

.demo-big-count strong {
  font-size: 26px;
  color: var(--color-primary);
  margin-right: 4px;
}

.demo-big-count span {
  font-size: 12px;
  color: var(--color-text-muted);
}

.demo-bar-track {
  width: 100%;
  height: 7px;
  border-radius: 999px;
  background-color: #dfe9ec;
  overflow: hidden;
}

.demo-bar-fill {
  height: 100%;
  background-color: var(--color-primary);
  border-radius: 999px;
  transition: width 0.25s ease;
}

.demo-stat-rows {
  list-style: none;
  padding: 0;
  margin: 14px 0 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12px;
}

.demo-stat-rows li {
  display: flex;
  align-items: center;
  gap: 8px;
}

.demo-stat-rows li strong {
  margin-left: auto;
}

.stat-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.dot-green {
  background-color: #159e30;
}

.dot-amber {
  background-color: #d98a06;
}

.dot-gray {
  background-color: #94a3b8;
}

/* Calendar Sub-view Demo */
.calendar-demo-surface {
  border: 1px solid #d7e1e5;
  border-radius: 14px;
  overflow: hidden;
}

.cal-demo-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
}

.cal-demo-col {
  min-height: 148px;
  padding: 10px 8px;
  border-right: 1px solid #dce5e8;
  background-color: var(--color-white);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.cal-demo-col:last-child {
  border-right: none;
}

.cal-demo-col.is-today {
  background-color: rgba(30, 134, 146, 0.04);
}

.cal-demo-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11.5px;
}

.cal-day-name {
  color: #88959b;
  font-weight: 500;
}

.cal-day-num {
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 999px;
}

.cal-day-num.is-today {
  background-color: var(--color-primary);
  color: var(--color-white);
}

.cal-demo-chips {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.cal-chip {
  border-radius: 6px;
  padding: 5px 6px;
  color: var(--color-white);
  font-size: 10px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 4px;
  overflow: hidden;
}

.cal-chip span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cal-chip--high {
  background-color: #f42829;
}

.cal-chip--medium {
  background-color: #e09600;
}

.cal-chip--low {
  background-color: #198f28;
}

/* Team Sub-view Overview Bento + Invite Code */
.team-overview-demo {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.demo-bento-grid {
  display: grid;
  grid-template-columns: 1.05fr 1.1fr 1.05fr 0.65fr;
  grid-template-rows: 64px 64px;
  gap: 10px;
}

.db-tile {
  border-radius: 14px;
  padding: 12px 15px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 500;
}

.db-tile strong {
  font-size: 26px;
  font-weight: 600;
}

.db-tile--total {
  grid-column: 1;
  grid-row: 1 / 3;
  background-color: var(--color-primary);
  color: var(--color-white);
  flex-direction: column;
  align-items: flex-start;
}

.db-tile--total strong {
  font-size: 38px;
  align-self: flex-end;
}

.db-tile--neutral {
  background-color: #eaf1f3;
}

.db-tile--completed {
  grid-column: 3;
  grid-row: 1;
  background-color: #159e30;
  color: var(--color-white);
}

.db-tile--overdue {
  grid-column: 3;
  grid-row: 2;
  background-color: #c93333;
  color: var(--color-white);
}

.db-tile--pct {
  grid-column: 4;
  grid-row: 1 / 3;
  background-color: #eaf1f3;
  flex-direction: column;
  align-items: flex-start;
}

.db-tile--pct strong {
  align-self: flex-end;
}

.demo-invite-box {
  background-color: #eaf1f3;
  border-radius: 14px;
  padding: 14px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.demo-invite-label {
  font-size: 11px;
  color: var(--color-text-muted);
}

.demo-invite-code {
  font-size: 24px;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: var(--color-primary);
}

.btn-copy-demo {
  font-size: 12.5px;
  padding: 8px 16px;
}

/* Team Sub-view Members */
.demo-members-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.demo-member-card {
  background-color: #eaf1f3;
  border: 1px solid rgba(30, 134, 146, 0.35);
  border-radius: 14px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.demo-member-top {
  display: flex;
  align-items: center;
  gap: 10px;
}

.demo-member-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  color: var(--color-white);
  font-size: 13px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.demo-member-name {
  display: block;
  font-size: 13.5px;
}

.demo-member-role {
  font-size: 11.5px;
  color: var(--color-text-muted);
}

.demo-member-prog {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.demo-member-pct {
  align-self: flex-end;
  font-size: 11px;
  font-weight: 700;
  color: var(--color-primary);
}

/* 4. SEKSI TATA KELOLA TIM & RBAC */
.governance-section {
  padding: 78px 0 84px;
  background-color: #f3f8f9;
}

.approval-showcase-card {
  background-color: var(--color-white);
  border: 1px solid #dce9ec;
  border-radius: 22px;
  padding: 26px 28px;
  margin-bottom: 24px;
  box-shadow: 0 8px 26px rgba(20, 66, 73, 0.04);
}

.approval-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.approval-title {
  margin: 0 0 4px;
  font-size: 18px;
  font-weight: 700;
}

.approval-sub {
  margin: 0;
  font-size: 13px;
  color: var(--color-text-muted);
}

.approval-badges {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.code-chip,
.verify-chip {
  font-size: 12px;
  padding: 6px 12px;
  border-radius: 999px;
  background-color: #eaf3f5;
  color: var(--color-primary);
}

.verify-chip {
  font-weight: 600;
}

.steps-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.step-card {
  background-color: #f8fbfc;
  border: 1px solid #e2eef0;
  border-radius: 16px;
  padding: 18px;
}

.step-card--highlight {
  background-color: #eef7f8;
  border-color: rgba(30, 134, 146, 0.35);
}

.step-num {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background-color: var(--color-primary);
  color: var(--color-white);
  font-size: 12.5px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
}

.step-title {
  margin: 0 0 6px;
  font-size: 14.5px;
  font-weight: 700;
}

.step-desc {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.6;
  color: #55646b;
}

.mini-request-ui {
  margin-top: 10px;
  background-color: var(--color-white);
  border: 1px solid #d8e7ea;
  border-radius: 12px;
  padding: 10px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.mini-req-user {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mini-req-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background-color: var(--color-primary);
  color: var(--color-white);
  font-size: 10px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.mini-req-user strong {
  display: block;
  font-size: 12px;
}

.mini-req-user span {
  font-size: 10.5px;
  color: var(--color-text-muted);
}

.mini-req-btns {
  display: flex;
  gap: 5px;
}

.req-approve,
.req-reject {
  font-size: 10.5px;
  font-weight: 600;
  padding: 4px 9px;
  border-radius: 999px;
}

.req-approve {
  background-color: var(--color-primary);
  color: var(--color-white);
}

.req-reject {
  background-color: #fee2e2;
  color: #dc2626;
}

/* 3 Kartu Role */
.roles-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.role-card {
  background-color: var(--color-white);
  border: 1px solid #dce8eb;
  border-radius: 20px;
  padding: 24px 22px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 6px 20px rgba(20, 66, 73, 0.035);
}

.role-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
}

.role-icon--owner {
  background-color: #fef3c7;
  color: #b45309;
}

.role-icon--manager {
  background-color: #e2f3f5;
  color: var(--color-primary);
}

.role-icon--member {
  background-color: #e8f5e9;
  color: #15803d;
}

.role-title {
  margin: 0 0 6px;
  font-size: 17px;
  font-weight: 700;
}

.role-desc {
  margin: 0 0 16px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--color-text-muted);
}

.role-perks {
  list-style: none;
  padding: 14px 0 0;
  margin: auto 0 0;
  border-top: 1px solid #eef3f5;
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.role-perks li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 12.5px;
  color: #3d4b52;
}

.role-perks li :deep(svg) {
  color: var(--color-primary);
  flex-shrink: 0;
  margin-top: 2px;
}

/* 5. SEKSI SKALA KOLABORASI & CTA */
.scale-section {
  padding: 78px 0 88px;
}

.scale-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  margin-bottom: 64px;
}

.scale-card {
  background-color: var(--color-white);
  border: 1px solid #dde8eb;
  border-radius: 20px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 6px 20px rgba(20, 66, 73, 0.035);
}

.scale-visual {
  background-color: #e4f2f4;
  padding: 18px;
}

.sv-mini-card {
  background-color: var(--color-white);
  border-radius: 12px;
  padding: 12px 14px;
  box-shadow: 0 4px 12px rgba(17, 24, 39, 0.05);
}

.sv-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  margin-bottom: 8px;
}

.sv-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  color: var(--color-text-muted);
}

.sv-prio-high {
  font-size: 11px;
  font-weight: 700;
  color: #e02424;
}

.sv-status,
.sv-teal-tag {
  background-color: #e4f3f5;
  color: var(--color-primary);
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 10.5px;
}

.sv-role-pill {
  border: 1px solid #cddbe0;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 600;
}

.sv-pct {
  color: var(--color-primary);
}

.sv-bar-track {
  height: 6px;
  border-radius: 999px;
  background-color: #e2ecee;
  overflow: hidden;
}

.sv-bar-fill {
  width: 85%;
  height: 100%;
  background-color: var(--color-primary);
  border-radius: 999px;
}

.scale-body {
  padding: 20px 22px 24px;
}

.scale-title {
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 700;
}

.scale-desc {
  margin: 0 0 14px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--color-text-muted);
}

.scale-list {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 12.5px;
  color: #3f4e55;
}

.scale-list li::marker {
  color: var(--color-primary);
}

/* 6. BOTTOM CTA BANNER */
.cta-banner {
  max-width: 820px;
  margin: 0 auto;
  border-radius: 24px;
  padding: 46px 32px;
  text-align: center;
  color: var(--color-white);
  background:
    radial-gradient(
      circle at 15% 20%,
      rgba(255, 255, 255, 0.16) 0%,
      rgba(255, 255, 255, 0) 45%
    ),
    linear-gradient(135deg, #166670 0%, #1e8692 55%, #249ca9 100%);
  box-shadow: 0 22px 48px rgba(22, 102, 112, 0.25);
}

.cta-title {
  margin: 0 0 12px;
  font-size: 27px;
  font-weight: 800;
  line-height: 1.25;
}

.cta-desc {
  margin: 0 auto 24px;
  max-width: 540px;
  font-size: 14px;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.9);
}

.cta-white-btn {
  border: none;
  background-color: var(--color-white);
  color: var(--color-primary);
  font-family: inherit;
  font-size: 16px;
  font-weight: 700;
  padding: 16px 40px;
  border-radius: 999px;
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.16s ease;
}

.cta-white-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.16);
}

/* 7. FOOTER */
.landing-footer {
  background-color: #0d1a1e;
  color: #cbd5d8;
  padding: 52px 0 28px;
}

.footer-grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr;
  gap: 36px;
  padding-bottom: 36px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.09);
}

.footer-logo {
  display: inline-block;
  font-size: 22px;
  font-weight: 800;
  color: #36b3c1;
  margin-bottom: 10px;
}

.footer-tagline {
  margin: 0;
  font-size: 13px;
  line-height: 1.65;
  color: #96a7ad;
  max-width: 340px;
}

.footer-tagline strong {
  color: #e4eff2;
}

.footer-links-col {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.footer-heading {
  margin: 0 0 4px;
  font-size: 13px;
  font-weight: 700;
  color: var(--color-white);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.footer-links-col a {
  font-size: 13px;
  color: #96a7ad;
  text-decoration: none;
  transition: color 0.15s ease;
}

.footer-links-col a:hover {
  color: #36b3c1;
}

.footer-bottom {
  padding-top: 22px;
  font-size: 12px;
  color: #6f8289;
  text-align: center;
}

/* RESPONSIVE BREAKPOINTS */
@media (max-width: 1024px) {
  .hero-grid {
    grid-template-columns: 1fr;
    gap: 38px;
  }

  .hero-description {
    max-width: 100%;
  }

  .preview-shell {
    grid-template-columns: 1fr;
  }

  .preview-sidebar {
    flex-direction: row;
    align-items: center;
    flex-wrap: wrap;
    padding: 12px 14px;
  }

  .preview-sidebar-brand {
    margin: 0 12px 0 4px;
  }

  .preview-team-group {
    display: none;
  }

  .personal-demo-grid {
    grid-template-columns: 1fr;
  }

  .steps-grid,
  .roles-grid,
  .scale-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .nav-links,
  .nav-actions {
    display: none;
  }

  .mobile-menu-btn {
    display: inline-flex;
  }

  .mobile-nav-drawer {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 12px 24px 18px;
    background-color: var(--color-white);
    border-top: 1px solid #eaf1f3;
  }

  .mobile-link {
    padding: 9px 4px;
    font-size: 14px;
    font-weight: 600;
    color: var(--color-text);
    text-decoration: none;
  }

  .mobile-drawer-cta {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-top: 10px;
  }

  .hero-section {
    padding: 40px 0 56px;
  }

  .hero-title {
    font-size: 30px;
  }

  .hero-showcase {
    padding-right: 0;
    padding-bottom: 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .device-web-body {
    grid-template-columns: 1fr;
  }

  .mini-sidebar,
  .mini-search-bar {
    display: none;
  }

  .device-phone {
    position: static;
    width: 100%;
    max-width: 196px;
    min-height: 368px;
    margin: 6px auto 0;
  }

  .section-title {
    font-size: 23px;
  }

  .ws-switch-btn {
    padding: 8px 13px;
    font-size: 11.5px;
  }

  .cal-demo-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .cal-demo-col {
    min-height: 96px;
    border-bottom: 1px solid #dce5e8;
  }

  .demo-bento-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: auto;
  }

  .db-tile--total,
  .db-tile--completed,
  .db-tile--overdue,
  .db-tile--pct {
    grid-column: auto;
    grid-row: auto;
    flex-direction: row;
    align-items: center;
  }

  .db-tile--total strong {
    font-size: 26px;
  }

  .demo-members-grid {
    grid-template-columns: 1fr;
  }

  .demo-task-card {
    flex-direction: column;
    align-items: flex-start;
  }

  .footer-grid {
    grid-template-columns: 1fr;
    gap: 24px;
  }
}
</style>
