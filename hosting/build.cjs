const fs=require('fs'),esbuild=require('esbuild')
async function build(){const {outputFiles}=await esbuild.build({entryPoints:['hosting/main.tsx'],bundle:true,plugins:[{name:'server',setup(b){b.onResolve({filter:/store$/},()=>({path:'server',namespace:'stub'}));b.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:'export const fresh=null,crewEnabled=null'}))}}],write:false,outfile:'client.js',minify:true,jsx:'automatic',loader:{'.woff':'dataurl','.woff2':'dataurl'},external:['/*.webp'],define:{'process.env.NODE_ENV':'"production"'},alias:{'next/dynamic':'./hosting/dynamic.js'}})
const assets={}
for(const f of outputFiles)assets['/'+f.path.split('/').pop()]=Buffer.from(f.contents).toString('base64')
for(const f of fs.readdirSync('public'))assets['/'+f]=fs.readFileSync('public/'+f).toString('base64')
fs.mkdirSync('dist/server',{recursive:true});fs.mkdirSync('dist/.openai',{recursive:true})
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
fs.writeFileSync('dist/server/index.js','const assets='+JSON.stringify(assets)+';\n'+fs.readFileSync('hosting/worker.js','utf8'))
} build()
