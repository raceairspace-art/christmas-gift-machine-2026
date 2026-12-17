import {useLayoutEffect,useRef} from 'react'

export default function Handoff({name,finish}:{name:string,finish:()=>void}){
 const scene=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
   const root=scene.current!
   const pass=root.parentElement!.querySelector<HTMLElement>('.ticket')!
   const red=root.querySelector<HTMLElement>('.redPass')!
   const html=document.documentElement
   const overflow=html.style.overflow
   html.style.overflow='hidden'
   const measure=()=>{
     const target=pass.getBoundingClientRect()
     const size=root.querySelector<HTMLElement>('.portrait')!.offsetWidth
     pass.style.setProperty('--fromY',innerHeight*.46+size*.233-target.top-target.height/2+'px')
     pass.style.setProperty('--fromX', String(red.offsetWidth/target.width))
     pass.style.setProperty('--fromH', String(red.offsetHeight/target.height))
   }
   measure()
   const timeout=setTimeout(finish,4800)
   const end=()=>finish()
   window.addEventListener('orientationchange',end)
   return ()=>{clearTimeout(timeout);html.style.overflow=overflow;window.removeEventListener('orientationchange',end)}
 },[])
 return <div ref={scene} className="handoff">
  <div className="backdrop" aria-hidden>
   <div className="portrait">
    <div className="host"/>
    <div className="reach">
     <div className="hand"/>
     <div className="redPass">
       <span>AREA15</span>
       <b>✦　 ACCESS LEVEL 2　 ✦</b>
       <em style={{fontSize:Math.min(7.3,85/Math.max(name.length,1))+'cqw'}}>{name}</em>
     </div>
     <div className="thumb"/>
    </div>
   </div>
  </div>
  <button onClick={finish}>Show gold ticket →</button>
 </div>
}
