#!/usr/bin/env python3
"""Prépare les معاجم : textes, index des entrées et recherche. Images des pages : option --pages.

    python3 outils/maajim.py <sources> <sortie> [--pages]

<sources> contient :
- ayn.txt, mufradat.txt, maqayis.txt, nihaya.txt : textes du corpus OpenITI (CC BY-NC-SA 4.0), dépôts OpenITI/0175AH,
  0525AH, 0400AH et 0625AH, versions Shamela0001682, Shamela0023636, Shamela0021710 et Shamela0023691 ;
- ayn-01.pdf à ayn-08.pdf, mufradat-01.pdf, maqayis-01.pdf à maqayis-06.pdf, nihaya-01.pdf à nihaya-05.pdf : scans des
  mêmes éditions, archive.org/details/8_20210413_202104, 1_20240701_20240701_1853, 1_20230321_20230321_1206 et
  NihayaFiGharibHadith.
<sortie> reçoit search/ et pages/, à copier dans public/. outils/donnees/maajim.json est aussi mis à jour.
Dans ces scans, le numéro de la page du fichier est celui qui est imprimé.
"""
import bisect,glob,json,os,re,subprocess,sys,tempfile
from multiprocessing import Pool

WIDTH,HEIGHT,PER_FILE,CHUNK=1055,1590,3,60
BOOKS={'ayn':8,'mufradat':1,'maqayis':6,'nihaya':5}
MARK='\x01[^\x02]*\x02'
WEAK='ءاوي'
# Mots suivis de deux-points qui ne sont pas des entrées du العين.
STOP=set('قال وقال فقال قالت ويقال يقال وقوله قوله وقيل قيل يعني ومنه وفيه وقالوا قالوا وانشد أنشد وأنشد كقوله كقولك وتقول تقول والجميع والجمع الجمع وجمعه والواحد وروي ويروى ويجوز وأما فأما الواحدة ونحوه وغيره وكذلك الخليل الليث زائدة سيبويه وقولهم وقول كقول قولهم يقول ويقول باب الباب مثل نحو أي أما الحاء'.split())

fold=lambda s:re.sub('[أإآؤئٱ]','ء',s).replace('ى','ي')
def loose(head):
    """Même forme pour les lettres faibles et la lettre doublée : قول = قيل, رجج = رج."""
    return re.sub(r'(.)\1+$',r'\1',re.sub('['+WEAK+']','W',fold(head)))
clean=lambda text:re.sub(r'\s+',' ',re.sub(MARK,' ',text)).strip()

def tidy(text):
    """Sans les appels de note, et la référence d'un verset à la suite du verset."""
    return re.sub(r' +([،؛.:])',r'\1',re.sub(r'\n(?=[\[،؛.])',' ',re.sub(r' ?«\d+»','',text)))

def lines(path):
    text=open(path,encoding='utf8').read().split('#META#Header#End#')[1]
    text=re.sub(r' ?ms\d+','',re.sub(r'\n~~',' ',text))
    return re.sub(r'\n?(?:# )?PageV(\d+)P(\d+)',lambda m:' \x01%d:%d\x02'%(int(m[1]),int(m[2])),text).split('\n')

def pages_of(rows):
    """Page où commence chaque ligne. Le repère d'une page est à sa fin."""
    pages=[None]*len(rows);current=None;start=r'(?:# )?[. ]*((?:'+MARK+'[. ]*)+)'
    for i in range(len(rows)-1,-1,-1):
        lead=re.match(start,rows[i]);rest=rows[i][lead.end():] if lead else rows[i]
        found=re.search('\x01(\\d+):(\\d+)\x02',rest)
        if found:current=(int(found[1]),int(found[2]))
        pages[i]=current
        if lead:number=re.findall(r'\d+',lead[1]);current=(int(number[0]),int(number[1]))
    return pages

def shares(head,after,count):
    """Un des mots qui suivent contient les lettres de l'entrée, dans l'ordre."""
    root=re.sub(r'(.)\1',r'\1',re.sub('['+WEAK+']','',fold(head)))
    def inside(word):
        letters=iter(word);return all(letter in letters for letter in root)
    return not root or any(inside(fold(word)) for word in re.findall('[ء-ي]+',after)[:count])

