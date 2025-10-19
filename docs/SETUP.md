# God of War Bot Setup Guide

This guide will walk you through the process of setting up the God of War Discord Bot on your server.

## Prerequisites

Before you begin, make sure you have:

1. **Node.js** (v16.9.0 or higher) installed
2. A **Discord account** with permission to add bots to a server
3. A **MongoDB** database (free tier on MongoDB Atlas works well)
4. Basic knowledge of using command line interfaces

## Step 1: Create a Discord Application

1. Go to the [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application" and give it a name (e.g., "God of War Bot")
3. Navigate to the "Bot" tab and click "Add Bot"
4. Under the "Privileged Gateway Intents" section, enable:
   - Presence Intent
   - Server Members Intent
   - Message Content Intent
5. Save your changes
6. Copy your bot token (you'll need this later)

## Step 2: Invite the Bot to Your Server

1. Go to the "OAuth2" tab in your application
2. Select "URL Generator"
3. Under "Scopes", select "bot" and "applications.commands"
4. Under "Bot Permissions", select:
   - Send Messages
   - Embed Links
   - Attach Files
   - Read Message History
   - Use External Emojis
   - Add Reactions
   - Use Slash Commands
5. Copy the generated URL and open it in your browser
6. Select the server you want to add the bot to and authorize it

## Step 3: Set Up the Bot

1. Clone or download the God of War Bot repository
2. Navigate to the project directory in your terminal
3. Install dependencies:
   ```bash
   npm install
   ```
4. Create a `.env` file in the root directory with the following variables:
   ```
   TOKEN=your_discord_bot_token
   CLIENT_ID=your_discord_application_id
   GUILD_ID=your_discord_server_id
   MONGODB_URI=your_mongodb_connection_string
   ```
   Replace the placeholder values with your actual information:
   - `TOKEN`: The bot token you copied earlier
   - `CLIENT_ID`: Your Discord application ID (found in the General Information tab)
   - `GUILD_ID`: Your Discord server ID (Enable Developer Mode in Discord, right-click your server, and select "Copy ID")
   - `MONGODB_URI`: Your MongoDB connection string

## Step 4: Deploy Slash Commands

Deploy the slash commands to your Discord server:
```bash
node src/deploy-commands.js
```

## Step 5: Start the Bot

Start the bot:
```bash
node src/index.js
```

If everything is set up correctly, you should see a message indicating that the bot is online.

## Running the Bot Continuously

For production environments, consider using a process manager like PM2:

1. Install PM2:
   ```bash
   npm install -g pm2
   ```

2. Start the bot with PM2:
   ```bash
   pm2 start src/index.js --name "god-of-war-bot"
   ```

3. Set PM2 to start on system boot:
   ```bash
   pm2 startup
   pm2 save
   ```

## Troubleshooting

### Common Issues

1. **Error: Cannot find module 'discord.js'**
   - Run `npm install` again to ensure all dependencies are installed

2. **Error: Invalid token**
   - Double-check your bot token in the `.env` file

3. **MongoDB connection errors**
   - Verify your MongoDB URI is correct
   - Ensure your IP address is whitelisted in MongoDB Atlas

4. **Slash commands not appearing**
   - Make sure you've run `node src/deploy-commands.js`
   - Check that your bot has the `applications.commands` scope

5. **Canvas module installation issues**
   - Install required dependencies for canvas:
     - On Windows: Install Visual Studio Build Tools
     - On Linux: `sudo apt-get install build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev`
     - On macOS: `brew install pkg-config cairo pango libpng jpeg giflib librsvg`

For additional help, check the [Discord.js Guide](https://discordjs.guide/) or open an issue on the project repository.