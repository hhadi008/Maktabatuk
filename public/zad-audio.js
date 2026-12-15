'use strict';
(()=>{
 const get=id=>document.getElementById(id),audio=get('zad-audio'),speed=get('zad-audio-speed'),status=get('zad-audio-status');
 const rates=[0.25,0.5,0.75,1,1.25,1.5,1.75,2],selectedKey='modarassat-sira.zad-ordered-63.selected';
 const key=track=>'modarassat-sira.zad-ordered-63.wird-'+String(track.id).padStart(2,'0');
 const ar=n=>Number(n).toLocaleString('ar-u-nu-arab'),stamp=time=>`${ar(Math.floor(time/60))}:${ar(Math.floor(time%60)).padStart(2,'٠')}`;
 const range=track=>track.endOfVolume?'من الصفحة '+ar(track.startPrintedPage)+' إلى نهاية المجلد الأول':track.startPrintedPage?'من الصفحة '+ar(track.startPrintedPage)+' إلى الصفحة '+ar(track.endPrintedPage):'من بداية الكتاب إلى الصفحة '+ar(track.endPrintedPage);
 get('zad-audio-wird-choice').innerHTML=zadRecordings.map(track=>`<option value="${track.id}">${track.title} · ص ${ar(track.startPrintedPage)}–${ar(track.endPrintedPage)}</option>`).join('');
 get('zad-audio-wird-choice').onchange=event=>{location.hash='#zad-listen-'+event.target.value;};
 function moveWird(delta){const index=zadRecordings.findIndex(track=>track.id===active?.id),next=zadRecordings[index+delta];if(next)location.hash='#zad-listen-'+next.id;}
 get('zad-previous-wird').onclick=()=>moveWird(-1);get('zad-next-wird').onclick=()=>moveWird(1);
 let active=null,stored={},ready=false,lastSave=-10,requestedRate=1,resumePending=false;
 function controls(enabled){get('zad-audio-back').disabled=!enabled;get('zad-audio-forward').disabled=!enabled;}
 function failed(){ready=false;controls(false);status.textContent='';get('zad-audio-error').hidden=false;get('zad-audio-retry').hidden=false;}
 const source=window.createStudyAudioSource(audio,{onLoading:percent=>{controls(false);status.textContent='جارٍ تحميل التسجيل لتمكين التقديم والتأخير'+(percent===null?'…':' · '+ar(percent)+'٪');},onError:failed});
 function loadActive(){if(!active)return;ready=false;resumePending=true;get('zad-audio-error').hidden=true;get('zad-audio-retry').hidden=true;source.load(active.file);}
 get('zad-audio-retry').onclick=()=>{stored=read(key(active))||stored;loadActive();};
 function applyRate(){audio.defaultPlaybackRate=requestedRate;audio.playbackRate=requestedRate;}
 function setRate(value){const rate=Number(value);requestedRate=rates.includes(rate)?rate:1;speed.value=String(requestedRate);applyRate();}
 function read(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch{return null;}}
 function write(k,value){try{localStorage.setItem(k,JSON.stringify(value));}catch{}}
 function save(){if(active&&ready&&!audio.ended&&!audio.seeking)write(key(active),{time:audio.currentTime,rate:requestedRate});}
 function syncLinks(){document.querySelectorAll('[data-zad-wird]').forEach(link=>{const current=Number(link.dataset.zadWird)===active?.id;link.setAttribute('aria-current',current?'true':'false');link.classList.toggle('active',current);});}
 function choose(id){
  const track=zadRecordings.find(item=>item.id===Number(id))||zadRecordings[0];
  if(active?.id===track.id){syncLinks();return;}
  save();ready=false;source.clear();active=track;stored=read(key(track))||{};lastSave=-10;
  setRate(stored.rate);
  get('zad-audio-title').textContent=track.title;get('zad-audio-range').textContent=range(track);
  get('zad-audio-wird-choice').value=track.id;get('zad-audio-source').hidden=!track.pdfUrl;if(track.pdfUrl)get('zad-audio-source').href=track.pdfUrl;else get('zad-audio-source').removeAttribute('href');
  const index=zadRecordings.indexOf(track);get('zad-previous-wird').disabled=index===0;get('zad-next-wird').disabled=index===zadRecordings.length-1;
  get('zad-audio-chapter').textContent=track.chapter;get('zad-audio-chapter').hidden=!track.chapter;
  get('zad-audio-error').hidden=true;status.textContent='';audio.setAttribute('aria-label','زاد المعاد، '+track.title+'، '+range(track));
  loadActive();write(selectedKey,track.id);syncLinks();
 }
 audio.addEventListener('loadedmetadata',()=>{
  if(!active)return;ready=true;controls(true);applyRate();status.textContent='';
  if(resumePending){resumePending=false;if(Number.isFinite(stored.time)&&stored.time>0){audio.currentTime=Math.min(stored.time,Math.max(0,audio.duration-2));status.textContent='استئناف من '+stamp(audio.currentTime);}}
 });
 audio.addEventListener('timeupdate',()=>{if(ready&&Math.abs(audio.currentTime-lastSave)>=5){save();lastSave=audio.currentTime;}});
 audio.addEventListener('ratechange',()=>{const value=audio.playbackRate;if(rates.includes(value)&&value!==requestedRate){requestedRate=value;speed.value=String(value);if(ready)save();else if(active)write(key(active),{time:stored.time||0,rate:requestedRate});}});
 audio.addEventListener('pause',save);window.addEventListener('pagehide',save);
 audio.addEventListener('ended',()=>{if(active)write(key(active),{time:0,rate:requestedRate});status.textContent='اكتمل '+active.title;});
 audio.addEventListener('error',failed);
 audio.addEventListener('playing',()=>{get('zad-audio-error').hidden=true;get('book-audio').pause();});
 function changeRate(){setRate(speed.value);if(ready)save();else if(active)write(key(active),{time:stored.time||0,rate:requestedRate});}
 speed.addEventListener('input',changeRate);speed.addEventListener('change',changeRate);
 for(const event of ['loadeddata','canplay','play','playing'])audio.addEventListener(event,applyRate);
 function seek(delta){if(!ready)return;audio.currentTime=Math.max(0,Math.min(audio.duration,audio.currentTime+delta));save();}
 get('zad-audio-back').onclick=()=>seek(-10);get('zad-audio-forward').onclick=()=>seek(10);
 function fromHash(){const match=location.hash.match(/^#zad-listen-(\d+)$/);if(location.hash==='#zad-listen'||match)choose(match?Number(match[1]):active?.id||read(selectedKey)||1);}
 window.addEventListener('hashchange',fromHash);fromHash();
})();
