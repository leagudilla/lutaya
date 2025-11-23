const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');
const navContainer = document.querySelector('.nav-container');
const categoryBtns = document.querySelectorAll('.category-btn');
const menuCategories = document.querySelectorAll('.menu-category');
const addToCartBtns = document.querySelectorAll('.btn-add');
const cartItemsContainer = document.querySelector('.cart-items');
const cartCount = document.querySelector('.cart-count');
const subtotalElement = document.querySelector('.subtotal');
const deliveryFeeElement = document.querySelector('.delivery-fee');
const totalPriceElement = document.querySelector('.total-price');
const checkoutBtn = document.querySelector('.btn-checkout');
const checkoutModal = document.getElementById('checkout-modal');
const confirmationModal = document.getElementById('confirmation-modal');
const closeModalBtns = document.querySelectorAll('.close-modal');
const checkoutForm = document.getElementById('checkout-form');
const continueBtn = document.querySelector('.btn-continue');
const contactForm = document.getElementById('contact-form');

let cart = [];

function init() {
    const savedCart = localStorage.getItem('lutayaCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartUI();
    }
    
    setupEventListeners();
    setupMobileMenu();
}

function setupEventListeners() {
    if (navToggle) {
        navToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            navMenu.classList.toggle('active');
        });
    }
    
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const category = btn.getAttribute('data-category');
            
            categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            menuCategories.forEach(cat => {
                cat.classList.remove('active');
                if (cat.id === category) {
                    cat.classList.add('active');
                }
            });
        });
    });
    
    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            const name = btn.getAttribute('data-name');
            const price = parseInt(btn.getAttribute('data-price'));
            
            addToCart(id, name, price);
        });
    });
    
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length > 0) {
                checkoutModal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    }
    
    closeModalBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            checkoutModal.classList.remove('active');
            confirmationModal.classList.remove('active');
            document.body.style.overflow = 'auto';
        });
    });
    
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();
            processOrder();
        });
    }
    
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showNotification('Thank you for your message! We will get back to you soon.', 'success');
            contactForm.reset();
        });
    }
    
    if (continueBtn) {
        continueBtn.addEventListener('click', () => {
            confirmationModal.classList.remove('active');
            document.body.style.overflow = 'auto';
            cart = [];
            updateCartUI();
            saveCartToStorage();
            
            document.querySelector('#menu').scrollIntoView({ behavior: 'smooth' });
        });
    }
    
    window.addEventListener('click', (e) => {
        if (e.target === checkoutModal) {
            checkoutModal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
        if (e.target === confirmationModal) {
            confirmationModal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) {
            navMenu.classList.remove('active');
        }
    });
}

function setupMobileMenu() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
        });
    });
    
    document.addEventListener('click', (e) => {
        if (!navContainer.contains(e.target) && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
        }
    });
}

function addToCart(id, name, price) {
    const existingItem = cart.find(item => item.id === id);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id,
            name,
            price,
            quantity: 1
        });
    }
    
    updateCartUI();
    saveCartToStorage();
    
    showAddToCartNotification(name);
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartUI();
    saveCartToStorage();
}

function updateQuantity(id, change) {
    const item = cart.find(item => item.id === id);
    
    if (item) {
        item.quantity += change;
        
        if (item.quantity <= 0) {
            removeFromCart(id);
        } else {
            updateCartUI();
            saveCartToStorage();
        }
    }
}

