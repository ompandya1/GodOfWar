# Quick Time Events (QTE) System Documentation

## Overview

The QTE system adds interactive challenges during combat, boss fights, and environmental obstacles. Players must respond to on-screen prompts within a time limit to succeed.

## QTE Types

### Sequence QTEs
- **Description**: Press a series of buttons in the correct order
- **Implementation**: Uses `QTE_SEQUENCES` from `qteSystem.js`
- **Success Condition**: All buttons pressed in correct order within time limit
- **Failure Condition**: Wrong button pressed or time expired

### Mash QTEs
- **Description**: Rapidly press a button multiple times to fill a progress bar
- **Implementation**: Uses click counter with threshold from `qteSystem.js`
- **Success Condition**: Reach required number of clicks within time limit
- **Failure Condition**: Not enough clicks within time limit

### Timing QTEs
- **Description**: Press a button at the exact right moment
- **Implementation**: Uses timing window from `qteSystem.js`
- **Success Condition**: Button pressed within timing window
- **Failure Condition**: Button pressed too early/late or time expired

## Integration Points

### Combat Integration
- QTEs trigger during boss fights for critical moments
- Success grants bonus damage and rewards
- Failure results in player taking damage

### Environmental Integration
- Location-based QTEs in areas like 'Cliffs of Madness' and 'Temple of Pandora'
- Tracked in user model via `completedQTEs` array
- Each location has specific QTE type and difficulty

## Technical Implementation

### Core Files
- `qteSystem.js`: Core QTE logic and session management
- `qteHandler.js`: Processes QTE interactions and results
- `interactionCreate.js`: Routes QTE button interactions

### QTE Session Flow
1. `triggerQTE()` creates QTE session and displays prompt
2. User interacts with QTE buttons
3. `handleQTEButton()` processes button interactions
4. QTE completes or times out
5. `handleQTEContinue()` processes results and continues gameplay

### Environmental QTE Implementation
1. `play.js` checks if current location has environmental QTE
2. If QTE exists and not completed, triggers QTE
3. On completion, adds to user's `completedQTEs` array
4. Continues story progression

## Best Practices for QTE Design

1. **Balance Difficulty**: Adjust timing windows and sequence complexity based on game progression
2. **Clear Instructions**: Provide visual cues for required actions
3. **Meaningful Consequences**: Success/failure should impact gameplay
4. **Variety**: Mix different QTE types to maintain engagement