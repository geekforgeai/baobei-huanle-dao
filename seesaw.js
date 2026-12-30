// Coordinates are in the 1448 × 1086 home illustration. Both bears and
// their plank turn together on the axle behind the fixed star bracket.
window.createSeesaw = function createSeesaw(img) {
  const x = 978, y = 582, width = 315, height = 215
  const axleX = 1139, axleY = 747
  function layer(paint) {
    const surface = document.createElement('canvas')
    surface.width = width
    surface.height = height
    const c = surface.getContext('2d')
    c.translate(-x, -y)
    paint(c)
    return surface
  }

  const riders = new Path2D(`
    M1008 655 Q1017 649 1027 647
    C1032 635 1050 637 1052 652
    C1069 662 1080 688 1059 703
    Q1073 703 1075 712 Q1080 714 1080 730
    L1153 723 Q1152 718 1155 712
    Q1145 692 1175 686
    C1154 677 1142 659 1150 647 Q1148 630 1159 614
    C1148 597 1171 577 1189 595 Q1200 592 1210 593
    C1224 572 1255 590 1248 610
    C1267 631 1266 655 1247 670
    Q1253 671 1255 678 C1272 693 1279 716 1270 732
    Q1284 735 1282 746 Q1282 755 1257 757
    L1237 759 Q1234 763 1229 763 Q1213 778 1192 754
    L1045 766.5 Q997 773 990 760 Q986 748 1010 742
    Q1004 733 1014 713 Q983 707 991 679
    C979 672 987 650 1008 655 Z`)

  // Replace only the covered area of lawn and platform. The exposed grass
  // strip in the middle has the same sunlight and texture at every height.
  const empty = layer(c => {
    c.fill(riders)
    c.lineWidth = 4
    c.lineJoin = 'round'
    c.stroke(riders)
    // The rim light on the adult's back ear extends into the lawn.
    c.fill(new Path2D('M1151 617 Q1144 586 1172 584 Q1193 583 1195 608 Z'))
    c.globalAlpha = .45
    c.lineWidth = 6
    c.stroke(riders)
    c.globalAlpha = 1
    c.globalCompositeOperation = 'source-in'
    const backdrop = layer(b => {
      for (let i = x; i < x + width; i += 60) {
        b.drawImage(img, 1084, y, 60, 130, i, y, 60, 130)
        b.drawImage(img, 1084, 669, 60, 44, i, 712, 60, 44)
      }
      b.fillStyle = '#ffe5ba'
      b.fill(new Path2D('M982 630 L1028 654 L1014 679 L982 662 Z M1240 624 L1277 616 L1280 637 L1242 651 Z'))
      function rim(rx, ry, color) {
        b.beginPath()
        b.ellipse(1138, 777, rx, ry, 0, 0, Math.PI * 2)
        b.fillStyle = color
        b.fill()
      }
      rim(172, 64, '#f0d9ff')
      rim(172, 63, '#e4bcf8')
      rim(171, 58, '#d0a5ed')
      rim(167, 56, '#bc8edd')
      rim(164, 50, '#af7ed7')
      rim(160, 49, '#9c6ace')
      rim(158, 47, '#8356b7')
      const floor = b.createLinearGradient(0, 737, 0, 780)
      floor.addColorStop(0, '#c4aada')
      floor.addColorStop(.35, '#cbb3e4')
      floor.addColorStop(.66, '#af98dc')
      floor.addColorStop(.84, '#8374bd')
      floor.addColorStop(1, '#544987')
      rim(158, 44, floor)
      b.fillStyle = '#4d2b81'
      b.fill(new Path2D('M1071 774 L1083 749 H1119 L1090 787 Z'))
    })
    c.drawImage(backdrop, x, y)
  })

  const beam = layer(c => {
    c.clip(riders)
    c.drawImage(img, x, y, width, height, x, y, width, height)
    // Continue the plank behind the star before tilting it.
    const plank = c.createLinearGradient(1139, 733, 1141, 758)
    plank.addColorStop(0, '#ffef8c')
    plank.addColorStop(.22, '#fff886')
    plank.addColorStop(.32, '#ffda2c')
    plank.addColorStop(.85, '#ffd12c')
    plank.addColorStop(1, '#f8ad0c')
    c.fillStyle = plank
    c.fill(new Path2D('M1098 763 Q1114 736 1138 736 Q1157 736 1173 756 L1098 763 Z'))
  })
  const front = layer(c => {
    c.clip(new Path2D('M1088 794 C1096 761 1114 738 1139 738 C1163 738 1180 764 1185 794 Z'))
    c.drawImage(img, x, y, width, height, x, y, width, height)
  })

  return function draw(ctx, timeSeconds) {
    const angle = .077 * (1 - Math.cos(1.8 * timeSeconds))
    ctx.drawImage(empty, x, y)
    ctx.save()
    ctx.translate(axleX, axleY)
    ctx.rotate(angle)
    ctx.drawImage(beam, x - axleX, y - axleY)
    ctx.restore()
    ctx.drawImage(front, x, y)
  }
}
