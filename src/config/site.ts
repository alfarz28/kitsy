/** Site-wide links for the header, footer and docs support card. */
export const SITE_CONFIG = {
  name: 'Kitsy',
  /** owner/name on GitHub, used for the live star count. */
  githubRepo: 'alfarz28/kitsy',
  githubUrl: 'https://github.com/alfarz28/kitsy',
  /** Support / donation page URL (Ko-fi). */
  buyMeACoffeeUrl: 'https://ko-fi.com/alfarz28',
  /**
   * Star count shown when the GitHub API cannot be reached. Leave it null so the button reads
   * "Star" instead of an invented number; only the real count from GitHub is ever displayed.
   */
  fallbackStars: null as number | null,
} as const;
