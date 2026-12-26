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

// Letters move one by one. Headings carry an aria-label, so they are still read as words.
const split = (node, start = { n: 0 }) => {
    Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
            const pieces = child.data.split(/(\s+)/).filter(Boolean).map((part) => {
                if (!part.trim()) return document.createTextNode(part);
                const word = document.createElement('span');
                word.className = 'word';
                Array.from(part).forEach((char) => {
                    const letter = document.createElement('span');
                    letter.className = 'letter';
                    letter.textContent = char;
                    letter.style.setProperty('--l', start.n);
                    start.n += 1;
                    word.append(letter);
                });
                return word;
            });
            child.replaceWith(...pieces);
        } else split(child, start);
    });
};
document.querySelectorAll('h1, .title').forEach((heading) => split(heading));
const email = document.querySelector('.email');
email.setAttribute('aria-label', email.textContent);
split(email);
document.querySelectorAll('.facts, .big .points').forEach((list) => {
    Array.from(list.children).forEach((item, i) => item.style.setProperty('--l', i));
});

const seen = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        seen.unobserve(entry.target);
    });
}, { rootMargin: '0px 0px -18% 0px' });
document.querySelectorAll('.card, .big, .title').forEach((el) => seen.observe(el));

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
const cards = Array.from(document.querySelectorAll('.card'));
const shots = Array.from(document.querySelectorAll('.shot .zoom'));
const bands = Array.from(document.querySelectorAll('.band p'));
const drawings = ['#experience', '#papers', '#contact'].map((id) => document.querySelector(`${id} .zigzag`));
const design = document.getElementById('design');
const gallery = design.querySelector('.gallery');
const galleryWindow = design.querySelector('.gallery-window');
const strip = design.querySelector('.strip');
const tiles = Array.from(strip.children);
const wide = window.matchMedia('(min-width: 900px) and (min-height: 560px)');
let travel = 0;
let lastY = window.scrollY;
let skew = 0;

const measure = () => {
    const pinned = wide.matches && !calm.matches;
    root.classList.toggle('pinned', pinned);
    strip.style.transform = '';
    galleryWindow.tabIndex = pinned ? -1 : 0;
    travel = pinned && !design.classList.contains('folded') ? Math.max(0, strip.scrollWidth - document.documentElement.clientWidth) : 0;
    gallery.style.height = travel ? `${travel + window.innerHeight}px` : '';
    // A card taller than the screen sticks later, so its last lines can be read first.
    cards.forEach((card) => card.style.setProperty('--stick', `${Math.min(76, window.innerHeight - card.offsetHeight - 12)}px`));
    paint();
};

const paint = () => {
    const height = window.innerHeight;
    const y = window.scrollY;
    root.style.setProperty('--read', clamp(y / Math.max(1, document.documentElement.scrollHeight - height)).toFixed(4));
    if (calm.matches) {
        [hero, ...drawings, ...shots, ...bands, ...cards, ...tiles].forEach((el) => {
            ['--p', '--draw', '--shift', '--x', '--skew', '--under', '--off'].forEach((name) => el.style.removeProperty(name));
        });
        return;
    }
    hero.style.setProperty('--p', clamp(y / hero.offsetHeight).toFixed(3));

    skew += (Math.max(-9, Math.min(9, (y - lastY) * -0.12)) - skew) * 0.3;
    lastY = y;
    bands.forEach((band, i) => {
        band.style.setProperty('--x', `${(i ? -1 : 0) * band.offsetWidth / 4 + (i ? 1 : -1) * y * 0.45}px`);
        band.style.setProperty('--skew', `${skew.toFixed(2)}deg`);
    });

    drawings.forEach((svg) => {
        const area = svg.getBoundingClientRect();
        svg.style.setProperty('--draw', clamp((height * 0.8 - area.top) / Math.max(1, area.height)).toFixed(4));
    });
    shots.forEach((shot) => {
        const area = shot.getBoundingClientRect();
        if (area.bottom > -200 && area.top < height + 200) {
            shot.style.setProperty('--shift', Math.max(-1, Math.min(1, ((area.top + area.height / 2) / height - 0.5) * -2)).toFixed(3));
        }
    });

    if (!root.classList.contains('pinned')) return;
    cards.forEach((card, i) => {
        const next = cards[i + 1];
        const under = next && card.open ? clamp(1 - (next.getBoundingClientRect().top - 80) / (height * 0.8)) : 0;
        card.style.setProperty('--under', under.toFixed(3));
    });
    if (!travel) return;
    const moved = clamp(-gallery.getBoundingClientRect().top / travel) * travel;
    strip.style.transform = `translate3d(${-moved.toFixed(1)}px, 0, 0)`;
    const middle = document.documentElement.clientWidth / 2;
    tiles.forEach((tile) => {
        const off = (tile.offsetLeft + tile.offsetWidth / 2 - moved - middle) / middle;
        tile.style.setProperty('--off', Math.max(-1.4, Math.min(1.4, off)).toFixed(3));
    });
};

