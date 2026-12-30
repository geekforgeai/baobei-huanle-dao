'use strict'
// Keep the full curriculum visible, but mount only playable cards as lesson buttons.
window.mountBookCatalog=function(root,{units,current,open,completed,star}){
  const categories=[
    ['red','声母',['b p m f','d t n l','ɡ k h j q x','zh ch sh r','z c s y w']],
    ['blue','韵母',['ɑ o e i u ü','ɑi ei ui ɑo ou','iu ie üe er','ɑn en in un ün','ɑnɡ enɡ inɡ onɡ']],
    ['purple','整体认读音节',['zhi chi shi ri','zi ci si'],['yi wu yu ye yue','yuɑn yin yun yinɡ']]
  ]
  const byGlyph=new Map(Object.keys(units).map(id=>[units[id].glyph,id]))
  const glint='<svg class="spark" viewBox="-2 -2 32 32"><use href="#starlet" fill="#fffbd1" stroke="#ffb400" stroke-width="2"/></svg>'
  function tile(t){
    const id=byGlyph.get(t),chosen=current===id
    const size=t.length>3?'data-wide':/[ɡpqy]/.test(t)?'data-low':t.length>1?'data-tall':''
    const letter='<span class="letter" '+size+(/^(j|yi|yin|yinɡ|inɡ)$/.test(t)?' data-dot':'')+'>'+t+'</span>'
    if(!id)return '<span class="tile pending" aria-label="'+t+'，准备中">'+letter+'<span class="rating">'+star(false).repeat(3)+'</span></span>'
    return '<button type="button" class="tile unit '+(chosen?'selected':'')+'" data-unit="'+id+'" aria-current="'+chosen+'">'+
      letter+'<span class="rating"></span>'+(chosen?glint+glint:'')+'</button>'
  }
  function group(rows){
    return '<div class="group">'+rows.map(row=>{
      const items=row.split(' ')
      return '<div class="row" data-n="'+items.length+'">'+items.map(tile).join('')+'</div>'
    }).join('')+'</div>'
  }
  const sprig='<div class="sprig"><b></b></div>'
  root.innerHTML=categories.map(([color,title,...groups])=>{
    const count=groups.flat().join(' ').split(' ').length
    return '<section class="'+color+'" aria-label="'+title+'"><header>'+sprig+'<div class="label"><span>'+title+'</span><i>'+count+'</i></div>'+sprig+'</header>'+groups.map(group).join('')+'</section>'
  }).join('')+
    '<button id="resume" class="resume"><span><svg width="21" height="23" viewBox="0 0 21 23"><path fill="#04a77a" d="M1 4 Q1 -1 6 2 L19 9 Q23 11.5 19 14 L6 21 Q1 24 1 19Z"/></svg></span>继续学习<b><i>'+units[current].glyph+'</i></b></button>'
  for(const btn of root.querySelectorAll('[data-unit]'))btn.onclick=()=>open('read',btn.dataset.unit)
  root.querySelector('#resume').onclick=()=>{
    const next=['read','write','play'].find(mode=>!completed(current,mode))
    open(next||'read',current)
  }
}
