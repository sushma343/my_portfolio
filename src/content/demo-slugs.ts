/** Project slugs that have a live link or an interactive demo on their page. */
export const DEMO_SLUGS = [
  "mamamate-pregnancy-companion",
  "nepali-sentiment-analysis",
  "movie-recommendation-system",
  "asl-hand-detection-classification",
  "library-management-system",
  "weather-data-analysis",
] as const;

export function hasDemo(slug: string): boolean {
  return (DEMO_SLUGS as readonly string[]).includes(slug);
}
