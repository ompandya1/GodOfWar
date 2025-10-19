# Content Filtering System Documentation

## Overview

The God of War Bot includes a comprehensive content filtering system that allows users to customize their experience based on their preferences and comfort levels.

## Content Rating Levels

- **Mild**: Suitable for most users. Minimal violence, no gore, mild language, no nudity, no adult themes.
- **Moderate**: Some violence, mild gore, moderate language, no nudity, mild adult themes.
- **Mature**: Full violence, gore, strong language, suggestive content, and adult themes.

## Category Filters

Users can toggle specific content categories:

1. **Violence**: Combat descriptions, injuries, and conflicts
2. **Gore**: Blood, graphic injuries, and visceral descriptions
3. **Language**: Profanity and harsh language
4. **Nudity**: References to nudity or revealing clothing
5. **Adult Themes**: Mature topics and situations

## Implementation

### User Settings

Content preferences are stored in the User model:
- `contentSettings.rating`: Overall content rating (mild, moderate, mature)
- `contentSettings.filters`: Object containing boolean toggles for each category

### Content Filtering Process

1. Content is tagged with metadata indicating its rating and categories
2. When generating content, the system checks user preferences
3. Content is filtered or modified based on user settings
4. Alternative content is provided when necessary

### Age Verification

- Mature content requires age verification
- The `/verify-age` command initiates this process
- Verification status is stored in the user model

## Using the Settings Command

Users can adjust their content preferences with the `/settings` command:

1. Select content rating level
2. Toggle individual content categories
3. Save preferences

## Technical Implementation

### Core Files
- `contentFilter.js`: Contains filtering logic
- `settingsHandler.js`: Processes settings interactions
- `User.js`: Stores user preferences

### Content Adaptation

The system adapts content in several ways:
- **Substitution**: Replacing explicit terms with milder alternatives
- **Omission**: Removing graphic details
- **Alternative Paths**: Providing different story elements based on settings

## Best Practices for Content Creators

1. **Tag All Content**: Properly categorize all content with appropriate ratings
2. **Provide Alternatives**: Create multiple versions of content for different rating levels
3. **Respect User Choices**: Always honor user preferences
4. **Clear Warnings**: When content cannot be modified, provide clear warnings