def ayn_heads(rows):
    """العين : « جثم: ... » sous un chapitre qui annonce ses racines."""
    heads=[];roots=set();letters='';long=False
    for i,row in enumerate(rows):
        if row.startswith('### '):
            title=clean(row[4:]).strip('| ')
            if not re.search('باب|حرف',title):continue
            long=bool(re.search('رباعي|خماسي',title)) or long and not re.search('ثنائي|ثلاثي|لفيف|مضاعف|حرف|معهما|مستعمل',title)
            named=re.sub('مستعمل[ء-ي]*|يستعمل[ء-ي]*|مهمل[ء-ي]*|فقط|كلهن|معهما|مهما','',title)
            roots={loose(re.sub('[^ء-ي]','',part)) for part in re.split('[-–،,()]',re.sub(r'^.*?(?=(?:[ء-ي]{1,2} ){1,}[ء-ي]{1,2}\b)','',named))}
            letters=fold(re.sub('[^ء-ي]','',named))+WEAK
            continue
        found=re.match('# (?:[. ]|'+MARK+r')*\[?([ء-ي][ء-ي ]{1,8}?)((?: ?(?:[،,]|(?<= )و(?=[ء-ي]{3})) ?[ء-ي ]{2,8}?)*)\]?(?: ?«\d+»)? ?:(.*)',row)
        if not found:continue
        names=[name.replace(' ','') for name in [found[1]]+re.split('[،,]',re.sub('(^| )و(?=[ء-ي]{3})','،',found[2])) if name.strip()]
        head=names[0]
        second=re.match(' *([ء-ي]{3,5}) ?:',found[3])
        if second and second[1] not in STOP and loose(second[1]) in roots:names.append(second[1])
        if head in STOP or len(head)>7:continue
        after=clean(found[3])+' '+(clean(rows[i+1][2:]) if i+1<len(rows) else '')
        if loose(head) in roots or long and len(head)>=4 and not re.match('وال|فال|ال|بال|كال',head) and shares(head,after,10) or 2<=len(head)<=4 and head[0] not in 'وف' and shares(head,after,6) and all(letter in letters for letter in fold(head)):
            heads.append((names,i))
    return heads

def titled_heads(rows):
    """المفردات et مقاييس اللغة : chaque entrée a son titre."""
    heads=[]
    for i,row in enumerate(rows):
        if not row.startswith('### '):continue
        title=clean(row[4:]).strip('| ')
        if re.search(r'كتاب|باب|جاء|\d|\$',title):continue
        name=re.sub('[^ء-ي ]','',re.sub(r'\\ ?أ','',title)).strip()
        if all(len(part)<=3 for part in name.split()) and len(name.replace(' ',''))<=5:name=name.replace(' ','')
        if len(name)<2 or ' ' in name:continue
        place=i
        # Certains titres sont placés trop tôt : l'entrée commence où le mot est répété.
        for k in range(i+1,min(i+7,len(rows))):
            if clean(re.sub('^# ','',rows[k])).strip('() :')==name:place=k;break
            if rows[k].startswith('### '):break
        heads.append(([name],place))
    return heads

def nihaya_rows(rows):
    """النهاية : un titre par entrée. Le texte source prend aussi pour titres des bouts de phrase, à remettre en place."""
    words={word for row in rows for word in re.findall('[ء-ي]+',row)}
    unnamed=iter(['(آمين)','(ترة)']);result=[];glue=False
    def join(before,after):
        left=re.search('[ء-ي]+$',before);right=re.match('[ء-ي]+',after)
        if not left or not right:return before+' '+after
        whole=left[0]+right[0] in words;apart=left[0] in words and right[0] in words and min(len(left[0]),len(right[0]))>1 and not re.fullmatch('[وفبك]?ال[أإمت]?|الاست|و[اإت]',left[0])
        return before+(' ' if apart and not whole else '')+after
    for row in rows:
        # Signatures des cahiers : « (5- النهاية- 1) ».
        row=re.sub(r' ?\(\d+- ?النهاية ?- ?\d\)|(?<=^# )النهاية ?-? \d(?!\d)','',row)
        if not row.startswith('### '):
            text=re.sub('^# ','',row)
            if glue:
                glue=False
                result[-1]+=text if result[-1][-1:]==' ' else ('' if re.search('[ء-ي]$',result[-1]) and re.match('[ء-ي]',text) else ' ')+text
                continue
            named=re.match(r'# ((?:'+MARK+r'| )*)(\([ء-ي]{3,6}\))(?! بالصاد)(.*)',row)
            if named:
                result.append('### | '+named[1]+named[2])
                if clean(named[3]):result.append('# '+named[3].strip(' -'))
            elif not re.fullmatch(r'# (?:\(\)|(?:«\d+» ?)?\)?)\s*',row):result.append(row)
            continue
        raw=re.sub(r'^### [|$] ?','',row);title=clean(raw);glue=False
        if title=='()':result.append('### | '+next(unnamed))
        elif re.match(r'### \|PARATEXT',row):result.append('### |')
        elif re.match(r'\(?(?:باب ال|حرف ال|مقدمة)',title):result.append('### | '+raw.strip('() '))
        elif re.match(r'\((?!ه\))',title):result.append('### | '+raw.strip()+('' if ')' in raw else ')'))
        elif not title or re.fullmatch(r'\d+-',title):continue
        else:result[-1]=join(result[-1],raw);glue=True
    return result

