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

// Types a line letter by letter. Each letter flickers through code symbols before it settles.
// The real letter stays in place underneath, so the layout never moves.
const symbols = '01<>/#$%&*+=?{}[]';
const prepare = (node) => {
    const letters = Array.from(node.querySelectorAll('.letter'));
    if (!calm.matches) letters.forEach((letter) => letter.classList.add('blank'));
    return letters;
};
const type = (letters, step, flicker, done = () => {}) => {
    if (calm.matches) {
        letters.forEach((letter) => letter.classList.remove('blank'));
        return;
    }
    const start = performance.now();
    let lastSwap = 0;
    const tick = (now) => {
        const time = now - start;
        const swap = now - lastSwap > 45;
        if (swap) lastSwap = now;
        const current = Math.min(letters.length - 1, Math.max(0, Math.floor(time / step)));
        letters.forEach((letter, i) => {
            const age = time - i * step;
            letter.classList.toggle('cursor', i === current);
            if (age >= flicker) {
                letter.classList.remove('blank');
                delete letter.dataset.code;
            } else if (age >= 0 && (swap || !letter.dataset.code)) {
                letter.dataset.code = symbols[Math.floor(Math.random() * symbols.length)];
            }
        });
        if (time < letters.length * step + flicker) requestAnimationFrame(tick);
        else {
            const last = letters[letters.length - 1];
            last.classList.add('rest');
            done();
            setTimeout(() => last.classList.remove('cursor', 'rest'), 2000);
        }
    };
    requestAnimationFrame(tick);
};
// Once the name is typed, light runs along the lines behind it.
const firstRun = () => {
    energy = 1;
    queue();
};
const nameLetters = prepare(document.querySelector('.hero h1'));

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
const pictures = Array.from(document.images, (img) => {
    // Behind the opening screen everything loads at once. Otherwise pictures load as they come near.
    if (root.classList.contains('intro-on')) img.loading = 'eager';
    return settled(img);
});

// The opening screen waits for the fonts and every picture on the page.
// A button to open the page anyway appears after four seconds, and it opens by itself after fifteen.
if (root.classList.contains('intro-on')) {
    const intro = document.querySelector('.intro');
    const progress = intro.querySelector('.progress');
    const skip = document.getElementById('skip-loading');
    const rest = Array.from(document.body.children).filter((el) => el !== intro);
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    root.classList.add('loading-page');
    rest.forEach((el) => { el.inert = true; });
    split(intro.querySelector('p'));
    type(prepare(intro.querySelector('p')), 45, 220);

    const tasks = [document.fonts.ready, ...pictures];
    let ready = 0;
    tasks.forEach((task) => task.then(() => {
        ready += 1;
        const share = ready / tasks.length;
        intro.style.setProperty('--load', share);
        progress.textContent = `${Math.round(share * 100)}%`;
        progress.setAttribute('aria-valuenow', Math.round(share * 100));
    }));
    // The big name shrinks into the site name in the header, one word at a time.
    const fly = () => {
        root.classList.add('flying');
        const home = document.querySelector('.home').childNodes;
        intro.querySelectorAll('p > *').forEach((word, i) => {
            const range = document.createRange();
            range.selectNodeContents(home[i]);
            if (home[i].nodeType === Node.TEXT_NODE) range.setEnd(home[i], home[i].data.trimEnd().length);
            const from = word.getBoundingClientRect();
            const to = range.getBoundingClientRect();
            const x = to.left + to.width / 2 - from.left - from.width / 2;
            const y = to.top + to.height / 2 - from.top - from.height / 2;
            word.animate(
                [{ transform: 'none' }, { transform: `translate(${x}px, ${y}px) scale(${to.width / from.width})` }],
                { duration: 1000, delay: i * 70, easing: 'cubic-bezier(0.7, 0, 0.15, 1)', fill: 'forwards' },
            );
        });
    };
    const open = () => {
        fly();
        intro.classList.add('done');
        setTimeout(() => root.classList.add('intro-play'), 450);
        setTimeout(() => type(nameLetters, 75, 340, firstRun), 800);
        setTimeout(() => root.classList.remove('intro-on', 'intro-play', 'flying'), 1220);
    };
    let closed = false;
    const close = () => {
        if (closed) return;
        closed = true;
        root.classList.remove('loading-page');
        rest.forEach((el) => { el.inert = false; });
        // Pictures and fonts are in place now, so a link to a section lands on the right spot.
        const target = location.hash && document.getElementById(location.hash.slice(1));
        if (target && performance.getEntriesByType('navigation')[0]?.type === 'navigate') target.scrollIntoView({ behavior: 'instant' });
        // The page settles behind the screen first, so the transition starts without a stutter.
        setTimeout(open, 120);
    };
    skip.addEventListener('click', close);
    setTimeout(() => { skip.hidden = false; }, 4000);
    Promise.race([Promise.all([...tasks, wait(1300)]).then(() => wait(350)), wait(15000)]).then(close);
} else type(nameLetters, 75, 340, firstRun);

const header = document.querySelector('.site-header');
const hero = document.querySelector('.hero');
const cards = Array.from(document.querySelectorAll('.card'));
const shots = Array.from(document.querySelectorAll('.shot .zoom'));
const bands = Array.from(document.querySelectorAll('.band p'));

