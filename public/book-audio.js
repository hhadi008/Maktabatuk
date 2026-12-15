'use strict';
(()=>{
 const get=id=>document.getElementById(id),audio=get('book-audio'),speed=get('audio-speed'),status=get('audio-status');
 const ar=n=>Number(n).toLocaleString('ar-u-nu-arab'),stamp=time=>`${ar(Math.floor(time/60))}:${ar(Math.floor(time%60)).padStart(2,'٠')}`;
 const range=track=>`من الصفحة ${ar(track.startPrintedPage)} إلى الصفحة ${ar(track.endPrintedPage)}`;
 const key=track=>'modarassat-sira.book-audio.'+String(track.id).padStart(2,'0');
 const validRates=[0.25,0.5,0.75,1,1.25,1.5,1.75,2];let active=null,stored={},ready=false,lastSave=-10,requestedRate=1,sourceLoaded=false,resumePending=false;
 function controls(enabled){get('audio-back').disabled=!enabled;get('audio-forward').disabled=!enabled;}
 function failed(){ready=false;sourceLoaded=false;controls(false);status.textContent='';get('book-audio-error').hidden=false;get('book-audio-retry').hidden=false;}
 const source=window.createStudyAudioSource(audio,{onLoading:percent=>{controls(false);status.textContent='جارٍ تحميل التسجيل لتمكين التقديم والتأخير'+(percent===null?'…':' · '+ar(percent)+'٪');},onError:failed});
 function loadActive(){if(!active||sourceLoaded||!/^#listen(?:-\d+)?$/.test(location.hash))return;sourceLoaded=true;resumePending=true;get('book-audio-error').hidden=true;get('book-audio-retry').hidden=true;source.load(active.file);}
 get('book-audio-retry').onclick=()=>{stored=read(key(active))||stored;ready=false;sourceLoaded=false;loadActive();};
 function applyRate(){audio.defaultPlaybackRate=requestedRate;audio.playbackRate=requestedRate;}
 function setRate(value){const rate=Number(value);requestedRate=validRates.includes(rate)?rate:1;speed.value=String(requestedRate);applyRate();}
 function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch{}}
 function read(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch{return null;}}
 function save(){if(active&&ready&&!audio.ended&&!audio.seeking)write(key(active),{time:audio.currentTime,rate:requestedRate});}
 function choose(id){
  const track=bookRecordings.find(t=>t.id===Number(id));if(!track)return;if(active?.id===track.id){loadActive();return;}
  save();ready=false;sourceLoaded=false;source.clear();active=track;lastSave=-10;stored=read(key(track))||{};
  const rate=validRates.includes(Number(stored.rate))?Number(stored.rate):1;
  setRate(rate);
  status.textContent='';get('book-audio-error').hidden=true;
  get('selected-wird-label').textContent=`${track.title} · ${stamp(track.durationSeconds)} · ${range(track)}`;
  audio.setAttribute('aria-label',`قراءة الكتاب، ${track.title}`);loadActive();
  write('modarassat-sira.book-audio.selected',track.id);
  document.querySelectorAll('[data-wird]').forEach(link=>link.setAttribute('aria-current',Number(link.dataset.wird)===track.id?'true':'false'));
 }
 audio.addEventListener('loadedmetadata',()=>{
  if(!active)return;ready=true;controls(true);status.textContent='';
  if(resumePending){resumePending=false;if(Number.isFinite(stored.time)&&stored.time>0){audio.currentTime=Math.min(stored.time,Math.max(0,audio.duration-2));status.textContent=`استئناف من ${stamp(audio.currentTime)}`;}}
  applyRate();
 });
 audio.addEventListener('timeupdate',()=>{if(ready&&Math.abs(audio.currentTime-lastSave)>=5){save();lastSave=audio.currentTime;}});
 audio.addEventListener('ratechange',()=>{const value=audio.playbackRate;if(validRates.includes(value)&&value!==requestedRate){requestedRate=value;speed.value=String(value);if(ready)save();else if(active)write(key(active),{time:stored.time||0,rate:requestedRate});}});
 audio.addEventListener('pause',save);
 audio.addEventListener('ended',()=>{if(active)write(key(active),{time:0,rate:requestedRate});status.textContent='اكتمل الورد';});
 window.addEventListener('pagehide',save);
 function changeRate(){setRate(speed.value);if(ready)save();else if(active)write(key(active),{time:stored.time||0,rate:requestedRate});}
 speed.addEventListener('input',changeRate);speed.addEventListener('change',changeRate);
 // Reapply the user's choice when mobile media pipelines load or resume.
 for(const event of ['loadeddata','canplay','play','playing'])audio.addEventListener(event,applyRate);
 const seek=delta=>{if(!ready)return;audio.currentTime=Math.max(0,Math.min(Number.isFinite(audio.duration)?audio.duration:active.durationSeconds,audio.currentTime+delta));save();};
 get('audio-back').onclick=()=>seek(-10);get('audio-forward').onclick=()=>seek(10);
 audio.addEventListener('error',failed);
 function fromHash(){const m=location.hash.match(/^#listen-(\d+)$/);if(m)choose(m[1]);else if(location.hash==='#listen')loadActive();}
 window.addEventListener('hashchange',fromHash);
 const initial=location.hash.match(/^#listen-(\d+)$/);choose(initial?initial[1]:read('modarassat-sira.book-audio.selected')||1);
})();