def nihaya_heads(rows):
    found=((i,re.fullmatch(r'\(([ء-ي ]+)\)',clean(row[5:]))) for i,row in enumerate(rows) if row.startswith('### |'))
    return [([name[1].strip()],i) for i,name in found if name]

def entries(book,rows,pages):
    if book=='ayn':heads=ayn_heads(rows)
    elif book=='nihaya':heads=nihaya_heads(rows)
    else:
        first=next(i for i,row in enumerate(rows) if row.startswith('### ') and re.search(r'\| ?\[?كتاب (الألف|الهمزة)',row))
        heads=[head for head in titled_heads(rows) if head[1]>first]
    if book=='mufradat':
        last=next(i for i,row in enumerate(rows) if 'مقدمة للفهارس' in row);heads=[head for head in heads if head[1]<last]
    limits=sorted({i for _,i in heads}|{i for i,row in enumerate(rows) if row.startswith('### ') and re.search(r'باب|حرف|كتاب|فهارس|^### \|$',row)}|{len(rows)})
    result=[]
    for names,i in sorted(heads,key=lambda head:head[1]):
        text='\n'.join(filter(None,(clean(re.sub(r'^(# |### \|+ ?)','',row)) for row in rows[i:limits[bisect.bisect_right(limits,i)]])))
        text=tidy(text).lstrip('. ')
        first,_,rest=text.partition('\n')
        if book!='ayn' and first.strip('() :')in names:text=rest
        if book=='nihaya':text=re.sub(r'^(?:\('+names[0]+r'\))?[\s-]*','',text)
        names=[re.sub('^و?ال(?=[ء-ي]{4})','',name) for name in names]
        result.append((list(dict.fromkeys(names)),pages[i],text.strip()))
    return result

def sections(book,rows,pages,counts):
    """Les lettres, volume par volume."""
    found=[]
    for i,row in enumerate(rows):
        if not row.startswith('### '):continue
        title=clean(row[4:]).strip('|[] ')
        named=re.fullmatch('حرف [ء-ي]+|باب (?:الذال|الثاء|الراء|اللام|النون|الفاء|الباء|الميم)|باب الحروف المعتلة.*' if book=='ayn' else 'مقدمة المؤلف|حرف [ء-ي]+(?: المعجمة)?' if book=='nihaya' else 'كتاب [ء-ي]+|مقدمة المحقق|المقدمة',title)
        if named:found.append((re.sub('^باب (?!الحروف)','حرف ',re.sub(r' \(.*','',title)),*pages[i]))
    # Les index généraux de النهاية, en fin de dernier volume, ne sont pas dans le texte.
    if book=='nihaya':found.append(('الفهارس العامة',5,305))
    result={}
    for volume in range(1,BOOKS[book]+1):
        rows_=[(title,page) for title,v,page in found if v==volume]
        if not rows_ or rows_[0][1]>9:rows_.insert(0,('مقدمة' if volume==1 else 'تتمة '+next(title for title,v,_ in reversed(found) if v<volume),1))
        else:rows_[0]=(rows_[0][0],1)
        result[volume]=[{'title':title,'page':page,'end':max(page,rows_[k+1][1]-1) if k+1<len(rows_) else counts[volume]} for k,(title,page) in enumerate(rows_)]
    return result

