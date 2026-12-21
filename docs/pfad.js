'use strict'
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const quiet=matchMedia('(prefers-reduced-motion: reduce)')
const asset=name=>window.embedded?.[name]||'media/'+name
const menu=$('#menu'),nav=$('#nav')
function expand(open){
  menu.setAttribute('aria-expanded',open)
  nav.classList.toggle('on',open)
}
menu.onclick=()=>expand(!nav.classList.contains('on'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))expand(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('on')){expand(false);menu.focus()}})

const theme=$('#theme'),film=$('#film'),voice=new Audio()
theme.volume=.34
let speaker
function syncAudio(){
  const music=!theme.paused
  $('#musik').setAttribute('aria-pressed',music)
  $('#musik span').textContent=music?'Musik an':'Musik aus'
  theme.volume=voice.paused?.34:.08
  if(speaker){
    speaker.querySelector('span').textContent=voice.paused?speaker.dataset.idle:'Wiedergabe stoppen'
  }
}
function stopLine(){voice.pause();voice.currentTime=0;syncAudio()}
for(const player of [theme,voice])for(const event of ['play','pause','ended','error'])player.addEventListener(event,syncAudio)
$('#musik').onclick=()=>{
  if(!theme.paused)return theme.pause()
  film.pause()
  theme.play().catch(syncAudio)
}
function speak(button,file){
  const was=speaker===button&&!voice.paused
  stopLine()
  if(was)return
  film.pause()
  speaker=button
  button.dataset.idle=button.querySelector('span').textContent
  voice.src=asset(file+'.mp3')
  voice.play().catch(syncAudio)
}
film.controls=false
film.addEventListener('play',()=>{
  film.controls=true
  theme.pause();stopLine();$('.cinema').classList.add('playing')
})
film.addEventListener('ended',()=>{film.controls=false;$('.cinema').classList.remove('playing')})
$('#screen').onclick=()=>film.play().catch(()=>{film.controls=true;$('.cinema').classList.add('playing')})
if(film.textTracks[0])film.textTracks[0].mode='hidden'

const clips=all('main video:not(#film,#duel)')
const inView=new Set(),paused=new Set(quiet.matches?clips:[])
function buttonOf(video){return video.closest('.scene,.keeper').querySelector('.pause')}
function updateVideo(video){
  const btn=buttonOf(video)
  const show=inView.has(video)&&!video.hidden&&!document.hidden
  if(!show||paused.has(video))video.pause()
  if(show&&!paused.has(video)&&video.paused){
    video.play().catch(err=>{
      if(err.name!=='AbortError'){paused.add(video);updateVideo(video)}
    })
  }
  if(!video.hidden){
    btn.classList.toggle('still',paused.has(video))
    btn.setAttribute('aria-label',paused.has(video)?'Szene abspielen':'Szene anhalten')
  }
}
const watch=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(entry.isIntersecting)inView.add(entry.target)
    else inView.delete(entry.target)
    updateVideo(entry.target)
  }
},{threshold:.17})
for(const clip of clips){
  watch.observe(clip)
  buttonOf(clip).onclick=event=>{
    const v=event.currentTarget.closest('.scene,.keeper').querySelector('video:not([hidden])')
    if(paused.has(v))paused.delete(v)
    else paused.add(v)
    updateVideo(v)
  }
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){film.pause();theme.pause();stopLine()}
  clips.forEach(updateVideo)
})
const party=[
  ['Fenn','fenn','Sonnenfjord','Fenn rammt die Mauer','talk_f7vsjnj'],
  ['Liva','liva','Spiegelgrotte','Liva schießt auf den Käfer','talk_nu4nee1'],
  ['Brum','brum','Sturmklippen','Brum segelt im Aufwind','talk_b148jzdx']
]
let chosen=0
function press(group,n){
  all(group).forEach((el,i)=>el.setAttribute('aria-pressed',i===n))
}
all('.crew .faces button').forEach((b,i)=>b.onclick=()=>{
  stopLine()
  chosen=i
  press('.crew .faces button',i)
  const [name,file,place,label]=party[i],v=$('#action')
  all('#power article').forEach((a,j)=>a.hidden=i!==j)
  $('.caption span').textContent=place
  $('#voice span').textContent=name+' anhören'
  speaker=null
  v.setAttribute('aria-label',label)
  v.poster=asset(file+'.webp');v.src=asset(file+'.mp4')
  v.load();updateVideo(v)
})
$('#voice').onclick=()=>speak($('#voice'),party[chosen][4])

