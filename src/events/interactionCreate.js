const { Events, Collection } = require('discord.js');
const User = require('../models/User');
const enemies = require('../data/enemies');
const bosses = require('../data/enemies').bosses;
const { handleSettingsButton, handleSettingsConfirm } = require('../handlers/settingsHandler');
const { handlePuzzleButton } = require('../handlers/puzzleHandler');
const { handleQTEButton, handleQTEContinue } = require('../handlers/qteHandler');

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction) {
    // Handle button interactions
    if (interaction.isButton()) {
      // Combat buttons
      if (interaction.customId.startsWith('combat_')) {
        const action = interaction.customId.split('_')[1];
        await handleCombatButton(interaction, action);
        return;
      }
      
      // Settings buttons
      if (interaction.customId.startsWith('settings_') || 
          interaction.customId.startsWith('rating_') || 
          interaction.customId.startsWith('toggle_') || 
          interaction.customId === 'confirm_content_settings') {
        await handleSettingsButton(interaction);
        return;
      }
      
      // Puzzle buttons
      if (interaction.customId.startsWith('puzzle_')) {
        await handlePuzzleButton(interaction);
        return;
      }
      
      // QTE buttons
      if (interaction.customId.startsWith('qte_')) {
        if (interaction.customId === 'qte_continue') {
          await handleQTEContinue(interaction);
        } else {
          await handleQTEButton(interaction);
        }
        return;
      }
    }

    if (!interaction.isChatInputCommand()) return;

    const command = interaction.client.commands.get(interaction.commandName);

    if (!command) {
      console.error(`No command matching ${interaction.commandName} was found.`);
      return;
    }

    // Cooldowns
    const { cooldowns } = interaction.client;
    if (!cooldowns.has(command.data.name)) {
      cooldowns.set(command.data.name, new Collection());
    }

    const now = Date.now();
    const timestamps = cooldowns.get(command.data.name);
    const defaultCooldownDuration = 3;
    const cooldownAmount = (command.cooldown ?? defaultCooldownDuration) * 1000;

    if (timestamps.has(interaction.user.id)) {
      const expirationTime = timestamps.get(interaction.user.id) + cooldownAmount;

      if (now < expirationTime) {
        const expiredTimestamp = Math.round(expirationTime / 1000);
        return interaction.reply({ 
          content: `Please wait, you are on a cooldown for \`${command.data.name}\`. You can use it again <t:${expiredTimestamp}:R>.`, 
          ephemeral: true 
        });
      }
    }

    timestamps.set(interaction.user.id, now);
    setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);

    try {
      await command.execute(interaction);
    } catch (error) {
      console.error(error);
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({ content: 'There was an error while executing this command!', ephemeral: true });
      } else {
        await interaction.reply({ content: 'There was an error while executing this command!', ephemeral: true });
      }
    }
  },
};

// Helper function to handle combat buttons
async function handleCombatButton(interaction, action) {
  try {
    await interaction.deferUpdate();
    
    // Get user data
    const userData = await User.findOne({ userId: interaction.user.id });
    if (!userData || !userData.inCombat) {
      return interaction.followUp({ 
        content: 'You are not in combat! Use `/play` to continue your adventure.', 
        ephemeral: true 
      });
    }
    
    // Get the current enemy
    let enemy;
    if (userData.currentEnemy.isBoss) {
      enemy = bosses.find(boss => boss.id === userData.currentEnemy.id);
    } else {
      enemy = enemies.find(e => e.id === userData.currentEnemy.id);
    }
    
    if (!enemy) {
      userData.inCombat = false;
      await userData.save();
      return interaction.followUp({ 
        content: 'Error: Enemy not found. Combat has been reset.', 
        ephemeral: true 
      });
    }
    
    // Process the button action
    let magicType = null;
    if (action === 'magic') {
      // For simplicity, use the first available magic
      const availableMagic = userData.magic.find(m => m.unlocked);
      if (availableMagic) {
        magicType = availableMagic.name.toLowerCase().replace(/[^a-z]/g, '');
      }
    }
    
    // Forward to the combat command's processing logic
    const combatCommand = interaction.client.commands.get('combat');
    if (combatCommand) {
      // Create a mock interaction with the selected action
      const mockInteraction = {
        ...interaction,
        options: {
          getString: (name) => {
            if (name === 'action') return action;
            if (name === 'magic') return magicType;
            return null;
          }
        },
        reply: interaction.followUp.bind(interaction)
      };
      
      await combatCommand.execute(mockInteraction);
    } else {
      return interaction.followUp({ 
        content: 'Combat command not found. Please try again later.', 
        ephemeral: true 
      });
    }
  } catch (error) {
    console.error('Error handling combat button:', error);
    return interaction.followUp({ 
      content: 'An error occurred during combat.', 
      ephemeral: true 
    });
  }
}