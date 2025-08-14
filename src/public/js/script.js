
// Search functionality
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('searchInput');
    const productsGrid = document.getElementById('products-grid');
    const categoryButtons = document.querySelectorAll('.category-btn');
    
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            const productCards = document.querySelectorAll('.product-card');
            
            productCards.forEach(card => {
                const title = card.querySelector('h3').textContent.toLowerCase();
                const description = card.querySelector('p').textContent.toLowerCase();
                
                if (title.includes(searchTerm) || description.includes(searchTerm)) {
                    card.style.display = 'block';
                    card.classList.add('animate-fade-in');
                } else {
                    card.style.display = 'none';
                }
            });

            // Show "no results" message if no products visible
            const visibleCards = Array.from(productCards).filter(card => card.style.display !== 'none');
            if (visibleCards.length === 0 && searchTerm.length > 0) {
                showNoResults();
            } else {
                hideNoResults();
            }
        });
    }

    // Category filtering
    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            const category = this.dataset.category;
            
            // Update active button
            categoryButtons.forEach(btn => btn.classList.remove('bg-purple-600'));
            this.classList.add('bg-purple-600');
            
            // Filter products (this would require category data in the cards)
            filterByCategory(category);
        });
    });

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Loading animation for product cards
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
        card.classList.add('animate-slide-up');
    });

    // Dropdown menu functionality
    const dropdownButton = document.querySelector('.group');
    if (dropdownButton) {
        dropdownButton.addEventListener('click', function(e) {
            e.stopPropagation();
            const dropdown = this.querySelector('div[class*="group-hover"]');
            if (dropdown) {
                dropdown.classList.toggle('opacity-100');
                dropdown.classList.toggle('visible');
                dropdown.classList.toggle('opacity-0');
                dropdown.classList.toggle('invisible');
            }
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', function() {
            const dropdown = dropdownButton.querySelector('div[class*="group-hover"]');
            if (dropdown) {
                dropdown.classList.add('opacity-0', 'invisible');
                dropdown.classList.remove('opacity-100', 'visible');
            }
        });
    }
});

function showNoResults() {
    let noResultsDiv = document.getElementById('no-results');
    if (!noResultsDiv) {
        noResultsDiv = document.createElement('div');
        noResultsDiv.id = 'no-results';
        noResultsDiv.className = 'col-span-full text-center py-12';
        noResultsDiv.innerHTML = `
            <div class="text-6xl mb-4">🔍</div>
            <h3 class="text-2xl font-bold text-gray-400 mb-2">Produk Tidak Ditemukan</h3>
            <p class="text-gray-500">Coba kata kunci lain atau lihat semua produk</p>
        `;
        document.getElementById('products-grid').appendChild(noResultsDiv);
    }
    noResultsDiv.style.display = 'block';
}

function hideNoResults() {
    const noResultsDiv = document.getElementById('no-results');
    if (noResultsDiv) {
        noResultsDiv.style.display = 'none';
    }
}

function filterByCategory(category) {
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
        if (category === 'all') {
            card.style.display = 'block';
        } else {
            // This would require category data in the HTML
            // For now, show all cards
            card.style.display = 'block';
        }
    });
}

// Form validation
function validateForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return false;

    const inputs = form.querySelectorAll('input[required], select[required]');
    let isValid = true;

    inputs.forEach(input => {
        if (!input.value.trim()) {
            input.classList.add('border-red-500');
            isValid = false;
        } else {
            input.classList.remove('border-red-500');
        }
    });

    return isValid;
}

// Password strength indicator
function checkPasswordStrength(password) {
    let strength = 0;
    const checks = [
        /.{8,}/, // At least 8 characters
        /[a-z]/, // Lowercase letter
        /[A-Z]/, // Uppercase letter
        /[0-9]/, // Number
        /[^A-Za-z0-9]/ // Special character
    ];

    checks.forEach(check => {
        if (check.test(password)) strength++;
    });

    return strength;
}

// Notification system
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 ${
        type === 'success' ? 'bg-green-600' : 
        type === 'error' ? 'bg-red-600' : 
        'bg-blue-600'
    } text-white transform translate-x-full transition-transform duration-300`;
    
    notification.innerHTML = `
        <div class="flex items-center">
            <span class="mr-2">${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span>
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" class="ml-4 text-xl">&times;</button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Slide in
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
    }, 100);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// Copy to clipboard
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showNotification('Berhasil disalin ke clipboard!');
    }).catch(() => {
        showNotification('Gagal menyalin ke clipboard', 'error');
    });
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount);
}

// Loading state management
function showLoading(element) {
    if (element) {
        element.disabled = true;
        element.innerHTML = '<span class="animate-spin">⏳</span> Loading...';
    }
}

function hideLoading(element, originalText) {
    if (element) {
        element.disabled = false;
        element.innerHTML = originalText;
    }
}
