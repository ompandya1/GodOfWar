/**
 * Settings Handler for God of War Discord Bot
 * Handles interactions with settings menus and buttons
 */

const { MessageEmbed, MessageActionRow, MessageButton } = require('discord.js');
const User = require('../models/User');
const { CONTENT_RATINGS, CONTENT_CATEGORIES } = require('../utils/contentFilter');

/**
 * Handle settings button interactions
 * @param {ButtonInteraction} interaction - Discord button interaction
 */
async function handleSettingsButton(interaction) {
  const buttonId = interaction.customId;
  const userId = interaction.user.id;
  
  // Get user data
  let userData = await User.findOne({ userId });
  if (!userData) {
    return interaction.reply({ 
      content: 'Error: User data not found. Please use /start to create your profile.', 
      ephemeral: true 
    });
  }
  
  // Ensure contentFilter exists
  if (!userData.contentFilter) {
    userData.contentFilter = {
      contentRating: CONTENT_RATINGS.TEEN,
      categories: {
        [CONTENT_CATEGORIES.VIOLENCE]: true,
        [CONTENT_CATEGORIES.GORE]: false,
        [CONTENT_CATEGORIES.LANGUAGE]: true,
        [CONTENT_CATEGORIES.NUDITY]: false,
        [CONTENT_CATEGORIES.ADULT_THEMES]: false
      }
    };
  }
  
  // Handle different button interactions
  if (buttonId === 'settings_content') {
    // Show content filter settings
    await displayContentSettings(interaction, userData);
    return;
  }
  
  // Handle content rating selection
  if (buttonId.startsWith('rating_')) {
    const rating = buttonId.replace('rating_', '');
    
    // Update user's content rating
    userData.contentFilter.contentRating = rating;
    
    // If rating is EVERYONE or MATURE, reset category toggles to appropriate defaults
    if (rating === CONTENT_RATINGS.EVERYONE) {
      userData.contentFilter.categories = {
        [CONTENT_CATEGORIES.VIOLENCE]: false,
        [CONTENT_CATEGORIES.GORE]: false,
        [CONTENT_CATEGORIES.LANGUAGE]: false,
        [CONTENT_CATEGORIES.NUDITY]: false,
        [CONTENT_CATEGORIES.ADULT_THEMES]: false
      };
    } else if (rating === CONTENT_RATINGS.MATURE) {
      userData.contentFilter.categories = {
        [CONTENT_CATEGORIES.VIOLENCE]: true,
        [CONTENT_CATEGORIES.GORE]: true,
        [CONTENT_CATEGORIES.LANGUAGE]: true,
        [CONTENT_CATEGORIES.NUDITY]: true,
        [CONTENT_CATEGORIES.ADULT_THEMES]: true
      };
    }
    
    // Save changes
    await userData.save();
    
    // Update the settings display
    await displayContentSettings(interaction, userData);
    return;
  }
  
  // Handle category toggle buttons
  if (buttonId.startsWith('toggle_')) {
    const category = buttonId.replace('toggle_', '');
    
    // Toggle the category
    userData.contentFilter.categories[category] = !userData.contentFilter.categories[category];
    
    // Save changes
    await userData.save();
    
    // Update the settings display
    await displayContentSettings(interaction, userData);
    return;
  }
  
  // Handle confirmation button
  if (buttonId === 'confirm_content_settings') {
    await interaction.update({ 
      content: 'Content filter settings saved successfully!',
      embeds: [],
      components: [],
      ephemeral: true
    });
    return;
  }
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
    
  // Update the message if it's a button interaction, otherwise send a new message
  if (interaction.isButton()) {
    await interaction.update({ 
      embeds: [embed], 
      components: [ratingRow, categoryRow, confirmRow]
    });
  } else {
    await interaction.reply({ 
      embeds: [embed], 
      components: [ratingRow, categoryRow, confirmRow], 
      ephemeral: true 
    });
  }
}

module.exports = {
  handleSettingsButton
};