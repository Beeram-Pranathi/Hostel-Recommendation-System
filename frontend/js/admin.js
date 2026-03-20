// admin-dashboard.js
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('admin-dashboard.html')) {
        loadAdminDashboard();
    }
});
async function loadAdminDashboard() {
    try {
        const token = localStorage.getItem('token');

        if (!token) {
            alert("Session expired. Please login again.");
            window.location.href = "login.html";
            return;
        }

        console.log("Token:", token);

        // ✅ SINGLE stats call
        const stats = await fetchAPI('/admin/stats', 'GET', null, token);

        if (!stats.success) {
            alert("Not authorized");
            logout();
            return;
        }

        document.getElementById('totalHostels').textContent = stats.stats.total_hostels;
        document.getElementById('avgRating').textContent = stats.stats.avg_rating;

        // ✅ profile
        const profile = await fetchAPI('/profile', 'GET', null, token);
        document.getElementById('welcomeName').textContent = profile.user.name;
        document.getElementById('userName').textContent = profile.user.name;

        await loadHostels(token);

    } catch (error) {
        console.error(error);
        alert("Session expired. Please login again.");
        logout();
    }
}

async function loadHostels(token) {
    const tableBody = document.getElementById('hostelsTableBody');
    const refreshBtn = document.querySelector('.table-header .btn');

    showLoading(refreshBtn, 'Refreshing...');

    try {
        const data = await fetchAPI('/hostels', 'GET', null, token);

        if (!data.hostels || data.hostels.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="6">No hostels found</td></tr>`;
            return;
        }

        tableBody.innerHTML = data.hostels.map(hostel => `
            <tr>
                <td><strong>${hostel.name}</strong></td>
                <td>${hostel.location}</td>
                <td>₹${hostel.price_per_month}</td>
                <td>⭐ ${hostel.rating}</td>
                <td>${hostel.available_rooms}</td>
                <td>
                    <button onclick="editHostel(${hostel.id})">Edit</button>
                    <button onclick="deleteHostel(${hostel.id})">Delete</button>
                </td>
            </tr>
        `).join('');

    } catch (error) {
        console.error(error);
        tableBody.innerHTML = `<tr><td colspan="6">Error loading hostels</td></tr>`;
    } finally {
        hideLoading(refreshBtn, 'Refresh');
    }
}

async function deleteHostel(hostelId) {
    if (!confirm('Delete this hostel?')) return;

    const token = localStorage.getItem("token");

    try {
        const response = await fetchAPI(`/admin/hostels/${hostelId}`, 'DELETE', null, token);

        if (response.success) {
            alert('Deleted successfully');
            loadHostels(token);
        } else {
            alert('Delete failed');
        }
    } catch (error) {
        console.error(error);
        alert('Delete failed');
    }
}

function editHostel(hostelId) {
    window.location.href = `/admin-edit-hostel.html?id=${hostelId}`;
}

// ✅ Logout
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = "login.html";
}
