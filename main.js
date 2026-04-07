// JEEVIX Main JS

document.addEventListener('DOMContentLoaded', () => {
    // Removed 3D animations - using natural background instead
    initAnimations();
    initMobileMenu();
    initCart();
});

// Three.js Scene Setup (But currently not called)
let scene, camera, renderer, particles, bottle;
const canvasContainer = document.getElementById('canvas-container');
const heroBottleContainer = document.getElementById('hero-bottle-render');

function initThreeJS() {
    // 1. Background Animation (Particles)
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    if (canvasContainer) {
        canvasContainer.appendChild(renderer.domElement);
    }

    // Add Particles
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 2000;
    const posArray = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 15;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.005,
        color: 0x00f2ff,
        transparent: true,
        opacity: 0.8
    });

    particles = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particles);

    animate();
}

function animate() {
    requestAnimationFrame(animate);

    if (particles) {
        particles.rotation.y += 0.001;
        particles.rotation.x += 0.0005;
    }

    if (renderer && scene && camera) {
        renderer.render(scene, camera);
    }
}

// GSAP Animations
function initAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Hero Entrance
    gsap.to('.fade-in', { opacity: 1, y: 0, duration: 1, delay: 0.5 });
    gsap.to('.fade-in-delay', { opacity: 1, y: 0, duration: 1, delay: 0.8 });
    gsap.to('.fade-in-delay-2', { opacity: 1, y: 0, duration: 1, delay: 1.1 });

    // Section Titles
    gsap.utils.toArray('.section-title').forEach(title => {
        gsap.from(title, {
            scrollTrigger: {
                trigger: title,
                start: "top 80%",
            },
            opacity: 0,
            y: 50,
            duration: 1
        });
    });

    // Category Cards
    gsap.from('.category-card', {
        scrollTrigger: {
            trigger: '.category-grid',
            start: "top 70%",
        },
        opacity: 0,
        y: 100,
        stagger: 0.2,
        duration: 1
    });

    // Background Story Text Logic
    const bgStory = document.querySelector('.bg-story-text');
    if (bgStory) {
        const sections = [
            { trigger: '.hero', text: 'PURE NATURE' },
            { trigger: '.categories-preview', text: 'PEAK PERFORMANCE' },
            { trigger: '.benefits', text: 'CLINICAL SCIENCE' },
            { trigger: '.testimonials', text: 'COMMUNITY' },
            { trigger: '.subscription-offer', text: 'THE TRANSFORMATION' }
        ];

        sections.forEach(section => {
            ScrollTrigger.create({
                trigger: section.trigger,
                start: "top center",
                onEnter: () => {
                    gsap.to(bgStory, {
                        opacity: 0,
                        duration: 0.3,
                        onComplete: () => {
                            bgStory.innerText = section.text;
                            gsap.to(bgStory, { opacity: 0.03, duration: 0.5 });
                        }
                    });
                },
                onEnterBack: () => {
                    gsap.to(bgStory, {
                        opacity: 0,
                        duration: 0.3,
                        onComplete: () => {
                            bgStory.innerText = section.text;
                            gsap.to(bgStory, { opacity: 0.03, duration: 0.5 });
                        }
                    });
                }
            });
        });
    }
}

// Mobile Menu
function initMobileMenu() {
    const btn = document.querySelector('.mobile-menu-btn');
    const nav = document.querySelector('.nav-links');

    if (btn) {
        btn.addEventListener('click', () => {
            btn.classList.toggle('active');
            nav.classList.toggle('active');
        });
    }
}

// Cart Logic
let cart = JSON.parse(localStorage.getItem('jeevix_cart')) || [];

