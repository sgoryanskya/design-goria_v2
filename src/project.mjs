// "О проекте": the study case itself, for the examiner. Russian only.
export const projectBody = (C, { h }) => {
  const refs = [
    ['Sobha Privy Collection', 'Первый экран с тканью света, затем резкий переход на светлый фон. Три фотографии, которые растут при скролле. Крупная антиква и асимметрия.', 'Скролл перехватывается скриптом. Здесь скролл обычный.'],
    ['twks', 'Загрузка: слова из центра расходятся по строке.', 'Меню посреди экрана поверх фото: его трудно прочесть.'],
    ['Vero', 'Платье рисуется и меняется при скролле. Отсюда лента с эскизами: линии проступают, пока она едет вбок.', 'Крупный заголовок почти на каждом экране: главное теряется.'],
    ['Brandon Yasin, Copenhagen Fashion Week', 'Обложка кейса: имя внизу слева, портрет в полный рост справа. Галерея со сдвигом.', 'Очень мелкие подписи.'],
    ['Max Mara Jacket Circle', 'Сочетание прямой антиквы и курсива, бордо как единственный цвет.', 'Игровая механика: для B2B-сайта она лишняя.'],
    ['Brunello Cucinelli', 'Крупные плитки и цитата-принцип на фотографии.', 'Плитки одного размера. Здесь одна главная, с цитатой основательницы.']
  ];
  const flows = [
    ['Основательница бренда ищет агентство', [['index.html', 'Главная'], ['cases.html', 'Кейсы'], ['case-versta.html', 'Versta'], ['services.html#launch', 'Запуск бренда'], ['contacts.html#brief', 'Бриф']]],
    ['Редактор ищет лукбук', [['index.html', 'Главная'], ['press.html', 'Пресс-центр'], ['press.html#request', 'Запрос лукбука']]],
    ['Стилист берет образцы для съемки', [['press.html', 'Пресс-центр'], ['press.html#request', 'Запрос образцов']]]
  ];
  const map = [
    ['Главная', ['Обложка', 'Письмо основательницы', 'Кейсы', 'Фильм', 'Цифры сезона', 'Услуги', 'Цитата основательницы', 'Медиа', 'Бриф']],
    ['Агентство', ['Легенда названия', 'Принципы', 'Основательница', 'Команда']],
    ['Услуги', C.services.map(s => s.name[1])],
    ['Кейсы', ['Фильтр по услуге', ...C.cases.map(c => c.name)]],
    ['Пресс-центр', ['Лукбуки', 'Пресс-релизы', 'Запрос материалов', 'PR-менеджер']],
    ['Контакты', ['Бриф в три шага', 'Адреса и почта', 'Партнерам']]
  ];
  const colors = [['Черный', '#0B0A0A', 1], ['Слоновая кость', '#F4F0EA', 0], ['Теплый серый', '#8A857E', 0], ['Вишня', '#7A1F33', 1], ['Небо', '#A9C1DA', 0]];
  return `
<section class="ph" data-theme="light"><h1 class="h0">${h('GORIA: *учебный кейс*')}</h1><p class="lead">Корпоративный сайт вымышленного fashion PR-агентства. Автор: Софья Горянская, курс «UX/UI дизайнер с нуля», Uprock.</p></section>
<section class="pj" data-theme="light"><h2 class="h2">Задача</h2><div class="pj__c"><p class="body">Показать премиальную эстетику вместе с логикой B2B. Сайт должен убедить бренд в уровне агентства, а редактору быстро отдать материалы.</p>
<dl class="pj__a"><div><dt>Бренды</dt><dd>Хотят понять уровень агентства и оставить заявку. Для них кейсы с цифрами и бриф.</dd></div><div><dt>Журналисты и стилисты</dt><dd>Приходят за лукбуком и образцами. Для них пресс-центр.</dd></div><div><dt>Таланты и партнеры</dt><dd>Хотят понять, как сотрудничать. Для них блок в контактах.</dd></div></dl></div></section>
<section class="pj" data-theme="light"><h2 class="h2">Референсы</h2><div class="pj__c"><table><thead><tr><th scope="col">Сайт</th><th scope="col">Что взято</th><th scope="col">Чего избегаем</th></tr></thead><tbody>${refs.map(r => `<tr><th scope="row">${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></div></section>
<section class="pj" data-theme="light"><h2 class="h2">Карта сайта</h2><div class="pj__c pj__map">${map.map(([a, b]) => `<div><h3>${a}</h3><ul>${b.map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div></section>
<section class="pj" data-theme="light"><h2 class="h2">Сценарии</h2><div class="pj__c">${flows.map(([a, s]) => `<div class="pj__f"><h3>${a}</h3><ol>${s.map(([u, n]) => `<li><a href="${u}">${n}</a></li>`).join('')}</ol></div>`).join('')}</div></section>
<section class="pj" data-theme="light"><h2 class="h2">UI-кит</h2><div class="pj__c">
<ul class="pj__col">${colors.map(([n, x, l]) => `<li style="background:${x};color:${l ? '#F4F0EA' : '#111'}"><b>${n}</b><span>${x}</span></li>`).join('')}</ul>
<div class="pj__type"><p class="h1">${h('Бренды на *высоте*')}</p><p>Playfair Regular, заголовки и тексты статей. Акцент: курсив того же шрифта.</p><p class="body">Шесть брендов в сезон, каждый проект лично ведет основательница.</p><p>Jost Regular: текст, кнопки и формы.</p></div>
<div class="pj__logo"><span class="k"><svg class="gw" viewBox="-30 240 2041 666" role="img" aria-label="Goria, светлая версия"><use href="#gw"/></svg></span><span><svg class="gw" viewBox="-30 240 2041 666" role="img" aria-label="Goria, темная версия"><use href="#gw"/></svg></span><span><i class="scr">Гория</i></span><span class="k"><img src="assets/img/favicon.svg" alt="Монограмма G в круге" width="96" height="96"></span></div>
<div class="pj__ui"><button type="button" class="btn">Главная</button><a class="more" href="#main">Вторая</a><button type="button" class="btn" disabled>Недоступна</button><div class="form form--demo"><div class="f"><label for="d1">Поле</label><input id="d1" value="Versta"></div><div class="f bad"><label for="d2">Поле с ошибкой</label><input id="d2" type="text" value="name@" aria-invalid="true" aria-describedby="d2e"><p class="err" id="d2e">Проверьте адрес, например name@brand.com</p></div></div></div>
</div></section>`;
};
