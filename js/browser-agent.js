/**
 * Browser Agent Visualization for OpsPilot
 * Simulates Azure Portal interactions and visualizes automation steps
 */

class BrowserAgent {
    constructor() {
        this.currentStep = 0;
        this.totalSteps = 0;
        this.isActive = false;
        this.steps = [];
        this.overlayElement = null;
        this.browserContent = null;
        this.statusIndicator = null;
        this.statusText = null;
        
        this.initializeElements();
    }
    
    initializeElements() {
        this.overlayElement = document.getElementById('browserOverlay');
        this.browserContent = document.getElementById('browserContent');
        this.statusIndicator = document.getElementById('browserStatus');
        this.statusText = document.getElementById('browserStatusText');
    }
    
    initialize() {
        this.setupEventListeners();
        this.initializeOverlay();
    }
    
    setupEventListeners() {
        // Add click handlers for browser interaction simulation
        if (this.browserContent) {
            this.browserContent.addEventListener('click', (e) => {
                this.handleBrowserClick(e);
            });
        }
    }
    
    initializeOverlay() {
        if (!this.overlayElement) return;
        
        // Set initial overlay state
        this.overlayElement.style.cssText = `
            position: absolute;
            border: 2px solid #3b82f6;
            background: rgba(59, 130, 246, 0.2);
            border-radius: 4px;
            pointer-events: none;
            transition: all 0.3s ease;
            z-index: 10;
        `;
        
        this.hideOverlay();
    }
    
    startAutomation(steps) {
        this.steps = steps;
        this.totalSteps = steps.length;
        this.currentStep = 0;
        this.isActive = true;
        
        this.updateStatus('Starting automation...', 'processing');
        this.executeNextStep();
    }
    
    executeNextStep() {
        if (!this.isActive || this.currentStep >= this.totalSteps) {
            this.completeAutomation();
            return;
        }
        
        const step = this.steps[this.currentStep];
        this.executeStep(step);
        this.currentStep++;
        
        // Schedule next step
        const delay = this.calculateStepDelay(step);
        setTimeout(() => this.executeNextStep(), delay);
    }
    
    executeStep(step) {
        console.log(`Executing step ${this.currentStep + 1}/${this.totalSteps}: ${step.title}`);
        
        // Update status
        this.updateStatus(step.title, 'processing');
        
        // Animate overlay based on step type
        this.animateStep(step);
        
        // Update execution steps UI
        this.updateExecutionStep(step);
        
        // Simulate browser interaction
        this.simulateBrowserInteraction(step);
    }
    
    animateStep(step) {
        if (!this.overlayElement) return;
        
        // Different animations based on step type
        switch (step.type) {
            case 'navigate':
                this.animateNavigation(step);
                break;
            case 'click':
                this.animateClick(step);
                break;
            case 'input':
                this.animateInput(step);
                break;
            case 'wait':
                this.animateWait(step);
                break;
            default:
                this.animateGeneric(step);
        }
    }
    
    animateNavigation(step) {
        // Hide overlay briefly to simulate page navigation
        this.hideOverlay();
        
        setTimeout(() => {
            this.showOverlay();
            this.updateStatus('Navigating to page...', 'processing');
        }, 500);
        
        // Update browser address bar if available
        this.updateAddressBar(step.url || 'https://portal.azure.com');
    }
    
    animateClick(step) {
        // Position overlay over target element
        const targetElement = this.findTargetElement(step.target);
        if (targetElement) {
            this.positionOverlay(targetElement);
            this.showOverlay();
            
            // Animate click effect
            anime({
                targets: this.overlayElement,
                scale: [1, 0.95, 1],
                duration: 200,
                easing: 'easeInOutQuad'
            });
        }
    }
    
    animateInput(step) {
        // Position overlay over input field
        const targetElement = this.findTargetElement(step.target);
        if (targetElement) {
            this.positionOverlay(targetElement);
            this.showOverlay();
            
            // Animate typing effect
            anime({
                targets: this.overlayElement,
                opacity: [0.3, 0.6, 0.3],
                duration: 1000,
                loop: 2,
                easing: 'easeInOutSine'
            });
        }
    }
    
    animateWait(step) {
        // Show pulsing overlay
        this.showOverlay();
        
        anime({
            targets: this.overlayElement,
            opacity: [0.2, 0.4, 0.2],
            duration: 1000,
            loop: true,
            easing: 'easeInOutSine'
        });
    }
    
