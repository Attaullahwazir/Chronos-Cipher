# Chronos Cipher - Narrative Puzzle Adventure

A mobile-optimized puzzle game that combines cognitive training with an engaging narrative about ancient artifacts and time manipulation.

## Features

### Core Gameplay
- **Narrative-First Puzzles**: Every puzzle advances the story and unlocks fragments for the master cipher
- **Adaptive Difficulty**: Per-skill difficulty scaling (Logic, Spatial, Memory, Math) with ratings from 400-2600
- **Chrono-Wheel Cipher**: Unique 4-ring assembly system for unlocking artifacts
- **Three-Tier Hints**: Insight (free), Step (5 shards), Reveal (15 shards) with ethical monetization

### Game Modes
- **Story Mode**: Progress through artifacts by solving training puzzles and assembling ciphers
- **Training Mode**: Focus on specific cognitive skills with adaptive difficulty
- **Daily Challenge**: Rotating puzzles with special modifiers and rewards
- **Sanctuary Hub**: Manage artifacts, upgrades, and codex entries

### Puzzle Types (8 Templates)
**Logic Domain:**
- Scribe's Prism: Route light through prisms to hit targets
- Oracle's Tiles: Arrange tiles according to hidden rules

**Spatial Domain:**
- Astrolabe's Coordinates: Align discs to match star map constraints
- Tangram Lattices: Fit geometric pieces into lattice patterns

**Memory Domain:**
- Glyph Sequences: Memorize and repeat evolving symbol sequences
- Visual Reconstruction: Study and reconstruct ancient relic patterns

**Math Domain:**
- Alchemist's Equation: Balance equations using modular arithmetic
- Sequence Completion: Complete numerical sequences by identifying patterns

### Accessibility Features
- No-timer mode for relaxed play
- High contrast mode for visual accessibility
- Dyslexia-friendly fonts
- Reduced motion for motion sensitivity
- Colorblind-friendly palettes
- Audio/visual cue alternatives

### Mobile Optimization
- Touch-friendly interface
- Responsive design for all screen sizes
- Optimized for portrait orientation
- Gesture-based interactions
- Offline play capability

## How to Play

### Getting Started
1. Open `index.html` in a modern web browser
2. The game will load and show the main menu
3. Start with "Story Mode" to begin your adventure

### Story Mode Flow
1. **Explore Scene**: Read the narrative and understand the artifact
2. **Solve Training Puzzles**: Complete 4 puzzles (one per cognitive domain)
3. **Earn Fragments**: Each puzzle gives you a cipher fragment
4. **Assemble Cipher**: Use the Chrono-Wheel to align rings with your fragments
5. **Unlock Artifact**: Complete the cipher to unlock the artifact and progress

### Training Mode
- Select a cognitive skill to focus on
- Solve puzzles to improve your rating in that domain
- Earn Insight Shards for hints in Story Mode
- Track your Cognitive Quotient (CQ) progress

### Daily Challenge
- Complete 3 puzzles across different domains
- Special modifiers add unique constraints
- Earn bonus rewards and cosmetics
- Resets every 24 hours

## Technical Details

### Architecture
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Storage**: LocalStorage for save data
- **Responsive**: Mobile-first design with desktop support
- **Performance**: Optimized for 60fps animations and smooth interactions

### Save System
- Player progress automatically saved to localStorage
- Skill ratings, artifacts, currency, and settings preserved
- Cross-session continuity maintained

### Puzzle Generation
- Parameterized puzzle templates with difficulty scaling
- Single-solution guarantee for all puzzles
- Adaptive difficulty based on player performance
- Bayesian rating updates after each solve

## File Structure
```
/
├── index.html          # Main game interface
├── styles.css          # Complete styling and animations
├── game.js            # Core game logic and systems
└── README.md          # This file
```

## Browser Compatibility
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Development Notes

### Adding New Puzzles
1. Add template to `initializePuzzleTemplates()` in `game.js`
2. Implement `generate[PuzzleName]Puzzle()` method
3. Add `render[PuzzleName]Puzzle()` method to Puzzle class
4. Update puzzle selection logic if needed

### Adding New Artifacts
1. Add artifact data to `loadPlayerData()` default data
2. Create narrative text in `updateStoryNarrative()`
3. Implement artifact-specific cipher logic in ChronoWheelSystem
4. Add artifact visuals and rewards

### Customization
- Modify colors in CSS custom properties
- Adjust difficulty curves in rating update logic
- Add new hint tiers or modify costs
- Extend accessibility options

## Future Enhancements
- Multiplayer cooperative challenges
- Seasonal events and limited-time content
- Advanced analytics and progress tracking
- Social features and leaderboards
- Additional puzzle templates and artifacts
- Sound effects and background music
- Achievement system
- Guild/community features

## Credits
- Game Design: Based on the comprehensive Chronos Cipher specification
- UI/UX: Mobile-optimized with accessibility focus
- Art: Unicode symbols and CSS animations
- Fonts: Google Fonts (Cinzel, Inter)

---

**Chronos Cipher** - Where every puzzle tells a story, and every story unlocks the mysteries of time itself.
