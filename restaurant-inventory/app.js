/**
 * Restaurant Inventory Manager
 * A comprehensive inventory management system organized by families/categories
 */

// ========================================
// Data Store
// ========================================
const STORAGE_KEY = 'restaurant_inventory_data';

let state = {
    families: [],
    selectedFamilyId: null,
    editingFamilyId: null,
    editingItemId: null,
    currentFilter: 'all',
    searchQuery: ''
};

// ========================================
// Utility Functions
// ========================================
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function saveToStorage() {
    const dataToSave = {
        families: state.families,
        selectedFamilyId: state.selectedFamilyId
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
}

function loadFromStorage() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        const data = JSON.parse(saved);
        state.families = data.families || [];
        state.selectedFamilyId = data.selectedFamilyId || null;
    }
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠'
    };
    
    toast.innerHTML = `
        <span class="toast-icon">${icons[type]}</span>
        <span class="toast-message">${message}</span>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

function formatCurrency(value) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(value || 0);
}

// ========================================
// DOM Elements
// ========================================
const elements = {
    // Header Stats
    totalFamilies: document.getElementById('totalFamilies'),
    totalItems: document.getElementById('totalItems'),
    lowStockCount: document.getElementById('lowStockCount'),
    
    // Sidebar
    familiesList: document.getElementById('familiesList'),
    addFamilyBtn: document.getElementById('addFamilyBtn'),
    
    // Content Area
    welcomeScreen: document.getElementById('welcomeScreen'),
    welcomeAddFamily: document.getElementById('welcomeAddFamily'),
    familyDetail: document.getElementById('familyDetail'),
    familyEmoji: document.getElementById('familyEmoji'),
    familyName: document.getElementById('familyName'),
    editFamilyBtn: document.getElementById('editFamilyBtn'),
    deleteFamilyBtn: document.getElementById('deleteFamilyBtn'),
    addItemBtn: document.getElementById('addItemBtn'),
    searchItems: document.getElementById('searchItems'),
    itemsTableBody: document.getElementById('itemsTableBody'),
    emptyItems: document.getElementById('emptyItems'),
    emptyAddItem: document.getElementById('emptyAddItem'),
    
    // Modal Overlay
    modalOverlay: document.getElementById('modalOverlay'),
    
    // Family Modal
    familyModal: document.getElementById('familyModal'),
    familyModalTitle: document.getElementById('familyModalTitle'),
    familyForm: document.getElementById('familyForm'),
    familyNameInput: document.getElementById('familyNameInput'),
    emojiPicker: document.getElementById('emojiPicker'),
    selectedEmoji: document.getElementById('selectedEmoji'),
    closeFamilyModal: document.getElementById('closeFamilyModal'),
    cancelFamilyBtn: document.getElementById('cancelFamilyBtn'),
    
    // Item Modal
    itemModal: document.getElementById('itemModal'),
    itemModalTitle: document.getElementById('itemModalTitle'),
    itemForm: document.getElementById('itemForm'),
    itemNameInput: document.getElementById('itemNameInput'),
    itemQuantity: document.getElementById('itemQuantity'),
    itemUnit: document.getElementById('itemUnit'),
    itemMinStock: document.getElementById('itemMinStock'),
    itemCost: document.getElementById('itemCost'),
    itemSupplier: document.getElementById('itemSupplier'),
    itemNotes: document.getElementById('itemNotes'),
    closeItemModal: document.getElementById('closeItemModal'),
    cancelItemBtn: document.getElementById('cancelItemBtn'),
    
    // Confirm Modal
    confirmModal: document.getElementById('confirmModal'),
    confirmMessage: document.getElementById('confirmMessage'),
    closeConfirmModal: document.getElementById('closeConfirmModal'),
    cancelConfirmBtn: document.getElementById('cancelConfirmBtn'),
    confirmDeleteBtn: document.getElementById('confirmDeleteBtn')
};

// ========================================
// Render Functions
// ========================================
function updateStats() {
    const totalFamilies = state.families.length;
    const totalItems = state.families.reduce((sum, f) => sum + f.items.length, 0);
    const lowStockCount = state.families.reduce((sum, f) => {
        return sum + f.items.filter(item => {
            if (item.minStock > 0) {
                return item.quantity <= item.minStock;
            }
            return item.quantity === 0;
        }).length;
    }, 0);
    
    elements.totalFamilies.textContent = totalFamilies;
    elements.totalItems.textContent = totalItems;
    elements.lowStockCount.textContent = lowStockCount;
}

function renderFamiliesList() {
    elements.familiesList.innerHTML = state.families.map(family => {
        const isActive = family.id === state.selectedFamilyId;
        const itemCount = family.items.length;
        
        return `
            <div class="family-item ${isActive ? 'active' : ''}" data-id="${family.id}">
                <span class="emoji">${family.emoji}</span>
                <div class="details">
                    <div class="name">${family.name}</div>
                    <div class="count">${itemCount} item${itemCount !== 1 ? 's' : ''}</div>
                </div>
            </div>
        `;
    }).join('');
    
    // Add click handlers
    elements.familiesList.querySelectorAll('.family-item').forEach(item => {
        item.addEventListener('click', () => {
            selectFamily(item.dataset.id);
        });
    });
}

function renderFamilyDetail() {
    const family = state.families.find(f => f.id === state.selectedFamilyId);
    
    if (!family) {
        elements.welcomeScreen.classList.remove('hidden');
        elements.familyDetail.classList.add('hidden');
        return;
    }
    
    elements.welcomeScreen.classList.add('hidden');
    elements.familyDetail.classList.remove('hidden');
    
    elements.familyEmoji.textContent = family.emoji;
    elements.familyName.textContent = family.name;
    
    renderItemsTable(family);
}

function renderItemsTable(family) {
    let items = [...family.items];
    
    // Apply search filter
    if (state.searchQuery) {
        const query = state.searchQuery.toLowerCase();
        items = items.filter(item => 
            item.name.toLowerCase().includes(query) ||
            (item.supplier && item.supplier.toLowerCase().includes(query)) ||
            (item.notes && item.notes.toLowerCase().includes(query))
        );
    }
    
    // Apply status filter
    if (state.currentFilter === 'low') {
        items = items.filter(item => {
            if (item.minStock > 0) {
                return item.quantity > 0 && item.quantity <= item.minStock;
            }
            return false;
        });
    } else if (state.currentFilter === 'out') {
        items = items.filter(item => item.quantity === 0);
    }
    
    // Show/hide empty state
    const tableContainer = document.querySelector('.items-table-container');
    if (items.length === 0 && family.items.length === 0) {
        tableContainer.classList.add('hidden');
        elements.emptyItems.classList.remove('hidden');
    } else {
        tableContainer.classList.remove('hidden');
        elements.emptyItems.classList.add('hidden');
    }
    
    elements.itemsTableBody.innerHTML = items.map(item => {
        const status = getItemStatus(item);
        
        return `
            <tr data-id="${item.id}">
                <td><strong>${item.name}</strong></td>
                <td>${item.quantity}</td>
                <td>${item.unit}</td>
                <td>${item.minStock || '-'}</td>
                <td>${item.cost ? formatCurrency(item.cost) : '-'}</td>
                <td><span class="status-badge ${status.class}">${status.label}</span></td>
                <td>
                    <div class="table-actions">
                        <button class="btn-icon-small edit-item-btn" title="Edit Item">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                        </button>
                        <button class="btn-icon-small danger delete-item-btn" title="Delete Item">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
    
    // Add event listeners to action buttons
    elements.itemsTableBody.querySelectorAll('.edit-item-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const row = e.target.closest('tr');
            openEditItemModal(row.dataset.id);
        });
    });
    
    elements.itemsTableBody.querySelectorAll('.delete-item-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const row = e.target.closest('tr');
            confirmDeleteItem(row.dataset.id);
        });
    });
}

