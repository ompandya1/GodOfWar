const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const User = require('../models/User');
const Chapter = require('../models/Chapter');
const randomEncounters = require('../utils/randomEncounters');
const mediaContent = require('../utils/mediaContent');
const puzzleMechanics = require('../utils/puzzleMechanics');
const { filterStoryContent, shouldShowMedia, getAlternativeMedia, DEFAULT_FILTER_SETTINGS } = require('../utils/contentFilter');
const { triggerQTE } = require('../handlers/qteHandler');
const { QTE_SEQUENCES } = require('../utils/qteSystem');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('Continue your God of War adventure'),
  
  async execute(interaction) {
    await interaction.deferReply();
    
    // Check if user exists
    const user = await User.findOne({ userId: interaction.user.id });
    
    if (!user) {
      return interaction.editReply('You have not started your journey yet. Use `/start` to begin.');
    }
    
    // Check age verification for adult content
    if (!user.ageVerified) {
      return interaction.editReply({
        content: 'You must verify your age before continuing as this game contains adult content. Use `/verify-age` to proceed.',
        ephemeral: true
      });
    }
    
    // Get current chapter
    const chapter = await Chapter.findOne({ chapterId: user.currentChapter });
    
    if (!chapter) {
      return interaction.editReply('Error: Chapter not found. Please contact an administrator.');
    }
    
    // Find the user's current location in the chapter
    const locationIndex = chapter.locations.findIndex(loc => loc.name === user.currentLocation);
    const currentLocation = chapter.locations[locationIndex];
    
    if (!currentLocation) {
      return interaction.editReply('Error: Location not found. Please contact an administrator.');
    }
    
    // Check if there are story events for this location
    const storyEvent = chapter.storyEvents.find(event => 
      event.eventId === `${chapter.chapterId}-${locationIndex}`);
    
    // Ensure user has content filter settings
    if (!user.contentFilter) {
      user.contentFilter = DEFAULT_FILTER_SETTINGS;
      await user.save();
    }
    
    if (storyEvent) {
      // Create embed for story event
      // Filter story content based on user's content filter settings
      const filteredDescription = filterStoryContent(storyEvent.description, user.contentFilter);
      
      // Get appropriate media based on content filter settings
      let mediaUrl = storyEvent.imageUrl;
      if (!shouldShowMedia('story', storyEvent.eventId, user.contentFilter)) {
        mediaUrl = getAlternativeMedia('story', storyEvent.eventId);
      } else {
        mediaUrl = mediaContent.getStoryMedia(storyEvent.eventId) || storyEvent.imageUrl || 'https://i.imgur.com/XHn8CXQ.png';
      }
      
      const storyEmbed = new EmbedBuilder()
        .setTitle(storyEvent.title)
        .setDescription(filteredDescription)
        .setColor('#FF0000')
        .setImage(mediaUrl);
      
      // Create buttons for choices if available
      if (storyEvent.choices && storyEvent.choices.length > 0) {
        const row = new ActionRowBuilder();
        
        storyEvent.choices.forEach(choice => {
          row.addComponents(
            new ButtonBuilder()
              .setCustomId(`choice_${choice.choiceId}`)
              .setLabel(choice.text)
              .setStyle(ButtonStyle.Primary)
          );
        });
        
        return interaction.editReply({
          embeds: [storyEmbed],
          components: [row]
        });
      }
      
      return interaction.editReply({
        embeds: [storyEmbed]
      });
    }
    
    // Check for environmental QTEs in this location
    const environmentalQTELocations = {
      'Cliffs of Madness': 'FALLING_PILLAR',
      'Temple of Pandora': 'HEAVY_DOOR',
      'Architect\'s Tomb': 'FALLING_PILLAR',
      'Desert Entrance': 'HEAVY_DOOR'
    };
    
    // Check if this location has an environmental QTE and if the user hasn't completed it yet
    if (environmentalQTELocations[currentLocation.name] && 
        !user.completedQTEs?.includes(`${currentLocation.name}_${environmentalQTELocations[currentLocation.name]}`)) {
      
      // Store location data for after QTE completion
      user.qteData = {
        location: currentLocation.name,
        qteType: environmentalQTELocations[currentLocation.name],
        environmentalQTE: true
      };
      
      // Save user data
      await user.save();
      
      // Trigger the environmental QTE
      return await triggerQTE(interaction, environmentalQTELocations[currentLocation.name]);
    }
    
    // Check for puzzles in this location
    // Locations that should have puzzles (based on GoW 1)
    const puzzleLocations = [
      'Puzzle Chamber', 'The Rings of Pandora', 'Architect\'s Tomb', 
      'Temple Courtyard', 'Cliffs of Madness', 'Desert Entrance'
    ];
    
    if (puzzleLocations.includes(currentLocation.name) && !user.currentPuzzle) {
      // Generate a new puzzle for this location
      const puzzle = puzzleMechanics.generatePuzzle(chapter.chapterId, currentLocation.name);
      
      // Store puzzle in user data
      user.currentPuzzle = puzzle;
      await user.save();
      
      // Create puzzle embed
      const puzzleEmbed = new EmbedBuilder()
        .setTitle(`Puzzle: ${currentLocation.name}`)
        .setDescription(`${puzzle.description}`)
        .setColor('#8A2BE2') // Purple for puzzles
        .setImage(currentLocation.imageUrl || 'https://i.imgur.com/puzzle.png')
        .addFields(
          { name: 'Type', value: puzzle.type.replace('_', ' ').toUpperCase(), inline: true },
          { name: 'Attempts Left', value: `${puzzle.attemptsLeft}`, inline: true },
          { name: 'Time Limit', value: `${Math.floor(puzzle.timeLimit / 1000)} seconds`, inline: true }
        );
      
      // Create puzzle interaction buttons based on puzzle type
      const puzzleRows = createPuzzleButtons(puzzle);
      
      return interaction.editReply({
        embeds: [puzzleEmbed],
        components: puzzleRows
      });
    } else if (user.currentPuzzle && !user.currentPuzzle.solved) {
      // User has an active puzzle
      const puzzle = user.currentPuzzle;
      
      // Create puzzle embed
      const puzzleEmbed = new EmbedBuilder()
        .setTitle(`Puzzle: ${currentLocation.name}`)
        .setDescription(`${puzzle.description}`)
        .setColor('#8A2BE2') // Purple for puzzles
        .setImage(currentLocation.imageUrl || 'https://i.imgur.com/puzzle.png')
        .addFields(
          { name: 'Type', value: puzzle.type.replace('_', ' ').toUpperCase(), inline: true },
          { name: 'Attempts Left', value: `${puzzle.attemptsLeft}`, inline: true },
          { name: 'Time Limit', value: `${Math.floor((puzzle.timeLimit - (Date.now() - puzzle.startTime)) / 1000)} seconds`, inline: true }
        );
      
      // Create puzzle interaction buttons based on puzzle type
      const puzzleRows = createPuzzleButtons(puzzle);
      
      return interaction.editReply({
        embeds: [puzzleEmbed],
        components: puzzleRows
      });
    }
    
    // Check if there are enemies in this location
    if (currentLocation.enemies && currentLocation.enemies.length > 0) {
      // Create embed for combat
      const combatEmbed = new EmbedBuilder()
        .setTitle(`Combat: ${currentLocation.name}`)
        .setDescription(`You encounter enemies in ${currentLocation.name}. Prepare for battle!`)
        .setColor('#FF0000')
        .setImage(currentLocation.imageUrl || 'https://i.imgur.com/XHn8CXQ.png')
        .addFields(
          { name: 'Enemies', value: currentLocation.enemies.join(', '), inline: false },
          { name: 'Your Health', value: `${user.health}/${user.maxHealth}`, inline: true },
          { name: 'Your Weapon', value: user.weapons[0].name, inline: true }
        );
      
      const row = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId('combat_attack')
            .setLabel('Attack')
            .setStyle(ButtonStyle.Danger),
          new ButtonBuilder()
            .setCustomId('combat_magic')
            .setLabel('Use Magic')
            .setStyle(ButtonStyle.Primary),
          new ButtonBuilder()
            .setCustomId('combat_flee')
            .setLabel('Flee')
            .setStyle(ButtonStyle.Secondary)
        );
      
      return interaction.editReply({
        embeds: [combatEmbed],
        components: [row]
      });
    }
    
    // Check for random encounters
    const randomEncounter = randomEncounters.generateRandomEncounter(
      user, 
      currentLocation, 
      chapter.chapterId
    );
    
    if (randomEncounter) {
      // Update user with encounter information
      user.inCombat = true;
      user.currentEnemy = {
        id: randomEncounter.enemy.id,
        health: randomEncounter.enemy.health,
        isBoss: false
      };
      user.lastEncounterTimestamp = randomEncounter.timestamp;
      await user.save();
      
      // Create embed for random encounter
      const encounterEmbed = new EmbedBuilder()
        .setTitle(`Ambush: ${randomEncounter.enemy.name}`)
        .setDescription(randomEncounter.context)
        .setColor('#FF0000')
        .setImage(randomEncounter.enemy.imageUrl || 'https://i.imgur.com/enemy.png')
        .addFields(
          { name: 'Enemy Health', value: `${randomEncounter.enemy.health}`, inline: true },
          { name: 'Your Health', value: `${user.health}/${user.maxHealth}`, inline: true },
          { name: 'Danger Level', value: `${randomEncounter.enemy.level}/10`, inline: true }
        );
      
      const combatRow = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId('combat_light')
            .setLabel('Light Attack')
            .setStyle(ButtonStyle.Primary),
          new ButtonBuilder()
            .setCustomId('combat_heavy')
            .setLabel('Heavy Attack')
            .setStyle(ButtonStyle.Danger),
          new ButtonBuilder()
            .setCustomId('combat_magic')
            .setLabel('Magic')
            .setStyle(ButtonStyle.Success),
          new ButtonBuilder()
            .setCustomId('combat_dodge')
            .setLabel('Dodge')
            .setStyle(ButtonStyle.Secondary),
          new ButtonBuilder()
            .setCustomId('combat_flee')
            .setLabel('Flee')
            .setStyle(ButtonStyle.Secondary)
        );
      
      return interaction.editReply({
        embeds: [encounterEmbed],
        components: [combatRow]
      });
    }
    
    // If no special events or encounters, just show location description
    const locationEmbed = new EmbedBuilder()
      .setTitle(currentLocation.name)
      .setDescription(currentLocation.description)
      .setColor('#FF0000')
      .setImage(mediaContent.getStoryMedia(currentLocation.name) || currentLocation.imageUrl || 'https://i.imgur.com/XHn8CXQ.png');
    
    if (currentLocation.items && currentLocation.items.length > 0) {
      locationEmbed.addFields(
        { name: 'Items Found', value: currentLocation.items.join(', '), inline: false }
      );
    }
    
    // Create navigation buttons
    const row = new ActionRowBuilder();
    
    // Add navigation options based on available locations
    if (locationIndex > 0) {
      row.addComponents(
        new ButtonBuilder()
          .setCustomId(`nav_prev`)
          .setLabel('Previous Area')
          .setStyle(ButtonStyle.Secondary)
      );
    }
    
    if (locationIndex < chapter.locations.length - 1) {
      row.addComponents(
        new ButtonBuilder()
          .setCustomId(`nav_next`)
          .setLabel('Next Area')
          .setStyle(ButtonStyle.Primary)
      );
    }
    
    return interaction.editReply({
      embeds: [locationEmbed],
      components: row.components.length > 0 ? [row] : []
    });
  },
};

