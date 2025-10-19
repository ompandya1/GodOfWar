/**
 * Content Filter Utility for God of War Discord Bot
 * Handles mature content filtering based on user preferences
 */

// Content rating levels
const CONTENT_RATINGS = {
  EVERYONE: 'everyone',      // No mature content
  TEEN: 'teen',             // Mild violence, mild language
  MATURE: 'mature'          // Full God of War experience with gore, violence, adult themes
};

// Content categories that can be filtered
const CONTENT_CATEGORIES = {
  VIOLENCE: 'violence',
  GORE: 'gore',
  LANGUAGE: 'language',
  NUDITY: 'nudity',
  ADULT_THEMES: 'adult_themes'
};

/**
 * Default content filter settings
 * @type {Object}
 */
const DEFAULT_FILTER_SETTINGS = {
  contentRating: CONTENT_RATINGS.TEEN,
  categories: {
    [CONTENT_CATEGORIES.VIOLENCE]: true,    // Allow violence by default (core gameplay)
    [CONTENT_CATEGORIES.GORE]: false,       // Filter gore by default
    [CONTENT_CATEGORIES.LANGUAGE]: true,    // Allow language by default
    [CONTENT_CATEGORIES.NUDITY]: false,     // Filter nudity by default
    [CONTENT_CATEGORIES.ADULT_THEMES]: false // Filter adult themes by default
  }
};

/**
 * Filter story content based on user's content filter settings
 * @param {String} content - Original story content
 * @param {Object} filterSettings - User's filter settings
 * @returns {String} Filtered content
 */
function filterStoryContent(content, filterSettings = DEFAULT_FILTER_SETTINGS) {
  let filteredContent = content;
  
  // Apply filters based on content rating
  switch (filterSettings.contentRating) {
    case CONTENT_RATINGS.EVERYONE:
      // Replace all mature content with family-friendly alternatives
      filteredContent = applyAllFilters(filteredContent, true);
      break;
      
    case CONTENT_RATINGS.TEEN:
      // Apply filters based on category settings
      if (!filterSettings.categories[CONTENT_CATEGORIES.GORE]) {
        filteredContent = filterGoreContent(filteredContent);
      }
      
      if (!filterSettings.categories[CONTENT_CATEGORIES.NUDITY]) {
        filteredContent = filterNudityContent(filteredContent);
      }
      
      if (!filterSettings.categories[CONTENT_CATEGORIES.ADULT_THEMES]) {
        filteredContent = filterAdultThemes(filteredContent);
      }
      break;
      
    case CONTENT_RATINGS.MATURE:
      // No filtering for mature rating
      break;
  }
  
  return filteredContent;
}

/**
 * Apply all content filters
 * @param {String} content - Original content
 * @param {Boolean} strict - Whether to apply strict filtering
 * @returns {String} Filtered content
 */
function applyAllFilters(content, strict = false) {
  let filteredContent = content;
  
  filteredContent = filterViolenceContent(filteredContent, strict);
  filteredContent = filterGoreContent(filteredContent, strict);
  filteredContent = filterLanguageContent(filteredContent, strict);
  filteredContent = filterNudityContent(filteredContent, strict);
  filteredContent = filterAdultThemes(filteredContent, strict);
  
  return filteredContent;
}

/**
 * Filter violent content
 * @param {String} content - Original content
 * @param {Boolean} strict - Whether to apply strict filtering
 * @returns {String} Filtered content
 */
function filterViolenceContent(content, strict = false) {
  const violentTerms = {
    // Regular violence terms (filtered in strict mode only)
    regular: [
      { term: /\bkill(s|ed|ing)?\b/gi, replacement: 'defeat$1' },
      { term: /\bfight(s|ing)?\b/gi, replacement: 'battle$1' },
      { term: /\battack(s|ed|ing)?\b/gi, replacement: 'strike$1' }
    ],
    // Extreme violence terms (always filtered)
    extreme: [
      { term: /\bslaughter(s|ed|ing)?\b/gi, replacement: 'defeat$1' },
      { term: /\bmassacre(s|d|ing)?\b/gi, replacement: 'overcome$1' },
      { term: /\bmutilate(s|d|ing)?\b/gi, replacement: 'defeat$1' },
      { term: /\btorture(s|d|ing)?\b/gi, replacement: 'challenge$1' }
    ]
  };
  
  let filteredContent = content;
  
  // Always filter extreme violence
  violentTerms.extreme.forEach(({ term, replacement }) => {
    filteredContent = filteredContent.replace(term, replacement);
  });
  
  // Filter regular violence only in strict mode
  if (strict) {
    violentTerms.regular.forEach(({ term, replacement }) => {
      filteredContent = filteredContent.replace(term, replacement);
    });
  }
  
  return filteredContent;
}

