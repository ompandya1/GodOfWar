const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const User = require('../models/User');
const Chapter = require('../models/Chapter');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('start')
    .setDescription('Begin your journey as Kratos in God of War'),
  
  async execute(interaction) {
    await interaction.deferReply();
    
    // Check if user already exists in database
    let user = await User.findOne({ userId: interaction.user.id });
    
    if (user) {
      // User already exists, ask if they want to continue or restart
      const embed = new EmbedBuilder()
        .setTitle('Continue Your Journey')
        .setDescription(`You are already on Chapter ${user.currentChapter} in ${user.currentLocation}. Would you like to continue your journey or start anew?`)
        .setColor('#FF0000')
        .setThumbnail('https://i.imgur.com/XHn8CXQ.png')
        .addFields(
          { name: 'Current Level', value: `${user.level}`, inline: true },
          { name: 'Health', value: `${user.health}/${user.maxHealth}`, inline: true },
          { name: 'Red Orbs', value: `${user.redOrbs}`, inline: true }
        );
      
      return interaction.editReply({ 
        content: 'Use `/continue` to resume your journey or `/restart` to begin anew.',
        embeds: [embed] 
      });
    }
    
    // Create new user
    const weapons = [
      {
        name: 'Blades of Chaos',
        level: 1,
        damage: 10,
        unlocked: true
      }
    ];
    
    const magic = [
      {
        name: 'Poseidon\'s Rage',
        level: 1,
        damage: 15,
        unlocked: false
      }
    ];
    
    user = new User({
      userId: interaction.user.id,
      username: interaction.user.username,
      weapons,
      magic
    });
    
    await user.save();
    
    // Get first chapter
    const chapter = await Chapter.findOne({ chapterId: 1 });
    
    if (!chapter) {
      // If no chapters exist yet, provide a default introduction
      const introEmbed = new EmbedBuilder()
        .setTitle('God of War: The Beginning')
        .setDescription('After 10 years of suffering, endless nightmares plague the God of War. The only way to overcome is to journey into the desert of lost souls.')
        .setColor('#FF0000')
        .setImage('https://i.imgur.com/XHn8CXQ.png')
        .addFields(
          { name: 'Chapter 1', value: 'The Aegean Sea', inline: false },
          { name: 'Objective', value: 'Defeat the Hydra', inline: false }
        );
      
      return interaction.editReply({ 
        content: 'Your journey begins now, Kratos. Use `/play` to continue your adventure.',
        embeds: [introEmbed] 
      });
    }
    
    // Display chapter information
    const chapterEmbed = new EmbedBuilder()
      .setTitle(`Chapter ${chapter.chapterId}: ${chapter.title}`)
      .setDescription(chapter.description)
      .setColor('#FF0000')
      .setImage(chapter.locations[0]?.imageUrl || 'https://i.imgur.com/XHn8CXQ.png')
      .addFields(
        { name: 'Location', value: chapter.locations[0]?.name || 'Unknown', inline: false },
        { name: 'Objective', value: 'Begin your journey', inline: false }
      );
    
    return interaction.editReply({ 
      content: 'Your journey begins now, Kratos. Use `/play` to continue your adventure.',
      embeds: [chapterEmbed] 
    });
  },
};