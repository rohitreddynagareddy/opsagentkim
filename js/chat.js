/**
 * Chat interface functionality for OpsPilot
 * Handles natural language processing simulation and conversation management
 */

class ChatManager {
    constructor() {
        this.conversationHistory = [];
        this.isTyping = false;
        this.currentResponse = null;
        this.quickCommands = [];
        
        this.intentPatterns = {
            'vm_scale': {
                patterns: [
                    /scale\s+(?:the\s+)?(?:vm|virtual\s+machine)\s+(\w+)(?:\s+to\s+(\w+))?/i,
                    /resize\s+(?:the\s+)?(?:vm|virtual\s+machine)\s+(\w+)(?:\s+to\s+(\w+))?/i,
                    /upgrade\s+(?:the\s+)?(?:vm|virtual\s+machine)\s+(\w+)(?:\s+to\s+(\w+))?/i
                ],
                handler: this.handleVmScale.bind(this)
            },
            'log_analysis': {
                patterns: [
                    /check\s+logs\s+(?:for\s+)?(\w+)/i,
                    /analyze\s+logs\s+(?:for\s+)?(\w+)/i,
                    /show\s+logs\s+(?:for\s+)?(\w+)/i
                ],
                handler: this.handleLogAnalysis.bind(this)
            },
            'aks_upgrade': {
                patterns: [
                    /upgrade\s+(?:the\s+)?(?:aks|kubernetes)\s+cluster(?:\s+to\s+version\s+(\d+\.\d+))?/i,
                    /update\s+(?:the\s+)?(?:aks|kubernetes)\s+cluster(?:\s+to\s+(\d+\.\d+))?/i
                ],
                handler: this.handleAksUpgrade.bind(this)
            },
            'cr_create': {
                patterns: [
                    /create\s+change\s+request/i,
                    /create\s+cr/i,
                    /raise\s+change\s+request/i
                ],
                handler: this.handleCrCreate.bind(this)
            }
        };
    }
    
    initialize() {
        this.setupEventListeners();
        this.loadQuickCommands();
        this.loadConversationHistory();
    }
    
    setupEventListeners() {
        const chatInput = document.getElementById('chatInput');
        const sendButton = document.getElementById('sendMessage');
        const quickCommandButtons = document.querySelectorAll('.quick-command');
        
        if (chatInput) {
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });
            
