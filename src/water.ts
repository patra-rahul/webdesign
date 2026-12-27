// Superimpose long swells and short wavelets travelling in different directions.
// Each diagonal of the grid shares one sample, so trigonometry stays out of
// the per-pixel loop. Wavelengths and positions are in CSS pixels.
function waveBand(length: number, wavelength: number, amplitude: number) {
  const samples = new Float32Array(length)
  const frequency = (2 * Math.PI) / wavelength
  const speed = Math.sqrt(55 * frequency)
  return (spacing: number, time: number) => {
    const t = time * speed
    for (let i = 0; i < length; i++) {
      const p = i * spacing * frequency

      samples[i] =
        amplitude *
        (Math.sin(p - t) +
          0.42 * Math.sin(2.37 * p + 1.54 * t) +
          0.11 * Math.sin(5.61 * p - 2.37 * t) +
          0.022 * Math.sin(11.2 * p + 3.35 * t))
    }
    return samples
  }
}

export function waterSurface(width: number, height: number, spacing: number) {
  const size = width * height
  let previous = new Float32Array(size)
  let current = new Float32Array(size)
  const surface = new Float32Array(size)
  const swell = waveBand(width + 5 * height, 305, 1.42)
  const cross = waveBand(width + 4 * height, 242, 0.95)
  const drift = waveBand(width + height, 155, 0.47)
  const chop = waveBand(2 * width + height, 126, 0.28)
  const breeze = waveBand(3 * width + height, 89, 0.13)
  // A finer grid takes more simulation steps per second. Scale the initial
  // velocity and drag with the step duration to keep the same wave energy.
  const stepScale = spacing / 1.6
  const damping = 0.985 ** stepScale
  let steps = 0
  let remaining = 0

  function disturb(x: number, y: number, strength: number) {
    const radius = 32 / spacing
    const impulse = strength * stepScale
    for (
      let j = Math.max(1, Math.floor(y - radius));
      j < Math.min(height - 1, y + radius);
      j++
    ) {
      for (
        let i = Math.max(1, Math.floor(x - radius));
        i < Math.min(width - 1, x + radius);
        i++
      ) {
        const r = ((x - i) ** 2 + (y - j) ** 2) / (radius * radius)
        if (r < 1)
          current[j * width + i] -=
            impulse * (1 - r) ** 3 * Math.cos(10 * Math.sqrt(r))
      }
    }
    remaining = 3
  }

  // Damped 2D wave equation. Advance in fixed steps so overlapping ripples
  // propagate at the same speed regardless of the display refresh rate.
  function propagate(dt: number) {
    if (remaining <= 0) return
    remaining -= dt
    steps += (dt * 175) / (spacing * 0.66)
    while (steps >= 1) {
      for (let y = 1; y < height - 1; y++) {
        const end = (y + 1) * width - 1
        for (let i = y * width + 1; i < end; i++) {
          const h = current[i]
          const laplacian =
            current[i - 1] +
            current[i + 1] +
            current[i - width] +
            current[i + width] -
            4 * h
          previous[i] = h + damping * (h - previous[i]) + 0.4356 * laplacian
        }
      }
      const swap = current
      current = previous
      previous = swap
      steps--
    }
    if (remaining <= 0) {
      previous.fill(0)
      current.fill(0)
    }
  }

  function render(pixels: Uint8ClampedArray, time: number, dt: number) {
    propagate(dt)
    const a = swell(spacing / Math.sqrt(26), time)
    const b = cross(spacing / Math.sqrt(17), time)
    const c = drift(spacing / Math.sqrt(2), time)
    const d = chop(spacing / Math.sqrt(5), time)
    const e = breeze(spacing / Math.sqrt(10), time)
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = y * width + x
        surface[i] =
          previous[i] +
          (current[i] - previous[i]) * steps +
          a[x + 5 * y] +
          b[width - x + 4 * y] +
          c[x + y] +
          d[2 * x + height - y] +
          e[3 * x + y]
      }
    }

    // Shade the local surface slopes with deep blue shadows and narrow
    // reflections from a broad light source above the water.
    const scale = 1 / (2 * spacing)
    for (let y = 0; y < height; y++) {
      const sun = 0.095 + (0.046 * y) / height
      const above = y === 0 ? 0 : width
      const below = y === height - 1 ? 0 : width
      for (let x = 0; x < width; x++) {
        const i = y * width + x
        const left = surface[x === 0 ? i : i - 1]
        const right = surface[x === width - 1 ? i : i + 1]
        const top = surface[i - above]
        const bottom = surface[i + below]
        const dx = (left - right) * scale
        const dy = (top - bottom) * scale
        // Broaden reflections where the slope changes within one pixel so
        // thin highlights stay continuous as a ripple crosses the grid.
        const bendX = (left + right - 2 * surface[i]) * scale
        const bendY = (top + bottom - 2 * surface[i]) * scale
        const spread = 1 + 70 * bendX ** 2 + 500 * bendY ** 2
        const intensity = Math.sqrt(spread)
        const light =
          intensity / (spread + 34 * (dx + 0.02) ** 2 + 720 * (dy + sun) ** 2)
        const slope = dx * dx + dy * dy + (bendX ** 2 + bendY ** 2) / 3
        const crest = slope / (slope + 0.055)
        const gleam = light * light
        const rim = intensity / (spread + 85 * dx * dx + 600 * (dy - 0.16) ** 2)
        const shine =
          gleam * gleam * gleam * 0.66 +
          crest * (0.95 - (0.4 * dy) / (0.2 + Math.abs(dy))) +
          rim * rim * 0.65
        pixels[i * 4] = 2 + 10 * light + 55 * shine
        pixels[i * 4 + 1] = 16 + 55 * light + 88 * shine
        pixels[i * 4 + 2] = 49 + 97 * light + 107 * shine
        pixels[i * 4 + 3] = 255
      }
    }
  }
  return { disturb, render }
}
