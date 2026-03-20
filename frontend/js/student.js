// Student Dashboard Functions
let currentFilters = {
    location: '',
    min_price: '',
    max_price: '',
    min_rating: '',
    facilities: [],
    sort_by: 'rating'
};

document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('student')) {
        initStudentDashboard();
    }
});

function initStudentDashboard() {
    // Filter event listeners
    document.getElementById('locationFilter')?.addEventListener('input', updateFilters);
    document.getElementById('minPriceFilter')?.addEventListener('input', updateFilters);
    document.getElementById('maxPriceFilter')?.addEventListener('input', updateFilters);
    document.getElementById('minRatingFilter')?.addEventListener('change', updateFilters);
    document.getElementById('sortFilter')?.addEventListener('change', updateFilters);
    
    // Facility chips
    document.querySelectorAll('.facility-chip').forEach(chip => {
        chip.addEventListener('click', toggleFacility);
    });
    
    // Search button
    document.getElementById('searchBtn')?.addEventListener('click', searchHostels);
    
    // Clear filters
    document.getElementById('clearFilters')?.addEventListener('click', clearFilters);
    
    // Load initial hostels
    searchHostels();
}

function updateFilters() {
    currentFilters.location = document.getElementById('locationFilter')?.value || '';
    currentFilters.min_price = document.getElementById('minPriceFilter')?.value || '';
    currentFilters.max_price = document.getElementById('maxPriceFilter')?.value || '';
    currentFilters.min_rating = document.getElementById('minRatingFilter')?.value || '';
    currentFilters.sort_by = document.getElementById('sortFilter')?.value || 'rating';
}

function toggleFacility(e) {
    const facility = e.currentTarget.dataset.facility;
    const index = currentFilters.facilities.indexOf(facility);
    
    if (index > -1) {
        currentFilters.facilities.splice(index, 1);
        e.currentTarget.classList.remove('active');
    } else {
        currentFilters.facilities.push(facility);
        e.currentTarget.classList.add('active');
    }
}

async function searchHostels() {
    const grid = document.querySelector('.hostel-grid');
    const searchBtn = document.getElementById('searchBtn');
    
    if (!grid || !searchBtn) return;
    
    showLoading(searchBtn);
    
    try {
        // Build query params
        const params = new URLSearchParams();
        if (currentFilters.location) params.append('location', currentFilters.location);
        if (currentFilters.min_price) params.append('min_price', currentFilters.min_price);
        if (currentFilters.max_price) params.append('max_price', currentFilters.max_price);
        if (currentFilters.min_rating) params.append('min_rating', currentFilters.min_rating);
        if (currentFilters.sort_by) params.append('sort_by', currentFilters.sort_by);
        if (currentFilters.facilities.length) {
            params.append('facilities', currentFilters.facilities.join(','));
        }
        
        const response = await fetchAPI(`/hostels?${params}`, 'GET', null, currentToken);
        
        if (response.hostels.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <h3>No hostels found</h3>
                    <p>Try adjusting your filters or clear all filters</p>
                    <button class="btn btn-primary" onclick="clearFilters()">Clear Filters</button>
                </div>
            `;
            return;
        }
        
        grid.innerHTML = response.hostels.map(hostel => `
            <div class="hostel-card" onclick="viewHostel(${hostel.id})">
                <div class="hostel-image">
                    <i class="fas fa-building"></i>
                </div>
                <div class="hostel-content">
                    <h3>${hostel.name}</h3>
                    <div class="hostel-price">₹${hostel.price_per_month.toLocaleString()}/month</div>
                    <div class="hostel-rating">
                        ⭐ ${hostel.rating.toFixed(1)} (${hostel.total_reviews} reviews)
                    </div>
                    <div class="hostel-location">${hostel.location}</div>
                    <div class="hostel-facilities">
                        ${hostel.facilities.slice(0, 4).map(facility => 
                            `<span class="facility-tag">${facility}</span>`
                        ).join('')}
                        ${hostel.facilities.length > 4 ? '<span class="facility-tag">+2 more</span>' : ''}
                    </div>
                </div>
            </div>
        `).join('');
        
        showToast(`Found ${response.total} hostels`);
        
    } catch (error) {
        grid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Error loading hostels</h3>
                <p>${error.message}</p>
                <button class="btn btn-primary" onclick="searchHostels()">Retry</button>
            </div>
        `;
    } finally {
        hideLoading(searchBtn, '<i class="fas fa-search"></i> Search');
    }
}

function clearFilters() {
    currentFilters = {
        location: '',
        min_price: '',
        max_price: '',
        min_rating: '',
        facilities: [],
        sort_by: 'rating'
    };
    
    // Reset form fields
    document.getElementById('locationFilter').value = '';
    document.getElementById('minPriceFilter').value = '';
    document.getElementById('maxPriceFilter').value = '';
    document.getElementById('minRatingFilter').value = '';
    document.getElementById('sortFilter').value = 'rating';
    
    // Reset chips
    document.querySelectorAll('.facility-chip').forEach(chip => {
        chip.classList.remove('active');
    });
    
    searchHostels();
}

function viewHostel(hostelId) {
    window.location.href = `/hostel-details.html?id=${hostelId}`;
}