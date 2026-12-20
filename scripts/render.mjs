import {readFileSync as read,writeFileSync as write,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {wordmark} from './matrix.mjs'
import {refresh} from './public-calendar.mjs'
import profile from '../profile.config.mjs'

process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const out='assets/terminal/'
const textFile=file=>read(file,'utf8')
if(process.argv.includes('--refresh'))refresh(profile.username)
const calendar=JSON.parse(textFile('scripts/calendar.json'))
if(calendar.user!==profile.username)throw Error('Refresh the calendar after changing the account.')
const css=textFile('scripts/theme.css')
const portrait='data:image/webp;base64,'+read(out+'capybara.webp').toString('base64')
const dark={bg:'#100f12',panel:'#191619',tile:'#211a1b',stroke:'#3b2b2a',ink:'#ffefe0',muted:'#c0aba1',
  warm:'#ff7049',accent:'#ff5121',dim:'#713226',empty:'#382425',soft:'#30201f',ivory:'#ffcd9b'}
const light={bg:'#fff9f0',panel:'#fff5e7',tile:'#fff9f1',stroke:'#e8ccae',ink:'#301e18',muted:'#78594a',
  warm:'#ac3412',accent:'#e3451a',dim:'#cc7757',empty:'#f0dfce',soft:'#f8ddc8',ivory:'#97401a'}
const icons=Object.fromEntries(readdirSync('scripts/icons').map(f=>[f.split('.')[0],
  textFile('scripts/icons/'+f).match(/<path d="([^"]+)"/)[1]]))
const date=s=>s.split('-').reverse().join('.')
const escape=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const rect=(x,y,w,h,c,r=0,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${a}/>`
const path=(d,fill,attr='')=>`<path d="${d}" fill="${fill}" ${attr}/>`
const group=(x,y,o,a='')=>`<g transform="translate(${x} ${y})" ${a}>${o}</g>`
const txt=(x,y,str,size,color,bold=500,align='start',cls='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${bold}" text-anchor="${align}" class="${cls}">${escape(str)}</text>`
const icon=(id,x,y,size,c)=>group(x,y,path(icons[id],c,`transform="scale(${size/24})"`))
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function svg(w,h,title,body){
  return `<svg id="still" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title">
<title id="title">${escape(title)}</title>
<style>${css}</style>
<defs>
  <linearGradient id="ember" x1="0" y1="0" x2=".68" y2="1"><stop stop-color="#ffad65"/><stop offset=".52" stop-color="#ff6932"/><stop offset="1" stop-color="#ff4522"/></linearGradient>
  <linearGradient id="hot"><stop stop-color="#ff4521"/><stop offset=".7" stop-color="#ff7340"/><stop offset="1" stop-color="#ffc286"/></linearGradient>
  <linearGradient id="glare"><stop stop-color="#ff5a29" stop-opacity="0"/><stop offset=".84" stop-color="#ff6839" stop-opacity=".6"/><stop offset="1" stop-color="#ffaf59" stop-opacity=".1"/></linearGradient>
  <radialGradient id="back"><stop stop-color="#2b1612"/><stop offset="1" stop-color="#100f12"/></radialGradient>
  <pattern id="grid" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".95" fill="#ff8a53" opacity=".16"/></pattern>
</defs>
${body}
</svg>\n`
}
const command=(x,y,s,c,size=22)=>txt(x,y,'$',size,c.accent,700)+txt(x+size*1.13,y,s,size,c.ink,700)
const panel=(x,y,w,h,c)=>rect(x+.75,y+.75,w-1.5,h-1.5,c.panel,14,`stroke="${c.stroke}" stroke-width="1.5"`)
const aside=(x,y,str,c)=>txt(x,y,str,16,c.muted,500,'end','label')

function hero(w,m,h){
  const head=m?240:264, px=m?(w-head)/2:19, py=m?19:12
  const start=m?23:307, len=w-start-(m?23:34), mid=start+len/2
  const glyphY=m?297:110
  const corners='M18 0H0v18M'+(head-18)+' 0h18v18M0 '+(head-18)+'v18h18M'+(head-18)+' '+head+'h18v-18'
  let html=`<clipPath id="head"><rect width="${w}" height="${h}" rx="16"/></clipPath>
    <clipPath id="portrait"><rect width="${head}" height="${head}" rx="4"/></clipPath>
    <g clip-path="url(#head)">`
  html+=rect(0,0,w,h,'url(#back)')+rect(0,0,w,h,'url(#grid)')
  html+=group(px,py,`<g clip-path="url(#portrait)">
    <image class="photo" xlink:href="${portrait}" width="${head}" height="${head}" style="mix-blend-mode:screen"/>
    ${path('M-300 0H300L0 300H-300Z','#080708','class="wipe" opacity="0"')+
      path('M300 0L0 300','none','stroke="#ff864b" stroke-width="1.5" class="wipe" opacity="0"')}
    </g>`+path(corners,'none','stroke="#9d3e26" stroke-width="2"'))
  if(m){
    html+=seq(3,i=>rect(14+i*13,22,8,8,['#ff6831','#ae4123','#683325'][i],1))
    html+=txt(w-16,32,'>_',18,'#ff814f',700,'end')
    html+=txt(w/2,282,'$ whoami',17,'#ffb589',600,'middle')
  }else{
    html+=command(start,74,'whoami',dark,20)
    html+=seq(3,i=>rect(w-84+i*19,60,10,10,['#663022','#a83b20','#ff6831'][i],2))
  }
  html+=wordmark(profile.username,start,glyphY,len)
  const cursor=m?'':'<tspan class="cursor" dx="5" fill="#ff6433" font-size="19">▌</tspan>'
  html+=`<text x="${mid}" y="${m?378:218}" font-size="${m?20:24}" fill="#fff1e4" font-weight="600" text-anchor="middle" class="label">${escape(profile.tagline)}${cursor}</text>`
  return html+'</g>'
}
function history(w,m,c){
  const y=m?60:72,step=m?59:45
  let a=command(25,m?33:40,'git log --graph',c,m?20:22)
  a+=rect(35,y-2,2,2*step+3,c.dim)
  profile.log.forEach(([id,verb,msg],i)=>{
    const top=y+step*i
    let l=rect(30,top-6,12,12,i?c.warm:c.accent,2)
    if(!i)l+=rect(26,top-10,20,20,c.accent,3,'class="pulse" fill-opacity=".35"')
    l+=txt(58,top+6,id,m?17:19,c.warm,700)
    l+=txt(m?207:230,top+6,verb,m?16:18,c.ivory,700)
    l+=txt(m?58:317,top+(m?31:6),msg,m?17.7:19,c.ink,500,'start','label')
    a+=`<g class="row" style="--lag:${i*.27}s">${l}</g>`
  })
  return a
}
function tools(w,m,c){
  const cols=m?4:8, pad=m?19:24, step=(w-pad*2)/cols, side=m?35:38
  let s=command(pad+1,36,'ls stack/',c,m?20:22)+aside(w-pad-2,35,'Công cụ làm hồ sơ',c)
  Object.entries(profile.stack).forEach(([id,title],i)=>{
    const x=pad+step*(i%cols),y=56+Math.floor(i/cols)*98
    const cell=rect(4,0,step-8,91,c.tile,9,`stroke="${c.stroke}"`)+
      icon(id,(step-side)/2,14,side,c.ink)+txt(step/2,75,title,m?15.5:16,c.ink,600,'middle','label')
    s+=group(x,y,`<g class="icon" style="--lag:${i*.18}s">${cell}</g>`)
  })
  return s
}
function recent(w,c){
  const days=Object.entries(calendar.active).slice(-4)
  const max=Math.max(...days.map(x=>x[1]),1)
  const col=(w-44)/days.length
  let s=command(22,36,'git stats',c,20)+aside(w-22,35,'Ngày có đóng góp',c)
  if(days.length===0)return s+txt(w/2,125,'Chưa có hoạt động công khai',17,c.muted,500,'middle','label')
  days.forEach(([day,n],i)=>{
    const cx=22+(i+.5)*col,levels=Math.round(n/max*9)||1
    const x=cx-39,base=182
    const columns=seq(9,k=>seq(6,j=>rect(x+j*13,-(k+1)*11,11,9,
      k<levels?['#943421','#ac3923','#c44125','#dc4623','#f35326','#ff6730','#ff8242','#ff9959','#ffb970'][k]:c.empty,1)))
    s+=txt(cx,69,n,21,c.ink,700,'middle')+
      group(0,base,`<g class="bar" style="--lag:${i*.17}s">${columns}</g>`)+
      txt(cx,207,date(day).slice(0,5),17,c.muted,600,'middle')
  })
  return s
}

// Ratios by byte count of the generator, its style sheet, source icons and Markdown.
// Generated files and photographic data are intentionally excluded.
function composition(w,c){
  const files=readdirSync('scripts').filter(n=>n.endsWith('.mjs')).map(n=>'scripts/'+n)
  const types=[
    ['JavaScript',[...files,'profile.config.mjs'],'#f95328'],
    ['SVG',readdirSync('scripts/icons').map(n=>'scripts/icons/'+n),'#ffa15b'],
    ['CSS',['scripts/theme.css'],c.dim],
    ['Markdown',['README.md'],c.ivory]]
  const sizes=types.map(([,names])=>names.reduce((sum,f)=>sum+read(f).length,0))
  const total=sizes.reduce((a,b)=>a+b,0)
  const split=sizes.map((_,i)=>Math.round(100*sizes.slice(0,i+1).reduce((a,b)=>a+b,0)/total))
  let s=command(22,36,'du -b',c,20)+aside(w-22,35,'Mã nguồn hồ sơ',c)
  s+=seq(100,i=>rect(24+16*(i%10),55+16*Math.floor(i/10),13.8,13.8,types[split.findIndex(t=>i<t)][2],2))
  types.forEach(([label,,color],i)=>{
    const y=80+i*37
    s+=rect(205,y-12,12,12,color,2)+txt(227,y,label,17,c.ink,500)+
      txt(w-24,y,(split[i]-(split[i-1]??0))+'%',17,c.muted,600,'end')
  })
  return s
}
const DAY=86_400_000
function activity(w,m,c){
  const first=Date.parse(calendar.from), last=Date.parse(calendar.to)
  const monday=first-new Date(first).getUTCDay()*DAY
  const weeks=Math.floor((last-monday)/(DAY*7))+1
  const rows=m?2:1, span=Math.ceil(weeks/rows), gap=(w-48)/span
  const power=Object.values(calendar.active)
  const total=power.reduce((s,n)=>s+n,0), peak=Math.max(...power,1)
  const heading=m?'git log --since=1.year':'git log --since="1 year ago"'
  let s=command(23,37,heading,c,m?18:21)
  if(!m)s+=aside(w-24,37,date(calendar.from)+'  —  '+date(calendar.to),c)
  const top=m?74:60
  if(m)s+=txt(24,60,date(calendar.from)+' — '+date(calendar.to),15,c.muted)
  let dots='', active=''
  for(let t=first;t<=last;t+=DAY){
    const ix=(t-monday)/DAY, week=Math.floor(ix/7), row=ix%7
    const dateKey=new Date(t).toISOString().slice(0,10)
    const x=24+gap*(week%span), y=top+gap*row+Math.floor(week/span)*(gap*7+11)
    const n=calendar.active[dateKey]||0
    const color=n?['#c44220','#f85a24','#ff8543','#ffb058'][Math.ceil(4*n/peak)-1]:c.empty
    const square=rect(x.toFixed(2),y.toFixed(2),(gap-2.8).toFixed(2),(gap-2.8).toFixed(2),color,2)
    if(n)active+=square
    else dots+=square
  }
  const line=top+gap*7*rows+(m?11:0)+27
  s+=`<clipPath id="map">${dots}</clipPath>`+rect(0,top,w,line-top,c.empty,0,'clip-path="url(#map)"')+
    '<g clip-path="url(#map)">'+rect(0,top,110,line-top,'url(#glare)',0,'class="shine" opacity="0"')+'</g>'+active
  s+=txt(24,line,total+' đóng góp',m?18:19,c.ink,700,'start','label')+
     txt(w-24,line,power.length+' ngày hoạt động',m?17:19,c.muted,550,'end','label')
  return {s,height:Math.ceil(line+19)}
}
function body(m,c){
  const w=m?480:1000,heroH=m?409:288
  const historyH=m?228:195,stackH=m?265:167,statH=233,gutter=m?12:16
  let s=hero(w,m,heroH),y=heroH+gutter
  function full(content,h){
    s+='\n'+group(0,y,panel(0,0,w,h,c)+content)
    y+=h+gutter
  }
  full(history(w,m,c),historyH)
  full(tools(w,m,c),stackH)
  if(m){
    full(recent(w,c),statH)
    full(composition(w,c),statH)
  }else{
    const width=(w-gutter)/2
    s+='\n'+group(0,y,panel(0,0,width,statH,c)+recent(width,c))+
      group(width+gutter,y,panel(0,0,width,statH,c)+composition(width,c))
    y+=statH+gutter
  }
  const map=activity(w,m,c)
  full(map.s,map.height)
  return svg(w,y-gutter,profile.username+' · '+profile.tagline,s)
}

function contact(id,label,c,m=false){
  const fb=id==='facebook', ink=fb?'#22110a':c.ink
  const bg=fb?'url(#hot)':c.panel
  if(m){
    let s=rect(1,1,234,67,bg,10,'stroke="'+(fb?c.accent:c.stroke)+'" stroke-width="2"')
    s+=icon(id,15,20,29,ink)+txt(56,42,label,23,ink,700)
    s+=path('M198 42l16-16m-14 0h14v14','none','stroke="'+ink+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.2" class="arrow"')
    return svg(236,69,label,s)
  }
  let s=rect(1,1,478,80,bg,13,'stroke="'+(fb?c.accent:c.stroke)+'" stroke-width="2"')
  s+=icon(id,28,22,38,ink)+txt(89,51,label,28,ink,700)
  s+=path('M425 52l22-22m-20 0h20v20','none','stroke="'+ink+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="4" class="arrow"')
  return svg(480,82,label,s)
}
function footer(m,c){
  const w=m?480:1000,h=m?118:132,n=m?39:83
  const box=(w-48)/n
  let s=panel(0,0,w,h,c)+command(24,36,'git push origin main',c,m?18:21)
  const cells=seq(n,i=>rect((24+i*box).toFixed(2),m?52:57,(box-2.1).toFixed(2),m?16:20,'#fff',1))
  s+=`<clipPath id="meter">${cells}</clipPath><g clip-path="url(#meter)">`+
      rect(0,45,w,38,c.empty)+rect(0,45,w,38,'url(#hot)',0,'class="load"')+'</g>'
  const y=m?97:110
  s+=txt(24,y,'Everything up-to-date',m?16:18,c.ink,500)+
     rect(m?234:262,y-14,9,16,c.warm,0,'class="cursor"')+
     txt(w-24,y,'100%',m?16:18,c.warm,700,'end')
  return svg(w,h,'git push origin main — Everything up-to-date',s)
}
function picture(name,alt,width,adaptive){
  const tags=[]
  for(const mobile of adaptive?[true,false]:[false]){
    for(const still of [true,false])for(const light of [true,false]){
      const cond=[mobile&&'(max-width: 740px)',still&&'(prefers-reduced-motion: reduce)',light&&'(prefers-color-scheme: light)'].filter(Boolean)
      const src='./'+out+name+(mobile?'-small':'')+'-'+(light?'light':'dark')+'.svg'+(still?'#still':'')
      tags.push(cond.length?`  <source media="${cond.join(' and ')}" srcset="${src}">`:
        `  <img src="${src}" width="${width}" alt="${escape(alt)}">`)
    }
  }
  return '<picture>'+tags.map(t=>t.trim()).join('')+'</picture>'
}
const fb=picture('facebook','Facebook — nhắn cho mình','48%',true)
const gh=picture('github','GitHub — mã nguồn của hồ sơ này','48%',true)
const description=`${profile.username} — ${profile.tagline} Capybara đội lá phong. Lịch sử hồ sơ, công cụ và hoạt động GitHub công khai đến ${date(calendar.to)}.`
const md='<p align="center">\n'+picture('profile',description,'100%',true)+'\n</p>'+
  '\n\n<p align="center">\n<a href="'+profile.facebook+'">'+fb+'</a> \n'+
  '<a href="https://github.com/'+profile.username+'/'+profile.username+'">'+gh+'</a>\n</p>\n\n'+
  '<p align="center">\n'+picture('push','git push origin main — Everything up-to-date','100%',true)+'\n</p>\n'
write('README.md',md)
for(const [mode,c] of Object.entries({light,dark})){
  for(const small of [false,true]){
    const suffix=(small?'-small':'')+'-'+mode+'.svg'
    write(out+'profile'+suffix,body(small,c))
    write(out+'push'+suffix,footer(small,c))
    for(const [id,name] of Object.entries({facebook:'Facebook',github:'GitHub'}))write(out+id+suffix,contact(id,name,c,small))
  }

}
