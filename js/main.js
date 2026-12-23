const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
if (menuButton && navLinks) {
  menuButton.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
  }));
}

const revealObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 }) : null;
if (revealObserver) {
  document.querySelectorAll('.section-kicker, .section-title, .about-copy, .project-card, .skill-group, .wiki-card, .timeline-item, .education-card, .contact-panel').forEach(el => {
    el.classList.add('reveal');
    revealObserver.observe(el);
  });
}

const search = document.querySelector('#wiki-search');
const filters = [...document.querySelectorAll('.filter')];
const wikiCards = [...document.querySelectorAll('.wiki-card')];
const emptyState = document.querySelector('#wiki-empty');
let activeFilter = 'all';
function filterWiki() {
  const query = (search?.value || '').trim().toLowerCase();
  let visible = 0;
  wikiCards.forEach(card => {
    const matchesCategory = activeFilter === 'all' || card.dataset.category === activeFilter;
    const haystack = `${card.dataset.search || ''} ${card.textContent}`.toLowerCase();
    const matchesQuery = !query || haystack.includes(query);
    const show = matchesCategory && matchesQuery;
    card.hidden = !show;
    if (show) visible++;
  });
  if (emptyState) emptyState.hidden = visible !== 0;
}
filters.forEach(button => button.addEventListener('click', () => {
  activeFilter = button.dataset.filter;
  filters.forEach(item => item.classList.toggle('active', item === button));
  filterWiki();
}));
search?.addEventListener('input', filterWiki);
const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

