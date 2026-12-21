document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initHeaderScroll();
    initScrollProgress();
    initScrollReveal();
    initMobileNav();
    initActiveNav();
    initExperienceTabs();
    initProjectFilters();
    initCopyEmail();
});

function initThemeToggle() {
    const btn = document.getElementById('theme-toggle');
    const label = document.getElementById('theme-label');
    if (!btn || !label) return;

    const stored = localStorage.getItem('portfolio_theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    let theme = stored || (prefersDark ? 'dark' : 'light');

    const applyTheme = (next) => {
        document.documentElement.setAttribute('data-theme', next);
        const isDark = next === 'dark';
        btn.setAttribute('aria-pressed', String(isDark));
        label.textContent = isDark ? 'Light' : 'Dark';
    };

    applyTheme(theme);

    btn.addEventListener('click', () => {
        theme = theme === 'dark' ? 'light' : 'dark';
        localStorage.setItem('portfolio_theme', theme);
        applyTheme(theme);
    });
}

function initHeaderScroll() {
    const header = document.getElementById('site-header');
    if (!header) return;

    const onScroll = () => {
        header.classList.toggle('scrolled', window.scrollY > 12);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
}

function initScrollProgress() {
    const bar = document.getElementById('scroll-progress');
    if (!bar) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let ticking = false;

    const update = () => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
        bar.style.transform = `scaleX(${progress})`;
        ticking = false;
    };

    update();
    window.addEventListener('scroll', () => {
        if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(update);
        }
    }, { passive: true });
}

function initScrollReveal() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const targets = document.querySelectorAll(
        '.section-head, .about-layout, .skills-block, .ledger-item, .project-card, .pub-entry, .cert-group, .contact-layout'
    );
    if (targets.length === 0) return;

    document.documentElement.classList.add('js-motion');

    // Stagger only sibling cards within the same parent grid or list, capped to stay crisp.
    const parentCounts = new WeakMap();
    targets.forEach((el) => {
        el.setAttribute('data-reveal', '');
        const parent = el.parentElement;
        if (parent && (el.classList.contains('project-card') || el.classList.contains('cert-group'))) {
            const idx = parentCounts.get(parent) || 0;
            parentCounts.set(parent, idx + 1);
            const delay = Math.min(idx % 3, 2) * 60;
            if (delay > 0) el.style.setProperty('--reveal-delay', `${delay}ms`);
        }
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
        });
    }, {
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.05
    });

    targets.forEach((el) => observer.observe(el));
}

function initMobileNav() {
    const toggle = document.getElementById('nav-toggle');
    const menu = document.getElementById('nav-menu');
    if (!toggle || !menu) return;

    const toggleText = toggle.querySelector('.nav-toggle-text');

    const closeMenu = () => {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open navigation menu');
        if (toggleText) toggleText.textContent = 'Menu';
        document.body.style.overflow = '';
    };

    toggle.addEventListener('click', () => {
        const isOpen = menu.classList.toggle('open');
        toggle.setAttribute('aria-expanded', String(isOpen));
        toggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
        if (toggleText) toggleText.textContent = isOpen ? 'Close' : 'Menu';
        document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menu.classList.contains('open')) {
            closeMenu();
            toggle.focus();
        }
    });
}

function initActiveNav() {
    const links = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
    const sections = links
        .map(link => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const id = `#${entry.target.id}`;
            links.forEach(link => {
                link.classList.toggle('active', link.getAttribute('href') === id);
            });
        });
    }, {
        rootMargin: '-30% 0px -60% 0px',
        threshold: 0
    });

    sections.forEach(section => observer.observe(section));
}

function initExperienceTabs() {
    const buttons = document.querySelectorAll('[data-exp-tab]');
    const panels = {
        work: document.getElementById('exp-work'),
        org: document.getElementById('exp-org')
    };

    if (buttons.length === 0) return;

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.expTab;

            buttons.forEach(b => {
                const isSelected = b === btn;
                b.classList.toggle('active', isSelected);
                b.setAttribute('aria-selected', String(isSelected));
            });

            Object.entries(panels).forEach(([key, panel]) => {
                if (!panel) return;
                const show = key === target;
                panel.hidden = !show;
                panel.classList.toggle('active', show);
                if (show) {
                    panel.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('is-visible'));
                    panel.classList.remove('is-switching');
                    void panel.offsetWidth;
                    panel.classList.add('is-switching');
                }
            });
        });
    });
}

function initProjectFilters() {
    const buttons = document.querySelectorAll('[data-filter]');
    const cards = document.querySelectorAll('#projects-grid .project-card');
    const status = document.getElementById('projects-status');
    if (buttons.length === 0 || cards.length === 0) return;

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;
            let visibleCount = 0;

            buttons.forEach(b => {
                const isActive = b === btn;
                b.classList.toggle('active', isActive);
                b.setAttribute('aria-pressed', String(isActive));
            });

            cards.forEach(card => {
                const match = filter === 'all' || card.dataset.category === filter;
                card.classList.toggle('is-hidden', !match);
                if (match) {
                    visibleCount += 1;
                    card.classList.add('is-visible');
                    card.classList.remove('is-entering');
                    void card.offsetWidth;
                    card.classList.add('is-entering');
                }
            });

            if (status) {
                status.textContent = `Showing ${visibleCount} project${visibleCount === 1 ? '' : 's'}.`;
            }
        });
    });
}

function initCopyEmail() {
    const btn = document.getElementById('copy-email');
    const status = document.getElementById('copy-status');
    if (!btn) return;

    btn.addEventListener('click', async () => {
        const email = btn.dataset.email || 'nabielah41@gmail.com';
        try {
            await navigator.clipboard.writeText(email);
            btn.textContent = 'Copied';
            btn.classList.add('copied');
            if (status) status.textContent = `${email} copied to clipboard.`;
            setTimeout(() => {
                btn.textContent = 'Copy email';
                btn.classList.remove('copied');
            }, 2000);
        } catch {
            if (status) status.textContent = `Copy unavailable; opening mail client for ${email}.`;
            window.location.href = `mailto:${email}`;
        }
    });
}
