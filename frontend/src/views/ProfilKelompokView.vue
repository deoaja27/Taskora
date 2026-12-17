
<script setup>
const anggota = [
  {
    nama: 'Deo Triandika',
    nim: '23367013',
    peran: 'Backend Developer',
    kontribusi: 'Berkontribusi dalam analisis kebutuhan, pengembangan backend, pengelolaan API, dan integrasi database.'
  },
  {
    nama: 'Faniya Syafira',
    nim: '23367021',
    peran: 'UI/UX dan Frontend',
    kontribusi: 'Berkontribusi dalam perancangan UI/UX, desain antarmuka, dan pengembangan tampilan website.'
  },
  {
    nama: 'Jefri Muhamad Ridho',
    nim: '23367029',
    peran: 'Pengembangan Sistem',
    kontribusi: 'Berkontribusi dalam perancangan alur sistem, dan pengembangan fitur website.'
  },
  {
    nama: 'Agma Zaki Rabbany',
    nim: '24367123',
    peran: 'Testing dan Dokumentasi',
    kontribusi: 'Berkontribusi dalam pengujian fitur, pemeriksaan sistem, dan dokumentasi pengembangan website.'
  }
]
</script>

<template>
  <main class="about-page">

    <!-- Hero -->
    <section class="hero">
      <span class="eyebrow">ABOUT OUR TEAM</span>
      <h1>Di Balik Taskora</h1>
      <p>
        Kenali tim pengembang yang berada di balik
        terciptanya platform Taskora.
      </p>
    </section>

    <!-- Tentang Kami -->
    <section class="about-section">
      <div class="section-heading">
        <span class="eyebrow">WHO WE ARE</span>
        <h2>Tentang Kami</h2>
      </div>

      <p class="about-description">
        Kami merupakan kelompok pengembang yang terdiri dari
        empat anggota dengan kemampuan dan tanggung jawab
        yang saling melengkapi. Melalui pengembangan Taskora,
        kami berkolaborasi untuk menghadirkan platform
        manajemen tugas yang membantu meningkatkan
        produktivitas individu serta mempermudah kolaborasi tim.
      </p>
    </section>

    <!-- Anggota Kelompok -->
    <section class="team-section">
      <div class="section-heading">
        <span class="eyebrow">MEET THE TEAM</span>
        <h2>Tim Pengembang Kami</h2>
        <p>Empat anggota di balik pengembangan Taskora.</p>
      </div>

      <div class="team-grid">
        <article
          v-for="(person, index) in anggota"
          :key="person.nim"
          class="member-card"
        >
          <div class="member-number">
            {{ String(index + 1).padStart(2, '0') }}
          </div>

          <div class="member-icon">
            <span>{{ person.nama.charAt(0) }}</span>
          </div>

          <h3>{{ person.nama }}</h3>
          <span class="nim">{{ person.nim }}</span>

          <span class="role">{{ person.peran }}</span>

          <div class="contribution">
            <h4>Kontribusi</h4>
            <p>{{ person.kontribusi }}</p>
          </div>
        </article>
      </div>
    </section>

    <!-- Penutup -->
    <section class="closing">
      <h2>One Team, One Goal.</h2>
      <p>
        Bersama membangun solusi melalui kreativitas,
        kolaborasi, dan inovasi.
      </p>
    </section>

  </main>
</template>

<style scoped>
.about-page {
  min-height: 100vh;
  background: #f5fafa;
  color: #1d303b;
  padding-bottom: 50px;
}

.hero {
  background: #e5f3f3;
  padding: 85px 25px;
  text-align: center;
}

.eyebrow {
  color: #218a91;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 2px;
}

.hero h1 {
  font-size: 42px;
  margin: 15px 0;
}

.hero p {
  color: #60767b;
  max-width: 600px;
  margin: auto;
  line-height: 1.8;
}

.about-section,
.team-section {
  max-width: 1100px;
  margin: 65px auto;
  padding: 0 25px;
}

.section-heading {
  text-align: center;
  margin-bottom: 30px;
}

.section-heading h2 {
  font-size: 30px;
  margin: 10px 0;
}

.section-heading p {
  color: #718187;
}

.about-description {
  background: white;
  padding: 30px;
  border-radius: 16px;
  color: #607278;
  line-height: 1.9;
  text-align: center;
}

.team-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 22px;
}

.member-card {
  background: white;
  border: 1px solid #e4eeee;
  border-radius: 18px;
  padding: 25px;
  position: relative;
  text-align: center;
  transition: 0.3s;
}

.member-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(33, 138, 145, 0.1);
}

.member-number {
  position: absolute;
  top: 18px;
  right: 20px;
  color: #a6caca;
  font-weight: 700;
}

.member-icon {
  width: 75px;
  height: 75px;
  background: #e1f1f1;
  border-radius: 50%;
  display: grid;
  place-items: center;
  margin: 10px auto 18px;
  color: #218a91;
  font-size: 30px;
  font-weight: 700;
}

.member-card h3 {
  font-size: 19px;
  margin-bottom: 5px;
}

.nim {
  display: block;
  color: #829196;
  font-size: 13px;
}

.role {
  display: inline-block;
  background: #e7f5f5;
  color: #218a91;
  padding: 8px 15px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  margin: 18px 0;
}

.contribution {
  background: #f6fafa;
  padding: 16px;
  border-radius: 12px;
  text-align: left;
}

.contribution h4 {
  color: #218a91;
  margin: 0 0 8px;
}

.contribution p {
  font-size: 13px;
  line-height: 1.7;
  color: #65777c;
  margin: 0;
}

.closing {
  background: #218a91;
  color: white;
  text-align: center;
  padding: 50px 20px;
}

.closing p {
  color: #e2f4f4;
  line-height: 1.7;
}

@media (max-width: 650px) {
  .hero h1 {
    font-size: 30px;
  }

  .team-grid {
    grid-template-columns: 1fr;
  }

  .about-section,
  .team-section {
    margin: 40px auto;
  }
}
</style>
