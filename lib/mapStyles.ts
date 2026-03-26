/**
 * Mapbox style URL for a minimal dark map.
 * Replace with a custom style once you have a Mapbox token.
 *
 * Free options:
 *   - 'mapbox://styles/mapbox/dark-v11'
 *   - 'mapbox://styles/mapbox/navigation-night-v1'
 */
export const MAPBOX_DARK_STYLE = 'mapbox://styles/mapbox/dark-v11'

/**
 * Mapbox public token — set via NEXT_PUBLIC_MAPBOX_TOKEN env var.
 * Without a token, the MapCard shows a placeholder.
 */
export const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? ''