const tales=[
  ['Aufbruch','Sonnenfjord','fjord',$('.sheet p').textContent],
  ['Schutz','Glutmühle','muehle','Hinter Brums Schild finden drei Freunde Platz. Die Rune steht für Stärke, die man mit anderen teilt.'],
  ['Gleichgewicht','Kupferklamm','klamm','Einer bleibt unten, damit der andere aufsteigen kann. Die Rune ehrt den Freund am Gegengewicht.']
]
let rune=0
function openBook(){
  $('.folio').classList.add('open')
  $('.sheet').inert=false
  $('.cover').setAttribute('aria-expanded','true')
  $('.cover').tabIndex=-1
}
$('#closebook').onclick=()=>{
  stopLine()
  $('.sheet').inert=true
  $('.folio').classList.remove('open')
  $('.cover').setAttribute('aria-expanded','false')
  $('.cover').tabIndex=0
  $('.cover').focus({preventScroll:true})
}
$('.cover').onclick=()=>{openBook();$('#closebook').focus({preventScroll:true})}
all('.choices button').forEach((b,i)=>b.onclick=()=>{
  stopLine();openBook();rune=i;press('.choices button',i)
  const [name,level,,line]=tales[i]
  $('.sheet strong').textContent=name;$('.sheet small').textContent=level
  $('.sheet p').textContent=line
  $('.folioCoin use').setAttribute('href','#r'+(i+1))
  if(innerWidth<=800&&$('.sheet').getBoundingClientRect().bottom>innerHeight)
    $('.choices').scrollIntoView({block:'start'})
})
$('#listen').onclick=()=>{
  openBook()
  speak($('#listen'),'rune_'+tales[rune][2])
  if(innerWidth<=800&&$('.sheet').getBoundingClientRect().bottom>innerHeight)
    $('.choices').scrollIntoView({block:'start'})
}

// Engraved arc, with the six rune heads from the game.
const runes=['M8 16V4L13 8 8 11','M8 16V4M3 9L8 4 13 9','M8 16V4M3 5L8 10 13 5','M8 16V11L4 7 8 3 12 7 8 11','M8 16V9L4 5M8 9L13 4M8 9V3','M8 16V4L3 8 8 11']
let rings='<circle r="185" fill="#031e28" stroke="url(#gold)" stroke-width="5"/><circle r="177" fill="none" stroke="#996135" stroke-width="1.5"/><circle r="157" fill="none" stroke="url(#gold)" stroke-width="4"/>'
for(let i=0;i<24;i++){
  rings+='<g transform="rotate('+i*15+')"><path transform="translate(-8 -177)" d="'+runes[i%6]+'" stroke="currentColor" fill="none" stroke-width="1.6"/><path d="M22-169l3 4-4 3-3-4Z" fill="#fcb851"/></g>'
}
for(let i=0;i<4;i++)rings+='<g transform="rotate('+i*90+')"><path d="M0-198L15-179 0-160-15-179Z" fill="url(#gold)"/><path d="M0-191L9-179 0-167-9-179Z" fill="currentColor" stroke="#0a222e" stroke-width="3"/></g>'
$('#circle').innerHTML=rings