function getItemStatus(item) {
    if (item.quantity === 0) {
        return { class: 'out-of-stock', label: 'Out of Stock' };
    }
    if (item.minStock && item.quantity <= item.minStock) {
        return { class: 'low-stock', label: 'Low Stock' };
    }
    return { class: 'in-stock', label: 'In Stock' };
}

// ========================================
// Family Operations
// ========================================
function selectFamily(id) {
    state.selectedFamilyId = id;
    state.searchQuery = '';
    state.currentFilter = 'all';
    elements.searchItems.value = '';
    
    // Update filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === 'all');
    });
    
    renderFamiliesList();
    renderFamilyDetail();
    saveToStorage();
}

function openAddFamilyModal() {
    state.editingFamilyId = null;
    elements.familyModalTitle.textContent = 'Add Family';
    elements.familyForm.reset();
    elements.selectedEmoji.value = '🥬';
    
    // Reset emoji picker
    elements.emojiPicker.querySelectorAll('.emoji-btn').forEach(btn => {
        btn.classList.toggle('selected', btn.dataset.emoji === '🥬');
    });
    
    showModal('familyModal');
}

function openEditFamilyModal() {
    const family = state.families.find(f => f.id === state.selectedFamilyId);
    if (!family) return;
    
    state.editingFamilyId = family.id;
    elements.familyModalTitle.textContent = 'Edit Family';
    elements.familyNameInput.value = family.name;
    elements.selectedEmoji.value = family.emoji;
    
    // Set selected emoji
    elements.emojiPicker.querySelectorAll('.emoji-btn').forEach(btn => {
        btn.classList.toggle('selected', btn.dataset.emoji === family.emoji);
    });
    
    showModal('familyModal');
}

