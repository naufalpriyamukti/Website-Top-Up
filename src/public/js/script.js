
// Main JavaScript file for retro game shop

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    // Add retro effects
    addRetroEffects();
    
    // Initialize drag and drop if exists
    initializeDragDrop();
    
    // Initialize package management if exists
    initializePackageManagement();
});

function addRetroEffects() {
    // Add glow effect to important elements
    const glowElements = document.querySelectorAll('.retro-glow, h1, h2, .text-yellow-400');
    glowElements.forEach(element => {
        element.style.textShadow = '0 0 10px currentColor';
    });
    
    // Add hover effects to cards
    const cards = document.querySelectorAll('.retro-card, .bg-gray-800');
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
            this.style.boxShadow = '0 10px 30px rgba(139, 92, 246, 0.3)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = '';
        });
    });
}

function initializeDragDrop() {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('product_image');
    
    if (!dropZone || !fileInput) return;
    
    dropZone.addEventListener('dragover', function(e) {
        e.preventDefault();
        this.classList.add('drag-over');
    });
    
    dropZone.addEventListener('dragleave', function(e) {
        e.preventDefault();
        this.classList.remove('drag-over');
    });
    
    dropZone.addEventListener('drop', function(e) {
        e.preventDefault();
        this.classList.remove('drag-over');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            fileInput.files = files;
            updateFileName(files[0].name);
        }
    });
    
    dropZone.addEventListener('click', function() {
        fileInput.click();
    });
    
    fileInput.addEventListener('change', function() {
        if (this.files.length > 0) {
            updateFileName(this.files[0].name);
        }
    });
    
    function updateFileName(fileName) {
        const fileNameSpan = document.getElementById('fileName');
        if (fileNameSpan) {
            fileNameSpan.textContent = fileName;
        }
    }
}

function initializePackageManagement() {
    const addPackageBtn = document.getElementById('addPackage');
    const packagesContainer = document.getElementById('packagesContainer');
    
    if (!addPackageBtn || !packagesContainer) return;
    
    let packageCount = packagesContainer.children.length;
    
    addPackageBtn.addEventListener('click', function() {
        const packageDiv = createPackageElement(packageCount);
        packagesContainer.appendChild(packageDiv);
        packageCount++;
    });
    
    // Add remove functionality to existing packages
    document.querySelectorAll('.remove-package').forEach(btn => {
        btn.addEventListener('click', function() {
            this.parentElement.remove();
        });
    });
}

function createPackageElement(index) {
    const div = document.createElement('div');
    div.className = 'package-item';
    div.innerHTML = `
        <div class="flex justify-between items-start mb-4">
            <h4 class="text-white font-medium">Package ${index + 1}</h4>
            <button type="button" class="remove-package bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded text-xs">
                Remove
            </button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label class="block text-sm font-medium text-gray-300 mb-2">Package Name</label>
                <input type="text" name="packages[${index}][name]" required
                       class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                       placeholder="e.g., 100 Diamond">
            </div>
            <div>
                <label class="block text-sm font-medium text-gray-300 mb-2">Price (Rp)</label>
                <input type="number" name="packages[${index}][price]" required
                       class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                       placeholder="15000">
            </div>
        </div>
    `;
    
    // Add remove functionality
    div.querySelector('.remove-package').addEventListener('click', function() {
        div.remove();
    });
    
    return div;
}

// Utility functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR'
    }).format(amount);
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 px-6 py-4 rounded-lg text-white font-medium z-50 ${
        type === 'success' ? 'bg-green-600' : 
        type === 'error' ? 'bg-red-600' : 
        'bg-blue-600'
    }`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

// Global error handling
window.addEventListener('error', function(e) {
    console.error('Global error:', e.error);
});
