import chroma from 'chroma-js'

/**
 * Returns true if any color in `palette` is within `threshold` Delta-E
 * units of `filterColor` in CIELAB color space (perceptually uniform).
 *
 * Delta-E < 1:  imperceptible difference
 * Delta-E < 10: noticeable but close
 * Delta-E < 25: same color family (our default)
 */
export function paletteMatchesFilter(
  palette: string[],
  filterColor: string,
  threshold = 28,
): boolean {
  try {
    const target = chroma(filterColor).lab()
    return palette.some((hex) => {
      try {
        const [l1, a1, b1] = target
        const [l2, a2, b2] = chroma(hex).lab()
        const deltaE = Math.sqrt(
          Math.pow(l1 - l2, 2) +
          Math.pow(a1 - a2, 2) +
          Math.pow(b1 - b2, 2),
        )
        return deltaE < threshold
      } catch {
        return false
      }
    })
  } catch {
    return false
  }
}

/**
 * Returns a CSS-ready rgba string from a hex color at the given opacity.
 */
export function hexToRgba(hex: string, alpha: number): string {
  try {
    const [r, g, b] = chroma(hex).rgb()
    return `rgba(${r}, ${g}, ${b}, ${alpha})`
  } catch {
    return `rgba(0,0,0,${alpha})`
  }
}

/**
 * Determines if a hex color is "light" (luminance > 0.45) for contrast decisions.
 */
export function isLight(hex: string): boolean {
  try {
    return chroma(hex).luminance() > 0.45
  } catch {
    return false
  }
}
