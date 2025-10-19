const { SlashCommandBuilder } = require('@discordjs/builders');
const { MessageEmbed, MessageActionRow, MessageButton } = require('discord.js');
const User = require('../models/User');
const { CONTENT_RATINGS, CONTENT_CATEGORIES, DEFAULT_FILTER_SETTINGS } = require('../utils/contentFilter');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('settings')
    .setDescription('Manage your God of War bot settings')
    .addSubcommand(subcommand =>
      subcommand
        .setName('content')
        .setDescription('Manage content filter settings')
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('display')
        .setDescription('View your current settings')
    ),
    
  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    const userId = interaction.user.id;
    
    // Get user data or create if not exists
    let userData = await User.findOne({ userId });
    if (!userData) {
      userData = new User({
        userId,
        username: interaction.user.username,
        contentFilter: DEFAULT_FILTER_SETTINGS
      });
      await userData.save();
    }
    
    // Ensure contentFilter exists in user data
    if (!userData.contentFilter) {
      userData.contentFilter = DEFAULT_FILTER_SETTINGS;
      await userData.save();
    }
    
    if (subcommand === 'display') {
      await displaySettings(interaction, userData);
    } else if (subcommand === 'content') {
      await displayContentSettings(interaction, userData);
    }
  }
};

/**
 * Display all user settings
 * @param {Interaction} interaction - Discord interaction
 * @param {Object} userData - User data from database
 */
async function displaySettings(interaction, userData) {
  const embed = new MessageEmbed()
    .setColor('#C0392B')
    .setTitle('God of War - User Settings')
    .setDescription(`Settings for ${interaction.user.username}`)
    .addField('Content Rating', `**${userData.contentFilter.contentRating.toUpperCase()}**`, true)
    .addField('Current Chapter', `${userData.currentChapter || 'Not started'}`, true)
    .addField('Current Level', `${userData.level || '1'}`, true)
    .addField('Red Orbs', `${userData.redOrbs || '0'}`, true)
    .addField('Experience', `${userData.experience || '0'}`, true)
    .setFooter({ text: 'Use /settings content to manage content filter settings' });
    
  const row = new MessageActionRow()
    .addComponents(
      new MessageButton()
        .setCustomId('settings_content')
        .setLabel('Content Filter Settings')
        .setStyle('PRIMARY')
    );
    
  await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
}

/**
 * Display content filter settings
 * @param {Interaction} interaction - Discord interaction
 * @param {Object} userData - User data from database
 */
async function displayContentSettings(interaction, userData) {
  const contentFilter = userData.contentFilter;
  
  const embed = new MessageEmbed()
    .setColor('#C0392B')
    .setTitle('God of War - Content Filter Settings')
    .setDescription('Manage content filter settings for mature themes')
    .addField('Current Content Rating', `**${contentFilter.contentRating.toUpperCase()}**`, false)
    .addField('Content Categories', 
      `Violence: ${contentFilter.categories.violence ? '✅' : '❌'}\n` +
      `Gore: ${contentFilter.categories.gore ? '✅' : '❌'}\n` +
      `Language: ${contentFilter.categories.language ? '✅' : '❌'}\n` +
      `Nudity: ${contentFilter.categories.nudity ? '✅' : '❌'}\n` +
      `Adult Themes: ${contentFilter.categories.adult_themes ? '✅' : '❌'}\n`,
      false
    )
    .addField('Rating Descriptions', 
      `**EVERYONE**: No mature content, family-friendly experience\n` +
      `**TEEN**: Moderate violence and language, limited mature themes\n` +
      `**MATURE**: Full God of War experience with gore, violence, adult themes`,
      false
    )
    .setFooter({ text: 'Use the buttons below to adjust your content filter settings' });
    
  // Create buttons for content rating selection
  const ratingRow = new MessageActionRow()
    .addComponents(
      new MessageButton()
        .setCustomId('rating_everyone')
        .setLabel('Everyone')
        .setStyle(contentFilter.contentRating === CONTENT_RATINGS.EVERYONE ? 'SUCCESS' : 'SECONDARY'),
      new MessageButton()
        .setCustomId('rating_teen')
        .setLabel('Teen')
        .setStyle(contentFilter.contentRating === CONTENT_RATINGS.TEEN ? 'SUCCESS' : 'SECONDARY'),
      new MessageButton()
        .setCustomId('rating_mature')
        .setLabel('Mature')
        .setStyle(contentFilter.contentRating === CONTENT_RATINGS.MATURE ? 'SUCCESS' : 'SECONDARY')
    );
    
  // Create buttons for category toggles (only visible for TEEN rating)
  const categoryRow = new MessageActionRow()
    .addComponents(
      new MessageButton()
        .setCustomId('toggle_violence')
        .setLabel('Violence')
        .setStyle(contentFilter.categories.violence ? 'SUCCESS' : 'DANGER')
        .setDisabled(contentFilter.contentRating !== CONTENT_RATINGS.TEEN),
      new MessageButton()
        .setCustomId('toggle_gore')
        .setLabel('Gore')
        .setStyle(contentFilter.categories.gore ? 'SUCCESS' : 'DANGER')
        .setDisabled(contentFilter.contentRating !== CONTENT_RATINGS.TEEN),
      new MessageButton()
        .setCustomId('toggle_language')
        .setLabel('Language')
        .setStyle(contentFilter.categories.language ? 'SUCCESS' : 'DANGER')
        .setDisabled(contentFilter.contentRating !== CONTENT_RATINGS.TEEN),
      new MessageButton()
        .setCustomId('toggle_nudity')
        .setLabel('Nudity')
        .setStyle(contentFilter.categories.nudity ? 'SUCCESS' : 'DANGER')
        .setDisabled(contentFilter.contentRating !== CONTENT_RATINGS.TEEN),
      new MessageButton()
        .setCustomId('toggle_adult_themes')
        .setLabel('Adult Themes')
        .setStyle(contentFilter.categories.adult_themes ? 'SUCCESS' : 'DANGER')
        .setDisabled(contentFilter.contentRating !== CONTENT_RATINGS.TEEN)
    );
    
  // Create confirmation button
  const confirmRow = new MessageActionRow()
    .addComponents(
      new MessageButton()
        .setCustomId('confirm_content_settings')
        .setLabel('Save Settings')
        .setStyle('PRIMARY')
    );
    
  await interaction.reply({ 
    embeds: [embed], 
    components: [ratingRow, categoryRow, confirmRow], 
    ephemeral: true 
  });
}