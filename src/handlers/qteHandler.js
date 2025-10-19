/**
 * QTE Handler for God of War Discord Bot
 * Processes button interactions for Quick Time Events
 */

const { 
  processQTEInteraction, 
  createQTEResultEmbed, 
  applyQTEResults,
  QTE_RESULTS
} = require('../utils/qteSystem');
const { createButtonRow } = require('../utils/uiElements');
const { updateUser } = require('../utils/dbOperations');

/**
 * Handle QTE button interactions
 * @param {Object} interaction - Discord button interaction
 * @returns {Promise<Object>} Result of handling the interaction
 */
async function handleQTEButton(interaction) {
  try {
    // Process the QTE interaction
    const result = await processQTEInteraction(interaction);
    
    if (!result.success) {
      // If error, reply with error message
      await interaction.reply({
        content: result.error,
        ephemeral: true
      });
      return { success: false, error: result.error };
    }
    
    const { session, completed } = result;
    
    // If QTE is not completed yet (partial progress)
    if (!completed) {
      // For sequence QTEs, update the message to show progress
      if (session.type === 'sequence') {
        await interaction.update({
          content: `Progress: ${session.currentIndex}/${session.sequence.length}`,
          components: interaction.message.components
        });
      } 
      // For mash QTEs, update the message to show mash count
      else if (session.type === 'mash') {
        await interaction.update({
          content: `Mash progress: ${session.mashCount}/${session.mashTarget}`,
          components: interaction.message.components
        });
      } else {
        // For other QTE types, just acknowledge the interaction
        await interaction.deferUpdate();
      }
      
      return { success: true, completed: false };
    }
    
    // QTE is completed, show result
    const resultEmbed = createQTEResultEmbed(session);
    
    // Get user data from database
    const userData = interaction.client.userDataCache.get(interaction.user.id);
    
    if (userData) {
      // Apply QTE results to user data
      const { userData: updatedUserData, results } = applyQTEResults(session, userData);
      
      // Update user data in cache and database
      interaction.client.userDataCache.set(interaction.user.id, updatedUserData);
      await updateUser(interaction.user.id, updatedUserData);
      
      // Add results to embed if applicable
      if (results.message) {
        resultEmbed.addFields({ name: 'Result', value: results.message });
      }
    }
    
    // Create continue button
    const continueButton = createButtonRow([
      {
        customId: 'qte_continue',
        label: 'Continue',
        style: 'PRIMARY'
      }
    ]);
    
    // Update the message with result
    await interaction.update({
      embeds: [resultEmbed],
      components: [continueButton]
    });
    
    return { 
      success: true, 
      completed: true, 
      result: session.result,
      damage: session.damage,
      reward: session.reward
    };
  } catch (error) {
    console.error('Error handling QTE button:', error);
    
    // Try to reply with error if possible
    try {
      await interaction.reply({
        content: 'An error occurred while processing the QTE.',
        ephemeral: true
      });
    } catch (replyError) {
      // If reply fails, try to update instead
      try {
        await interaction.update({
          content: 'An error occurred while processing the QTE.',
          components: []
        });
      } catch (updateError) {
        // Both reply and update failed, nothing more we can do
        console.error('Failed to respond to interaction:', updateError);
      }
    }
    
    return { success: false, error: error.message };
  }
}

/**
 * Handle QTE continue button
 * @param {Object} interaction - Discord button interaction
 * @returns {Promise<Object>} Result of handling the interaction
 */
