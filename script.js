document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initPortraitSkeleton();
    initHeaderScroll();
    initScrollProgress();
    initScrollReveal();
    initMobileNav();
    initActiveNav();
    initExperienceTabs();
    initProjectFilters();
    initCopyEmail();
});

const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function initPortraitSkeleton() {
    const frame = document.querySelector('.portrait-frame');
    const img = frame ? frame.querySelector('img') : null;
    if (!frame || !img) return;

    if (img.complete && img.naturalWidth > 0) return;

    frame.classList.add('is-loading');
    frame.setAttribute('aria-busy', 'true');

    const finish = () => {
        frame.classList.remove('is-loading');
        frame.removeAttribute('aria-busy');
    };

    img.addEventListener('load', finish, { once: true });
    img.addEventListener('error', finish, { once: true });
}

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
    if (!bar || prefersReducedMotion()) return;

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
    if (prefersReducedMotion()) return;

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

function createSkeletonCard() {
    const card = document.createElement('div');
    card.className = 'skeleton-card';
    card.setAttribute('aria-hidden', 'true');
    card.innerHTML = `
        <span class="skeleton-line sm"></span>
        <span class="skeleton-line title"></span>
        <div class="skeleton-stack">
            <span class="skeleton-line full"></span>
            <span class="skeleton-line mid"></span>
        </div>
    `;
    return card;
}

function createSkeletonRow() {
    const row = document.createElement('li');
    row.className = 'skeleton-row';
    row.setAttribute('aria-hidden', 'true');
    row.innerHTML = `
        <span class="skeleton-line sm"></span>
        <div class="skeleton-stack">
            <span class="skeleton-line title"></span>
            <span class="skeleton-line full"></span>
            <span class="skeleton-line mid"></span>
        </div>
    `;
    return row;
}

function initExperienceTabs() {
    const buttons = document.querySelectorAll('[data-exp-tab]');
    const panels = {
        work: document.getElementById('exp-work'),
        org: document.getElementById('exp-org')
    };

    if (buttons.length === 0) return;

    let activeTimer = null;

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.classList.contains('active')) return;
            const target = btn.dataset.expTab;

            buttons.forEach(b => {
                const isSelected = b === btn;
                b.classList.toggle('active', isSelected);
                b.setAttribute('aria-selected', String(isSelected));
            });

            if (activeTimer) {
                clearTimeout(activeTimer);
                activeTimer = null;
            }

            Object.entries(panels).forEach(([key, panel]) => {
                if (!panel) return;
                const show = key === target;
                panel.hidden = !show;
                panel.classList.toggle('active', show);
                panel.querySelectorAll('.skeleton-row').forEach(el => el.remove());

                if (!show) return;

                const ledger = panel.querySelector('.ledger');
                const items = panel.querySelectorAll('.ledger-item');

                if (prefersReducedMotion() || !ledger) {
                    items.forEach(el => {
                        el.hidden = false;
                        el.classList.add('is-visible');
                    });
                    return;
                }

                panel.setAttribute('aria-busy', 'true');
                items.forEach(el => { el.hidden = true; });

                const skeletons = [createSkeletonRow(), createSkeletonRow(), createSkeletonRow()];
                skeletons.forEach(s => ledger.appendChild(s));

                activeTimer = setTimeout(() => {
                    skeletons.forEach(s => s.remove());
                    items.forEach(el => {
                        el.hidden = false;
                        el.classList.add('is-visible');
                    });
                    panel.removeAttribute('aria-busy');
                    panel.classList.remove('is-switching');
                    void panel.offsetWidth;
                    panel.classList.add('is-switching');
                    activeTimer = null;
                }, 200);
            });
        });
    });
}

function initProjectFilters() {
    const buttons = document.querySelectorAll('[data-filter]');
    const grid = document.getElementById('projects-grid');
    const cards = document.querySelectorAll('#projects-grid .project-card');
    const status = document.getElementById('projects-status');
    if (buttons.length === 0 || cards.length === 0 || !grid) return;

    let filterTimer = null;

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.classList.contains('active')) return;
            const filter = btn.dataset.filter;

            buttons.forEach(b => {
                const isActive = b === btn;
                b.classList.toggle('active', isActive);
                b.setAttribute('aria-pressed', String(isActive));
            });

            if (filterTimer) {
                clearTimeout(filterTimer);
                filterTimer = null;
            }

            grid.querySelectorAll('.skeleton-card').forEach(el => el.remove());

            const matchingCards = Array.from(cards).filter(
                card => filter === 'all' || card.dataset.category === filter
            );

            const revealMatches = () => {
                cards.forEach(card => {
                    const match = matchingCards.includes(card);
                    card.classList.toggle('is-hidden', !match);
                    if (match) {
                        card.classList.add('is-visible');
                        card.classList.remove('is-entering');
                        void card.offsetWidth;
                        card.classList.add('is-entering');
                    }
                });
                grid.removeAttribute('aria-busy');
                if (status) {
                    status.textContent = `Showing ${matchingCards.length} project${matchingCards.length === 1 ? '' : 's'}.`;
                }
            };

            if (prefersReducedMotion()) {
                revealMatches();
                return;
            }

            grid.setAttribute('aria-busy', 'true');
            if (status) status.textContent = `Loading ${btn.textContent.trim()} projects...`;

            cards.forEach(card => card.classList.add('is-hidden'));

            const skeletonCount = Math.min(matchingCards.length, 3);
            const skeletons = Array.from({ length: skeletonCount }, () => createSkeletonCard());
            skeletons.forEach(s => grid.appendChild(s));

            filterTimer = setTimeout(() => {
                skeletons.forEach(s => s.remove());
                revealMatches();
                filterTimer = null;
            }, 200);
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