/**
 * Filter gore content
 * @param {String} content - Original content
 * @param {Boolean} strict - Whether to apply strict filtering
 * @returns {String} Filtered content
 */
function filterGoreContent(content, strict = false) {
  const goreTerms = [
    { term: /\bblood(y|ied)?\b/gi, replacement: 'injured' },
    { term: /\bgore\b/gi, replacement: 'injury' },
    { term: /\bdismember(s|ed|ing|ment)?\b/gi, replacement: 'defeat$1' },
    { term: /\bdecapitate(s|d|ing|ion)?\b/gi, replacement: 'defeat$1' },
    { term: /\beviscerate(s|d|ing|ion)?\b/gi, replacement: 'defeat$1' },
    { term: /\bimpale(s|d|ing|ment)?\b/gi, replacement: 'strike$1' },
    { term: /\bgut(s|ted|ting)?\b/gi, replacement: 'defeat$1' },
    { term: /\bentails\b/gi, replacement: 'defeats' },
    { term: /\bviscera\b/gi, replacement: 'injury' },
    { term: /\bintestines?\b/gi, replacement: 'injury' },
    { term: /\borgans?\b/gi, replacement: 'injury' }
  ];
  
  let filteredContent = content;
  
  goreTerms.forEach(({ term, replacement }) => {
    filteredContent = filteredContent.replace(term, replacement);
  });
  
  // Filter gore descriptions
  const goreDescriptions = [
    /blood splattered across/gi,
    /blood gushing from/gi,
    /entrails spilled/gi,
    /organs exposed/gi,
    /severed limbs/gi,
    /decapitated head/gi,
    /viscera spilled/gi
  ];
  
  goreDescriptions.forEach(description => {
    filteredContent = filteredContent.replace(description, 'was defeated');
  });
  
  return filteredContent;
}

/**
 * Filter explicit language
 * @param {String} content - Original content
 * @param {Boolean} strict - Whether to apply strict filtering
 * @returns {String} Filtered content
 */
function filterLanguageContent(content, strict = false) {
  const languageTerms = {
    // Mild language (filtered in strict mode only)
    mild: [
      { term: /\bdamn\b/gi, replacement: 'darn' },
      { term: /\bhell\b/gi, replacement: 'heck' },
      { term: /\bcrap\b/gi, replacement: 'crud' }
    ],
    // Strong language (always filtered)
    strong: [
      { term: /\bf[*u]ck(ing|er|ed)?\b/gi, replacement: 'freaking$1' },
      { term: /\bs[*h]it\b/gi, replacement: 'stuff' },
      { term: /\bb[*i]tch\b/gi, replacement: 'jerk' },
      { term: /\bass(hole)?\b/gi, replacement: 'jerk' },
      { term: /\bd[*i]ck\b/gi, replacement: 'jerk' },
      { term: /\bc[*u]nt\b/gi, replacement: 'fool' }
    ]
  };
  
  let filteredContent = content;
  
  // Always filter strong language
  languageTerms.strong.forEach(({ term, replacement }) => {
    filteredContent = filteredContent.replace(term, replacement);
  });
  
  // Filter mild language only in strict mode
  if (strict) {
    languageTerms.mild.forEach(({ term, replacement }) => {
      filteredContent = filteredContent.replace(term, replacement);
    });
  }
  
  return filteredContent;
}

/**
 * Filter nudity content
 * @param {String} content - Original content
 * @param {Boolean} strict - Whether to apply strict filtering
 * @returns {String} Filtered content
 */
function filterNudityContent(content, strict = false) {
  const nudityTerms = [
    { term: /\bnaked\b/gi, replacement: 'unclothed' },
    { term: /\bnudity\b/gi, replacement: 'unclothed figure' },
    { term: /\bbreasts?\b/gi, replacement: 'chest' },
    { term: /\bnipples?\b/gi, replacement: 'chest' },
    { term: /\bgenitals?\b/gi, replacement: 'body' },
    { term: /\bpenis\b/gi, replacement: 'body' },
    { term: /\bvagina\b/gi, replacement: 'body' },
    { term: /\btopless\b/gi, replacement: 'unclothed' }
  ];
  
  let filteredContent = content;
  
  nudityTerms.forEach(({ term, replacement }) => {
    filteredContent = filteredContent.replace(term, replacement);
  });
  
  // Filter nudity descriptions
  const nudityDescriptions = [
    /exposed flesh/gi,
    /revealing clothing/gi,
    /scantily clad/gi,
    /barely dressed/gi
  ];
  
  nudityDescriptions.forEach(description => {
    filteredContent = filteredContent.replace(description, 'dressed');
  });
  
  return filteredContent;
}

