const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const User = require('../models/User');
const Chapter = require('../models/Chapter');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('profile')
    .setDescription('View your God of War character profile'),
  
  async execute(interaction) {
    await interaction.deferReply();
    
    // Find user in database
    const user = await User.findOne({ userId: interaction.user.id });
    
    if (!user) {
      return interaction.editReply('You have not started your journey yet. Use `/start` to begin.');
    }
    
    // Get current chapter info
    const chapter = await Chapter.findOne({ chapterId: user.currentChapter });
    
    // Create profile embed
    const profileEmbed = new EmbedBuilder()
      .setTitle(`${user.username}'s Profile - Kratos`)
      .setDescription(`The Ghost of Sparta, on a quest for vengeance.`)
      .setColor('#FF0000')
      .setThumbnail('https://i.imgur.com/XHn8CXQ.png')
      .addFields(
        { name: 'Level', value: `${user.level}`, inline: true },
        { name: 'Experience', value: `${user.experience}`, inline: true },
        { name: 'Red Orbs', value: `${user.redOrbs}`, inline: true },
        { name: 'Health', value: `${user.health}/${user.maxHealth}`, inline: true },
        { name: 'Current Chapter', value: chapter ? `${chapter.chapterId}: ${chapter.title}` : 'Unknown', inline: true },
        { name: 'Current Location', value: user.currentLocation, inline: true }
      );
    
    // Add weapons section
    if (user.weapons && user.weapons.length > 0) {
      const weaponsField = user.weapons
        .filter(weapon => weapon.unlocked)
        .map(weapon => `${weapon.name} (Lvl ${weapon.level}) - DMG: ${weapon.damage}`)
        .join('\n');
      
      profileEmbed.addFields({ name: 'Weapons', value: weaponsField || 'None', inline: false });
    }
    
    // Add magic section
    if (user.magic && user.magic.length > 0) {
      const magicField = user.magic
        .filter(spell => spell.unlocked)
        .map(spell => `${spell.name} (Lvl ${spell.level}) - DMG: ${spell.damage}`)
        .join('\n');
      
      profileEmbed.addFields({ name: 'Magic', value: magicField || 'None unlocked yet', inline: false });
    }
    
    // Add completed quests
    if (user.completedQuests && user.completedQuests.length > 0) {
      profileEmbed.addFields({ 
        name: 'Completed Quests', 
        value: user.completedQuests.join('\n') || 'None', 
        inline: false 
      });
    }
    
    return interaction.editReply({ embeds: [profileEmbed] });
  },
};