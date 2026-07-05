/**
 * StyleAI - Digital Fashion Closet Application
 * Complete JavaScript Implementation
 * Production-Ready Code with Modular Architecture
 */

// ============================================
// APP INITIALIZATION & STATE MANAGEMENT
// ============================================

class StyleAIApp {
    constructor() {
        this.state = {
            currentPage: 'home',
            currentTheme: this.getStoredTheme() || 'dark',
            wardrobe: this.loadFromStorage('wardrobe') || [],
            favorites: this.loadFromStorage('favorites') || [],
            outfits: this.loadFromStorage('outfits') || [],
            settings: this.loadFromStorage('settings') || this.getDefaultSettings(),
            chatHistory: this.loadFromStorage('chatHistory') || [],
            outfitHistory: this.loadFromStorage('outfitHistory') || [],
            stats: this.loadFromStorage('stats') || this.getDefaultStats(),
            selectedDate: new Date(),
            tryOnPhoto: null,
        };

        this.initializeApp();
    }

    // ============ INITIALIZATION ============
    initializeApp() {
        this.applyTheme(this.state.currentTheme);
        this.setupEventListeners();
        this.setupInteractiveBackground();
        this.loadHomePage();
        this.hideLoadingScreen();
        this.updateDashboard();
        this.initializeWeather();
    }

    hideLoadingScreen() {
        setTimeout(() => {
            const loadingScreen = document.getElementById('loading-screen');
            loadingScreen.classList.remove('active');
        }, 1000);
    }

    // ============ STORAGE MANAGEMENT ============
    loadFromStorage(key) {
        try {
            const data = localStorage.getItem(`styleai_${key}`);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error(`Error loading ${key} from storage:`, error);
            return null;
        }
    }

    saveToStorage(key, value) {
        try {
            localStorage.setItem(`styleai_${key}`, JSON.stringify(value));
        } catch (error) {
            console.error(`Error saving ${key} to storage:`, error);
            this.showToast('Storage error. Please clear some space.', 'error');
        }
    }

    // ============ DEFAULT SETTINGS ============
    getDefaultSettings() {
        return {
            preferredStyle: 'casual',
            favoriteColors: ['black', 'white', 'navy'],
            climate: 'temperate',
            theme: 'dark',
            aiRecommendations: true,
            weatherSuggestions: true,
            dailyTips: true,
        };
    }

    getDefaultStats() {
        return {
            totalItems: 0,
            itemsWorn: {},
            outfitsCreated: 0,
            favoriteOutfits: 0,
            lastUpdated: new Date().toISOString(),
        };
    }

    getStoredTheme() {
        return localStorage.getItem('styleai_theme') || 'dark';
    }

