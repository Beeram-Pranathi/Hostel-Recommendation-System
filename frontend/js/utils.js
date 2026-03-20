// Global Variables
let currentToken = localStorage.getItem('token');
let currentUser = null;

// DOM Ready
document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    initTooltips();
});

// Utility Functions
function showMessage(containerId, message, type = 'info') {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.className = `message ${type}`;
    container.textContent = message;
    
    // Auto hide after 5 seconds
    setTimeout(() => {
        hideMessage(containerId);
    }, 5000);
}

function hideMessage(containerId) {
    const container = document.getElementById(containerId);
    if (container) {
        container.textContent = '';
        container.className = 'message';
    }
}

function showToast(message, type = 'success') {
    // Remove existing toasts
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    // Show animation
    setTimeout(() => toast.classList.add('show'), 100);
    
    // Hide after 4 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

function showLoading(button) {
    button.disabled = true;
    button.innerHTML = '<span class="loading">Loading...</span>';
}

function hideLoading(button, originalText) {
    button.disabled = false;
    button.innerHTML = originalText;
}

function checkAuth() {
    if (currentToken) {
        try {
            // Verify token by calling profile API
            fetchAPI('/profile', 'GET', null, currentToken)
                .then(data => {
                    if (data.success) {
                        currentUser = data.user;
                        updateNavbar();
                    } else {
                        console.warn("Invalid session");
                    }
                })
                .catch((err) => {
                console.error("Auth check failed:", err);
                });

        } catch (e) {
            logout();
        }
    } else {
        updateNavbar();
    }
}

function updateNavbar() {
    const loginLink = document.getElementById('loginLink');
    const navProfile = document.getElementById('navProfile');
    const userName = document.getElementById('userName');
    
    if (currentUser) {
        if (loginLink) loginLink.style.display = 'none';
        if (navProfile) {
            navProfile.style.display = 'flex';
            userName.textContent = currentUser.name;
        }
    } else {
        if (loginLink) loginLink.style.display = 'block';
        if (navProfile) navProfile.style.display = 'none';
    }
}

function logout() {
    localStorage.removeItem('token');
    currentToken = null;
    currentUser = null;
    updateNavbar();
    
    // Redirect to home
    if (window.location.pathname.includes('admin') || window.location.pathname.includes('student')) {
        window.location.href = '/';
    }
    
    showToast('Logged out successfully!');
}

const BASE_URL = "http://127.0.0.1:5000"; // 🔥 change this

async function fetchAPI(endpoint, method = 'GET', body = null, token = null) {
    const headers = { 'Content-Type': 'application/json' };

    // ✅ Include JWT token if available
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`http://127.0.0.1:5000/api${endpoint}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : null,
    });

    return await response.json();
}



function initTooltips() {
    // Add tooltip support for elements with data-tooltip
    document.querySelectorAll('[data-tooltip]').forEach(el => {
        el.addEventListener('mouseenter', function() {
            const tooltip = document.createElement('div');
            tooltip.className = 'tooltip';
            tooltip.textContent = this.dataset.tooltip;
            document.body.appendChild(tooltip);
            
            const rect = this.getBoundingClientRect();
            tooltip.style.left = rect.left + 'px';
            tooltip.style.top = (rect.bottom + 5) + 'px';
        });
        
        el.addEventListener('mouseleave', function() {
            document.querySelectorAll('.tooltip').forEach(t => t.remove());
        });
    });
}

// Modal Functions
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// Close modals on outside click
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        closeModal(e.target.id);
    }
});

// Escape key to close modals
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal.active').forEach(modal => {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }
});