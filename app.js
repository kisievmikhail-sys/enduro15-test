(() => {
  const $ = id => document.getElementById(id);
  const rub = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00A0') + '\u00A0₽';
  const val = name => document.querySelector(`input[name="${name}"]:checked`)?.value;

  // цели Метрики: перед запуском вписать номер счётчика и вставить код счётчика на страницы
  const METRIKA = 0;
  const goal = name => { if (METRIKA && window.ym) window.ym(METRIKA, 'reachGoal', name); };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    if (a.href.includes('t.me/')) goal('telegram');
    else if (a.href.includes('wa.me/')) goal('whatsapp');
    else if (a.href.startsWith('tel:')) goal('call');
  });

  // окно связи: сообщение уже составлено, остаётся выбрать, где его отправить
  const ask = text => {
    $('askMsg').textContent = text;
    $('toTg').href = 'https://t.me/lika_nova?text=' + encodeURIComponent(text);
    $('toWa').href = 'https://wa.me/79680077707?text=' + encodeURIComponent(text);
    $('askNote').textContent = 'Текст уже готов, перед отправкой его можно изменить.';
    $('ask').showModal();
    goal('open_ask');
  };
  [['toTg', 'Telegram'], ['toWa', 'WhatsApp']].forEach(([id, name]) => $(id).addEventListener('click', () => {
    $('askNote').textContent = `Осталось нажать «Отправить» в ${name}. Если он не открылся, выберите другой способ.`;
  }));
  $('ask').addEventListener('click', e => { if (e.target === $('ask')) $('ask').close(); });
  document.querySelectorAll('[data-msg]').forEach(b => b.addEventListener('click', () => ask(b.dataset.msg)));

  if ($('fitBtn')) {
  // подбор по опыту
  const fit = {
    none: ['Тур на 1 день, 12 500 ₽', 'Сначала учитесь на площадке, потом едете по маршруту с гидом.', 'Узнать даты', 'Здравствуйте! Хочу на тур на 1 день, опыта езды нет. Какие даты свободны?'],
    some: ['Тур на 1 день, 12 500 ₽', 'Вспомните навыки на площадке, а маршрут подберём под ваш уровень.', 'Узнать даты', 'Здравствуйте! Хочу на тур на 1 день, немного опыта есть. Какие даты свободны?'],
    pro:  ['Прокат, 3 500 ₽ за час', 'Экипировка включена. Если хочется маршрутов посложнее, посмотрите тур на 5 дней.', 'Спросить про прокат', 'Здравствуйте! Хочу взять эндуро в прокат, опыт езды есть. Когда можно приехать?']
  };
  const paintFit = () => { const f = fit[val('exp')]; $('fitName').textContent = f[0]; $('fitText').textContent = f[1]; $('fitBtn').textContent = f[2]; };
  document.querySelectorAll('input[name="exp"]').forEach(i => i.addEventListener('change', paintFit));
  $('fitBtn').addEventListener('click', () => ask(fit[val('exp')][3]));
  paintFit();
  }

  if ($('fiveBtn')) {
  // тур на 5 дней
  $('months').innerHTML = ['май','июнь','июль','август','сентябрь','октябрь','ноябрь']
    .map(m => `<label><input type="radio" name="month" value="${m}"><span>${m[0].toUpperCase() + m.slice(1)}</span></label>`).join('');
  const five = {
    our: [85000, ['Мотоцикл и экипировка', 'Топливо, гиды и обучение', 'Двухместный номер в гостинице «Куртат»', 'Завтраки и ужины', 'Трансфер туда и обратно'], ''],
    own: [47000, ['Топливо, гиды и обучение', 'Двухместный номер в гостинице «Куртат»', 'Трансфер туда и обратно', 'Хранение и мойка мотоцикла'], 'Питание и экипировка в эту цену не входят.']
  };
  const paintFive = () => {
    const f = five[val('bike')];
    $('fivePrice').textContent = rub(f[0]);
    $('fiveList').innerHTML = f[1].map(t => `<li>${t}</li>`).join('');
    $('fiveNote').textContent = f[2];
  };
  document.querySelectorAll('input[name="bike"]').forEach(i => i.addEventListener('change', paintFive));
  $('fiveBtn').addEventListener('click', () => {
    const m = val('month');
    ask(`Здравствуйте! Хочу на тур на 5 дней ${val('bike') === 'own' ? 'на своём мотоцикле' : 'на вашем мотоцикле'}${m ? ', удобный месяц: ' + m : ''}. Какие даты есть?`);
  });
  paintFive();
  }

  if ($('hours')) {
  // прокат по часам
  const hoursText = h => h + (h === 1 ? ' час' : h < 5 ? ' часа' : ' часов');
  const paintRent = () => {
    const h = +$('hours').value;
    $('rentPrice').textContent = rub(h * 3500);
    $('rentHours').textContent = 'за ' + hoursText(h);
    $('hours').setAttribute('aria-valuetext', hoursText(h));
    $('rentHint').innerHTML = h >= 4
      ? 'На такое время выгоднее <a href="tur-na-den.html">тур на день</a>: 12 500 ₽ за 5 часов вместе с топливом и гидом.'
      : 'Аренда оплачивается полностью по часам.';
  };
  $('hours').addEventListener('input', paintRent);
  $('rentBtn').addEventListener('click', () => ask(`Здравствуйте! Хочу взять эндуро в прокат на ${hoursText(+$('hours').value)}, опыт езды есть. Когда можно приехать?`));
  paintRent();
  }

  // нижняя кнопка на телефоне и планшете: видна всегда, когда на экране нет
  // главной кнопки страницы или такой же кнопки в конце
  const seen = { first: false, end: false };
  const watch = (el, key, test) => new IntersectionObserver(([e]) => {
    seen[key] = test(e);
    $('bar').classList.toggle('on', !seen.first && !seen.end);
  }, { rootMargin: '0px 0px -76px 0px' }).observe(el);
  watch(document.querySelector('#fitBtn, .phero .btn'), 'first', e => e.isIntersecting);
  watch(document.querySelector('.end .btn'), 'end', e => e.isIntersecting || e.boundingClientRect.top < 0);

  // открытый раздел в меню телефона всегда виден
  const nav = document.querySelector('.nav'), here = nav.querySelector('[aria-current]');
  if (here) nav.scrollLeft = here.offsetLeft - nav.offsetLeft - 60;

  // шапка прячется при прокрутке вниз и возвращается при прокрутке вверх
  const top = document.querySelector('.top');
  let last = scrollY;
  addEventListener('scroll', () => {
    if (Math.abs(scrollY - last) < 8) return;
    top.classList.toggle('up', scrollY > last && scrollY > 200);
    last = scrollY;
  }, { passive: true });
})();
