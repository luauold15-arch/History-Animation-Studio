// Paint both plates once. The camera moves them independently of the cast.
export function room(stage, [mx, my]) {
  const [back, front] = stage.querySelectorAll('canvas')
  let c = back.getContext('2d')
  c.scale(4 / 3, 4 / 3)
  function box(x, y, w, h, color) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  function poly(color, ...points) {
    c.fillStyle = color
    c.beginPath()
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
    c.fill()
  }
  function gradient(x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, 'transparent')
    return g
  }
  box(0, 0, 960, 540, '#344047')
  for (let i = 0; i < 960; i += 84) box(i, 0, 3, 340, '#29363e')
  box(0, 277, 960, 263, '#402931')
  for (let i = 0; i < 960; i += 90) {
    box(i, 293, 85, 93, '#764734')
    box(i + 6, 300, 74, 86, '#503035')
  }
  box(0, 275, 960, 5, '#b77844')
  box(0, 396, 960, 144, '#855139')
  for (let i = -8; i <= 8; i++)
    poly('#5d3831', 480 + i * 62, 396, 480 + i * 119, 540, 484 + i * 119, 540)
  for (const y of [403, 420, 450, 500]) box(0, y, 960, 3, '#5a3631')
  // Dusk skyline behind tall divided windows
  for (const x of [37, 657]) {
    box(x - 11, 0, 286, 271, '#221e29')
    const sky = c.createLinearGradient(0, 0, 0, 224)
    sky.addColorStop(0, '#45748b')
    sky.addColorStop(1, '#ffc57b')
    box(x, 0, 264, 254, sky)
    for (let i = 0; i < 12; i++) {
      const a = x + i * 22,
        y = 148 + Math.sin(i * 43 + x) * 29
      box(a, y, 22, 254 - y, '#565365')
      box(a + 4, y - 12, 6, 13, '#565365')
      for (let j = 0; j < 3; j++) box(a + 6, y + 9 + j * 18, 5, 9, '#ffce81')
    }
    for (let i = 1; i <= 3; i++) box(x + i * 66, 0, 7, 254, '#282433')
    for (const y of [75, 183]) box(x, y, 264, 8, '#282433')
    box(x - 19, 259, 302, 7, '#996246')
  }
  box(330, 25, 300, 213, '#211f28')
  box(335, 30, 290, 203, '#be874b')
  box(341, 36, 278, 191, '#82918a')
  poly(
    '#d6bc85',
    342,
    36,
    590,
    36,
    562,
    55,
    529,
    61,
    546,
    80,
    501,
    95,
    496,
    114,
    476,
    119,
    453,
    103,
    437,
    135,
    419,
    133,
    426,
    158,
    391,
    174,
    382,
    210,
    342,
    226,
  )
  poly('#c4a775', 618, 82, 574, 113, 579, 129, 547, 155, 504, 149, 478, 178, 460, 227, 618, 227)
  c.strokeStyle = '#853023'
  c.setLineDash([5, 4])
  c.beginPath()
  c.moveTo(366, 71)
  c.bezierCurveTo(456, 42, 483, 202, 594, 157)
  c.stroke()
  for (const x of [0, 960]) {
    c.save()
    c.translate(x, 0)
    c.scale(x ? -1 : 1, 1)
    poly('#612d38', 0, 0, 122, 0, 54, 159, 80, 376, 0, 402)
    poly('#411f32', 15, 0, 85, 0, 37, 155, 51, 363, 19, 380)
    box(0, 151, 58, 13, '#bd823e')
    c.restore()
  }
  box(0, 0, 960, 540, gradient(472, 45, 438, '#ffce7659'))
  c.setLineDash([])
  c.strokeStyle = '#99372c'
  c.lineWidth = 2
  c.beginPath()
  c.arc(mx, my, 7, 0, Math.PI * 2)
  c.stroke()
  box(mx - 2, my - 2, 4, 4, '#84271c')
  c.fillStyle = '#30212a'
  c.font = 'bold 9px serif'
  c.fillText('STATION', mx - 43, my - 9)
  // Upholstered side chair at the diplomat’s mark
  poly(
    '#251e26',
    814,
    349,
    828,
    213,
    866,
    212,
    844,
    354,
    850,
    449,
    837,
    449,
    827,
    352,
    739,
    352,
    731,
    449,
    718,
    449,
    725,
    340,
  )
  poly('#773939', 823, 335, 837, 224, 855, 224, 839, 335)
  box(709, 335, 132, 16, '#40212a')
  box(711, 334, 129, 6, '#aa6344')
  c = front.getContext('2d')
  c.scale(4 / 3, 4 / 3)
  poly('#271d28', -20, 421, 286, 421, 433, 540, -20, 540)
  poly('#985334', -20, 426, 283, 426, 406, 522, -20, 522)
  poly('#eac38a', 92, 468, 252, 440, 336, 479, 162, 516)
  for (let i = 0; i < 5; i++)
    poly(
      '#927056',
      135 + i * 10,
      470 + i * 5,
      240 + i * 10,
      452 + i * 5,
      243 + i * 10,
      454 + i * 5,
      138 + i * 10,
      472 + i * 5,
    )
  box(39, 460, 103, 12, '#302733')
  box(82, 346, 13, 117, '#bd8341')
  poly('#ffdf91', 12, 369, 37, 306, 134, 306, 162, 369)
  poly('#23554c', 9, 365, 30, 318, 51, 299, 126, 299, 145, 317, 165, 365)
  box(11, 359, 152, 5, '#dfad56')
  box(0, 200, 400, 340, gradient(86, 372, 194, '#ffba5059'))
  poly('#251d2a', 790, 540, 814, 419, 852, 393, 980, 376, 980, 540)
  poly('#633438', 810, 540, 832, 425, 856, 408, 980, 391, 980, 540)
  // Warm reflected light from the desk and cool window light from above.
  const dusk = c.createLinearGradient(0, 0, 0, 480)
  dusk.addColorStop(0, '#27365440')
  dusk.addColorStop(0.48, '#ffe0a306')
  dusk.addColorStop(1, '#170e2540')
  box(0, 0, 960, 540, dusk)
  box(0, 0, 960, 540, gradient(180, 310, 310, '#ffd08c23'))
  const vignette = c.createRadialGradient(480, 240, 215, 480, 240, 556)
  vignette.addColorStop(0, 'transparent')
  vignette.addColorStop(1, '#100c20ae')
  box(0, 0, 960, 540, vignette)
}
