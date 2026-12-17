const fresh = (first = "") => ({
  id: Array.from(crypto.getRandomValues(new Uint8Array(20)),b=>b.toString(16).padStart(2,"0")).join(""),
  first,
  display: first,
  nickname: "",
  message:
    "Thank you for making even the trickiest days at work a little brighter. I’m glad we get to solve problems together.\n\nHere’s to more laughs and fewer emergency fixes in 2027!",
  joke: "",
  photo: "",
  accent: "#ffcf79",
  status: "",
  instructions: "",
  programmed: false,
  tested: false,
});
const security={'cache-control':'private, no-store','referrer-policy':'no-referrer','x-robots-tag':'noindex,nofollow','x-content-type-options':'nosniff'}
const json=(data,status=200,headers={})=>Response.json(data,{status,headers:{...security,...headers}})
const valid=id=>typeof id==='string'&&/^[a-f0-9]{40}$/.test(id)
async function api(req,env,path,url){
 const method=req.method
 if(path==='/api/cards'&&(!env.ADMIN_PASSWORD||req.headers.get('authorization')!=='Bearer '+env.ADMIN_PASSWORD))return json(null,401)
 const db=env.DB
 const q=(sql,...args)=>args.length?db.prepare(sql).bind(...args):db.prepare(sql)
 const body=method==='GET'?{}:await req.json().catch(()=>null)
 if(!body||typeof body!=='object')return json(null,400)
 const crew=async()=> (await q("SELECT value FROM settings WHERE name='crew'").first())?.value!==0
 if(path==='/api/card/'){
 const mode=url.searchParams.get('crew')
 return json({card:{...fresh('Alex'),id:''},crew:mode==='on'||(mode!=='off'&&await crew())})
 }
 if(path.startsWith('/api/card/')){
 const id=path.slice(10)
 const row=valid(id)&&await q('SELECT data FROM cards WHERE id=?',id).first()
 return row?json({card:JSON.parse(row.data),crew:await crew()}):json(null,404)
 }
 if(path==='/api/cards'){
 if(method==='POST'&&typeof body.crew==='boolean'){
 await q("INSERT OR REPLACE INTO settings VALUES ('crew',?)",Number(body.crew)).run()
 return json({crew:body.crew})
 }
 if(method==='GET'&&!(await q("SELECT value FROM settings WHERE name='initialized'").first())){
 const cards=['Alex','Sam','Jordan','Taylor','Morgan'].map(fresh)
 await db.batch([...cards.map(card=>q("INSERT INTO cards(id,data) SELECT ?,? WHERE NOT EXISTS(SELECT 1 FROM settings WHERE name='initialized')",card.id,JSON.stringify(card))),q("INSERT OR IGNORE INTO settings VALUES('initialized',1)")])
 }else if(method==='DELETE'&&valid(body.id)){
 await q('DELETE FROM cards WHERE id=?',body.id).run()
 }else if(method==='PUT'){
 const card=fresh()
 for(const k of Object.keys(card))if(k!=='id'&&typeof body[k]===typeof card[k])card[k]=body[k]
 if(!card.first.trim()||card.first.length>32||card.photo&&!/^https:\/\//.test(card.photo))return json(null,400)
 if(body.id){
 if(!valid(body.id))return json(null,400)
 card.id=body.id
 await q('UPDATE cards SET data=? WHERE id=?',JSON.stringify(card),card.id).run()
 }else await q('INSERT INTO cards(id,data) VALUES(?,?)',card.id,JSON.stringify(card)).run()
 }else if(method!=='GET')return json(null,405)
 const rows=await q('SELECT data FROM cards ORDER BY rowid').all()
 return json(rows.results.map(r=>JSON.parse(r.data)),200,{'X-Workshop-Crew':String(await crew())})
 }
 if(path==='/api/leaderboard'&&method==='POST'){
 const {id,score=0}=body
 if(!valid(id)||!Number.isSafeInteger(score)||score<0||score>2147483600||score%100)return json(null,400)
 if(!await q('SELECT id FROM cards WHERE id=?',id).first())return json(null,404)
 if(score)await q('UPDATE cards SET score=? WHERE id=? AND score<?',score,id,score).run()
 const rows=await q("SELECT json_extract(data,'$.first') AS name,score,id=? AS you,rank() OVER (ORDER BY score DESC) AS rank FROM cards WHERE score>0 ORDER BY score DESC,name",id).all()
 return json(rows.results.map(r=>({...r,you:!!r.you})))
 }
 return json(null,404)
}
export default {async fetch(req,env){
 const url=new URL(req.url),path=url.pathname
 if(Object.hasOwn(assets,path)){
 const type=path.endsWith('.css')?'text/css':path.endsWith('.js')?'application/javascript':'image/webp'
 return new Response(Uint8Array.from(atob(assets[path]),ch=>ch.charCodeAt(0)),{headers:{'content-type':type,'cache-control':'public,max-age=3600'}})
 }
 if(path.startsWith('/api/'))return api(req,env,path,url)
 if(path!=='/'&&path!=='/admin'&&!valid(path.slice(1)))return json(null,404)
 if(valid(path.slice(1))&&!await env.DB.prepare('SELECT id FROM cards WHERE id=?').bind(path.slice(1)).first())return json(null,404)
 return new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The Christmas Gift Machine 2026</title><link rel="stylesheet" href="/client.css"><div id="app"></div><script src="/client.js" defer></script></html>',{headers:{...security,'content-type':'text/html;charset=UTF-8'}})
}}
