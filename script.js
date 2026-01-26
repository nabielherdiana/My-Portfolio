// ===================================
// Elegant Portfolio - Advanced Animations
// ===================================

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initScrollAnimations();
    initNavbarScroll();
    initSmoothScroll();
    initMouseParallax(); // Re-enabled as requested
    initTypewriter();
    initStatsCounter();
    initCursorTrail();
    initVisitorCounter();
});

// ===================================
// Canvas Particle System (Antigravity Style)
// ===================================
function initMouseParallax() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const hero = document.querySelector('.hero');

    // Resize canvas
    function resizeCanvas() {
        if (!hero) return;
        canvas.width = hero.offsetWidth;
        canvas.height = hero.offsetHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Mouse tracking
    let mouse = { x: canvas.width / 2, y: canvas.height / 2 };

    // Track mouse on window for broader interaction or hero specifically
    window.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        // Calculate relative position if canvas is visible, or just use client coordinates
        // Since canvas is usually absolute/fixed background, we check rect
        if (rect.top <= window.innerHeight && rect.bottom >= 0) {
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        }
    });

    // Particle Class
    class Particle {
        constructor() {
            this.reset(true);
        }

        reset(initial = false) {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 1; // Slightly larger for visibility
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;

            // Nice blue-ish tint matching the theme
            const colors = ['rgba(66, 133, 244, 0.4)', 'rgba(255, 255, 255, 0.3)', 'rgba(66, 133, 244, 0.2)'];
            this.color = colors[Math.floor(Math.random() * colors.length)];
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            // Bounce
            if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
            if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;

            // Mouse interaction (repel/attract)
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 150) {
                const forceDirectionX = dx / distance;
                const forceDirectionY = dy / distance;
                const force = (150 - distance) / 150;

                // Gentle push away
                const directionX = forceDirectionX * force * 2;
                const directionY = forceDirectionY * force * 2;

                this.x -= directionX;
                this.y -= directionY;
            }
        }

        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    const particles = [];
    for (let i = 0; i < 100; i++) {
        particles.push(new Particle());
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
        }
        requestAnimationFrame(animate);
    }
    animate();
}

// ===================================
// Navigation Toggle
// ===================================
function initNavigation() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (!navToggle || !navMenu) return;

    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
        document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
            document.body.style.overflow = '';
        });
    });
}

// ===================================
// Scroll Reveal Animations (Intersection Observer)
// ===================================
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.05, // Trigger almost immediately (5%)
        rootMargin: '0px 0px -20px 0px' // Minimal offset
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;

                // Immediate reveal for better responsiveness
                const delay = el.dataset.delay || 0;

                if (delay > 0) {
                    setTimeout(() => {
                        el.classList.add('revealed');
                    }, delay);
                } else {
                    el.classList.add('revealed');
                }

                observer.unobserve(el); // Only animate once
            }
        });
    }, observerOptions);

    document.querySelectorAll('[data-animate]').forEach(el => {
        observer.observe(el);
    });
}

// ===================================
// Navbar Scroll Effect + Dark Section Detection
// ===================================
function initNavbarScroll() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    // Scroll effect
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Dark section detection
    const darkSections = document.querySelectorAll('.dark, #skills, #projects');

    const navbarObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Check if the section top is near navbar
                const rect = entry.target.getBoundingClientRect();
                if (rect.top <= 70 && rect.bottom > 70) {
                    navbar.classList.add('navbar-dark');
                }
            }
        });
    }, {
        threshold: [0, 0.1, 0.5],
        rootMargin: '-64px 0px -80% 0px'
    });

    darkSections.forEach(section => navbarObserver.observe(section));

    // Also check on scroll for more accurate detection
    window.addEventListener('scroll', () => {
        let onDark = false;
        darkSections.forEach(section => {
            const rect = section.getBoundingClientRect();
            if (rect.top <= 70 && rect.bottom > 70) {
                onDark = true;
            }
        });

        if (onDark) {
            navbar.classList.add('navbar-dark');
        } else {
            navbar.classList.remove('navbar-dark');
        }
    });
}

