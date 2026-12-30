// The enamel rim and supports are fixed in the 1448 × 1086 island artwork.
// The seven cars hang upright below evenly spaced points on the rotating spokes.
window.createWheel = function createWheel(img) {
  const cx = 1166, cy = 360.5, rx = 109, ry = 104
  const left = 1010, top = 226, width = 306, height = 276
  const turn = Math.PI * 2

  // Prepare the opaque patches and transparent cutouts once. No pixel reads
  // are needed, including when the standalone game is opened from a file.
  function layer(x, y, w, h, paint) {
    const tile = document.createElement('canvas')
    tile.width = w
    tile.height = h
    const g = tile.getContext('2d')
    g.translate(-x, -y)
    paint(g)
    return tile
  }
  function cut(x, y, w, h, path) {
    return layer(x, y, w, h, g => {
      g.clip(new Path2D(path))
      g.drawImage(img, x, y, w, h, x, y, w, h)
    })
  }

  const blue = cut(1137, 235, 61, 56,
    'M1167 235.5 C1185 235.5 1197.5 248 1197.5 266.5 Q1197.5 290 1179 290.3 H1156 Q1137.5 290.3 1137.5 266 C1137.5 247 1149 235.5 1167 235.5Z')
  const pink = cut(1221, 275, 62, 57,
    'M1252 276 C1269 276 1282.2 287 1282.2 306 Q1282.2 330.5 1263 330.5 H1241 Q1222 330.5 1222 306 C1222 287 1234 276 1252 276Z')
  const lilac = cut(1051, 273, 61, 56,
    'M1081 273.5 C1099 273.5 1111.5 285 1111.5 304 Q1111.5 328 1092 328.3 H1070 Q1051.5 328 1051.5 304 C1051.5 285 1063 273.5 1081 273.5Z')
  const coral = cut(1029, 361, 61, 57,
    'M1059 362 C1078 362 1089 374 1089 393 Q1089 417 1070 417 H1048 Q1029.5 417 1029.5 393 C1029.5 374 1041 362 1059 362Z')
  const cabins = [blue, pink, lilac, coral, blue, coral, lilac]

  // Match the horizon on either side of the wheel, then blend into the grass
  // beneath the two low cars. Feather only inside the sky and sea.
  const back = layer(left, top, width, height, g => {
    const sky = g.createLinearGradient(0, 230, 0, 500)
    for (const [y, color] of [
      [230,'#b6daf7'], [241,'#80cffb'], [260,'#80cffc'], [300,'#91d8fc'],
      [340,'#a5e0fc'], [359,'#a8e0fb'], [364,'#94d9f8'], [370,'#73ccf3'],
      [380,'#63cef8'], [400,'#54cdf7'], [420,'#50cff5'], [450,'#53d7f6'],
      [468,'#50d8f2'], [473,'#75d9cb'], [476,'#89d479'], [484,'#69af5d'],
      [489,'#559452'], [497,'#90b648'], [500,'#a6cb56']
    ]) sky.addColorStop((y - 230) / 270, color)
    const horizon = new Path2D(
      'M1027 390 Q1027 370 1044 362 L1049 301 Q1050 270 1083 271 ' +
      'Q1107 252 1138 246 Q1144 233 1168 233 Q1190 233 1196 246 ' +
      'Q1229 254 1249 274 Q1285 274 1285 306 L1288 365 Q1305 373 1305 393 ' +
      'Q1305 425 1270 423 L1243 458 L1242 477 L1226 499 H1113 L1089 479 L1084 457 L1060 420 Q1027 419 1027 390Z')
    g.fillStyle = sky
    g.fill(horizon)
    g.save()
    g.clip(new Path2D('M1010 244H1287L1309 403L1260 444L1230 475H1090L1010 425Z'))
    g.strokeStyle = sky
    g.lineJoin = 'round'
    for (let i = 1; i <= 8; i++) {
      g.lineWidth = 2 * i
      g.globalAlpha = .45 * (1 - i / 9)
      g.stroke(horizon)
    }
    g.restore()

    const enamel = g.createRadialGradient(cx, cy, 97, cx, cy, 121)
    for (const [p, color] of [
      [0,'#9e2011'], [.25,'#e74425'], [.58,'#ff693f'], [.78,'#e94422'], [1,'#a91e0f']
    ]) enamel.addColorStop(p, color)
    g.save()
    g.translate(cx, cy)
    g.scale(1, ry / rx)
    g.translate(-cx, -cy)
    g.beginPath()
    g.arc(cx, cy, rx, 0, turn)
    g.strokeStyle = enamel
    g.lineWidth = 20.6
    g.stroke()
    const shade = g.createLinearGradient(0, cy-rx, 0, cy+rx)
    shade.addColorStop(0, '#ffae7099')
    shade.addColorStop(.42, '#f97d5600')
    shade.addColorStop(1, '#690e0070')
    g.strokeStyle = shade
    g.stroke()
    g.beginPath()
    g.arc(cx, cy, rx + 9, Math.PI * 1.15, Math.PI * 1.88)
    g.strokeStyle = '#fff1d5c9'
    g.lineWidth = 1.35
    g.stroke()
    g.restore()
  })

  // The star, yellow supports and striped tent stay in front of the cars.
  const front = cut(left, top, width, height,
    'M1168 328 a39 37.4 0 1 1 0 74.8 a39 37.4 0 1 1 0 -74.8Z ' +
    'M1139 390 L1157 401 L1125 492 Q1134 492 1133 501 H1071 V490 H1081Z ' +
    'M1179 400 L1197 390 L1249 479 L1246 501 H1204 V494 H1212 Q1197 443 1179 400Z ' +
    'M1241 456 Q1241 452 1247 449 Q1283 431 1309 409 L1315 410 V501 H1244 L1246 472 Q1241 469 1241 456Z')

  return function drawWheel(ctx, timeSeconds) {
    ctx.drawImage(back, left, top)
    const angle = (timeSeconds % 45) * turn / 45
    for (let i = 0; i < cabins.length; i++) {
      const a = angle + i * turn / cabins.length
      const dx = Math.sin(a) * rx
      const dy = -Math.cos(a) * ry
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(Math.atan2(dy, dx))
      const sheen = ctx.createLinearGradient(0, -7, 0, 7)
      sheen.addColorStop(0, '#ae211b')
      sheen.addColorStop(.36, '#ff6650')
      sheen.addColorStop(.72, '#e54427')
      sheen.addColorStop(1, '#ad240f')
      ctx.fillStyle = sheen
      ctx.fillRect(0, -7, Math.hypot(dx,dy), 14)
      ctx.restore()
      ctx.drawImage(cabins[i], cx + dx - 30.5, cy + dy - 22, 61, 56)
    }
    ctx.drawImage(front, left, top)
  }
}
