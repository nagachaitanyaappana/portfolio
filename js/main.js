// Mobile Navigation Toggle
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
const navLinks = document.querySelectorAll('.nav__link');

if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
        const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
        navToggle.setAttribute('aria-expanded', !isExpanded);
        navMenu.classList.toggle('active');
    });
    
    // Close menu when clicking on a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navToggle.setAttribute('aria-expanded', 'false');
            navMenu.classList.remove('active');
        });
    });
}

// Update copyright year
const yearSpan = document.getElementById('year');
if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear().toString();
}

// Smooth scroll offset for fixed header (additional safety)
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            const header = document.querySelector('.site-header');
            const headerHeight = window.matchMedia('(max-width: 820px)').matches ? (header?.offsetHeight || 0) : 0;
            const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - headerHeight;
            const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

            e.preventDefault();
            window.scrollTo({
                top: targetPosition,
                behavior: prefersReducedMotion ? 'auto' : 'smooth'
            });
        }
    });
});

// Highlight the nav link of the section currently in view
const sectionLinks = Array.from(navLinks).filter(l => l.getAttribute('href')?.startsWith('#'));
const linkById = new Map(sectionLinks.map(l => [l.getAttribute('href').slice(1), l]));
if ('IntersectionObserver' in window && linkById.size) {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            sectionLinks.forEach(l => l.classList.remove('is-active'));
            linkById.get(entry.target.id)?.classList.add('is-active');
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    linkById.forEach((_, id) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
    });
}

// Profile photo: shows assets/profile.jpg or assets/profile.png if present,
// otherwise the initials placeholder stays in place.
const avatar = document.getElementById('avatar');
if (avatar) {
    const photoSources = ['assets/profile.jpg', 'assets/profile.png'];
    const tryPhoto = index => {
        if (index >= photoSources.length) return;
        const img = new Image();
        img.alt = 'Photo of Appana Naga Chaitanya';
        img.onload = () => avatar.replaceChildren(img);
        img.onerror = () => tryPhoto(index + 1);
        img.src = photoSources[index];
    };
    tryPhoto(0);
}

 
// Interactive project browser: search, category filters, and progressive reveal.
const projectGrid = document.getElementById('projectsGrid');
if (projectGrid) {
    const cards = Array.from(projectGrid.querySelectorAll('.project-card'));
    const search = document.getElementById('projectSearch');
    const filterButtons = Array.from(document.querySelectorAll('.filter-chip'));
    const moreWrap = document.createElement('div');
    moreWrap.className = 'project-more';
    const moreButton = document.createElement('button');
    moreButton.type = 'button';
    moreButton.textContent = 'Show all projects';
    moreWrap.append(moreButton);
    projectGrid.after(moreWrap);
    let activeFilter = 'all';
    let expanded = false;
    const matches = card => {
        const text = card.textContent.toLowerCase();
        const query = (search?.value || '').trim().toLowerCase();
        const categoryMatch = activeFilter === 'all' ||
            (activeFilter === 'java' && /java|spring boot/.test(text)) ||
            (activeFilter === 'web' && /html|css|javascript|web|jsp|bootstrap/.test(text)) ||
            (activeFilter === 'python' && /python|pyqt|curses/.test(text)) ||
            (activeFilter === 'concept' && /concept|planned|local-first|lan sync/.test(text));
        return categoryMatch && (!query || text.includes(query));
    };
    const render = () => {
        const visible = cards.filter(matches);
        cards.forEach(card => {
            const show = visible.includes(card);
            card.hidden = !show || (!expanded && visible.indexOf(card) >= 4);
        });
        moreWrap.hidden = visible.length <= 4;
        moreButton.textContent = expanded ? 'Show fewer projects' : 'Show all ' + visible.length + ' projects';
    };
    filterButtons.forEach(button => button.addEventListener('click', () => {
        activeFilter = button.dataset.filter || 'all';
        filterButtons.forEach(item => item.classList.toggle('is-active', item === button));
        expanded = false;
        render();
    }));
    search?.addEventListener('input', () => { expanded = false; render(); });
    moreButton.addEventListener('click', () => { expanded = !expanded; render(); });
    render();
}

// Subtle scroll-in motion, respecting reduced-motion preferences.
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08 });
    document.querySelectorAll('.section__header, .about__content, .skill-group, .project-card, .experience-card, .timeline-item, .exploring-card, .github-card, .contact__content').forEach((element, index) => {
        element.classList.add('reveal');
        element.style.transitionDelay = (Math.min(index % 5, 4) * 55) + 'ms';
        revealObserver.observe(element);
    });
}
