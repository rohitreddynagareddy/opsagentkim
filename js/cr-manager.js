/**
 * Change Request Manager for OpsPilot
 * Handles CR creation, templates, and approval workflows
 */

class CRManager {
    constructor() {
        this.templates = [];
        this.approvalWorkflows = {};
        this.riskFactors = {};
        this.crHistory = [];
        this.currentCR = null;
        
        this.initializeElements();
    }
    
    initializeElements() {
        this.crForm = document.getElementById('crForm');
        this.crSummary = document.getElementById('crSummary');
        this.crRisk = document.getElementById('crRisk');
        this.crImplementation = document.getElementById('crImplementation');
        this.crRollback = document.getElementById('crRollback');
        this.crHistoryContainer = document.getElementById('crHistory');
        this.autoFillButton = document.getElementById('autoFillCR');
    }
    
    async initialize() {
        await this.loadTemplates();
        this.setupEventListeners();
        this.loadCRHistory();
        this.renderCRHistory();
    }
    
    async loadTemplates() {
        try {
            if (window.OpsPilot && window.OpsPilot.mockData && window.OpsPilot.mockData.crTemplates) {
                const data = window.OpsPilot.mockData.crTemplates;
                this.templates = data.templates || [];
                this.approvalWorkflows = data.approvalWorkflows || {};
                this.riskFactors = data.riskFactors || {};
            }
        } catch (error) {
            console.warn('Could not load CR templates:', error);
            this.loadDefaultTemplates();
        }
    }
    
    loadDefaultTemplates() {
        this.templates = [
            {
                id: 'vm-scale',
                name: 'Virtual Machine Scaling',
                category: 'Compute',
                fields: {
                    summary: 'Scale VM {vmName} from {currentSize} to {targetSize}',
                    description: 'Virtual machine scaling operation to adjust compute resources based on performance requirements.',
                    riskLevel: 'Medium',
                    implementationPlan: '1. Create VM snapshot for rollback\n2. Schedule maintenance window\n3. Stop VM gracefully\n4. Resize VM to target size\n5. Start VM and verify services\n6. Update monitoring configurations',
                    rollbackPlan: '1. Stop VM if running\n2. Restore from pre-scaling snapshot\n3. Start VM with original configuration\n4. Verify service restoration\n5. Notify stakeholders of rollback',
                    testPlan: '1. Verify VM starts successfully\n2. Check application responsiveness\n3. Validate monitoring metrics\n4. Confirm backup completion'
                }
            }
        ];
    }
    