// Background lines. Each corner sways with scrolling and moves away from the pointer.
// The sway and the bright runs fade out about two seconds after the last input.
const drawings = Array.from(document.querySelectorAll('section > .zigzag'), (svg) => ({
    svg,
    tall: svg.viewBox.baseVal.height,
    paths: Array.from(svg.querySelectorAll('path'), (line) => {
        const spark = line.cloneNode();
        spark.classList.add('spark');
        svg.append(spark);
        const n = line.getAttribute('d').match(/-?\d+/g).map(Number);
        const points = [];
        for (let i = 0; i < n.length; i += 2) points.push([n[i], n[i + 1]]);
        return { line, spark, points };
    }),
}));
const pointer = { x: -999, y: -999, toX: -999, toY: -999 };
let energy = 0;
let phase = 0;

const drawLines = (height) => {
    drawings.forEach(({ svg, tall, paths }, s) => {
        const area = svg.getBoundingClientRect();
        if (!area.width || area.bottom < -100 || area.top > height + 100) return;
        const long = area.height > height * 1.5;
        const reach = long
            ? clamp((height * 0.85 - area.top) / area.height)
            : clamp((height - area.top) / Math.min(area.height, height * 0.7));
        svg.setAttribute('viewBox', `0 0 ${area.width} ${area.height}`);
        // Below the first screen, phones get one line per section so text stays easy to read.
        const most = area.width < 700 && s ? 1 : paths.length;
        paths.forEach(({ line, spark, points }, p) => {
            line.style.display = spark.style.display = p < most ? '' : 'none';
            if (p >= most) return;
            const d = points.map(([px, py], i) => {
                let x = (px / 1440) * area.width;
                let y = (py / tall) * area.height;
                if (!calm.matches) {
                    const turn = phase + i * 1.9 + p * 2.3 + s;
                    x += Math.sin(turn) * 14;
                    y += Math.cos(turn * 0.8) * 20;
                    const dx = area.left + x - pointer.x;
                    const dy = area.top + y - pointer.y;
                    const gap = Math.hypot(dx, dy) || 1;
                    const push = Math.max(0, 1 - gap / 320) * 80;
                    x += (dx / gap) * push;
                    y += (dy / gap) * push;
                }
                return `${x.toFixed(1)} ${y.toFixed(1)}`;
            }).join(' ');
            line.setAttribute('d', `M${d}`);
            spark.setAttribute('d', `M${d}`);
            if (calm.matches) return;
            const drawn = clamp(reach * (long ? 1 : 1.5) - (long ? 0 : p * 0.1));
            if (s) line.style.setProperty('--draw', drawn.toFixed(4));
            spark.style.setProperty('--run', (phase * (p % 2 ? 0.09 : -0.09) + p * 0.17).toFixed(4));
            spark.style.setProperty('--glow', (long || drawn === 1 ? Math.min(0.9, energy * 0.9) : 0).toFixed(3));
        });
    });
};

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
    header.style.setProperty('--read', clamp(y / Math.max(1, document.documentElement.scrollHeight - height)).toFixed(4));
    if (calm.matches) {
        [hero, ...document.querySelectorAll('.zigzag path'), ...shots, ...bands, ...cards, ...tiles].forEach((el) => {
            ['--p', '--draw', '--shift', '--x', '--skew', '--under', '--off', '--glow', '--run'].forEach((name) => el.style.removeProperty(name));
        });
        drawLines(height);
        return;
    }
    hero.style.setProperty('--p', clamp(y / hero.offsetHeight).toFixed(3));

    skew += (Math.max(-9, Math.min(9, (y - lastY) * -0.12)) - skew) * 0.3;
    energy = Math.min(1, energy * 0.965 + Math.abs(y - lastY) * 0.004);
    phase += energy * 0.05;
    pointer.x += (pointer.toX - pointer.x) * 0.14;
    pointer.y += (pointer.toY - pointer.y) * 0.14;
    lastY = y;
    bands.forEach((band, i) => {
        band.style.setProperty('--x', `${(i ? -1 : 0) * band.offsetWidth / 4 + (i ? 1 : -1) * y * 0.45}px`);
        band.style.setProperty('--skew', `${skew.toFixed(2)}deg`);
    });

    drawLines(height);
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
    const name = () => {
        const open = isOpen();
        const label = `${open ? 'Minimize' : 'Open all'} ${button.dataset.name}`;
        button.classList.toggle('closed', !open);
        button.setAttribute('aria-label', label);
        button.title = label;
    };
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
        const moving = Math.abs(skew) > 0.05 || energy > 0.02 || Math.hypot(pointer.toX - pointer.x, pointer.toY - pointer.y) > 0.5;
        if (moving && !calm.matches) queue();
    });
};
window.addEventListener('scroll', queue, { passive: true });

if (window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('pointermove', (event) => {
        if (calm.matches || event.pointerType === 'touch') return;
        if (pointer.toX < -900) [pointer.x, pointer.y] = [event.clientX, event.clientY];
        [pointer.toX, pointer.toY] = [event.clientX, event.clientY];
        energy = Math.min(1, energy + Math.hypot(event.movementX, event.movementY) * 0.0012);
        queue();
    }, { passive: true });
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
new ResizeObserver(queue).observe(document.body);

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
