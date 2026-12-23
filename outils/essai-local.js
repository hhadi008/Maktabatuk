'use strict';
// Essaie le site sur cet ordinateur, sans rien mettre en ligne : node outils/essai-local.js [dossier des médias]
// Le dossier des médias est un autre dossier public/ qui contient pages/, audio/, books/ et search/. Il est seulement lu.
const http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const site=path.join(__dirname,'..','public'),media=process.argv[2]?path.resolve(process.argv[2]):site,port=Number(process.env.PORT)||8780;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.ttf':'font/ttf','.mp3':'audio/mpeg','.pdf':'application/pdf'};
// Même politique de sécurité qu'en ligne, sans le passage forcé en HTTPS.
const policy=fs.readFileSync(path.join(site,'_headers'),'utf8').match(/Content-Security-Policy: (.*)/)[1].trim().replace('; upgrade-insecure-requests','');
function find(name){
 // Les médias du site d'essai passent avant : un livre pas encore en ligne, avec son index de recherche.
 for(const root of /^\/(pages|audio|books|search)\//.test(name)?[site,media]:[site])for(const candidate of [name.endsWith('/')?name+'index.html':name,name+'.html']){
  const file=path.join(root,candidate);
  if(file.startsWith(root+path.sep)&&fs.existsSync(file)&&fs.statSync(file).isFile())return file;
 }
 return null;
}
const server=http.createServer((request,response)=>{
 let file=null;
 try{file=find(decodeURIComponent(new URL(request.url,'http://localhost').pathname));}catch{}
 if(!file){response.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});response.end('Introuvable');return;}
 response.writeHead(200,{'Content-Type':types[path.extname(file).toLowerCase()]||'application/octet-stream','Content-Length':fs.statSync(file).size,'Cache-Control':'no-store','Content-Security-Policy':policy,'X-Content-Type-Options':'nosniff'});
 if(request.method==='HEAD'){response.end();return;}
 fs.createReadStream(file).on('error',()=>response.destroy()).pipe(response);
});
const address='http://localhost:'+port+'/';
function open(){if(process.platform==='win32'&&!process.env.NO_OPEN)spawn('explorer.exe',[address],{detached:true,stdio:'ignore'}).unref();}
server.on('error',error=>{
 if(error.code!=='EADDRINUSE')throw error;
 console.log('Déjà lancé : '+address);open();
});
// Visible seulement depuis cet ordinateur.
server.listen(port,'localhost',()=>{console.log('Essai de Maktabatuk : '+address+'\nLaisse cette fenêtre ouverte. Ferme-la pour arrêter.');open();});
