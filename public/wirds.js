'use strict';
// Wirds of each book, for the Today page. Pages use the numbering of the app's reader.
// Recordings come from the same data files as the players, so a new recording shows here by itself.
// Needs zad-recordings.js, badriyun-audio-data.js and zad2-audio-data.js before it.
(()=>{
 const ordinals=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر','الثالث عشر','الرابع عشر','الخامس عشر','السادس عشر','السابع عشر','الثامن عشر','التاسع عشر','العشرون','الحادي والعشرون','الثاني والعشرون','الثالث والعشرون'];
 // [first page, last page, recording number, seconds]
 const sira=[[5,33,1,3101],[34,61],[62,91],[92,116,2,2074],[117,152,3,3235],[153,183,4,2965],[184,211,5,2787],[212,243,6,3057],[244,271,7,2632],[272,303,8,3185],[304,326,9,2034],[327,353,10,2620],[354,384,11,2808],[385,450,12,2741]];
 // First and last page, then the printed numbers where the blank pages between two wirds change them.
 const badriyun=[[1,29,1,34],[30,60,35,66],[61,89],[90,120],[121,150],[151,179],[180,208],[209,237],[238,268],[269,298],[299,328],[329,358],[359,375]];
 // بدريون: the scan skips blank pages, so its pages are behind the numbers printed in the book.
 const printedBadriyun=page=>page+(page>=30?6:page>=16?4:page>=10?3:page>=3?2:0);
 const shelfTracks=id=>window.shelfAudioBooks?.[id]?.tracks||[];
 const wird=(start,end,index,track,seconds)=>({number:index+1,title:'الورد '+ordinals[index],start,end,track:track||null,seconds:seconds||0});
 window.maktabatukWirds={
  sira:{study:'al-mukhtasar',listen:'./#listen-',wirds:sira.map(([start,end,track,seconds],index)=>wird(start,end,index,track,seconds))},
  zad:{study:'zad-el-maad',listen:'./#zad-listen-',wirds:zadRecordings.map((track,index)=>wird(track.startPrintedPage,track.endPrintedPage,index,track.id,track.durationSeconds))},
  badriyun:{study:'badriyoun',printed:printedBadriyun,listen:'./#badriyun-listen-',wirds:badriyun.map(([start,end,from=printedBadriyun(start),to=printedBadriyun(end)],index)=>{const track=shelfTracks('badriyun').find(item=>item.id===index+1);return {...wird(start,end,index,track?.id,track?.durationSeconds),from,to};})},
  zad2:{listen:'./#zad2-listen-',wirds:shelfTracks('zad2').map((track,index)=>wird(track.page,track.readingEndPage,index,track.id,track.durationSeconds))}
 };
})();