// Project case studies: content is deliberately limited to documented project information.
const caseStudies = {
  plantguard: {
    eyebrow:'CAPSTONE · AI / MACHINE LEARNING', title:'PlantGuard', subtitle:'AI Plant Disease Diagnosis Platform',
    overview:'PlantGuard is a plant disease diagnosis platform built around a mobile experience, a web administration console and an API backend. It brings image-based diagnosis into a practical workflow for users and administrators.',
    purpose:'The project explores how computer vision can help users identify possible plant diseases from images and make plant-health information more accessible.',
    features:['Flutter mobile application for the user-facing experience.','Image-based plant disease diagnosis pipeline with an integrated DeiT-Tiny model.','React and TypeScript administration console.','FastAPI backend connecting application workflows and services.','Dataset preparation, augmentation and diagnosis-pipeline testing.'],
    tech:['Flutter','React','TypeScript','FastAPI','Supabase','PostgreSQL','DeiT-Tiny'],
    contribution:'My work included dataset preparation and augmentation, AI model integration, testing the diagnosis pipeline and supporting integration across the application components.',
    shots:[['plantguard-leaf-disease.webp','Plant disease reference image — pepper leaf with dark lesions and yellow halos']]
  },
  rental: {
    eyebrow:'INDEPENDENT SOLO PROJECT · ANDROID', title:'House Rent Manager', subtitle:'Offline-first rental administration for property owners',
    overview:'House Rent Manager is an owner-focused Android application that consolidates property, room, tenant, identity-document, security-deposit and monthly billing records. It is built with React Native and Expo, using SQLite for local-first operation and Supabase for authentication, cloud data and file backup.',
    purpose:'The project addresses fragmented rental administration and unreliable internet access. Small landlords may otherwise keep rent, utility readings, deposits and tenant records in notebooks, spreadsheets or chat messages. Local-first storage keeps core workflows available when connectivity is unavailable.',
    features:['Create and manage floors, rooms, occupancy status and monthly rent.','Register tenants with contact and identity details, profile photos, identity files and advance deposits.','Generate Nepali Bikram Sambat monthly bills using full-month or day-based rent calculations.','Calculate electricity charges from previous/current meter readings and include water, waste, additional charges and previous dues.','Track paid, partial and due balances, while showing refundable security deposits separately.','Generate and share a one-page PDF bill.','Save records locally with SQLite and queue changes for later Supabase synchronization.','Support verified household sharing for up to four accounts and optional biometric unlock.'],
    tech:['React Native','Expo SDK 57','TypeScript','SQLite','Supabase','PostgreSQL','Row Level Security','Expo Print / Sharing'],
    contribution:'I developed this as an independent solo project. The documented implementation covers the mobile interface, rental workflows, local SQLite persistence, queued cloud synchronization, Supabase authentication and storage, Nepali billing calculations, deposit handling and PDF bill generation.',
    shots:[['rental-01.jpg','Biometric or manual sign-in — device-level access gate'],['rental-02.jpg','Owner dashboard — occupancy, rent collection and recent bills'],['rental-03.jpg','Settings — signed-in account and shared household'],['rental-04.jpg','Household access and account settings'],['rental-05.jpg','Cloud and offline storage — manual synchronization and account security'],['rental-06.jpg','Dashboard — quick actions and recent bill records']]
  },
  campus: {
    eyebrow:'EDTECH · WEB PLATFORM', title:'Digital Campus', subtitle:'Kathmandu Technical School platform',
    overview:'Digital Campus is a role-based education platform for administrators, teachers and students. It combines a web frontend with backend APIs and database-backed course and assignment workflows.',
    purpose:'The platform aims to centralise course materials and assignment activities so students and teachers can access learning resources and manage coursework in one place.',
    features:['Role-based access for administrators, teachers and students.','Secure authentication and protected application routes.','Teachers can create and manage assignments.','Course materials can be uploaded and downloaded.','Backend APIs and database-backed metadata management.'],
    tech:['React','Vite','FastAPI','SQLAlchemy','PostgreSQL','JWT','bcrypt'],
    contribution:'The project work described includes frontend and backend platform development, role-based workflows, authentication, assignment features and course-material handling.',
    shots:[['kts-logo.jpg','Kathmandu Technical School — project identity'],['kts-login.jpg','Portal sign-in — role-based access entry'],['kts-admin-dashboard.jpg','Administrator dashboard — student and teacher overview'],['kts-user-registration.jpg','User registration — teacher and student account setup'],['kts-activities.jpg','Activities — student and teacher activity feed'],['kts-announcements.jpg','Announcements — notices, examinations and activities'],['kts-billing.jpg','Billing — fee overview and invoice records'],['kts-settings.jpg','Settings — security, notifications and permissions'],['kts-api-endpoints.jpg','Backend API — endpoint documentation'],['kts-api-schemas.jpg','Backend API — request and response schemas']]
  }
  ,
  'nepal-electricity': {
    eyebrow:'DATA ANALYSIS · PYTHON', title:'Nepal Electricity Analysis', subtitle:'Hydropower trends and annual generation, 2000–2024',
    overview:'A data analysis project using 25 annual records from 2000 to 2024 to examine Nepal hydropower trends, annual generation, year-over-year growth and period averages.',
    purpose:'The analysis organises annual hydropower observations into a clean dataset and uses visualisations to make long-term trends and changes easier to interpret.',
    features:['Prepared and checked 25 annual records covering 2000–2024.','Analysed the hydropower trend and annual generation.','Calculated and visualised year-over-year growth.','Compared average values across periods.','Created four charts to communicate the findings.'],
    tech:['Python','Pandas','NumPy','Matplotlib','Excel','Pytest'],
    contribution:'Analysed the dataset and produced visualisations for hydropower trends, annual generation, year-over-year growth and period averages. The analysed metric increased from 1.62 to 11.00 (+579.01%) across the period.',
    shots:[['nepal-electricity/hydropower_trend.png','Hydropower trend across 2000–2024'],['nepal-electricity/annual_generation.png','Annual hydropower generation'],['nepal-electricity/year_over_year_growth.png','Year-over-year hydropower growth'],['nepal-electricity/period_average.png','Hydropower period averages']]
  }
};
const modal = document.querySelector('#project-modal');
const closeModal = modal?.querySelector('.modal-close');
let lastProjectTrigger = null;
function openCaseStudy(key, trigger) {
  const data = caseStudies[key];
  if (!data || !modal) return;
  lastProjectTrigger = trigger;
  document.querySelector('#modal-eyebrow').textContent = data.eyebrow;
  document.querySelector('#modal-title').textContent = data.title;
  document.querySelector('#modal-subtitle').textContent = data.subtitle;
  document.querySelector('#modal-overview').textContent = data.overview;
  document.querySelector('#modal-purpose').textContent = data.purpose;
  document.querySelector('#modal-contribution').textContent = data.contribution;
  const featureList = document.querySelector('#modal-features');
  featureList.replaceChildren(...data.features.map(item => { const li=document.createElement('li'); li.textContent=item; return li; }));
  const tech = document.querySelector('#modal-tech');
  tech.replaceChildren(...data.tech.map(item => { const tag=document.createElement('span'); tag.textContent=item; return tag; }));
  const gallery = document.querySelector('#modal-gallery');
  gallery.replaceChildren(...data.shots.map(([filename,caption],index) => { const slot=document.createElement('figure'); slot.className='gallery-slot'; const img=document.createElement('img'); img.src=`https://rrishi07.github.io/-Personal-portifolio-/assets/images/${filename}`; img.alt=caption; img.loading='lazy'; const figcaption=document.createElement('figcaption'); const strong=document.createElement('strong'); strong.textContent=`Screen ${String(index+1).padStart(2,'0')}`; const small=document.createElement('small'); small.textContent=caption; figcaption.append(strong,small); slot.append(img,figcaption); img.addEventListener('error',()=>{ img.remove(); slot.classList.add('gallery-placeholder'); }); return slot; }));
  modal.hidden = false; modal.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; closeModal?.focus();
}
function hideCaseStudy() { if (!modal) return; modal.hidden=true; modal.setAttribute('aria-hidden','true'); document.body.style.overflow=''; lastProjectTrigger?.focus(); }
document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', () => openCaseStudy(button.dataset.project,button)));
closeModal?.addEventListener('click',hideCaseStudy);
modal?.addEventListener('click',event => { if (event.target === modal) hideCaseStudy(); });
document.addEventListener('keydown',event => { if (event.key === 'Escape' && modal && !modal.hidden) hideCaseStudy(); });
