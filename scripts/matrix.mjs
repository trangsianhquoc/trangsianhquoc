// The lettering exists in the final frame even if the renderer disables animations.
const font={
  A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',
  E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101311110f',H:'1111111f111111',
  I:'1f04040404041f',J:'0702020202120c',K:'11121418141211',L:'1010101010101f',
  M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',P:'1e11111e101010',
  Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',
  U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',
  Y:'11110a04040404',Z:'1f01020408101f','-':'0000001f000000'
}

export function wordmark(name,x,y,width) {
  const pitch=width/(name.length*6-1)
  const dots=['','','','','',''], noise=['','','','','','']
  function dot(i,j) {
    const a=(i+.08).toFixed(2), b=(j+.08).toFixed(2)
    return 'M'+a+' '+b+'h.84v.84h-.84z'
  }
  for(let n=0;n<name.length;n++) {
    const rows=font[name[n].toUpperCase()].match(/../g).map(s=>parseInt(s,16))
    for(let r=0;r<7;r++)for(let c=0;c<5;c++){
      const k=(n*31+r*11+c*7+r*c*3)%6
      if(rows[r] & (16>>c))dots[k]+=dot(n*6+c,r)
      else if((n*5+r*7+c*19)%7<4)noise[k]+=dot(n*6+c,r)
    }
  }
  const pieces=dots.map((d,i)=>{
    const t=(i*.085).toFixed(3)
    return '<g style="--lag:'+t+'s"><path class="letters" fill="url(#ember)" d="'+d+'"/>'+
      '<path class="noise" opacity="0" fill="#ff7041" d="'+noise[i]+'"/></g>'
  })
  return '<g transform="translate('+x+' '+y+') scale('+pitch+')">'+pieces.join('\n')+'</g>'
}