            chatInput.addEventListener('input', () => {
                this.handleInputChange();
            });
        }
        
        if (sendButton) {
            sendButton.addEventListener('click', () => this.sendMessage());
        }
        
        quickCommandButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const command = e.target.dataset.command;
                if (command) {
                    this.executeQuickCommand(command);
                }
            });
        });
    }
    
    loadQuickCommands() {
        if (window.OpsPilot && window.OpsPilot.mockData && window.OpsPilot.mockData.chat) {
            this.quickCommands = window.OpsPilot.mockData.chat.quickCommands || [];
            this.updateQuickCommandsUI();
        }
    }
    
    loadConversationHistory() {
        if (window.OpsPilot && window.OpsPilot.state.chatHistory) {
            this.conversationHistory = window.OpsPilot.state.chatHistory;
            this.renderConversationHistory();
        }
    }
    
    async sendMessage() {
        const chatInput = document.getElementById('chatInput');
        if (!chatInput || !chatInput.value.trim()) return;
        
        const message = chatInput.value.trim();
        chatInput.value = '';
        
        // Add user message to conversation
        this.addUserMessage(message);
        
        // Show typing indicator
        this.showTypingIndicator();
        
        // Process the message
        try {
            const response = await this.processMessage(message);
            this.hideTypingIndicator();
            this.addAIMessage(response);
            
            // Execute the command if applicable
            if (response.action) {
                this.executeCommand(response.action);
            }
            
        } catch (error) {
            console.error('Error processing message:', error);
            this.hideTypingIndicator();
            this.addErrorMessage('Sorry, I encountered an error processing your request.');
        }
    }
    
    async processMessage(message) {
        // Simulate processing delay
        await this.delay(1000 + Math.random() * 1000);
        
        // Detect intent
        const intent = this.detectIntent(message);
        
        if (intent) {
            return await intent.handler(message, intent.entities);
        } else {
            return this.handleUnknownIntent(message);
        }
    }
    
    detectIntent(message) {
        for (const [intentName, intentConfig] of Object.entries(this.intentPatterns)) {
            for (const pattern of intentConfig.patterns) {
                const match = message.match(pattern);
                if (match) {
                    return {
                        name: intentName,
                        handler: intentConfig.handler,
                        entities: match.slice(1) // Capture groups
                    };
                }
            }
        }
        return null;
    }
    
    async handleVmScale(message, entities) {
        const vmName = entities[0] || 'prod-web-server-01';
        const targetSize = entities[1] || 'D4s_v3';
        
        // Get VM information from mock data
        const vm = window.OpsPilot ? window.OpsPilot.getAzureResource('virtualMachines', vmName) : null;
        const currentSize = vm ? vm.size : 'D2s_v3';
        
        const response = {
            type: 'vm_scale',
            message: `I'll help you scale the virtual machine **${vmName}** from **${currentSize}** to **${targetSize}**.`,
            details: {
                vmName,
                currentSize,
                targetSize,
                environment: vm ? vm.tags.environment : 'production'
            },
            action: {
                type: 'vm_scale',
                parameters: { vmName, currentSize, targetSize }
            },
            steps: [
                {
                    title: 'Validate VM configuration',
                    status: 'completed',
                    duration: '2s',
                    details: `Found VM ${vmName} currently running on ${currentSize}`
                },
                {
                    title: 'Check target size availability',
                    status: 'completed',
                    duration: '1s',
                    details: `${targetSize} is available in the current region`
                },
                {
                    title: 'Create change request',
                    status: 'in-progress',
                    duration: '3s',
                    details: 'Creating CR with risk assessment...'
                },
                {
                    title: 'Execute scaling operation',
                    status: 'pending',
                    duration: '45s',
                    details: 'Scaling VM to target size...'
                }
            ],
            riskAssessment: {
                level: 'Medium',
                factors: ['Production environment', 'Service interruption expected', 'Rollback available'],
                mitigation: 'Scaling will be performed during maintenance window'
            }
        };
        
        return response;
    }
    
    async handleLogAnalysis(message, entities) {
        const serverName = entities[0] || 'prod-api-server-01';
        
        const response = {
            type: 'log_analysis',
            message: `I'll analyze the logs for **${serverName}** and provide you with a summary of any issues found.`,
            details: {
                serverName,
                logEntries: 1247,
                errors: 0,
                warnings: 23
            },
            action: {
                type: 'log_analysis',
                parameters: { serverName }
            },
            steps: [
                {
                    title: 'Connect to server',
                    status: 'completed',
                    duration: '2s',
                    details: `SSH connection established to ${serverName}`
                },
                {
                    title: 'Retrieve application logs',
                    status: 'completed',
                    duration: '3s',
                    details: 'Found 1,247 log entries from last 24 hours'
                },
                {
                    title: 'Analyze log patterns',
                    status: 'completed',
                    duration: '5s',
                    details: 'Detected warning patterns, no critical errors'
                }
            ],
            logSummary: {
                totalEntries: 1247,
                errors: 0,
                warnings: 23,
                info: 1224,
                keyIssues: [
                    'High memory usage detected (85%)',
                    'Database connection pool reaching limits',
                    'Slow API response times during peak hours'
                ]
            }
        };
        
        return response;
    }
    
    async handleAksUpgrade(message, entities) {
        const clusterName = 'production-k8s-cluster';
        const currentVersion = '1.26.6';
        const targetVersion = entities[0] || '1.27';
        
        const response = {
            type: 'aks_upgrade',
            message: `I'll upgrade the AKS cluster **${clusterName}** from version **${currentVersion}** to **${targetVersion}**.`,
            details: {
                clusterName,
                currentVersion,
                targetVersion
            },
            action: {
                type: 'aks_upgrade',
                parameters: { clusterName, currentVersion, targetVersion }
            },
            steps: [
                {
                    title: 'Validate upgrade path',
                    status: 'completed',
                    duration: '3s',
                    details: `${currentVersion} → ${targetVersion} is a supported upgrade path`
                },
                {
                    title: 'Check cluster health',
                    status: 'completed',
                    duration: '5s',
                    details: 'All nodes are healthy and ready for upgrade'
                },
                {
                    title: 'Create upgrade plan',
                    status: 'in-progress',
                    duration: '2s',
                    details: 'Planning rolling upgrade with surge protection'
                },
                {
                    title: 'Execute cluster upgrade',
                    status: 'pending',
                    duration: '120s',
                    details: 'Performing rolling upgrade of all nodes...'
                }
            ],
            riskAssessment: {
                level: 'High',
                factors: ['Production cluster', 'Kubernetes version upgrade', 'Potential service disruption'],
                mitigation: 'Rolling upgrade with max surge 33%, maintenance window required'
            },
            requiresApproval: true
        };
        
        return response;
    }
    
    async handleCrCreate(message, entities) {
        const response = {
            type: 'cr_create',
            message: 'I can help you create a change request. Let me open the CR manager for you.',
            action: {
                type: 'switch_tab',
                parameters: { tab: 'cr-manager' }
            }
        };
        
        return response;
    }
    
    handleUnknownIntent(message) {
        return {
            type: 'unknown',
            message: `I didn't understand your request: "${message}". Here are some examples of what I can help you with:`,
            suggestions: [
                'Scale the production VM to D4s_v3',
                'Check logs for the API server',
                'Upgrade the AKS cluster to version 1.27',
                'Create a change request for maintenance'
            ]
        };
    }
    
    executeCommand(action) {
        switch (action.type) {
            case 'vm_scale':
                this.executeVmScale(action.parameters);
                break;
            case 'log_analysis':
                this.executeLogAnalysis(action.parameters);
                break;
            case 'aks_upgrade':
                this.executeAksUpgrade(action.parameters);
                break;
            case 'switch_tab':
                this.switchTab(action.parameters.tab);
                break;
        }
    }
    
    executeVmScale(parameters) {
        // Update execution steps in UI
        this.updateExecutionSteps([
            {
                title: 'Parse natural language command',
                status: 'completed',
                duration: '1s',
                details: 'Identified intent: VM scaling operation'
            },
            {
                title: 'Validate Azure resources',
                status: 'completed',
                duration: '2s',
                details: `Found VM ${parameters.vmName} currently running on ${parameters.currentSize}`
            },
            {
                title: 'Create change request',
                status: 'in-progress',
                duration: '3s',
                details: 'Creating CR with risk assessment...'
            },
            {
                title: 'Execute VM scaling',
                status: 'pending',
                duration: '45s',
                details: 'Scaling VM to target size...'
            }
        ]);
        
        // Update terminal output
        this.updateTerminalOutput([
            { type: 'prompt', text: 'ops-pilot@devops:~$' },
            { type: 'command', text: ` az vm resize --name ${parameters.vmName} --resource-group production-rg --size ${parameters.targetSize}` },
            { type: 'warning', text: '⚠ This operation will restart the VM' },
            { type: 'success', text: '✓ VM resize initiated' },
            { type: 'success', text: `✓ VM successfully resized to ${parameters.targetSize}` },
            { type: 'prompt', text: 'ops-pilot@devops:~$' }
        ]);
        
        // Show notification
        if (window.OpsPilot) {
            window.OpsPilot.showNotification(`Scaling ${parameters.vmName} to ${parameters.targetSize}...`, 'info');
        }
    }
    
    executeLogAnalysis(parameters) {
        // Update terminal output with log analysis
        this.updateTerminalOutput([
            { type: 'prompt', text: 'ops-pilot@devops:~$' },
            { type: 'command', text: ` ssh ${parameters.serverName}` },
            { type: 'success', text: '✓ Connected to server' },
            { type: 'command', text: ' tail -f /var/log/application.log' },
            { type: 'info', text: '[2025-12-02 14:30:15] INFO: Application started successfully' },
            { type: 'warning', text: '[2025-12-02 14:35:22] WARN: High memory usage detected: 85%' },
            { type: 'info', text: '[2025-12-02 14:40:18] INFO: Processing request ID: 12345' },
            { type: 'error', text: '[2025-12-02 14:45:33] ERROR: Database connection timeout' },
            { type: 'prompt', text: 'ops-pilot@devops:~$' }
        ]);
    }
    
    executeAksUpgrade(parameters) {
        // Update execution steps
        this.updateExecutionSteps([
            {
                title: 'Validate upgrade path',
                status: 'completed',
                duration: '3s',
                details: `${parameters.currentVersion} → ${parameters.targetVersion} is supported`
            },
            {
                title: 'Check cluster health',
                status: 'completed',
                duration: '5s',
                details: 'All nodes are healthy and ready for upgrade'
            },
            {
                title: 'Execute cluster upgrade',
                status: 'in-progress',
                duration: '120s',
                details: 'Performing rolling upgrade of all nodes...'
            }
        ]);
    }
    
    switchTab(tabName) {
        if (window.OpsPilot) {
            window.OpsPilot.switchTab(tabName);
        }
    }
    
    // UI Update methods
    addUserMessage(message) {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;
        
        const messageElement = document.createElement('div');
        messageElement.className = 'flex items-start space-x-3 fade-in';
        messageElement.innerHTML = `
            <div class="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span class="text-white text-xs font-bold">U</span>
            </div>
            <div class="flex-1">
                <div class="bg-blue-600 rounded-lg p-3">
                    <p class="text-sm">${message}</p>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(messageElement);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        // Add to conversation history
        this.conversationHistory.push({
            type: 'user',
            message,
            timestamp: new Date()
        });
    }
    
    addAIMessage(response) {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;
        
        const messageElement = document.createElement('div');
        messageElement.className = 'flex items-start space-x-3 fade-in';
        
        let messageContent = response.message;
        
        if (response.steps) {
            messageContent += '<div class="mt-3 space-y-2">';
            messageContent += '<div class="text-xs text-gray-400 mb-2">Execution plan:</div>';
            response.steps.forEach(step => {
                const statusIcon = step.status === 'completed' ? '✓' : 
                                 step.status === 'in-progress' ? '⏳' : '○';
                const statusColor = step.status === 'completed' ? 'text-green-400' : 
                                  step.status === 'in-progress' ? 'text-yellow-400' : 'text-gray-400';
                
                messageContent += `
                    <div class="flex items-center space-x-2 text-xs">
                        <span class="${statusColor}">${statusIcon}</span>
                        <span>${step.title}</span>
                        <span class="text-gray-500">(${step.duration})</span>
                    </div>
                `;
            });
            messageContent += '</div>';
        }
        
        if (response.riskAssessment) {
            messageContent += `
                <div class="mt-3 p-3 bg-gray-800 rounded-lg">
                    <div class="text-xs font-medium mb-1">Risk Assessment: <span class="text-${
                        response.riskAssessment.level.toLowerCase() === 'high' ? 'red' :
                        response.riskAssessment.level.toLowerCase() === 'medium' ? 'yellow' : 'green'
                    }-400">${response.riskAssessment.level}</span></div>
                    <div class="text-xs text-gray-400">${response.riskAssessment.mitigation}</div>
                </div>
            `;
        }
        
        if (response.requiresApproval) {
            messageContent += `
                <div class="mt-3 flex space-x-2">
                    <button class="approve-operation px-3 py-1 bg-green-600 hover:bg-green-700 text-xs rounded transition-colors" data-action="approve">
                        Approve
                    </button>
                    <button class="approve-operation px-3 py-1 bg-red-600 hover:bg-red-700 text-xs rounded transition-colors" data-action="reject">
                        Reject
                    </button>
                </div>
            `;
        }
        
        messageElement.innerHTML = `
            <div class="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span class="text-white text-xs font-bold">AI</span>
            </div>
            <div class="flex-1">
                <div class="bg-gray-800 rounded-lg p-3">
                    <p class="text-sm">${messageContent}</p>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(messageElement);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        // Add to conversation history
        this.conversationHistory.push({
            type: 'ai',
            message: response.message,
            details: response,
            timestamp: new Date()
        });
        
        // Setup approval button handlers
        if (response.requiresApproval) {
            const approveButtons = messageElement.querySelectorAll('.approve-operation');
            approveButtons.forEach(button => {
                button.addEventListener('click', (e) => {
                    const action = e.target.dataset.action;
                    this.handleApproval(action, response);
                });
            });
        }
    }
    
    addErrorMessage(message) {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;
        
        const messageElement = document.createElement('div');
        messageElement.className = 'flex items-start space-x-3 fade-in';
        messageElement.innerHTML = `
            <div class="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span class="text-white text-xs font-bold">!</span>
            </div>
            <div class="flex-1">
                <div class="bg-red-900/50 border border-red-600 rounded-lg p-3">
                    <p class="text-sm text-red-200">${message}</p>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(messageElement);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
    
    showTypingIndicator() {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;
        
        const typingElement = document.createElement('div');
        typingElement.id = 'typingIndicator';
        typingElement.className = 'flex items-start space-x-3';
        typingElement.innerHTML = `
            <div class="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span class="text-white text-xs font-bold">AI</span>
            </div>
            <div class="flex-1">
                <div class="bg-gray-800 rounded-lg p-3">
                    <div class="typing-indicator">
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                    </div>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(typingElement);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        this.isTyping = true;
    }
    
    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
        this.isTyping = false;
    }
    
    executeQuickCommand(command) {
        const chatInput = document.getElementById('chatInput');
        if (chatInput) {
            chatInput.value = command;
            chatInput.focus();
        }
    }
    
    handleApproval(action, response) {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;
        
        if (action === 'approve') {
            this.addAIMessage({
                message: 'Operation approved! Executing now...',
                type: 'approval_granted'
            });
            
            // Continue with the operation
            if (response.action) {
                setTimeout(() => {
                    this.executeCommand(response.action);
                }, 1000);
            }
        } else {
            this.addAIMessage({
                message: 'Operation cancelled.',
                type: 'approval_denied'
            });
        }
    }
    
    updateExecutionSteps(steps) {
        const executionStepsContainer = document.getElementById('executionSteps');
        if (!executionStepsContainer) return;
        
        executionStepsContainer.innerHTML = '';
        
        steps.forEach((step, index) => {
            const stepElement = document.createElement('div');
            stepElement.className = `execution-step ${step.status} p-3 rounded-lg`;
            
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
            
            executionStepsContainer.appendChild(stepElement);
        });
    }
    
    updateTerminalOutput(outputLines) {
        const terminalOutput = document.getElementById('terminalOutput');
        if (!terminalOutput) return;
        
        terminalOutput.innerHTML = '';
        
        outputLines.forEach(line => {
            const lineElement = document.createElement('div');
            
            switch (line.type) {
                case 'prompt':
                    lineElement.className = 'terminal-prompt';
                    break;
                case 'command':
                    lineElement.className = 'terminal-command';
                    break;
                case 'success':
                    lineElement.className = 'terminal-success';
                    break;
                case 'error':
                    lineElement.className = 'terminal-error';
                    break;
                case 'warning':
                    lineElement.className = 'terminal-warning';
                    break;
                default:
                    lineElement.className = 'terminal-info';
            }
            
            lineElement.textContent = line.text;
            terminalOutput.appendChild(lineElement);
        });
        
        // Scroll to bottom
        terminalOutput.scrollTop = terminalOutput.scrollHeight;
    }
    
    handleInputChange() {
        // Could implement autocomplete or suggestions here
    }
    
    renderConversationHistory() {
        // Render previous conversations if any
        if (this.conversationHistory.length > 0) {
            this.conversationHistory.forEach(message => {
                if (message.type === 'user') {
                    this.addUserMessage(message.message);
                } else {
                    this.addAIMessage(message.details || { message: message.message });
                }
            });
        }
    }
    
    updateQuickCommandsUI() {
        // Update quick commands in the UI
        const container = document.querySelector('.quick-command');
        if (!container) return;
        
        // Implementation would update the quick commands display
    }
    
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize chat manager
const chatManager = new ChatManager();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    chatManager.initialize();
});

// Export for global access
window.ChatManager = chatManager;