function updateCartUI() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCount) {
        cartCount.textContent = totalItems;
    }
    
    if (cartItemsContainer) {
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart"></i>
                    <h3>Your cart is empty</h3>
                    <p>Add some delicious Filipino food to get started!</p>
                </div>
            `;
            if (checkoutBtn) checkoutBtn.disabled = true;
        } else {
            cartItemsContainer.innerHTML = '';
            cart.forEach(item => {
                const itemElement = document.createElement('div');
                itemElement.className = 'cart-item';
                itemElement.innerHTML = `
                    <div class="item-info">
                        <h4>${item.name}</h4>
                        <p>₱${item.price}</p>
                    </div>
                    <div class="item-controls">
                        <button class="quantity-btn minus" data-id="${item.id}" aria-label="Decrease quantity">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="quantity-btn plus" data-id="${item.id}" aria-label="Increase quantity">+</button>
                    </div>
                    <div class="item-total">₱${item.price * item.quantity}</div>
                    <button class="remove-item" data-id="${item.id}" aria-label="Remove item">
                        <i class="fas fa-trash"></i>
                    </button>
                `;
                cartItemsContainer.appendChild(itemElement);
            });
            
            const minusBtns = document.querySelectorAll('.quantity-btn.minus');
            const plusBtns = document.querySelectorAll('.quantity-btn.plus');
            const removeBtns = document.querySelectorAll('.remove-item');
            
            minusBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = btn.getAttribute('data-id');
                    updateQuantity(id, -1);
                });
            });
            
            plusBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = btn.getAttribute('data-id');
                    updateQuantity(id, 1);
                });
            });
            
            removeBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = btn.getAttribute('data-id');
                    removeFromCart(id);
                });
            });
            
            if (checkoutBtn) checkoutBtn.disabled = false;
        }
    }
    
    updateCartSummary();
}

function updateCartSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = 50; // Fixed delivery fee
    const total = subtotal + deliveryFee;
    
    if (subtotalElement) subtotalElement.textContent = `₱${subtotal}`;
    if (deliveryFeeElement) deliveryFeeElement.textContent = `₱${deliveryFee}`;
    if (totalPriceElement) totalPriceElement.textContent = `₱${total}`;
}

function showAddToCartNotification(itemName) {
    const existingNotification = document.querySelector('.add-to-cart-notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = 'add-to-cart-notification';
    notification.setAttribute('role', 'alert');
    notification.setAttribute('aria-live', 'polite');
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${itemName} added to cart!</span>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (document.body.contains(notification)) {
            document.body.removeChild(notification);
        }
    }, 2300);
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `add-to-cart-notification ${type}`;
    notification.setAttribute('role', 'alert');
    notification.setAttribute('aria-live', 'polite');
    
    let icon = 'fas fa-info-circle';
    if (type === 'success') icon = 'fas fa-check-circle';
    if (type === 'error') icon = 'fas fa-exclamation-circle';
    
    notification.innerHTML = `
        <i class="${icon}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (document.body.contains(notification)) {
            document.body.removeChild(notification);
        }
    }, 3000);
}

function processOrder() {
    const formData = new FormData(checkoutForm);
    const orderData = {
        customer: {
            name: document.getElementById('name').value,
            phone: document.getElementById('phone').value,
            email: document.getElementById('email').value,
            address: document.getElementById('address').value,
            instructions: document.getElementById('instructions').value
        },
        paymentMethod: document.querySelector('input[name="payment"]:checked').value,
        items: cart,
        subtotal: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        deliveryFee: 50,
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) + 50,
        orderId: generateOrderId(),
        estimatedDelivery: '30-45 minutes'
    };
    
    setTimeout(() => {
        document.getElementById('order-id').textContent = orderData.orderId;
        document.getElementById('delivery-time').textContent = orderData.estimatedDelivery;
        
        checkoutModal.classList.remove('active');
        confirmationModal.classList.add('active');
 
        checkoutForm.reset();
    }, 1000);
}

function generateOrderId() {
    return 'LAS-' + Math.floor(10000 + Math.random() * 90000);
}

function saveCartToStorage() {
    localStorage.setItem('lutayaCart', JSON.stringify(cart));
}

document.addEventListener('DOMContentLoaded', init);

document.addEventListener('visibilitychange', function() {
    if (!document.hidden) {
        const savedCart = localStorage.getItem('lutayaCart');
        if (savedCart) {
            cart = JSON.parse(savedCart);
            updateCartUI();
        }
    }
});