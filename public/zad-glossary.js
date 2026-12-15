'use strict';
(() => {
  const words = {
  "adham": {
    "p": 129,
    "t": "أَدْهَم",
    "k": "وصف لون الفرس",
    "ar": "الأَدْهَمُ: الأَسْوَدُ.",
    "context": "المقصود هنا فرس أسود اللون. واللفظ في هذا الموضع وصف للون، لا اسم علم. يذكر النص أوصافًا للون الفرس. والرسم مثال تعليمي لتوضيح اللون، ولا يثبت الهيئة الدقيقة للفرس المذكور.",
    "img": 0,
    "alt": "رسم توضيحي لفرس أسود ذي علامات بيضاء",
    "dictionary": {
      "root": "دهم",
      "url": "https://www.dohadictionary.org/dictionary/%D8%A3%D8%AF%D9%87%D9%85"
    }
  },
  "aghar": {
    "p": 129,
    "t": "أَغَرّ",
    "k": "وصف علامة في الفرس",
    "ar": "الأَغَرُّ مِنَ الأَفْرَاسِ: ذُو غُرَّةٍ فِي جَبْهَتِهِ.",
    "context": "أي فرس في جبهته علامة بيضاء. نختار معنى اللفظ في وصف الخيل، لا معانيه الأخرى مثل السيادة أو الشهرة. هذه صفة للفرس وليست اسمًا له. والرسم يوضح مثالًا للعلامة البيضاء، ولا يثبت شكلها أو حجمها في الفرس المذكور.",
    "img": 0,
    "alt": "رسم لفرس تظهر على جبهته علامة فاتحة",
    "dictionary": {
      "root": "غرر",
      "url": "https://www.dohadictionary.org/dictionary/%D8%A3%D8%BA%D8%B1"
    }
  },
  "muhajjal": {
    "p": 129,
    "t": "مُحَجَّل",
    "k": "وصف علامة في الفرس",
    "ar": "فَرَسٌ في قَوائِمِهِ بَياضٌ يُسَمَّى التَّحْجِيلَ.",
    "context": "ورد في النص مع عبارة «طلق اليمين»، وهي قيد في الوصف يحتاج إلى بيان مستقل. فلا يُستدل بالرسم على توزيع البياض في قوائم الفرس المذكور.",
    "img": 0,
    "alt": "رسم لفرس أسود يظهر البياض في أسفل قوائمه"
  },
  "saddle": {
    "p": 130,
    "t": "سَرْج",
    "k": "أداة للركوب",
    "ar": "سَرْجُ الدَّابَّةِ: رَحْلُهَا.",
    "context": "وللتوضيح: ما يوضع على ظهر الدابة ليجلس عليه الراكب. هذا تبسيط تعليمي للمعنى، وليس نص التعريف المعجمي. المقصود بعبارة «دفتا سرجه» جانبا السرج. وهذا رسم لسرج عام، وليس إعادة بناء موثَّقة للسرج المذكور في الكتاب.",
    "img": 1,
    "alt": "رسم توضيحي لسرج جلدي عام",
    "dictionary": {
      "root": "سرج",
      "url": "https://www.dohadictionary.org/dictionary/%D8%B3%D8%B1%D8%AC"
    }
  },
  "fiber": {
    "p": 130,
    "t": "لِيف",
    "k": "مادة نباتية",
    "ar": "اللِّيفُ: قِشْرُ النَّخْلَةِ المُجَاوِرُ لِأُصُولِ السَّعَفِ.",
    "context": "أي المادة الليفية التي تكون عند قواعد سعف النخلة. والمقصود هنا هذا المعنى، لا المعاني الحديثة لكلمة الألياف. في قوله «وكان دفتا سرجه من ليف» بيان للمادة التي صُنع منها جانبا السرج.",
    "img": 3,
    "alt": "رسم لحزمة من ليف النخل وقطعة حبل",
    "dictionary": {
      "root": "ليف",
      "url": "https://www.dohadictionary.org/dictionary/%D9%84%D9%8A%D9%81"
    }
  },
  "mule": {
    "p": 130,
    "t": "بَغْلَة",
    "k": "حيوان",
    "ar": "أُنْثى البَغْلِ، وهو حيوانٌ يَنتُجُ عادةً من تزاوج الحمار والفرس.",
    "context": "يذكر الكتاب البغال ضمن الدواب. ويساعد الرسم على التعرّف إلى نوع الحيوان، ولا يحدد مظهر بغلة بعينها في ذلك العصر.",
    "img": 2,
    "alt": "رسم توضيحي لبغلة رمادية طويلة الأذنين"
  },
  "duldul": {
    "p": 130,
    "t": "دُلْدُل",
    "k": "اسم عَلَم",
    "ar": "اسْمُ بَغْلَةٍ مَذْكورَةٍ في هذا المَقْطَعِ، وليس اسمًا لنوع مستقل من الحيوانات.",
    "context": "ورد في النص «وكان له من البغال دلدل». والرسم يوضح نوع الدابة فحسب؛ ولا يثبت هيئة دلدل أو لونها الدقيق.",
    "img": 2,
    "alt": "رسم لبغلة عامة للتوضيح، وليس صورة موثقة لدلدل"
  },
  "laqha": {
    "p": 131,
    "t": "لِقْحَة",
    "k": "وصف ناقة",
    "ar": "ناقَةٌ ذاتُ لَبَنٍ.",
    "context": "استُعملت الكلمة هنا عند ذكر عدد من النوق. ووجود الصغير في الرسم يساعد على فهم معنى الإرضاع وإدرار اللبن.",
    "img": 4,
    "alt": "رسم لناقة ذات سنام واحد مع صغيرها"
  },
  "filly": {
    "p": 131,
    "t": "مهرية",
    "k": "وصف ناقة",
    "ar": "ناقة من الإبل المنسوبة إلى مَهْرَة، وليست أنثى صغيرة من الخيل.",
    "context": "هذا هو اللفظ الوارد في المتن. وتذكر الحاشية ٦ رواية أخرى أن اسمها «مهرة»؛ وهي ملاحظة نصية، وليست تفسيرًا لها بأنها من الخيل.",
    "img": 4,
    "alt": "رسم توضيحي عام لناقة، لا يحدد صفات الإبل المهرية",
    "sourceStatus": "قراءة المتن وحاشيته، مع تفسير لغوي من المصباح المنير.",
    "note": {
      "label": "المتن والحاشية · ص ١٣١، الحاشية ٦",
      "text": "للتفسير اللغوي: يذكر الفيومي في مادة «مهر» نسبة الإبل المهرية إلى مهرة، مع اختلاف في كون النسبة إلى البلد أو القبيلة.",
      "url": "https://lib.rafed.net/view.php?b_id=1160&page=290&type=c_fbook",
      "link": "المصدر اللغوي: المصباح المنير، مادة مهر ↗"
    }
  },
  "qaswa": {
    "p": 131,
    "t": "القَصْوَاء",
    "k": "اسم عَلَم",
    "ar": "اسم ناقة ورد في النص، وقيل إنها التي هاجر عليها النبي ﷺ.",
    "context": "يذكر المتن أسماء القصواء والعضباء والجدعاء، ويعرض خلافًا في كونها لناقة واحدة أو أكثر. وهذه أسماء في السياق، فلا يُجعل معناها اللغوي دليلًا على هيئة الناقة.",
    "img": 4,
    "alt": "رسم لناقة بأذنين سليمتين، ولا يُقصد به تصوير القصواء على وجه التوثيق",
    "sourceStatus": "اسم عَلَم؛ شرح بحسب المتن وحاشية التحقيق.",
    "note": {
      "label": "حاشية التحقيق · ص ١٣١، الحاشية ٣",
      "text": "تبيّن الحاشية أن سياق المؤلف يوحي بناقة واحدة، مع ذكر الخلاف في ذلك. فلا نجزم بعدد النوق اعتمادًا على اختلاف الأسماء وحده.",
      "url": "https://mudarassat-sira.app-etude.workers.dev/#zad-page-131",
      "link": "عرض الحاشية في الصفحة الأصلية ↗"
    }
  },
  "adab": {
    "p": 131,
    "t": "عَضْب",
    "k": "لفظ تشرحه الحاشية",
    "ar": "شَقٌّ في الأُذُن.",
    "context": "ورد في النفي: «لم يكن بها عضب ولا جدع». فذكر الكلمة هنا لا يعني إثبات هذا الوصف للناقة.",
    "img": null,
    "alt": "",
    "sourceStatus": "شرح موثّق من حاشية التحقيق، لا من معجم الدوحة.",
    "note": {
      "label": "حاشية التحقيق · ص ١٣١، الحاشية ٢",
      "text": "تشرح الحاشية العضب بأنه شق في الأذن، والجدع بأنه قطع فيها.",
      "url": "https://mudarassat-sira.app-etude.workers.dev/#zad-page-131",
      "link": "عرض الحاشية في الصفحة الأصلية ↗"
    }
  },
  "jad": {
    "p": 131,
    "t": "جَدْع",
    "k": "لفظ تشرحه الحاشية",
    "ar": "قَطْعٌ في الأُذُن.",
    "context": "يميّز التعليق بين الشق والقطع. والمتن ينفي هذا الوصف في الجملة التي نقرأها.",
    "img": null,
    "alt": "",
    "sourceStatus": "شرح موثّق من حاشية التحقيق، لا من معجم الدوحة.",
    "note": {
      "label": "حاشية التحقيق · ص ١٣١، الحاشية ٢",
      "text": "تشرح الحاشية العضب بأنه شق في الأذن، والجدع بأنه قطع فيها.",
      "url": "https://mudarassat-sira.app-etude.workers.dev/#zad-page-131",
      "link": "عرض الحاشية في الصفحة الأصلية ↗"
    }
  },
  "adba": {
    "p": 131,
    "t": "العَضْبَاء",
    "k": "اسم عَلَم",
    "ar": "اسم ناقة مذكورة في هذا الفصل.",
    "context": "لا يُفسَّر الاسم هنا بأنه إثبات لشق الأذن؛ فالمتن يذكر التسمية وينفي العضب والجدع في الموضع نفسه. ويرد ذكرها أيضًا في خبر السباق.",
    "img": 4,
    "alt": "رسم لناقة عامة للتعريف بنوع الحيوان، وليس صورة للعضباء",
    "sourceStatus": "اسم عَلَم؛ شرح بحسب المتن وحاشية التحقيق.",
    "note": {
      "label": "حاشية التحقيق · ص ١٣١، الحاشية ٣",
      "text": "تبيّن الحاشية أن سياق المؤلف يوحي بناقة واحدة، مع ذكر الخلاف في ذلك. فلا نجزم بعدد النوق اعتمادًا على اختلاف الأسماء وحده.",
      "url": "https://mudarassat-sira.app-etude.workers.dev/#zad-page-131",
      "link": "عرض الحاشية في الصفحة الأصلية ↗"
    }
  },
  "jadaa": {
    "p": 131,
    "t": "الجَدْعَاء",
    "k": "اسم عَلَم",
    "ar": "اسم ناقة مذكورة مع القصواء والعضباء.",
    "context": "تميّز هذه الفقرة بين اسم الناقة والمعنى اللغوي للجدع. ولا تدل التسمية وحدها على أن أذنها كانت مقطوعة.",
    "img": 4,
    "alt": "رسم توضيحي لناقة بأذنين سليمتين، لا يثبت هيئة الجدعاء",
    "sourceStatus": "اسم عَلَم؛ شرح بحسب المتن وحاشية التحقيق.",
    "note": {
      "label": "حاشية التحقيق · ص ١٣١، الحاشية ٣",
      "text": "تبيّن الحاشية أن سياق المؤلف يوحي بناقة واحدة، مع ذكر الخلاف في ذلك. فلا نجزم بعدد النوق اعتمادًا على اختلاف الأسماء وحده.",
      "url": "https://mudarassat-sira.app-etude.workers.dev/#zad-page-131",
      "link": "عرض الحاشية في الصفحة الأصلية ↗"
    }
  },
  "lahif": {
    "p": 129,
    "t": "اللَّحِيف",
    "k": "اسم عَلَم وضبطه",
    "ar": "اسم فرس مذكور في قائمة الخيل.",
    "context": "الملاحظة هنا تتعلق بضبط الاسم ورواياته، لا بوصف شكل الفرس أو لونه.",
    "img": null,
    "alt": "",
    "sourceStatus": "ملاحظة ضبط من حاشية التحقيق.",
    "note": {
      "label": "حاشية التحقيق · ص ١٢٩، الحاشية ٣",
      "text": "تذكر الحاشية ورود «اللُّخَيْف» في بعض روايات صحيح البخاري، وتذكر ضبطًا آخر بفتح اللام وكسر الحاء من غير تصغير، مع وجود روايات أخرى.",
      "url": "https://mudarassat-sira.app-etude.workers.dev/#zad-page-129",
      "link": "عرض الحاشية في الصفحة الأصلية ↗"
    }
  }
};
  // Rectangles use the original 1087 × 1536 page coordinates.
  const pages = {
    129: [
      ['aghar', 295, 445, 64, 48], ['muhajjal', 202, 445, 91, 48],
      ['adham', 647, 506, 63, 49], ['lahif', 800, 650, 101, 52]
    ],
    130: [
      ['saddle', 718, 468, 76, 42], ['fiber', 626, 468, 53, 42],
      ['duldul', 610, 530, 73, 45], ['mule', 131, 530, 72, 45],
      ['mule', 326, 585, 66, 44], ['mule', 623, 701, 54, 43]
    ],
    131: [
      ['qaswa', 659, 131, 104, 47], ['adba', 141, 130, 109, 47],
      ['jadaa', 838, 195, 110, 48], ['adab', 629, 195, 69, 48],
      ['jad', 525, 195, 53, 48], ['adab', 779, 249, 73, 47],
      ['adba', 502, 249, 88, 47], ['jadaa', 387, 249, 93, 47],
      ['adba', 774, 306, 92, 47], ['laqha', 562, 605, 69, 51],
      ['filly', 333, 605, 78, 51]
    ]
  };
  const image = document.getElementById('page-image');
  const viewport = document.getElementById('page-image-viewport');
  const reading = document.getElementById('reading-panel');
  if (!image || !viewport || !reading) return;

  const layer = document.createElement('div');
  layer.className = 'glossary-word-layer';
  layer.setAttribute('aria-label', 'الكلمات المشروحة في الصفحة');
  viewport.append(layer);
  const shortcuts = document.createElement('section');
  shortcuts.className = 'glossary-shortcuts';
  shortcuts.hidden = true;
  shortcuts.setAttribute('aria-label', 'شرح كلمات هذه الصفحة');
  const hint = document.createElement('p');
  hint.textContent = 'اضغط على الكلمات المسطّرة في الصفحة لعرض شرحها، أو اختر كلمة هنا:';
  const list = document.createElement('div');
  list.className = 'glossary-shortcut-list';
  shortcuts.append(hint, list);
  reading.querySelector('.original-panel').append(shortcuts);

  const modal = document.createElement('dialog');
  modal.id = 'zad-glossary-dialog';
  modal.className = 'glossary-dialog';
  modal.lang = 'ar';
  modal.dir = 'rtl';
  modal.setAttribute('aria-labelledby', 'glossary-title');
  modal.setAttribute('aria-describedby', 'glossary-definition');
  modal.innerHTML = `
    <header class="glossary-modal-header"><span>شرح الكلمات</span><button type="button" class="glossary-close" autofocus>إغلاق ×</button></header>
    <div class="glossary-modal-grid">
      <figure class="glossary-figure"><div class="glossary-art" role="img"></div><figcaption>رسم توضيحي مولّد، لم تُتحقَّق دقته التاريخية.</figcaption></figure>
      <div class="glossary-details">
        <div class="glossary-title-row"><h2 id="glossary-title"></h2><span class="glossary-kind"></span></div>
        <p class="glossary-status"></p><p id="glossary-definition"></p>
        <a class="glossary-dictionary" target="_blank" rel="noopener noreferrer" hidden>المصدر: معجم الدوحة التاريخي للغة العربية ↗</a>
        <section class="glossary-context"><h3>المعنى في هذا الموضع</h3><p></p></section>
        <section class="glossary-note" hidden><h3></h3><p></p><a target="_blank" rel="noopener noreferrer"></a></section>
        <button type="button" class="glossary-return">العودة إلى قراءة الصفحة</button>
      </div>
    </div>`;
  document.body.append(modal);
  const find = selector => modal.querySelector(selector);
  let currentPage = null;
  let savedOverflow = '';
  let opener = null;

  function openWord(id, button) {
    const word = words[id];
    if (!word || word.p !== currentPage) return;
    opener = button;
    find('#glossary-title').textContent = word.t;
    find('.glossary-kind').textContent = word.k;
    find('#glossary-definition').textContent = word.ar;
    find('.glossary-context p').textContent = word.context;
    const citation = find('.glossary-dictionary');
    citation.hidden = !word.dictionary;
    citation.removeAttribute('href');
    if (word.dictionary) {
      citation.href = word.dictionary.url;
      find('.glossary-status').textContent = 'تعريف معجمي متحقق منه · الجذر: ' + word.dictionary.root;
    } else {
      find('.glossary-status').textContent = word.sourceStatus || (word.k === 'اسم عَلَم'
        ? 'توضيح اسم عَلَم بحسب سياق الكتاب؛ ليس تعريفًا من معجم الدوحة.'
        : 'شرح أولي؛ لم يتيسر توثيقه من معجم الدوحة في هذه المراجعة.');
    }
    const art = find('.glossary-art');
    find('.glossary-figure').hidden = word.img === null;
    find('.glossary-modal-grid').classList.toggle('glossary-text-only', word.img === null);
    if (word.img !== null) {
      art.style.backgroundPosition = `${(word.img % 3) * 50}% ${Math.floor(word.img / 3) * 100}%`;
      art.setAttribute('aria-label', word.alt);
    }
    find('.glossary-note').hidden = !word.note;
    if (word.note) {
      find('.glossary-note h3').textContent = word.note.label;
      find('.glossary-note p').textContent = word.note.text;
      find('.glossary-note a').textContent = word.note.link;
      find('.glossary-note a').href = word.note.url;
    }
    if (!modal.open) {
      savedOverflow = document.documentElement.style.overflow;
      modal.showModal();
      document.documentElement.style.overflow = 'hidden';
    }
    modal.scrollTop = 0;
  }
  function closeModal() { if (modal.open) modal.close(); }
  find('.glossary-close').addEventListener('click', closeModal);
  find('.glossary-return').addEventListener('click', closeModal);
  modal.addEventListener('close', () => {
    document.documentElement.style.overflow = savedOverflow;
    if (opener?.isConnected && opener.getClientRects().length) opener.focus({ preventScroll: true });
    opener = null;
  });
  modal.addEventListener('click', event => {
    if (event.target !== modal) return;
    const rect = modal.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeModal();
  });
  function makeButton(id, className) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.dataset.glossaryWord = id;
    button.setAttribute('aria-label', 'شرح كلمة ' + words[id].t);
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-controls', modal.id);
    button.addEventListener('click', () => openWord(id, button));
    return button;
  }
  function positionLayer() {
    const visible = currentPage !== null && !image.hidden && image.complete && image.naturalWidth > 0;
    layer.hidden = !visible;
    if (!visible) return;
    const picture = image.getBoundingClientRect();
    const parent = viewport.getBoundingClientRect();
    layer.style.left = (picture.left - parent.left) + 'px';
    layer.style.top = (picture.top - parent.top) + 'px';
    layer.style.width = picture.width + 'px';
    layer.style.height = picture.height + 'px';
  }
  function sync() {
    const match = location.hash.match(/^#zad-page-(129|130|131)$/);
    const page = match ? Number(match[1]) : null;
    if (page !== currentPage) closeModal();
    currentPage = page;
    layer.replaceChildren();
    list.replaceChildren();
    shortcuts.hidden = page === null;
    if (page !== null) {
      const seen = new Set();
      for (const [id, x, y, width, height] of pages[page]) {
        const button = makeButton(id, 'glossary-word-spot');
        button.style.left = (x / 1087 * 100) + '%';
        button.style.top = (y / 1536 * 100) + '%';
        button.style.width = (width / 1087 * 100) + '%';
        button.style.height = (height / 1536 * 100) + '%';
        layer.append(button);
        if (!seen.has(id)) {
          seen.add(id);
          const shortcut = makeButton(id, 'glossary-word-shortcut');
          shortcut.textContent = words[id].t;
          list.append(shortcut);
        }
      }
    }
    positionLayer();
  }
  image.addEventListener('load', positionLayer);
  image.addEventListener('error', () => { layer.hidden = true; });
  window.addEventListener('hashchange', sync);
  window.addEventListener('resize', positionLayer);
  if ('ResizeObserver' in window) new ResizeObserver(positionLayer).observe(image);
  sync();
})();
