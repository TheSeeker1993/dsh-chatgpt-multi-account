# Передача проекта · 17.11.2026

Рабочая версия: **0.5.12**. Статус публикации подтверждается отдельно после push; номер версии сам по себе не означает публикацию.

## Что это
Самостоятельный community-плагин DSH: несколько ChatGPT OAuth-аккаунтов, явный выбор аккаунта для каждой сессии, изолированные параллельные запросы, квоты и ручные сбросы Codex. Репозиторий этой копии: https://github.com/TheSeeker1993/dsh-chatgpt-multi-account (`origin`); исходный проект: https://gitflic.ru/project/421-mircli-ru/dsh-chatgpt-multi-account (`upstream`, на основе Clukay-Fun/dsh-gpt-link). Для выпуска новой версии этой копии увеличьте `version` в `package.json` и опубликуйте коммит в ветке `main` GitHub. Синхронизация с GitFlic не автоматическая.

## Среда и запуск
- Engines: DSH >=0.2.2-rc.3 <0.2.3 или 0.3.0-rc.1; Node 24. База API и native synthetic smoke — установленный rc.3; актуальный результат smoke подтверждать отдельным прогоном. Не обещать живой поиск или совместимость вне диапазона без теста.
- Это не самостоятельный сайт. Устанавливать абсолютный путь к этой папке через DSH Plugin Manager. Не запускать отдельный Vite/web-сервер.
- Основная папка после переноса: `C:\Users\User\Documents\AI\dsh-chatgpt-multi-account`.
- Плагин может быть linked: после нового переноса переустановить по новому пути. Не удалять активную папку.
- `cordis.patch.yml` отключает известные предыдущие реализации и включает `chatgpt-unified-project`. Проверять, что только одна реализация `chatgpt-session` активна.
- После UI-правок обновлять окно DSH. Если загрузчик оставляет старый клиент, нужен корректный reload/reinstall через менеджер; не выдавать сохранение файла за визуально проверенную установку. Не перезагружать Host без необходимости во время запросов.

## Карта кода
| Путь | Назначение |
|---|---|
| `index.js`, `multi/host.js` | Host entry, домен, API и установка сервисов |
| `multi/accounts.js` | метаданные, native credential stores, serial gate, leases/busy, наследование |
| `multi/auth.js` | нативный OAuth, отдельные auth/quota readers |
| `multi/routing.js` | `chatgpt-session` → отдельный PiAiAdapter на аккаунт, replay isolation |
| `multi/resets.js` | список credits, staged consent, одноразовое расходование |
| `multi/reset-host.js` | user-only HTTP API сбросов и CSRF |
| `client/index.js` | весь актуальный React UI, переводы, CSS, общая spring-анимация |
| `src/`, `lib/` | TypeScript upstream-сервисы и их собранный JS; не рассинхронизировать |
| `test/` | синтетические unit/integration tests без пользовательских секретов |
| `scripts/smoke-runtime.mjs` | smoke с установленными DSH API; только синтетические данные |
| `assets/`, `locale/`, `licenses/`, `NOTICE.md` | ресурсы, лицензии/атрибуция; сохранять |

`client/reset-menu.snippet.js` — исторический черновик, НЕ runtime и не источник для регенерации. Старые screenshots/CHANGELOG описывают опубликованные версии и могут не соответствовать UI. Внешние preview-папки предыдущего workspace — устаревшие установочные копии, не исходники проекта. Все актуальные изменения интегрированы сюда; они не нужны для разработки.