    animateGeneric(step) {
        // Default animation
        this.showOverlay();
        
        anime({
            targets: this.overlayElement,
            scale: [1, 1.05, 1],
            duration: 300,
            easing: 'easeInOutQuad'
        });
    }
    
    findTargetElement(target) {
        // In a real implementation, this would find elements in the browser content
        // For now, we'll simulate with predefined positions
        const mockElements = {
            'vm-list-item': { x: 50, y: 120, width: 300, height: 40 },
            'size-dropdown': { x: 200, y: 180, width: 150, height: 30 },
            'save-button': { x: 400, y: 250, width: 80, height: 32 },
            'resource-group': { x: 100, y: 80, width: 200, height: 25 },
            'search-box': { x: 300, y: 50, width: 250, height: 35 }
        };
        
        return mockElements[target] || null;
    }
    
    positionOverlay(element) {
        if (!this.overlayElement || !element) return;
        
        this.overlayElement.style.left = element.x + 'px';
        this.overlayElement.style.top = element.y + 'px';
        this.overlayElement.style.width = element.width + 'px';
        this.overlayElement.style.height = element.height + 'px';
    }
    
    showOverlay() {
        if (this.overlayElement) {
            this.overlayElement.style.display = 'block';
        }
    }
    
    hideOverlay() {
        if (this.overlayElement) {
            this.overlayElement.style.display = 'none';
        }
    }
    
    updateAddressBar(url) {
        const addressBar = document.querySelector('.browser-address');
        if (addressBar) {
            addressBar.textContent = url;
        }
    }
    
    updateStatus(text, status) {
        if (this.statusText) {
            this.statusText.textContent = text;
        }
        
        if (this.statusIndicator) {
            this.statusIndicator.className = 'status-indicator ' + status;
        }
    }
    
    updateExecutionStep(step) {
        // Update the execution steps UI in the main interface
        const executionStepsContainer = document.getElementById('executionSteps');
        if (!executionStepsContainer) return;
        
        // Find or create the step element
        let stepElement = executionStepsContainer.querySelector(`[data-step="${step.id}"]`);
        
        if (!stepElement) {
            stepElement = document.createElement('div');
            stepElement.className = 'execution-step p-3 rounded-lg';
            stepElement.dataset.step = step.id;
            executionStepsContainer.appendChild(stepElement);
        }
        
        // Update step content
        const statusIcon = step.status === 'completed' ? '✓' : 
                         step.status === 'in-progress' ? '⏳' : '○';
        const statusColor = step.status === 'completed' ? 'text-green-400' : 
                          step.status === 'in-progress' ? 'text-yellow-400' : 'text-gray-400';
        
        stepElement.innerHTML = `
            <div class="flex items-start justify-between">
                <div class="flex-1">
                    <div class="flex items-center space-x-2 mb-1">
                        <span class="${statusColor}">${statusIcon}</span>
                        <h5 class="font-medium text-sm">${step.title}</h5>
                    </div>
                    <p class="text-xs text-gray-400 mb-1">${step.details}</p>
                </div>
                <div class="text-xs text-gray-500">${step.duration}</div>
            </div>
        `;
        
        // Update step styling based on status
        stepElement.className = `execution-step ${step.status} p-3 rounded-lg`;
        
        // Animate the update
        anime({
            targets: stepElement,
            backgroundColor: [
                'rgba(148, 163, 184, 0.05)',
                step.status === 'completed' ? 'rgba(16, 185, 129, 0.05)' :
                step.status === 'in-progress' ? 'rgba(245, 158, 11, 0.05)' : 'rgba(148, 163, 184, 0.05)'
            ],
            duration: 500,
            easing: 'easeOutQuart'
        });
        
        // Scroll to show the updated step
        executionStepsContainer.scrollTop = executionStepsContainer.scrollHeight;
    }
    
    simulateBrowserInteraction(step) {
        // Simulate different types of browser interactions
        switch (step.action) {
            case 'navigate':
                console.log(`Navigating to: ${step.url}`);
                break;
            case 'click':
                console.log(`Clicking element: ${step.target}`);
                break;
            case 'input':
                console.log(`Inputting text: ${step.text}`);
                break;
            case 'wait':
                console.log(`Waiting for: ${step.condition}`);
                break;
            default:
                console.log(`Executing: ${step.title}`);
        }
    }
    
