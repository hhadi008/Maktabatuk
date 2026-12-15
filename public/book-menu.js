'use strict';
(()=>{
 const catalogue=window.maktabatukCatalogue;if(!catalogue?.navigation?.length)return;
 const ids=['book-choice','mobile-book-choice','reader-book-choice'],selects=ids.map(id=>document.getElementById(id)).filter(Boolean);if(!selects.length)return;
 const entries=catalogue.navigation,byKey=new Map(entries.map(entry=>[entry.key,entry])),localBooks=new Set(['sira','zad','shamael']),indexReader=!!document.getElementById('book-choice');
 function ordered(category){const items=entries.filter(entry=>entry.category===category);return category==='academy'?catalogue.academySections.flatMap(section=>section.covers.flatMap(cover=>items.filter(entry=>entry.cover===cover))):items;}
 function populate(select){const fragment=document.createDocumentFragment();for(const category of ['sira','academy','books']){const items=ordered(category);if(!items.length)continue;const group=document.createElement('optgroup');group.label=catalogue.categories[category];for(const entry of items)group.append(new Option(entry.title,entry.key));fragment.append(group);}select.replaceChildren(fragment);}
 function currentKey(){const params=new URLSearchParams(location.search),book=params.get('book'),volume=params.get('volume')||'1';if(book==='hisham')return volume==='5'?'hisham-index':'hisham-'+volume;if(book==='rawd')return 'rawd-'+volume;if(book)return book;return location.hash.startsWith('#zad')?'zad':location.hash.startsWith('#shamael')?'shamael':'sira';}
 function sync(){const key=currentKey();if(!byKey.has(key))return;for(const select of selects)if(select.value!==key)select.value=key;}
 for(const select of selects){populate(select);select.addEventListener('change',event=>{const entry=byKey.get(select.value);if(!entry)return;if(indexReader&&localBooks.has(entry.key))return;event.preventDefault();event.stopImmediatePropagation();location.assign(entry.read);},true);}
 for(const event of ['hashchange','popstate','shelf:page'])window.addEventListener(event,sync);sync();
})();