function saveFamily(e) {
    e.preventDefault();
    
    const name = elements.familyNameInput.value.trim();
    const emoji = elements.selectedEmoji.value;
    
    if (!name) {
        showToast('Please enter a family name', 'error');
        return;
    }
    
    if (state.editingFamilyId) {
        // Update existing family
        const family = state.families.find(f => f.id === state.editingFamilyId);
        if (family) {
            family.name = name;
            family.emoji = emoji;
            showToast('Family updated successfully');
        }
    } else {
        // Create new family
        const newFamily = {
            id: generateId(),
            name,
            emoji,
            items: [],
            createdAt: new Date().toISOString()
        };
        state.families.push(newFamily);
        state.selectedFamilyId = newFamily.id;
        showToast('Family created successfully');
    }
    
    hideModal();
    saveToStorage();
    renderFamiliesList();
    renderFamilyDetail();
    updateStats();
}

function confirmDeleteFamily() {
    const family = state.families.find(f => f.id === state.selectedFamilyId);
    if (!family) return;
    
    elements.confirmMessage.textContent = `Are you sure you want to delete "${family.name}" and all its items? This action cannot be undone.`;
    
    elements.confirmDeleteBtn.onclick = () => {
        deleteFamily(family.id);
        hideModal();
    };
    
    showModal('confirmModal');
}

function deleteFamily(id) {
    state.families = state.families.filter(f => f.id !== id);
    
    if (state.selectedFamilyId === id) {
        state.selectedFamilyId = state.families.length > 0 ? state.families[0].id : null;
    }
    
    saveToStorage();
    renderFamiliesList();
    renderFamilyDetail();
    updateStats();
    showToast('Family deleted successfully');
}

// ========================================
// Item Operations
// ========================================
function openAddItemModal() {
    state.editingItemId = null;
    elements.itemModalTitle.textContent = 'Add Item';
    elements.itemForm.reset();
    showModal('itemModal');
}

function openEditItemModal(itemId) {
    const family = state.families.find(f => f.id === state.selectedFamilyId);
    if (!family) return;
    
    const item = family.items.find(i => i.id === itemId);
    if (!item) return;
    
    state.editingItemId = itemId;
    elements.itemModalTitle.textContent = 'Edit Item';
    
    elements.itemNameInput.value = item.name;
    elements.itemQuantity.value = item.quantity;
    elements.itemUnit.value = item.unit;
    elements.itemMinStock.value = item.minStock || '';
    elements.itemCost.value = item.cost || '';
    elements.itemSupplier.value = item.supplier || '';
    elements.itemNotes.value = item.notes || '';
    
    showModal('itemModal');
}

function saveItem(e) {
    e.preventDefault();
    
    const family = state.families.find(f => f.id === state.selectedFamilyId);
    if (!family) return;
    
    const itemData = {
        name: elements.itemNameInput.value.trim(),
        quantity: parseFloat(elements.itemQuantity.value) || 0,
        unit: elements.itemUnit.value,
        minStock: parseFloat(elements.itemMinStock.value) || 0,
        cost: parseFloat(elements.itemCost.value) || 0,
        supplier: elements.itemSupplier.value.trim(),
        notes: elements.itemNotes.value.trim()
    };
    
    if (!itemData.name || !itemData.unit) {
        showToast('Please fill in all required fields', 'error');
        return;
    }
    
    if (state.editingItemId) {
        // Update existing item
        const itemIndex = family.items.findIndex(i => i.id === state.editingItemId);
        if (itemIndex !== -1) {
            family.items[itemIndex] = {
                ...family.items[itemIndex],
                ...itemData,
                updatedAt: new Date().toISOString()
            };
            showToast('Item updated successfully');
        }
    } else {
        // Create new item
        family.items.push({
            id: generateId(),
            ...itemData,
            createdAt: new Date().toISOString()
        });
        showToast('Item added successfully');
    }
    
    hideModal();
    saveToStorage();
    renderFamiliesList();
    renderFamilyDetail();
    updateStats();
}

