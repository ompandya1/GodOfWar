# God of War Discord Bot

A Discord bot that brings the epic adventure of God of War 1 to your Discord server. Play as Kratos, battle mythological creatures, upgrade your weapons, and experience the story of vengeance against Ares, the God of War.

## Features

### Core Game Mechanics
- **Story Progression**: Experience the complete God of War 1 story through 6 chapters with multiple locations
- **Combat System**: Engage in battles with various enemies and epic boss fights
- **Upgrade System**: Spend Red Orbs to enhance weapons, magic abilities, and health
- **Inventory Management**: Collect and use items throughout your journey
- **Age Verification**: Restricts adult content to users 18+

### Player Experience
- **Character Profile**: View your stats, progress, and inventory
- **Leveling System**: Gain experience and level up to become more powerful
- **Decision Points**: Make choices that affect your journey
- **Visual Feedback**: GIFs and images enhance the gaming experience

### God of War Elements
- **Iconic Weapons**: Wield the Blades of Chaos and other legendary weapons
- **Magic Abilities**: Unleash godly powers like Poseidon's Rage and Medusa's Gaze
- **Boss Fights**: Battle legendary creatures like the Hydra, Medusa, and Ares himself
- **Red Orbs**: Collect the iconic currency to upgrade your abilities

## Commands

- `/start` - Begin your journey as Kratos
- `/play` - Continue your adventure and progress through the story
- `/combat` - Engage in battle with enemies and bosses
- `/profile` - View your character's stats and progress
- `/upgrade` - Improve your weapons, magic, and health
- `/verify-age` - Verify your age to access adult content
- `/settings` - Adjust your content filter preferences

For detailed command documentation, see [COMMANDS.md](docs/COMMANDS.md) in the docs folder.

## Setup Instructions

### Prerequisites
- Node.js v16.9.0 or higher
- MongoDB database
- Discord account with a registered application

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/god-of-war-bot.git
cd god-of-war-bot
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory with the following variables:
```
TOKEN=your_discord_bot_token
CLIENT_ID=your_discord_application_id
GUILD_ID=your_discord_server_id
MONGODB_URI=your_mongodb_connection_string
```

4. Deploy slash commands to your server:
```bash
node src/deploy-commands.js
```

5. Start the bot:
```bash
node src/index.js
```

For detailed setup instructions, see [SETUP.md](docs/SETUP.md) in the docs folder.

## New Features

### Content Filtering System
- **Content Rating**: Choose between mild, moderate, and mature content
- **Category Toggles**: Customize which types of content you want to see (violence, gore, language, nudity, adult themes)
- **Settings Command**: Use `/settings` to adjust your content preferences
- [Learn more about content filtering](docs/CONTENT_FILTERING.md)

### NPC Interactions
- **Various NPC Types**: Interact with allies, merchants, quest givers, and more
- **Dynamic Dialogues**: Each NPC has unique dialogue options
- **Special Interactions**: Shop for items, receive quests, get hints, and upgrade weapons

### Immersive UI
- **God of War Themed**: Custom UI elements styled after the game
- **Themed Color Palettes**: Different themes for various locations (Olympus, Underworld, Athens)
- **ASCII Art Banners**: Epic title screens and combat displays
- **Custom Progress Bars**: Stylized health, magic, and rage meters

### Quick Time Events (QTE)
- **Boss Fight QTEs**: Epic finishers for boss encounters
- **Environmental QTEs**: Overcome obstacles in your path
- **Various QTE Types**: Test your reflexes with sequence, mash, and timing challenges
- [Learn more about the QTE system](docs/QTE_SYSTEM.md)

## Troubleshooting

- **Commands not working?** Make sure you've deployed the slash commands with `node src/deploy-commands.js`
- **Database connection issues?** Verify your MongoDB URI in the `.env` file
- **Images not loading?** Check your internet connection and Discord permissions

## Credits

- God of War is a trademark of Sony Interactive Entertainment
- This bot is a fan project and is not affiliated with Sony
- Created with Discord.js and MongoDB

5. Start the bot:
```bash
node src/index.js
```

## Database Structure

The bot uses MongoDB with the following collections:
- **Users**: Stores player data, progress, inventory, and stats
- **Chapters**: Contains story progression data and location information
- **Items**: Defines all collectible items, weapons, and magic abilities

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgements

- Inspired by the God of War game series created by Santa Monica Studio
- Built with Discord.js and MongoDB
- Special thanks to the Discord.js community for their excellent documentation

## Disclaimer

This bot is a fan project and is not affiliated with Sony Interactive Entertainment or Santa Monica Studio. God of War is a trademark of Sony Interactive Entertainment LLC.