## Инварианты аккаунтов
- Storage domain `chatgpt_accounts` v1: `accounts[id]={label,createdAt}`, `sessions[sessionId]={accountId}`.
- `legacy` использует исходную запись `llm-pi-ai/openai-codex`; именованные — `dsh-gpt-link/account-<uuid>`. Формат native grant, секреты остаются в DSH Credentials. Не менять ключи при переносе.
- `openai-codex` — внутренняя/legacy модель; session-aware route — `chatgpt-session`. Не подменять глобальный токен. Нет ambient fallback, автопереключения и балансировки.
- Привязка хранится долговечно. Встроенные subagents наследуют родителя один раз. По явной просьбе пользователя новые обычные чаты получают сохранённые account/model/reasoning defaults; первоначально первый подключённый аккаунт + gpt-6.2-sol medium. Для отображения новые аккаунты сортируются по createdAt только в настройках, а не в домене или инициализации defaults. Старые/resume/forks не переключаются, forks требуют выбора. При недоступном default не выбирать другой аккаунт.
- Ребинд, relogin и удаление запрещены при active lease/running session/authorization. По явной просьбе пользователя ручной расход сбросов разрешён при active lease/running session, но не при authorization. Сброс использует тот же `Accounts.exclusive`, проверку аккаунта/identity и два подтверждения; не вызывает assertIdle и не меняет lease/binding. Остальные операции сохраняют assertIdle. Второй независимый Accounts для расхода небезопасен.
- Replay привязан к локальному и issuer account IDs; при смене аккаунта удалять чужие replay IDs. Текст истории при этом остаётся.

## Квоты и сбросы
- GET `https://chatgpt.com/backend-api/wham/usage`: per-account native bearer + `chatgpt-account-id`. При истечении временного токена чтение квоты должно обновлять авторизацию средствами pi-ai только для этого аккаунта; для этого не нужны запрос к модели, тестовое сообщение или изменение привязки. Не переносить эту логику в операции расходования сбросов.
- Остаток: clamp(100-usedPercent,0,100). Для заливки/таймера сначала основное weekly окно 10080 минут без `:` в id, затем другое основное/первое. Unknown ≠ 100% и ≠ подтверждённый 0%; stale визуально отмечать.
- GET `/wham/rate-limit-reset-credits`: отдельные banked ручные сбросы, НЕ автоматические reset timestamps. Данные: available_count, credits[].id/status/reset_type/expires_at. Поддержан только `codex_rate_limits`; неизвестную схему не угадывать.
- POST `/wham/rate-limit-reset-credits/consume`: `{redeem_request_id,credit_id}`. Заголовок `OAI-Product-Sku: CODEX`; не добавлять покупку сбросов.
- Локальный `/api/chatgpt-resets`: GET list; POST list/begin/advance/consume/cancel. Begin→warning1; advance→warning2 с новым nonce; consume только после двух отдельных действий. Подтверждения bound к аккаунту/credit/identity, TTL60s; до расхода fresh validation. Ни клиент, ни сервер не требуют отдельного пароля сброса.
- Nonce сжигается до dispatch. Повторный consume не отправляет второй POST; unknown — без auto retry/replay. Ошибки только безопасными кодами, без raw response/token.
- CSRF: секретный случайный токен выдаётся authenticated no-store GET, custom `x-chatgpt-reset-csrf` обязателен для POST; браузерный cross-site отклоняется. DSH уже проверяет реальный Host/Origin. `Request.url` внутри Host имеет synthetic origin `http://dsh.internal`: прежнее прямое сравнение породило RESET_FORBIDDEN_ORIGIN. Не возвращать его.
- Owner-auth обеспечивается DSH route boundary. Не регистрировать инструменты агента для consume. Реальный расход никогда не использовать для тестирования без отдельной просьбы пользователя.

## Актуальный UI
Оба режима используют одно оформление. Доступ к переключателю в меню открывается настройкой «Активировать расширенный режим» на странице входа. Отключение режима в меню не отбирает этот доступ; отключение активации в настройках скрывает переключатель. Это локальная настройка отображения, не изменение прав или привязок.

Виджет выбора привязан к вызывающей кнопке, nonmodal popover; автоматически выше/ниже, clamped viewport, outside-click/Escape, без backdrop. Четыре равные панели: аккаунты / доступные сбросы выбранного аккаунта / reasoning / модели. Общие рамки/скругления, gap7px, padding6px, inner gap5px; никаких внешних объясняющих подписей. Вверху только название, компактная дата/время обновления, ↻ и закрытие.

