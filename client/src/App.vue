<!-- Career Navigator visual system: «البوصلة المهنية» — editorial RTL, warm whitespace, ink and teal signals. -->
<script setup lang="ts">
import { computed, ref } from "vue";

type Job = {
  id: number;
  title: string;
  company: string;
  location: string;
  type: string;
  match: number;
  accent: string;
  tags: string[];
  insight: string;
  logo: string;
};

const searchTerm = ref("");
const activeFilter = ref("الكل");
const selectedMode = ref("هجين");
const savedJobs = ref<number[]>([2]);
const mobileNavOpen = ref(false);
const toast = ref("");
let toastTimer: ReturnType<typeof setTimeout> | undefined;

const logoImage = "/manus-storage/career-navigator-logo_6f8a14de.png";
const heroImage = "/manus-storage/career-navigator-hero_1fa435a5.png";
const pathImage = "/manus-storage/career-path-visual_5c1ff8a8.png";
const orbitImage = "/manus-storage/skill-orbit-visual_182fee82.png";
const interviewImage = "/manus-storage/interview-moment-visual_5b22ccea.png";
const failedImages = ref(new Set<string>());

function isAssetVisible(name: string) {
  return !failedImages.value.has(name);
}

function hideAsset(name: string) {
  failedImages.value = new Set([...failedImages.value, name]);
}

const filters = ["الكل", "تقنية", "تصميم", "بيانات", "إدارة"];
const modes = ["عن بعد", "هجين", "من المكتب"];

const jobs: Job[] = [
  {
    id: 1,
    title: "مدير منتج أول",
    company: "KiteWorks",
    location: "الرياض · هجين",
    type: "إدارة",
    match: 92,
    accent: "#18B5A4",
    tags: ["B2B", "SaaS", "6+ سنوات"],
    insight: "تتطابق خبرتك في قيادة فرق المنتجات مع 8 من 9 متطلبات أساسية.",
    logo: "KW",
  },
  {
    id: 2,
    title: "مصمم تجربة مستخدم",
    company: "Atlas Studio",
    location: "دبي · عن بعد",
    type: "تصميم",
    match: 87,
    accent: "#FF7657",
    tags: ["Figma", "Design Systems", "منتج"],
    insight: "ملف أعمالك يبرز في مراحل الاستكشاف والاختبار التي تبحث عنها الشركة.",
    logo: "AS",
  },
  {
    id: 3,
    title: "محلل بيانات",
    company: "Vertex Labs",
    location: "القاهرة · هجين",
    type: "بيانات",
    match: 82,
    accent: "#5C6CFF",
    tags: ["SQL", "Power BI", "Python"],
    insight: "أضف مشروعاً واحداً يوضح أثر التحليل المالي لرفع فرصة المقابلة.",
    logo: "VL",
  },
  {
    id: 4,
    title: "مهندس Frontend",
    company: "Northline",
    location: "عمان · عن بعد",
    type: "تقنية",
    match: 78,
    accent: "#D07AFF",
    tags: ["Vue", "TypeScript", "UI"],
    insight: "لديك توافق قوي في المهارات؛ حسّن ملخصك المهني ليصبح أكثر تحديداً.",
    logo: "NL",
  },
];

const visibleJobs = computed(() =>
  jobs.filter((job) => {
    const matchesFilter = activeFilter.value === "الكل" || job.type === activeFilter.value;
    const query = searchTerm.value.trim().toLowerCase();
    const matchesSearch = !query || `${job.title} ${job.company} ${job.type}`.toLowerCase().includes(query);
    const matchesMode = selectedMode.value === "هجين" || job.location.includes(selectedMode.value);
    return matchesFilter && matchesSearch && matchesMode;
  }),
);

const profileRole = ref("");
const profileSkills = ref("Vue, TypeScript, SQL, تحليل البيانات");
const matchingGenerated = ref(false);
const coachAnswer = ref("");

const skillTokens = computed(() =>
  profileSkills.value
    .split(/[,،\n]+/)
    .map((skill) => skill.trim().toLowerCase())
    .filter(Boolean),
);

const smartMatches = computed(() => {
  const wanted = skillTokens.value;
  return jobs
    .map((job) => {
      const jobSkills = job.tags.map((tag) => tag.toLowerCase());
      const matchedSkills = wanted.filter((skill) => jobSkills.some((tag) => tag.includes(skill) || skill.includes(tag)));
      const missingSkills = job.tags.filter((tag) => !matchedSkills.some((skill) => tag.toLowerCase().includes(skill) || skill.includes(tag.toLowerCase())));
      const intelligentMatch = wanted.length
        ? Math.min(98, Math.round(job.match * 0.62 + (matchedSkills.length / Math.max(jobSkills.length, 1)) * 38))
        : job.match;
      return { ...job, intelligentMatch, matchedSkills, missingSkills };
    })
    .sort((a, b) => b.intelligentMatch - a.intelligentMatch);
});

