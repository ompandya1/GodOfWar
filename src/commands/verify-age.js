const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const User = require('../models/User');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('verify-age')
    .setDescription('Verify your age to access adult content')
    .addIntegerOption(option => 
      option.setName('age')
        .setDescription('Your age')
        .setRequired(true)),
  
  async execute(interaction) {
    const age = interaction.options.getInteger('age');
    
    if (age < 18) {
      return interaction.reply({
        content: 'You must be 18 or older to access adult content in this God of War experience.',
        ephemeral: true
      });
    }
    
    // Update user's age verification status
    await User.findOneAndUpdate(
      { userId: interaction.user.id },
      { ageVerified: true },
      { upsert: true }
    );
    
    const embed = new EmbedBuilder()
      .setTitle('Age Verification Complete')
      .setDescription('You have been verified to access adult content in the God of War experience.')
      .setColor('#FF0000')
      .setFooter({ text: 'You can now use /play to continue your adventure' });
    
    return interaction.reply({
      embeds: [embed],
      ephemeral: true
    });
  },
};