// ===================================
// Smooth Scroll
// ===================================
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ===================================
// Typewriter Effect for Hero Name
// ===================================
function initTypewriter() {
    const introElement = document.getElementById('typewriter-intro');
    const nameElement = document.querySelector('.hero-name');
    if (!introElement || !nameElement) return;

    const lines = nameElement.querySelectorAll('.name-line');

    // Intro text content
    const introText = "Hello, my name is";

    // Store original text per line to preserve spans
    const originalTexts = Array.from(lines).map(line => line.textContent);

    // Clear initial state
    introElement.textContent = '';
    lines.forEach(line => {
        line.textContent = '';
        line.style.opacity = '1'; // Ensure container is visible
        line.style.transform = 'translateY(0)';
    });

    // Add blinking cursor to intro initially
    introElement.classList.add('typing-cursor');

    // Type Intro
    let charIndex = 0;
    function typeIntro() {
        if (charIndex < introText.length) {
            introElement.textContent += introText.charAt(charIndex);
            charIndex++;
            setTimeout(typeIntro, 28); // Slightly faster intro
        } else {
            // Finished intro
            introElement.style.borderRight = 'none';
            introElement.classList.remove('typing-cursor');

            // Add cursor to first line of name
            nameElement.classList.add('typing-cursor-name');
            setTimeout(() => typeLine(0), 300); // Faster delay before name
        }
    }

    // Type Name Lines
    function typeLine(lineIndex) {
        if (lineIndex >= lines.length) {
            // All done (leave cursor at end or remove it)
            // nameElement.classList.remove('typing-cursor-name'); 
            nameElement.classList.add('typing-done');
            return;
        }

        const line = lines[lineIndex];
        const text = originalTexts[lineIndex];
        let lineCharIndex = 0;

        function typeChar() {
            if (lineCharIndex < text.length) {
                line.textContent += text.charAt(lineCharIndex);
                lineCharIndex++;
                setTimeout(typeChar, 55); // Slightly faster for name
            } else {
                // Next line
                if (lineIndex < lines.length - 1) {
                    setTimeout(() => typeLine(lineIndex + 1), 150); // Faster between lines
                } else {
                    typeLine(lineIndex + 1); // Trigger finish
                }
            }
        }

        typeChar();
    }

    // Start typing after delay
    setTimeout(typeIntro, 600); // Faster start delay
}

// ===================================
// Animated Stats Counter
// ===================================
function initStatsCounter() {
    const statNumbers = document.querySelectorAll('.stat-number');
    if (statNumbers.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
                entry.target.classList.add('counted');
                animateCounter(entry.target);
            }
        });
    }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });

    statNumbers.forEach(stat => observer.observe(stat));

    statNumbers.forEach(stat => observer.observe(stat));

    function animateCounter(element) {
        const text = element.textContent;
        // Check if decimal
        const isDecimal = text.includes('.');
        const match = text.match(/[\d\.]+/);
        if (!match) return;

        const target = parseFloat(match[0]);
        const suffix = text.replace(/[\d\.]+/, '');
        let current = 0;
        // Slow down non-decimal stats (Project, Exp, Tools) as requested
        const duration = isDecimal ? 1000 : 2500;
        const step = target / (duration / 16);

        function update() {
            current += step;
            if (current < target) {
                if (isDecimal) {
                    element.textContent = current.toFixed(2) + suffix;
                } else {
                    element.textContent = Math.floor(current) + suffix;
                }
                requestAnimationFrame(update);
            } else {
                element.textContent = target + suffix;
            }
        }

        update();
    }
}

// ===================================
// Glow Cursor Effect
// ===================================
function initCursorTrail() {
    // Check if device is touch-enabled, if so disable custom cursor
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const glow = document.createElement('div');
    glow.className = 'cursor-glow';
    document.body.appendChild(glow);

    // Initialize off-screen
    let mouseX = -1000;
    let mouseY = -1000;
    let glowX = mouseX;
    let glowY = mouseY;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        // Make visible on first move
        if (glow.style.opacity === '') {
            glow.style.opacity = '1';
        }
    });

    function animateGlow() {
        // Smooth follow with easing
        glowX += (mouseX - glowX) * 0.15;
        glowY += (mouseY - glowY) * 0.15;

        // Apply transform with centering offset (-50%)
        // Translate3d is used for better performance
        glow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0) translate(-50%, -50%)`;

        requestAnimationFrame(animateGlow);
    }

    animateGlow();
}

// ===================================
// Visitor Counter (Cloud-based via CountAPI)
// ===================================
function initVisitorCounter() {
    const visitorElement = document.getElementById('visitor-count');
    if (!visitorElement) return;

    // Use a unique namespace for the portfolio
    const namespace = 'nabiel-portfolio-v1';
    const key = 'visits';

    fetch(`https://api.countapi.xyz/hit/${namespace}/${key}`)
        .then(response => response.json())
        .then(data => {
            visitorElement.textContent = data.value;
            console.log(`📊 Total Visits: ${data.value}`);
        })
        .catch(error => {
            console.error('Error fetching visit count:', error);
            // Fallback to local storage if API fails
            let visits = parseInt(localStorage.getItem('portfolio_visits') || '0');
            visits++;
            localStorage.setItem('portfolio_visits', visits.toString());
            visitorElement.textContent = visits;
        });
}
