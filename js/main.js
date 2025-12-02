/**
 * Main application logic for OpsPilot
 * Handles core functionality, state management, and global operations
 */

class OpsPilotApp {
    constructor() {
        this.state = {
            isChatOpen: true,
            currentTab: 'live-view',
            isProcessing: false,
            currentOperation: null,
            executionSteps: [],
            chatHistory: [],
            notifications: []
        };
        
        this.mockData = null;
        this.initialized = false;
    }
    
    async initialize() {
        if (this.initialized) return;
        
        try {
            // Load mock data
            await this.loadMockData();
            
            // Initialize components
            this.setupEventListeners();
            this.initializeAnimations();
            this.startStatusUpdates();
            
            this.initialized = true;
            console.log('OpsPilot initialized successfully');
            
        } catch (error) {
            console.error('Failed to initialize OpsPilot:', error);
        }
    }
    
    async loadMockData() {
        try {
            // Load Azure resources
            const azureResponse = await fetch('data/mock-azure.json');
            const azureData = await azureResponse.json();
            
            // Load chat history
            const chatResponse = await fetch('data/chat-history.json');
            const chatData = await chatResponse.json();
            
            // Load CR templates
            const crResponse = await fetch('data/cr-templates.json');
            const crData = await crResponse.json();
            
            this.mockData = {
                azure: azureData,
                chat: chatData,
                crTemplates: crData
            };
            
            this.state.chatHistory = chatData.conversations || [];
            
        } catch (error) {
            console.warn('Could not load mock data, using defaults:', error);
            this.mockData = this.getDefaultMockData();
        }
    }
    
    getDefaultMockData() {
        return {
            azure: { virtualMachines: [], aksClusters: [], resourceGroups: [] },
            chat: { conversations: [], quickCommands: [] },
            crTemplates: { templates: [], approvalWorkflows: {}, riskFactors: {} }
        };
    }
    