    // ============ EVENT LISTENERS SETUP ============
    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.currentTarget.dataset.page;
                this.navigateTo(page);
            });
        });

        // Theme toggle
        document.getElementById('theme-toggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Sidebar toggle
        const sidebarToggle = document.getElementById('sidebar-toggle');
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', () => {
                document.getElementById('sidebar').classList.toggle('collapsed');
                document.querySelector('.main-content').classList.toggle('sidebar-collapsed');
            });
        }

        // Closet page events
        this.setupClosetEvents();

        // Stylist page events
        this.setupStylistEvents();

        // Generator page events
        this.setupGeneratorEvents();

        // Try-on page events
        this.setupTryOnEvents();

        // Planner page events
        this.setupPlannerEvents();

        // Favorites page events
        this.setupFavoritesEvents();

        // Settings page events
        this.setupSettingsEvents();

        // Global search
        document.getElementById('global-search').addEventListener('input', (e) => {
            this.globalSearch(e.target.value);
        });

        // Modal close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.target.closest('.modal').classList.remove('active');
            });
        });

        // Close modal on background click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        });
    }

    // ============ CLOSET PAGE SETUP ============
    setupClosetEvents() {
        const uploadArea = document.getElementById('upload-area');
        const fileInput = document.getElementById('file-input');

        // Upload area drag and drop
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const files = e.dataTransfer.files;
            this.handleFileUpload(files);
        });

        uploadArea.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', (e) => this.handleFileUpload(e.target.files));

        // Filter events
        document.getElementById('category-filter').addEventListener('change', () => this.filterWardrobe());
        document.getElementById('color-filter').addEventListener('change', () => this.filterWardrobe());
        document.getElementById('season-filter').addEventListener('change', () => this.filterWardrobe());
        document.getElementById('occasion-filter').addEventListener('change', () => this.filterWardrobe());
        document.getElementById('reset-filters').addEventListener('click', () => this.resetFilters());
    }

    // ============ STYLIST PAGE SETUP ============
    setupStylistEvents() {
        const chatInput = document.getElementById('chat-input');
        const sendBtn = document.getElementById('send-message-btn');

        sendBtn.addEventListener('click', () => this.sendChatMessage());
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendChatMessage();
        });

        document.querySelectorAll('.suggestion-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                chatInput.value = btn.dataset.query;
                this.sendChatMessage();
            });
        });
    }

    // ============ GENERATOR PAGE SETUP ============
    setupGeneratorEvents() {
        document.querySelectorAll('.toggle-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const group = e.target.parentElement;
                group.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
            });
        });

        document.getElementById('generate-btn').addEventListener('click', () => this.generateOutfit());
        document.getElementById('save-outfit-btn')?.addEventListener('click', () => this.saveCurrentOutfit());
        document.getElementById('regenerate-btn')?.addEventListener('click', () => this.generateOutfit());
        document.getElementById('schedule-outfit-btn')?.addEventListener('click', () => this.scheduleOutfit());
    }

    // ============ TRY-ON PAGE SETUP ============
    setupTryOnEvents() {
        const tryOnUploadArea = document.getElementById('tryon-upload-area');
        const tryOnInput = document.getElementById('tryon-file-input');

        tryOnUploadArea.addEventListener('click', () => tryOnInput.click());
        tryOnInput.addEventListener('change', (e) => this.handleTryOnPhotoUpload(e.target.files));

        tryOnUploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            tryOnUploadArea.classList.add('dragover');
        });

        tryOnUploadArea.addEventListener('dragleave', () => {
            tryOnUploadArea.classList.remove('dragover');
        });

        tryOnUploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            tryOnUploadArea.classList.remove('dragover');
            this.handleTryOnPhotoUpload(e.dataTransfer.files);
        });
    }

    // ============ PLANNER PAGE SETUP ============
    setupPlannerEvents() {
        document.getElementById('prev-month').addEventListener('click', () => this.previousMonth());
        document.getElementById('next-month').addEventListener('click', () => this.nextMonth());
        document.getElementById('assign-outfit-btn')?.addEventListener('click', () => this.assignOutfitToDay());
    }

    // ============ FAVORITES PAGE SETUP ============
    setupFavoritesEvents() {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.filterFavorites(e.target.dataset.filter);
            });
        });
    }

    // ============ SETTINGS PAGE SETUP ============
    setupSettingsEvents() {
        document.querySelectorAll('.theme-option').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const theme = e.target.dataset.theme;
                this.applyTheme(theme);
                this.state.currentTheme = theme;
                this.saveToStorage('theme', theme);
            });
        });

        document.getElementById('export-data-btn').addEventListener('click', () => this.exportData());
        document.getElementById('import-data-btn').addEventListener('click', () => {
            document.getElementById('import-file-input').click();
        });
        document.getElementById('import-file-input').addEventListener('change', (e) => this.importData(e.target.files[0]));
        document.getElementById('clear-data-btn').addEventListener('click', () => this.clearAllData());

        document.getElementById('preferred-style').addEventListener('change', (e) => {
            this.state.settings.preferredStyle = e.target.value;
            this.saveToStorage('settings', this.state.settings);
        });

        document.getElementById('favorite-colors').addEventListener('change', (e) => {
            this.state.settings.favoriteColors = e.target.value.split(',').map(c => c.trim());
            this.saveToStorage('settings', this.state.settings);
        });

        document.getElementById('climate-setting').addEventListener('change', (e) => {
            this.state.settings.climate = e.target.value;
            this.saveToStorage('settings', this.state.settings);
        });

        // Checkboxes
        document.getElementById('ai-recommendations').addEventListener('change', (e) => {
            this.state.settings.aiRecommendations = e.target.checked;
            this.saveToStorage('settings', this.state.settings);
        });

        document.getElementById('weather-suggestions').addEventListener('change', (e) => {
            this.state.settings.weatherSuggestions = e.target.checked;
            this.saveToStorage('settings', this.state.settings);
        });

        document.getElementById('daily-tips').addEventListener('change', (e) => {
            this.state.settings.dailyTips = e.target.checked;
            this.saveToStorage('settings', this.state.settings);
        });
    }

    // ============ THEME MANAGEMENT ============
    toggleTheme() {
        const newTheme = this.state.currentTheme === 'dark' ? 'light' : 'dark';
        this.applyTheme(newTheme);
        this.state.currentTheme = newTheme;
        this.saveToStorage('theme', newTheme);
    }

    applyTheme(theme) {
        const html = document.documentElement;
        if (theme === 'auto') {
            const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            theme = isDark ? 'dark' : 'light';
        }

        html.setAttribute('data-theme', theme);
        localStorage.setItem('styleai_theme', theme);

        const icon = document.querySelector('.theme-icon');
        if (icon) {
            icon.textContent = theme === 'dark' ? '☀️' : '🌙';
        }
    }

    // ============ PAGE NAVIGATION ============
    navigateTo(page) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('active'));

        // Show selected page
        const pageElement = document.getElementById(`page-${page}`);
        if (pageElement) {
            pageElement.classList.add('active');
        }

        // Update active menu item
        document.querySelector(`[data-page="${page}"]`)?.classList.add('active');

        // Update page title
        const titles = {
            home: 'Welcome to StyleAI',
            closet: 'My Closet',
            stylist: 'AI Stylist',
            generator: 'Outfit Generator',
            tryon: 'Virtual Try-On',
            planner: 'Outfit Planner',
            favorites: 'Favorites',
            settings: 'Settings'
        };

        document.getElementById('page-title').textContent = titles[page];

        // Initialize page-specific content
        if (page === 'closet') this.loadClosetPage();
        else if (page === 'planner') this.loadPlannerPage();
        else if (page === 'favorites') this.loadFavoritesPage();
        else if (page === 'settings') this.loadSettingsPage();

        this.state.currentPage = page;
    }

    // ============ FILE UPLOAD & IMAGE HANDLING ============
    handleFileUpload(files) {
        const maxFileSize = 5 * 1024 * 1024; // 5MB

        Array.from(files).forEach(file => {
            if (!file.type.startsWith('image/')) {
                this.showToast('Please upload image files only', 'error');
                return;
            }

            if (file.size > maxFileSize) {
                this.showToast('File size must be less than 5MB', 'error');
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => {
                this.addClothingItem(e.target.result, file.name);
            };
            reader.readAsDataURL(file);
        });
    }

    addClothingItem(imageData, fileName) {
        // Create a modal to get item details
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content">
                <button class="modal-close">&times;</button>
                <div class="modal-body">
                    <h3>Add Clothing Item Details</h3>
                    <div style="display:flex; gap: 2rem;">
                        <img src="${imageData}" style="width:200px; height:200px; object-fit:cover; border-radius:10px;">
                        <div style="flex:1;">
                            <div class="setting-item">
                                <label>Item Name:</label>
                                <input type="text" id="item-name" placeholder="e.g., Black T-shirt" value="">
                            </div>
                            <div class="setting-item">
                                <label>Category:</label>
                                <select id="item-category">
                                    <option value="tops">Tops</option>
                                    <option value="bottoms">Bottoms</option>
                                    <option value="dresses">Dresses</option>
                                    <option value="footwear">Footwear</option>
                                    <option value="accessories">Accessories</option>
                                    <option value="outerwear">Outerwear</option>
                                </select>
                            </div>
                            <div class="setting-item">
                                <label>Color:</label>
                                <input type="text" id="item-color" placeholder="e.g., black, navy">
                            </div>
                            <div class="setting-item">
                                <label>Season:</label>
                                <select id="item-season">
                                    <option value="">All Seasons</option>
                                    <option value="spring">Spring</option>
                                    <option value="summer">Summer</option>
                                    <option value="fall">Fall</option>
                                    <option value="winter">Winter</option>
                                </select>
                            </div>
                            <div class="setting-item">
                                <label>Occasion:</label>
                                <select id="item-occasion">
                                    <option value="">Casual</option>
                                    <option value="formal">Formal</option>
                                    <option value="party">Party</option>
                                    <option value="work">Work</option>
                                    <option value="sports">Sports</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <div class="modal-actions">
                        <button class="btn btn-secondary" id="cancel-item">Cancel</button>
                        <button class="btn btn-primary" id="add-item">Add Item</button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        const closeBtn = modal.querySelector('.modal-close');
        const cancelBtn = modal.querySelector('#cancel-item');
        const addBtn = modal.querySelector('#add-item');

        const cleanup = () => {
            modal.remove();
        };

        closeBtn.addEventListener('click', cleanup);
        cancelBtn.addEventListener('click', cleanup);

        addBtn.addEventListener('click', () => {
            const name = document.getElementById('item-name').value.trim();
            const category = document.getElementById('item-category').value;
            const color = document.getElementById('item-color').value.trim();
            const season = document.getElementById('item-season').value;
            const occasion = document.getElementById('item-occasion').value;

            if (!name || !color) {
                this.showToast('Please fill in all required fields', 'error');
                return;
            }

            const item = {
                id: Date.now().toString(),
                name,
                category,
                color,
                season,
                occasion,
                image: imageData,
                dateAdded: new Date().toISOString(),
                timesWorn: 0,
            };

            this.state.wardrobe.push(item);
            this.saveToStorage('wardrobe', this.state.wardrobe);
            this.showToast(`${name} added to your wardrobe!`, 'success');
            cleanup();
            this.displayWardrobe();
            this.updateDashboard();
        });
    }

    // ============ WARDROBE DISPLAY & FILTERING ============
    displayWardrobe() {
        const grid = document.getElementById('wardrobe-grid');
        const items = this.state.wardrobe;

        if (items.length === 0) {
            grid.innerHTML = '<p class="empty-message">No items yet. Upload your first clothing item!</p>';
            return;
        }

        grid.innerHTML = items.map(item => `
            <div class="clothing-item" data-item-id="${item.id}">
                <img src="${item.image}" alt="${item.name}">
                <div class="item-overlay">
                    <div class="item-info-overlay">
                        <p><strong>${item.name}</strong></p>
                        <p>${item.category} • ${item.color}</p>
                        <p>Worn: ${item.timesWorn} times</p>
                    </div>
                    <div class="item-actions-overlay">
                        <button class="item-action-btn" onclick="app.viewItemDetails('${item.id}')">View</button>
                        <button class="item-action-btn" onclick="app.toggleItemFavorite('${item.id}')">♥</button>
                    </div>
                </div>
                ${item.timesWorn > 5 ? '<div class="item-badge">Popular</div>' : ''}
            </div>
        `).join('');

        // Add click event to open modal
        document.querySelectorAll('.clothing-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (!e.target.closest('.item-actions-overlay button')) {
                    this.viewItemDetails(item.dataset.itemId);
                }
            });
        });
    }

    filterWardrobe() {
        const categoryFilter = document.getElementById('category-filter').value;
        const colorFilter = document.getElementById('color-filter').value;
        const seasonFilter = document.getElementById('season-filter').value;
        const occasionFilter = document.getElementById('occasion-filter').value;

        const filtered = this.state.wardrobe.filter(item => {
            if (categoryFilter && item.category !== categoryFilter) return false;
            if (colorFilter && !item.color.toLowerCase().includes(colorFilter.toLowerCase())) return false;
            if (seasonFilter && item.season && item.season !== seasonFilter) return false;
            if (occasionFilter && item.occasion !== occasionFilter) return false;
            return true;
        });

        const grid = document.getElementById('wardrobe-grid');
        if (filtered.length === 0) {
            grid.innerHTML = '<p class="empty-message">No items match your filters</p>';
            return;
        }

        grid.innerHTML = filtered.map(item => `
            <div class="clothing-item" data-item-id="${item.id}">
                <img src="${item.image}" alt="${item.name}">
                <div class="item-overlay">
                    <div class="item-info-overlay">
                        <p><strong>${item.name}</strong></p>
                        <p>${item.category} • ${item.color}</p>
                    </div>
                    <div class="item-actions-overlay">
                        <button class="item-action-btn" onclick="app.viewItemDetails('${item.id}')">View</button>
                        <button class="item-action-btn" onclick="app.toggleItemFavorite('${item.id}')">♥</button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    resetFilters() {
        document.getElementById('category-filter').value = '';
        document.getElementById('color-filter').value = '';
        document.getElementById('season-filter').value = '';
        document.getElementById('occasion-filter').value = '';
        this.displayWardrobe();
    }

    viewItemDetails(itemId) {
        const item = this.state.wardrobe.find(i => i.id === itemId);
        if (!item) return;

        const modal = document.getElementById('item-modal');
        document.getElementById('item-modal-image').src = item.image;
        document.getElementById('item-modal-name').textContent = item.name;
        document.getElementById('item-modal-category').textContent = item.category;
        document.getElementById('item-modal-color').textContent = item.color;
        document.getElementById('item-modal-season').textContent = item.season || 'All';
        document.getElementById('item-modal-occasion').textContent = item.occasion || 'All';
        document.getElementById('item-modal-worn').textContent = item.timesWorn;
        document.getElementById('item-modal-date').textContent = new Date(item.dateAdded).toLocaleDateString();

        const isFavorite = this.state.favorites.some(f => f.id === item.id);
        const favoriteBtn = document.getElementById('item-favorite-btn');
        favoriteBtn.textContent = isFavorite ? '❌ Remove from Favorites' : '♥ Add to Favorites';
        favoriteBtn.onclick = () => this.toggleItemFavorite(itemId);

        document.getElementById('item-edit-btn').onclick = () => this.editItem(itemId);
        document.getElementById('item-delete-btn').onclick = () => this.deleteItem(itemId);

        modal.classList.add('active');
    }

    toggleItemFavorite(itemId) {
        const item = this.state.wardrobe.find(i => i.id === itemId);
        if (!item) return;

        const index = this.state.favorites.findIndex(f => f.id === itemId);
        if (index === -1) {
            this.state.favorites.push(item);
            this.showToast('Added to favorites!', 'success');
        } else {
            this.state.favorites.splice(index, 1);
            this.showToast('Removed from favorites', 'success');
        }

        this.saveToStorage('favorites', this.state.favorites);
        this.updateDashboard();
    }

    editItem(itemId) {
        const item = this.state.wardrobe.find(i => i.id === itemId);
        if (!item) return;

        // Simple edit dialog
        const newName = prompt('Item name:', item.name);
        if (newName) {
            item.name = newName;
            this.saveToStorage('wardrobe', this.state.wardrobe);
            this.showToast('Item updated!', 'success');
            this.displayWardrobe();
            document.getElementById('item-modal').classList.remove('active');
        }
    }

    deleteItem(itemId) {
        if (!confirm('Are you sure you want to delete this item?')) return;

        const index = this.state.wardrobe.findIndex(i => i.id === itemId);
        if (index !== -1) {
            this.state.wardrobe.splice(index, 1);
            this.saveToStorage('wardrobe', this.state.wardrobe);
            this.showToast('Item deleted', 'success');
            this.displayWardrobe();
            document.getElementById('item-modal').classList.remove('active');
            this.updateDashboard();
        }
    }

    // ============ CLOSET PAGE LOADER ============
    loadClosetPage() {
        this.displayWardrobe();
    }

    // ============ AI STYLIST CHAT ============
    sendChatMessage() {
        const input = document.getElementById('chat-input');
        const message = input.value.trim();

        if (!message) return;

        // Add user message
        this.addChatMessage(message, 'user');
        input.value = '';

        // Simulate AI response delay
        setTimeout(() => {
            const response = this.generateAIResponse(message);
            this.addChatMessage(response, 'bot');
        }, 500 + Math.random() * 1000);
    }

    addChatMessage(content, sender) {
        const messagesContainer = document.getElementById('chat-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        messageDiv.innerHTML = `<div class="message-content"><p>${content}</p></div>`;
        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;

        // Save chat history
        this.state.chatHistory.push({ sender, content, timestamp: new Date().toISOString() });
        this.saveToStorage('chatHistory', this.state.chatHistory);
    }

    generateAIResponse(userMessage) {
        const message = userMessage.toLowerCase();

        // Fashion advice database
        const responses = {
            'what should i wear today': [
                `Based on your wardrobe, I'd suggest a casual look! Try pairing a neutral top with your comfortable bottoms. Keep it simple and comfortable.`,
                `Let's go with a versatile outfit! Consider mixing classic pieces from your collection for an effortless look.`,
            ],
            'interview': [
                `For an interview, I recommend dressing professionally. A structured blazer with classic bottoms would be perfect. Keep colors neutral like black, navy, or gray.`,
                `Interview outfit suggestion: Pair a professional top with tailored pants or skirt. Add a blazer for authority. Stick to neutral colors for a classic look.`,
            ],
            'black jeans': [
                `Black jeans are incredibly versatile! Pair them with a white tee and sneakers for casual, or dress them up with a blouse and heels for evening.`,
                `Black jeans work great with almost anything! Try pairing with a striped shirt, solid color top, or layered look. Neutral tones complement them best.`,
            ],
            'casual outfit': [
                `For a casual look, I'd suggest: comfortable jeans, a relaxed tee, and sneakers. Add a light jacket if you need warmth.`,
                `Go for comfort! Pair casual bottoms with a cozy top. Sneakers or comfortable flats work great.`,
            ],
            'color matching': [
                `Here are some great color combinations: Black with white or gold, Navy with light blue or white, Earth tones together, or pastels for a softer look.`,
                `Try complementary colors! Blues with oranges, purples with yellows, or go monochromatic for a sophisticated look.`,
            ],
            'outfit recommendation': [
                `Let me analyze your wardrobe... I'd recommend trying a ${this.getRandomCategory()} with ${this.getRandomColor()} accents for a balanced look!`,
                `Based on your style, try pairing pieces in similar color families. Mixing textures also adds visual interest!`,
            ],
            'fashion tips': [
                `Pro tip: Always consider the occasion and weather. Layering is key for versatility!`,
                `Fashion advice: Invest in basics, add personality with accessories. Balance proportions - loose with fitted.`,
            ],
            'help': [
                `I'm your AI fashion stylist! I can help with outfit suggestions, color matching, styling advice, and more. Ask me anything about fashion!`,
                `I'm here to help! You can ask me about outfit ideas, color combinations, styling tips, and fashion advice. What would you like?`,
            ],
        };

        // Find matching response
        for (const [key, responseList] of Object.entries(responses)) {
            if (message.includes(key)) {
                return responseList[Math.floor(Math.random() * responseList.length)];
            }
        }

        // Default responses
        const defaultResponses = [
            `That's a great question! For ${userMessage}, I'd recommend focusing on comfort and personal style. What items do you have in mind?`,
            `Interesting question about fashion! To give you the best advice, could you tell me more about the occasion and your current mood?`,
            `I can definitely help with that! Consider your wardrobe basics and add personality with accessories.`,
            `That's all about finding what works for you! Would you like me to suggest specific pieces from your wardrobe?`,
        ];

        return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
    }

    getRandomCategory() {
        const categories = ['dress', 'top', 'blouse', 'sweater', 'jacket'];
        return categories[Math.floor(Math.random() * categories.length)];
    }

    getRandomColor() {
        const colors = ['navy', 'white', 'black', 'burgundy', 'forest green'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    // ============ OUTFIT GENERATOR ============
    generateOutfit() {
        if (this.state.wardrobe.length < 2) {
            this.showToast('Please add at least 2 items to your wardrobe first', 'error');
            return;
        }

        const outfitType = document.querySelector('[data-type].toggle-btn.active')?.dataset.type || 'casual';
        const season = document.querySelector('[data-season].toggle-btn.active')?.dataset.season || 'all';
        const primaryColor = document.getElementById('primary-color').value.toLowerCase() || '';
        const secondaryColor = document.getElementById('secondary-color').value.toLowerCase() || '';

        // Filter items based on criteria
        let availableItems = this.state.wardrobe.filter(item => {
            if (season !== 'all' && item.season && item.season !== season) return false;
            if (outfitType && item.occasion && item.occasion !== outfitType && outfitType !== 'casual') return false;
            if (primaryColor && !item.color.toLowerCase().includes(primaryColor)) {
                if (secondaryColor && !item.color.toLowerCase().includes(secondaryColor)) {
                    return false;
                }
            }
            return true;
        });

        if (availableItems.length < 2) {
            availableItems = this.state.wardrobe.slice(0, 5);
        }

        // Select items from different categories
        const categories = ['tops', 'bottoms', 'dresses', 'footwear', 'accessories'];
        const outfit = [];

        categories.forEach(cat => {
            const itemsInCategory = availableItems.filter(i => i.category === cat);
            if (itemsInCategory.length > 0) {
                outfit.push(itemsInCategory[Math.floor(Math.random() * itemsInCategory.length)]);
            }
        });

        if (outfit.length === 0) {
            outfit.push(...availableItems.slice(0, 3));
        }

        // Calculate confidence score
        const confidence = this.calculateConfidenceScore(outfit, outfitType);

        // Display outfit
        this.displayGeneratedOutfit(outfit, confidence);

        // Save to history
        const outfitRecord = {
            id: Date.now().toString(),
            items: outfit,
            type: outfitType,
            confidence,
            createdAt: new Date().toISOString(),
        };

        this.state.outfitHistory.push(outfitRecord);
        this.saveToStorage('outfitHistory', this.state.outfitHistory);
    }

    displayGeneratedOutfit(outfit, confidence) {
        const resultDiv = document.getElementById('outfit-result');
        const detailsDiv = document.getElementById('outfit-details');
        const actionsDiv = document.getElementById('outfit-actions');

        resultDiv.innerHTML = `
            <div class="outfit-grid-display">
                ${outfit.map(item => `
                    <div class="outfit-item-card">
                        <img src="${item.image}" alt="${item.name}">
                    </div>
                `).join('')}
            </div>
        `;

        // Update confidence score
        document.getElementById('confidence-fill').style.width = confidence + '%';
        document.getElementById('confidence-text').textContent = `Score: ${confidence}%`;

        // Update breakdown
        const breakdownList = document.getElementById('outfit-breakdown-list');
        breakdownList.innerHTML = outfit.map(item => `
            <div class="breakdown-item">
                <strong>${item.name}</strong> - ${item.category}
                <br>
                <small>${item.color}</small>
            </div>
        `).join('');

        // Update styling notes
        document.getElementById('styling-notes-text').innerHTML = this.generateStylingTips(outfit);

        detailsDiv.style.display = 'block';
        actionsDiv.style.display = 'flex';

        // Store current outfit for saving
        this.currentOutfit = outfit;
    }

    calculateConfidenceScore(outfit, outfitType) {
        let score = 50; // Base score

        // Color harmony bonus
        const colors = outfit.map(i => i.color.toLowerCase());
        if (this.checkColorHarmony(colors)) score += 20;

        // Category diversity bonus
        const categories = new Set(outfit.map(i => i.category));
        if (categories.size >= 3) score += 15;

        // Occasion match bonus
        if (outfitType !== 'casual') {
            const matchingItems = outfit.filter(i => i.occasion === outfitType).length;
            score += matchingItems * 5;
        }

        // Season match bonus
        const seasonalItems = outfit.filter(i => !i.season || i.season === 'all').length;
        score += seasonalItems * 3;

        return Math.min(100, Math.max(60, score));
    }

    checkColorHarmony(colors) {
        // Simplified color harmony check
        const neutrals = ['black', 'white', 'gray', 'navy'];
        const neutralCount = colors.filter(c => neutrals.some(n => c.includes(n))).length;
        return neutralCount >= colors.length / 2;
    }

    generateStylingTips(outfit) {
        const tips = [
            '✓ Color coordination: Mix neutral and accent colors for balance',
            '✓ Proportion: Balance loose tops with fitted bottoms',
            '✓ Layering: Add depth with varied textures',
            '✓ Accessories: Keep them minimal with bold outfits',
            '✓ Confidence: You rock this look!',
        ];

        return tips.join('<br>');
    }

    saveCurrentOutfit() {
        if (!this.currentOutfit) return;

        const outfit = {
            id: Date.now().toString(),
            items: this.currentOutfit,
            savedAt: new Date().toISOString(),
        };

        this.state.outfits.push(outfit);
        this.state.favorites.push(...this.currentOutfit);
        this.saveToStorage('outfits', this.state.outfits);
        this.saveToStorage('favorites', this.state.favorites);
        this.showToast('Outfit saved to favorites!', 'success');
    }

    scheduleOutfit() {
        this.navigateTo('planner');
        this.showToast('Navigate to the planner to schedule this outfit', 'success');
    }

    // ============ VIRTUAL TRY-ON ============
    handleTryOnPhotoUpload(files) {
        if (files.length === 0) return;

        const file = files[0];
        const reader = new FileReader();

        reader.onload = (e) => {
            this.state.tryOnPhoto = e.target.result;

            // Show preview
            const preview = document.getElementById('tryon-photo-preview');
            const img = document.getElementById('tryon-preview-img');
            img.src = e.target.result;
            preview.style.display = 'block';

            // Load available outfits
            this.loadTryOnOutfits();
            this.showToast('Photo uploaded! Select an outfit to try', 'success');
        };

        reader.readAsDataURL(file);
    }

    loadTryOnOutfits() {
        const container = document.getElementById('tryon-outfit-list');

        if (this.state.outfits.length === 0) {
            container.innerHTML = '<p class="empty-message">Generate or save an outfit first</p>';
            return;
        }

        container.innerHTML = this.state.outfits.map(outfit => `
            <div class="outfit-option" onclick="app.selectOutfitForTryOn('${outfit.id}')">
                <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:5px;margin-bottom:10px;">
                    ${outfit.items.slice(0, 4).map(item => `
                        <img src="${item.image}" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:5px;">
                    `).join('')}
                </div>
                <p>Outfit ${this.state.outfits.indexOf(outfit) + 1}</p>
            </div>
        `).join('');
    }

    selectOutfitForTryOn(outfitId) {
        const outfit = this.state.outfits.find(o => o.id === outfitId);
        if (!outfit) return;

        // Deselect others
        document.querySelectorAll('.outfit-option').forEach(opt => opt.classList.remove('selected'));

        // Select this one
        event.currentTarget.classList.add('selected');

        // Create composite image (simple version - overlay)
        this.displayTryOnResult(outfit);
    }

    displayTryOnResult(outfit) {
        const resultDiv = document.getElementById('tryon-result');
        const basePhoto = this.state.tryOnPhoto;

        // Create a canvas to composite images
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        const img = new Image();
        img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;

            // Draw base photo
            ctx.drawImage(img, 0, 0);

            // Add a semi-transparent overlay with outfit items
            ctx.fillStyle = 'rgba(255, 107, 157, 0.05)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Add outfit info as text
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.font = 'bold 20px Arial';
            ctx.fillText('Virtual Try-On Preview', 20, 50);

            ctx.font = '14px Arial';
            let yPos = 90;
            outfit.items.forEach(item => {
                ctx.fillText(`• ${item.name} (${item.color})`, 20, yPos);
                yPos += 25;
            });

            resultDiv.innerHTML = `
                <img src="${canvas.toDataURL()}" style="width:100%;height:auto;border-radius:10px;">
                <div style="margin-top:20px;text-align:center;">
                    <p style="color:var(--text-secondary);">This is a preview. In a real app, AI would overlay clothing on your photo.</p>
                </div>
            `;
        };

        img.src = basePhoto;
    }

    // ============ OUTFIT PLANNER / CALENDAR ============
    loadPlannerPage() {
        this.renderCalendar();
        this.loadOutfitHistory();
    }

    renderCalendar() {
        const today = new Date();
        const currentMonth = this.state.selectedDate;
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();

        // Update header
        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                           'July', 'August', 'September', 'October', 'November', 'December'];
        document.getElementById('current-month').textContent = `${monthNames[month]}, ${year}`;

        // Get first day of month and number of days
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrevMonth = new Date(year, month, 0).getDate();

        const calendarGrid = document.getElementById('calendar-grid');
        calendarGrid.innerHTML = '';

        // Previous month's days
        for (let i = firstDay - 1; i >= 0; i--) {
            const day = daysInPrevMonth - i;
            const dayDiv = document.createElement('div');
            dayDiv.className = 'calendar-day other-month';
            dayDiv.textContent = day;
            calendarGrid.appendChild(dayDiv);
        }

        // Current month's days
        for (let day = 1; day <= daysInMonth; day++) {
            const dayDiv = document.createElement('div');
            dayDiv.className = 'calendar-day';
            dayDiv.textContent = day;

            const currentDate = new Date(year, month, day);
            const dateString = currentDate.toDateString();

            // Check if has outfit
            const hasOutfit = this.state.outfitHistory.some(o => {
                return new Date(o.createdAt).toDateString() === dateString;
            });

            if (hasOutfit) {
                dayDiv.classList.add('has-outfit');
                dayDiv.innerHTML = `${day}<div class="day-outfit-indicator">👗</div>`;
            }

            // Check if today
            const today = new Date();
            if (currentDate.toDateString() === today.toDateString()) {
                dayDiv.classList.add('selected');
            }

            dayDiv.addEventListener('click', () => this.selectCalendarDay(currentDate));
            calendarGrid.appendChild(dayDiv);
        }

        // Next month's days
        const totalCells = calendarGrid.children.length;
        const remainingCells = 42 - totalCells;
        for (let day = 1; day <= remainingCells; day++) {
            const dayDiv = document.createElement('div');
            dayDiv.className = 'calendar-day other-month';
            dayDiv.textContent = day;
            calendarGrid.appendChild(dayDiv);
        }
    }

    selectCalendarDay(date) {
        this.state.selectedDate = date;

        // Update selected styling
        document.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('selected'));
        const dayNum = date.getDate();
        const calendarDays = document.querySelectorAll('.calendar-day');
        for (let d of calendarDays) {
            if (parseInt(d.textContent) === dayNum && !d.classList.contains('other-month')) {
                d.classList.add('selected');
                break;
            }
        }

        this.loadOutfitForDate(date);
    }

    loadOutfitForDate(date) {
        const dateString = date.toDateString();
        const detailsDiv = document.getElementById('day-outfit-details');
        const suggestionsDiv = document.getElementById('day-suggestions');

        // Check for outfit on this date
        const outfitForDate = this.state.outfitHistory.find(o => {
            return new Date(o.createdAt).toDateString() === dateString;
        });

        if (outfitForDate) {
            detailsDiv.innerHTML = `
                <div class="outfit-card-small">
                    <strong>Scheduled Outfit</strong>
                    <p>${outfitForDate.items.map(i => i.name).join(', ')}</p>
                </div>
            `;
        } else {
            detailsDiv.innerHTML = '<p class="empty-message">No outfit scheduled for this day</p>';
        }

        // Get AI suggestions
        const suggestions = this.getOutfitSuggestionsForDate(date);
        suggestionsDiv.innerHTML = suggestions.map(s => `
            <div class="outfit-card-small">
                <p>${s}</p>
            </div>
        `).join('');
    }

    getOutfitSuggestionsForDate(date) {
        const dayOfWeek = date.getDay();
        const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dayOfWeek];

        const suggestions = {
            0: ['Comfortable weekend look', 'Casual and relaxed outfit'],
            1: ['Professional work outfit', 'Smart casual ensemble'],
            2: ['Business casual attire', 'Stylish office look'],
            3: ['Wednesday favorite - Mix and match', 'Comfort meets style'],
            4: ['Almost weekend - Casual vibes', 'Ready for the evening'],
            5: ['Friday outfit - Trendy look', 'Weekend transition style'],
            6: ['Weekend adventure outfit', 'Relaxed and fun look'],
        };

        return suggestions[dayOfWeek] || ['Great day for a stylish outfit', 'Express your personal style'];
    }

    assignOutfitToDay() {
        if (!this.currentOutfit) {
            this.showToast('Generate an outfit first', 'error');
            return;
        }

        const outfit = {
            id: Date.now().toString(),
            items: this.currentOutfit,
            createdAt: this.state.selectedDate.toISOString(),
        };

        this.state.outfitHistory.push(outfit);
        this.saveToStorage('outfitHistory', this.state.outfitHistory);
        this.showToast('Outfit scheduled!', 'success');
        this.renderCalendar();
    }

    previousMonth() {
        this.state.selectedDate.setMonth(this.state.selectedDate.getMonth() - 1);
        this.renderCalendar();
    }

    nextMonth() {
        this.state.selectedDate.setMonth(this.state.selectedDate.getMonth() + 1);
        this.renderCalendar();
    }

    loadOutfitHistory() {
        const container = document.getElementById('outfit-history');

        if (this.state.outfitHistory.length === 0) {
            container.innerHTML = '<p class="empty-message">No outfit history yet</p>';
            return;
        }

        container.innerHTML = this.state.outfitHistory.slice(-5).reverse().map(outfit => `
            <div class="history-item">
                <img src="${outfit.items[0]?.image}" alt="Outfit" class="history-item-image">
                <div class="history-item-info">
                    <strong>${new Date(outfit.createdAt).toLocaleDateString()}</strong>
                    <p class="history-item-date">${outfit.items.length} items</p>
                </div>
            </div>
        `).join('');
    }

    // ============ FAVORITES PAGE ============
    loadFavoritesPage() {
        this.displayFavorites('all');
    }

    displayFavorites(filter) {
        const grid = document.getElementById('favorites-grid');
        let items = this.state.favorites;

        if (items.length === 0) {
            grid.innerHTML = '<p class="empty-message">No favorites yet. Save outfits and items you love!</p>';
            return;
        }

        grid.innerHTML = items.map(item => `
            <div class="favorite-card" onclick="app.viewItemDetails('${item.id}')">
                <img src="${item.image}" alt="${item.name}">
            </div>
        `).join('');

        // Update stats
        document.getElementById('total-favorites').textContent = items.length;
        const colors = items.map(i => i.color);
        const mostCommon = colors.sort((a, b) =>
            colors.filter(c => c === a).length - colors.filter(c => c === b).length
        ).pop();
        document.getElementById('color-preference').textContent = mostCommon || '—';
    }

    filterFavorites(filter) {
        this.displayFavorites(filter);
    }

    // ============ SETTINGS PAGE ============
    loadSettingsPage() {
        // Load preferences
        document.getElementById('preferred-style').value = this.state.settings.preferredStyle;
        document.getElementById('favorite-colors').value = this.state.settings.favoriteColors.join(', ');
        document.getElementById('climate-setting').value = this.state.settings.climate;
        document.getElementById('ai-recommendations').checked = this.state.settings.aiRecommendations;
        document.getElementById('weather-suggestions').checked = this.state.settings.weatherSuggestions;
        document.getElementById('daily-tips').checked = this.state.settings.dailyTips;
    }

    exportData() {
        const data = {
            wardrobe: this.state.wardrobe,
            favorites: this.state.favorites,
            outfits: this.state.outfits,
            settings: this.state.settings,
            stats: this.state.stats,
            exportedAt: new Date().toISOString(),
        };

        const dataStr = JSON.stringify(data, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `styleai-wardrobe-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showToast('Wardrobe exported successfully!', 'success');
    }

    importData(file) {
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                this.state.wardrobe = data.wardrobe || [];
                this.state.favorites = data.favorites || [];
                this.state.outfits = data.outfits || [];
                this.state.settings = data.settings || this.getDefaultSettings();

                this.saveToStorage('wardrobe', this.state.wardrobe);
                this.saveToStorage('favorites', this.state.favorites);
                this.saveToStorage('outfits', this.state.outfits);
                this.saveToStorage('settings', this.state.settings);

                this.showToast('Wardrobe imported successfully!', 'success');
                this.updateDashboard();
            } catch (error) {
                this.showToast('Error importing file. Please check the format.', 'error');
                console.error('Import error:', error);
            }
        };
        reader.readAsText(file);
    }

    clearAllData() {
        if (!confirm('Are you sure? This will delete all your data and cannot be undone.')) return;

        this.state.wardrobe = [];
        this.state.favorites = [];
        this.state.outfits = [];
        this.state.chatHistory = [];
        this.state.outfitHistory = [];
        this.state.stats = this.getDefaultStats();

        localStorage.clear();
        this.showToast('All data cleared', 'success');
        this.initializeApp();
    }

    // ============ DASHBOARD UPDATES ============
    updateDashboard() {
        document.getElementById('stat-total-items').textContent = this.state.wardrobe.length;
        const categories = new Set(this.state.wardrobe.map(i => i.category));
        document.getElementById('stat-categories').textContent = categories.size;
        document.getElementById('stat-favorites').textContent = this.state.favorites.length;
        document.getElementById('stat-outfits').textContent = this.state.outfits.length;

        this.updateRecentOutfits();
        this.updateFashionTips();
        this.updateMostWornItems();
        this.updateWardrobeHealth();
    }

    updateRecentOutfits() {
        const container = document.getElementById('recent-outfits-container');
        if (this.state.outfits.length === 0) {
            container.innerHTML = '<p class="empty-message">No outfits yet. Create your first outfit!</p>';
            return;
        }

        container.innerHTML = this.state.outfits.slice(-3).map(outfit => `
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:12px;">
                ${outfit.items.slice(0, 4).map(item => `
                    <img src="${item.image}" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px;cursor:pointer;" onclick="app.viewItemDetails('${item.id}')">
                `).join('')}
            </div>
        `).join('');
    }

    updateFashionTips() {
        const tips = [
            '💡 Layer different textures for a sophisticated look',
            '💡 Neutral colors are perfect for building versatile outfits',
            '💡 Accessories can completely transform an outfit',
            '💡 Mix vintage with modern for unique style',
            '💡 Confidence is the best fashion accessory',
        ];

        const randomTip = tips[Math.floor(Math.random() * tips.length)];
        document.getElementById('fashion-tips-container').innerHTML = `<p>${randomTip}</p>`;
    }

    updateMostWornItems() {
        const container = document.getElementById('most-worn-container');
        const mostWorn = this.state.wardrobe
            .filter(i => i.timesWorn > 0)
            .sort((a, b) => b.timesWorn - a.timesWorn)
            .slice(0, 3);

        if (mostWorn.length === 0) {
            container.innerHTML = '<p class="empty-message">No usage data yet</p>';
            return;
        }

        container.innerHTML = mostWorn.map(item => `
            <div style="display:flex;gap:12px;align-items:center;padding:12px;background:rgba(255,107,157,0.05);border-radius:8px;">
                <img src="${item.image}" style="width:50px;height:50px;object-fit:cover;border-radius:6px;">
                <div style="flex:1;">
                    <p style="font-weight:600;margin:0;">${item.name}</p>
                    <p style="color:var(--text-secondary);font-size:0.85rem;margin:0;">${item.timesWorn} times worn</p>
                </div>
            </div>
        `).join('');
    }

    updateWardrobeHealth() {
        let score = 0;

        // Items count (40%)
        if (this.state.wardrobe.length >= 30) score += 40;
        else if (this.state.wardrobe.length >= 20) score += 30;
        else if (this.state.wardrobe.length >= 10) score += 20;
        else score += this.state.wardrobe.length;

        // Category diversity (30%)
        const categories = new Set(this.state.wardrobe.map(i => i.category)).size;
        score += (categories / 6) * 30;

        // Usage balance (30%)
        const avgWorn = this.state.wardrobe.length > 0 
            ? this.state.wardrobe.reduce((sum, i) => sum + i.timesWorn, 0) / this.state.wardrobe.length 
            : 0;
        if (avgWorn >= 3) score += 30;
        else if (avgWorn >= 1) score += 20;
        else score += 10;

        const finalScore = Math.min(100, Math.round(score));
        document.getElementById('health-score').textContent = finalScore + '%';

        let message = '';
        if (finalScore >= 80) message = '✨ Excellent! Your wardrobe is diverse and well-balanced';
        else if (finalScore >= 60) message = '👍 Good wardrobe diversity. Keep adding more pieces!';
        else if (finalScore >= 40) message = '📝 Build more variety in your collection';
        else message = '👕 Start adding items to build your wardrobe';

        document.getElementById('health-message').textContent = message;
    }

    // ============ WEATHER API & INTEGRATION ============
    initializeWeather() {
        // Simulated weather detection (integrate real API later)
        this.getWeatherSuggestions();
    }

    getWeatherSuggestions() {
        const weatherInfo = document.getElementById('weather-info');
        
        // Simulated weather data
        const weatherOptions = [
            { condition: 'Sunny', emoji: '☀️', temp: 75, suggestion: 'Light, breathable fabrics' },
            { condition: 'Cloudy', emoji: '☁️', temp: 65, suggestion: 'Comfortable layers recommended' },
            { condition: 'Rainy', emoji: '🌧️', temp: 60, suggestion: 'Waterproof jacket suggested' },
            { condition: 'Snowy', emoji: '❄️', temp: 35, suggestion: 'Warm coat and winter accessories' },
        ];

        const randomWeather = weatherOptions[Math.floor(Math.random() * weatherOptions.length)];

        weatherInfo.innerHTML = `
            <div style="text-align:center;padding:20px;">
                <div style="font-size:3rem;margin-bottom:10px;">${randomWeather.emoji}</div>
                <p style="font-size:1.3rem;font-weight:600;margin:10px 0;">${randomWeather.condition}</p>
                <p style="color:var(--text-secondary);margin:10px 0;">${randomWeather.temp}°F</p>
                <p style="color:var(--text-secondary);font-style:italic;">${randomWeather.suggestion}</p>
            </div>
        `;

        document.getElementById('weather-outfit-btn').onclick = () => {
            this.generateWeatherBasedOutfit(randomWeather);
        };
    }

    generateWeatherBasedOutfit(weather) {
        // Filter items based on weather
        let filtered = this.state.wardrobe;

        if (weather.condition === 'Rainy' || weather.condition === 'Snowy') {
            filtered = filtered.filter(i => i.category === 'outerwear' || i.category === 'bottoms' || i.category === 'footwear');
        }

        if (filtered.length < 2) {
            filtered = this.state.wardrobe.slice(0, 5);
        }

        this.currentOutfit = filtered.slice(0, 3);
        this.navigateTo('generator');
        this.showToast('Weather-based outfit suggestion loaded!', 'success');
    }

    // ============ INTERACTIVE BACKGROUND ============
    setupInteractiveBackground() {
        const canvas = document.getElementById('particle-canvas');
        const ctx = canvas.getContext('2d');
        const mouseLight = document.getElementById('mouse-light');

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        // Particles
        const particles = [];
        const particleCount = 50;

        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2 + 1;
                this.speedX = Math.random() * 2 - 1;
                this.speedY = Math.random() * 2 - 1;
                this.opacity = Math.random() * 0.5 + 0.2;
            }

            update() {
                this.x += this.speedX;
                this.y += this.speedY;

                if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
                if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
            }

            draw() {
                ctx.fillStyle = `rgba(255, 107, 157, ${this.opacity})`;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Initialize particles
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }

        // Animation loop
        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particles.forEach(p => {
                p.update();
                p.draw();
            });

            requestAnimationFrame(animate);
        }

        animate();

        // Mouse light effect
        document.addEventListener('mousemove', (e) => {
            mouseLight.style.left = (e.clientX - 150) + 'px';
            mouseLight.style.top = (e.clientY - 150) + 'px';
            mouseLight.style.opacity = '0.5';
        });

        document.addEventListener('mouseleave', () => {
            mouseLight.style.opacity = '0';
        });

        // Resize handler
        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        });
    }

    // ============ GLOBAL SEARCH ============
    globalSearch(query) {
        if (!query) {
            this.displayWardrobe();
            return;
        }

        const results = this.state.wardrobe.filter(item =>
            item.name.toLowerCase().includes(query.toLowerCase()) ||
            item.category.toLowerCase().includes(query.toLowerCase()) ||
            item.color.toLowerCase().includes(query.toLowerCase())
        );

        const grid = document.getElementById('wardrobe-grid');
        if (results.length === 0) {
            grid.innerHTML = '<p class="empty-message">No items match your search</p>';
            return;
        }

        grid.innerHTML = results.map(item => `
            <div class="clothing-item" data-item-id="${item.id}">
                <img src="${item.image}" alt="${item.name}">
                <div class="item-overlay">
                    <div class="item-info-overlay">
                        <p><strong>${item.name}</strong></p>
                        <p>${item.category} • ${item.color}</p>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // ============ TOAST NOTIFICATIONS ============
    showToast(message, type = 'info') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast show ${type}`;

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // ============ UTILITY FUNCTIONS ============
    loadHomePage() {
        this.displayWelcomeMessage();
    }

    displayWelcomeMessage() {
        const messages = [
            'Let\'s create amazing outfits today',
            'Your style, amplified by AI',
            'Fashion made personal',
            'Discover your unique style',
        ];

        const randomMessage = messages[Math.floor(Math.random() * messages.length)];
        document.getElementById('welcome-message').textContent = randomMessage;
    }
}

// ============================================
// APP INITIALIZATION ON DOM READY
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    window.app = new StyleAIApp();
});