const profileProgress = computed(() => Math.min(100, 40 + (profileRole.value.trim() ? 18 : 0) + Math.min(42, skillTokens.value.length * 8)));

function runMatching() {
  matchingGenerated.value = true;
  notify("تم تحديث توصياتك بناءً على مهاراتك الحالية.");
}

function askArabicCoach() {
  if (!profileRole.value.trim()) {
    coachAnswer.value = "اكتب الدور المستهدف أولاً، وسأقترح لك خطوة عملية مناسبة.";
    return;
  }
  const top = smartMatches.value[0];
  coachAnswer.value = `للوصول إلى ${profileRole.value}، ابدأ بفرصة ${top.title} في ${top.company}. ركّز على عرض مشروع عملي يثبت مهارة ${top.missingSkills[0] || "التواصل واتخاذ القرار"} خلال الأسبوع القادم.`;
}

function toggleSaved(id: number) {
  savedJobs.value = savedJobs.value.includes(id)
    ? savedJobs.value.filter((jobId) => jobId !== id)
    : [...savedJobs.value, id];
  notify(savedJobs.value.includes(id) ? "تم حفظ الفرصة في قائمتك." : "تمت إزالة الفرصة من قائمتك.");
}

function notify(message: string) {
  toast.value = message;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.value = ""), 2600);
}

function scrollToSection(id: string) {
  mobileNavOpen.value = false;
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}
</script>