/**
 * Filter adult themes
 * @param {String} content - Original content
 * @param {Boolean} strict - Whether to apply strict filtering
 * @returns {String} Filtered content
 */
function filterAdultThemes(content, strict = false) {
  const adultThemeTerms = [
    { term: /\bsex(ual)?\b/gi, replacement: 'intimate' },
    { term: /\bintercourse\b/gi, replacement: 'intimacy' },
    { term: /\bforeplay\b/gi, replacement: 'intimacy' },
    { term: /\borgasm\b/gi, replacement: 'pleasure' },
    { term: /\bprostitute(s|d|ion)?\b/gi, replacement: 'companion$1' },
    { term: /\bwhore(s)?\b/gi, replacement: 'companion$1' },
    { term: /\bconcubine(s)?\b/gi, replacement: 'companion$1' },
    { term: /\bslave(s|ry)?\b/gi, replacement: 'servant$1' },
    { term: /\btorture(s|d)?\b/gi, replacement: 'punish$1' }
  ];
  
  let filteredContent = content;
  
  adultThemeTerms.forEach(({ term, replacement }) => {
    filteredContent = filteredContent.replace(term, replacement);
  });
  
  // Filter adult scene descriptions
  const adultSceneDescriptions = [
    /they made love/gi,
    /sexual encounter/gi,
    /intimate encounter/gi,
    /pleasured himself/gi,
    /pleasured herself/gi
  ];
  
  adultSceneDescriptions.forEach(description => {
    filteredContent = filteredContent.replace(description, 'they spent time together');
  });
  
  return filteredContent;
}

/**
 * Filter media content based on user's content filter settings
 * @param {String} mediaType - Type of media (combat, story, etc.)
 * @param {String} mediaAction - Specific action or scene
 * @param {Object} filterSettings - User's filter settings
 * @returns {Boolean} Whether the media should be shown
 */
function shouldShowMedia(mediaType, mediaAction, filterSettings = DEFAULT_FILTER_SETTINGS) {
  // For Everyone rating, only show non-violent media
  if (filterSettings.contentRating === CONTENT_RATINGS.EVERYONE) {
    const violentMediaTypes = ['combat', 'execution', 'gore', 'blood'];
    if (violentMediaTypes.includes(mediaType)) {
      return false;
    }
    
    const violentActions = ['attack', 'kill', 'blood', 'death', 'fight', 'gore'];
    if (violentActions.some(action => mediaAction.includes(action))) {
      return false;
    }
  }
  
  // For Teen rating, check category settings
  if (filterSettings.contentRating === CONTENT_RATINGS.TEEN) {
    // Check gore content
    if (!filterSettings.categories[CONTENT_CATEGORIES.GORE]) {
      const goreActions = ['gore', 'blood', 'dismember', 'decapitate', 'eviscerate'];
      if (goreActions.some(action => mediaAction.includes(action))) {
        return false;
      }
    }
    
    // Check nudity content
    if (!filterSettings.categories[CONTENT_CATEGORIES.NUDITY]) {
      const nudityActions = ['nude', 'naked', 'sex', 'topless'];
      if (nudityActions.some(action => mediaAction.includes(action))) {
        return false;
      }
    }
    
    // Check adult themes
    if (!filterSettings.categories[CONTENT_CATEGORIES.ADULT_THEMES]) {
      const adultThemeActions = ['sex', 'intimate', 'bedroom', 'romance'];
      if (adultThemeActions.some(action => mediaAction.includes(action))) {
        return false;
      }
    }
  }
  
  // For Mature rating, show all content
  return true;
}

/**
 * Get alternative media URL for filtered content
 * @param {String} mediaType - Type of media
 * @param {String} mediaAction - Specific action or scene
 * @returns {String} URL to alternative media
 */
function getAlternativeMedia(mediaType, mediaAction) {
  // Default alternative media URLs
  const alternativeMedia = {
    combat: 'https://i.imgur.com/filtered_combat.png',
    story: 'https://i.imgur.com/filtered_story.png',
    boss: 'https://i.imgur.com/filtered_boss.png',
    item: 'https://i.imgur.com/filtered_item.png'
  };
  
  return alternativeMedia[mediaType] || 'https://i.imgur.com/filtered.png';
}

module.exports = {
  CONTENT_RATINGS,
  CONTENT_CATEGORIES,
  DEFAULT_FILTER_SETTINGS,
  filterStoryContent,
  shouldShowMedia,
  getAlternativeMedia
};