    setupEventListeners() {
        if (this.crForm) {
            this.crForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.createChangeRequest();
            });
        }
        
        if (this.autoFillButton) {
            this.autoFillButton.addEventListener('click', () => {
                this.autoFillCR();
            });
        }
        
        if (this.crRisk) {
            this.crRisk.addEventListener('change', () => {
                this.updateRiskAssessment();
            });
        }
    }
    
    createChangeRequest() {
        const formData = {
            summary: this.crSummary.value,
            riskLevel: this.crRisk.value,
            implementationPlan: this.crImplementation.value,
            rollbackPlan: this.crRollback.value,
            timestamp: new Date(),
            id: this.generateCRId()
        };
        
        // Validate required fields
        if (!formData.summary.trim()) {
            this.showValidationError('Summary is required');
            return;
        }
        
        if (!formData.implementationPlan.trim()) {
            this.showValidationError('Implementation plan is required');
            return;
        }
        
        // Create CR object
        const changeRequest = {
            ...formData,
            status: 'pending_approval',
            approvers: this.getApprovers(formData.riskLevel),
            requiredApprovals: this.getRequiredApprovals(formData.riskLevel),
            currentApprovals: 0,
            riskScore: this.calculateRiskScore(formData)
        };
        
        // Add to history
        this.crHistory.unshift(changeRequest);
        this.currentCR = changeRequest;
        
        // Show success message
        this.showSuccessMessage(`Change Request ${changeRequest.id} created successfully`);
        
        // Clear form
        this.clearForm();
        
        // Update history display
        this.renderCRHistory();
        
        // Start approval workflow
        this.startApprovalWorkflow(changeRequest);
        
        return changeRequest;
    }
    
    autoFillCR() {
        // Get the most recent conversation context
        const recentContext = this.getRecentConversationContext();
        
        if (recentContext) {
            this.populateFormFromContext(recentContext);
        } else {
            // Use a default template
            this.populateFormFromTemplate('vm-scale');
        }
    }
    
    getRecentConversationContext() {
        // Get recent chat context for auto-filling CR
        if (window.ChatManager && window.ChatManager.conversationHistory.length > 0) {
            const recentMessages = window.ChatManager.conversationHistory.slice(-2);
            const lastAIMessage = recentMessages.reverse().find(msg => msg.type === 'ai');
            
            if (lastAIMessage && lastAIMessage.details) {
                return lastAIMessage.details;
            }
        }
        return null;
    }
    
    populateFormFromContext(context) {
        if (!context) return;
        
        // Auto-fill based on conversation context
        if (context.type === 'vm_scale') {
            this.crSummary.value = `Scale VM ${context.details.vmName} from ${context.details.currentSize} to ${context.details.targetSize}`;
            this.crRisk.value = context.riskAssessment.level;
            this.crImplementation.value = context.steps.map(step => step.title).join('\n');
            this.crRollback.value = `Revert VM ${context.details.vmName} to ${context.details.currentSize}`;
        } else if (context.type === 'aks_upgrade') {
            this.crSummary.value = `Upgrade AKS cluster ${context.details.clusterName} from ${context.details.currentVersion} to ${context.details.targetVersion}`;
            this.crRisk.value = context.riskAssessment.level;
            this.crImplementation.value = context.steps.map(step => step.title).join('\n');
            this.crRollback.value = `Restore cluster ${context.details.clusterName} to version ${context.details.currentVersion}`;
        }
        
        this.updateRiskAssessment();
    }
    
    populateFormFromTemplate(templateId) {
        const template = this.templates.find(t => t.id === templateId);
        if (!template) return;
        
        this.crSummary.value = template.fields.summary;
        this.crRisk.value = template.fields.riskLevel;
        this.crImplementation.value = template.fields.implementationPlan;
        this.crRollback.value = template.fields.rollbackPlan;
        
        this.updateRiskAssessment();
    }
    
    updateRiskAssessment() {
        const riskLevel = this.crRisk.value;
        const riskConfig = this.approvalWorkflows[riskLevel.toLowerCase() + 'Risk'];
        
        if (riskConfig) {
            // Update UI to show risk level and required approvals
            this.showRiskInfo(riskLevel, riskConfig);
        }
    }
    
    showRiskInfo(riskLevel, config) {
        // Create or update risk information display
        let riskInfo = document.getElementById('riskInfo');
        
        if (!riskInfo) {
            riskInfo = document.createElement('div');
            riskInfo.id = 'riskInfo';
            riskInfo.className = 'mt-4 p-3 bg-gray-800 rounded-lg';
            this.crForm.appendChild(riskInfo);
        }
        
        const colorClass = riskLevel.toLowerCase() === 'high' ? 'text-red-400' :
                          riskLevel.toLowerCase() === 'medium' ? 'text-yellow-400' : 'text-green-400';
        
        riskInfo.innerHTML = `
            <div class="flex items-center justify-between mb-2">
                <span class="text-sm font-medium">Risk Level: <span class="${colorClass}">${riskLevel}</span></span>
                <span class="text-xs text-gray-400">SLA: ${config.sla}</span>
            </div>
            <div class="text-xs text-gray-400">
                Required approvals: ${config.requiredApprovals} (${config.approvers.join(', ')})
            </div>
        `;
    }
    
    calculateRiskScore(formData) {
        let score = 0;
        
        // Base score from risk level
        const riskScores = { 'Low': 1, 'Medium': 3, 'High': 5 };
        score += riskScores[formData.riskLevel] || 0;
        
        // Additional factors from implementation plan
        const implementationText = formData.implementationPlan.toLowerCase();
        
        if (implementationText.includes('production')) score += 2;
        if (implementationText.includes('database')) score += 1;
        if (implementationText.includes('restart')) score += 1;
        if (implementationText.includes('backup')) score -= 1;
        
        return Math.min(score, 10); // Cap at 10
    }
    
    getApprovers(riskLevel) {
        const config = this.approvalWorkflows[riskLevel.toLowerCase() + 'Risk'];
        return config ? config.approvers : ['operations-lead'];
    }
    
    getRequiredApprovals(riskLevel) {
        const config = this.approvalWorkflows[riskLevel.toLowerCase() + 'Risk'];
        return config ? config.requiredApprovals : 1;
    }
    
    generateCRId() {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const sequence = String(this.crHistory.length + 1).padStart(3, '0');
        
        return `CR-${year}${month}${day}-${sequence}`;
    }
    
    startApprovalWorkflow(changeRequest) {
        // Simulate approval workflow
        const approvalInterval = setInterval(() => {
            if (changeRequest.currentApprovals < changeRequest.requiredApprovals) {
                this.simulateApproval(changeRequest);
            } else {
                clearInterval(approvalInterval);
                this.completeChangeRequest(changeRequest);
            }
        }, 3000);
    }
    
    simulateApproval(changeRequest) {
        const approvers = changeRequest.approvers;
        const approver = approvers[changeRequest.currentApprovals];
        
        changeRequest.currentApprovals++;
        
        // Show approval notification
        if (window.OpsPilot) {
            window.OpsPilot.showNotification(
                `CR ${changeRequest.id} approved by ${approver} (${changeRequest.currentApprovals}/${changeRequest.requiredApprovals})`,
                'info'
            );
        }
        
        // Update CR status
        this.updateCRStatus(changeRequest);
    }
    
    completeChangeRequest(changeRequest) {
        changeRequest.status = 'approved';
        changeRequest.approvedAt = new Date();
        
        // Show completion notification
        if (window.OpsPilot) {
            window.OpsPilot.showNotification(
                `CR ${changeRequest.id} fully approved and ready for execution`,
                'success'
            );
        }
        
        // Update display
        this.renderCRHistory();
        
        // Trigger execution if applicable
        this.triggerExecution(changeRequest);
    }
    
    updateCRStatus(changeRequest) {
        // Update the CR in history
        const index = this.crHistory.findIndex(cr => cr.id === changeRequest.id);
        if (index !== -1) {
            this.crHistory[index] = changeRequest;
            this.renderCRHistory();
        }
    }
    
    triggerExecution(changeRequest) {
        // Determine execution type based on CR summary
        const summary = changeRequest.summary.toLowerCase();
        
        if (summary.includes('scale vm') || summary.includes('resize')) {
            this.triggerVmExecution(changeRequest);
        } else if (summary.includes('aks') || summary.includes('kubernetes')) {
            this.triggerAksExecution(changeRequest);
        }
    }
    
    triggerVmExecution(changeRequest) {
        // Extract VM details from summary
        const match = changeRequest.summary.match(/vm (\w+) from (\w+) to (\w+)/i);
        if (match) {
            const [, vmName, currentSize, targetSize] = match;
            
            // Update terminal with execution
            if (window.TerminalManager) {
                window.TerminalManager.simulateCommand(
                    `az vm resize --name ${vmName} --size ${targetSize}`,
                    { vmName, currentSize, targetSize }
                );
            }
            
            // Update browser agent
            if (window.BrowserAgent) {
                window.BrowserAgent.simulateVmScaling();
            }
        }
    }
    
    triggerAksExecution(changeRequest) {
        // Extract cluster details from summary
        const match = changeRequest.summary.match(/cluster (\w+) .*version (\d+\.\d+)/i);
        if (match) {
            const [, clusterName, targetVersion] = match;
            
            // Update terminal with execution
            if (window.TerminalManager) {
                window.TerminalManager.simulateCommand(
                    `az aks upgrade --name ${clusterName} --kubernetes-version ${targetVersion}`,
                    { clusterName, targetVersion }
                );
            }
            
            // Update browser agent
            if (window.BrowserAgent) {
                window.BrowserAgent.simulateAksUpgrade();
            }
        }
    }
    
    loadCRHistory() {
        // Load from localStorage or use defaults
        try {
            const saved = localStorage.getItem('ops-pilot-cr-history');
            if (saved) {
                this.crHistory = JSON.parse(saved);
            } else {
                this.crHistory = this.getDefaultCRHistory();
            }
        } catch (error) {
            this.crHistory = this.getDefaultCRHistory();
        }
    }
    
    saveCRHistory() {
        try {
            localStorage.setItem('ops-pilot-cr-history', JSON.stringify(this.crHistory));
        } catch (error) {
            console.warn('Could not save CR history:', error);
        }
    }
    
    getDefaultCRHistory() {
        return [
            {
                id: 'CR-20251202-001',
                summary: 'Scale VM prod-web-server-01 from D2s_v3 to D4s_v3',
                riskLevel: 'Medium',
                status: 'completed',
                timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
                implementationPlan: '1. Create snapshot\n2. Stop VM\n3. Resize to D4s_v3\n4. Start VM\n5. Verify services',
                rollbackPlan: '1. Stop VM\n2. Restore snapshot\n3. Start VM with original size',
                approvers: ['platform-lead', 'operations-manager'],
                requiredApprovals: 2,
                currentApprovals: 2,
                riskScore: 6
            },
            {
                id: 'CR-20251202-002',
                summary: 'Upgrade AKS cluster production-k8s-cluster to version 1.27',
                riskLevel: 'High',
                status: 'approved',
                timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
                implementationPlan: '1. Validate upgrade path\n2. Create cluster backup\n3. Execute rolling upgrade\n4. Verify cluster health',
                rollbackPlan: '1. Restore from backup\n2. Verify node functionality\n3. Update DNS settings',
                approvers: ['platform-lead', 'operations-manager', 'security-team'],
                requiredApprovals: 3,
                currentApprovals: 3,
                riskScore: 8,
                approvedAt: new Date(Date.now() - 30 * 60 * 1000) // 30 minutes ago
            },
            {
                id: 'CR-20251201-003',
                summary: 'Create database backup for staging-database-01',
                riskLevel: 'Low',
                status: 'completed',
                timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
                implementationPlan: '1. Verify backup storage\n2. Execute backup command\n3. Verify backup integrity',
                rollbackPlan: '1. Identify backup failure\n2. Retry backup operation\n3. Escalate to DBA',
                approvers: ['database-admin'],
                requiredApprovals: 1,
                currentApprovals: 1,
                riskScore: 2
            }
        ];
    }
    
    renderCRHistory() {
        if (!this.crHistoryContainer) return;
        
        this.crHistoryContainer.innerHTML = '';
        
        if (this.crHistory.length === 0) {
            this.crHistoryContainer.innerHTML = `
                <div class="text-center text-gray-400 py-8">
                    <svg class="w-12 h-12 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                    </svg>
                    <p>No change requests yet</p>
                </div>
            `;
            return;
        }
        
        this.crHistory.forEach(cr => {
            const crElement = this.createCRHistoryItem(cr);
            this.crHistoryContainer.appendChild(crElement);
        });
    }
    
    createCRHistoryItem(cr) {
        const item = document.createElement('div');
        item.className = 'bg-gray-800 rounded-lg p-4 hover:bg-gray-750 transition-colors cursor-pointer';
        
        const statusColor = this.getStatusColor(cr.status);
        const riskColor = this.getRiskColor(cr.riskLevel);
        const timeAgo = this.formatTimeAgo(cr.timestamp);
        
        item.innerHTML = `
            <div class="flex items-start justify-between mb-2">
                <div class="flex-1">
                    <h4 class="font-medium text-sm mb-1">${cr.id}</h4>
                    <p class="text-xs text-gray-300 mb-2">${cr.summary}</p>
                </div>
                <div class="flex flex-col items-end space-y-1">
                    <span class="px-2 py-1 text-xs rounded ${statusColor}">${cr.status.replace('_', ' ')}</span>
                    <span class="px-2 py-1 text-xs rounded ${riskColor}">${cr.riskLevel}</span>
                </div>
            </div>
            <div class="flex items-center justify-between text-xs text-gray-400">
                <span>Created ${timeAgo}</span>
                <span>${cr.currentApprovals}/${cr.requiredApprovals} approvals</span>
            </div>
            ${cr.approvedAt ? `<div class="text-xs text-green-400 mt-1">Approved ${this.formatTimeAgo(cr.approvedAt)}</div>` : ''}
        `;
        
        // Add click handler
        item.addEventListener('click', () => {
            this.showCRDetails(cr);
        });
        
        return item;
    }
    
    getStatusColor(status) {
        const colorMap = {
            'pending_approval': 'bg-yellow-600 text-yellow-100',
            'approved': 'bg-green-600 text-green-100',
            'in_progress': 'bg-blue-600 text-blue-100',
            'completed': 'bg-green-700 text-green-100',
            'rejected': 'bg-red-600 text-red-100',
            'cancelled': 'bg-gray-600 text-gray-100'
        };
        
        return colorMap[status] || 'bg-gray-600 text-gray-100';
    }
    
    getRiskColor(riskLevel) {
        const colorMap = {
            'Low': 'bg-green-600 text-green-100',
            'Medium': 'bg-yellow-600 text-yellow-100',
            'High': 'bg-red-600 text-red-100'
        };
        
        return colorMap[riskLevel] || 'bg-gray-600 text-gray-100';
    }
    
    formatTimeAgo(date) {
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
        if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;
        
        return date.toLocaleDateString();
    }
    
    showCRDetails(cr) {
        // Create modal or detailed view
        const modal = this.createCRDetailsModal(cr);
        document.body.appendChild(modal);
        
        // Animate in
        anime({
            targets: modal,
            opacity: [0, 1],
            duration: 300,
            easing: 'easeOutQuart'
        });
    }
    
    createCRDetailsModal(cr) {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
        
        modal.innerHTML = `
            <div class="bg-gray-900 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div class="p-6 border-b border-gray-700">
                    <div class="flex items-center justify-between">
                        <h3 class="text-lg font-semibold">Change Request Details</h3>
                        <button class="close-modal text-gray-400 hover:text-white">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                            </svg>
                        </button>
                    </div>
                </div>
                <div class="p-6 space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-300 mb-1">ID</label>
                        <p class="text-sm text-gray-400">${cr.id}</p>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-300 mb-1">Summary</label>
                        <p class="text-sm text-gray-400">${cr.summary}</p>
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-300 mb-1">Risk Level</label>
                            <span class="px-2 py-1 text-xs rounded ${this.getRiskColor(cr.riskLevel)}">${cr.riskLevel}</span>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-300 mb-1">Status</label>
                            <span class="px-2 py-1 text-xs rounded ${this.getStatusColor(cr.status)}">${cr.status.replace('_', ' ')}</span>
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-300 mb-1">Implementation Plan</label>
                        <pre class="text-sm text-gray-400 bg-gray-800 p-3 rounded-lg whitespace-pre-wrap">${cr.implementationPlan}</pre>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-300 mb-1">Rollback Plan</label>
                        <pre class="text-sm text-gray-400 bg-gray-800 p-3 rounded-lg whitespace-pre-wrap">${cr.rollbackPlan}</pre>
                    </div>
                    <div class="flex items-center justify-between">
                        <span class="text-sm text-gray-400">Created: ${this.formatTimeAgo(cr.timestamp)}</span>
                        <span class="text-sm text-gray-400">${cr.currentApprovals}/${cr.requiredApprovals} approvals</span>
                    </div>
                </div>
                <div class="p-6 border-t border-gray-700">
                    <button class="close-modal w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors">
                        Close
                    </button>
                </div>
            </div>
        `;
        
        // Add event listeners
        const closeButtons = modal.querySelectorAll('.close-modal');
        closeButtons.forEach(button => {
            button.addEventListener('click', () => {
                anime({
                    targets: modal,
                    opacity: [1, 0],
                    duration: 300,
                    easing: 'easeInQuart',
                    complete: () => modal.remove()
                });
            });
        });
        
        // Close on backdrop click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.querySelector('.close-modal').click();
            }
        });
        
        return modal;
    }
    
    clearForm() {
        if (this.crForm) {
            this.crForm.reset();
        }
        
        // Remove risk info
        const riskInfo = document.getElementById('riskInfo');
        if (riskInfo) {
            riskInfo.remove();
        }
    }
    
    showValidationError(message) {
        if (window.OpsPilot) {
            window.OpsPilot.showNotification(message, 'error');
        }
    }
    
    showSuccessMessage(message) {
        if (window.OpsPilot) {
            window.OpsPilot.showNotification(message, 'success');
        }
    }
    
    // Public API methods
    createCRFromTemplate(templateId, parameters = {}) {
        const template = this.templates.find(t => t.id === templateId);
        if (!template) return null;
        
        // Populate form with template and parameters
        this.populateFormFromTemplate(templateId);
        
        // Replace template variables with actual values
        this.replaceTemplateVariables(parameters);
        
        return this.createChangeRequest();
    }
    
    replaceTemplateVariables(parameters) {
        // Replace template variables in form fields
        const fields = [this.crSummary, this.crImplementation, this.crRollback];
        
        fields.forEach(field => {
            if (field && field.value) {
                let value = field.value;
                
                Object.entries(parameters).forEach(([key, val]) => {
                    const regex = new RegExp(`{${key}}`, 'g');
                    value = value.replace(regex, val);
                });
                
                field.value = value;
            }
        });
    }
    
    getCRHistory() {
        return this.crHistory;
    }
    
    getCRById(id) {
        return this.crHistory.find(cr => cr.id === id);
    }
    
    updateCRStatus(id, status) {
        const cr = this.getCRById(id);
        if (cr) {
            cr.status = status;
            if (status === 'approved') {
                cr.approvedAt = new Date();
            }
            this.renderCRHistory();
            this.saveCRHistory();
        }
    }
}

// Initialize CR Manager
const crManager = new CRManager();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    crManager.initialize();
});

// Export for global access
window.CRManager = crManager;