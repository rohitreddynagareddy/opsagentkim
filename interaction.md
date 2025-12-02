# OpsPilot Interaction Design

## Core User Journey

### Primary Interaction Flow
1. **Natural Language Command Entry**: User types DevOps commands in natural language in the right-side chat panel
2. **AI Intent Recognition**: OpsPilot parses and identifies the DevOps intent (scale, deploy, check logs, etc.)
3. **Planning Phase**: AI generates step-by-step execution plan with human confirmation prompts
4. **Execution Visualization**: Real-time visualization of browser automation, CLI commands, and CR creation
5. **Completion & Notification**: Success/failure status with detailed logs and team notifications

## Key Interaction Components

### 1. Conversational Command Center (Right Panel - 35% width)
- **Input Area**: Multi-line text input with command suggestions and auto-completion
- **Chat History**: Scrollable conversation log with user messages and AI responses
- **Quick Actions**: Pre-defined command buttons for common operations
- **Status Indicator**: Visual state showing "Listening", "Processing", "Executing", "Complete"

### 2. Live Execution View (Left Panel - 65% width)
- **Browser Agent Visualization**: 
  - Live screenshot simulation of Azure Portal navigation
  - Step-by-step progress indicator
  - Highlighted elements being interacted with
- **Terminal Console**:
  - Real-time command execution display
  - Color-coded output (success/warning/error)
  - Copy-to-clipboard functionality

### 3. Change Request Manager (Tabbed Interface)
- **Auto-Filled Forms**: CR fields populated by AI based on chat context
- **Risk Assessment**: Dynamic risk level calculation with visual indicators
- **Approval Workflow**: Integrated approver selection and notification system
- **Rollback Planning**: Automated rollback strategy generation

### 4. Metrics Dashboard (Analytics Tab)
- **Performance Charts**: Success rates, execution times, error trends
- **Activity Heatmap**: Visual representation of automation frequency
- **Resource Utilization**: Azure resource usage and cost tracking
- **Team Performance**: Individual and team automation metrics

## Multi-Turn Interaction Loops

### Command Refinement Loop
1. User enters initial command: "Scale production VM"
2. AI asks for clarification: "Which VM would you like to scale? I found 3 production VMs"
3. User selects from suggestions or provides specific VM name
4. AI confirms details before execution

### Human-in-the-Loop Confirmation
1. AI presents execution plan with risk assessment
2. User reviews and approves/modifies the plan
3. Critical operations require explicit confirmation
4. Rollback procedures are automatically prepared

### Error Recovery Flow
1. Operation fails with detailed error visualization
2. AI analyzes failure and suggests alternatives
3. User can retry with modifications or abort
4. Failed operations are logged for analysis

## Interactive Elements

### Command Suggestions
- Context-aware dropdown with relevant DevOps operations
- Syntax highlighting for Azure CLI commands
- Parameter auto-completion based on available resources

### Resource Selection
- Interactive VM/resource picker with search and filter
- Visual status indicators (running, stopped, warning)
- Bulk selection capabilities for multi-resource operations

### Progress Tracking
- Real-time execution timeline with milestones
- Estimated time remaining for long-running operations
- Detailed step logs with expandable details

### Notification System
- In-app toast notifications for operation completion
- Team notification integration (Slack/Teams simulation)
- Email summary generation for critical changes

## Mock Interaction Examples

### Example 1: VM Scaling
**User**: "Scale the production web server to D4s_v3 and create a CR for it"
**OpsPilot Response**:
- Intent: Scale VM + Create Change Request
- Planning: Identify VM → Check current size → Validate target size → Create CR → Execute scaling
- Visualization: Azure Portal navigation simulation
- Confirmation: Risk assessment and approval request
- Execution: Real-time progress with terminal output

### Example 2: AKS Cluster Upgrade
**User**: "Upgrade the AKS cluster to version 1.27"
**OpsPilot Response**:
- Intent: Kubernetes cluster upgrade
- Planning: Check current version → Verify compatibility → Plan rolling upgrade → Prepare rollback
- Interactive Elements: Cluster selection, version validation, maintenance window selection
- Monitoring: Real-time upgrade progress with pod status

## Accessibility & Usability

### Keyboard Navigation
- Full keyboard support for all interactive elements
- Command history with arrow key navigation
- Quick keyboard shortcuts for common operations

### Visual Feedback
- Clear loading states and progress indicators
- Color-coded status messages (success, warning, error)
- Smooth transitions between interface states

### Error Handling
- Graceful degradation for failed operations
- Clear error messages with suggested actions
- Comprehensive logging for troubleshooting