    calculateStepDelay(step) {
        // Calculate realistic delay based on step type
        const baseDelays = {
            'navigate': 2000,
            'click': 500,
            'input': 1000,
            'wait': 1500,
            'default': 800
        };
        
        const baseDelay = baseDelays[step.type] || baseDelays.default;
        const variation = Math.random() * 0.5; // 0-50% variation
        
        return baseDelay * (1 + variation);
    }
    
    completeAutomation() {
        this.isActive = false;
        this.updateStatus('Automation completed', 'active');
        this.hideOverlay();
        
        // Show completion notification
        if (window.OpsPilot) {
            window.OpsPilot.showNotification('Browser automation completed successfully', 'success');
        }
        
        // Reset for next automation
        this.currentStep = 0;
        this.totalSteps = 0;
        this.steps = [];
    }
    
    stopAutomation() {
        this.isActive = false;
        this.updateStatus('Automation stopped', 'error');
        this.hideOverlay();
        
        if (window.OpsPilot) {
            window.OpsPilot.showNotification('Browser automation stopped', 'warning');
        }
    }
    
    // Public API methods
    navigateTo(url) {
        this.updateAddressBar(url);
        this.animateNavigation({ url });
    }
    
    clickElement(target) {
        this.animateClick({ target });
    }
    
    inputText(target, text) {
        this.animateInput({ target, text });
    }
    
    waitFor(condition) {
        this.animateWait({ condition });
    }
    
    highlightElement(selector, duration = 2000) {
        const element = document.querySelector(selector);
        if (element) {
            this.positionOverlay({
                x: element.offsetLeft,
                y: element.offsetTop,
                width: element.offsetWidth,
                height: element.offsetHeight
            });
            this.showOverlay();
            
            setTimeout(() => this.hideOverlay(), duration);
        }
    }
    
    // Animation presets for common Azure Portal operations
    simulateVmScaling() {
        const steps = [
            {
                id: 'navigate-portal',
                title: 'Navigate to Azure Portal',
                type: 'navigate',
                url: 'https://portal.azure.com',
                status: 'pending'
            },
            {
                id: 'select-vm',
                title: 'Select Virtual Machine',
                type: 'click',
                target: 'vm-list-item',
                status: 'pending'
            },
            {
                id: 'open-size-config',
                title: 'Open size configuration',
                type: 'click',
                target: 'size-dropdown',
                status: 'pending'
            },
            {
                id: 'select-new-size',
                title: 'Select new VM size',
                type: 'click',
                target: 'size-option',
                status: 'pending'
            },
            {
                id: 'save-changes',
                title: 'Save changes',
                type: 'click',
                target: 'save-button',
                status: 'pending'
            },
            {
                id: 'wait-completion',
                title: 'Wait for operation to complete',
                type: 'wait',
                condition: 'VM scaling operation',
                status: 'pending'
            }
        ];
        
        this.startAutomation(steps);
    }
    
    simulateAksUpgrade() {
        const steps = [
            {
                id: 'navigate-aks',
                title: 'Navigate to AKS clusters',
                type: 'navigate',
                url: 'https://portal.azure.com/#blade/Microsoft_AKS/ClustersMenuBlade',
                status: 'pending'
            },
            {
                id: 'select-cluster',
                title: 'Select Kubernetes cluster',
                type: 'click',
                target: 'cluster-item',
                status: 'pending'
            },
            {
                id: 'open-upgrade',
                title: 'Open upgrade settings',
                type: 'click',
                target: 'upgrade-button',
                status: 'pending'
            },
            {
                id: 'select-version',
                title: 'Select target version',
                type: 'click',
                target: 'version-option',
                status: 'pending'
            },
            {
                id: 'confirm-upgrade',
                title: 'Confirm upgrade',
                type: 'click',
                target: 'confirm-button',
                status: 'pending'
            },
            {
                id: 'monitor-progress',
                title: 'Monitor upgrade progress',
                type: 'wait',
                condition: 'Cluster upgrade completion',
                status: 'pending'
            }
        ];
        
        this.startAutomation(steps);
    }
}

// Initialize browser agent
const browserAgent = new BrowserAgent();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    browserAgent.initialize();
});

// Export for global access
window.BrowserAgent = browserAgent;