(() => {
 const button=document.getElementById('install-app'),help=document.getElementById('install-help'),close=document.getElementById('close-install-help');
 let pendingPrompt=null;
 const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 button.hidden=standalone();
 function hideHelp(){help.hidden=true;button.setAttribute('aria-expanded','false');button.focus();}
 function showHelp(){help.hidden=false;button.setAttribute('aria-expanded','true');help.focus();help.scrollIntoView({block:'nearest'});}
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();pendingPrompt=event;if(!standalone())button.hidden=false;});
 window.addEventListener('appinstalled',()=>{pendingPrompt=null;button.hidden=true;help.hidden=true;button.setAttribute('aria-expanded','false');});
 button.addEventListener('click',async()=>{
  if(pendingPrompt){const prompt=pendingPrompt;pendingPrompt=null;try{await prompt.prompt();const choice=await prompt.userChoice;if(choice.outcome==='accepted')button.hidden=true;}catch{showHelp();}}
  else if(help.hidden)showHelp();else hideHelp();
 });
 close.addEventListener('click',hideHelp);
 help.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();hideHelp();}});
 if('serviceWorker' in navigator)window.addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});});
})();
