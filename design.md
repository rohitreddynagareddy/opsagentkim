# OpsPilot Design Document

## Design Philosophy

### Comet-Like Aesthetic
The "Comet-like" aesthetic embodies speed, precision, and intelligent automation. The design features clean, minimal interfaces with subtle gradients that suggest AI-powered motion and efficiency. The interface maintains professional sophistication while conveying cutting-edge technology.

### Color Palette
- **Primary Background**: Deep slate (#0f172a) - Professional dark mode foundation
- **Secondary Background**: Zinc (#18181b) - Panel backgrounds and cards
- **Accent Primary**: Electric blue (#3b82f6) - AI activity indicators and primary actions
- **Accent Secondary**: Purple gradient (#8b5cf6 to #a855f7) - Secondary actions and highlights
- **Text Primary**: Pure white (#ffffff) - Main content and headings
- **Text Secondary**: Gray (#94a3b8) - Secondary information and labels
- **Success**: Emerald (#10b981) - Success states and completions
- **Warning**: Amber (#f59e0b) - Warning states and cautions
- **Error**: Rose (#ef4444) - Error states and failures

### Typography
- **Display Font**: Inter (700-900 weight) - Headers and important UI elements
- **Body Font**: Inter (400-600 weight) - General content and interface text
- **Monospace**: JetBrains Mono - Code blocks, terminal output, and technical details
- **Font Sizes**: 
  - Headers: 2.5rem - 1.5rem (40px - 24px)
  - Body: 1rem - 0.875rem (16px - 14px)
  - Code: 0.875rem - 0.75rem (14px - 12px)

### Visual Language
- **Minimalist Interface**: Clean layouts with purposeful white space
- **Subtle Animations**: Smooth transitions that suggest AI intelligence
- **Gradient Accents**: Blue-to-purple gradients for AI-powered elements
- **Glass Morphism**: Semi-transparent panels with subtle blur effects
- **Geometric Patterns**: Subtle grid backgrounds and angular design elements

## Visual Effects & Styling

### Used Libraries & Effects
1. **Anime.js**: Smooth state transitions and micro-interactions
2. **ECharts.js**: Performance metrics and data visualization
3. **p5.js**: Dynamic background patterns and particle effects
4. **Pixi.js**: Hardware-accelerated visual effects for AI activity
5. **Splitting.js**: Text animation effects for headings
6. **Typed.js**: Typewriter effects for AI responses
7. **Splide**: Smooth carousel for command history

### Animation & Interaction Patterns
- **AI Thinking State**: Subtle pulsing gradient animation
- **Command Processing**: Typewriter effect with cursor
- **Execution Visualization**: Progressive step highlighting
- **Success States**: Gentle glow and checkmark animations
- **Error States**: Shake animation with color transition

### Header & Navigation Effects
- **Floating Navigation**: Semi-transparent header with backdrop blur
- **Active State Indicators**: Blue accent line with smooth transitions
- **Tab Switching**: Slide animation with gradient underlines
- **Status Indicators**: Pulsing dots for active processes

### Background & Atmosphere
- **Primary Background**: Solid dark slate with subtle texture
- **Panel Backgrounds**: Semi-transparent zinc with glass morphism
- **Accent Gradients**: Animated blue-to-purple gradients for AI activity
- **Particle System**: Subtle floating particles suggesting data flow

### Interactive Elements
- **Buttons**: Rounded corners with gradient backgrounds and hover states
- **Input Fields**: Clean borders with focus glow effects
- **Cards**: Subtle shadows with hover lift animations
- **Progress Indicators**: Animated progress bars with gradient fills

### Data Visualization Styling
- **Chart Colors**: Monochromatic blue palette with low saturation
- **Grid Lines**: Subtle gray lines for readability
- **Data Points**: Blue accent colors with smooth hover effects
- **Tooltips**: Dark backgrounds with white text and blue accents

### Responsive Design
- **Desktop**: Full split-screen layout with chat panel (35%) and workspace (65%)
- **Tablet**: Collapsible side panel with overlay mode
- **Mobile**: Single-column layout with bottom sheet chat interface

### Accessibility Features
- **High Contrast**: 4.5:1 minimum contrast ratio for all text
- **Focus Indicators**: Clear focus rings for keyboard navigation
- **Screen Reader**: Proper ARIA labels and semantic HTML
- **Motion Preferences**: Respect user's reduced motion settings

## Component Styling

### Chat Interface
- **Message Bubbles**: Rounded corners with gradient backgrounds
- **Typing Indicator**: Animated dots with blue accent
- **Command Suggestions**: Clean list with hover states
- **Input Field**: Large, prominent with focus effects

### Browser Visualization
- **Mock Browser**: Realistic browser chrome with address bar
- **Screenshot Simulation**: Authentic Azure Portal interface
- **Step Indicators**: Numbered badges with progress lines
- **Highlight Effects**: Subtle glow for active elements

### Terminal Console
- **Terminal Chrome**: Dark theme with green text (traditional terminal)
- **Command Output**: Syntax highlighting for different output types
- **Scroll Behavior**: Smooth scrolling with momentum
- **Copy Functionality**: Clean copy-to-clipboard interaction

### Metrics Dashboard
- **Card Layout**: Grid system with consistent spacing
- **Chart Styling**: Consistent color palette across all visualizations
- **Metric Cards**: Large numbers with descriptive labels
- **Trend Indicators**: Arrow icons with color-coded direction

This design system creates a cohesive, professional interface that feels both cutting-edge and approachable, perfectly suited for an AI-powered DevOps automation assistant.