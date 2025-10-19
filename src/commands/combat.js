const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const User = require('../models/User');
const enemies = require('../data/enemies');
const bosses = require('../data/enemies').bosses;
const items = require('../data/items');
const mediaContent = require('../utils/mediaContent');
const { QTE_SEQUENCES } = require('../utils/qteSystem');
const { triggerQTE } = require('../handlers/qteHandler');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('combat')
        .setDescription('Engage in combat with enemies or bosses')
        .addStringOption(option =>
            option.setName('action')
                .setDescription('Choose your combat action')
                .setRequired(true)
                .addChoices(
                    { name: 'Light Attack', value: 'light' },
                    { name: 'Heavy Attack', value: 'heavy' },
                    { name: 'Magic', value: 'magic' },
                    { name: 'Dodge', value: 'dodge' },
                    { name: 'Block', value: 'block' },
                    { name: 'Flee', value: 'flee' }
                ))
        .addStringOption(option =>
            option.setName('magic')
                .setDescription('Select a magic ability to use (only for magic action)')
                .addChoices(
                    { name: 'Poseidon\'s Rage', value: 'poseidons_rage' },
                    { name: 'Medusa\'s Gaze', value: 'medusas_gaze' },
                    { name: 'Zeus\'s Fury', value: 'zeus_fury' },
                    { name: 'Army of Hades', value: 'army_of_hades' }
                )),
  
  async execute(interaction) {
        try {
            // Get user data
            const userData = await User.findOne({ userId: interaction.user.id });
            if (!userData) {
                return interaction.reply({ content: 'You need to start your journey first! Use `/start` command.', ephemeral: true });
            }

            // Check if user is in combat
            if (!userData.inCombat) {
                return interaction.reply({ content: 'You are not in combat! Use `/play` to continue your adventure and encounter enemies.', ephemeral: true });
            }

            const action = interaction.options.getString('action');
            const magicType = interaction.options.getString('magic');
            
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
                return interaction.reply({ content: 'Error: Enemy not found. Combat has been reset.', ephemeral: true });
            }

            // Process combat action
            const result = processCombatAction(userData, enemy, action, magicType);

            // Update user data
            userData.health = result.playerHealth;
            userData.currentEnemy.health = result.enemyHealth;

            // Check if combat is over
            if (result.enemyHealth <= 0) {
                // Check if this is a boss that needs a QTE finisher
                if (userData.currentEnemy.isBoss && enemy.id) {
                    // Map boss IDs to QTE sequences
                    const bossQTEMap = {
                        'hydra': 'HYDRA_DECAPITATE',
                        'minotaur': 'MINOTAUR_FINISHER',
                        'medusa': 'MEDUSA_DECAPITATE',
                        'cyclops': 'CYCLOPS_EYE_GOUGE'
                    };
                    
                    // If we have a QTE for this boss, trigger it
                    const qteId = bossQTEMap[enemy.id];
                    if (qteId && QTE_SEQUENCES[qteId]) {
                        // Store enemy data for after QTE completion
                        userData.qteData = {
                            enemyId: enemy.id,
                            experience: enemy.experience,
                            redOrbs: enemy.redOrbs,
                            isBoss: true
                        };
                        
                        // Save user data with QTE pending
                        await userData.save();
                        
                        // Trigger the QTE
                        return await triggerQTE(interaction, qteId);
                    }
                }
                
                // Regular victory (no QTE)
                userData.inCombat = false;
                userData.experience += enemy.experience;
                userData.redOrbs += enemy.redOrbs;
                
                // Check for level up
                const leveledUp = checkLevelUp(userData);
                
                // Save user data
                await userData.save();

                // Create victory embed
                const victoryEmbed = new EmbedBuilder()
                    .setTitle(`Victory against ${enemy.name}!`)
                    .setDescription(result.description)
                    .setColor('#00FF00')
                    .addFields(
                        { name: 'Experience Gained', value: `${enemy.experience}`, inline: true },
                        { name: 'Red Orbs Gained', value: `${enemy.redOrbs}`, inline: true }
                    )
                    .setImage(mediaContent.getCombatMedia('victory'));

                if (leveledUp) {
                    victoryEmbed.addFields({ name: 'Level Up!', value: `You are now level ${userData.level}!`, inline: false });
                }

                // If it was a boss, check for rewards
                if (userData.currentEnemy.isBoss) {
                    const boss = bosses.find(b => b.id === userData.currentEnemy.id);
                    if (boss && boss.reward && boss.reward.items) {
                        for (const itemId of boss.reward.items) {
                            const item = items.find(i => i.itemId === itemId);
                            if (item) {
                                // Add item to inventory if not already owned
                                if (!userData.inventory.some(i => i.itemId === itemId)) {
                                    userData.inventory.push({ itemId, quantity: 1 });
                                    
                                    // If it's a weapon or magic, add it to the appropriate collection
                                    if (item.type === 'weapon') {
                                        userData.weapons.push({
                                            name: item.name,
                                            level: 1,
                                            damage: item.stats.damage,
                                            unlocked: true
                                        });
                                    } else if (item.type === 'magic') {
                                        userData.magic.push({
                                            name: item.name,
                                            level: 1,
                                            damage: item.stats.damage,
                                            unlocked: true
                                        });
                                    }
                                    
                                    await userData.save();
                                    victoryEmbed.addFields({ name: 'Item Acquired!', value: `You obtained: ${item.name}`, inline: false });
                                }
                            }
                        }
                    }
                }

                return interaction.reply({ embeds: [victoryEmbed] });
            } else if (result.playerHealth <= 0) {
                // Player defeated
                userData.inCombat = false;
                userData.health = Math.max(userData.maxHealth / 2, 1); // Restore half health on defeat
                userData.redOrbs = Math.floor(userData.redOrbs * 0.9); // Lose 10% of red orbs
                
                await userData.save();

                const defeatEmbed = new EmbedBuilder()
                    .setTitle('Defeat!')
                    .setDescription(`${enemy.name} has defeated you! You have been returned to safety but lost some Red Orbs.`)
                    .setColor('#FF0000')
                    .addFields(
                        { name: 'Red Orbs Lost', value: `${Math.floor(userData.redOrbs * 0.1)}`, inline: true },
                        { name: 'Current Health', value: `${userData.health}/${userData.maxHealth}`, inline: true }
                    )
                    .setImage(mediaContent.getCombatMedia('defeat'));

                return interaction.reply({ embeds: [defeatEmbed] });
            } else {
                // Combat continues
                await userData.save();

                const combatEmbed = new EmbedBuilder()
                    .setTitle(`Combat with ${enemy.name}`)
                    .setDescription(result.description)
                    .setColor('#FFA500')
                    .addFields(
                        { name: 'Your Health', value: `${result.playerHealth}/${userData.maxHealth}`, inline: true },
                        { name: `${enemy.name}'s Health`, value: `${result.enemyHealth}/${enemy.health}`, inline: true }
                    )
                    .setImage(mediaContent.getCombatMedia(action, magicType));

                // Create action buttons
                const actionRow = new ActionRowBuilder()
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

                return interaction.reply({ embeds: [combatEmbed], components: [actionRow] });
            }
        } catch (error) {
            console.error('Error in combat command:', error);
            return interaction.reply({ content: 'An error occurred during combat.', ephemeral: true });
        }
    }
};