/**
 * Creates puzzle interaction buttons based on puzzle type
 * @param {Object} puzzle - The puzzle object
 * @returns {Array} Array of ActionRowBuilder objects with buttons
 */
function createPuzzleButtons(puzzle) {
  const rows = [];
  
  switch (puzzle.type) {
    case puzzleMechanics.puzzleTypes.LEVER:
      // Create lever buttons (typically 3-5 levers)
      const leverRow = new ActionRowBuilder();
      for (let i = 0; i < puzzle.solution.length; i++) {
        leverRow.addComponents(
          new ButtonBuilder()
            .setCustomId(`puzzle_lever_${i}`)
            .setLabel(`Lever ${i + 1}`)
            .setStyle(puzzle.currentState[i] > 0 ? ButtonStyle.Success : ButtonStyle.Secondary)
        );
      }
      rows.push(leverRow);
      
      // Add action buttons
      const leverActionRow = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId('puzzle_reset')
            .setLabel('Reset Levers')
            .setStyle(ButtonStyle.Danger),
          new ButtonBuilder()
            .setCustomId('puzzle_hint')
            .setLabel('Hint')
            .setStyle(ButtonStyle.Primary)
        );
      rows.push(leverActionRow);
      break;
      
    case puzzleMechanics.puzzleTypes.ROTATING_PILLAR:
      // Create pillar rotation buttons
      const pillarRow1 = new ActionRowBuilder();
      const pillarRow2 = new ActionRowBuilder();
      
      // Split pillars across two rows if there are many
      for (let i = 0; i < puzzle.solution.length; i++) {
        const button = new ButtonBuilder()
          .setCustomId(`puzzle_pillar_${i}`)
          .setLabel(`Pillar ${i + 1}: Position ${puzzle.currentState[i] + 1}`)
          .setStyle(ButtonStyle.Secondary);
          
        if (i < 3) {
          pillarRow1.addComponents(button);
        } else {
          pillarRow2.addComponents(button);
        }
      }
      
      rows.push(pillarRow1);
      if (pillarRow2.components.length > 0) {
        rows.push(pillarRow2);
      }
      
      // Add hint button
      const pillarActionRow = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId('puzzle_hint')
            .setLabel('Hint')
            .setStyle(ButtonStyle.Primary)
        );
      rows.push(pillarActionRow);
      break;
      
    case puzzleMechanics.puzzleTypes.PRESSURE_PLATE:
      // Create pressure plate buttons
      const plateRow = new ActionRowBuilder();
      for (let i = 1; i <= puzzle.solution.length; i++) {
        plateRow.addComponents(
          new ButtonBuilder()
            .setCustomId(`puzzle_plate_${i}`)
            .setLabel(`Plate ${i}`)
            .setStyle(puzzle.currentState.includes(i) ? ButtonStyle.Success : 
                     puzzle.traps.includes(i) ? ButtonStyle.Danger : ButtonStyle.Secondary)
        );
      }
      rows.push(plateRow);
      
      // Add reset button
      const plateActionRow = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId('puzzle_reset')
            .setLabel('Reset Plates')
            .setStyle(ButtonStyle.Danger)
        );
      rows.push(plateActionRow);
      break;
      
    case puzzleMechanics.puzzleTypes.BLOCK_PUSHING:
      // Create block movement buttons
      for (let i = 0; i < puzzle.blockCount; i++) {
        const blockRow = new ActionRowBuilder();
        blockRow.addComponents(
          new ButtonBuilder()
            .setCustomId(`puzzle_block_${i}_up`)
            .setLabel('↑')
            .setStyle(ButtonStyle.Secondary),
          new ButtonBuilder()
            .setCustomId(`puzzle_block_${i}_left`)
            .setLabel('←')
            .setStyle(ButtonStyle.Secondary),
          new ButtonBuilder()
            .setCustomId(`puzzle_block_${i}_right`)
            .setLabel('→')
            .setStyle(ButtonStyle.Secondary),
          new ButtonBuilder()
            .setCustomId(`puzzle_block_${i}_down`)
            .setLabel('↓')
            .setStyle(ButtonStyle.Secondary)
        );
        rows.push(blockRow);
      }
      break;
      
    case puzzleMechanics.puzzleTypes.STATUE_ALIGNMENT:
      // Create statue rotation buttons
      const statueRow = new ActionRowBuilder();
      for (let i = 0; i < puzzle.statueCount; i++) {
        statueRow.addComponents(
          new ButtonBuilder()
            .setCustomId(`puzzle_statue_${i}`)
            .setLabel(`Rotate Statue ${i + 1}`)
            .setStyle(ButtonStyle.Secondary)
        );
      }
      rows.push(statueRow);
      
      // Add direction indicator
      const directionRow = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId('puzzle_direction')
            .setLabel('Current Directions')
            .setStyle(ButtonStyle.Primary)
            .setDisabled(true)
        );
      rows.push(directionRow);
      break;
      
    case puzzleMechanics.puzzleTypes.TIMED_CHALLENGE:
      // Create timed switch buttons
      const switchRow1 = new ActionRowBuilder();
      const switchRow2 = new ActionRowBuilder();
      
      for (let i = 0; i < puzzle.switchCount; i++) {
        const button = new ButtonBuilder()
          .setCustomId(`puzzle_switch_${i}`)
          .setLabel(`Switch ${i + 1}`)
          .setStyle(puzzle.currentState[i] ? ButtonStyle.Success : ButtonStyle.Danger);
          
        if (i < 3) {
          switchRow1.addComponents(button);
        } else {
          switchRow2.addComponents(button);
        }
      }
      
      rows.push(switchRow1);
      if (switchRow2.components.length > 0) {
        rows.push(switchRow2);
      }
      break;
      
    case puzzleMechanics.puzzleTypes.MIRROR_REFLECTION:
      // Create mirror rotation buttons
      for (let i = 0; i < puzzle.mirrorCount; i++) {
        const mirrorRow = new ActionRowBuilder();
        mirrorRow.addComponents(
          new ButtonBuilder()
            .setCustomId(`puzzle_mirror_${i}_left`)
            .setLabel('↺')
            .setStyle(ButtonStyle.Secondary),
          new ButtonBuilder()
            .setCustomId(`puzzle_mirror_${i}_info`)
            .setLabel(`Mirror ${i + 1}: ${getDirectionName(puzzle.currentState[i])}`)
            .setStyle(ButtonStyle.Primary)
            .setDisabled(true),
          new ButtonBuilder()
            .setCustomId(`puzzle_mirror_${i}_right`)
            .setLabel('↻')
            .setStyle(ButtonStyle.Secondary)
        );
        rows.push(mirrorRow);
      }
      break;
      
    case puzzleMechanics.puzzleTypes.SEQUENCE_ACTIVATION:
      // Create sequence buttons
      const seqRow1 = new ActionRowBuilder();
      const seqRow2 = new ActionRowBuilder();
      
      for (let i = 1; i <= 8; i++) {
        const button = new ButtonBuilder()
          .setCustomId(`puzzle_seq_${i}`)
          .setLabel(`Symbol ${i}`)
          .setStyle(ButtonStyle.Secondary);
          
        if (i <= 4) {
          seqRow1.addComponents(button);
        } else {
          seqRow2.addComponents(button);
        }
      }
      
      rows.push(seqRow1);
      rows.push(seqRow2);
      
      // Add reset button
      const seqActionRow = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId('puzzle_reset')
            .setLabel('Reset Sequence')
            .setStyle(ButtonStyle.Danger),
          new ButtonBuilder()
            .setCustomId('puzzle_hint')
            .setLabel('Show Sequence')
            .setStyle(ButtonStyle.Primary)
        );
      rows.push(seqActionRow);
      break;
      
    default:
      // Generic puzzle buttons
      const genericRow = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId('puzzle_interact')
            .setLabel('Interact with Puzzle')
            .setStyle(ButtonStyle.Primary),
          new ButtonBuilder()
            .setCustomId('puzzle_hint')
            .setLabel('Hint')
            .setStyle(ButtonStyle.Secondary)
        );
      rows.push(genericRow);
  }
  
  return rows;
}

/**
 * Gets direction name based on direction index
 * @param {Number} directionIndex - Direction index (0-7)
 * @returns {String} Direction name
 */
function getDirectionName(directionIndex) {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return directions[directionIndex % 8];
}