Аккаунты — ровные мини-карточки, не веер: имя, остаток %, countdown, число ручных сбросов, текущий аккаунт. Анимация занимает только оставшийся процент высоты снизу. Сбросы показываются автоматически при переключении карточки, без отдельной кнопки раскрытия; имя аккаунта сохраняется в предупреждениях. Ошибки/empty/loading не скрывать ради минимализма.

Явный выбор аккаунта сохраняет привязку без смены модели. Если доступность текущей GPT-модели для нового аккаунта не подтверждена или чат занят, карточка только показывает предпросмотр без изменения привязки. Уровень рассуждений применяется сразу к текущей модели. Нажатие модели отдельно применяет маршрут. Shared ResetChoiceCard: lift -4px spring420/20, энергия260/24, hover speed2.8×; independent gradient phases/directions. Reduced-motion, no RAF after settle, cleanup observers/handlers обязательны. Анимации не должны скрывать текст/клики. Не терять `aria-pressed`, focus, disabled/busy при UI-рефакторинге.

## Defaults для новых чатов

`multi/defaults.js` хранит enabled/accountId/model/reasoningEffort отдельно от credentials в `chatgpt_defaults` v1/preferences/default. `chatgpt_accounts` v1 и его binding не мигрируются. Инициализация выбирает первый configured аккаунт, явное отключение сохраняется и не переинициализируется. Сохранение defaults — только метаданные, разрешено при работающем чате; оно не меняет модель/привязку текущего чата.

`multi/defaults-host.js`: owner-auth HTTP GET/POST `/api/chatgpt-defaults`, no-store GET выдаёт случайный CSRF token, POST требует `x-chatgpt-defaults-csrf`; synthetic origin не сравнивать с GUI. `agent/created` serial hook проверяет source=startup, immutable firstLiveSeq=0, isSeeded=false, origin/parentSession отсутствуют и depth=0 до await. Затем тот же Accounts.exclusive сохраняет точную привязку и `agent.model.select` для нового чата до допуска запросов. Существующую binding не менять, при ошибке выбора удалить только новую binding. Resume/clear/compact/forks/subagents исключены. Недоступный default — ошибка без fallback.

Проверки доработки defaults: полный suite 165/165, оба installed-runtime smoke, git diff --check и npm pack --dry-run пройдены; без реальных запросов и без подтверждённого live UI.

UI чекбокс «Для новых чатов» отмечен только для совпадающей сохранённой комбинации. На других провайдерах/без настроенного аккаунта сохранение не угадывает модель; загрузка UI не выполняет POST. Новый выбор/снятие флажка влияют только на будущие обычные чаты.

## Настройка моделей субагентов

В настройках ChatGPT Link добавлен блок статуса и кнопка «Настроить субагентов». Установка и чтение статуса не изменяют разрешения. После показа семи точных маршрутов и отдельного подтверждения клиент использует `remote.settings.describe()` / `mutate('subagent-model-selection-settings', ops, revision)` (проверено по исходникам DSH 0.2.2-rc.3). Свежий read, union существующих `allowedModels` с семью `chatgpt-session` маршрутами, включение `enabled`, optimistic revision и контрольный read. Остальные разрешения сохраняются, включая `openai-codex`; удаляются пользователем только через официальный UI. Конфликт не ретраится. Ошибки/read-only не выдают ложный успех. Настройка действует только на новые чаты; профиль вручную не редактировать.

## Поиск по фактическому маршруту

