# Landing package for GitHub Pages

Загрузите содержимое этой папки в корень GitHub-репозитория.

Структура:

- `index.html` — главная точка входа;
- `prokla/` — мультиязычная страница 18+;
- `lp-pt1/`, `lp-es1/`, `lp-it-es1/` — лендинги PT/ES/IT;
- `box-pt1/`, `box-es1/`, `box-it1/` — коробки;
- `sps-adapt/` — страница спасибо и email;
- `wheel-pt1/`, `wheel-es1/` — базовые колёса;
- `wheel-it1/` — интегрированное оригинальное колесо из `it-landing-main` вместе с локальными `css/ct-wheel.css` и `js/ct-wheel.js`.

## Загрузка

1. Создайте публичный GitHub-репозиторий.
2. Откройте `Add file` → `Upload files`.
3. Загрузите всё содержимое этой папки вместе со вложенными папками.
4. Нажмите `Commit changes`.
5. Откройте `Settings` → `Pages`.
6. Выберите `Deploy from a branch`, ветку `main`, папку `/root`.
7. Нажмите `Save`.

Пример ссылки:

`https://USERNAME.github.io/REPOSITORY/lp-pt1/?offer_id=Gsss`

Лиды отправляются в Worker:

`https://cpa-funnel-api.033-azosteam.workers.dev`

После вращения итальянское колесо не ведёт на внешний сайт: приз отображается внутри страницы.
