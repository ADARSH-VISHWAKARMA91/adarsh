// ===================== UTILITIES =====================
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const scrollBehavior = prefersReducedMotion ? 'auto' : 'smooth';

function scrollToEl(el) {
    if (el) el.scrollIntoView({ behavior: scrollBehavior, block: 'start' });
}

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ===================== SINGLE SCROLL HANDLER =====================
// Progress bar + back-to-top + active nav link + navbar shadow all share one
// rAF-throttled listener instead of four separate ones.
const progressBar = document.getElementById('scroll-progress');
const backToTop = document.getElementById('back-to-top');
const navbarEl = document.querySelector('.navbar');
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-link');

function onScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (progressBar) {
        progressBar.style.width = (docHeight > 0 ? (scrollTop / docHeight) * 100 : 0) + '%';
    }
    if (backToTop) backToTop.classList.toggle('visible', scrollTop > 500);
    if (navbarEl) navbarEl.classList.toggle('scrolled', scrollTop > 50);

    let current = 'home';
    sections.forEach(section => {
        if (scrollTop >= section.offsetTop - 200) current = section.id;
    });
    navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
}

let scrollTicking = false;
window.addEventListener('scroll', () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
        onScroll();
        scrollTicking = false;
    });
}, { passive: true });
onScroll();

if (backToTop) {
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: scrollBehavior });
    });
}

document.querySelectorAll('.clickable-stat').forEach(el => {
    const target = el.dataset.target;
    const jump = () => scrollToEl(document.getElementById(target));
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.addEventListener('click', jump);
    el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jump(); }
    });
});

// ===================== TYPING EFFECT =====================
const titles = [
    'Computer Science & Engineering',
    'AI & ML Enthusiast',
    'Full Stack Developer',
    'Cybersecurity Learner'
];
let titleIndex = 0, charIndex = 0, isDeleting = false;
const titleEl = document.querySelector('.hero-title');
const cursorEl = document.querySelector('.hero-cursor');

function typeEffect() {
    const current = titles[titleIndex];
    if (isDeleting) {
        titleEl.textContent = current.substring(0, charIndex--);
    } else {
        titleEl.textContent = current.substring(0, charIndex++);
    }

    if (!isDeleting && charIndex === current.length) {
        setTimeout(() => { isDeleting = true; }, 2000);
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        titleIndex = (titleIndex + 1) % titles.length;
    }
    setTimeout(typeEffect, isDeleting ? 40 : 80);
}

if (prefersReducedMotion) {
    titleEl.textContent = titles[0];
    if (cursorEl) cursorEl.style.display = 'none';
} else {
    typeEffect();
}

// ===================== COUNTER ANIMATION =====================
function animateCounters() {
    if (prefersReducedMotion) return;
    document.querySelectorAll('.stat-number').forEach(el => {
        const text = el.textContent;
        const target = parseInt(text);
        if (isNaN(target)) return;
        let current = 0;
        const increment = Math.ceil(target / 60);
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) { current = target; clearInterval(timer); }
            el.textContent = current + (text.includes('+') ? '+' : '');
        }, 20);
    });
}

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounters();
            observer.disconnect();
        }
    });
}, { threshold: 0.5 });
const statsSection = document.querySelector('.hero-stats');
if (statsSection) observer.observe(statsSection);

