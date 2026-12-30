// The two riders and the seats move as a single rigid body around the axle.
// All paths use the original 1672 × 941 artwork's coordinates.
window.createSeesaw = function createSeesaw(img) {
  const x = 900, y = 475, width = 390, height = 274
  const axleX = 1106, axleY = 687

  function layer(paint) {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const c = canvas.getContext('2d')
    c.translate(-x, -y)
    paint(c)
    return canvas
  }

  const riders = new Path2D(`
    M 941 580 Q 953 570 969 567
    C 979 548 1006 555 1007 577
    C 1022 592 1038 619 1014 639
    Q 1031 638 1032 651 Q 1037 655 1036 673
    Q 1070 663 1111 662 L 1111 651
    Q 1094 633 1128 616
    Q 1093 601 1096 570 Q 1093 546 1103 525
    C 1092 496 1120 479 1143 495 Q 1158 493 1171 495
    C 1185 472 1221 491 1218 514
    Q 1238 533 1238 557 Q 1238 575 1226 589
    C 1256 610 1279 647 1263 674
    Q 1285 680 1281 697 Q 1280 707 1259 709
    L 1232 712 Q 1226 720 1208 719 Q 1187 732 1170 715
    L 1163 706 L 1060 714 L 985 723
    C 947 727 925 725 925 710 Q 918 691 946 687
    Q 944 674 953 653 Q 924 647 925 617
    C 898 609 915 567 941 580 Z`)

  // Reconstruct just the occluded grass and curved back edge of the stage.
  // This is cached once so animation doesn't need pixel reads or filters.
  const backdrop = layer(c => {
    for (let i = x; i < x + width; i += 54) {
      for (let j = y; j < 670; j += 80) {
        c.drawImage(img, 1039, 558, 54, 80, i, j, 54, 80)
      }
    }
    c.fillStyle = '#fde9bd'
    c.fill(new Path2D('M1248 657 Q1272 656 1290 632 L1290 695 H1248 Z'))

    function rim(rx, ry, color) {
      c.beginPath()
      c.ellipse(1107, 722, rx, ry, 0, 0, Math.PI * 2)
      c.fillStyle = color
      c.fill()
    }
    rim(260, 75, '#eee5ff')
    rim(259, 74, '#e2cff9')
    rim(258, 71, '#dbbff5')
    rim(256, 68, '#c49ae6')
    rim(254, 67, '#b891d7')
    rim(244, 64, '#a883c8')
    rim(233, 60, '#9370b3')
    const floor = c.createLinearGradient(0, 663, 0, 745)
    floor.addColorStop(0, '#f8cce8')
    floor.addColorStop(0.50, '#e4c2e9')
    floor.addColorStop(0.75, '#ae9ed3')
    floor.addColorStop(1, '#927bac')
    rim(230, 59, floor)
  })

  const empty = layer(c => {
    c.fill(riders)
    c.lineWidth = 9
    c.lineJoin = 'round'
    c.stroke(riders)
    c.globalCompositeOperation = 'source-in'
    c.drawImage(backdrop, x, y)
  })

  const beam = layer(c => {
    c.clip(riders)
    c.drawImage(img, x, y, width, height, x, y, width, height)
    // Continue the yellow plank behind the fixed purple star bracket.
    const plank = c.createLinearGradient(1100, 681, 1102, 711)
    plank.addColorStop(0, '#fff688')
    plank.addColorStop(.35, '#ffe04b')
    plank.addColorStop(1, '#f6ba0a')
    c.fillStyle = plank
    c.fill(new Path2D('M1057 715 Q1072 680 1105 680 Q1133 680 1148 711 L1057 717 Z'))
  })

  const front = layer(c => {
    // Keep both the foreground pivot and the adjoining red sign stationary.
    c.clip(new Path2D(`
      M1049 749 C1055 717 1071 682 1104 682
      C1136 682 1150 715 1156 749 Z
      M1204 483 Q1216 493 1221 508 Q1236 518 1262 519 L1262 475 H1204 Z`))
    c.drawImage(img, x, y, width, height, x, y, width, height)
  })

  return function draw(ctx, timeSeconds) {
    const angle = 0.076 * (1 - Math.cos(timeSeconds * 1.8))
    ctx.save()
    ctx.drawImage(empty, x, y)
    ctx.save()
    ctx.translate(axleX, axleY)
    ctx.rotate(angle)
    ctx.drawImage(beam, x - axleX, y - axleY)
    ctx.restore()
    ctx.drawImage(front, x, y)
    ctx.restore()
  }
}
