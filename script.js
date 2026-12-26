const root = document.documentElement;
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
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
}, { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.reveal, .title').forEach((el) => seen.observe(el));

// Heat cells appear month by month, so each cell needs its column number.
document.querySelectorAll('.heat tr').forEach((row) => {
    row.querySelectorAll('td').forEach((cell, i) => cell.style.setProperty('--c', i));
});

// Images show a placeholder until they arrive or fail.
const settled = (img) => new Promise((resolve) => {
    if (img.complete) return resolve();
    img.classList.add('loading');
    const finish = () => {
        img.classList.remove('loading');
        resolve();
    };
    img.addEventListener('load', finish, { once: true });
    img.addEventListener('error', finish, { once: true });
});
const pictures = Array.from(document.images, settled);

// The opening screen waits for fonts and the portrait, never longer than three seconds.
if (root.classList.contains('intro-on')) {
    const intro = document.querySelector('.intro');
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const tasks = [document.fonts.ready, pictures[0], wait(450), wait(1000)];
    let ready = 0;
    tasks.forEach((task) => task.then(() => {
        ready += 1;
        intro.style.setProperty('--load', ready / tasks.length);
    }));
    let closed = false;
    const close = () => {
        if (closed) return;
        closed = true;
        intro.classList.add('done');
        try { sessionStorage.setItem('intro', 'seen'); } catch {}
        setTimeout(() => root.classList.add('intro-play'), 200);
        setTimeout(() => root.classList.remove('intro-on', 'intro-play'), 720);
    };
    Promise.race([Promise.all(tasks).then(() => wait(350)), wait(3000)]).then(close);
    ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach((type) => window.addEventListener(type, close, { once: true, passive: true }));
}

const hero = document.querySelector('.hero');
const drawings = ['#papers', '#contact'].map((id) => document.querySelector(`${id} .zigzag`));

const paint = () => {
    if (calm.matches) {
        hero.style.removeProperty('--p');
        drawings.forEach((svg) => svg.style.removeProperty('--draw'));
        return;
    }
    const height = window.innerHeight;
    hero.style.setProperty('--p', clamp(window.scrollY / hero.offsetHeight).toFixed(3));
    drawings.forEach((svg) => {
        const area = svg.getBoundingClientRect();
        svg.style.setProperty('--draw', clamp((height - area.top) / Math.min(area.height, height)).toFixed(3));
    });
};

let queued = false;
window.addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
        queued = false;
        paint();
    });
}, { passive: true });
window.addEventListener('resize', paint);
calm.addEventListener('change', paint);
paint();