// A pinned strip cannot scroll itself, so keyboard focus moves the page to the matching point.
strip.addEventListener('focusin', (event) => {
    if (!travel || !event.target.matches(':focus-visible')) return;
    galleryWindow.scrollLeft = 0;
    const tile = event.target.closest('li');
    const target = Math.min(travel, Math.max(0, tile.offsetLeft - window.innerWidth / 3));
    window.scrollTo({ top: gallery.getBoundingClientRect().top + window.scrollY + target, behavior: 'instant' });
});

// Fold buttons close or open everything in one section. Their label follows the real state.
document.querySelectorAll('.fold').forEach((button) => {
    const section = document.getElementById(button.dataset.fold);
    const rows = Array.from(section.querySelectorAll('details'));
    const isOpen = () => (rows.length ? rows.some((row) => row.open) : !section.classList.contains('folded'));
    const name = () => { button.firstChild.data = isOpen() ? 'Minimize' : 'Open all'; };
    button.addEventListener('click', () => {
        const open = !isOpen();
        if (rows.length) rows.forEach((row) => { row.open = open; });
        else section.classList.toggle('folded', !open);
        name();
        measure();
        section.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
    rows.forEach((row) => row.addEventListener('toggle', name));
});

let queued = false;
const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
        queued = false;
        paint();
        if (Math.abs(skew) > 0.05 && !calm.matches) queue();
    });
};
window.addEventListener('scroll', queue, { passive: true });

if (window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (event) => {
        if (calm.matches) return;
        hero.style.setProperty('--mx', (event.clientX / window.innerWidth - 0.5).toFixed(3));
        hero.style.setProperty('--my', (event.clientY / window.innerHeight - 0.5).toFixed(3));
    });
    hero.addEventListener('pointerleave', () => {
        hero.style.setProperty('--mx', 0);
        hero.style.setProperty('--my', 0);
    });
}

window.addEventListener('resize', measure);
window.addEventListener('load', measure);
calm.addEventListener('change', measure);
// Cards change height when folded or when the font arrives.
const sizes = new ResizeObserver(measure);
cards.forEach((card) => sizes.observe(card));
measure();

// Without this script the links still open the full picture as a plain file.
const viewer = document.querySelector('.viewer');
const frame = viewer.querySelector('.viewer-frame');
const caption = viewer.querySelector('figcaption');
document.addEventListener('click', (event) => {
    const link = event.target.closest('.zoom');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const { width, height } = link.dataset;
    const text = link.querySelector('img').alt;
    const picture = new Image(width, height);
    picture.alt = text;
    picture.addEventListener('error', () => {
        caption.textContent = 'The picture did not load. Check your connection, then open it again.';
    });
    picture.src = link.href;
    settled(picture);
    frame.style.setProperty('--ratio', width / height);
    frame.style.setProperty('--full', `${width}px`);
    frame.replaceChildren(picture);
    caption.textContent = text;
    viewer.showModal();
});
viewer.addEventListener('click', (event) => {
    if (event.target === viewer || event.target.closest('button')) viewer.close();
});
