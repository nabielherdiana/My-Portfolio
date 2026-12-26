const root = document.documentElement;
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
const wide = window.matchMedia('(min-width: 900px) and (min-height: 620px)');
const clamp = (value) => Math.min(1, Math.max(0, value));

const menuButton = document.getElementById('menu-toggle');
const setMenu = (open) => {
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.textContent = open ? 'Close' : 'Menu';
    root.classList.toggle('menu-open', open);
};
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
document.getElementById('site-nav').addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && root.classList.contains('menu-open')) {
        setMenu(false);
        menuButton.focus();
    }
});

const copyButton = document.getElementById('copy-email');
const copyStatus = document.getElementById('copy-status');
copyButton.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(copyButton.dataset.email);
        copyStatus.textContent = 'Address copied.';
    } catch {
        copyStatus.textContent = 'Copying is blocked in this browser. Select the address instead.';
    }
});

const seen = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        seen.unobserve(entry.target);
    });
}, { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('.reveal, .unveil, .title, .bars').forEach((el) => seen.observe(el));

const statement = document.getElementById('statement');
statement.innerHTML = statement.textContent.trim().split(/\s+/).map((word) => `<span>${word}</span>`).join(' ');
const words = Array.from(statement.children);

const hero = document.querySelector('.hero');
const cards = Array.from(document.querySelectorAll('.card'));
const drawings = Array.from(document.querySelectorAll('.zigzag:not(.hero .zigzag)'));
const gallery = document.querySelector('.gallery');
const windowEl = gallery.querySelector('.gallery-window');
const strip = gallery.querySelector('.strip');
let travel = 0;

const measure = () => {
    const pinned = wide.matches && !calm.matches;
    root.classList.toggle('pinned', pinned);
    windowEl.tabIndex = pinned ? -1 : 0;
    strip.style.transform = '';
    travel = pinned ? strip.scrollWidth - window.innerWidth : 0;
    gallery.style.height = pinned ? `${travel + window.innerHeight}px` : '';
    if (pinned) windowEl.scrollLeft = 0;
    // A card taller than the screen sticks later, so its last lines can be read first.
    cards.forEach((card) => card.style.setProperty('--stick', `${Math.min(84, window.innerHeight - card.offsetHeight - 12)}px`));
    paint();
};

const paint = () => {
    const height = window.innerHeight;
    if (calm.matches) {
        words.forEach((word) => word.classList.add('lit'));
        hero.style.removeProperty('--p');
        cards.forEach((card) => card.style.removeProperty('--under'));
        return;
    }

    hero.style.setProperty('--p', clamp(window.scrollY / hero.offsetHeight).toFixed(4));

    const box = statement.getBoundingClientRect();
    const lit = clamp((height * 0.85 - box.top) / (height * 0.35 + box.height)) * words.length;
    words.forEach((word, i) => word.classList.toggle('lit', i < lit));

    drawings.forEach((svg) => {
        const area = svg.getBoundingClientRect();
        svg.style.setProperty('--draw', clamp((height - area.top) / (area.height + height * 0.3)).toFixed(4));
    });

    if (root.classList.contains('pinned')) {
        cards.forEach((card, i) => {
            const next = cards[i + 1];
            const under = next ? clamp(1 - (next.getBoundingClientRect().top - 90) / height) : 0;
            card.style.setProperty('--under', under.toFixed(4));
        });
        const progress = clamp(-gallery.getBoundingClientRect().top / Math.max(1, travel));
        strip.style.transform = `translate3d(${(-progress * travel).toFixed(1)}px, 0, 0)`;
    }
};

// A pinned strip cannot scroll itself, so keyboard focus moves the page to the matching point.
strip.addEventListener('focusin', (event) => {
    if (!root.classList.contains('pinned')) return;
    windowEl.scrollLeft = 0;
    const item = event.target.closest('li');
    const target = Math.min(travel, Math.max(0, item.offsetLeft - window.innerWidth / 3));
    window.scrollTo({ top: gallery.getBoundingClientRect().top + window.scrollY + target, behavior: 'instant' });
});

let queued = false;
window.addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
        queued = false;
        paint();
    });
}, { passive: true });

if (window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (event) => {
        if (calm.matches) return;
        hero.style.setProperty('--mx', (event.clientX / window.innerWidth - 0.5).toFixed(3));
        hero.style.setProperty('--my', (event.clientY / window.innerHeight - 0.5).toFixed(3));
    });
}

window.addEventListener('resize', measure);
window.addEventListener('load', measure);
calm.addEventListener('change', measure);
measure();
