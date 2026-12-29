const golden = [229, 178, 136]
const ebony = { id: 'skin_8', hex: '#522c19' }

export function applyEbony(pixels, width, metrics) {
  applySkinTone(pixels, width, metrics, ebony)
}

// Renderiza o RGBA da base Dourada, sem redimensionar nem tingir a roupa.
// A métrica dos olhos deve ser a do corpo original, antes de aplicar o rosto.
export function applySkinTone(pixels, width, metrics, skin) {
  if (skin.id === 'skin_3') return
  const color = [1, 3, 5].map((i) => parseInt(skin.hex.slice(i, i + 2), 16))
  const depth = Math.max(0, (golden[0] - color[0]) / (golden[0] - 82))
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i],
      g = pixels[i + 1],
      b = pixels[i + 2]
    if (!pixels[i + 3] || r <= g || r <= b) continue
    // Os quatro corpos têm íris e pálpebras em posições diferentes.
    // Conserve o brilho e o branco dos olhos sem clarear a testa nem os braços.
    if (metrics && Math.abs(Math.floor(i / 4 / width) - metrics.eyeY) <= 7) {
      const x = (i / 4) % width
      const dx = Math.min(Math.abs(x - metrics.lx), Math.abs(x - metrics.rx))
      if (dx <= 12 && (r - b < 55 || r < 135)) continue
    }
    const weight = Math.min(1, (r - b) / 18, (r - g) / 9)
    const light = (0.3 * r + 0.6 * g + 0.1 * b) / 185
    const shine = Math.max(0, light - 1.1) * 100
    for (let c = 0; c < 3; c++) {
      const value = pixels[i + c]
      // Preserve as variações de cor próximas à base e use a iluminação
      // original nos tons profundos, chegando à paleta de Ébano.
      const tinted = (value * color[c]) / golden[c]
      const shaded = color[c] * light + shine
      const target =
        depth > 0
          ? tinted * (1 - depth) + shaded * depth
          : Math.min(tinted, 255 - ((255 - value) * (255 - color[c])) / (255 - golden[c]))
      pixels[i + c] += weight * (target - value)
    }
  }
}
