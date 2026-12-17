import {createRoot} from 'react-dom/client'
import Home from '../pages/index'
import Admin from '../pages/admin'
import "@fontsource/great-vibes/latin-400.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-800.css";
import "../style.css";
const root=createRoot(document.getElementById('app')!)
async function boot(){
 if(location.pathname==='/admin')return root.render(<Admin/>)
 const r=await fetch('/api/card'+location.pathname+location.search)
 if(!r.ok)throw Error()
 const data=await r.json()
 root.render(<Home {...data}/>)
}
boot().catch(()=>root.render(<p>Card unavailable. Check the link or try again later.</p>))