def texts(sources,out,counts):
    data={'width':WIDTH,'height':HEIGHT,'perFile':PER_FILE,'books':{}};index={}
    write=lambda path,value:(os.makedirs(os.path.dirname(path),exist_ok=True),open(path,'w',encoding='utf8').write(json.dumps(value,ensure_ascii=False,separators=(',',':'))))
    for book,volumes in BOOKS.items():
        rows=lines(f'{sources}/{book}.txt')
        if book=='nihaya':rows=nihaya_rows(rows)
        pages=pages_of(rows);found=entries(book,rows,pages)
        index[book]=[['،'.join(names),volume,page] for names,(volume,page),_ in found]
        for k in range(0,len(found),CHUNK):write(f'{out}/search/maajim/{book}/{k//CHUNK}.json',[text for _,_,text in found[k:k+CHUNK]])
        # Texte de chaque page, pour la recherche dans tout le texte et celle du lecteur.
        by_page={};current=''
        for part in re.split('(\x01\\d+:\\d+\x02)','\n'.join(re.sub(r'^(# |### \|+ ?)','',row) for row in rows)):
            place=re.fullmatch('\x01(\\d+):(\\d+)\x02',part)
            if not place:current+=part;continue
            text=tidy(re.sub(r' *\n *','\n',re.sub(r'^[\s.]+','',current)).strip());current=''
            volume,page=int(place[1]),int(place[2])
            # L'introduction de المفردات n'a pas la même pagination dans le texte et dans le scan.
            if book=='mufradat' and page<39:page=page-6 if 7<=page<=30 else page-2 if 31<=page<=37 else 0
            if volume and page:by_page.setdefault(volume,{})[page]=text
        write(f'{out}/search/maajim/{book}/pages.json',[[volume,page,text] for volume in sorted(by_page) for page,text in sorted(by_page[volume].items()) if text])
        for volume in range(1,volumes+1):
            count=counts[f'{book}-{volume}']
            write(f'{out}/search/{book}-{volume}/index.json',{'version':1,'book':book,'volume':str(volume),'source':'openiti','totalPages':count,'pages':[{'page':page,'printedPage':page,'group':1,'text':by_page[volume].get(page,'')} for page in range(1,count+1)]})
        data['books'][book]=[{'count':counts[f'{book}-{volume}'],'sections':rows_} for volume,rows_ in sections(book,rows,pages,{v:counts[f'{book}-{v}'] for v in range(1,volumes+1)}).items()]
        print(book,len(found),'entrées')
    write(f'{out}/search/maajim/index.json',{'chunk':CHUNK,'books':index})
    write(os.path.join(os.path.dirname(os.path.abspath(__file__)),'donnees','maajim.json'),data)

def draw(job):
    from PIL import Image
    source,folder,first,count=job;last=min(first+PER_FILE-1,count);target=f'{folder}/{first}-{last}.webp'
    if os.path.exists(target):return
    with tempfile.TemporaryDirectory() as temporary:
        subprocess.run(['pdftoppm','-gray','-r','300','-f',str(first),'-l',str(last),source,temporary+'/p'],check=True,stderr=subprocess.DEVNULL)
        sheet=Image.new('L',(WIDTH,HEIGHT*(last-first+1)),255)
        for k,file in enumerate(sorted(glob.glob(temporary+'/p*'))):
            page=Image.open(file);page.thumbnail((WIDTH,HEIGHT),Image.LANCZOS)
            sheet.paste(page,((WIDTH-page.width)//2,k*HEIGHT+(HEIGHT-page.height)//2))
        # Quatre gris sans perte : plus net et deux fois plus léger que la compression habituelle.
        sheet.point(lambda value:round(value/85)*85).save(target+'.tmp','WEBP',lossless=True,quality=60,method=4);os.rename(target+'.tmp',target)

def main():
    sources,out=sys.argv[1:3];jobs=[];counts={}
    for book,volumes in BOOKS.items():
        for volume in range(1,volumes+1):
            pdf=f'{sources}/{book}-{volume:02d}.pdf'
            count=counts[f'{book}-{volume}']=int(re.search(r'Pages:\s+(\d+)',subprocess.run(['pdfinfo',pdf],capture_output=True,text=True,check=True).stdout)[1])
            folder=f'{out}/pages/{book}{"-"+str(volume) if volumes>1 else ""}-atlas'
            jobs+=[(pdf,folder,first,count) for first in range(1,count+1,PER_FILE)]
    texts(sources,out,counts)
    if '--pages' in sys.argv:
        for folder in {job[1] for job in jobs}:os.makedirs(folder,exist_ok=True)
        with Pool() as pool:pool.map(draw,jobs,4)

if __name__=='__main__':main()
