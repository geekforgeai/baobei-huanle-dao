// The ɑ, o and e are individual solid pieces of the book illustration.
// Keep the page, bookmark and shadows at rest while the letters hover.
window.createStorybook = function createStorybook(image) {
  const letters = [
    new Path2D(`M600 679 C600 655 620 635 646 644
      C649 632 668 632 670 645 Q672 663 676 677
      C693 670 692 695 678 701 Q669 706 662 699
      C647 728 600 720 600 679 Z
      M626 679 C625 661 645 655 648 671 C657 700 626 700 626 679 Z`),
    new Path2D(`M686 651 C686 596 767 595 767 649
      C767 703 686 705 686 651 Z
      M714.5 650 C715 630 739 628 739 650 C739 673 713 670 714.5 650 Z`),
    new Path2D(`M770 676 C770 653 787 632 811 632
      C837 632 852 651 846 671 C841 688 820 685 797 679
      Q801 696 823 689 C839 683 843 703 829 709
      C806 720 770 710 770 676 Z
      M801 662 Q810 650 821 656 Q828 663 821 665 Z`)
  ]
  // A small pool of reflected gold fills the areas revealed by each letter.
  // Pre-render once so there are no pixel reads, even when playing offline.
  const light = document.createElement('canvas')
  light.width = 282; light.height = 142
  const fill = light.getContext('2d')
  fill.translate(-584,-590)
  const lightSource = fill.createRadialGradient(720,677,6,720,677,154)
  lightSource.addColorStop(0,'#fff6af')
  lightSource.addColorStop(.67,'#fff3a0')
  lightSource.addColorStop(1,'#f8e87e')
  fill.fillStyle = fill.strokeStyle = lightSource
  // Feather the transition into the golden halo rather than leaving a second silhouette.
  fill.lineJoin = 'round'
  for(const width of [18,14,10,6,3]){
    fill.globalAlpha=width===3?1:.22
    fill.lineWidth=width
    for(const path of letters)fill.stroke(path)
  }
  for(const path of letters)fill.fill(path)
  const page = fill.createLinearGradient(0,684,0,716)
  page.addColorStop(0,'#fff4bc00');page.addColorStop(1,'#fff1d1')
  fill.globalCompositeOperation = 'source-atop'
  fill.fillStyle = page;fill.fillRect(584,684,282,48)
  const stars = [[588,640,16],[568,682,11],[660,608,12],[845,621,11],[861,651,6],[876,678,12]]
  const ray = new Path2D('M0 -1 Q.09 -.12 .88 0 Q.1 .1 0 1 Q-.1 .1 -.88 0 Q-.08 -.11 0 -1Z')
  return function drawBook(g,t) {
    g.drawImage(light,584,590)
    letters.forEach((path,i)=>{
      const phase = t*2.02 - i*1.48
      g.save()
      g.translate(0,-4 + 8*Math.sin(phase))
      g.clip(path,'evenodd')
      g.drawImage(image,589,600,269,124,589,600,269,124)
      g.restore()
    })
    // Warm glints wax and wane independently, with a small trail of rising dust.
    g.save()
    g.fillStyle='#fffef0'
    g.shadowColor='#ffbf20'; g.shadowBlur=8
    stars.forEach(([x,y,r],i)=>{
      const flash=(.5+.5*Math.sin(t*3.15+i*2.43))**2
      const size=r*(.44+1.1*flash)
      g.save()
      g.translate(x,y);g.scale(size,size)
      g.globalAlpha=.22+.78*flash
      g.fill(ray)
      g.rotate(Math.PI/4);g.scale(.48,.48);g.globalAlpha=flash*.82
      g.fill(ray)
      g.restore()
    })
    for(let i=0;i<8;i++){
      const p=(t*.43 + i*.391)%1
      const side=i%2===0?1:-1
      const x=725+side*(28+(i*31)%104+17*p)
      g.globalAlpha=.9*Math.sin(p*Math.PI)
      g.beginPath();g.arc(x,712-p*91,1.3+i%3*.55,0,Math.PI*2);g.fill()
    }
    g.restore()
  }
}