<template>
  <div class="site-shell" dir="rtl">
    <header class="topbar">
      <a class="brand" href="#home" aria-label="Career Navigator الرئيسية" @click.prevent="scrollToSection('home')">
        <img v-if="isAssetVisible('logo')" :src="logoImage" alt="رمز Career Navigator" class="brand-mark" @error="hideAsset('logo')" />
        <span v-else class="brand-symbol" aria-hidden="true">✦</span>
        <span class="brand-name"><strong>Career</strong> Navigator</span>
      </a>

      <nav class="desktop-nav" aria-label="التنقل الرئيسي">
        <button @click="scrollToSection('jobs')">الفرص</button>
        <button @click="scrollToSection('dashboard')">لوحتي</button>
        <button @click="scrollToSection('path')">المسار المهني</button>
        <button @click="scrollToSection('insights')">رؤى السوق</button>
        <button @click="scrollToSection('how')">كيف يعمل</button>
      </nav>

      <div class="nav-actions">
        <button class="text-action" @click="notify('تسجيل الدخول سيكون متاحاً عند إطلاق المنصة الكاملة.')">تسجيل الدخول</button>
        <button class="primary-button compact" @click="scrollToSection('jobs')">ابدأ رحلتك <span>↗</span></button>
        <button class="mobile-menu" aria-label="فتح القائمة" @click="mobileNavOpen = !mobileNavOpen">☰</button>
      </div>
      <nav v-if="mobileNavOpen" class="mobile-nav" aria-label="التنقل على الهاتف">
        <button @click="scrollToSection('jobs')">الفرص</button>
        <button @click="scrollToSection('dashboard')">لوحتي</button>
        <button @click="scrollToSection('path')">المسار المهني</button>
        <button @click="scrollToSection('insights')">رؤى السوق</button>
        <button @click="scrollToSection('how')">كيف يعمل</button>
      </nav>
    </header>

    <main>
      <section id="home" class="hero-section">
        <div class="hero-copy reveal-up">
          <span class="eyebrow"><i></i> طريقك المهني، بوضوح أكبر</span>
          <h1>الفرصة المناسبة<br />تبدأ من <em>اتجاه واضح.</em></h1>
          <p>منصة عملية تساعدك على فهم نقاط قوتك، اكتشاف وظائف ملائمة، وتحويل كل تقديم إلى خطوة محسوبة.</p>
          <div class="hero-actions">
            <button class="primary-button" @click="scrollToSection('jobs')">استكشف الفرص المناسبة <span>↗</span></button>
            <button class="play-link" @click="notify('فيديو التعريف سيكون جزءاً من الإطلاق الكامل.')"><b>▶</b> شاهد كيف تعمل</button>
          </div>
          <div class="trust-line">
            <div class="avatar-stack"><span>م</span><span>س</span><span>ل</span><span>+</span></div>
            <p>خطط لمسارك بتركيز، لا بضوضاء<br /><strong>منصة مصممة للقرارات المهنية الذكية.</strong></p>
          </div>
        </div>

        <div class="hero-visual reveal-up delayed">
          <img v-if="isAssetVisible('hero')" :src="heroImage" alt="تصور فني لبوصلة الفرص المهنية" class="hero-art" @error="hideAsset('hero')" />
          <div v-else class="hero-fallback" aria-hidden="true"><div class="fallback-orbit orbit-a"></div><div class="fallback-orbit orbit-b"></div><div class="fallback-center">✦</div></div>
          <div class="float-note note-top"><span class="spark">✦</span><b>تطابق متقدم</b><small>فرص جديدة اليوم</small></div>
          <div class="float-note note-bottom"><div class="mini-progress"><i></i></div><span><b>جاهزية ملفك</b><small>أفضل من الأسبوع الماضي</small></span></div>
          <div class="compass-card">
            <div class="compass-head"><span>بوصلة الفرص</span><b>هذا الأسبوع</b></div>
            <div class="compass-body">
              <div class="score-orbit"><div><strong>82</strong><small>/ 100</small></div></div>
              <div><strong>اتجاهك ممتاز</strong><p>ثلاث خطوات صغيرة ترفع فرص المقابلة.</p></div>
            </div>
            <div class="compass-steps"><span class="done">✓ ملفك</span><span class="active">2 فرص</span><span>مهارة</span></div>
          </div>
        </div>
      </section>

      <section class="signal-strip" aria-label="مؤشرات المنصة">
        <div><small>التركيز اليوم</small><strong>وظائف منتج وتجربة مستخدم</strong></div>
        <div><small>متوسط التطابق</small><strong class="teal">86%</strong></div>
        <div><small>خطوتك التالية</small><strong>حدّث نبذتك المهنية</strong></div>
        <button @click="scrollToSection('path')">اعرف لماذا <span>←</span></button>
      </section>

      <section id="dashboard" class="career-dashboard section-wrap">
        <div class="section-heading compact-heading"><div><span class="eyebrow"><i></i> لوحة قرارك المهني</span><h2>اجعل بياناتك<br />تعمل <em>لصالحك.</em></h2></div><p>مطابقة أولية محلية تشرح سبب التوصية، وتمنحك خطوة عملية بدلاً من قائمة وظائف صامتة.</p></div>
        <div class="dashboard-grid">
          <article class="profile-panel">
            <div class="panel-head"><span>ملفك المهني</span><b>{{ profileProgress }}% جاهزية</b></div>
            <div class="progress-track"><i :style="{ width: `${profileProgress}%` }"></i></div>
            <label>الدور المستهدف<input v-model="profileRole" type="text" placeholder="مثال: محلل بيانات أول" /></label>
            <label>مهاراتك الحالية<textarea v-model="profileSkills" rows="4" placeholder="اكتب المهارات مفصولة بفواصل"></textarea></label>
            <div class="dashboard-actions"><button class="primary-button" @click="runMatching">حلّل فرصي <span>↗</span></button><button class="text-action" @click="askArabicCoach">اسأل المدرب العربي</button></div>
            <p v-if="coachAnswer" class="coach-answer">{{ coachAnswer }}</p>
          </article>
          <article class="match-panel">
            <div class="panel-head"><span>التوصيات الذكية</span><small>تحليل محلي قابل للمراجعة</small></div>
            <div v-if="matchingGenerated" class="smart-match-list">
              <div v-for="job in smartMatches.slice(0, 3)" :key="job.id" class="smart-match-item"><div class="smart-match-score" :style="{ '--score-color': job.accent }"><strong>{{ job.intelligentMatch }}%</strong><small>تطابق</small></div><div><h3>{{ job.title }}</h3><p>{{ job.company }} · {{ job.location }}</p><div class="match-reason"><span v-for="skill in job.matchedSkills.slice(0, 2)" :key="skill">✓ {{ skill }}</span><span v-if="job.missingSkills.length" class="missing">+ {{ job.missingSkills[0] }}</span></div></div></div>
            </div>
            <div v-else class="dashboard-empty"><span>✦</span><h3>أدخل مهاراتك لنبدأ</h3><p>سيظهر هنا ترتيب أولي للفرص مع فجوة المهارات التي تستحق اهتمامك.</p></div>
          </article>
        </div>
      </section>

      <section id="jobs" class="opportunities section-wrap">
        <div class="section-heading">
          <div><span class="eyebrow"><i></i> فرص تدور حولك</span><h2>وظائف لا تظهر لك فقط،<br />بل تشرح <em>سبب ملاءمتها.</em></h2></div>
          <p>استكشف مجموعة تجريبية من الفرص مع مقياس توافق، وملاحظة عملية تساعدك على اتخاذ القرار التالي.</p>
        </div>

        <div class="job-explorer">
          <aside class="filter-panel">
            <div class="filter-title"><span>فلترة سريعة</span><button @click="activeFilter = 'الكل'; selectedMode = 'هجين'; searchTerm = ''">إعادة ضبط</button></div>
            <label class="search-box"><span>⌕</span><input v-model="searchTerm" type="search" placeholder="ابحث عن دور أو شركة" /></label>
            <div class="filter-group"><small>المجال</small><button v-for="filter in filters" :key="filter" :class="{ selected: activeFilter === filter }" @click="activeFilter = filter"><span>{{ filter }}</span><b v-if="filter !== 'الكل'">+</b></button></div>
            <div class="filter-group"><small>نمط العمل</small><button v-for="mode in modes" :key="mode" :class="{ selected: selectedMode === mode }" @click="selectedMode = mode"><span>{{ mode }}</span><b v-if="mode === selectedMode">✓</b></button></div>
            <div class="filter-tip"><span>✦</span><p><b>نصيحة ذكية</b>تفعيل «عن بعد» يعرض لك فرصاً خارج نطاق موقعك الحالي.</p></div>
          </aside>

          <div class="job-results">
            <div class="results-head"><span>عرض <b>{{ visibleJobs.length }}</b> فرص ملائمة</span><button @click="notify('سيتم ترتيب النتائج حسب احتمالية المقابلة في الإصدار القادم.')">الأعلى تطابقاً <span>⌄</span></button></div>
            <div v-if="visibleJobs.length" class="job-list">
              <article v-for="job in visibleJobs" :key="job.id" class="job-card">
                <div class="job-card-top"><div class="company-badge" :style="{ background: job.accent }">{{ job.logo }}</div><button class="save-button" :class="{ saved: savedJobs.includes(job.id) }" :aria-label="savedJobs.includes(job.id) ? 'إزالة من المحفوظات' : 'حفظ الوظيفة'" @click="toggleSaved(job.id)">{{ savedJobs.includes(job.id) ? '★' : '☆' }}</button></div>
                <div class="job-title"><h3>{{ job.title }}</h3><p>{{ job.company }} <span>•</span> {{ job.location }}</p></div>
                <div class="tag-row"><span v-for="tag in job.tags" :key="tag">{{ tag }}</span></div>
                <div class="match-row"><div class="match-bar"><i :style="{ width: `${job.match}%`, background: job.accent }"></i></div><b :style="{ color: job.accent }">{{ job.match }}% تطابق</b></div>
                <div class="job-insight"><span>✦</span><p>{{ job.insight }}</p></div>
                <button class="apply-button" @click="notify(`تمت إضافة «${job.title}» إلى قائمة التقديم التجريبية.`)">أضف إلى خطة التقديم <span>↗</span></button>
              </article>
            </div>
            <div v-else class="empty-state"><span>⌕</span><h3>لا توجد فرص مطابقة الآن</h3><p>جرّب توسيع نطاق البحث أو تغيير نمط العمل.</p><button class="secondary-button" @click="activeFilter = 'الكل'; selectedMode = 'هجين'; searchTerm = ''">عرض كل الفرص</button></div>
          </div>
        </div>
      </section>

      <section id="path" class="path-section section-wrap">
        <div class="path-content">
          <span class="eyebrow light"><i></i> لا تكتفِ بالتقديم</span>
          <h2>اجعل بحثك عن وظيفة<br />مساراً له <em>إيقاع وهدف.</em></h2>
          <p>تجمع البوصلة المهنية بين ما تملكه اليوم وما تحتاجه للخطوة التالية، ثم ترتبه في خطة صغيرة قابلة للتنفيذ.</p>
          <button class="light-button" @click="notify('سيتم تفعيل مُنشئ المسار المهني في الإصدار الكامل.')">أنشئ مسارك التجريبي <span>↗</span></button>
          <div class="path-metrics"><div><strong>3</strong><span>خطوات ذات أولوية</span></div><div><strong>14</strong><span>يوماً لخطة مبدئية</span></div><div><strong>+18%</strong><span>تحسين محتمل للتوافق</span></div></div>
        </div>
        <div class="path-art-wrap"><img v-if="isAssetVisible('path')" :src="pathImage" alt="خريطة فنية لمسار مهني متدرج" @error="hideAsset('path')" /><div v-else class="path-fallback" aria-hidden="true"><span></span><span></span><span></span><span></span></div><div class="path-label label-one"><i></i><span><b>نقطة البداية</b><small>خبرتك اليوم</small></span></div><div class="path-label label-two"><i></i><span><b>الخطوة القادمة</b><small>مشروع بيانات</small></span></div></div>
      </section>

      <section id="insights" class="insights-section section-wrap">
        <div class="section-heading compact-heading"><div><span class="eyebrow"><i></i> إشارة، وليست ضوضاء</span><h2>تعرف على سوقك<br />قبل أن <em>تبدأ الطلب.</em></h2></div><p>بطاقات مختصرة تحوّل أخبار السوق المتناثرة إلى سياق مهني يمكن الاستفادة منه.</p></div>
        <div class="insight-grid">
          <article class="trend-card"><span class="card-kicker">رؤية السوق</span><h3>مهارات تحليل البيانات<br />ترتفع في أدوار المنتجات.</h3><div class="trend-bars"><span style="height: 36%"></span><span style="height: 48%"></span><span style="height: 42%"></span><span style="height: 70%"></span><span style="height: 61%"></span><span style="height: 92%"></span></div><p><b>+24%</b> اهتمام بالـ Product Analytics هذا الشهر</p></article>
          <article class="orbit-card"><div><span class="card-kicker">خريطة مهاراتك</span><h3>ما الذي يرفع قيمتك في المقابلات؟</h3><p>وازن بين مهارة أساسية ومشروع واحد قابل للعرض.</p><button @click="notify('تحليل فجوات المهارات سيكون متاحاً قريباً.')">افتح التحليل <span>↗</span></button></div><img v-if="isAssetVisible('orbit')" :src="orbitImage" alt="تمثيل فني لدائرة المهارات والفرص" @error="hideAsset('orbit')" /><div v-else class="orbit-fallback" aria-hidden="true"><i></i><i></i><i></i><b>✦</b></div></article>
          <article class="coach-card"><img v-if="isAssetVisible('interview')" :src="interviewImage" alt="محترف يستعد لمقابلة وظيفية" @error="hideAsset('interview')" /><div v-else class="coach-fallback" aria-hidden="true"><span>⌁</span></div><div class="coach-copy"><span class="card-kicker">تدريب المقابلة</span><h3>جهّز قصتك، لا إجابات محفوظة.</h3><button @click="notify('سيكون مُدرّب المقابلات جزءاً من الإصدار الثاني.')">استعد خلال 5 دقائق <span>↗</span></button></div></article>
        </div>
      </section>

      <section id="how" class="how-section section-wrap">
        <div class="how-intro"><span class="eyebrow"><i></i> واضح من أول خطوة</span><h2>قليل من الإدخال.<br /><em>كثير من الوضوح.</em></h2></div>
        <div class="steps-list"><article><span>01</span><div><h3>حدّد وجهتك</h3><p>أخبرنا بالدور الذي تريد الوصول إليه، وليس فقط بما تبحث عنه اليوم.</p></div></article><article><span>02</span><div><h3>اكتشف توافقك</h3><p>نشير إلى الفرص التي تناسب خبرتك، مع تفسير مختصر لكل توصية.</p></div></article><article><span>03</span><div><h3>تحرك بخطة</h3><p>رتب تقديماتك ومهاراتك التالية في مسار واحد يمكن متابعته.</p></div></article></div>
      </section>

      <section class="closing-cta section-wrap"><div><span class="eyebrow light"><i></i> بداية منظمة</span><h2>لا تبحث أكثر.<br />ابدأ <em>بذكاء.</em></h2><p>الإصدار الأول يضع أساس التجربة. انضم إلى قائمة المهتمين بفتح المنصة الكاملة.</p></div><button class="light-button" @click="notify('تم تسجيل اهتمامك بنجاح. سنتواصل عند فتح التسجيل.')">سجل اهتمامك الآن <span>↗</span></button></section>
    </main>

    <footer><a class="brand" href="#home" @click.prevent="scrollToSection('home')"><img v-if="isAssetVisible('logo')" :src="logoImage" alt="رمز Career Navigator" class="brand-mark" @error="hideAsset('logo')" /><span v-else class="brand-symbol" aria-hidden="true">✦</span><span class="brand-name"><strong>Career</strong> Navigator</span></a><p>منصة توظيف أذكى لمسار مهني أوضح.</p><span>© 2026 Career Navigator</span></footer>
    <transition name="toast"><div v-if="toast" class="toast" role="status">{{ toast }}</div></transition>
  </div>
</template>