- Интеграция ZIP: `search/provider.js` — native OAuth GPT hosted search; `search/auto.js` — Auto и делегирование штатному DeepSeek. Используется тот же живой Accounts, общие credentials/leases, не второй экземпляр.
- Включение явно через **Настройки → Веб-поиск → Auto: ChatGPT / DeepSeek** (`model-aware-search`) или через блок в ChatGPT Link после входа в аккаунт. Блок читает выбор и список провайдеров, после подтверждения меняет только `web.searchProvider` через штатный settings RPC с проверкой ревизии и контрольным чтением. Загрузка/установка ничего не меняют; при конфликте нет автоматического повтора. Отдельный **ChatGPT (session account)** имеет ID `chatgpt-session-search`. Fetch неизменён.
- Инициатор и фактический request route фиксируются до await. `chatgpt-session` — точная session binding; `openai-codex` — только `legacy`, независимо от селектора сессии, с общим lease и без изменения binding. Отсутствующий маршрут/инициатор — явная ошибка. Никакого cross-backend/account fallback.
- GPT: фиксированный helper `gpt-6.1-sol`, low reasoning, native OAuth, только query без истории/replay. Sources — настоящие citations завершённого hosted search. Поиск расходует ChatGPT allowance, точное списание не измерено; отдельный API-ключ не нужен, бесплатность/безлимит не обещать.
- Остальные маршруты — native DeepSeek с существующими authorization/endpoint/count/throttling/`searchBilling` и обычной тарификацией. Не менять глобальные настройки ради dispatch. Для отключения Auto выбрать штатный DeepSeek в стандартном экране; credentials, bindings и история сохраняются.
- GPT lease удерживается до завершения native работы и отслеживаемых credential operations, включая гонку abort с native auth/refresh. Ошибки DeepSeek санитизируются; unload отменяет активные операции.
- API Host установленного DSH 0.2.2-rc.3 изучены. Живой платный поиск и визуальная проверка данной интеграции не выполнялись. Проверки автора ZIP не выдавать за проверки новой сборки.

В 0.5.7 меню ставит Astra 6.3 первой; GPT‑5.5 не предлагается в меню и настройке субагентов. Старый маршрут оставлен для совместимости с сохранёнными чатами.

## Медиа 0.5.12

`multi/media.js` читает типизированный блок `file` в `llm/stream` до проекции в текст. Только основной запрос владельца `chatgpt-session` для GPT-6.3 Astra (включая варианты контекста). Проверка источника и шага, чтение через `attachments.readFileStream` до EOF и преобразование выполняются под существующей блокировкой аккаунта. Не разбирать пути из текста, не хранить аудио и кадры в replay или глобальном профиле. Обычная история DSH по-прежнему содержит исходное вложение. Не добавлять `audio` к несовместимому перечислению модальностей pi-ai. Временный профиль вставляет `input_audio` и `input_image` через `onPayload`. Специальный `video_read` на проверенном маршруте не поддерживается.

`multi/media-convert.js`: только синтетические тесты, локальные `ffmpeg` и `ffprobe` с `fd`, без shell, плейлистов и сетевых источников. Вход ≤32 МиБ и ≤120 секунд, не более двух одновременных конвертаций, до шести кадров. Ограничения сдерживают расход, но не дают точного прогноза токенов: DSH видит текстовую ссылку до финального формирования запроса. Для дополнительного smoke-теста запустить `scripts/smoke-runtime.mjs` через установленный Electron с `ELECTRON_RUN_AS_NODE=1` и `DSH_MEDIA_SMOKE=1`. Сеть подменена; отдельно проверять реальные запросы только по явной просьбе.

## Контекст 0.5.9

