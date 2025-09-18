# EmoTune Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing inspiration from Spotify and YouTube Music for familiarity, combined with modern AI interface patterns like Notion AI and Linear for the emotion detection workflow.

## Core Design Elements

### Color Palette
**Dark Mode Primary** (default):
- Background: 220 15% 8%
- Surface: 220 15% 12% 
- Primary: 280 85% 65% (vibrant purple for AI/emotion theme)
- Text: 0 0% 95%

**Light Mode**:
- Background: 0 0% 98%
- Surface: 0 0% 100%
- Primary: 280 75% 55%
- Text: 220 15% 15%

**Accent Colors**:
- Success/Happy: 142 70% 55% (green for positive emotions)
- Warning/Energetic: 35 90% 60% (orange for high energy)
- Info/Calm: 210 75% 60% (blue for calm emotions)

### Typography
- **Primary**: Inter (Google Fonts) - clean, modern readability
- **Display**: Inter 600-700 for headings
- **Body**: Inter 400-500 for content
- **Mono**: JetBrains Mono for technical elements

### Layout System
**Tailwind Spacing**: Use units of 2, 4, 6, 8, 12, 16, 24 for consistent rhythm
- Micro spacing: p-2, gap-2
- Standard spacing: p-4, m-4, gap-4
- Section spacing: py-8, my-12
- Large spacing: py-16, my-24

### Component Library

**Hero Section** (single viewport):
- Centered layout with gradient background (280 85% 65% to 220 85% 45%)
- Large heading with emotion detection promise
- Two prominent action buttons: "Use Camera" and "Upload Photo"
- Subtle animation on emotion icons floating in background

**Emotion Detection Interface**:
- Card-based layout with rounded corners (rounded-xl)
- Webcam preview with overlay UI showing detected emotions
- Real-time emotion indicators with color-coded confidence bars
- Clean, minimal controls with proper spacing

**Music Results Section**:
- Grid layout for recommended tracks (responsive: 1-2-3 columns)
- YouTube thumbnail integration with play button overlays
- Emotion tags displayed as small pills/badges
- Embedded player with custom controls matching app theme

**Navigation**:
- Simple header with app logo/name
- Minimal navigation - single page focus
- Dark/light mode toggle in top right

### Visual Treatment
**Gradients**: Subtle purple-to-blue gradients (280 85% 65% to 220 75% 60%) for hero background and accent elements

**Cards**: Elevated surfaces with subtle shadows, rounded-xl corners, and hover states that lift slightly

**Buttons**: Primary buttons use brand purple with white text, secondary buttons use outline style with blurred backgrounds when over images

**Spacing**: Generous whitespace throughout - never cramped, always breathable

### Images
**Hero Background**: Abstract gradient with floating musical note and emotion icons (happy, sad, energetic faces) in subtle opacity overlay

**Emotion Icons**: Use Heroicons for consistent emotion representations (face-smile, face-frown, etc.)

**No large hero image needed** - gradient background with icon elements provides visual interest without bandwidth concerns

### Key Principles
1. **Emotion-First Design**: Colors and animations should feel responsive to detected emotions
2. **Music Platform Familiarity**: Borrow established patterns from Spotify/YouTube Music
3. **AI Transparency**: Clear indicators of what the AI is detecting and why
4. **Seamless Flow**: Emotion detection → Music discovery should feel like one continuous experience
5. **Performance**: Lightweight assets since real-time emotion detection is computationally intensive