// The next landscape grows from the centre of its guardian's gate.
const route=$('#welten'),views=all('.vistas div'),bosses=all('.lens video')
const stops=[['Käferkönig','#68fdeb'],['Sturmkrähe','#ff93c4'],['Hebelgolem','#ffd35d']]
let world=-1
function portal(p){
  const n=Math.min(2,Math.floor(p*3))
  if(world!==n){
    world=n
    route.style.setProperty('--tone',stops[n][1])
    $('.boss strong').textContent=stops[n][0]
    all('.legend').forEach((a,i)=>a.hidden=n!==i)
    bosses.forEach((v,i)=>{v.hidden=i!==n;updateVideo(v)})
    press('.seals button',n)
  }
  route.style.setProperty('--spin',p*180+'deg')
  for(let i=1;i<3;i++){
    const u=Math.max(0,Math.min(1,(p*3-i+.26)/.45))
    views[i].style.clipPath='circle('+u*112+'% at var(--x,71%) var(--y,44%))'
  }
}
all('.seals button').forEach((b,i)=>b.onclick=()=>{
  const p=(i+.5)/3
  if(quiet.matches)return portal(p)
  window.scrollTo({top:route.getBoundingClientRect().top+scrollY+(route.offsetHeight-innerHeight)*p,behavior:'smooth'})
})
// Draw two silhouetted spruce sprays in the foreground rather than sliding
// the entire poster past the page at one speed.
let seed=21
function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
function bough(x,y,angle,len,depth){
  let q=Math.cos(angle),s=Math.sin(angle),end=x+q*len,up=y+s*len
  const ink=['#05262c','#092f30','#13443b','#164539'][Math.floor(random()*4)]
  let path='<path stroke="#092323" stroke-width="'+(depth*2+1)+'" d="M'+x+' '+y+'L'+end+' '+up+'"/>'
  if(depth>0){
    for(let i=1;i<=9;i++){
      const d=i/10
      path+=bough(x+q*len*d,y+s*len*d,angle+(i%2?1:-1)*(.49+random()*.65),len*(.48-d*.31),depth-1)
    }
  }else{
    let needles=''
    for(let i=0;i<=17;i++){
      const a=angle+(i%2?1:-1)*(.3+.81*random()),size=(.18+.36*random())*len
      needles+='M'+(x+q*len*i/18).toFixed(1)+' '+(y+s*len*i/18).toFixed(1)+'l'+(Math.cos(a)*size).toFixed(1)+' '+(Math.sin(a)*size).toFixed(1)+'l-4 5Z'
    }
    path+='<path d="'+needles+'" fill="'+ink+'"/>'
  }
  return path
}
$('.pine').innerHTML='<svg viewBox="0 0 1600 300" preserveAspectRatio="none">'+bough(-28,280,-.61,384,2)+bough(1640,284,-2.61,420,2)+'</svg>'
const canvas=$('#wind'),ctx=canvas.getContext('2d')
const motes=Array.from({length:76},()=>[random(),random(),random(),random()])
const hero=$('.hero')
function resize(){
  canvas.width=hero.clientWidth;canvas.height=hero.clientHeight
  const b=$('.gate').getBoundingClientRect(),a=$('.route').getBoundingClientRect()
  route.style.setProperty('--x',(b.left+b.width/2)+'px')
  route.style.setProperty('--y',(b.top-a.top+b.height/2)+'px')
}
function wind(t){
  const w=canvas.width,h=canvas.height
  ctx.clearRect(0,0,w,h)
  for(const [x,y,s,k]of motes){
    const u=(y+t*(.016+.027*s))%1
    ctx.globalAlpha=Math.sin(u*Math.PI)*(.48+.4*Math.sin(k*21+t*2.7))
    ctx.fillStyle=k>.28?'#ffdc7b':'#b0ffe7'
    ctx.beginPath();ctx.arc(w*x+Math.sin(k*20+t*.65)*23,h*(1-u),.5+2.3*s,0,Math.PI*2);ctx.fill()
  }
}
const sc=ScrollCraft.mount(document.body)
const journey=sc.acts.find(a=>a.el===route)
let last=-1,previous=0
function draw(t){
  if(quiet.matches)return
  if(last!==journey.p){last=journey.p;portal(last)}
    if(scrollY<hero.offsetHeight+110&&t-previous>32){
      hero.style.setProperty('--s',Math.min(1,scrollY/hero.offsetHeight))
      wind(t/1000);previous=t
    }
  requestAnimationFrame(draw)
}
resize();portal(0);wind(0);requestAnimationFrame(draw)
window.addEventListener('resize',resize)
quiet.addEventListener('change',()=>{
  last=-1
  clips.forEach(v=>{if(quiet.matches)paused.add(v);updateVideo(v)})
  if(!quiet.matches)requestAnimationFrame(draw)
})

// A playable three-move excerpt. Each answer advances the recorded
// solution just to the next decision, even if the player needs time.
const duel=$('#duel'),moves=all('.moves button'),again=$('#again')
const promptLine=$('#question'),feedback=$('#comment')
const questions=[promptLine.textContent,'Das Getriebe klemmt. Wer rammt jetzt den roten Hebel?',
  'Das Herz leuchtet auf! Wer kann es vom Steg aus treffen?','Treffer! Der erste Schlag sitzt.']
const hints=['Ein Schild könnte das Rad zurückschicken.','Nimm den Freund mit dem härtesten Dickkopf.','Versuch es mit Pfeil und Bogen.']
const responses=[feedback.textContent,'Brum wirft das Zahnrad mit dem Schild zurück.','Fenn legt den Hebel um. Die Brust klappt auf.','Brum, Fenn, Liva. Genau so spielt ihr zusammen!']
let turn=0,moving=false,fromKeys=false
function finishMove(){
  if(!moving)return
  moving=false;duel.pause()
  promptLine.textContent=questions[turn];feedback.textContent=responses[turn]
  moves.forEach(b=>b.disabled=turn===3)
  again.hidden=turn!==3
  if(fromKeys)(turn===3?again:moves[0]).focus({preventScroll:true})
}
function monitor(){
  if(!moving)return
  if(duel.currentTime>=[0,2.1,3.54,4.94][turn]||duel.ended)return finishMove()
  requestAnimationFrame(monitor)
}
duel.onended=duel.onerror=finishMove
moves.forEach((b,n)=>b.onclick=event=>{
  fromKeys=event.detail===0
  if(moving||turn>=3)return
  if(n!==[2,0,1][turn]){feedback.textContent=hints[turn];return}
  moving=true;b.classList.add('used');turn++
  moves.forEach(el=>el.disabled=true)
  feedback.textContent=responses[turn]
  if(quiet.matches){
    duel.currentTime=[0,2.1,3.54,4.94][turn]
    finishMove()
  }else duel.play().then(monitor,finishMove)
})
again.onclick=()=>{
  turn=0;duel.currentTime=0;again.hidden=true
  moves.forEach(b=>{b.disabled=false;b.classList.remove('used')})
  promptLine.textContent=questions[0];feedback.textContent=responses[0]
  moves[0].focus({preventScroll:true})
}