// ===================== 3D TILT ON PROFILE CARD =====================
const tiltCard = document.getElementById('tilt-card');
if (tiltCard && !prefersReducedMotion) {
    tiltCard.addEventListener('mousemove', (e) => {
        const rect = tiltCard.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = (y - centerY) / centerY * -8;
        const rotateY = (x - centerX) / centerX * 8;
        tiltCard.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02,1.02,1.02)`;
    });
    tiltCard.addEventListener('mouseleave', () => {
        tiltCard.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1,1,1)';
    });
}

// ===================== RIPPLE EFFECT =====================
document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
        if (prefersReducedMotion) return;
        const rect = this.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
        ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
        this.style.position = 'relative';
        this.style.overflow = 'hidden';
        this.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    });
});

// ===================== THEME TOGGLE =====================
// No-op until the 3D scene initialises, so the toggle never depends on Three.js loading.
let updateSceneColors = () => {};

const themeToggle = document.getElementById('themeToggle');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
const savedTheme = localStorage.getItem('theme');
let currentTheme = savedTheme || (prefersDark ? 'dark' : 'light');

function applyThemeClass(theme) {
    document.body.classList.remove('dark', 'light');
    document.body.classList.add(theme);
}

function updateThemeColor(theme) {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0c0f1a' : '#f5f0eb');
}

function setTheme(theme) {
    currentTheme = theme;
    applyThemeClass(theme);
    updateThemeColor(theme);
    try { localStorage.setItem('theme', theme); } catch (err) { /* storage blocked */ }
    themeToggle.querySelector('i').className = theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
    updateSceneColors(theme);
}

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        setTheme(currentTheme === 'dark' ? 'light' : 'dark');
    });
    applyThemeClass(currentTheme);
    updateThemeColor(currentTheme);
    themeToggle.querySelector('i').className = currentTheme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
}

// ===================== THREE.JS 3D SCENE =====================
// The whole scene lives in a function guarded by a try/catch so a blocked or
// slow CDN degrades to a plain background instead of killing every listener below.
function initThreeScene() {
    const container = document.getElementById('three-container');
    if (!container || !window.THREE) return;

    const canvasTarget = container;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    canvasTarget.appendChild(renderer.domElement);

    const mouse = { x: 0, y: 0 };
    let targetX = 0, targetY = 0;

    document.addEventListener('mousemove', (e) => {
        mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    // === PARTICLES ===
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = prefersReducedMotion ? 600 : (window.innerWidth < 768 ? 800 : 2000);
    const posArray = new Float32Array(particlesCount * 3);
    const colorsArray = new Float32Array(particlesCount * 3);

    const darkColors = [
        new THREE.Color('#059669'), new THREE.Color('#7c3aed'), new THREE.Color('#f59e0b')
    ];
    const lightColors = [
        new THREE.Color('#059669'), new THREE.Color('#7c3aed'), new THREE.Color('#d97706')
    ];

    function getThemeColors(theme) {
        return theme === 'dark' ? darkColors : lightColors;
    }

    for (let i = 0; i < particlesCount * 3; i += 3) {
        posArray[i] = (Math.random() - 0.5) * 20;
        posArray[i + 1] = (Math.random() - 0.5) * 20;
        posArray[i + 2] = (Math.random() - 0.5) * 20 - 5;
        const c = darkColors[Math.floor(Math.random() * 3)];
        colorsArray[i] = c.r;
        colorsArray[i + 1] = c.g;
        colorsArray[i + 2] = c.b;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colorsArray, 3));

    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.03, vertexColors: true, transparent: true, opacity: 0.8,
        blending: THREE.AdditiveBlending, sizeAttenuation: true,
    });

    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // === FLOATING GEOMETRIES ===
    const geometries = [];
    const geoConfigs = [
        { geo: new THREE.TorusGeometry(0.8, 0.3, 16, 32), pos: { x: 3, y: 2, z: -3 }, scale: 1 },
        { geo: new THREE.OctahedronGeometry(0.7), pos: { x: -3.5, y: -1.5, z: -4 }, scale: 1 },
        { geo: new THREE.TorusKnotGeometry(0.5, 0.2, 64, 8), pos: { x: 4, y: -2, z: -5 }, scale: 0.8 },
        { geo: new THREE.IcosahedronGeometry(0.6), pos: { x: -4, y: 3, z: -4 }, scale: 1 },
        { geo: new THREE.BoxGeometry(0.8, 0.8, 0.8), pos: { x: 5, y: -3, z: -6 }, scale: 1 },
        { geo: new THREE.ConeGeometry(0.6, 0.9, 6), pos: { x: -5, y: 4, z: -5 }, scale: 0.9 },
    ];

    const geoColors = ['#059669', '#7c3aed', '#f59e0b', '#059669', '#7c3aed', '#f59e0b'];

    geoConfigs.forEach((cfg, i) => {
        const mat = new THREE.MeshBasicMaterial({
            color: geoColors[i], transparent: true, opacity: 0.15, wireframe: true,
        });
        const mesh = new THREE.Mesh(cfg.geo, mat);
        mesh.position.set(cfg.pos.x, cfg.pos.y, cfg.pos.z);
        mesh.scale.set(cfg.scale, cfg.scale, cfg.scale);
        mesh.userData = {
            rotSpeed: { x: (Math.random() - 0.5) * 0.01, y: (Math.random() - 0.5) * 0.01 },
            floatOffset: Math.random() * Math.PI * 2,
            floatSpeed: 0.3 + Math.random() * 0.3,
            floatAmp: 0.3 + Math.random() * 0.3,
            initialY: cfg.pos.y,
        };
        scene.add(mesh);
        geometries.push(mesh);
    });

    // === RING ===
    const ringGeo = new THREE.TorusGeometry(1.8, 0.02, 16, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: '#059669', transparent: true, opacity: 0.2 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(0, 0, -4);
    ring.rotation.x = Math.PI / 3;
    scene.add(ring);

    camera.position.z = 6;

    updateSceneColors = function (theme) {
        const cols = getThemeColors(theme);
        const colorAttr = particlesGeometry.attributes.color;
        const array = colorAttr.array;
        for (let i = 0; i < particlesCount * 3; i += 3) {
            const c = cols[Math.floor(Math.random() * 3)];
            array[i] = c.r;
            array[i + 1] = c.g;
            array[i + 2] = c.b;
        }
        colorAttr.needsUpdate = true;

        const opacity = theme === 'dark' ? 0.15 : 0.25;
        geometries.forEach(m => { m.material.opacity = opacity; });
        ringMat.opacity = opacity;
    };

    // Sync Three.js colors with current theme
    updateSceneColors(currentTheme);

    // === ANIMATION LOOP ===
    function animate() {
        if (!prefersReducedMotion) requestAnimationFrame(animate);

        targetX += (mouse.x - targetX) * 0.05;
        targetY += (mouse.y - targetY) * 0.05;

        particlesMesh.rotation.x += 0.0001;
        particlesMesh.rotation.y += 0.0002;
        particlesMesh.rotation.x += targetY * 0.0005;
        particlesMesh.rotation.y += targetX * 0.0005;

        const time = Date.now() * 0.001;
        geometries.forEach((mesh) => {
            mesh.rotation.x += mesh.userData.rotSpeed.x;
            mesh.rotation.y += mesh.userData.rotSpeed.y;
            mesh.position.y = mesh.userData.initialY + Math.sin(time * mesh.userData.floatSpeed + mesh.userData.floatOffset) * mesh.userData.floatAmp;
        });

        ring.rotation.x = Math.PI / 3 + Math.sin(time * 0.2) * 0.1;
        ring.rotation.z += 0.003;

        camera.position.x += (targetX * 0.3 - camera.position.x) * 0.02;
        camera.position.y += (targetY * 0.3 - camera.position.y) * 0.02;
        camera.lookAt(0, 0, -2);

        renderer.render(scene, camera);
    }

    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

if (window.THREE) {
    try {
        initThreeScene();
    } catch (err) {
        console.warn('3D background disabled:', err);
    }
} else {
    console.warn('Three.js did not load - showing plain background.');
}

// ===================== PROJECT DATA =====================
// Replace each `link` with the project's direct repo URL once published.
const githubRepos = 'https://github.com/ADARSH-VISHWAKARMA91?tab=repositories';

const projects = [
    {
        id: 0, letter: 'A',
        name: 'Skin Disease Detection System (SkinSight)',
        tech: 'Python, TensorFlow, MobileNetV2, FastAPI, HTML, CSS, JavaScript',
        description: 'Developed a deep learning-based web application to classify skin diseases from uploaded images and provide prediction confidence, disease information, and precautionary recommendations.',
        details: [
            'Built the image classifier with TensorFlow and MobileNetV2',
            'Created a FastAPI backend to serve predictions',
            'Built the web interface with HTML, CSS and JavaScript for image uploads',
            'Displayed prediction confidence along with disease information',
            'Provided precautionary recommendations for the predicted condition'
        ],
        link: githubRepos,
        demo: 'https://dermai-fbdl.onrender.com/'
    },
    {
        id: 1, letter: 'B',
        name: 'Face Recognition Attendance System',
        tech: 'Python, OpenCV, Face Recognition, NumPy',
        description: 'Developed an automated attendance system using facial recognition to identify individuals and record attendance, reducing manual attendance tracking.',
        details: [
            'Built an automated attendance workflow using facial recognition',
            'Used OpenCV and the Face Recognition library to identify individuals',
            'Recorded attendance automatically after identification',
            'Used NumPy for image array processing'
        ],
        link: githubRepos
    },
    {
        id: 2, letter: 'C',
        name: 'Fake News Detection System',
        tech: 'Python, Scikit-learn, NLP, Pandas, TF-IDF',
        description: 'Developed a machine learning-based application to classify news articles as real or fake using natural language processing and text classification techniques.',
        details: [
            'Used NLP techniques to preprocess article text',
            'Applied TF-IDF for text feature extraction',
            'Trained a text classifier with Scikit-learn',
            'Classified news articles as real or fake',
            'Used Pandas for data handling and preparation'
        ],
        link: githubRepos
    },
    {
        id: 3, letter: 'D',
        name: 'AI-Powered Urban Emergency Intelligence System',
        tech: 'Python, Machine Learning, Scikit-learn, OpenStreetMap, FastAPI',
        description: 'Developing an AI-driven system for early disaster risk prediction, dynamic resource allocation, and emergency response optimization for urban disasters.',
        details: [
            'Ongoing: exploring early disaster risk prediction with machine learning',
            'Ongoing: working on dynamic resource allocation for urban disasters',
            'Ongoing: studying emergency response optimization approaches',
            'Using OpenStreetMap data for geographic context',
            'Planning a FastAPI service to expose predictions'
        ],
        link: githubRepos
    }
];

// ===================== CERTIFICATE DATA =====================
// Real certificates live in ./certificates (rendered from the PDFs in Desktop\certificates).
// Index order must match the cards in the Certifications section of the HTML.
const certificates = [
    {
        name: 'Tech Edge Internship — AI/ML',
        org: 'TIH, IIT Guwahati · 2026',
        img: 'certificates/iitg-internship.jpg'
    },
    {
        name: 'Geodata Processing using Python and ML',
        org: 'ISRO / IIRS · 2026',
        img: 'certificates/isro-geodata.jpg',
        verify: 'https://isrolms.iirs.gov.in/mod/customcert/verify_certificate.php'
    },
    {
        name: 'Summer Internship & Technical Training',
        org: 'India Space Lab · 2026',
        img: 'certificates/india-space-lab.jpg'
    },
    {
        name: 'IICT Internship — Fake News & Phishing Detection',
        org: 'IICT · 2026',
        img: 'certificates/iict-internship.jpg'
    },
    {
        name: 'IICT Certificate',
        org: 'IICT · 2026',
        img: 'certificates/iict-certificate.jpg'
    },
    {
        name: 'Cyber Security Essential Skills Assessment',
        org: 'NIELIT Kohima · 2025',
        img: 'certificates/nielit-cybersecurity.jpg'
    }
];

// ===================== MODAL HELPERS =====================
// Keeps modal state in one place: scroll lock, focus restore, Escape to close.
const modalState = { open: null, lastFocused: null };

function openModal(modal) {
    if (!modal) return;
    modalState.lastFocused = document.activeElement;
    modal.style.display = 'block';
    modal.setAttribute('aria-hidden', 'false');
    modalState.open = modal;
    document.body.style.overflow = 'hidden';
    // Focus the dialog itself (no ring) so keyboard users start inside it.
    const surface = modal.querySelector('.modal-content') || modal;
    if (!surface.hasAttribute('tabindex')) surface.setAttribute('tabindex', '-1');
    surface.focus({ preventScroll: true });
}

function closeActiveModal() {
    const modal = modalState.open;
    if (!modal) return;
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
    modalState.open = null;
    document.body.style.overflow = '';
    if (modalState.lastFocused && modalState.lastFocused.focus) {
        modalState.lastFocused.focus();
    }
    modalState.lastFocused = null;
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeActiveModal();
        return;
    }

    // Keep Tab inside the open dialog.
    if (e.key === 'Tab' && modalState.open) {
        const focusable = modalState.open.querySelectorAll('a[href], button, input, textarea, [tabindex]:not([tabindex="-1"])');
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    }
});

// Close buttons are spans in the markup - make them keyboard operable.
document.querySelectorAll('.close').forEach(btn => {
    btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            closeActiveModal();
        }
    });
});

function viewCert(index) {
    const cert = certificates[index];
    if (!cert) return;
    document.getElementById('certModalTitle').textContent = cert.name;
    document.getElementById('certModalOrg').textContent = cert.org;
    const img = document.getElementById('certModalImg');
    img.src = cert.img;
    img.alt = cert.name + ' certificate';
    const link = document.getElementById('certModalLink');
    if (link) link.href = cert.img;
    const verify = document.getElementById('certVerify');
    if (verify) {
        if (cert.verify) {
            verify.href = cert.verify;
            verify.hidden = false;
        } else {
            verify.hidden = true;
            verify.removeAttribute('href');
        }
    }
    openModal(document.getElementById('certModal'));
}

function closeCertModal() {
    closeActiveModal();
}

// ===================== PROJECT MODAL =====================
function viewProject(projectId) {
    const project = projects[projectId];
    if (!project) return;

    document.getElementById('modalTitle').textContent = `${project.letter}. ${project.name}`;
    document.getElementById('modalTech').textContent = `Technologies: ${project.tech}`;
    document.getElementById('modalDescription').textContent = project.description;

    const detailsList = document.getElementById('modalDetails');
    detailsList.innerHTML = '';
    project.details.forEach(detail => {
        const li = document.createElement('li');
        li.textContent = detail;
        detailsList.appendChild(li);
    });

    const modalLink = document.getElementById('modalLink');
    if (modalLink) modalLink.href = project.link || githubRepos;

    const demoLink = document.getElementById('modalDemo');
    const demoNote = document.getElementById('demoNote');
    if (demoLink) {
        if (project.demo) {
            demoLink.href = project.demo;
            demoLink.hidden = false;
            if (demoNote) demoNote.hidden = false;
        } else {
            demoLink.hidden = true;
            demoLink.removeAttribute('href');
            if (demoNote) demoNote.hidden = true;
        }
    }

    openModal(document.getElementById('projectModal'));
}

function closeModal() {
    closeActiveModal();
}

window.addEventListener('click', function (event) {
    if (event.target.classList && event.target.classList.contains('modal')) {
        closeActiveModal();
    }
});

// Cards are divs with inline onclick - make them keyboard accessible too.
document.querySelectorAll('.project-card').forEach((card, i) => {
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            viewProject(i);
        }
    });
});

document.querySelectorAll('.cert-item').forEach((item, i) => {
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');
    item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            viewCert(i);
        }
    });
});

// ===================== HAMBURGER MENU =====================
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navLinks');
const navClose = document.getElementById('navClose');

function closeNav() {
    hamburger.classList.remove('active');
    navMenu.classList.remove('active');
}

if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    if (navClose) navClose.addEventListener('click', closeNav);

    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', closeNav);
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.nav-container') && navMenu.classList.contains('active')) {
            closeNav();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navMenu.classList.contains('active')) closeNav();
    });
}

// ===================== AOS INIT =====================
if (window.AOS) {
    AOS.init({
        once: true,
        offset: 100,
        duration: prefersReducedMotion ? 0 : 800,
        easing: 'ease-out-cubic',
    });
} else {
    // aos.css hides [data-aos] elements until AOS animates them in. If the
    // AOS script fails to load, strip the attributes so content stays visible.
    document.querySelectorAll('[data-aos]').forEach(el => {
        el.removeAttribute('data-aos');
        el.classList.remove('aos-init', 'aos-animate');
    });
}

// ===================== CONTACT FORM =====================
// Free, no-signup form backend: FormSubmit. On first use, check your inbox and
// click its confirmation link. Local file:// previews use the email fallback.
const contactEmail = 'vishwakarmaadarsh897@gmail.com';
const FORM_ENDPOINT = `https://formsubmit.co/ajax/${contactEmail}`;

const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const formMessage = document.getElementById('formMessage');
        const submitBtn = document.getElementById('submitBtn');
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const message = document.getElementById('message').value.trim();

        const showMessage = (type, html) => {
            formMessage.className = 'form-message ' + type;
            formMessage.innerHTML = html;
            formMessage.style.display = 'block';
        };

        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
        if (!name || !emailOk || !message) {
            showMessage('error', '<i class="fas fa-exclamation-circle"></i> Please enter your name, a valid email, and a message.');
            return;
        }

        const subject = encodeURIComponent(`Portfolio message from ${name}`);
        const body = encodeURIComponent(
            `Name: ${name}\nEmail: ${email}\n\n${message}`
        );
        const mailto = `mailto:${contactEmail}?subject=${subject}&body=${body}`;

        // Keep redirect target in sync with the actual deployed domain.
        const nextField = document.getElementById('formNext');
        if (nextField && window.location.origin && window.location.origin !== 'null') {
            nextField.value = window.location.origin + '/thanks.html';
        }

        // Local preview: no backend call, open the email app instead.
        if (window.location.protocol === 'file:') {
            showMessage('success', `<i class="fas fa-check-circle"></i> Your email app should open with the message ready to send. If it does not, <a href="${mailto}">click here to email ${contactEmail}</a>.`);
            window.location.href = mailto;
            contactForm.reset();
            setTimeout(() => { formMessage.style.display = 'none'; }, 10000);
            return;
        }

        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        formMessage.style.display = 'none';

        fetch(FORM_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({
                _subject: 'New message from portfolio',
                name: name,
                email: email,
                message: message
            })
        })
            .then(async (res) => {
                if (!res.ok) throw new Error('Form service returned ' + res.status);
                let data = {};
                try { data = await res.json(); } catch (e) { /* older responses may be plain text */ }
                if (data.success !== undefined && data.success !== 'true') {
                    throw new Error(data.message || 'Form not activated yet');
                }
                showMessage('success', '<i class="fas fa-check-circle"></i> Message sent — thanks for reaching out!');
                contactForm.reset();
                setTimeout(() => { formMessage.style.display = 'none'; }, 8000);
            })
            .catch(() => {
                showMessage('error', `<i class="fas fa-exclamation-circle"></i> Could not send right now. Please <a href="${mailto}">email ${contactEmail}</a> instead.`);
            })
            .finally(() => {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
            });
    });
}
