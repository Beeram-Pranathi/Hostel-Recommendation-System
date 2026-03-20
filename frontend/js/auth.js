// Auth Page Specific Functions
document.addEventListener('DOMContentLoaded', function() {
    initAuthPage();
});

function initAuthPage() {
    const roleBtns = document.querySelectorAll('.role-btn');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    roleBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            roleBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
}

async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    showLoading(submitBtn);
    
    try {
        const response = await fetch(BASE_URL + '/login', {   // 🔥 FIXED
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Login failed");
        }

        // Save token
        localStorage.setItem('token', data.token);
        currentToken = data.token;
        currentUser = data.user;

        showToast('Login successful!');

        // 🔥 FIXED REDIRECTS (removed '/')
        if (data.user.role === 'admin') {
            setTimeout(() => {
                window.location.href = 'admin-dashboard.html';
            }, 1000);
        } else {
            setTimeout(() => {
                window.location.href = 'student-dashboard.html';
            }, 1000);
        }

    } catch (error) {
        showMessage('loginMessage', error.message, 'error');
    } finally {
        hideLoading(submitBtn, originalText);
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    if (password !== confirmPassword) {
        showMessage('registerMessage', 'Passwords do not match!', 'error');
        return;
    }
    
    if (password.length < 6) {
        showMessage('registerMessage', 'Password must be at least 6 characters!', 'error');
        return;
    }
    
    showLoading(submitBtn);
    
    try {
        const response = await fetch(BASE_URL + '/api/register', {   // 🔥 FIXED
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name,
                email,
                password,
                role: 'student'
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Registration failed");
        }

        showMessage('registerMessage', data.message || 'Registered successfully!', 'success');

        // 🔥 FIXED REDIRECT
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);

    } catch (error) {
        showMessage('registerMessage', error.message, 'error');
    } finally {
        hideLoading(submitBtn, originalText);
    }
}
