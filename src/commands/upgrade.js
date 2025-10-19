const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const User = require('../models/User');
const Item = require('../models/Item');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('upgrade')
    .setDescription('Upgrade your weapons and abilities')
    .addStringOption(option =>
      option.setName('type')
        .setDescription('What to upgrade')
        .setRequired(true)
        .addChoices(
          { name: 'Weapon', value: 'weapon' },
          { name: 'Magic', value: 'magic' },
          { name: 'Health', value: 'health' }
        ))
    .addStringOption(option =>
      option.setName('item')
        .setDescription('Which item to upgrade')
        .setRequired(false)),
  
  async execute(interaction) {
    await interaction.deferReply();
    
    // Get user data
    const user = await User.findOne({ userId: interaction.user.id });
    
    if (!user) {
      return interaction.editReply('You have not started your journey yet. Use `/start` to begin.');
    }
    
    const upgradeType = interaction.options.getString('type');
    const itemName = interaction.options.getString('item');
    
    // Check if user has enough red orbs
    if (user.redOrbs < 100) {
      return interaction.editReply(`You need at least 100 Red Orbs to upgrade. You currently have ${user.redOrbs}.`);
    }
    
    let upgradeResult;
    let orbCost;
    
    switch (upgradeType) {
      case 'weapon':
        // If no specific weapon is provided, use the first unlocked one
        const weaponToUpgrade = itemName 
          ? user.weapons.find(w => w.name.toLowerCase() === itemName.toLowerCase() && w.unlocked)
          : user.weapons.find(w => w.unlocked);
        
        if (!weaponToUpgrade) {
          return interaction.editReply('Weapon not found or not unlocked yet.');
        }
        
        // Calculate upgrade cost based on current level
        orbCost = weaponToUpgrade.level * 100;
        
        if (user.redOrbs < orbCost) {
          return interaction.editReply(`You need ${orbCost} Red Orbs to upgrade ${weaponToUpgrade.name}. You currently have ${user.redOrbs}.`);
        }
        
        // Upgrade weapon
        weaponToUpgrade.level += 1;
        weaponToUpgrade.damage += 5;
        user.redOrbs -= orbCost;
        
        // Save changes
        await User.updateOne(
          { userId: user.userId },
          { $set: { weapons: user.weapons, redOrbs: user.redOrbs } }
        );
        
        upgradeResult = {
          name: weaponToUpgrade.name,
          level: weaponToUpgrade.level,
          damage: weaponToUpgrade.damage,
          cost: orbCost
        };
        break;
        
      case 'magic':
        // If no specific magic is provided, use the first unlocked one
        const magicToUpgrade = itemName 
          ? user.magic.find(m => m.name.toLowerCase() === itemName.toLowerCase() && m.unlocked)
          : user.magic.find(m => m.unlocked);
        
        if (!magicToUpgrade) {
          return interaction.editReply('Magic ability not found or not unlocked yet.');
        }
        
        // Calculate upgrade cost based on current level
        orbCost = magicToUpgrade.level * 150;
        
        if (user.redOrbs < orbCost) {
          return interaction.editReply(`You need ${orbCost} Red Orbs to upgrade ${magicToUpgrade.name}. You currently have ${user.redOrbs}.`);
        }
        
        // Upgrade magic
        magicToUpgrade.level += 1;
        magicToUpgrade.damage += 8;
        user.redOrbs -= orbCost;
        
        // Save changes
        await User.updateOne(
          { userId: user.userId },
          { $set: { magic: user.magic, redOrbs: user.redOrbs } }
        );
        
        upgradeResult = {
          name: magicToUpgrade.name,
          level: magicToUpgrade.level,
          damage: magicToUpgrade.damage,
          cost: orbCost
        };
        break;
        
      case 'health':
        // Calculate upgrade cost based on current max health
        orbCost = Math.floor(user.maxHealth * 0.5);
        
        if (user.redOrbs < orbCost) {
          return interaction.editReply(`You need ${orbCost} Red Orbs to upgrade your health. You currently have ${user.redOrbs}.`);
        }
        
        // Upgrade health
        const oldMaxHealth = user.maxHealth;
        user.maxHealth += 25;
        user.health = user.maxHealth; // Fully heal after upgrade
        user.redOrbs -= orbCost;
        
        // Save changes
        await User.updateOne(
          { userId: user.userId },
          { $set: { maxHealth: user.maxHealth, health: user.health, redOrbs: user.redOrbs } }
        );
        
        upgradeResult = {
          name: 'Maximum Health',
          oldValue: oldMaxHealth,
          newValue: user.maxHealth,
          cost: orbCost
        };
        break;
    }
    
    // Create upgrade embed
    const upgradeEmbed = new EmbedBuilder()
      .setTitle('Upgrade Complete')
      .setColor('#FF0000')
      .setThumbnail('https://i.imgur.com/XHn8CXQ.png');
    
    if (upgradeType === 'health') {
      upgradeEmbed
        .setDescription(`You have upgraded your maximum health.`)
        .addFields(
          { name: 'Old Maximum Health', value: `${upgradeResult.oldValue}`, inline: true },
          { name: 'New Maximum Health', value: `${upgradeResult.newValue}`, inline: true },
          { name: 'Red Orbs Spent', value: `${upgradeResult.cost}`, inline: true },
          { name: 'Red Orbs Remaining', value: `${user.redOrbs}`, inline: true }
        );
    } else {
      upgradeEmbed
        .setDescription(`You have upgraded your ${upgradeResult.name}.`)
        .addFields(
          { name: 'New Level', value: `${upgradeResult.level}`, inline: true },
          { name: 'New Damage', value: `${upgradeResult.damage}`, inline: true },
          { name: 'Red Orbs Spent', value: `${upgradeResult.cost}`, inline: true },
          { name: 'Red Orbs Remaining', value: `${user.redOrbs}`, inline: true }
        );
    }
    
    return interaction.editReply({ embeds: [upgradeEmbed] });
  },
};