// Coordinates are in the original 1672 × 941 island illustration.
window.createWheel = function createWheel(img) {
  const cx = 1346, cy = 259, rx = 126, ry = 121
  const left = 1152, top = 98, width = 386, height = 329

  // Prepare all the small transparent layers once. No pixel reads, so this
  // works with local images even when the browser restricts file:// origins.
  function layer(x, y, w, h, draw) {
    const tile = document.createElement('canvas')
    tile.width = w
    tile.height = h
    const g = tile.getContext('2d')
    g.translate(-x, -y)
    draw(g)
    return tile
  }
  function cut(x, y, w, h, path) {
    return layer(x, y, w, h, g => {
      g.clip(new Path2D(path))
      g.drawImage(img, x, y, w, h, x, y, w, h)
    })
  }

  const blue = cut(1314, 124, 77, 70,
    'M1351 125 C1374 125 1390 141 1389 164 Q1389 191 1367 193 L1335 193 Q1314 193 1315 164 C1316 141 1329 125 1351 125Z')
  const pink = cut(1415, 179, 77, 70,
    'M1453 180 C1477 180 1491 195 1491 219 Q1490 246 1469 247 L1437 247 Q1416 247 1416 219 C1416 196 1433 180 1453 180Z')
  const lilac = cut(1208, 168, 77, 71,
    'M1245 169 C1268 168 1284 185 1284 207 Q1284 236 1261 238 L1230 238 Q1208 237 1209 207 C1209 185 1224 169 1245 169Z')
  const coral = cut(1174, 264, 77, 71,
    'M1212 265 C1233 265 1250 279 1250 302 Q1250 331 1226 334 L1197 334 Q1175 333 1175 302 C1175 279 1190 265 1212 265Z')
  const cabins = [blue, pink, lilac, coral, blue, coral, lilac]

  // The camera faces the wheel almost head-on. Keep its enamel rim and
  // highlights stationary, rotating the spokes and suspension points only.
  const back = layer(left, top, width, height, g => {
    const sky = g.createLinearGradient(0, 122, 0, 402)
    for (const [y, color] of [
      [122,'#82ccfc'], [156,'#88d4fc'], [200,'#96dbfd'], [240,'#aae4fc'],
      [259,'#aadff9'], [266,'#8ed9f6'], [272,'#72cdf3'], [305,'#5accf4'],
      [339,'#53d1f1'], [373,'#59dbef'], [383,'#52d8ec'], [390,'#6bcaa9'], [402,'#7ab749']
    ]) sky.addColorStop((y - 122) / 280, color)
    g.fillStyle = sky
    const horizon = new Path2D(
      'M1172 302 Q1171 264 1206 259 L1206 207 Q1206 165 1246 164 ' +
      'C1304 102 1387 107 1446 175 Q1498 172 1494 223 L1489 275 ' +
      'Q1513 284 1513 313 L1500 345 L1453 375 L1402 393 L1301 394 ' +
      'L1262 404 L1233 396 L1232 345 L1191 338 Q1172 333 1172 302Z')
    // Soften the horizon where the sea and distant clouds meet this layer.
    g.fill(horizon)
    g.save()
    g.clip(new Path2D('M1152 98H1538V230L1480 289L1410 390L1350 405H1255L1152 340Z'))
    g.strokeStyle = sky
    g.lineJoin = 'round'
    for (let i = 1; i <= 12; i++) {
      g.lineWidth = 3 * i
      g.globalAlpha = .45 * (1 - i / 13)
      g.stroke(horizon)
    }
    g.restore()
    const gradient = g.createRadialGradient(cx, cy, 108, cx, cy, 139)
    for (const [p, color] of [
      [0,'#981d14'], [.24,'#e73b2c'], [.56,'#ff6a55'], [.76,'#e13928'], [1,'#88200d']
    ]) gradient.addColorStop(p, color)
    g.beginPath()
    g.ellipse(cx, cy, rx, ry, 0, 0, 2 * Math.PI)
    g.strokeStyle = gradient
    g.lineWidth = 23
    g.stroke()
    const shade = g.createLinearGradient(0, 128, 0, 393)
    shade.addColorStop(0, '#ffd09c66')
    shade.addColorStop(.42, '#f97d5600')
    shade.addColorStop(1, '#650b0f6e')
    g.strokeStyle = shade
    g.stroke()
    g.beginPath()
    g.ellipse(cx, cy, rx + 10, ry + 10, 0, Math.PI * 1.15, Math.PI * 1.88)
    g.strokeStyle = '#ffe6d6ad'
    g.lineWidth = 1.6
    g.stroke()
  })

  // The bearings and the tent sit in front of the cabins.
  const front = cut(left, top, width, height,
    'M1316 288 L1383 289 L1433 386 L1437 418 L1399 414 L1384 365 L1362 313 L1359 305 ' +
    'L1337 306 L1298 416 L1246 412 L1271 368 L1306 309Z ' +
    'M1349 221 C1408 221 1411 310 1348 310 C1287 310 1289 221 1349 221Z ' +
    'M1434 365 Q1480 343 1510 316 L1513 309 L1517 307 L1517 285 Q1520 280 1522 282 ' +
    'L1522 423 L1442 423 L1444 387 Q1432 382 1434 365Z')

  return function drawWheel(ctx, timeSeconds) {
    ctx.save()
    ctx.drawImage(back, left, top)
    const angle = timeSeconds * (2 * Math.PI / 45)
    for (let i = 0; i < cabins.length; i++) {
      const a = angle + i * 2 * Math.PI / cabins.length
      const dx = Math.sin(a) * rx
      const dy = -Math.cos(a) * ry
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(Math.atan2(dy, dx))
      const sheen = ctx.createLinearGradient(0, -8, 0, 8)
      sheen.addColorStop(0, '#ae211b')
      sheen.addColorStop(.36, '#fa6659')
      sheen.addColorStop(.72, '#e54438')
      sheen.addColorStop(1, '#aa2316')
      ctx.fillStyle = sheen
      ctx.fillRect(0, -8, Math.hypot(dx,dy), 16)
      ctx.restore()
      ctx.drawImage(cabins[i], cx + dx - 36, cy + dy - 24, 72, 66)
    }
    ctx.drawImage(front, left, top)
    ctx.restore()
  }
}
