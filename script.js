document.addEventListener('DOMContentLoaded', () => {
    initHeaderScroll();
    initMobileNav();
    initActiveNav();
    initExperienceTabs();
    initProjectFilters();
    initCopyEmail();
});

function initHeaderScroll() {
    const header = document.getElementById('site-header');
    if (!header) return;

    const onScroll = () => {
        header.classList.toggle('scrolled', window.scrollY > 12);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
}

function initMobileNav() {
    const toggle = document.getElementById('nav-toggle');
    const menu = document.getElementById('nav-menu');
    if (!toggle || !menu) return;

    const closeMenu = () => {
        toggle.classList.remove('active');
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    };

    toggle.addEventListener('click', () => {
        const isOpen = menu.classList.toggle('open');
        toggle.classList.toggle('active', isOpen);
        toggle.setAttribute('aria-expanded', String(isOpen));
        document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menu.classList.contains('open')) {
            closeMenu();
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
            });
        });
    });
}

function initProjectFilters() {
    const buttons = document.querySelectorAll('[data-filter]');
    const cards = document.querySelectorAll('#projects-grid .project-card');
    if (buttons.length === 0 || cards.length === 0) return;

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;

            buttons.forEach(b => b.classList.toggle('active', b === btn));

            cards.forEach(card => {
                const match = filter === 'all' || card.dataset.category === filter;
                card.classList.toggle('is-hidden', !match);
            });
        });
    });
}

function initCopyEmail() {
    const btn = document.getElementById('copy-email');
    if (!btn) return;

    btn.addEventListener('click', async () => {
        const email = btn.dataset.email || 'nabielah41@gmail.com';
        try {
            await navigator.clipboard.writeText(email);
            btn.textContent = 'Copied!';
            btn.classList.add('copied');
            setTimeout(() => {
                btn.textContent = 'Copy email';
                btn.classList.remove('copied');
            }, 2000);
        } catch {
            window.location.href = `mailto:${email}`;
        }
    });
}