async function handleQTEContinue(interaction) {
  try {
    // Get user data
    const userData = interaction.client.userDataCache.get(interaction.user.id);
    
    if (!userData) {
      await interaction.reply({
        content: 'User data not found.',
        ephemeral: true
      });
      return { success: false, error: 'User data not found' };
    }
    
    // Check if this was an environmental QTE
    if (userData.qteData && userData.qteData.environmentalQTE) {
      // Add to completed QTEs
      if (!userData.completedQTEs) {
        userData.completedQTEs = [];
      }
      
      // Add this QTE to completed list
      const qteKey = `${userData.qteData.location}_${userData.qteData.qteType}`;
      if (!userData.completedQTEs.includes(qteKey)) {
        userData.completedQTEs.push(qteKey);
      }
      
      // Clear QTE data
      userData.qteData = {};
      
      // Save user data
      await userData.save();
      
      // Continue with story
      const playCommand = require('../commands/play');
      await playCommand.continueStory(interaction);
      return { success: true };
    }
    // Check if user is in combat
    else if (userData.inCombat) {
      // If in combat, return to combat
      const combatHandler = require('./combatHandler');
      await combatHandler.resumeCombat(interaction);
    } else {
      // If not in combat, return to story
      const playCommand = require('../commands/play');
      await playCommand.continueStory(interaction);
    }
    
    return { success: true };
  } catch (error) {
    console.error('Error handling QTE continue:', error);
    
    try {
      await interaction.reply({
        content: 'An error occurred while continuing after the QTE.',
        ephemeral: true
      });
    } catch (replyError) {
      console.error('Failed to respond to interaction:', replyError);
    }
    
    return { success: false, error: error.message };
  }
}

/**
 * Trigger a QTE for a user
 * @param {Object} interaction - Discord interaction
 * @param {String} qteId - QTE identifier
 * @param {Object} options - Additional options
 * @returns {Promise<Object>} Result of triggering the QTE
 */
async function triggerQTE(interaction, qteId, options = {}) {
  try {
    const qteSystem = require('../utils/qteSystem');
    
    // Create QTE session
    const session = qteSystem.createQTESession(interaction.user.id, qteId, options);
    
    // Create QTE message
    const { embed, components } = qteSystem.createQTEMessage(session);
    
    // Send QTE message
    const reply = await interaction.reply({
      embeds: [embed],
      components,
      fetchReply: true
    });
    
    // Store message ID and channel ID in session
    session.messageId = reply.id;
    session.channelId = reply.channel.id;
    
    // Set timeout to check for QTE timeout
    setTimeout(async () => {
      try {
        // Check if QTE has timed out
        if (qteSystem.checkQTETimeout(session.sessionId) && !session.completed) {
          // QTE timed out, update session
          session.completed = true;
          session.result = qteSystem.QTE_RESULTS.TIMEOUT;
          
          // Create timeout result embed
          const timeoutEmbed = qteSystem.createQTEResultEmbed(session);
          
          // Get user data
          const userData = interaction.client.userDataCache.get(interaction.user.id);
          
          if (userData) {
            // Apply timeout results to user data
            const { userData: updatedUserData, results } = applyQTEResults(session, userData);
            
            // Update user data in cache and database
            interaction.client.userDataCache.set(interaction.user.id, updatedUserData);
            await updateUser(interaction.user.id, updatedUserData);
            
            // Add results to embed if applicable
            if (results.message) {
              timeoutEmbed.addFields({ name: 'Result', value: results.message });
            }
          }
          
          // Create continue button
          const continueButton = createButtonRow([
            {
              customId: 'qte_continue',
              label: 'Continue',
              style: 'PRIMARY'
            }
          ]);
          
          // Update the message with timeout result
          const channel = await interaction.client.channels.fetch(session.channelId);
          const message = await channel.messages.fetch(session.messageId);
          
          await message.edit({
            embeds: [timeoutEmbed],
            components: [continueButton]
          });
        }
      } catch (error) {
        console.error('Error handling QTE timeout:', error);
      }
    }, session.timeLimit * 1000);
    
    return { success: true, session };
  } catch (error) {
    console.error('Error triggering QTE:', error);
    
    try {
      await interaction.reply({
        content: 'An error occurred while triggering the QTE.',
        ephemeral: true
      });
    } catch (replyError) {
      console.error('Failed to respond to interaction:', replyError);
    }
    
    return { success: false, error: error.message };
  }
}

module.exports = {
  handleQTEButton,
  handleQTEContinue,
  triggerQTE
};