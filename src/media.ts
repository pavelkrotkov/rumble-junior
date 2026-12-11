import type { Film } from './data'
export interface Controls { pause():void; play():void; destroy():void }
export function playFilm(host:HTMLElement,v:Film,active:()=>boolean,time:(n:number)=>void,end:()=>void):Controls {
  const fail=()=>{host.replaceChildren();const image=document.createElement('img');image.src=v.fallback;image.alt='Practice station diagram'
    const p=document.createElement('p');p.textContent='Coach takes over. Demonstrate once, then press Next.';host.append(image,p)}
  if(v.kind==='youtube'){
    const frame=document.createElement('iframe')
    const url=new URL('https://www.youtube.com/embed/'+encodeURIComponent(v.src))
    Object.entries({start:v.start,end:v.end,enablejsapi:1,autoplay:active()?1:0,origin:location.origin}).forEach(([k,val])=>url.searchParams.set(k,String(val)))
    frame.src=url.href;frame.title=v.title;frame.allow='autoplay; fullscreen';host.append(frame)
    const post=(msg:object)=>frame.contentWindow?.postMessage(JSON.stringify(msg),url.origin)
    const command=(func:string,args:unknown[]=[])=>post({event:'command',func,args})
    const listen=(ev:MessageEvent)=>{if(ev.origin!==url.origin||ev.source!==frame.contentWindow)return
      try {const d=JSON.parse(ev.data)
        if(d.event==='onReady'){command('addEventListener',['onStateChange']);command('addEventListener',['onError']);if(active())command('playVideo')}
        if(d.event==='onError')fail()
        if(d.event==='onStateChange'&&d.info===0&&active())end()
        if(typeof d.info?.currentTime==='number')time(d.info.currentTime-v.start)
      }catch{/* Ignore unrelated messages. */}}
    const hello=setInterval(()=>post({event:'listening',id:'rj'}),500)
    window.addEventListener('message',listen)
    return {pause:()=>command('pauseVideo'),play:()=>command('playVideo'),destroy:()=>{clearInterval(hello);window.removeEventListener('message',listen);frame.remove()}}
  }
  const el=document.createElement('video');el.muted=true;el.playsInline=true;el.controls=true
  el.src=v.src;el.onloadedmetadata=()=>{el.currentTime=v.start}
  el.ontimeupdate=()=>{time(el.currentTime-v.start);if(el.currentTime>=v.end&&active())end()}
  el.onended=()=>{if(active())end()};el.onerror=fail;host.append(el)
  const play=()=>{void el.play().catch(()=>{el.controls=true})}
  if(active())play()
  return {pause:()=>el.pause(),play,destroy:()=>{el.onended=null;el.ontimeupdate=null;el.onerror=null;el.pause();el.remove()}}
}