function confirmDeleteItem(itemId) {
    const family = state.families.find(f => f.id === state.selectedFamilyId);
    if (!family) return;
    
    const item = family.items.find(i => i.id === itemId);
    if (!item) return;
    
    elements.confirmMessage.textContent = `Are you sure you want to delete "${item.name}"?`;
    
    elements.confirmDeleteBtn.onclick = () => {
        deleteItem(itemId);
        hideModal();
    };
    
    showModal('confirmModal');
}

function deleteItem(itemId) {
    const family = state.families.find(f => f.id === state.selectedFamilyId);
    if (!family) return;
    
    family.items = family.items.filter(i => i.id !== itemId);
    
    saveToStorage();
    renderFamiliesList();
    renderFamilyDetail();
    updateStats();
    showToast('Item deleted successfully');
}

// ========================================
// Modal Functions
// ========================================
function showModal(modalId) {
    elements.modalOverlay.classList.remove('hidden');
    
    // Hide all modals first
    elements.familyModal.classList.add('hidden');
    elements.itemModal.classList.add('hidden');
    elements.confirmModal.classList.add('hidden');
    
    // Show the requested modal
    document.getElementById(modalId).classList.remove('hidden');
    
    // Focus first input if exists
    const firstInput = document.getElementById(modalId).querySelector('input:not([type="hidden"])');
    if (firstInput) {
        setTimeout(() => firstInput.focus(), 100);
    }
}

function hideModal() {
    elements.modalOverlay.classList.add('hidden');
    elements.familyModal.classList.add('hidden');
    elements.itemModal.classList.add('hidden');
    elements.confirmModal.classList.add('hidden');
}

// ========================================
// Event Listeners
// ========================================
function initEventListeners() {
    // Add Family buttons
    elements.addFamilyBtn.addEventListener('click', openAddFamilyModal);
    elements.welcomeAddFamily.addEventListener('click', openAddFamilyModal);
    
    // Family Modal
    elements.closeFamilyModal.addEventListener('click', hideModal);
    elements.cancelFamilyBtn.addEventListener('click', hideModal);
    elements.familyForm.addEventListener('submit', saveFamily);
    
    // Emoji Picker
    elements.emojiPicker.querySelectorAll('.emoji-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            elements.emojiPicker.querySelectorAll('.emoji-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            elements.selectedEmoji.value = btn.dataset.emoji;
        });
    });
    
    // Family Actions
    elements.editFamilyBtn.addEventListener('click', openEditFamilyModal);
    elements.deleteFamilyBtn.addEventListener('click', confirmDeleteFamily);
    
    // Add Item buttons
    elements.addItemBtn.addEventListener('click', openAddItemModal);
    elements.emptyAddItem.addEventListener('click', openAddItemModal);
    
    // Item Modal
    elements.closeItemModal.addEventListener('click', hideModal);
    elements.cancelItemBtn.addEventListener('click', hideModal);
    elements.itemForm.addEventListener('submit', saveItem);
    
    // Confirm Modal
    elements.closeConfirmModal.addEventListener('click', hideModal);
    elements.cancelConfirmBtn.addEventListener('click', hideModal);
    
    // Modal Overlay click to close
    elements.modalOverlay.addEventListener('click', (e) => {
        if (e.target === elements.modalOverlay) {
            hideModal();
        }
    });
    
    // Search
    elements.searchItems.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        const family = state.families.find(f => f.id === state.selectedFamilyId);
        if (family) {
            renderItemsTable(family);
        }
    });
    
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.currentFilter = btn.dataset.filter;
            
            const family = state.families.find(f => f.id === state.selectedFamilyId);
            if (family) {
                renderItemsTable(family);
            }
        });
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            hideModal();
        }
    });
}

// ========================================
// Initialize App
// ========================================
function init() {
    loadFromStorage();
    initEventListeners();
    updateStats();
    renderFamiliesList();
    renderFamilyDetail();
    
    // If no families exist, show welcome screen
    if (state.families.length === 0) {
        elements.welcomeScreen.classList.remove('hidden');
        elements.familyDetail.classList.add('hidden');
    }
}

// Start the app when DOM is ready
document.addEventListener('DOMContentLoaded', init);
