'use strict';
// Remembers, on this device, the last page read, the last recording heard and the finished wirds of each book.
(()=>{
 const KEY='maktabatuk.reading-log';
 function all(){try{const log=JSON.parse(localStorage.getItem(KEY));return log&&typeof log==='object'&&!Array.isArray(log)?log:{};}catch{return {};}}
 function update(book,change){try{const log=all();log[book]={...log[book],...change};localStorage.setItem(KEY,JSON.stringify(log));}catch{}}
 const page=(book,number,extra={})=>update(book,{page:number,at:Date.now(),...extra});
 const track=(book,id)=>update(book,{track:id,listenAt:Date.now()});
 const finished=book=>{const done=all()[book]?.done;return Array.isArray(done)?done:[];};
 const finish=(book,wird)=>update(book,{done:[...new Set([...finished(book),wird])]});
 window.maktabatukReadingLog={all,page,track,finished,finish};
})();