    setupEventListeners() {
        // Chat toggle
        const toggleChat = document.getElementById('toggleChat');
        if (toggleChat) {
            toggleChat.addEventListener('click', () => this.toggleChatPanel());
        }
        
        // Tab switching
        const workspaceTabs = document.querySelectorAll('.workspace-tab');
        workspaceTabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabName = e.target.closest('.workspace-tab').dataset.tab;
                this.switchTab(tabName);
            });
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
        
        // Window resize
        window.addEventListener('resize', () => this.handleResize());
    }
    
    initializeAnimations() {
        // Animate elements on page load
        const animatedElements = document.querySelectorAll('.fade-in');
        animatedElements.forEach((element, index) => {
            anime({
                targets: element,
                opacity: [0, 1],
                translateY: [20, 0],
                delay: index * 100,
                duration: 600,
                easing: 'easeOutQuart'
            });
        });
        
        // Pulse animation for status indicators
        anime({
            targets: '.status-indicator.active',
            scale: [1, 1.2, 1],
            duration: 2000,
            loop: true,
            easing: 'easeInOutSine'
        });
    }
    
    startStatusUpdates() {
        // Simulate real-time status updates
        setInterval(() => {
            this.updateSystemStatus();
        }, 5000);
        
        // Update execution progress
        setInterval(() => {
            this.updateExecutionProgress();
        }, 2000);
    }
    
    toggleChatPanel() {
        const chatPanel = document.getElementById('chatPanel');
        const mainWorkspace = document.getElementById('mainWorkspace');
        
        if (chatPanel) {
            this.state.isChatOpen = !this.state.isChatOpen;
            
            if (this.state.isChatOpen) {
                chatPanel.classList.remove('hidden');
                if (mainWorkspace) {
                    mainWorkspace.style.marginRight = '0';
                }
            } else {
                chatPanel.classList.add('hidden');
                if (mainWorkspace) {
                    mainWorkspace.style.marginRight = '0';
                }
            }
        }
    }
    
    switchTab(tabName) {
        const tabs = document.querySelectorAll('.workspace-tab');
        const tabContents = document.querySelectorAll('.tab-content');
        
        // Update tab states
        tabs.forEach(tab => {
            if (tab.dataset.tab === tabName) {
                tab.classList.add('active');
            } else {
                tab.classList.remove('active');
            }
        });
        
        // Update content visibility
        tabContents.forEach(content => {
            if (content.id === tabName) {
                content.classList.remove('hidden');
                this.animateTabContent(content);
            } else {
                content.classList.add('hidden');
            }
        });
        
        this.state.currentTab = tabName;
    }
    
    animateTabContent(content) {
        const elements = content.querySelectorAll('.glass-panel, .browser-mockup');
        
        anime({
            targets: elements,
            opacity: [0, 1],
            translateY: [20, 0],
            delay: anime.stagger(100),
            duration: 400,
            easing: 'easeOutQuart'
        });
    }
    
    handleKeyboardShortcuts(e) {
        // Ctrl/Cmd + K to focus chat input
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            const chatInput = document.getElementById('chatInput');
            if (chatInput) {
                chatInput.focus();
            }
        }
        
        // Ctrl/Cmd + 1-3 to switch tabs
        if ((e.ctrlKey || e.metaKey) && ['1', '2', '3'].includes(e.key)) {
            e.preventDefault();
            const tabMap = { '1': 'live-view', '2': 'metrics', '3': 'cr-manager' };
            this.switchTab(tabMap[e.key]);
        }
        
        // Escape to close chat panel on mobile
        if (e.key === 'Escape' && window.innerWidth < 768) {
            const chatPanel = document.getElementById('chatPanel');
            if (chatPanel && !chatPanel.classList.contains('hidden')) {
                this.toggleChatPanel();
            }
        }
    }
    
    handleResize() {
        // Handle responsive layout changes
        const chatPanel = document.getElementById('chatPanel');
        const mainWorkspace = document.getElementById('mainWorkspace');
        
        if (window.innerWidth >= 768) {
            // Desktop: show chat panel by default
            if (chatPanel) {
                chatPanel.classList.remove('hidden');
            }
            if (mainWorkspace) {
                mainWorkspace.style.marginRight = '0';
            }
        } else {
            // Mobile: hide chat panel by default
            if (chatPanel) {
                chatPanel.classList.add('hidden');
            }
            if (mainWorkspace) {
                mainWorkspace.style.marginRight = '0';
            }
        }
    }
    
    updateSystemStatus() {
        // Simulate system status updates
        const statusIndicator = document.getElementById('browserStatus');
        const statusText = document.getElementById('browserStatusText');
        
        if (statusIndicator && statusText) {
            const statuses = ['Idle', 'Processing', 'Executing', 'Completed'];
            const currentStatus = statuses[Math.floor(Math.random() * statuses.length)];
            
            statusText.textContent = currentStatus;
            
            // Update indicator class
            statusIndicator.className = 'status-indicator ' + 
                (currentStatus === 'Completed' ? 'active' : 
                 currentStatus === 'Processing' || currentStatus === 'Executing' ? 'processing' : '');
        }
    }
    
    updateExecutionProgress() {
        // Simulate execution step progress
        const steps = document.querySelectorAll('.execution-step');
        
        steps.forEach((step, index) => {
            if (step.classList.contains('pending') && Math.random() > 0.7) {
                // Randomly advance pending steps
                step.classList.remove('pending');
                step.classList.add('completed');
                
                // Update status indicator
                const indicator = step.querySelector('.w-2.h-2');
                if (indicator) {
                    indicator.className = 'w-2 h-2 rounded-full bg-green-400';
                }
                
                // Animate the change
                anime({
                    targets: step,
                    backgroundColor: ['rgba(148, 163, 184, 0.05)', 'rgba(16, 185, 129, 0.05)'],
                    duration: 500,
                    easing: 'easeOutQuart'
                });
            }
        });
    }
    
    showNotification(message, type = 'info', duration = 5000) {
        const notification = {
            id: Date.now(),
            message,
            type,
            timestamp: new Date()
        };
        
        this.state.notifications.push(notification);
        this.renderNotification(notification);
        
        // Auto-remove notification
        setTimeout(() => {
            this.removeNotification(notification.id);
        }, duration);
    }
    
    renderNotification(notification) {
        const container = document.getElementById('toastContainer');
        if (!container) return;
        
        const toast = document.createElement('div');
        toast.className = `toast p-4 rounded-lg shadow-lg max-w-sm ${
            notification.type === 'success' ? 'bg-green-600' :
            notification.type === 'warning' ? 'bg-yellow-600' :
            notification.type === 'error' ? 'bg-red-600' : 'bg-blue-600'
        } text-white`;
        
        toast.innerHTML = `
            <div class="flex items-center justify-between">
                <span>${notification.message}</span>
                <button class="ml-4 text-white hover:text-gray-200" onclick="this.parentElement.parentElement.remove()">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                </button>
            </div>
        `;
        
        toast.dataset.id = notification.id;
        container.appendChild(toast);
        
        // Animate in
        anime({
            targets: toast,
            opacity: [0, 1],
            translateX: [100, 0],
            duration: 300,
            easing: 'easeOutQuart'
        });
    }
    
    removeNotification(id) {
        const toast = document.querySelector(`[data-id="${id}"]`);
        if (toast) {
            anime({
                targets: toast,
                opacity: [1, 0],
                translateX: [0, 100],
                duration: 300,
                easing: 'easeInQuart',
                complete: () => toast.remove()
            });
        }
        
        // Remove from state
        this.state.notifications = this.state.notifications.filter(n => n.id !== id);
    }
    
    // Utility methods
    formatDuration(seconds) {
        if (seconds < 60) {
            return `${seconds}s`;
        } else if (seconds < 3600) {
            return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
        } else {
            const hours = Math.floor(seconds / 3600);
            const minutes = Math.floor((seconds % 3600) / 60);
            return `${hours}h ${minutes}m`;
        }
    }
    
    formatTimestamp(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) { // Less than 1 minute
            return 'Just now';
        } else if (diff < 3600000) { // Less than 1 hour
            return `${Math.floor(diff / 60000)}m ago`;
        } else if (diff < 86400000) { // Less than 1 day
            return `${Math.floor(diff / 3600000)}h ago`;
        } else {
            return date.toLocaleDateString();
        }
    }
    
    getAzureResource(type, id) {
        if (!this.mockData || !this.mockData.azure) {
            return null;
        }
        
        const resources = this.mockData.azure[type];
        if (!resources) return null;
        
        return resources.find(resource => resource.id === id || resource.name === id);
    }
    
    searchAzureResources(query) {
        if (!this.mockData || !this.mockData.azure) {
            return [];
        }
        
        const results = [];
        const lowerQuery = query.toLowerCase();
        
        Object.keys(this.mockData.azure).forEach(resourceType => {
            const resources = this.mockData.azure[resourceType];
            if (Array.isArray(resources)) {
                resources.forEach(resource => {
                    if (resource.name && resource.name.toLowerCase().includes(lowerQuery)) {
                        results.push({
                            type: resourceType,
                            resource: resource
                        });
                    }
                });
            }
        });
        
        return results;
    }
}

// Initialize the application
const app = new OpsPilotApp();

// Global app instance for other modules
window.OpsPilot = app;

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => app.initialize());
} else {
    app.initialize();
}