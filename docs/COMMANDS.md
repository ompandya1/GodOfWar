# God of War Bot Command Documentation

This document provides detailed information about all available commands in the God of War Discord Bot.

## Core Commands

### `/start`
Begins your journey as Kratos.

**Usage**: `/start`  
**Description**: Creates a new character and starts the God of War story from the beginning.  
**Cooldown**: 60 seconds  
**Example**: `/start`

### `/play`
Continues your adventure through the story.

**Usage**: `/play`  
**Description**: Progresses through the story, allowing you to explore locations, interact with NPCs, and encounter enemies.  
**Cooldown**: 5 seconds  
**Example**: `/play`

### `/combat [action] [magic]`
Engages in battle with enemies.

**Usage**: `/combat [action] [magic]`  
**Parameters**:
- `action` (required): The combat action to perform
  - `light` - Perform a light attack
  - `heavy` - Perform a heavy attack
  - `magic` - Use magic ability
  - `dodge` - Attempt to dodge enemy attack
  - `block` - Block incoming damage
  - `flee` - Attempt to escape combat
- `magic` (optional): The magic ability to use (required if action is 'magic')
  - `poseidons_rage` - Area damage to all enemies
  - `medusas_gaze` - Chance to petrify enemies
  - `zeuss_fury` - Lightning damage
  - `hades_army` - Summon undead warriors

**Cooldown**: 3 seconds  
**Example**: `/combat action:heavy` or `/combat action:magic magic:poseidons_rage`

### `/profile`
Displays your character's stats and progress.

**Usage**: `/profile`  
**Description**: Shows your level, experience, health, weapons, magic abilities, inventory, and story progress.  
**Cooldown**: 5 seconds  
**Example**: `/profile`

### `/upgrade [category] [item]`
Upgrades your character's abilities using Red Orbs.

**Usage**: `/upgrade [category] [item]`  
**Parameters**:
- `category` (required): What you want to upgrade
  - `weapon` - Upgrade a weapon
  - `magic` - Upgrade a magic ability
  - `health` - Increase maximum health
- `item` (required for weapon/magic): The specific item to upgrade

**Cooldown**: 5 seconds  
**Example**: `/upgrade category:weapon item:blades_of_chaos` or `/upgrade category:health`

### `/verify-age`
Verifies your age to access mature content.

**Usage**: `/verify-age`  
**Description**: Age verification process to unlock mature content options.  
**Cooldown**: 60 seconds  
**Example**: `/verify-age`

## New Commands

### `/settings`
Adjusts your content filter settings.

**Usage**: `/settings`  
**Description**: Opens a menu to customize your content preferences, including content rating and category toggles.  
**Cooldown**: 10 seconds  
**Example**: `/settings`

## Interactive Elements

### Combat Buttons
During combat, you'll see buttons for different actions:
- **Light Attack**: Quick attack with lower damage
- **Heavy Attack**: Powerful attack with higher damage
- **Magic**: Use equipped magic abilities
- **Dodge**: Attempt to avoid enemy attacks
- **Block**: Reduce incoming damage
- **Flee**: Try to escape from combat

### Quick Time Events (QTE)
During boss fights and environmental challenges, you'll encounter QTE buttons:
- **Sequence QTEs**: Press buttons in the correct order
- **Mash QTEs**: Rapidly press a button multiple times
- **Timing QTEs**: Press a button at the right moment

### Settings Menu
The settings menu provides buttons to:
- **Content Rating**: Choose between mild, moderate, and mature content
- **Category Toggles**: Enable/disable specific content categories
- **Confirm**: Save your settings

### Puzzle Interactions
When encountering puzzles, you'll see buttons specific to the puzzle type:
- **Sequence Puzzles**: Press buttons in the correct order
- **Pattern Matching**: Select matching symbols
- **Lever Puzzles**: Adjust levers to the correct positions

## Tips for Players

1. **Combat Strategy**: Heavy attacks deal more damage but have a chance to miss. Light attacks are more reliable.
2. **Resource Management**: Save Red Orbs for important upgrades.
3. **Magic Usage**: Different magic abilities work better against different enemy types.
4. **QTE Success**: Pay close attention to on-screen prompts during QTEs for the best chance of success.
5. **Content Settings**: Adjust your content filter settings based on your preferences and comfort level.