// Helper functions
function processCombatAction(userData, enemy, action, magicType) {
    let playerDamage = 0;
    let enemyDamage = 0;
    let description = '';
    let dodgeSuccess = false;
    let blockSuccess = false;
    
    // Get player's weapon damage
    const equippedWeapon = userData.weapons[0]; // Assuming first weapon is equipped
    const baseDamage = equippedWeapon ? equippedWeapon.damage : 10; // Default damage if no weapon
    
    // Process player action
    switch (action) {
        case 'light':
            playerDamage = calculateDamage(baseDamage * 1.0, userData.level, enemy.defense);
            description = `You perform a quick light attack with your ${equippedWeapon ? equippedWeapon.name : 'weapon'}, dealing ${playerDamage} damage to ${enemy.name}!`;
            break;
            
        case 'heavy':
            // Heavy attacks deal more damage but have a chance to miss
            if (Math.random() > 0.2) { // 80% hit chance
                playerDamage = calculateDamage(baseDamage * 1.5, userData.level, enemy.defense);
                description = `You execute a powerful heavy attack with your ${equippedWeapon ? equippedWeapon.name : 'weapon'}, dealing ${playerDamage} damage to ${enemy.name}!`;
            } else {
                description = `Your heavy attack misses ${enemy.name}!`;
            }
            break;
            
        case 'magic':
            // Check if player has the selected magic
            const magicAbility = userData.magic.find(m => m.name.toLowerCase().replace(/[^a-z]/g, '') === magicType.replace(/_/g, ''));
            if (!magicType || !magicAbility) {
                description = `You don't have that magic ability! The ${enemy.name} takes advantage of your hesitation.`;
            } else {
                playerDamage = calculateDamage(magicAbility.damage * 2.0, userData.level, enemy.defense);
                description = `You unleash ${magicAbility.name}, dealing ${playerDamage} damage to ${enemy.name}!`;
                
                // Special effects based on magic type
                if (magicType === 'medusas_gaze' && Math.random() < 0.3) {
                    // 30% chance to petrify enemy, reducing their damage
                    enemyDamage *= 0.5;
                    description += ` ${enemy.name} is partially petrified, reducing their attack power!`;
                } else if (magicType === 'poseidons_rage') {
                    // Poseidon's Rage hits all enemies (though we only have one in this implementation)
                    description += ` The power of the sea electrifies your enemy!`;
                } else if (magicType === 'zeus_fury') {
                    // Zeus's Fury has a chance to stun
                    if (Math.random() < 0.4) {
                        enemyDamage = 0;
                        description += ` ${enemy.name} is stunned by lightning and cannot attack!`;
                    }
                } else if (magicType === 'army_of_hades') {
                    // Army of Hades deals extra damage to underworld enemies
                    if (enemy.locations && enemy.locations.includes('underworld')) {
                        playerDamage *= 1.5;
                        description += ` The souls are especially effective against this underworld creature!`;
                    }
                }
            }
            break;
            
        case 'dodge':
            // Dodge has a chance to avoid all damage
            dodgeSuccess = Math.random() < 0.7; // 70% dodge success rate
            if (dodgeSuccess) {
                description = `You skillfully dodge ${enemy.name}'s attack!`;
            } else {
                description = `You attempt to dodge but ${enemy.name} anticipates your movement!`;
            }
            break;
            
        case 'block':
            // Block reduces incoming damage
            blockSuccess = true;
            description = `You raise your guard against ${enemy.name}'s attack, reducing the damage!`;
            break;
            
        case 'flee':
            // Attempt to flee from combat
            if (Math.random() < 0.5) { // 50% chance to flee
                userData.inCombat = false;
                return {
                    playerHealth: userData.health,
                    enemyHealth: enemy.health,
                    description: `You successfully flee from ${enemy.name}!`
                };
            } else {
                description = `You attempt to flee but ${enemy.name} blocks your escape!`;
            }
            break;
    }
    
    // Process enemy attack if not stunned or player didn't flee
    if (action !== 'flee' || description.includes('blocks your escape')) {
        // Select a random enemy attack
        let enemyAttack;
        if (enemy.attacks) {
            enemyAttack = enemy.attacks[Math.floor(Math.random() * enemy.attacks.length)];
        } else if (enemy.phases) {
            // For bosses with phases, select based on health percentage
            const healthPercentage = enemy.health > 0 ? (userData.currentEnemy.health / enemy.health) : 0;
            let phaseIndex = 0;
            
            if (healthPercentage < 0.3) {
                phaseIndex = enemy.phases.length - 1; // Last phase
            } else if (healthPercentage < 0.6) {
                phaseIndex = Math.min(1, enemy.phases.length - 1); // Second phase or last if only two
            }
            
            const phase = enemy.phases[phaseIndex];
            enemyAttack = phase.attacks[Math.floor(Math.random() * phase.attacks.length)];
        } else {
            enemyAttack = { name: 'Attack', damage: enemy.damage, description: 'Attacks Kratos' };
        }
        
        // Calculate enemy damage
        if (!dodgeSuccess) {
            enemyDamage = calculateDamage(enemyAttack.damage, 1, userData.level);
            
            // Reduce damage if blocking
            if (blockSuccess) {
                enemyDamage = Math.floor(enemyDamage * 0.5);
            }
            
            description += `\n\n${enemy.name} uses ${enemyAttack.name}, dealing ${enemyDamage} damage to you!`;
        } else {
            description += `\n\nYou successfully avoid ${enemy.name}'s ${enemyAttack.name}!`;
        }
    }
    
    // Update health values
    const newEnemyHealth = Math.max(0, userData.currentEnemy.health - playerDamage);
    const newPlayerHealth = Math.max(0, userData.health - enemyDamage);
    
    return {
        playerHealth: newPlayerHealth,
        enemyHealth: newEnemyHealth,
        description: description
    };
}

function calculateDamage(baseDamage, attackerLevel, defenderDefense) {
    // Simple damage formula that takes into account level and defense
    const levelFactor = 1 + (attackerLevel * 0.1);
    const defenseFactor = 100 / (100 + defenderDefense);
    const damage = Math.floor(baseDamage * levelFactor * defenseFactor);
    return Math.max(1, damage); // Minimum damage is 1
}

function checkLevelUp(userData) {
    // Experience required for next level = current level * 100
    const requiredExp = userData.level * 100;
    
    if (userData.experience >= requiredExp) {
        userData.level += 1;
        userData.experience -= requiredExp;
        userData.maxHealth += 10;
        userData.health = userData.maxHealth; // Restore health on level up
        return true;
    }
    
    return false;
};