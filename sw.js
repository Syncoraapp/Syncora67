// Serves a video that is stored as 2 MB pieces, waiting for pieces still uploading
const C=2097152,BASE='https://iugikkwzzrmdaotiluxp.supabase.co/storage/v1/object/public/videos/';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),m=u.pathname.match(/\/__v\/([\w-]+)\/(__c[a-z0-9]{8})$/);if(m)e.respondWith(serve(e.request,m[1],m[2],+u.searchParams.get('s'),u.searchParams.get('t')))});
async function serve(req,room,id,size,type){const r=/bytes=(\d+)-(\d*)/.exec(req.headers.get('range')||''),start=r?+r[1]:0;
 if(!size||start>=size)return new Response(null,{status:416});
 const i=Math.floor(start/C),url=BASE+room+'/'+id+'/'+i;
 for(let n=0;n<300;n++){if(req.signal.aborted)break;
  const res=await fetch(n?url+'?t='+Date.now():url).catch(()=>null);
  if(res&&res.ok){const all=await res.arrayBuffer();let part=all.slice(start-i*C);if(r&&r[2])part=part.slice(0,+r[2]-start+1);
   return new Response(part,{status:206,headers:{'Content-Type':type,'Accept-Ranges':'bytes','Content-Length':String(part.byteLength),'Content-Range':`bytes ${start}-${start+part.byteLength-1}/${size}`}})}
  await new Promise(ok=>setTimeout(ok,2000))}
 return new Response(null,{status:504})}
