/**
 * Terminal Console Simulation for OpsPilot
 * Handles command execution display and terminal interactions
 */

class TerminalManager {
    constructor() {
        this.outputBuffer = [];
        this.commandHistory = [];
        this.currentLine = 0;
        this.isTyping = false;
        this.terminalElement = null;
        this.copyButton = null;
        
        this.initializeElements();
    }
    
    initializeElements() {
        this.terminalElement = document.getElementById('terminalOutput');
        this.copyButton = document.getElementById('copyTerminal');
    }
    
    initialize() {
        this.setupEventListeners();
        this.initializeTerminal();
        this.loadCommandHistory();
    }
    
    setupEventListeners() {
        if (this.copyButton) {
            this.copyButton.addEventListener('click', () => this.copyTerminalOutput());
        }
        
        // Add keyboard shortcuts for terminal
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'c' && e.shiftKey) {
                e.preventDefault();
                this.copyTerminalOutput();
            }
        });
    }
    
    initializeTerminal() {
        if (!this.terminalElement) return;
        
        // Clear terminal and add welcome message
        this.clear();
        this.addOutputLine('welcome', 'OpsPilot Terminal v1.0 - Azure CLI Simulation');
        this.addOutputLine('info', 'Type commands or use the chat interface to interact with Azure resources.');
        this.addOutputLine('prompt', 'ops-pilot@devops:~$');
        this.addOutputLine('cursor', '');
    }
    
    loadCommandHistory() {
        // Load command history from localStorage or default commands
        const defaultCommands = [
            'az vm list --output table',
            'az aks list --resource-group production-rg',
            'az storage account list',
            'az network vnet list',
            'az monitor metrics list --resource-id /subscriptions/.../resourceGroups/production-rg/providers/Microsoft.Compute/virtualMachines/prod-web-server-01'
        ];
        
        this.commandHistory = defaultCommands;
    }
    
    executeCommand(command, parameters = {}) {
        // Remove cursor line
        this.removeCursor();
        
        // Add command to output
        this.addOutputLine('command', ` ${command}`);
        
        // Add to command history
        this.commandHistory.push(command);
        
        // Simulate command execution
        this.simulateCommandExecution(command, parameters);
        
        // Add new prompt
        setTimeout(() => {
            this.addOutputLine('prompt', 'ops-pilot@devops:~$');
            this.addOutputLine('cursor', '');
        }, 1000);
    }
    
    simulateCommandExecution(command, parameters) {
        const commandType = this.identifyCommandType(command);
        
        switch (commandType) {
            case 'vm_list':
                this.executeVmList(parameters);
                break;
            case 'vm_show':
                this.executeVmShow(parameters);
                break;
            case 'vm_resize':
                this.executeVmResize(parameters);
                break;
            case 'aks_list':
                this.executeAksList(parameters);
                break;
            case 'aks_upgrade':
                this.executeAksUpgrade(parameters);
                break;
            case 'log_analysis':
                this.executeLogAnalysis(parameters);
                break;
            default:
                this.executeGenericCommand(command, parameters);
        }
    }
    
    identifyCommandType(command) {
        if (command.includes('az vm list')) return 'vm_list';
        if (command.includes('az vm show')) return 'vm_show';
        if (command.includes('az vm resize')) return 'vm_resize';
        if (command.includes('az aks list')) return 'aks_list';
        if (command.includes('az aks upgrade')) return 'aks_upgrade';
        if (command.includes('tail') || command.includes('grep')) return 'log_analysis';
        return 'generic';
    }
    
    executeVmList(parameters) {
        this.addOutputLine('info', 'Getting virtual machines...');
        this.addOutputLine('info', '');
        
        // Simulate table output
        this.addOutputLine('info', 'Name                ResourceGroup    Status     Location');
        this.addOutputLine('info', '------------------  ---------------  ---------  --------');
        this.addOutputLine('info', 'prod-web-server-01  production-rg    VM running  eastus');
        this.addOutputLine('info', 'prod-api-server-01  production-rg    VM running  eastus');
        this.addOutputLine('info', 'staging-database-01 staging-rg       VM running  eastus2');
        this.addOutputLine('info', 'dev-app-server-01   development-rg   VM stopped  westus');
        
        this.addOutputLine('success', '✓ Command completed successfully');
    }
    
    executeVmShow(parameters) {
        const vmName = parameters.vmName || 'prod-web-server-01';
        
        this.addOutputLine('info', `Getting virtual machine ${vmName}...`);
        this.addOutputLine('info', '');
        
        // Simulate detailed VM information
        this.addOutputLine('info', `{`);
        this.addOutputLine('info', '  "id": "/subscriptions/12345678-1234-1234-1234-123456789012/resourceGroups/production-rg/providers/Microsoft.Compute/virtualMachines/prod-web-server-01",');
        this.addOutputLine('info', '  "name": "prod-web-server-01",');
        this.addOutputLine('info', '  "type": "Microsoft.Compute/virtualMachines",');
        this.addOutputLine('info', '  "location": "eastus",');
        this.addOutputLine('info', '  "properties": {');
        this.addOutputLine('info', '    "hardwareProfile": {');
        this.addOutputLine('info', '      "vmSize": "Standard_D2s_v3"');
        this.addOutputLine('info', '    },');
        this.addOutputLine('info', '    "storageProfile": {');
        this.addOutputLine('info', '      "osDisk": {');
        this.addOutputLine('info', '        "createOption": "FromImage",');
        this.addOutputLine('info', '        "diskSizeGB": 32');
        this.addOutputLine('info', '      }');
        this.addOutputLine('info', '    },');
        this.addOutputLine('info', '    "provisioningState": "Succeeded"');
        this.addOutputLine('info', '  }');
        this.addOutputLine('info', '}');
        
        this.addOutputLine('success', '✓ Command completed successfully');
    }
    
    executeVmResize(parameters) {
        const vmName = parameters.vmName || 'prod-web-server-01';
        const targetSize = parameters.targetSize || 'Standard_D4s_v3';
        
        this.addOutputLine('warning', '⚠ This operation will restart the VM');
        this.addOutputLine('info', `Resizing VM ${vmName} to ${targetSize}...`);
        
        // Simulate progress
        setTimeout(() => {
            this.addOutputLine('info', 'Stopping virtual machine...');
        }, 500);
        
        setTimeout(() => {
            this.addOutputLine('info', 'Resizing virtual machine...');
        }, 2000);
        
        setTimeout(() => {
            this.addOutputLine('info', 'Starting virtual machine...');
        }, 4000);
        
        setTimeout(() => {
            this.addOutputLine('success', `✓ VM successfully resized to ${targetSize}`);
        }, 6000);
    }
    
    executeAksList(parameters) {
        this.addOutputLine('info', 'Getting AKS clusters...');
        this.addOutputLine('info', '');
        
        this.addOutputLine('info', 'Name                   Location    ResourceGroup    KubernetesVersion');
        this.addOutputLine('info', '---------------------  ----------  ---------------  -----------------');
        this.addOutputLine('info', 'production-k8s-cluster eastus      production-rg    1.26.6');
        this.addOutputLine('info', 'staging-k8s-cluster    eastus2     staging-rg       1.25.11');
        
        this.addOutputLine('success', '✓ Command completed successfully');
    }
    
    executeAksUpgrade(parameters) {
        const clusterName = parameters.clusterName || 'production-k8s-cluster';
        const targetVersion = parameters.targetVersion || '1.27';
        
        this.addOutputLine('info', `Upgrading AKS cluster ${clusterName} to version ${targetVersion}...`);
        this.addOutputLine('warning', '⚠ This operation will upgrade all nodes in the cluster');
        
        // Simulate upgrade progress
        const upgradeSteps = [
            'Validating upgrade configuration...',
            'Creating surge node...',
            'Draining node aks-default-000000...',
            'Upgrading node aks-default-000000...',
            'Bringing node aks-default-000000 online...',
            'Draining node aks-default-000001...',
            'Upgrading node aks-default-000001...',
            'Bringing node aks-default-000001 online...',
            'Draining node aks-default-000002...',
            'Upgrading node aks-default-000002...',
            'Bringing node aks-default-000002 online...',
            'Removing surge node...'
        ];
        
        let stepIndex = 0;
        const executeNextStep = () => {
            if (stepIndex < upgradeSteps.length) {
                this.addOutputLine('info', upgradeSteps[stepIndex]);
                stepIndex++;
                setTimeout(executeNextStep, 1500);
            } else {
                this.addOutputLine('success', `✓ Cluster successfully upgraded to version ${targetVersion}`);
            }
        };
        
        setTimeout(executeNextStep, 1000);
    }
    
    executeLogAnalysis(parameters) {
        const serverName = parameters.serverName || 'prod-api-server-01';
        
        this.addOutputLine('info', `Connecting to ${serverName}...`);
        this.addOutputLine('success', '✓ Connected successfully');
        this.addOutputLine('info', '');
        
        // Simulate log output
        const logEntries = [
            '[2025-12-02 14:30:15] INFO: Application started successfully',
            '[2025-12-02 14:30:18] INFO: Database connection established',
            '[2025-12-02 14:30:22] INFO: Loading configuration files',
            '[2025-12-02 14:30:25] INFO: Starting HTTP server on port 8080',
            '[2025-12-02 14:35:22] WARN: High memory usage detected: 85%',
            '[2025-12-02 14:35:45] INFO: Memory cleanup initiated',
            '[2025-12-02 14:36:12] INFO: Memory usage normalized: 67%',
            '[2025-12-02 14:40:18] INFO: Processing request ID: 12345',
            '[2025-12-02 14:40:19] INFO: Request processed successfully',
            '[2025-12-02 14:45:33] ERROR: Database connection timeout',
            '[2025-12-02 14:45:35] WARN: Retrying database connection',
            '[2025-12-02 14:45:37] INFO: Database connection restored'
        ];
        
        let entryIndex = 0;
        const showNextEntry = () => {
            if (entryIndex < logEntries.length) {
                const entry = logEntries[entryIndex];
                let type = 'info';
                
                if (entry.includes('WARN')) type = 'warning';
                else if (entry.includes('ERROR')) type = 'error';
                
                this.addOutputLine(type, entry);
                entryIndex++;
                
                setTimeout(showNextEntry, 200 + Math.random() * 300);
            } else {
                this.addOutputLine('info', '');
                this.addOutputLine('info', 'Log analysis complete:');
                this.addOutputLine('info', '- Total entries: 1,247');
                this.addOutputLine('info', '- Errors: 1 (connection timeout)');
                this.addOutputLine('info', '- Warnings: 23 (memory usage)');
                this.addOutputLine('info', '- Key issues: Memory spikes, DB timeouts');
            }
        };
        
        setTimeout(showNextEntry, 500);
    }
    
    executeGenericCommand(command, parameters) {
        this.addOutputLine('info', `Executing: ${command}`);
        this.addOutputLine('info', '');
        this.addOutputLine('info', 'Command output not implemented for this command type.');
        this.addOutputLine('info', 'Use one of these supported commands:');
        this.addOutputLine('info', '- az vm list');
        this.addOutputLine('info', '- az vm show --name <vm-name>');
        this.addOutputLine('info', '- az vm resize --name <vm-name> --size <size>');
        this.addOutputLine('info', '- az aks list');
        this.addOutputLine('info', '- az aks upgrade --name <cluster-name> --kubernetes-version <version>');
    }
    
    addOutputLine(type, text) {
        if (!this.terminalElement) return;
        
        const lineElement = document.createElement('div');
        lineElement.className = this.getLineClass(type);
        
        // Handle cursor positioning
        if (type === 'cursor') {
            lineElement.innerHTML = '<span class="terminal-prompt">ops-pilot@devops:~$</span> <span class="cursor">█</span>';
            this.animateCursor(lineElement.querySelector('.cursor'));
        } else {
            lineElement.textContent = text;
        }
        
        this.terminalElement.appendChild(lineElement);
        this.outputBuffer.push({ type, text, element: lineElement });
        
        // Scroll to bottom
        this.terminalElement.scrollTop = this.terminalElement.scrollHeight;
        
        // Animate the new line
        anime({
            targets: lineElement,
            opacity: [0, 1],
            translateY: [10, 0],
            duration: 200,
            easing: 'easeOutQuart'
        });
    }
    
    getLineClass(type) {
        const classMap = {
            'prompt': 'terminal-prompt',
            'command': 'terminal-command',
            'success': 'terminal-success',
            'error': 'terminal-error',
            'warning': 'terminal-warning',
            'info': 'terminal-info',
            'cursor': 'terminal-cursor'
        };
        
        return classMap[type] || 'terminal-info';
    }
    
    animateCursor(cursorElement) {
        if (!cursorElement) return;
        
        anime({
            targets: cursorElement,
            opacity: [1, 0, 1],
            duration: 1000,
            loop: true,
            easing: 'easeInOutSine'
        });
    }
    
    removeCursor() {
        const cursorElements = this.terminalElement.querySelectorAll('.terminal-cursor');
        cursorElements.forEach(element => element.remove());
    }
    
    clear() {
        if (this.terminalElement) {
            this.terminalElement.innerHTML = '';
            this.outputBuffer = [];
        }
    }
    
    async copyTerminalOutput() {
        if (!this.terminalElement) return;
        
        // Get all text content from terminal
        const textContent = this.outputBuffer
            .filter(item => item.type !== 'cursor')
            .map(item => item.text)
            .join('\n');
        
        try {
            await navigator.clipboard.writeText(textContent);
            
            // Show copy success notification
            if (window.OpsPilot) {
                window.OpsPilot.showNotification('Terminal output copied to clipboard', 'success', 2000);
            }
            
        } catch (error) {
            console.error('Failed to copy terminal output:', error);
            
            if (window.OpsPilot) {
                window.OpsPilot.showNotification('Failed to copy terminal output', 'error', 2000);
            }
        }
    }
    
    // Public API methods
    simulateCommand(command, parameters = {}) {
        this.executeCommand(command, parameters);
    }
    
    addOutput(type, text) {
        this.addOutputLine(type, text);
    }
    
    showProgress(message) {
        this.addOutputLine('info', `⏳ ${message}`);
    }
    
    showSuccess(message) {
        this.addOutputLine('success', `✓ ${message}`);
    }
    
    showError(message) {
        this.addOutputLine('error', `✗ ${message}`);
    }
    
    showWarning(message) {
        this.addOutputLine('warning', `⚠ ${message}`);
    }
    
    // Animation methods
    typeText(text, speed = 50) {
        return new Promise((resolve) => {
            let index = 0;
            const typeChar = () => {
                if (index < text.length) {
                    this.addOutputLine('info', text.substring(0, index + 1));
                    index++;
                    setTimeout(typeChar, speed);
                } else {
                    resolve();
                }
            };
            typeChar();
        });
    }
    
    simulateProgress(steps, totalDuration = 5000) {
        const stepDuration = totalDuration / steps.length;
        
        steps.forEach((step, index) => {
            setTimeout(() => {
                this.addOutputLine('info', step);
            }, index * stepDuration);
        });
    }
}

// Initialize terminal manager
const terminalManager = new TerminalManager();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    terminalManager.initialize();
});

// Export for global access
window.TerminalManager = terminalManager;