function initCart() {
    updateCartUI();

    // Toggle Cart Sidebar
    const cartBtn = document.querySelector('.cart-icon');
    const closeBtn = document.querySelector('.close-cart');
    const cartSidebar = document.querySelector('.cart-sidebar');
    const overlay = document.querySelector('.cart-overlay');

    if (cartBtn && cartSidebar) {
        cartBtn.addEventListener('click', (e) => {
            e.preventDefault();
            cartSidebar.classList.add('active');
            overlay.classList.add('active');
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            cartSidebar.classList.remove('active');
            overlay.classList.remove('active');
        });
    }

    if (overlay) {
        overlay.addEventListener('click', () => {
            cartSidebar.classList.remove('active');
            overlay.classList.remove('active');
        });
    }

    window.addToCart = function (product = null) {
        // Find the button
        const btn = event?.target?.closest('.btn');
        const originalText = btn ? btn.innerHTML : 'Add to Cart';

        if (btn) btn.classList.add('loading');

        setTimeout(() => {
            // Find parent container
            const container = btn?.closest('.product-detail-grid') || btn?.closest('.product-card');

            if (!product && container) {
                const name = container.querySelector('h1, h3').innerText;
                const priceText = container.querySelector('.current-price, .price').innerText;
                const price = parseFloat(priceText.replace('₹', '').replace(',', ''));
                const img = container.querySelector('.product-gallery-img, .product-bottle-img')?.src || '';
                const qtyInput = container.querySelector('#qty');
                const qty = qtyInput ? parseInt(qtyInput.value) : 1;

                product = { name, price, img, qty };
            }

            if (product) {
                const existingItem = cart.find(item => item.name === product.name);
                if (existingItem) {
                    existingItem.qty += product.qty || 1;
                } else {
                    cart.push({ ...product, qty: product.qty || 1 });
                }
                saveCart();
                updateCartUI();
            }

            if (btn) {
                btn.classList.remove('loading');
                btn.classList.add('success');
                btn.innerHTML = '<i class="fas fa-check"></i> Added!';
            }

            setTimeout(() => {
                if (btn) {
                    btn.classList.remove('success');
                    btn.innerHTML = originalText;
                }
                document.querySelector('.cart-sidebar').classList.add('active');
                document.querySelector('.cart-overlay').classList.add('active');
            }, 800);
        }, 1000);
    };

    window.buyNow = function () {
        const btn = event?.target?.closest('.btn');
        if (btn) btn.classList.add('loading');

        setTimeout(() => {
            addToCart(); // This will trigger the loading on its own if called with event
            // But we need to redirect after that
            setTimeout(() => {
                window.location.href = 'checkout.html';
            }, 1800); // Wait for the addToCart simulation
        }, 0);
    };

    window.removeFromCart = function (index) {
        cart.splice(index, 1);
        saveCart();
        updateCartUI();
    };

    window.updateQty = function (index, delta) {
        if (cart[index].qty + delta > 0) {
            cart[index].qty += delta;
            saveCart();
            updateCartUI();
        }
    };
}

function saveCart() {
    localStorage.setItem('jeevix_cart', JSON.stringify(cart));
}

function updateCartUI() {
    const cartCount = document.querySelector('.cart-count');
    const cartItemsContainer = document.querySelector('.cart-items');
    const cartTotal = document.querySelector('.cart-total-amount');

    let totalCount = 0;
    let totalPrice = 0;

    if (cartItemsContainer) {
        cartItemsContainer.innerHTML = '';
        cart.forEach((item, index) => {
            totalCount += item.qty;
            totalPrice += item.price * item.qty;

            cartItemsContainer.innerHTML += `
                <div class="cart-item">
                    <div class="cart-item-img">
                        <img src="${item.img}" alt="${item.name}">
                    </div>
                    <div class="cart-item-details">
                        <h4>${item.name}</h4>
                        <p>₹${item.price.toLocaleString()}</p>
                        <div class="cart-item-qty">
                            <button onclick="updateQty(${index}, -1)">-</button>
                            <span>${item.qty}</span>
                            <button onclick="updateQty(${index}, 1)">+</button>
                        </div>
                    </div>
                    <button class="remove-item" onclick="removeFromCart(${index})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
        });
    } else {
        // Fallback for pages without sidebar container
        cart.forEach(item => totalCount += item.qty);
    }

    if (cartCount) {
        cartCount.innerText = totalCount;
        if (totalCount > 0) {
            cartCount.classList.add('bump');
            setTimeout(() => cartCount.classList.remove('bump'), 300);
        }
    }

    if (cartTotal) {
        cartTotal.innerText = `₹${totalPrice.toLocaleString()}`;
    }
}

// Handle Window Resize
window.addEventListener('resize', () => {
    if (camera && renderer) {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }
});

// Category Background Changes
function updateTheme(theme) {
    document.body.className = theme + '-theme';
    // Update Three.js particle color based on theme
    let color;
    switch (theme) {
        case 'man': color = 0x39ff14; break;
        case 'slim': color = 0xff3e3e; break;
        case 'glow': color = 0xff00ea; break;
        default: color = 0x00f2ff;
    }
    if (particles && particles.material) {
        gsap.to(particles.material.color, { r: (color >> 16 & 255) / 255, g: (color >> 8 & 255) / 255, b: (color & 255) / 255, duration: 1 });
    }
}

// Animated Particles System
function createAnimatedParticles() {
    const container = document.getElementById('canvas-container');
    if (!container) return;

    const colors = ['glow-blue', 'glow-green', 'glow-pink', 'glow-orange'];
    const particleCount = 30; // Number of particles

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');

        // Random color
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        particle.classList.add(randomColor);

        // Random size between 10px and 40px
        const size = Math.random() * 30 + 10;
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';

        // Random starting position
        particle.style.left = Math.random() * 100 + '%';
        particle.style.bottom = '-50px';

        // Random animation delay
        particle.style.animationDelay = Math.random() * 15 + 's';

        // Random animation duration (between 12s and 20s)
        particle.style.animationDuration = (Math.random() * 8 + 12) + 's';

        container.appendChild(particle);
    }
}