DSH запрашивает окно до получения sessionId. Для нестандартного окна используются локальные варианты `--ctx-…k` (multi/context-windows.js), не новые серверные модели. Размеры сверены с [каталогом Codex](https://github.com/openai/codex/blob/ef5c0178b76343c8727a907f4ea56066b95fc2a7/codex-rs/models-manager/models.json). Host и расширенное меню ограничивают их по данным аккаунта. Не передавать эти ID в Codex, defaults или автоматическую настройку субагентов. Тестировать также с Ultra/Persistent и доступом к базовому варианту при сбое каталога.

## Каталог 0.5.6 (12 декабря 2026)

Добавлены два видимых ID: `gpt-6.3-astra` и `gpt-5.5`. Меню сверяет новинки с каталогом конкретного аккаунта. `gpt-6.3-sol` на дату проверки отсутствует; начальный выбор — GPT‑6.2 Sol / medium; ранее сохранённые defaults не менять. Источник: [каталог OpenAI Codex на момент проверки](https://github.com/openai/codex/blob/219674a394f68f29af6b2a10225c5bd176c9b74c/codex-rs/models-manager/models.json).

## История моделей после отката preview.7

База preview.6 восстановлена revert ba60548. Добавлены только конечные профили GPT‑6.2 Sol/Astra и GPT‑6.1 Terra в прежнее меню, без новых кнопок/панелей/CSS. Read-only GET каталога выбранного preview-аккаунта при открытии меню фильтрует только три добавленные модели по visibility=list; кэш моделей раздельный по аккаунтам, общий для чатов одного окна, прогревается при загрузке клиента DSH и не сохраняется на диск; переподключение сбрасывает запись, одновременные запросы объединяются. Старые семь и текущая модель не блокируются при ошибке каталога. Не обещать автоматическую поддержку произвольных будущих ID без их транспортного профиля.

Реальный очищенный ответ показал code_mode_only/use_responses_lite и experimental tools ДАЖЕ у работающей GPT‑6.1 Sol. Это клиентские объявления, не доказательство несовместимости DSH; никогда не отключать по ним весь список. Новый stream НЕ зависит от успешного discovery, не меняет payload/replay/auth/defaults. Существующее явное действие настройки субагентов перечисляет десять маршрутов; права НЕ записываются автоматически, merge/подтверждение/revision guard сохранены. Context взят из ответа Codex (500k/272k/500k); API-reference accounting и output128k — из официальных индексированных model docs, не стоимость OAuth-квоты.

`multi/catalog-report.js` остаётся только read-only внутренним GET (no-store, buffered, lease, fixed URL, redirect:error, timeout/bounds/backoff). По умолчанию НЕ пишет локальные файлы и НЕ refresh OAuth. Пропуск requestBody:buffered ранее воспроизводил GET-with-body ошибку штатного моста; `scripts/check-fetch-bridge.mjs` проверяет фактический installed bridge, а не только прямой handler.

Проверочная генерация вынесена в scripts/diagnostics, НЕ подключена Host и НЕ входит в пакет. По явному разрешению пользователя суммарно использованы два реальных обращения: первый diagnostic-only payload дал400, второй со штатным payload дал200 и корректный diagnostic_echo toolCall. Полный ЖИВОЙ tool-result roundtrip не проверен (проверен синтетически настоящим installed codec); не заявлять обратное. Другие две новые модели подтверждены каталогом, не отдельной генерацией. Локальные отчёты/одноразовые маркеры исключены Git и package. Не удалять маркеры для автоматического повтора.

Целевая поверхность — Windows Desktop. Не заставлять пользователя заниматься диагностикой/копировать JSON/перезапускать приложение; пользоваться штатным менеджером. Браузерный Agent Window без авторизации не является проверкой Desktop UI. Не публиковать без просьбы.

## Проверки и границы доказанного
```sh
npm test
npm pack --dry-run
git diff --check
# Только при изменении src/ и наличии devDependencies:
npm run typecheck
npm run build
```
Полный suite версии 0.5.0-preview.5: 143 passed, 0 failed/skipped. Прежние 105 тестов и 38 дополнительных проверяют account isolation, busy/leases, auth, quotas, replay, confirmations, CSRF и поиск. Оба installed-runtime smoke прошли на Electron 44.7.0 / DSH rc.3: интеграция Host entry, native API DeepSeek и настоящий native Models с синтетическим некооперативным OAuth refresh, без сети/секретов профиля. git diff --check и npm pack --dry-run прошли. Реальные GET списка credits успешно проверялись для четырёх аккаунтов; реальный consume НЕ выполнялся. Визуальная оценка опирается на скриншоты пользователя и source-review; последнее размещение виджета/темы/focus в живом DSH браузере не подтверждено (browser ранее требовал авторизацию). Тесты не заменяют эту проверку.

Перед публикацией в основной GitFlic-репозиторий обновить версию/CHANGELOG/скриншоты, прогнать secret scan и pack/test, запросить разрешение на push. Не переносить `.dsh`, credentials, OAuth exports или личные account labels в репозиторий. Для запуска на другом компьютере пользователь входит в аккаунты заново.
