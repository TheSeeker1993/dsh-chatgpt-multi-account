window.__ModuleLoader__.load({
  id: 'dsh-chatgpt-multi-account',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'dsh-gpt-link'

    const copy = {
      zh: {
        nav: 'ChatGPT Link',
        intro: '用 ChatGPT 账号在 DSH 里使用 GPT 模型，额度与推理走同一个账号。',
        account: 'ChatGPT 账号',
        signedIn: '已登录',
        signedOut: '未登录',
        signingIn: '正在登录…',
        loginCancelled: '登录已取消',
        loginFailed: '登录失败',
        signedOutHint: '登录后即可在模型列表中选择 GPT 模型。',
        signedInHint: '模型列表中的 GPT 模型已可使用。',
        signIn: '用 ChatGPT 登录',
        signOut: '退出登录',
        cancel: '取消',
        submit: '提交',
        chooseMethod: '选择登录方式',
        method_browser: '浏览器登录（推荐）',
        method_device_code: '设备码登录',
        browserOpened: '已在浏览器中打开授权页，完成授权后这里会自动更新。',
        browserFallback: '浏览器没有打开？',
        openManually: '手动打开授权页',
        deviceCode: '在验证页面输入下面的代码：',
        openVerification: '打开验证页面',
        pasteCallback: '授权后浏览器没有自动返回？把地址栏中的完整地址粘贴到这里。',
        revokedOk: '已退出，并结束了 OpenAI 上的这次会话。',
        revokedFailed: '已在本机退出，但未能结束 OpenAI 上的会话。可在 ChatGPT 设置 → 安全 → 活动会话中手动移除。',
        NO_FLOW: '没有找到 ChatGPT 登录流程。请确认 DSH 已挂载 dsh-llm-pi-ai。',
        ALREADY_IN_FLIGHT: '已有一次登录在进行中。',
        NOT_COMMITTED: '登录结束了，但没有保存凭据。请重试。',
        UNKNOWN_METHOD: '这个登录方式不可用。',
        'bad-request': '请求格式不正确。',
        'login-failed': '登录没有完成，请重试。',
        'logout-failed': '退出没有完成：本机的登录记录没能删除，请重试。',
        quota: '额度',
        refresh: '刷新',
        refreshing: '正在刷新',
        updatedJustNow: '刚刚更新',
        updatedAt: '更新于 {time}',
        staleAt: '数据已过期，截至 {time}',
        limitReached: '已用尽',
        used: '已用 {n}%',
        resetsIn: '{span}后重置',
        noReset: '无重置时间',
        day: '{n} 天',
        hour: '{n} 小时',
        minute: '{n} 分钟',
        soon: '即将',
        windowFiveHour: '5 小时',
        windowWeekly: '每周',
        windowHours: '{n} 小时',
        windowDays: '{n} 天',
        windowMinutes: '{n} 分钟',
        'group-code-review': '代码审查',
        noWindows: '这次没有返回额度窗口。',
        'quota-signed-out': '登录后显示额度。',
        'quota-token-stale': '登录已过期。发送一条消息会自动刷新，或重新登录。',
        'quota-token-rejected': 'OpenAI 拒绝了这次登录，请重新登录。',
        'quota-throttled': '查询太频繁，稍后再刷新。',
        'quota-blocked': '请求被 ChatGPT 的防护拦截，与登录无关，稍后再刷新。',
        'quota-unavailable': '暂时读不到额度，请检查网络后刷新。',
        'quota-stopped': '插件已停止。',
      },
      en: {
        nav: 'ChatGPT Link',
        intro: 'Use GPT models in DSH with your ChatGPT account. Quota and inference use the same account.',
        account: 'ChatGPT account',
        signedIn: 'Signed in',
        signedOut: 'Not signed in',
        signingIn: 'Signing in…',
        loginCancelled: 'Sign-in cancelled',
        loginFailed: 'Sign-in failed',
        signedOutHint: 'Sign in to pick GPT models in the model list.',
        signedInHint: 'GPT models in the model list are ready to use.',
        signIn: 'Sign in with ChatGPT',
        signOut: 'Sign out',
        cancel: 'Cancel',
        submit: 'Submit',
        chooseMethod: 'Choose how to sign in',
        method_browser: 'Browser (recommended)',
        method_device_code: 'Device code',
        browserOpened: 'The sign-in page is open in your browser. This updates once you finish.',
        browserFallback: 'Browser did not open?',
        openManually: 'Open the sign-in page',
        deviceCode: 'Enter this code on the verification page:',
        openVerification: 'Open the verification page',
        pasteCallback: 'Browser did not return after signing in? Paste the full address from its address bar here.',
        revokedOk: 'Signed out, and the session was ended at OpenAI.',
        revokedFailed: 'Signed out here, but the session at OpenAI could not be ended. Remove it under ChatGPT Settings → Security → Active sessions.',
        NO_FLOW: 'No ChatGPT sign-in flow was found. Check that DSH mounts dsh-llm-pi-ai.',
        ALREADY_IN_FLIGHT: 'A sign-in is already running.',
        NOT_COMMITTED: 'The sign-in finished without storing a credential. Try again.',
        UNKNOWN_METHOD: 'That sign-in method is not available.',
        'bad-request': 'The request was malformed.',
        'login-failed': 'The sign-in did not complete. Try again.',
        'logout-failed': 'Sign-out did not finish: the stored sign-in could not be removed. Try again.',
        quota: 'Quota',
        refresh: 'Refresh',
        refreshing: 'Refreshing',
        updatedJustNow: 'Updated just now',
        updatedAt: 'Updated {time}',
        staleAt: 'Out of date, as of {time}',
        limitReached: 'Limit reached',
        used: '{n}% used',
        resetsIn: 'Resets in {span}',
        noReset: 'No reset time',
        day: '{n}d',
        hour: '{n}h',
        minute: '{n}m',
        soon: 'a moment',
        windowFiveHour: '5 hours',
        windowWeekly: 'Weekly',
        windowHours: '{n} hours',
        windowDays: '{n} days',
        windowMinutes: '{n} minutes',
        'group-code-review': 'Code review',
        noWindows: 'This response included no quota window.',
        'quota-signed-out': 'Sign in to see your quota.',
        'quota-token-stale': 'The sign-in has expired. Sending a message refreshes it, or sign in again.',
        'quota-token-rejected': 'OpenAI refused this sign-in. Sign in again.',
        'quota-throttled': 'Too many checks. Refresh again shortly.',
        'quota-blocked': 'ChatGPT’s edge protection stopped this request; the sign-in is fine. Refresh again shortly.',
        'quota-unavailable': 'Quota is unavailable right now. Check the network, then refresh.',
        'quota-stopped': 'The plugin has stopped.',
      },
    }

    Object.assign(copy.en, {
      accounts: 'ChatGPT accounts', addAccount: 'Add account', accountLabel: 'Account label', signInAgain: 'Sign in again',
      rename: 'Rename', remove: 'Remove', confirmRemove: 'Remove this account’s local authorization? Bound sessions will stop until you select another account. This does not revoke the session at OpenAI.',
      confirm: 'Confirm removal', emptyAccounts: 'No accounts yet. Add an account, then sign in explicitly.',
      sessionAccount: 'ChatGPT account for this session', chooseAccount: 'Choose an account',
      unconfigured: 'Not signed in', loading: 'Loading…', busySession: 'Account switching is unavailable while this session is busy.',
      isolatedHint: 'For account isolation, select “ChatGPT (session account)” (chatgpt-session) in the model picker. This control never changes your model automatically.',
      requestFailed: 'Request failed. Retry or refresh.', retry: 'Retry', subagentHint: 'Account selection is unavailable for subagents.',
    })
    Object.assign(copy.zh, {
      accounts: 'ChatGPT 账号', addAccount: '添加账号', accountLabel: '账号名称', rename: '重命名', signInAgain: '重新登录',
      remove: '移除', confirmRemove: '移除此账号的本地授权？绑定的会话将停止，直到重新选择账号。此操作不会撤销 OpenAI 端的会话。', confirm: '确认移除',
      emptyAccounts: '暂无账号。请先添加账号，再手动登录。', sessionAccount: '此会话的 ChatGPT 账号',
      chooseAccount: '选择账号', unconfigured: '未登录', loading: '正在加载…',
      busySession: '会话忙碌时不能切换账号。',
      isolatedHint: '如需账号隔离，请在模型选择器中选择 “ChatGPT (session account)”（chatgpt-session）。此控件不会自动更改模型。',
      requestFailed: '请求失败，请重试或刷新。', retry: '重试', subagentHint: '子代理不能选择账号。',
    })
    copy.ru = { ...copy.en,
      nav: 'ChatGPT Link', intro: 'Несколько аккаунтов ChatGPT с отдельным выбором для каждой сессии.',
      account: 'Аккаунт ChatGPT', signedIn: 'Вход выполнен', signedOut: 'Вход не выполнен',
      signingIn: 'Выполняется вход…', loginCancelled: 'Вход отменён', loginFailed: 'Не удалось войти',
      signedOutHint: 'Войдите в этот аккаунт явным действием.', signedInHint: 'Аккаунт готов к выбору в сессии.',
      signIn: 'Войти через ChatGPT', signInAgain: 'Войти повторно', cancel: 'Отмена', submit: 'Отправить', chooseMethod: 'Выберите способ входа',
      method_browser: 'Через браузер (рекомендуется)', method_device_code: 'Код устройства',
      browserOpened: 'Завершите вход на открытой странице. Состояние обновится автоматически.',
      browserFallback: 'Браузер не открылся?', openManually: 'Открыть страницу входа',
      deviceCode: 'Введите этот код на странице подтверждения:', openVerification: 'Открыть страницу подтверждения',
      pasteCallback: 'Если возврат не произошёл, вставьте полный адрес из адресной строки после авторизации.',
      quota: 'Квота', refresh: 'Обновить', refreshing: 'Обновление', updatedJustNow: 'Только что',
      updatedAt: 'Обновлено: {time}', staleAt: 'Устаревшие данные: {time}', limitReached: 'Исчерпано',
      used: 'Использовано {n}%', resetsIn: 'Сброс через {span}', noReset: 'Время сброса неизвестно',
      day: '{n} дн.', hour: '{n} ч', minute: '{n} мин', soon: 'скоро',
      windowFiveHour: '5 часов', windowWeekly: 'Неделя', windowHours: '{n} ч', windowDays: '{n} дн.', windowMinutes: '{n} мин',
      noWindows: 'Нет данных об интервалах квоты.',
      'quota-signed-out': 'Войдите для просмотра квоты.', 'quota-unavailable': 'Не удалось получить квоту.',
      'quota-token-stale': 'Вход устарел. Войдите снова.', 'quota-token-rejected': 'OpenAI отклонил вход. Войдите снова.',
      'quota-throttled': 'Слишком много запросов. Повторите позже.', 'quota-blocked': 'Запрос заблокирован защитой ChatGPT.',
      'quota-stopped': 'Плагин остановлен.', accounts: 'Аккаунты ChatGPT', addAccount: 'Добавить аккаунт',
      accountLabel: 'Название аккаунта', rename: 'Переименовать', remove: 'Удалить',
      confirmRemove: 'Удалить локальную авторизацию аккаунта? Привязанные сессии остановятся до выбора другого аккаунта. Сеанс на стороне OpenAI не отзывается.', confirm: 'Подтвердить удаление',
      emptyAccounts: 'Аккаунтов пока нет. Добавьте аккаунт, затем явно выполните вход.',
      sessionAccount: 'Аккаунт ChatGPT этой сессии', chooseAccount: 'Выберите аккаунт',
      unconfigured: 'Вход не выполнен', loading: 'Загрузка…', busySession: 'Нельзя менять аккаунт, пока сессия занята.',
      isolatedHint: 'Для изоляции выберите в моделях «ChatGPT (session account)» (chatgpt-session). Этот переключатель не меняет модель автоматически.',
      requestFailed: 'Запрос не выполнен. Повторите или обновите страницу.', retry: 'Повторить',
      subagentHint: 'Выбор аккаунта недоступен для субагентов.',
    }

    Object.assign(copy.ru, { sessionAccount: 'ChatGPT', manageAccount: 'Управление аккаунтом', setupHint: '1. Добавьте аккаунты и войдите в них. 2. Выберите аккаунт в чате. 3. Выберите модель из ChatGPT (session account).', routeHint: 'Работает с моделями ChatGPT (session account). Старый OpenAI Codex использует общий аккаунт.', accountDetails: 'Название и удаление', inheritedAccount: 'Аккаунт родителя' })
    Object.assign(copy.en, { sessionAccount: 'ChatGPT', manageAccount: 'Manage account', setupHint: '1. Add accounts and sign in. 2. Choose an account in chat. 3. Choose a model under ChatGPT (session account).', routeHint: 'Uses ChatGPT (session account) models. Legacy OpenAI Codex uses the shared account.', accountDetails: 'Name and removal', inheritedAccount: 'Parent account' })
    Object.assign(copy.zh, { sessionAccount: 'ChatGPT', manageAccount: '管理账号', setupHint: '1. 添加账号并登录。2. 在聊天中选择账号。3. 选择 ChatGPT (session account) 模型。', routeHint: '适用于 ChatGPT (session account) 模型，旧 Codex 路由使用共享账号。', accountDetails: '名称与移除', inheritedAccount: '父会话账号' })

    const css = `
.gl{width:100%;max-width:760px;color:var(--dsw-alias-label-primary);display:flex;flex-direction:column;gap:14px;font-size:14px;line-height:22px}
.gl-account{border:1px solid var(--dsw-alias-settings-card-stroke,var(--dsw-alias-border-l2));border-radius:14px;overflow:hidden;background:var(--dsw-alias-settings-card-fill)}
.gl-subagent-setup{padding:16px;display:flex;flex-direction:column;gap:10px;min-width:0;box-sizing:border-box}
.gl-subagent-setup>.gl-account-heading{padding:0;margin:0;font-size:14px;line-height:22px}
.gl-subagent-setup>.gl-note{max-width:62ch}
.gl-setup-status{display:flex;align-items:center;gap:8px;color:var(--dsw-alias-label-primary);font-weight:500}
.gl-subagent-setup>.gl-choices{padding-top:4px;gap:8px}
.gl-subagent-setup .gl-sub{padding:12px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-alias-bg-layer-1)}
.gl-subagent-setup .gl-sub ul{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:6px}
.gl-subagent-setup .gl-sub li{padding:6px 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.gl-subagent-setup .gl-btn{max-width:100%;height:auto;min-height:32px;padding:6px 12px;white-space:normal;text-align:center;justify-content:center;line-height:18px}
.gl-account>.gl-card{border:0;border-radius:0;background:transparent}
.gl-account>.gl-card+.gl-card{border-top:1px solid var(--dsw-alias-border-l2)}
.gl-account-heading{padding:14px 16px 0;font-weight:600;overflow-wrap:anywhere}
.gl-account-heading .gl-search-slot{display:inline-flex;flex-wrap:wrap;gap:5px;margin-inline-start:10px;font-size:12px;font-weight:400;color:var(--dsw-alias-label-secondary)}
.gl-search-slot code{user-select:all;direction:ltr;unicode-bidi:isolate}
.gl-account-manage{border-top:1px solid var(--dsw-alias-border-l2);padding:10px 14px}
.gl-account-manage>summary{cursor:pointer;color:var(--dsw-alias-label-secondary);font-size:12px}
.gl-account-manage .gl-row{padding:12px 0 0;flex-wrap:wrap;gap:8px}
.gl-account-manage .gl-input{flex:1 1 180px;width:100%}
.gl-account .gl-desc{display:none}
.gl-account .gl-windows{gap:12px}
.gl-account .gl-head,.gl-account .gl-row,.gl-account .gl-title{flex-wrap:wrap}
.gl-account .gl-main{flex-basis:160px;overflow-wrap:anywhere}
.gl-account .gl-end{margin-left:auto}
.gl-account .gl-head-meta{white-space:normal}
.gl-dock{display:inline-flex;align-items:center;gap:6px;min-width:0;max-width:300px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:20px}
.gl-dock select{width:170px;max-width:100%;min-width:0;height:28px;border:1px solid var(--dsw-alias-border-l3);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;padding:0 6px;text-overflow:ellipsis}
.gl-dock select:disabled{opacity:.6}
.gl-dock-help{cursor:help;flex:none;font-size:12px}
.gl-dock-error{font-size:11px;color:var(--dsw-alias-state-error-primary)}
@media(max-width:600px){.gl-form{flex-wrap:wrap}.gl-form>.gl-input{flex-basis:100%}.gl-dock{max-width:230px}.gl-dock select{width:145px}}
.gl-heading{margin:0;font-size:18px;font-weight:600;line-height:26px}
.gl-intro{margin:-6px 0 0;color:var(--dsw-alias-label-tertiary);font-size:13px;line-height:20px}
.gl-card{border:.5px solid var(--dsw-alias-settings-card-stroke);border-radius:var(--dsw-radius-xl);background:var(--dsw-alias-settings-card-fill);display:flex;flex-direction:column;min-width:0;overflow:hidden}
.gl-row{display:flex;align-items:center;gap:12px;padding:14px;min-width:0}
.gl-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.gl-title{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:500;line-height:20px;min-width:0}
.gl-desc{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px;overflow-wrap:anywhere}
.gl-end{flex:none;display:flex;align-items:center;gap:8px}
.gl-dot{width:8px;height:8px;border-radius:50%;flex:none;background:var(--dsw-alias-label-tertiary)}
.gl-dot[data-tone="ok"]{background:var(--dsw-alias-state-success-primary)}
.gl-dot[data-tone="busy"]{background:var(--dsw-alias-state-business-primary);animation:gl-pulse 1.2s ease-in-out infinite}
.gl-dot[data-tone="error"]{background:var(--dsw-alias-state-error-primary)}
@keyframes gl-pulse{50%{opacity:.35}}
@media (prefers-reduced-motion:reduce){.gl-dot[data-tone="busy"]{animation:none}}
.gl-chip{border-radius:var(--dsw-radius-xs);background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-secondary);padding:0 6px;font-size:12px;line-height:18px;font-weight:400}
.gl-chip[data-tone="error"]{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,transparent);color:var(--dsw-alias-state-error-primary)}
.gl-btn{height:32px;border-radius:var(--dsw-radius-md);border:.5px solid var(--dsw-alias-border-l3);background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;padding:0 12px;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:6px}
.gl-btn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}
.gl-btn:disabled{opacity:.5;cursor:default}
.gl-btn:focus-visible,.gl-icon:focus-visible,.gl-input:focus-visible,.gl-link:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color);outline-offset:2px}
.gl-btn[data-kind="primary"]{background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground);border-color:transparent;font-weight:500}
.gl-btn[data-kind="primary"]:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover,var(--dsw-alias-button-primary-fill))}
.gl-icon{width:28px;height:28px;border-radius:var(--dsw-radius-sm);border:0;background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0}
.gl-icon:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.gl-icon:disabled{cursor:default}
.gl-icon[data-spin="true"] svg{animation:gl-spin .9s linear infinite}
@keyframes gl-spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.gl-icon[data-spin="true"] svg{animation:none}}
.gl-sub{border-top:.5px solid var(--dsw-alias-border-l2);padding:12px 14px;display:flex;flex-direction:column;gap:10px}
.gl-note{margin:0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;overflow-wrap:anywhere}
.gl-note[data-tone="error"]{border-radius:var(--dsw-radius-lg);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,transparent);color:var(--dsw-alias-state-error-primary);padding:8px 10px}
.gl-link{color:var(--dsw-alias-state-business-primary);font:inherit;font-size:12px;background:0 0;border:0;padding:0;cursor:pointer;text-decoration:none}
.gl-link:hover{text-decoration:underline}
.gl-code{font-family:var(--ds-font-family-code,ui-monospace,monospace);font-size:20px;line-height:28px;letter-spacing:.12em;font-weight:500}
.gl-choices{display:flex;flex-wrap:wrap;gap:8px}
.gl-form{display:flex;gap:8px;min-width:0}
.gl-input{flex:1;min-width:0;height:32px;border-radius:var(--dsw-radius-md);border:.5px solid var(--dsw-alias-border-l3);background:var(--dsw-alias-bg-layer-1);color:inherit;font:inherit;font-size:13px;padding:0 10px}
.gl-head{display:flex;align-items:center;gap:8px;padding:12px 14px 0}
.gl-head-title{font-size:14px;font-weight:500;line-height:20px}
.gl-head-meta{margin-left:auto;color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px;font-variant-numeric:tabular-nums;white-space:nowrap}
.gl-windows{display:flex;flex-direction:column;gap:16px;padding:14px}
.gl-window{display:flex;flex-direction:column;gap:6px}
.gl-window-top{display:flex;align-items:baseline;justify-content:space-between;gap:12px}
.gl-window-name{font-size:13px;line-height:20px}
.gl-window-used{font-size:13px;line-height:20px;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-secondary)}
.gl-window-used[data-tone="error"]{color:var(--dsw-alias-state-error-primary)}
.gl-track{height:6px;border-radius:999px;background:var(--dsw-alias-bg-module-platform);box-shadow:inset 0 0 0 .5px var(--dsw-alias-border-l2);overflow:hidden}
.gl-fill{height:100%;border-radius:999px;background:var(--dsw-alias-brand-primary-new-colorprimary-new-color,var(--dsw-alias-brand-primary));transition:width .4s ease}
.gl-fill[data-tone="error"]{background:var(--dsw-alias-state-error-primary)}
@media (prefers-reduced-motion:reduce){.gl-fill{transition:none}}
.gl-window-reset{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px;font-variant-numeric:tabular-nums}
.gl-skeleton{height:12px;border-radius:var(--dsw-radius-xs);background:var(--dsw-alias-bg-skeleton)}
`

    function text(t, key, vars) {
      let value = t(key)
      if (vars) {
        for (const name of Object.keys(vars)) value = value.split(`{${name}}`).join(vars[name])
      }
      return value
    }

    /** A translation, or null when the key is not one of ours. */
    function known(t, key) {
      const value = t(key)
      return value === key ? null : value
    }

    const RefreshIcon = h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true },
      h('path', { d: 'M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 2.5v3h-3', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' }))

    const ModelStar = h('svg', { className: 'gl-model-star', width: 11, height: 11, viewBox: '0 0 16 16', fill: 'currentColor', 'aria-hidden': true },
      h('path', { d: 'M8 1.5l1.9 4.2 4.6.5-3.4 3.1.9 4.7L8 11.7 4 14l.9-4.7-3.4-3.1 4.6-.5z' }))

    const CloseIcon = h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true },
      h('path', { d: 'M4 4l8 8M12 4l-8 8', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }))

    function shortTime(ms) {
      return new Date(ms).toLocaleString(undefined, { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    }

    function clockTime(ms) {
      return new Date(ms).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    }

    /** "4 小时 12 分钟" / "4h 12m": the two largest units, which is what a person plans around. */
    function span(t, ms) {
      const minutes = Math.max(0, Math.round(ms / 60000))
      if (minutes < 1) return text(t, 'soon')
      const days = Math.floor(minutes / 1440)
      const hours = Math.floor((minutes % 1440) / 60)
      const mins = minutes % 60
      const parts = []
      if (days > 0) parts.push(text(t, 'day', { n: String(days) }))
      if (hours > 0) parts.push(text(t, 'hour', { n: String(hours) }))
      if (days === 0 && mins > 0) parts.push(text(t, 'minute', { n: String(mins) }))
      return parts.slice(0, 2).join(' ')
    }

    /**
     * Name a window by its length, which is what a person recognizes; `primary` and
     * `secondary` are the backend's slots, not names. A prefixed id belongs to a limit other
     * than the main one, so its group leads the label.
     */
    function windowLabel(t, window) {
      const mins = window.windowDurationMins
      const length = mins == null
        ? window.id
        : mins === 300
          ? text(t, 'windowFiveHour')
          : mins === 10080
            ? text(t, 'windowWeekly')
            : mins % 1440 === 0
              ? text(t, 'windowDays', { n: String(mins / 1440) })
              : mins % 60 === 0
                ? text(t, 'windowHours', { n: String(mins / 60) })
                : text(t, 'windowMinutes', { n: String(mins) })
      const cut = window.id.lastIndexOf(':')
      if (cut < 0) return length
      const group = window.id.slice(0, cut)
      return `${known(t, `group-${group}`) ?? group} · ${length}`
    }

    function planName(plan) {
      return plan ? plan.charAt(0).toUpperCase() + plan.slice(1) : null
    }

    // Cookie-authenticated, document-relative URLs preserve a mounted Host path.
    let defaultsCsrfToken = null
    let resetCsrfToken = null
    async function request(path, body, signal) {
      if (!/^api\/chatgpt-(accounts|auth|quota)(\?|$)/.test(path)) return fetchJson(path, body, signal)
      // Bound the entire operation, including the response body and bridges that ignore abort.
      if (signal?.aborted) throw new Error('CANCELLED')
      const controller = new AbortController()
      const cancel = () => controller.abort(new Error('CANCELLED'))
      signal?.addEventListener('abort', cancel, { once: true })
      const timeout = setTimeout(() => controller.abort(new Error('REQUEST_TIMEOUT')), path.startsWith('api/chatgpt-quota') ? 40_000 : 15_000)
      try {
        const aborted = new Promise((_, reject) => controller.signal.addEventListener('abort', () => reject(controller.signal.reason), { once: true }))
        return await Promise.race([fetchJson(path, body, controller.signal), aborted])
      } finally {
        clearTimeout(timeout)
        signal?.removeEventListener('abort', cancel)
      }
    }
    async function fetchJson(path, body, signal) {
      const defaultsRequest = path === 'api/chatgpt-defaults'
      if (defaultsRequest && body !== undefined && !defaultsCsrfToken) {
        await request('api/chatgpt-defaults', undefined, signal)
        if (!defaultsCsrfToken) throw new Error('DEFAULT_CSRF_INVALID')
      }
      const resetRequest = path.startsWith('api/chatgpt-resets')
      if (resetRequest && body !== undefined && !resetCsrfToken) {
        await request('api/chatgpt-resets?accountId=' + encodeURIComponent(body.accountId), undefined, signal)
        if (!resetCsrfToken) throw new Error('RESET_CSRF_INVALID')
      }
      const response = await fetch(path, {
        method: body === undefined ? 'GET' : 'POST', cache: 'no-store', credentials: 'same-origin', signal,
        headers: { accept: 'application/json', ...(body === undefined ? {} : { 'content-type': 'application/json' }), ...(resetRequest && body !== undefined ? { 'x-chatgpt-reset-csrf': resetCsrfToken } : {}), ...(defaultsRequest && body !== undefined ? { 'x-chatgpt-defaults-csrf': defaultsCsrfToken } : {}) },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      })
      const result = await response.json().catch(() => null)
      if (resetRequest && body === undefined && typeof result?.csrfToken === 'string' && /^[a-f0-9]{64}$/.test(result.csrfToken)) resetCsrfToken = result.csrfToken
      if (resetRequest && result?.error === 'RESET_CSRF_INVALID') resetCsrfToken = null
      if (defaultsRequest && body === undefined && response.ok && typeof result?.csrfToken === 'string' && /^[a-f0-9]{64}$/.test(result.csrfToken)) defaultsCsrfToken = result.csrfToken
      if (defaultsRequest && result?.error === 'DEFAULT_CSRF_INVALID') defaultsCsrfToken = null
      if (!response.ok) throw new Error(typeof result?.error === 'string' ? result.error : `HTTP ${response.status}`)
      if (result?.ok === false || result?.error) throw new Error(typeof result.error === 'string' ? result.error : result.error?.message || 'Request failed')
      return result
    }
    const accountEvents = new EventTarget()
    function accountsChanged() { accountEvents.dispatchEvent(new Event('changed')) }
    function getAuth(accountId, signal) {
      return request(`api/chatgpt-auth?accountId=${encodeURIComponent(accountId)}`, undefined, signal)
    }
    function postAuth(accountId, body, signal) {
      return request('api/chatgpt-auth', { ...body, accountId }, signal)
    }
    function accountErrorKey(code) {
      if (code === 'ALREADY_IN_FLIGHT') return 'LOGIN_IN_PROGRESS'
      if (code === 'SESSION_BUSY') return 'busySession'
      return ['ACCOUNT_BUSY', 'LOGIN_IN_PROGRESS', 'CREDENTIAL_READ_FAILED', 'CREDENTIAL_DELETE_FAILED', 'CREDENTIAL_WRITE_FAILED',
        'NO_FLOW', 'NOT_COMMITTED', 'UNKNOWN_METHOD', 'login-failed', 'logout-failed', 'REQUEST_TIMEOUT'].includes(code) ? code : 'requestFailed'
    }
    function watchAccounts(sessionId, publish) {
      const lifetime = new AbortController()
      const active = new Set(), errors = new Map()
      let snapshot = null, readError = '', reading, revision = 0
      const emit = () => publish({ sessionId, snapshot, error: errors.get('') || readError, pending: active.has(''),
        pendingIds: new Set(active), errors: new Map(errors), refresh, mutate })
      const load = async (force = false) => {
        if (lifetime.signal.aborted || (reading && !force)) return
        reading?.abort()
        const controller = reading = new AbortController()
        try {
          const next = await request(`api/chatgpt-accounts${sessionId ? `?sessionId=${encodeURIComponent(sessionId)}` : ''}`, undefined, controller.signal)
          if (!Array.isArray(next?.accounts)) throw new Error()
          if (!controller.signal.aborted) { snapshot = next; readError = ''; emit() }
        } catch (e) {
          if (!controller.signal.aborted) { readError = accountErrorKey(e?.message); emit() }
        } finally { if (reading === controller) reading = null }
      }
      const refresh = () => { errors.delete(''); return load(true) }
      const onChange = () => { ++revision; void load(true) }
      const mutate = async (body) => {
        // Session selection is exclusive. Settings mutations only lock their own row.
        const key = body.action === 'select' ? '' : body.accountId ?? ''
        if (lifetime.signal.aborted || active.has(key)) return false
        const ticket = ++revision, isolated = !active.size
        active.add(key); errors.delete(key); reading?.abort(); emit()
        try {
          const next = await request('api/chatgpt-accounts', body, lifetime.signal)
          if (lifetime.signal.aborted) return false
          if (!Array.isArray(next?.accounts) || (body.action === 'select' && next.sessionAccountId !== body.accountId)) throw new Error()
          if (body.action === 'remove') invalidateCatalog(body.accountId)
          // Concurrent POST snapshots can arrive out of order. Reconcile those via GET.
          if (isolated && ticket === revision) { snapshot = next; readError = '' }
          accountsChanged()
          return true
        } catch (e) {
          if (!lifetime.signal.aborted) {
            if (body.action === 'select') snapshot = null
            errors.set(key, accountErrorKey(e?.message))
            void load(true)
          }
          return false
        } finally {
          active.delete(key)
          if (!lifetime.signal.aborted) emit()
        }
      }
      emit(); void load()
      accountEvents.addEventListener('changed', onChange)
      window.addEventListener('focus', onChange)
      const timer = setInterval(() => void load(), 5000)
      return () => {
        lifetime.abort(); reading?.abort(); clearInterval(timer)
        accountEvents.removeEventListener('changed', onChange); window.removeEventListener('focus', onChange)
      }
    }
    function useAccounts(sessionId) {
      const [view, setView] = React.useState(null)
      React.useEffect(() => watchAccounts(sessionId, setView), [sessionId])
      return view && view.sessionId === sessionId ? view : { pending: true, refresh: () => {}, mutate: async () => false }
    }

    /** What the flow is asking, in this page's words where the question is one we recognize. */
    function PromptArea({ t, prompt, busy, send }) {
      const [draft, setDraft] = React.useState('')
      React.useEffect(() => {
        setDraft('')
      }, [prompt.id])

      if (prompt.kind === 'select') {
        return h('div', { className: 'gl-sub' },
          h('p', { className: 'gl-note' }, text(t, 'chooseMethod')),
          h('div', { className: 'gl-choices' }, (prompt.options ?? []).map((option, index) =>
            h('button', {
              key: option.id,
              type: 'button',
              className: 'gl-btn',
              'data-kind': index === 0 ? 'primary' : undefined,
              disabled: busy,
              onClick: () => void send({ action: 'answer', id: prompt.id, value: option.id }),
            }, known(t, `method_${option.id}`) ?? option.label))),
        )
      }
      const isCallback = typeof prompt.placeholder === 'string' && prompt.placeholder.includes('/auth/callback')
      const label = isCallback ? text(t, 'pasteCallback') : prompt.message
      return h('div', { className: 'gl-sub' },
        h('p', { className: 'gl-note' }, label),
        h('form', {
          className: 'gl-form',
          onSubmit: (event) => {
            event.preventDefault()
            void send({ action: 'answer', id: prompt.id, value: draft })
          },
        },
          h('input', {
            className: 'gl-input',
            type: prompt.kind === 'secret' ? 'password' : 'text',
            value: draft,
            placeholder: prompt.placeholder ?? '',
            'aria-label': label,
            onChange: (event) => setDraft(event.target.value),
          }),
          h('button', { type: 'submit', className: 'gl-btn', disabled: busy || draft === '' }, text(t, 'submit')),
        ),
      )
    }

    /** The page the flow announced: a device code to type, or a sign-in page already opened. */
    function NoticeArea({ t, notice }) {
      if (notice.code) {
        return h('div', { className: 'gl-sub' },
          h('p', { className: 'gl-note' }, text(t, 'deviceCode')),
          h('div', { className: 'gl-code' }, notice.code),
          notice.url
            ? h('a', { className: 'gl-link', href: notice.url, target: '_blank', rel: 'noreferrer' }, text(t, 'openVerification'))
            : null,
        )
      }
      if (notice.url) {
        return h('div', { className: 'gl-sub' },
          h('p', { className: 'gl-note' },
            text(t, 'browserOpened'), ' ',
            text(t, 'browserFallback'), ' ',
            h('a', { className: 'gl-link', href: notice.url, target: '_blank', rel: 'noreferrer' }, text(t, 'openManually'))),
        )
      }
      return h('div', { className: 'gl-sub' }, h('p', { className: 'gl-note' }, notice.message))
    }

    // A stored grant alone does not establish access; a quota error alone does not revoke it.
    function accessLabel(card) {
      const status = card?.diagnostic?.status
      if (card?.message === 'quota-reauth-required' || card?.message === 'quota-signed-out') return 'authRequired'
      if (card?.diagnostic?.stage === 'credentials' && card.diagnostic.reason === 'read') return 'CREDENTIAL_READ_FAILED'
      if (card?.diagnostic?.reason === 'write') return 'CREDENTIAL_WRITE_FAILED'
      if (['invalid', 'changed', 'revoked', 'missing'].includes(card?.diagnostic?.reason)) return 'checkFailed'
      if (card?.message === 'quota-token-rejected' || card?.message === 'quota-blocked' || card?.diagnostic?.reason === 'blocked' ||
        (status >= 400 && status < 500 && status !== 408 && status !== 429)) return 'checkRejected'
      if (card?.status === 'logged-in' && card.freshness === 'fresh' && !card.diagnostic) return 'authVerified'
      return card ? 'checkUnavailable' : 'authSaved'
    }
    function AccountCard({ t, auth, card, busy, send, actionError }) {
      const status = auth.status
      const pending = status === 'pending'
      const signedIn = status === 'signed-in'
      const plan = planName(card?.planType)
      const title = signedIn ? accessLabel(card) : pending ? 'signingIn' : status === 'cancelled' ? 'loginCancelled' : status === 'failed' ? 'loginFailed' : 'signedOut'
      const tone = title === 'authVerified' ? 'ok' : pending ? 'busy' : status === 'failed' || (signedIn && title !== 'authSaved') ? 'error' : undefined
      const error = actionError || (signedIn && auth.code === 'login-failed' ? 'reloginFailed' : auth.code && accountErrorKey(auth.code))
      const revokedNote = auth?.revoked === true
        ? text(t, 'revokedOk')
        : auth?.revoked === false
          ? text(t, 'revokedFailed')
          : null

      return h('section', { className: 'gl-card', 'aria-label': text(t, 'account') },
        h('div', { className: 'gl-row' },
          h('span', { className: 'gl-dot', 'data-tone': tone, 'aria-hidden': true }),
          h('div', { className: 'gl-main' },
            h('div', { className: 'gl-title', role: 'status' },
              h('span', null, text(t, title)),
              signedIn && plan ? h('span', { className: 'gl-chip' }, plan) : null,
            ),
          ),
          h('div', { className: 'gl-end' },
            pending
              ? h('button', { type: 'button', className: 'gl-btn', disabled: busy, onClick: () => void send({ action: 'cancel' }) }, text(t, 'cancel'))
              : signedIn
                ? h('button', { type: 'button', className: 'gl-btn', disabled: busy, onClick: () => void send({ action: 'login' }) }, text(t, 'signInAgain'))
                : h('button', {
                  type: 'button',
                  className: 'gl-btn',
                  'data-kind': 'primary',
                  disabled: busy,
                  onClick: () => void send({ action: 'login' }),
                }, text(t, 'signIn')),
          ),
        ),
        pending && auth?.notice ? h(NoticeArea, { t, notice: auth.notice }) : null,
        pending && auth?.prompt ? h(PromptArea, { t, prompt: auth.prompt, busy, send }) : null,
        error ? h('div', { className: 'gl-sub' }, h('p', { className: 'gl-note', role: 'alert', 'data-tone': 'error' }, text(t, error))) : null,
        !error && revokedNote
          ? h('div', { className: 'gl-sub' }, h('p', { className: 'gl-note', 'data-tone': auth.revoked ? undefined : 'error' }, revokedNote))
          : null,
      )
    }

    Object.assign(copy.ru, { remaining: 'Остаётся {n}%', resetCountdown: 'До сброса: {span}', gptAccountsBlock: 'Аккаунты ChatGPT', otherProvidersBlock: 'Другие провайдеры', quotaStale: 'Данные устарели', quotaWeekly: 'Недельный лимит', quotaFiveHour: 'Лимит на 5 часов' })
    Object.assign(copy.en, { remaining: '{n}% remaining', resetCountdown: 'Resets in: {span}', gptAccountsBlock: 'ChatGPT accounts', otherProvidersBlock: 'Other providers', quotaStale: 'Outdated data', quotaWeekly: 'Weekly limit', quotaFiveHour: '5-hour limit' })
    Object.assign(copy.zh, { remaining: '剩余 {n}%', resetCountdown: '重置倒计时：{span}', gptAccountsBlock: 'ChatGPT 账号', otherProvidersBlock: '其他提供方', quotaStale: '数据已过期', quotaWeekly: '每周限额', quotaFiveHour: '5 小时限额' })
    // Factory injection: after copy.ru is defined, before locale registration.
    // Existing lexical dependencies: React, h, copy, request(path, body, signal).
    // Render ONLY inside the weekly RemainingQuota block, below the fan cards:
    // h(ResetMenu, { t, accountId, accountLabel, disabled, onConsumed })
    // Source: designbookmark.com/motion-src/dynamic-menu/{menu.js,menu.css}
    // and shared/{motion.js,tokens.css}. No shared Motion globals or autoplay.
    Object.assign(copy.en, {
      resetLimit: 'Reset limit', resetRefresh: 'Refresh resets', resetLoading: 'Loading resets…',
      resetEmpty: 'No available resets.', resetError: 'Could not load resets. Refresh to try again.',
      resetExpires: 'Expires: {time}', resetNoExpiry: 'Expiration not provided', resetType: 'Reset type: {type}',
      resetUnknownType: 'Unspecified', resetStepOne: 'Warning · 1 of 2', resetStepTwo: 'Final warning · 2 of 2',
      resetWarningOne: 'Account: {account}. {type}. This permanently spends one reset. This is not the automatic quota reset timer.',
      resetWarningTwo: 'Account: {account}. {type}. Spending this reset cannot be undone. Continue only if you want to spend it now.',
      resetContinue: 'Continue to final warning', resetSpend: 'Yes, spend reset', resetCancel: 'Cancel',
      resetUnknown: 'The result is unknown. Do not repeat the spend. Check quota and refresh the reset list.',
      resetDone: 'Reset spent. Quota refresh requested.', resetActionError: 'Confirmation failed. Cancel and refresh the list.',
      resetUpdated: 'List updated: {time}', resetFreshness: 'Freshness: {value}',
    })
    Object.assign(copy.ru, {
      resetLimit: 'Сброс лимита', resetRefresh: 'Обновить сбросы', resetLoading: 'Загрузка сбросов…',
      resetEmpty: 'Доступных сбросов нет.', resetError: 'Не удалось загрузить сбросы. Обновите список.',
      resetExpires: 'Действует до: {time}', resetNoExpiry: 'Срок действия не указан', resetType: 'Тип сброса: {type}',
      resetUnknownType: 'Не указан', resetStepOne: 'Предупреждение · 1 из 2', resetStepTwo: 'Последнее предупреждение · 2 из 2',
      resetWarningOne: 'Аккаунт: {account}. {type}. Будет безвозвратно потрачен один сброс. Это не таймер автоматического обновления квоты.',
      resetWarningTwo: 'Аккаунт: {account}. {type}. Расход этого сброса нельзя отменить. Продолжайте, только если хотите потратить его сейчас.',
      resetContinue: 'К последнему предупреждению', resetSpend: 'Да, потратить сброс', resetCancel: 'Отмена',
      resetUnknown: 'Результат неизвестен. Не повторяйте расход. Проверьте квоту и обновите список сбросов.',
      resetDone: 'Сброс потрачен. Запрошено обновление квоты.', resetActionError: 'Подтверждение не удалось. Отмените и обновите список.',
      resetUpdated: 'Список обновлён: {time}', resetFreshness: 'Актуальность: {value}',
    })
    Object.assign(copy.zh, {
      resetLimit: '重置额度', resetRefresh: '刷新重置次数', resetLoading: '正在加载重置次数…',
      resetEmpty: '没有可用的重置次数。', resetError: '无法加载重置次数，请刷新列表。',
      resetExpires: '有效期至：{time}', resetNoExpiry: '未提供有效期', resetType: '重置类型：{type}',
      resetUnknownType: '未指定', resetStepOne: '警告 · 第 1/2 步', resetStepTwo: '最终警告 · 第 2/2 步',
      resetWarningOne: '账号：{account}。{type}。这将永久消耗一次重置，并非额度自动恢复倒计时。',
      resetWarningTwo: '账号：{account}。{type}。消耗此重置无法撤销。仅在确定现在使用时继续。',
      resetContinue: '继续查看最终警告', resetSpend: '是，消耗一次重置', resetCancel: '取消',
      resetUnknown: '结果未知，请勿重复消耗。请检查额度并刷新重置列表。',
      resetDone: '已消耗重置，已请求刷新额度。', resetActionError: '确认失败，请取消并刷新列表。',
      resetUpdated: '列表更新时间：{time}', resetFreshness: '新鲜度：{value}',
    })

    copy.en.resetCodexType = 'Full reset of Codex rate limits'
    copy.ru.resetCodexType = 'Полный сброс лимитов Codex'
    copy.zh.resetCodexType = '完全重置 Codex 速率限制'

    copy.en.resetDescription = 'Restores eligible 5-hour/weekly Codex limits; does not change your plan.'
    copy.ru.resetDescription = 'Восстанавливает доступные 5-часовые/недельные лимиты Codex; не меняет тариф.'
    copy.zh.resetDescription = '恢复符合条件的 Codex 5 小时/每周额度；不会更改套餐。'
    copy.en.resetWait = 'Please wait…'
    copy.ru.resetWait = 'Подождите…'
    copy.zh.resetWait = '请稍候…'

    Object.assign(copy.ru, { resetNothing: 'Лимиты уже восстановлены: сейчас сбрасывать нечего.', resetNoCredit: 'Этот сброс больше недоступен. Обновите список.', resetAlready: 'Этот сброс уже был использован. Обновите список.' })
    Object.assign(copy.en, { resetNothing: 'Limits are already restored; nothing to reset now.', resetNoCredit: 'This reset is no longer available. Refresh the list.', resetAlready: 'This reset has already been used. Refresh the list.' })
    Object.assign(copy.zh, { resetNothing: '额度已恢复，目前无需重置。', resetNoCredit: '此次重置已不可用，请刷新列表。', resetAlready: '此次重置已使用，请刷新列表。' })
    Object.assign(copy.ru, { resetCardTitle: 'Полный сброс', resetCardsTitle: 'Доступные сбросы', resetCardExpiry: 'До {time}' })
    Object.assign(copy.en, { resetCardTitle: 'Full reset', resetCardsTitle: 'Available resets', resetCardExpiry: 'Until {time}' })
    Object.assign(copy.zh, { resetCardTitle: '完全重置', resetCardsTitle: '可用重置', resetCardExpiry: '有效期至 {time}' })
    function MiniCardOrb({ seed = 0, quota = false }) {
      return h('span', { className: 'gl-mini-orb', 'aria-hidden': true, style: { '--gl-orb-phase': '-' + (seed * 7.13).toFixed(2) + 's', '--gl-orb-direction': seed % 2 ? 'reverse' : 'normal' } }, h('span', { className: 'gl-card-orb' }, h('span', { className: 'gl-card-orb-sheen' })))
    }
    function ResetChoiceCard({ children, disabled, blocked, onClick, ...props }) {
      const node = React.useRef(null), engine = React.useRef(null)
      React.useEffect(() => {
        const element = node.current
        const media = matchMedia('(prefers-reduced-motion: reduce)')
        const base = .65 + Math.random() * .7
        const model = { rate: base, target: base, velocity: 0, lift: 0, liftTarget: 0, liftVelocity: 0, raf: 0, last: 0 }
        engine.current = model
        const animations = () => node.current?.getAnimations({ subtree: true }).filter(a => ['gl-orb-turn','gl-orb-drift','gl-orb-breathe'].includes(a.animationName)) ?? []
        const render = () => {
          if (!node.current) return
          node.current.style.transform = 'translateY(' + model.lift.toFixed(2) + 'px)'
          for (const animation of animations()) animation.updatePlaybackRate(Math.max(.5, model.rate))
        }
        const frame = time => {
          const dt = Math.min(model.last ? (time-model.last)/1000 : 1/60,1/30); model.last=time
          for(let i=0;i<4;i++) {
            model.velocity += (-260*(model.rate-model.target)-24*model.velocity)*dt/4; model.rate+=model.velocity*dt/4
            model.liftVelocity += (-420*(model.lift-model.liftTarget)-20*model.liftVelocity)*dt/4; model.lift+=model.liftVelocity*dt/4
          }
          render()
          if(Math.abs(model.rate-model.target)>.001||Math.abs(model.velocity)>.01||Math.abs(model.lift-model.liftTarget)>.01||Math.abs(model.liftVelocity)>.01)model.raf=requestAnimationFrame(frame)
          else {model.raf=0;model.last=0}
        }
        model.hot = value => {
          model.target=base*(value?2.8:1);model.liftTarget=value?-4:0
          if(media.matches){cancelAnimationFrame(model.raf);model.raf=0;model.lift=0;model.rate=base;render()}
          else if(!model.raf)model.raf=requestAnimationFrame(frame)
        }
        const reduce=()=>model.hot(false);media.addEventListener('change',reduce)
        render();return()=>{cancelAnimationFrame(model.raf);media.removeEventListener('change',reduce);engine.current=null;element?.style.removeProperty('transform')}
      }, [])
      return h('button', { ...props, ref: node, type:'button', disabled,
        onPointerEnter:()=>{if(!disabled)engine.current?.hot(true)},onPointerLeave:()=>engine.current?.hot(false),
        onFocus:()=>{if(!disabled)engine.current?.hot(true)},onBlur:()=>engine.current?.hot(false),
         'aria-disabled': blocked || undefined, onClick: event => { if (!blocked && !disabled) onClick?.(event) } },children)
    }

    Object.assign(copy.ru, {
      resetBusyError: 'Аккаунт занят работающей сессией. Дождитесь её завершения и выберите сброс снова.',
      resetAuthError: 'Авторизация аккаунта истекла или отклонена. Обновите авторизацию в настройках ChatGPT.',
      resetCreditError: 'Этот сброс уже недоступен или истёк. Обновите данные верхней кнопкой ↻.',
      resetConsentError: 'Подтверждение истекло или аккаунт изменился. Выберите сброс заново.',
      resetOriginError: 'Запрос заблокирован проверкой адреса окна DSH. Обновите страницу; если повторится, сообщите код ниже.',
      resetNetworkError: 'Сервис сбросов недоступен или ограничивает запросы. Повторите позже.',
    })
    Object.assign(copy.en, { resetBusyError: 'Account is busy in a running session. Wait for it to finish, then select the reset again.', resetAuthError: 'Account authorization expired or was rejected. Reauthorize in ChatGPT settings.', resetCreditError: 'This reset expired or is no longer available. Refresh using ↻ above.', resetConsentError: 'Confirmation expired or the account changed. Select the reset again.', resetOriginError: 'Blocked by the DSH origin check. Reload the page and report the code if it persists.', resetNetworkError: 'Reset service unavailable or rate limited. Try later.' })
    Object.assign(copy.zh, { resetBusyError: '账号正在被运行中的会话使用，请等待结束后重试。', resetAuthError: '账号授权已过期或被拒绝，请在设置中重新授权。', resetCreditError: '此重置已过期或不可用，请点击上方 ↻ 刷新。', resetConsentError: '确认已过期或账号已更改，请重新选择。', resetOriginError: 'DSH 来源检查已阻止请求，请刷新页面。', resetNetworkError: '重置服务不可用或请求受限，请稍后重试。' })
    function resetErrorKey(code) {
      if (code === 'ACCOUNT_BUSY' || code === 'LOGIN_IN_PROGRESS') return 'resetBusyError'
      if (['RESET_TOKEN_EXPIRED','RESET_SIGNED_OUT','RESET_AUTH','ACCOUNT_SIGNED_OUT'].includes(code)) return 'resetAuthError'
      if (code === 'RESET_CREDIT_UNAVAILABLE') return 'resetCreditError'
      if (['RESET_CONFIRMATION_INVALID','RESET_CONFIRMATION_EXPIRED','RESET_ACCOUNT_CHANGED'].includes(code)) return 'resetConsentError'
      if (code === 'RESET_FORBIDDEN_ORIGIN' || code === 'RESET_CSRF_INVALID') return 'resetOriginError'
      if (['RESET_NETWORK','RESET_THROTTLED','RESET_HTTP','RESET_UNAVAILABLE'].includes(code)) return 'resetNetworkError'
      return 'resetActionError'
    }
    function ResetMenu({ t, accountId, accountLabel, disabled, selecting, onConsumed, onBusyChange, autoOpen = false }) {
      const [open, setOpen] = React.useState(false)
      const [data, setData] = React.useState(null)
      const [flow, setFlow] = React.useState(null)
      const [busy, setBusy] = React.useState(false)
      const [message, setMessage] = React.useState('')
      const [errorCode, setErrorCode] = React.useState('')
      const root = React.useRef(null), head = React.useRef(null), body = React.useRef(null)
      const cancelButton = React.useRef(null), epoch = React.useRef(0), controller = React.useRef(null)
      const lock = React.useRef(false), armed = React.useRef(false), consuming = React.useRef(false)
      const flowRef = React.useRef(null)
      const cancelNonce = pending => {
        if (pending?.nonce) request('api/chatgpt-resets', { action: 'cancel', accountId: pending.accountId, nonce: pending.nonce }).catch(() => {})
      }
      const current = React.useRef({ accountId, open, disabled })
      current.current = { accountId, open, disabled }
      const menuId = React.useId()
      const tr = (key, vars) => {
        let value = t(key)
        Object.entries(vars || {}).forEach(([k, v]) => { value = String(value).split('{' + k + '}').join(String(v)) })
        return value
      }
      const stamp = value => {
        const date = new Date(value)
        return value && Number.isFinite(date.getTime()) ? date.toLocaleString() : tr('resetNoExpiry')
      }
      const typeText = credit => tr('resetType', { type: credit?.resetType === 'codex_rate_limits' ? tr('resetCodexType') : tr('resetUnknownType') })
      const invalidate = () => {
        if (consuming.current) return
        cancelNonce(flowRef.current); flowRef.current = null
        epoch.current++; controller.current?.abort(); controller.current = null
        lock.current = false; armed.current = false; setBusy(false); setFlow(null)
      }
      const close = () => { if (consuming.current) return; invalidate(); setOpen(false); head.current?.focus() }
      React.useEffect(() => {
        invalidate(); setOpen(autoOpen); setData(null); setMessage(''); setErrorCode('')
        if (autoOpen) void load(false)
        return () => { epoch.current++; controller.current?.abort(); if (!consuming.current) { cancelNonce(flowRef.current); flowRef.current = null } }
      }, [accountId, autoOpen])
      React.useEffect(() => { if (disabled && !consuming.current && flowRef.current) { invalidate(); setOpen(autoOpen) } }, [disabled, autoOpen])
      const load = async refresh => {
        if (!accountId || lock.current) return
        const token = ++epoch.current
        controller.current?.abort(); controller.current = new AbortController()
        lock.current = true; setBusy(true); setFlow(null); setMessage('')
        try {
          const result = await request(refresh ? 'api/chatgpt-resets' : 'api/chatgpt-resets?accountId=' + encodeURIComponent(accountId),
            refresh ? { action: 'list', accountId } : undefined, controller.current.signal)
          if (token !== epoch.current) return
          if (result?.error || !Array.isArray(result?.credits) || result.availableCount === null) throw new Error('invalid-list')
          setData(result)
        } catch (error) { if (token === epoch.current && error.name !== 'AbortError') { setData(null); setMessage('resetError') } }
        finally { if (token === epoch.current) { lock.current = false; setBusy(false) } }
      }
      const change = async (action, credit) => {
        if (lock.current || disabled || !open || !accountId) return
        if (action !== 'begin' && !armed.current) return
        if (action === 'advance' && flow?.stage !== 1 || action === 'consume' && flow?.stage !== 2) return
        armed.current = false; lock.current = true; setBusy(true); setMessage(''); setErrorCode('')
        const token = ++epoch.current
        const payload = action === 'begin' ? { creditId: credit.id } : { nonce: flow.nonce }
        if (action === 'consume') { consuming.current = true; try { onBusyChange?.(true) } catch (_) {} }
        try {
          const result = await request('api/chatgpt-resets', { action, accountId, ...payload })
          if (token !== epoch.current) {
            if (action !== 'consume') cancelNonce({ accountId, nonce: result?.nonce })
            else if (result?.outcome === 'reset') { try { onConsumed?.(accountId, result) } catch (_) {} }
            return
          }
          if (action === 'consume') {
            flowRef.current = null; setFlow(null); setData(null)
            const success = result?.outcome === 'reset'
            setMessage(({ reset: 'resetDone', nothing_to_reset: 'resetNothing', no_credit: 'resetNoCredit', already_redeemed: 'resetAlready' })[result?.outcome] ?? 'resetUnknown')
            if (success) { try { onConsumed?.(accountId, result) } catch (_) {} }
          } else {
            const stage = action === 'begin' ? 1 : 2
            if (result?.stage !== stage || typeof result.nonce !== 'string' || !result.nonce) throw new Error('invalid-confirmation')
            flowRef.current = { accountId, stage, nonce: result.nonce, credit: credit || flow.credit }
            setFlow(flowRef.current)
          }
        } catch (error) {
          if (token === epoch.current) {
            const code = typeof error?.message === 'string' && /^[A-Z_]{1,60}$/.test(error.message) ? error.message : 'RESET_REQUEST_FAILED'
            setFlow(null); if (action === 'consume') setData(null)
            setErrorCode(code)
            setMessage(action === 'consume' ? 'resetUnknown' : resetErrorKey(code))
          }
        } finally {
          if (action === 'consume') { consuming.current = false; try { onBusyChange?.(false) } catch (_) {} }
          if (token === epoch.current) { lock.current = false; setBusy(false) }
        }
      }
      // Every new warning focuses Cancel, not the next destructive action. A new
      // pointerdown or non-repeating keydown ON that stage's button must arm it.
      React.useEffect(() => { armed.current = false; if (flow) cancelButton.current?.focus() }, [flow?.stage])
      const arm = event => {
        if (event.type === 'pointerdown' && event.button === 0 && event.detail < 2 || event.type === 'keydown' && !event.repeat && (event.key === 'Enter' || event.key === ' ')) armed.current = true
      }
      const credits = (data?.credits || []).filter(c => c && c.status === 'available')
      const button = (label, onClick, extra) => h('button', { type: 'button', onClick, disabled: busy || disabled || !open, ...extra }, label)
      return h('div', {
        ref: root, className: 'gpt-reset-menu' + (autoOpen ? ' gpt-reset-auto' : '') + (flow ? ' gpt-reset-warning' : ''),
        onKeyDown: event => { if (event.key === 'Escape' && open) { event.preventDefault(); event.stopPropagation(); if (autoOpen) invalidate(); else close() } },
      }, flow ? h(MiniCardOrb, { seed: 23 }) : null, h('style', null, `
        .gpt-reset-warning{isolation:isolate;overflow:hidden;border-radius:9px}
        .gpt-reset-warning>.reset-body,.gpt-reset-warning>.reset-head{position:relative;z-index:1}
        .gpt-reset-warning>.reset-body{background:transparent}
        .gpt-reset-menu{position:relative;width:100%;max-width:100%;margin-top:6px;color:var(--dsw-alias-label-primary);font:inherit}
        .gpt-reset-menu button{font:inherit;font-size:12px;color:inherit;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-module-platform);border-radius:7px;padding:6px 9px;text-align:left;cursor:pointer;white-space:normal}
        .gpt-reset-menu button:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}
        .gpt-reset-menu button:disabled{opacity:.5;cursor:default}.gpt-reset-menu button:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}
        .gpt-reset-menu .reset-head{height:28px;display:inline-flex;align-items:center;gap:8px;padding:0 9px;font-size:11px;font-weight:500;background:var(--dsw-alias-bg-layer-1)}
        .gpt-reset-menu .reset-toggle{display:inline-block;font-size:11px;line-height:1;transition:transform .12s ease}
        .gpt-reset-menu .reset-head[aria-expanded=true] .reset-toggle{transform:rotate(180deg)}
        .gpt-reset-menu .reset-body{position:relative;margin-top:6px;max-height:240px;overflow:auto;overscroll-behavior:contain;padding:9px;box-sizing:border-box;border:1px solid var(--dsw-alias-border-l2);border-radius:9px;background:var(--dsw-alias-bg-layer-1);animation:gl-reset-dropdown-in .12s ease-out}
        .gpt-reset-menu .reset-body[hidden]{display:none}
        .gpt-reset-menu .reset-row{margin:0 0 7px;opacity:1}.gpt-reset-menu .reset-row:empty{display:none}.gpt-reset-menu .reset-row:last-child{margin-bottom:0}
        .gpt-reset-menu .reset-row>button{width:100%;min-height:28px}
        .gpt-reset-menu .reset-row:has(>button)+.reset-row:has(>button){padding-top:7px;border-top:1px solid var(--dsw-alias-border-l2)}
        .gpt-reset-menu small{display:block;color:var(--dsw-alias-label-tertiary);font-size:10px;line-height:1.45;overflow-wrap:anywhere}
        .gpt-reset-menu p{font-size:12px;line-height:1.5;overflow-wrap:anywhere;margin:7px 0}
        .gpt-reset-menu .reset-actions{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
        @keyframes gl-reset-dropdown-in{from{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:translateY(0)}}
        @media(prefers-reduced-motion:reduce){.gpt-reset-menu .reset-body{animation:none}.gpt-reset-menu .reset-toggle{transition:none}}
        .gpt-reset-auto .reset-body{margin-top:0;padding:0;border:0;background:transparent;max-height:200px}
        .reset-choice-heading{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:10px;line-height:16px;color:var(--dsw-alias-label-tertiary);margin:0 0 5px}.reset-choice-heading time{margin-left:auto;text-align:right;font-variant-numeric:tabular-nums}
        .reset-choice-cards{display:flex;justify-content:center;flex-wrap:wrap;gap:6px;padding:7px 2px 5px;scrollbar-width:thin}
        .gpt-reset-menu .reset-choice-card{position:relative;isolation:isolate;overflow:hidden;box-sizing:border-box;width:122px;flex:0 0 122px;height:66px;min-width:0;display:flex;flex-direction:column;align-items:stretch;justify-content:center;gap:2px;padding:6px 7px;border:1px solid var(--dsw-alias-border-l3);border-radius:var(--dsw-radius-xl,12px);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary)}
        .reset-choice-card>span:not(.reset-choice-orb),.reset-choice-card>strong{position:relative;z-index:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .reset-choice-card>strong{font-size:11px;line-height:16px;font-weight:600}
        .reset-choice-number{font-size:9px;line-height:12px;color:var(--dsw-alias-label-tertiary)}
        .reset-choice-expiry{font-size:9px;line-height:13px;color:var(--dsw-alias-label-secondary)}
        .reset-choice-orb{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0;border-radius:inherit}
        .reset-choice-orb::after{content:'';position:absolute;inset:0;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 42%,transparent)}
        .gpt-reset-menu .reset-choice-card:hover:not(:disabled){border-color:var(--dsw-alias-state-business-primary);background:var(--dsw-alias-bg-layer-1)}
        .reset-choice-card:hover:not(:disabled) .gl-card-orb,.reset-choice-card:focus-visible .gl-card-orb{opacity:.45;filter:saturate(1.2)}
        .reset-choice-card .gl-card-orb::after{backdrop-filter:none}
        .gpt-reset-auto .reset-body>.reset-row:last-child>button{width:auto;padding:3px 6px;font-size:10px;min-height:22px;background:transparent}

      `), !autoOpen ? h('button', {
        ref: head, type: 'button', className: 'reset-head', disabled: disabled || !accountId || consuming.current,
        'aria-expanded': open, 'aria-controls': menuId,
        onClick: () => { if (open) close(); else { setOpen(true); setMessage(''); load(false) } },
      }, tr('resetLimit') + (typeof data?.availableCount === 'number' ? ' · ' + data.availableCount : ''), h('span', { className: 'reset-toggle', 'aria-hidden': true }, '▾')) : null,
      h('div', { id: menuId, ref: body, className: 'reset-body', hidden: !open, 'aria-hidden': !open, inert: !open ? '' : undefined },
        !autoOpen ? h('small', { className: 'reset-row', 'data-reset-row': true }, accountLabel || accountId) : null,
        h('div', { role: 'status', 'aria-live': 'polite', className: 'reset-row', 'data-reset-row': true },
          busy ? tr('resetLoading') : message ? h(React.Fragment, null, tr(message), errorCode ? h('small', { style: { marginTop: '3px', fontFamily: 'monospace' } }, errorCode) : null) : null),
        flow ? h('div', { className: 'reset-row', 'data-reset-row': true, role: 'group', 'aria-label': tr(flow.stage === 1 ? 'resetStepOne' : 'resetStepTwo') },
          h('strong', null, tr(flow.stage === 1 ? 'resetStepOne' : 'resetStepTwo')),
          h('p', null, tr(flow.stage === 1 ? 'resetWarningOne' : 'resetWarningTwo', { account: accountLabel || accountId, type: typeText(flow.credit) })),
          h('small', null, tr('resetExpires', { time: stamp(flow.credit.expiresAt) })),
          h('div', { className: 'reset-actions' },
            button(tr(consuming.current ? 'resetWait' : 'resetCancel'), () => { if (!consuming.current) { invalidate(); setMessage('') } }, { ref: cancelButton, disabled: !open || consuming.current }),
            button(tr(flow.stage === 1 ? 'resetContinue' : 'resetSpend'), () => change(flow.stage === 1 ? 'advance' : 'consume'), {
              key: 'confirm-stage-' + flow.stage, onPointerDown: arm, onKeyDown: arm,
            }))) : h(React.Fragment, null,
          !busy && !credits.length && !message ? h('p', { className: 'reset-row', 'data-reset-row': true }, tr('resetEmpty')) : null,
           h('div', { className: 'reset-choice-cards' }, credits.map((credit, index) =>
             h(ResetChoiceCard, { key: credit.id, className: 'reset-choice-card',
               'aria-label': typeText(credit) + ' · ' + tr('resetExpires', { time: stamp(credit.expiresAt) }),
               blocked: selecting, disabled: busy || (disabled && !selecting) || !open || credit.resetType !== 'codex_rate_limits' || !!(credit.expiresAt && new Date(credit.expiresAt).getTime() <= Date.now()), onClick: () => change('begin', credit) },
               h('span', { className: 'reset-choice-orb', 'aria-hidden': true, style: { '--gl-orb-phase': '-' + (index * 7.13).toFixed(2) + 's', '--gl-orb-direction': index % 2 ? 'reverse' : 'normal' } }, h('span', { className: 'gl-card-orb' }, h('span', { className: 'gl-card-orb-sheen' }))),
               h('strong', null, tr('resetCardTitle')),
               h('span', { className: 'reset-choice-expiry' }, credit.expiresAt ? tr('resetCardExpiry', { time: new Date(credit.expiresAt).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) }) : tr('resetNoExpiry')),
               ))),
        )))
    }

    function createOrbLink() {
      const sources = new Map(), mirrors = new Map()
      return { sources, mirrors,
        sync(id) {
          const source = sources.get(id); if (!source) return
          const srcAnimations = source.getAnimations?.({ subtree: true }) ?? []
          for (const [node, owner] of mirrors) {
            if (owner !== id || !node.isConnected) continue
            for (const key of ['--gl-orb-phase', '--gl-orb-direction']) node.style.setProperty(key, source.style.getPropertyValue(key))
            node.dataset.orbHot = source.dataset.orbHot ?? 'false'
            node.dataset.offscreen = source.dataset.offscreen ?? 'false'
            const targetAnimations = node.getAnimations?.({ subtree: true }) ?? []
            for (const target of targetAnimations) {
              const original = srcAnimations.find(a => a.animationName === target.animationName)
              if (!original || !['gl-orb-turn', 'gl-orb-drift', 'gl-orb-breathe'].includes(original.animationName)) continue
              target.playbackRate = original.playbackRate
              if (typeof original.currentTime === 'number') target.currentTime = original.currentTime
              if (original.playState === 'paused') target.pause()
              else if (target.playState === 'paused') target.play()
            }
          }
        },
      }
    }
    function OrbDecoration() {
      return h('span', { className: 'gl-card-orb-clip', 'aria-hidden': true }, h('span', { className: 'gl-card-orb' }, h('span', { className: 'gl-card-orb-sheen' }), h('span', { className: 'gl-card-orb-rim' })))
    }

    Object.assign(copy.ru, { cardResetIn: 'Сброс: {span}' })
    Object.assign(copy.en, { cardResetIn: 'Reset: {span}' })
    Object.assign(copy.zh, { cardResetIn: '重置：{span}' })
    Object.assign(copy.ru, { cardResetCount: 'Сбросы: {n}', cardResetCountHint: 'Доступные ручные сбросы лимитов Codex' })
    Object.assign(copy.en, { cardResetCount: 'Resets: {n}', cardResetCountHint: 'Available manual Codex limit resets' })
    Object.assign(copy.zh, { cardResetCount: '重置：{n}', cardResetCountHint: '可用的 Codex 手动额度重置' })
    function accountResetWindow(card) {
      const windows = card?.windows ?? []
      return windows.find(w => w.windowDurationMins === 10080 && !w.id?.includes(':')) ?? windows.find(w => !w.id?.includes(':')) ?? windows[0]
    }
    function accountResetCaption(t, card, now) {
      const w = accountResetWindow(card)
      return Number.isFinite(w?.resetsAt) ? text(t, 'cardResetIn', { span: span(t, w.resetsAt - now) }) : text(t, 'noReset')
    }
    function accountFill(card) {
      const windows = card?.windows ?? []
      const window = windows.find(w => w.windowDurationMins === 10080 && !w.id?.includes(':')) ?? windows.find(w => !w.id?.includes(':')) ?? windows[0]
      return window && Number.isFinite(window.usedPercent) ? Math.max(0, Math.min(100, 100 - window.usedPercent)) : null
    }
    function WindowRow({ t, window, now, card, pending, onRefresh, orbLink, accountId, resetControl }) {
      const surface = React.useRef(null)
      React.useEffect(() => {
        const node = surface.current
        if (!node || !orbLink || !accountId) return
        orbLink.current.mirrors.set(node, accountId)
        const frame = requestAnimationFrame(() => orbLink.current.sync(accountId))
        return () => { cancelAnimationFrame(frame); orbLink.current.mirrors.delete(node) }
      }, [orbLink, accountId])
      const percent = Number.isFinite(window.usedPercent) ? Math.max(0, Math.min(100, 100 - window.usedPercent)) : null
      const danger = percent !== null && percent <= 10
      const label = windowLabel(t, window)
      const title = label === text(t, 'windowWeekly') ? text(t, 'quotaWeekly') : label === text(t, 'windowFiveHour') ? text(t, 'quotaFiveHour') : label
      return h('div', { ref: surface, className: 'gl-limit' + (orbLink ? ' gl-limit-animated' : ''), style: { '--gl-quota-fill': '100%' } },
        orbLink ? h(OrbDecoration) : null,
        h('div', { className: 'gl-limit-title' },
          h('span', null, title),
          onRefresh ? h('span', { className: 'gl-limit-update' },
            h('time', { dateTime: card?.fetchedAt ? new Date(card.fetchedAt).toISOString() : undefined, title: card?.fetchedAt ? text(t, 'updatedAt', { time: new Date(card.fetchedAt).toLocaleString() }) + (card.freshness === 'stale' ? ' · ' + text(t, 'quotaStale') : '') : text(t, 'pickerUnknown') },
              card?.fetchedAt ? new Date(card.fetchedAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + (card.freshness === 'stale' ? ' ≈' : '') : '—'),
            h('button', { type: 'button', className: 'gl-icon', disabled: pending, 'aria-label': title + ' · ' + text(t, pending ? 'refreshing' : 'refresh'), 'aria-busy': !!pending, 'data-spin': pending ? 'true' : undefined, onClick: onRefresh }, RefreshIcon)) : null),
        h('div', { className: 'gl-limit-meta' },
          h('span', { title: window.resetsAt == null ? undefined : shortTime(window.resetsAt) }, window.resetsAt == null ? text(t, 'noReset') : text(t, 'resetCountdown', { span: span(t, window.resetsAt - now) })),
          h('span', { 'data-tone': danger ? 'error' : undefined }, percent === null ? text(t, 'pickerUnknown') : text(t, 'remaining', { n: String(Math.round(percent)) }))),
        percent !== null ? h('div', { className: 'gl-limit-track', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(percent), 'aria-label': title + ' · ' + text(t, 'remaining', { n: String(Math.round(percent)) }) },
          h('div', { className: 'gl-limit-fill', 'data-tone': danger ? 'error' : undefined, style: { width: percent + '%' } })) : null, resetControl)
    }
    function RemainingQuota({ t, card, now, pending, onRefresh, orbLink, accountId, accountLabel, resetDisabled, onConsumed, onResetBusyChange }) {
      return h('div', { className: 'gl-limit-stack' },
        card?.windows?.length ? card.windows.map((window, index) => h(WindowRow, { key: window.id, t, window, now, card, pending, onRefresh, orbLink, accountId, resetControl: accountId && index === (card.windows.findIndex(w => w.windowDurationMins === 10080 && !w.id?.includes(':')) < 0 ? 0 : card.windows.findIndex(w => w.windowDurationMins === 10080 && !w.id?.includes(':'))) ? h(ResetMenu, { t, accountId, accountLabel, disabled: resetDisabled, onConsumed, onBusyChange: onResetBusyChange }) : null })) :
          h('div', null, h('div', { className: 'gl-limit-meta' }, h('span', null, text(t, 'pickerUnknown')), h('button', { type: 'button', className: 'gl-icon', disabled: pending, 'aria-label': text(t, 'refresh'), 'data-spin': pending ? 'true' : undefined, onClick: onRefresh }, RefreshIcon)), accountId ? h(ResetMenu, { t, accountId, accountLabel, disabled: resetDisabled, onConsumed, onBusyChange: onResetBusyChange }) : null))
    }

    function safeDiagnostic(value) {
      if (!['refresh', 'usage', 'credentials'].includes(value?.stage)) return null
      const { stage, reason, status, retryAt, attempt } = value
      return {
        stage,
        reason: ['http', 'timeout', 'network', 'read', 'write', 'invalid', 'missing', 'revoked', 'changed', 'unknown', 'blocked'].includes(reason) ? reason : 'unknown',
        status: Number.isInteger(status) && status >= 100 && status <= 599 ? status : null,
        retryAt: Number.isSafeInteger(retryAt) && retryAt > 0 && retryAt <= 8640000000000000 ? retryAt : null,
        attempt: Number.isSafeInteger(attempt) && attempt >= 0 ? attempt : 0,
      }
    }
    async function copyDiagnostic(value) {
      try {
        const diagnostic = safeDiagnostic(value)
        if (!diagnostic) return 'copyFailed'
        await navigator.clipboard.writeText(JSON.stringify(diagnostic))
        return 'copied'
      } catch { return 'copyFailed' }
    }
    function diagnosticSummary(t, { stage, reason, status }) {
      return [text(t, 'stage-' + stage), reason !== 'http' || !status ? text(t, 'reason-' + reason) : null,
        status && `HTTP ${status}`].filter(Boolean).join(' · ')
    }
    function DiagnosticCopy({ t, diagnostic }) {
      const [feedback, setFeedback] = React.useState('')
      return h('div', { className: 'gl-choices' },
        h('span', { className: 'gl-note' }, diagnosticSummary(t, diagnostic)),
        h('button', { type: 'button', className: 'gl-link', onClick: async () => setFeedback(await copyDiagnostic(diagnostic)) }, text(t, 'copyDiagnostic')),
        h('span', { className: 'gl-note', role: 'status' }, feedback ? text(t, feedback) : null))
    }
    function autoCheck(card) {
      const { attempt, reason, status } = card.diagnostic
      return attempt > 0 && attempt <= 3 && ['checkUnavailable', 'CREDENTIAL_READ_FAILED'].includes(accessLabel(card)) &&
        (['network', 'timeout', 'unknown', 'read'].includes(reason) || status === 408 || status === 429 || status >= 500)
    }
    function quotaMessage(t, card) {
      if (!card || card.status === 'logged-in') return null
      // We cannot safely replay an old refresh token after a failed write or
      // malformed rotation. Checking quota again cannot repair that record.
      if (card.diagnostic?.reason === 'write' || (card.diagnostic?.stage === 'refresh' && ['changed', 'invalid'].includes(card.diagnostic.reason))) {
        return text(t, 'quota-reauth-required')
      }
      switch (accessLabel(card)) {
        case 'CREDENTIAL_READ_FAILED': case 'CREDENTIAL_WRITE_FAILED': return null // action is already in the title
        case 'checkRejected': return text(t, 'checkRejectedHint')
        case 'checkFailed': return text(t, 'checkFailedHint')
        default: return (card.message && known(t, card.message)) || text(t, 'quota-unavailable')
      }
    }
    function QuotaCard({ t, card, pending, onRefresh, seconds, disabled }) {
      const [now, setNow] = React.useState(Date.now())
      React.useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(timer) }, [])
      const meta = pending
        ? text(t, 'refreshing')
        : !card || card.fetchedAt == null
          ? null
          : card.freshness === 'fresh'
            ? (now - card.fetchedAt < 60_000 ? text(t, 'updatedJustNow') : text(t, 'updatedAt', { time: clockTime(card.fetchedAt) }))
            : text(t, 'staleAt', { time: shortTime(card.fetchedAt) })
      const message = quotaMessage(t, card)
      const diagnostic = safeDiagnostic(card?.diagnostic)
      const windows = card?.windows ?? []
      return h('section', { className: 'gl-card', 'aria-label': text(t, 'quota') },
        h('div', { className: 'gl-head' },
          h('span', { className: 'gl-head-title' }, text(t, 'quota')),
          card?.limitReached ? h('span', { className: 'gl-chip', 'data-tone': 'error' }, text(t, 'limitReached')) : null,
          meta ? h('span', { className: 'gl-head-meta' }, meta) : null,
          h('button', {
            type: 'button',
            className: 'gl-btn',
            'aria-busy': pending,
            disabled: disabled || pending || seconds > 0,
            onClick: onRefresh,
            style: meta ? undefined : { marginLeft: 'auto' },
          }, text(t, 'checkAccess')),
        ),
        h('div', { className: 'gl-windows' },
          !card && pending
            ? [h('div', { key: 'a', className: 'gl-skeleton', style: { width: '40%' } }), h('div', { key: 'b', className: 'gl-skeleton', style: { width: '80%' } })]
            : null,
          message ? h('p', { className: 'gl-note', 'data-tone': card.freshness === 'stale' ? undefined : 'error' }, message) : null,
          seconds > 0 ? h('p', { className: 'gl-note', role: 'timer' }, text(t, autoCheck(card) ? 'checkIn' : 'manualCheckIn', { n: String(seconds) })) : null,
          diagnostic ? h(DiagnosticCopy, { key: JSON.stringify(diagnostic), t, diagnostic }) : null,
          card?.status === 'logged-in' && windows.length === 0 ? h('p', { className: 'gl-note' }, text(t, 'noWindows')) : null,
          windows.map((window) => h(WindowRow, { key: window.id, t, window, now })),
        ),
      )
    }

    function watchAccount(accountId, publish) {
      let disposed = false, statusRequest, quotaRequest, poll, retry, readFailures = 0
      let view = { accountId, auth: null, card: null, busy: false, quotaPending: false, seconds: 0 }
      const update = patch => { view = { ...view, ...patch }; publish(view) }
      const stopQuota = () => {
        clearTimeout(retry)
        quotaRequest?.abort(); quotaRequest = null
      }
      const countdown = () => {
        if (disposed || view.busy || view.auth?.status !== 'signed-in') return
        const { retryAt } = view.card.diagnostic
        const remaining = retryAt - Date.now()
        if (remaining <= 0) {
          if (autoCheck(view.card)) void loadQuota(true)
          else update({ seconds: 0 })
          return
        }
        update({ seconds: Math.ceil(remaining / 1000) })
        retry = setTimeout(countdown, Math.min(1000, remaining))
      }
      const loadQuota = async force => {
        if (disposed || view.busy || quotaRequest || view.auth?.status !== 'signed-in') return
        clearTimeout(retry)
        if (view.card?.diagnostic?.retryAt > Date.now()) { countdown(); return }
        const controller = quotaRequest = new AbortController()
        update({ quotaPending: true, seconds: 0 })
        let card
        try {
          card = await request(`api/chatgpt-quota?accountId=${encodeURIComponent(accountId)}`, force ? {} : undefined, controller.signal)
          if (!Array.isArray(card?.windows)) throw new Error()
          card = { ...card, diagnostic: safeDiagnostic(card.diagnostic) }
        } catch (e) {
          const previous = view.card
          card = { status: 'query-failed', freshness: previous?.fetchedAt ? 'stale' : 'empty',
            fetchedAt: previous?.fetchedAt ?? null, message: e?.message === 'REQUEST_TIMEOUT' ? 'REQUEST_TIMEOUT' : 'quota-unavailable',
            planType: previous?.planType ?? null, windows: previous?.windows ?? [] }
        }
        if (controller.signal.aborted) return
        quotaRequest = null
        update({ quotaPending: false, card })
        if (card.diagnostic?.retryAt > Date.now()) countdown()
      }
      const status = async (body, force = false) => {
        if (disposed || view.busy || (!body && !force && statusRequest)) return
        clearTimeout(poll); statusRequest?.abort()
        const controller = statusRequest = new AbortController()
        if (body) {
          stopQuota()
          update({ busy: true, checkingStatus: false, quotaPending: false, actionError: '', readError: '' })
        } else update({ checkingStatus: true })
        try {
          const next = await (body ? postAuth(accountId, body, controller.signal) : getAuth(accountId, controller.signal))
          if (controller.signal.aborted) return
          if (!['pending', 'signed-in', 'signed-out', 'cancelled', 'failed'].includes(next?.status)) throw new Error()
          statusRequest = null; readFailures = 0
          const settled = view.auth?.status === 'pending' && next.status !== 'pending'
          if (body || settled) { invalidateCatalog(accountId); accountsChanged() }
          else if (view.auth?.code === 'CREDENTIAL_READ_FAILED' && !next.code) accountsChanged()
          const keep = (!body || next.code) && next.status === 'signed-in' && view.auth?.status === 'signed-in'
          if (!keep) stopQuota()
          const recovered = settled && next.status === 'signed-in' && view.actionError === 'REQUEST_TIMEOUT'
          update({ auth: next, readError: '', checkingStatus: false, busy: false, actionError: recovered ? '' : view.actionError,
            ...(!keep && { card: null, seconds: 0, quotaPending: false }) })
          if (next.status === 'signed-in' && !view.card) void loadQuota(false)
          else if (body && view.seconds) countdown()
        } catch (e) {
          if (controller.signal.aborted) return
          statusRequest = null
          const error = accountErrorKey(e?.message)
          update(body ? { busy: false, actionError: error } : { readError: error, checkingStatus: false })
          if (body) {
            // A timed-out POST may have reached the Host. Read its status; never replay it.
            if (view.seconds) countdown()
            void status(); return
          }
          if (++readFailures >= 3) return
        }
        if (view.auth?.status === 'pending') poll = setTimeout(() => void status(), 1500)
      }
      return { status, check: () => loadQuota(true), dispose() {
        disposed = true; clearTimeout(poll); statusRequest?.abort(); stopQuota()
      } }
    }
    function AccountPanel(props) {
      // Remount the controller on a confirmed change, not a transient gap
      // during OAuth refresh. Late quota results cannot reach the new row.
      const label = props.account.searchSlotLabel
      const lastSlot = React.useRef(label)
      React.useEffect(() => { if (label) lastSlot.current = label }, [label])
      return h(AccountContents, { ...props, key: label ?? lastSlot.current ?? '' })
    }
    function AccountContents({ t, account, pending, mutate, mutationError }) {
      const controller = React.useRef(null)
      const [panel, setPanel] = React.useState(null)
      const [label, setLabel] = React.useState(account.label)
      const [confirming, setConfirming] = React.useState(false)
      React.useEffect(() => { setLabel(account.label) }, [account.label])
      React.useEffect(() => {
        const current = controller.current = watchAccount(account.id, setPanel)
        return () => current.dispose()
      }, [account.id])
      React.useEffect(() => { void controller.current.status(undefined, true) }, [account.id, account.configured, account.credentialError])
      const { auth, card, busy, quotaPending, seconds, readError, actionError, checkingStatus } = panel?.accountId === account.id ? panel : {}
      // The direct status read is newer than the list snapshot, even if list polling is down.
      const storageError = auth?.code === 'CREDENTIAL_READ_FAILED' || (account.credentialError && !auth)
      const error = storageError ? 'CREDENTIAL_READ_FAILED' : readError
      return h('article', { className: 'gl-account', 'aria-label': account.label },
        h('div', { className: 'gl-account-heading' }, account.label,
          account.configured && /^[a-f0-9]{8}$/.test(account.searchSlotLabel ?? '')
            ? h('span', { className: 'gl-search-slot' }, text(t, 'gatewaySearchSlot'), h('code', null, '#', account.searchSlotLabel)) : null),
        error ? h('div', { className: 'gl-row', role: 'alert' }, text(t, error),
          h('button', { className: 'gl-btn', type: 'button', disabled: pending || busy || checkingStatus, 'aria-busy': checkingStatus,
            onClick: () => void controller.current.status() }, text(t, checkingStatus ? 'refreshing' : 'retry'))) : null,
        auth && !storageError ? h(AccountCard, { t, auth, card, busy: busy || pending, actionError, send: controller.current.status }) :
          !error ? h('p', { className: 'gl-note' }, text(t, 'loading')) : null,
        auth?.status === 'signed-in' && !storageError ? h(QuotaCard, { t, card, pending: quotaPending, disabled: busy || pending, seconds, onRefresh: controller.current.check }) : null,
        mutationError ? h('p', { className: 'gl-note', 'data-tone': 'error', role: 'alert' }, text(t, mutationError)) : null,
        h('details', { className: 'gl-account-manage' },
          h('summary', null, text(t, account.id === 'legacy' ? 'rename' : 'accountDetails')),
          h('form', { className: 'gl-row', onSubmit: event => { event.preventDefault(); if (label.trim()) void mutate({ action: 'rename', accountId: account.id, label: label.trim() }) } },
            h('input', { className: 'gl-input', value: label, maxLength: 80, 'aria-label': text(t, 'accountLabel'), onChange: event => setLabel(event.target.value) }),
            h('button', { className: 'gl-btn', type: 'submit', disabled: pending || !label.trim() || label.trim() === account.label }, text(t, 'rename')),
            account.id !== 'legacy' ? h('button', { className: 'gl-btn', type: 'button', disabled: pending, onClick: () => setConfirming(true) }, text(t, 'remove')) : null),
          confirming ? h('div', { className: 'gl-sub' },
            h('p', { className: 'gl-note' }, text(t, 'confirmRemove')),
            h('div', { className: 'gl-choices' },
              h('button', { className: 'gl-btn', type: 'button', disabled: pending, onClick: () => void mutate({ action: 'remove', accountId: account.id }) }, text(t, 'confirm')),
              h('button', { className: 'gl-btn', type: 'button', disabled: pending, onClick: () => setConfirming(false) }, text(t, 'cancel')))) : null))
    }

    const PUBLIC_MODEL_ADDITIONS = Object.freeze(['gpt-6.3-astra', 'gpt-5.5'])
    const SUBAGENT_MODELS = Object.freeze(['gpt-6.2-sol', 'gpt-6.2-astra', 'gpt-6.1-terra', 'gpt-6-astra', 'gpt-6.1-sol', 'gpt-6-sol', 'gpt-6-luna', 'gpt-5.6-sol', 'gpt-5.6-terra', 'gpt-5.6-luna', 'gpt-6.3-astra'])
    const SUBAGENT_SETTINGS = 'subagent-model-selection-settings'
    async function readSubagentSettings(remote) {
      const result = await remote.settings.describe()
      if (!result?.ok || !Array.isArray(result.value?.namespaces)) throw new Error('setupUnavailable')
      const descriptor = result.value.namespaces.find(entry => entry?.ns === SUBAGENT_SETTINGS)
      const value = descriptor?.value
      if (!descriptor || !Number.isSafeInteger(descriptor.revision) || typeof value?.enabled !== 'boolean' || !Array.isArray(value.allowedModels)
        || value.allowedModels.some(route => typeof route?.provider !== 'string' || typeof route?.model !== 'string')) throw new Error('setupUnavailable')
      return { descriptor, writable: result.value.writable === true,
        configured: value.enabled && SUBAGENT_MODELS.every(model => value.allowedModels.some(route => route.provider === 'chatgpt-session' && route.model === model)) }
    }
    async function configureSubagentModels(remote) {
      // Fresh read + optimistic revision: preserve other user routes, never overwrite a concurrent edit.
      const current = await readSubagentSettings(remote)
      if (!current.writable) throw new Error('setupReadOnly')
      if (current.configured) return current
      const allowedModels = current.descriptor.value.allowedModels.map(route => ({ ...route }))
      for (const model of SUBAGENT_MODELS) if (!allowedModels.some(route => route.provider === 'chatgpt-session' && route.model === model)) allowedModels.push({ provider: 'chatgpt-session', model })
      const result = await remote.settings.mutate(SUBAGENT_SETTINGS, [
        { op: 'set', path: ['enabled'], value: true },
        { op: 'set', path: ['allowedModels'], value: allowedModels },
      ], current.descriptor.revision)
      if (!result.ok) throw new Error(result.error?.code === 'settings/conflict' ? 'setupConflict' : 'setupFailed')
      const verified = await readSubagentSettings(remote)
      if (!verified.configured) throw new Error('setupConflict')
      return verified
    }
    function SubagentSetup({ t, remote }) {
      const [state, setState] = React.useState(null), [error, setError] = React.useState('')
      const [busy, setBusy] = React.useState(false), [confirming, setConfirming] = React.useState(false)
      const [saved, setSaved] = React.useState(false)
      const alive = React.useRef(false), lock = React.useRef(false), cancel = React.useRef(null)
      const load = async () => {
        if (lock.current) return
        lock.current = true; setBusy(true); setError('')
        try { const next = await readSubagentSettings(remote); if (alive.current) setState(next) }
        catch { if (alive.current) { setState(null); setError('setupUnavailable') } }
        finally { lock.current = false; if (alive.current) setBusy(false) }
      }
      React.useEffect(() => { alive.current = true; void load(); return () => { alive.current = false } }, [remote])
      React.useEffect(() => { if (confirming) cancel.current?.focus() }, [confirming])
      const apply = async () => {
        if (lock.current || !confirming) return
        lock.current = true; setBusy(true); setError(''); setSaved(false)
        try {
          const next = await configureSubagentModels(remote)
          if (alive.current) { setState(next); setConfirming(false); setSaved(true) }
        } catch (e) { if (alive.current) { setError(['setupReadOnly','setupConflict','setupUnavailable'].includes(e.message) ? e.message : 'setupFailed'); setConfirming(false); setState(null) } }
        finally { lock.current = false; if (alive.current) setBusy(false) }
      }
      return h('section', { className: 'gl-account gl-subagent-setup', 'aria-label': text(t, 'setupTitle') },
        h('h3', { className: 'gl-account-heading' }, text(t, 'setupTitle')),
        h('p', { className: 'gl-note gl-setup-status', role: 'status', 'aria-live': 'polite' },
          h('span', { className: 'gl-dot', 'data-tone': busy ? 'busy' : state?.configured ? 'ok' : error ? 'error' : undefined, 'aria-hidden': true }),
          text(t, busy ? 'loading' : state?.configured ? 'setupReady' : state ? 'setupNeeded' : 'setupUnavailable')),
        h('p', { className: 'gl-note' }, text(t, 'setupNewChats')),
        saved ? h('p', { className: 'gl-note', role: 'status' }, text(t, 'setupSaved')) : null,
        error ? h('p', { className: 'gl-note', role: 'alert' }, text(t, error)) : null,
        state && !state.writable ? h('p', { className: 'gl-note' }, text(t, 'setupReadOnly')) : null,
        confirming ? h('div', { className: 'gl-sub', role: 'group', 'aria-label': text(t, 'setupConfirm') },
          h('p', { className: 'gl-note' }, text(t, 'setupConfirm')),
          h('ul', null, SUBAGENT_MODELS.map(model => h('li', { key: model }, 'chatgpt-session/' + model))),
          h('div', { className: 'gl-choices' },
            h('button', { ref: cancel, className: 'gl-btn', type: 'button', disabled: busy, onClick: () => setConfirming(false) }, text(t, 'cancel')),
            h('button', { className: 'gl-btn', type: 'button', disabled: busy, onClick: apply }, text(t, 'setupApply')))) :
          h('div', { className: 'gl-choices' },
            h('button', { className: 'gl-btn', type: 'button', disabled: busy || !state?.writable || state.configured, onClick: () => { setSaved(false); setConfirming(true) } }, text(t, 'setupAction')),
            h('button', { className: 'gl-btn', type: 'button', disabled: busy, onClick: load }, text(t, 'refresh'))))
    }
    Object.assign(copy.ru, { setupTitle: 'Модели субагентов', setupReady: 'Настроено: разрешены все 11 маршрутов ChatGPT.', setupNeeded: 'Требуется настройка.', setupAction: 'Настроить субагентов', setupNewChats: 'Разрешения действуют на весь профиль. Субагенты с chatgpt-session наследуют аккаунт родителя. Модель по умолчанию не меняется.', setupConfirm: 'Включить выбор моделей и добавить эти 11 маршрутов? Остальные разрешения, включая openai-codex, сохранятся. Убрать ненужные маршруты можно в настройках Subagent.', setupSaved: 'Разрешения сохранены.', setupUnavailable: 'Настройки субагентов недоступны. Проверьте официальный плагин Subagent и обновите статус.', setupReadOnly: 'Настройки доступны только для чтения.', setupConflict: 'Настройки изменились параллельно. Обновите статус и подтвердите ещё раз.', setupFailed: 'Не удалось сохранить настройки. Обновите статус и повторите подтверждение.' })
    Object.assign(copy.en, { setupTitle: 'Subagent models', setupReady: 'Configured: all 11 ChatGPT routes are permitted.', setupNeeded: 'Setup required.', setupAction: 'Set up subagents', setupNewChats: 'Permissions apply across the profile. Subagents on chatgpt-session inherit the parent account. The default model is unchanged.', setupConfirm: 'Enable model selection and add these 11 routes? All other permissions, including openai-codex, remain unchanged. Remove unwanted routes in Subagent settings.', setupSaved: 'Permissions saved.', setupUnavailable: 'Subagent settings unavailable. Check the official Subagent plugin and refresh status.', setupReadOnly: 'Settings are read-only.', setupConflict: 'Settings changed concurrently. Refresh status and confirm again.', setupFailed: 'Could not save settings. Refresh status and confirm again.' })
    Object.assign(copy.zh, { setupTitle: '子代理模型', setupReady: '已配置：已允许全部 11 个 ChatGPT 路由。', setupNeeded: '需要配置。', setupAction: '配置子代理', setupNewChats: '权限适用于整个配置。使用 chatgpt-session 的子代理继承父会话账号。默认模型不变。', setupConfirm: '启用模型选择并添加这 11 个路由？其他权限（包括 openai-codex）保持不变。可在 Subagent 设置中移除不需要的路由。', setupSaved: '权限已保存。', setupUnavailable: '子代理设置不可用。请检查官方 Subagent 插件并刷新状态。', setupReadOnly: '设置为只读。', setupConflict: '设置已被其他操作修改。请刷新状态并重新确认。', setupFailed: '保存失败。请刷新状态并重新确认。' })

    const AUTO_WEB_SEARCH = 'model-aware-search'
    // The subagent and search panels both read settings. Keep only the latest
    // auxiliary policy flag, even if neither optional provider is installed.
    function settingsView(settings, web) {
      const listeners = new Set()
      let automatic = false, revision = 0
      return {
        web,
        subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) },
        auxiliaryAuto: () => automatic,
        settings: {
          mutate: (...args) => settings.mutate(...args),
          async describe() {
            const ticket = ++revision
            const result = await settings.describe()
            const rows = result?.ok && result.value?.namespaces
            if (ticket === revision && Array.isArray(rows)) {
              const next = rows.find(row => row?.ns === 'auxiliary-model')?.value?.model === 'automatic'
              if (next !== automatic) { automatic = next; for (const notify of listeners) notify() }
            }
            return result
          },
        },
      }
    }
    async function readWebSearchSetup(remote) {
      const [settings, providers] = await Promise.all([remote.settings.describe(), remote.web.listProviders()])
      const row = settings?.ok && Array.isArray(settings.value?.namespaces) && settings.value.namespaces.find(entry => entry?.ns === 'web')
      const search = providers?.ok && providers.value?.search
      if (!row || !Number.isSafeInteger(row.revision) || !row.value || !row.base || !Array.isArray(search)) throw new Error('webSearchUnavailable')
      const provider = row.value.searchProvider ?? null
      if (provider !== null && typeof provider !== 'string') throw new Error('webSearchUnavailable')
      const title = search.find(entry => entry?.id === provider)?.title
      return { provider, title: typeof title === 'string' && title ? title : provider, revision: row.revision,
        inheritAuto: row.base.searchProvider === AUTO_WEB_SEARCH,
        writable: settings.value.writable === true, available: search.some(entry => entry?.id === AUTO_WEB_SEARCH) }
    }
    async function enableWebSearchSetup(remote, confirmed) {
      const current = await readWebSearchSetup(remote)
      if (current.revision !== confirmed.revision || current.provider !== confirmed.provider || current.inheritAuto !== confirmed.inheritAuto) throw new Error('webSearchConflict')
      if (!current.available) throw new Error('webSearchUnavailable')
      if (!current.writable) throw new Error('setupReadOnly')
      if (current.provider === AUTO_WEB_SEARCH) return current
      const path = ['searchProvider']
      const op = current.inheritAuto ? { op: 'unset', path } : { op: 'set', path, value: AUTO_WEB_SEARCH }
      const result = await remote.settings.mutate('web', [op], current.revision)
      if (!result?.ok) throw new Error(result?.error?.code === 'settings/conflict' ? 'webSearchConflict' : 'webSearchSaveUnknown')
      const verified = await readWebSearchSetup(remote).catch(() => null)
      if (verified?.provider !== AUTO_WEB_SEARCH || !verified.available) throw new Error('webSearchSaveUnknown')
      return verified
    }
    function WebSearchSetup({ t, remote }) {
      const [state, setState] = React.useState(null), [error, setError] = React.useState('')
      const [busy, setBusy] = React.useState(true), [confirmed, setConfirmed] = React.useState(null)
      const lifecycle = React.useRef(null), cancel = React.useRef(null), action = React.useRef(null)
      const reload = React.useRef(null), group = React.useRef(null), restoreFocus = React.useRef(false)
      const warningId = React.useId()
      const run = async (life, expected) => {
        if (!life || life.busy) return
        life.busy = true; setBusy(true); setError('')
        try {
          const next = await (expected ? enableWebSearchSetup(remote, expected) : readWebSearchSetup(remote))
          if (lifecycle.current === life) setState(next)
        } catch (e) {
          if (lifecycle.current === life) {
            setState(null)
            setError(['webSearchConflict', 'setupReadOnly', 'webSearchUnavailable'].includes(e?.message) ? e.message : expected ? 'webSearchSaveUnknown' : 'webSearchUnavailable')
          }
        } finally {
          life.busy = false
          if (lifecycle.current === life) { setBusy(false); setConfirmed(null) }
        }
      }
      React.useEffect(() => {
        const life = { busy: false }; lifecycle.current = life
        setState(null); setConfirmed(null); void run(life)
        return () => { lifecycle.current = null }
      }, [remote])
      React.useEffect(() => {
        if (confirmed) cancel.current?.focus()
        else if (restoreFocus.current) {
          restoreFocus.current = false
          if (document.activeElement === document.body) (action.current?.disabled === false ? action.current : reload.current)?.focus()
        }
      }, [confirmed])
      const enabled = state?.provider === AUTO_WEB_SEARCH && state.available
      const deepseek = state?.provider === null || ['deepseek-search-api', 'deepseek-official'].includes(state?.provider)
      return h('section', { className: 'gl-account gl-subagent-setup', 'aria-label': text(t, 'webSearchTitle') },
        h('h3', { className: 'gl-account-heading' }, text(t, 'webSearchTitle')),
        h('p', { className: 'gl-note', role: 'status' }, busy ? text(t, 'loading') : state ? text(t, 'webSearchCurrent', { provider: state.title ?? text(t, 'webSearchNativeAuto') }) : null),
        h('p', { className: 'gl-note' }, text(t, enabled ? 'webSearchOn' : deepseek ? 'webSearchDeepSeek' : 'webSearchHint')),
        error ? h('p', { className: 'gl-note', role: 'alert' }, text(t, error)) : null,
        state && !state.available ? h('p', { className: 'gl-note' }, text(t, 'webSearchUnavailable')) : null,
        state && !state.writable ? h('p', { className: 'gl-note' }, text(t, 'setupReadOnly')) : null,
        confirmed ? h('div', { ref: group, className: 'gl-sub', role: 'group', 'aria-label': text(t, 'webSearchTitle'), 'aria-describedby': warningId },
          h('p', { id: warningId, className: 'gl-note' }, `${text(t, 'webSearchCurrent', { provider: confirmed.title ?? text(t, 'webSearchNativeAuto') })}. ${text(t, 'webSearchConfirm')}`),
          h('div', { className: 'gl-choices' },
            h('button', { ref: cancel, className: 'gl-btn', type: 'button', disabled: busy, onClick: () => { restoreFocus.current = group.current?.contains(document.activeElement); setConfirmed(null) } }, text(t, 'cancel')),
            h('button', { className: 'gl-btn', type: 'button', disabled: busy, onClick: () => { restoreFocus.current = group.current?.contains(document.activeElement); void run(lifecycle.current, confirmed) } }, text(t, 'webSearchApply')))) :
          h('div', { className: 'gl-choices' },
            h('button', { ref: action, className: 'gl-btn', type: 'button', disabled: busy || !state?.available || !state.writable || enabled, onClick: () => setConfirmed(state) }, text(t, 'webSearchAction')),
            h('button', { ref: reload, className: 'gl-btn', type: 'button', disabled: busy, onClick: () => void run(lifecycle.current) }, text(t, 'refresh'))))
    }
    Object.assign(copy.ru, { webSearchTitle: 'Веб-поиск по модели', webSearchCurrent: 'Провайдер в настройках DSH: {provider}', webSearchNativeAuto: 'Не задан в настройках DSH', webSearchDeepSeek: 'Если DSH использует поиск DeepSeek, он может расходовать лимит или средства DeepSeek даже в чате ChatGPT. Это касается поиска, а не обычных сообщений.', webSearchHint: 'Auto не выбран. Расход зависит от того, какого провайдера веб-поиска использует DSH.', webSearchOn: 'Auto включён: поиск в чатах ChatGPT использует лимит ChatGPT; для остальных моделей действует штатный поиск DeepSeek.', webSearchAction: 'Включить поиск по модели', webSearchConfirm: 'Заменить провайдера веб-поиска для всего профиля на Auto: ChatGPT / DeepSeek? Поиск в чатах ChatGPT будет расходовать лимит ChatGPT, а остальные модели будут использовать штатный поиск DeepSeek. Загрузка страниц (Fetch) не изменится.', webSearchUnavailable: 'Настройка недоступна. Проверьте список провайдеров в разделе «Веб-поиск» или обновите статус.', webSearchConflict: 'Настройки изменились после чтения. Обновите статус и подтвердите заново.', webSearchSaveUnknown: 'Не удалось подтвердить сохранение. Обновите статус перед повторной попыткой.' })
    Object.assign(copy.en, { webSearchTitle: 'Model-aware web search', webSearchCurrent: 'Provider in DSH settings: {provider}', webSearchNativeAuto: 'Not set in DSH settings', webSearchDeepSeek: 'When DSH uses DeepSeek Search, it can use DeepSeek quota or incur DeepSeek charges even in a ChatGPT chat. This applies to search, not regular messages.', webSearchHint: 'This Auto mode is not selected. Usage depends on the web search provider DSH uses.', webSearchOn: 'Auto is enabled: ChatGPT search uses ChatGPT quota; other models use native DeepSeek Search.', webSearchAction: 'Enable model-aware search', webSearchConfirm: 'Switch this profile’s web search provider to Auto: ChatGPT / DeepSeek? ChatGPT search will use ChatGPT quota and other models will use native DeepSeek Search. Page fetching is unchanged.', webSearchUnavailable: 'Setting unavailable. Check the Web Search provider list or refresh the status.', webSearchConflict: 'Settings changed since they were read. Refresh and confirm again.', webSearchSaveUnknown: 'Could not verify that the setting was saved. Refresh before trying again.' })
    Object.assign(copy.zh, { webSearchTitle: '按模型选择网页搜索', webSearchCurrent: 'DSH 设置中的搜索服务：{provider}', webSearchNativeAuto: '未在 DSH 设置中指定', webSearchDeepSeek: '如果 DSH 使用 DeepSeek 搜索，即使在 ChatGPT 会话中也可能消耗 DeepSeek 额度或产生费用。这只影响搜索，不影响普通消息。', webSearchHint: '尚未选择此自动模式。费用取决于 DSH 实际使用的搜索服务。', webSearchOn: '已启用：ChatGPT 搜索使用 ChatGPT 额度，其他模型使用原生 DeepSeek 搜索。', webSearchAction: '启用按模型选择搜索', webSearchConfirm: '将当前配置的网页搜索服务改为 Auto: ChatGPT / DeepSeek？ChatGPT 搜索将使用 ChatGPT 额度，其他模型将使用原生 DeepSeek 搜索。网页抓取不受影响。', webSearchUnavailable: '设置不可用。请检查网页搜索服务列表或刷新状态。', webSearchConflict: '设置已被其他操作修改，请刷新并重新确认。', webSearchSaveUnknown: '无法确认是否已保存，请刷新状态后再试。' })

    Object.assign(copy.ru, { setupApply: 'Применить настройки', webSearchApply: 'Включить Auto' })
    Object.assign(copy.en, { setupApply: 'Apply settings', webSearchApply: 'Enable Auto' })
    Object.assign(copy.zh, { setupApply: '应用设置', webSearchApply: '启用 Auto' })

    function displayPreference(name, defaultEnabled = false) {
      const key = 'dsh-chatgpt-multi-account:' + name
      const events = new EventTarget()
      const read = () => {
        try {
          const saved = window.localStorage.getItem(key)
          return saved === '1' || (saved !== '0' && defaultEnabled)
        } catch { return defaultEnabled }
      }
      const subscribe = notify => {
        const onStorage = event => { if (event.key === key || event.key === null) notify() }
        events.addEventListener('change', notify)
        window.addEventListener('storage', onStorage)
        return () => {
          events.removeEventListener('change', notify)
          window.removeEventListener('storage', onStorage)
        }
      }
      return {
        useEnabled: () => React.useSyncExternalStore(subscribe, read, () => defaultEnabled),
        write(enabled) {
          window.localStorage.setItem(key, enabled ? '1' : '0')
          events.dispatchEvent(new Event('change'))
        },
      }
    }
    // Keep the existing storage key so upgrading preserves the selected view.
    const developerMode = displayPreference('developer-mode')
    // Activation is separate from the picker toggle: an old mode key never grants access.
    const advancedActivation = displayPreference('advanced-activation')
    Object.assign(copy.ru, { adminMode: 'Режим администратора', adminModeError: 'Не удалось сохранить режим интерфейса.', sectionAccount: 'Аккаунт', sectionLimits: 'Лимиты', sectionEffort: 'Уровень рассуждения', sectionModel: 'Модель' })
    Object.assign(copy.en, { adminMode: 'Administrator mode', adminModeError: 'Could not save the interface mode.', sectionAccount: 'Account', sectionLimits: 'Limits', sectionEffort: 'Reasoning effort', sectionModel: 'Model' })
    Object.assign(copy.zh, { adminMode: '管理员模式', adminModeError: '无法保存界面模式。', sectionAccount: '账号', sectionLimits: '额度', sectionEffort: '推理强度', sectionModel: '模型' })
    const presentationCss = `
.gl-developer-setting { margin:14px 0 }
.gl-section-label,.gl-header-updated,.gl-model-recommendation { font-size:10px; line-height:16px; color:var(--dsw-alias-label-tertiary); font-weight:400; font-variant-numeric:tabular-nums }
.gl-picker-footer,.gl-model-recommendation { display:flex; align-items:center; gap:4px }
.gl-picker-footer { flex-wrap:wrap; justify-content:space-between; gap:4px 10px }
.gl-model-recommendation { order:2; margin:0; user-select:none }
.gl-model-cell:has(>.gl-model-star) { padding-inline:16px }
.gl-model-star { display:block; flex:none; color:var(--dsw-alias-state-warning-primary,#c59a53); pointer-events:none }
.gl-model-cell>.gl-model-star { position:absolute; inset-inline-end:5px; inset-block:0; margin-block:auto; z-index:1 }
.gl-picker-footer .gl-new-chat-defaults { margin-inline-start:0; min-height:30px; min-width:0; font-size:11px; line-height:16px }
.gl-picker-footer .gl-picker-admin-switch { margin-inline-start:auto }
.gl-team{flex:none;min-width:0;font:inherit;color:var(--dsw-alias-label-primary)}
.gl-team-summary{display:flex;align-items:center;width:100%;min-height:32px;gap:7px;padding:4px 7px;border:0;border-radius:8px;background:transparent;color:inherit;font:inherit;font-size:12px;cursor:pointer;text-align:start}
.gl-team-summary:hover,.gl-team-summary[aria-expanded=true]{background:var(--dsw-alias-interactive-bg-hover)}
.gl-team-summary:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:-2px}
.gl-team-summary>span:first-of-type{flex:1;min-width:0;overflow-wrap:anywhere}
.gl-team-summary>span:last-of-type{color:var(--dsw-alias-label-secondary)}
.gl-team-summary[data-enabled=true]>span:last-of-type,.gl-team-summary[data-enabled=true]>svg,.gl-team-mark{color:var(--dsw-alias-state-business-primary)}
.gl-team-mark,.gl-team-summary>svg{flex:none}
.gl-team-body{display:grid;gap:4px;padding:6px 8px 8px;overflow-wrap:anywhere;border-bottom:1px solid var(--dsw-alias-border-l2)}
.gl-team-body .gl-new-chat-defaults{margin:0;font-size:12px}
.gl-team-body p,.gl-team-feedback{margin:0;font-size:12px;line-height:1.45;color:var(--dsw-alias-label-secondary)}
.gl-team-feedback{padding:4px 8px;overflow-wrap:anywhere}
.gl-team-body .gl-btn{white-space:normal;height:auto;min-height:32px;padding:4px 9px}
.gl-team [role=alert]{color:var(--dsw-alias-state-error-primary)}
.gl-media-notice { font-size:12px; color:var(--dsw-alias-label-secondary); max-width:32ch; white-space:normal; overflow-wrap:anywhere }
.gl-picker-head .gl-picker-provider-tabs { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:5px; flex:0 1 127px; min-width:0; margin-inline-end:auto }
.gl-picker-head .gl-picker-provider-tabs>.gl-model-cell { justify-content:center; text-align:center; font-size:11px; line-height:16px; height:30px; min-height:30px; padding:3px 4px }
.gl-picker-provider-tabs>.gl-model-cell[aria-pressed=true] { color:var(--dsw-alias-state-business-primary); border-color:var(--dsw-alias-state-business-primary) }
.gl-picker-widget .gl-picker-head:has(.gl-picker-provider-tabs) { gap:5px; padding:4px 12px; flex-wrap:wrap }
.gl-simple-limits { list-style:none; display:grid; gap:5px; margin:0; font-size:11px }
.gl-picker-list > .gl-simple-limits { border:1px solid var(--dsw-alias-border-l2);border-radius:9px;padding:6px;background:var(--dsw-alias-bg-layer-1) }
.gl-simple-limits li { display:grid; gap:3px; overflow-wrap:anywhere }
.gl-simple-limit-track { height:5px; border-radius:999px; overflow:hidden; background:var(--dsw-alias-bg-module-platform); border:1px solid var(--dsw-alias-border-l2) }
.gl-simple-limit-fill { display:block; height:100%; background:var(--dsw-alias-state-business-primary) }
.gl-simple-limit-track[data-stale] .gl-simple-limit-fill { opacity:.55 }
`
    function AdminModeSetting({ t }) {
      const activated = advancedActivation.useEnabled()
      const [failed, setFailed] = React.useState(false)
      const descriptionId = React.useId()
      return h('section', { className: 'gl-developer-setting', 'data-gl-advanced-activation': true },
        h('label', { className: 'gl-new-chat-defaults gl-settings-switch' },
          h('input', { type: 'checkbox', role: 'switch', checked: activated, 'aria-describedby': descriptionId, onChange: event => {
            try {
              // Activate only after the mode preference was stored successfully.
              developerMode.write(event.target.checked)
              advancedActivation.write(event.target.checked)
              setFailed(false)
            } catch { setFailed(true) }
          } }), h('span', { className: 'gl-switch-track', 'aria-hidden': true }), h('span', null, text(t, 'advancedActivation'))),
        h('p', { id: descriptionId, className: 'gl-note' }, text(t, 'advancedActivationHint')),
        failed ? h('p', { role: 'alert' }, text(t, 'adminModeError')) : null)
    }
    function settingsAccountsNewestFirst(accounts) {
      const list = [...accounts]
      // Older Hosts expose insertion order only; never reverse the shared snapshot.
      if (!list.every(account => Number.isFinite(account.createdAt))) return list.reverse()
      return list.map((account, index) => ({ account, index }))
        .sort((a, b) => b.account.createdAt - a.account.createdAt || b.index - a.index)
        .map(entry => entry.account)
    }
    function GptLinkSection({ t, remote }) {
      const { snapshot, error, pending, pendingIds, errors, refresh, mutate } = useAccounts()
      const auxiliaryAuto = React.useSyncExternalStore(remote.subscribe, remote.auxiliaryAuto, remote.auxiliaryAuto)
      const [label, setLabel] = React.useState('')
      return h(React.Fragment, null, h('div', { className: 'gl' },
        h('style', null, css + pickerCss + presentationCss), h('h2', { className: 'gl-heading' }, text(t, 'accounts')),
        snapshot?.accounts.length === 0 ? h('p', { className: 'gl-intro' }, text(t, 'setupHint')) : null,
        h(AdminModeSetting, { t }),
        h('form', { className: 'gl-form', onSubmit: async event => {
          event.preventDefault()
          if (label.trim() && await mutate({ action: 'create', label: label.trim() })) setLabel('')
        } },
          h('input', { className: 'gl-input', value: label, maxLength: 80, 'aria-label': text(t, 'accountLabel'), placeholder: text(t, 'accountLabel'), onChange: event => setLabel(event.target.value) }),
          h('button', { type: 'submit', className: 'gl-btn', disabled: pending || !label.trim() }, text(t, 'addAccount'))),
        error ? h('div', { role: 'alert' }, text(t, error), ' ',
          h('button', { className: 'gl-btn', type: 'button', onClick: () => void refresh() }, text(t, 'retry'))) : null,
        !snapshot && !error ? h('p', null, text(t, 'loading')) : null,
        snapshot ? settingsAccountsNewestFirst(snapshot.accounts).map(account => h(AccountPanel, { key: account.id, t, account, pending: pendingIds.has(account.id), mutationError: errors.get(account.id), mutate })) : null,
        auxiliaryAuto ? h('p', { className: 'gl-note', role: 'status' }, text(t, 'auxiliaryAuto')) : null,
        snapshot?.accounts.some(account => account.configured) ? h(WebSearchSetup, { t, remote }) : null,
        h(SubagentSetup, { t, remote })))
    }

    function SessionAccountSelector({ t, sessionId, useSession }) {
      const { snapshot, error, pending, refresh, mutate } = useAccounts(sessionId)
      const busy = useSession(s => s.running || s.awaitingFirstTurn || s.pendingSubmissions.length > 0)
      const removed = useSession(s => s.removed)
      const subagent = useSession(s => s.subagent !== null)
      const accounts = snapshot?.accounts ?? []
      const selected = snapshot?.sessionAccountId ?? ''
      const hint = text(t, subagent ? 'subagentHint' : busy ? 'busySession' : 'routeHint')
      return h('div', { className: 'gl-dock' },
        h('style', null, css),
        h('label', { htmlFor: 'gl-account-' + sessionId }, text(t, 'sessionAccount')),
        h('select', { id: 'gl-account-' + sessionId, value: selected, title: hint,
          'aria-label': text(t, 'sessionAccount'),
          disabled: busy || removed || subagent || pending || !snapshot || !!error,
          onChange: event => { if (!busy && !removed && !subagent && event.target.value) void mutate({ action: 'select', sessionId, accountId: event.target.value }) } },
          h('option', { value: '', disabled: true }, text(t, subagent ? 'inheritedAccount' : 'chooseAccount')),
          selected && !accounts.some(account => account.id === selected) ? h('option', { value: selected, disabled: true }, text(t, 'unconfigured')) : null,
          accounts.map(account => h('option', { key: account.id, value: account.id, disabled: !account.configured }, account.label + (account.configured ? '' : ' · ' + text(t, 'unconfigured'))))),
        h('span', { className: 'gl-dock-help', title: hint, tabIndex: 0, 'aria-label': hint }, 'ⓘ'),
        error ? h('button', { className: 'gl-icon', 'aria-label': text(t, 'retry'), onClick: () => void refresh() }, '↻') : null)
    }


    Object.assign(copy.ru, { pickerTitle: 'Аккаунт и модель', pickerSearch: 'Поиск аккаунта или модели', pickerClose: 'Закрыть', pickerQuota: 'Использовано', pickerUnknown: 'Квота недоступна', pickerChoose: 'Выбрать модель', pickerOther: 'Другие провайдеры', pickerBusy: 'Модель можно сменить после завершения работы.', pickerRefresh: 'Обновить квоты', pickerPartial: 'Аккаунт выбран, но модель не изменилась. Проверьте выбор перед отправкой.', pickerNoResults: 'Ничего не найдено', pickerLoad: 'Загрузка моделей…', pickerInstruction: 'Выберите уровень рассуждений, затем нажмите на модель.', pickerEmptyAccounts: 'Добавьте аккаунт в Настройки → ChatGPT Link.', pickerEmptyModels: 'Нет доступных моделей. Нажмите обновление справа вверху.' })
    Object.assign(copy.en, { pickerTitle: 'Account and model', pickerSearch: 'Search accounts or models', pickerClose: 'Close', pickerQuota: 'Used', pickerUnknown: 'Quota unavailable', pickerChoose: 'Choose model', pickerOther: 'Other providers', pickerBusy: 'You can change the model when the session is idle.', pickerRefresh: 'Refresh quotas', pickerPartial: 'Account changed but model selection failed. Check your selection before sending.', pickerNoResults: 'No matches', pickerLoad: 'Loading models…', pickerInstruction: 'Choose reasoning effort, then click a model.', pickerEmptyAccounts: 'Add an account in Settings → ChatGPT Link.', pickerEmptyModels: 'No available models. Use refresh at the top right.' })
    Object.assign(copy.zh, { pickerTitle: '账号与模型', pickerSearch: '搜索账号或模型', pickerClose: '关闭', pickerQuota: '已用', pickerUnknown: '额度不可用', pickerChoose: '选择模型', pickerOther: '其他提供方', pickerBusy: '会话空闲时可以切换模型。', pickerRefresh: '刷新额度', pickerPartial: '账号已切换，但模型选择失败。发送前请检查。', pickerNoResults: '没有结果', pickerLoad: '正在加载模型…', pickerInstruction: '选择推理强度，然后点击模型。', pickerEmptyAccounts: '在设置 → ChatGPT Link 中添加账号。', pickerEmptyModels: '没有可用模型，请点击右上角刷新。' })
    Object.assign(copy.ru, { activeAccount: 'Используется', activeModel: 'Текущая' })
    Object.assign(copy.en, { activeAccount: 'In use', activeModel: 'Current' })
    Object.assign(copy.zh, { activeAccount: '使用中', activeModel: '当前' })
    Object.assign(copy.ru, { pickerPreview: 'Просмотр', pickerReasoning: 'Рассуждения', pickerApplyHint: 'Нажмите модель, чтобы применить выбор', pickerTabOther: 'Другие', pickerNotApplied: 'Ещё не применено' })
    Object.assign(copy.en, { pickerPreview: 'Preview', pickerReasoning: 'Reasoning', pickerApplyHint: 'Click a model to apply your selection', pickerTabOther: 'Other', pickerNotApplied: 'Not applied yet' })
    Object.assign(copy.zh, { pickerPreview: '预览', pickerReasoning: '推理', pickerApplyHint: '点击模型以应用选择', pickerTabOther: '其他', pickerNotApplied: '尚未应用' })
    const pickerCss = `
.gl-picker-dialog.gl-picker-widget{position:fixed;inset:auto;margin:0;max-width:calc(100vw - 16px);max-height:var(--gl-widget-height,620px);z-index:1000;border-radius:12px;clip-path:inset(0 round 12px);box-shadow:0 8px 28px color-mix(in srgb,var(--dsw-alias-label-primary) 14%,transparent)}
.gl-picker-dialog.gl-picker-widget:popover-open{display:block}
.gl-picker-dialog.gl-picker-widget::backdrop{background:transparent;pointer-events:none}
.gl-picker-widget>.gl-picker-shell{max-height:calc(var(--gl-widget-height,620px) - 2px)}
.gl-picker-widget .gl-picker-head{padding:8px 10px 6px}
.gl-picker-widget .gl-picker-head strong{font-size:13px}
.gl-picker-widget .gl-picker-shell>.gl-picker-head{border-radius:11px 11px 0 0}

/* Four peer groups: a single compact rhythm, without redundant captions. */
.gl-picker-shell .gl-picker-list{gap:7px}
.gl-picker-shell .gl-picker-list>.gl-account-mini-grid,
.gl-picker-shell .gl-picker-list>.gpt-reset-menu,
.gl-picker-shell .gl-picker-list>.gl-efforts,
.gl-picker-shell .gl-picker-list>.gl-model-grid{box-sizing:border-box;flex:none;width:100%;min-width:0;margin:0;padding:6px;border:1px solid var(--dsw-alias-border-l2);border-radius:11px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 55%,var(--dsw-alias-bg-module-platform));gap:5px}
.gl-picker-shell .gl-picker-list>.gpt-reset-menu .reset-body{margin:0;padding:0;border:0;border-radius:0;background:transparent;overflow:visible;max-height:none}
.gl-picker-shell .gl-picker-list>.gpt-reset-menu .reset-choice-cards{margin:0;padding:0;gap:5px}
.gl-picker-shell .gl-picker-list>.gpt-reset-menu .reset-row{margin:0}
.gl-picker-shell .gl-picker-list>.gpt-reset-menu .reset-row:empty{display:none}
.gl-picker-shell .gl-picker-list>.gl-account-mini-grid{align-items:stretch}
.gl-picker-shell .gl-picker-list>.gl-model-grid:empty{display:none}

.gl-account-mini-card>.gl-mini-orb{clip-path:inset(calc(100% - var(--gl-account-quota-fill,0%)) 0 0 0);transition:clip-path .65s cubic-bezier(.22,1,.36,1)}
.gl-account-mini-card[data-quota-stale=true]>.gl-mini-orb{opacity:.65}
@media(prefers-reduced-motion:reduce){.gl-account-mini-card>.gl-mini-orb{transition:none}}

.gl-account-mini-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;flex:none;padding:5px 0;min-width:0}
.gl-account-mini-grid>.gl-account-mini-card{position:relative;isolation:isolate;overflow:hidden;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:2px;min-width:0;height:86px;padding:6px;border:1px solid var(--dsw-alias-border-l3);border-radius:9px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:10px;line-height:13px;text-align:center;cursor:pointer}
.gl-account-mini-card>strong,.gl-account-mini-card>span:not(.gl-mini-orb){position:relative;z-index:1;display:block;max-width:100%;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gl-account-mini-card>.gl-account-mini-name{font-size:11px;line-height:15px;font-weight:500}
.gl-account-mini-card>span:not(.gl-mini-orb){color:var(--dsw-alias-label-secondary);font-size:9px;line-height:12px}
.gl-account-mini-grid>.gl-account-mini-card[aria-pressed=true]{border-color:var(--dsw-alias-state-business-primary);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--dsw-alias-state-business-primary) 30%,transparent)}
.gl-account-mini-card>.gl-account-mini-active{color:var(--dsw-alias-state-business-primary)!important}
.gl-account-mini-card:hover:not(:disabled) .gl-card-orb,.gl-account-mini-card:focus-visible .gl-card-orb{opacity:.45;filter:saturate(1.2)}
.gl-account-mini-card:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:-2px}
.gl-account-mini-card:disabled{opacity:.5;cursor:default}
@media(max-width:380px){.gl-account-mini-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}

/* Account cards use the same centered mini-card material as reset cards. */
.gl-picker-list .gl-fan,.gl-picker-list .gl-fan[data-many=true]{height:auto;display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:5px;margin:0;padding:7px 2px 5px}
.gl-picker-list .gl-fan .gl-fan-card,.gl-picker-list .gl-fan[data-many=true] .gl-fan-card{position:relative;left:auto;top:auto;width:106px!important;flex:0 0 106px;height:96px!important;min-height:96px;grid-template-rows:11px 15px 12px 12px 12px 12px;row-gap:1px!important;padding:6px 7px!important;border-radius:9px;border:1px solid var(--dsw-alias-border-l3);background:var(--dsw-alias-bg-layer-1);text-align:center;transform-origin:center;will-change:transform}
.gl-picker-list .gl-fan .gl-fan-card>.gl-fan-top{justify-content:center;font-size:9px;line-height:11px}
.gl-picker-list .gl-fan .gl-fan-card>.gl-fan-name{font-size:11px;line-height:15px;font-weight:500}
.gl-picker-list .gl-fan .gl-fan-card>.gl-fan-remaining,.gl-picker-list .gl-fan .gl-fan-card>.gl-fan-reset,.gl-picker-list .gl-fan .gl-fan-card>.gl-fan-reset-count,.gl-picker-list .gl-fan .gl-fan-card>.gl-fan-state{font-size:9px;line-height:12px}
.gl-picker-list .gl-fan .gl-card-orb-clip::after{background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 42%,transparent)}
.gl-picker-list .gl-fan .gl-card-orb{opacity:.23}
.gl-picker-list .gl-fan .gl-card-orb::after{backdrop-filter:none}
.gl-picker-list .gl-fan .gl-fan-card:hover:not(:disabled) .gl-card-orb,.gl-picker-list .gl-fan .gl-fan-card:focus-visible .gl-card-orb{opacity:.45;filter:saturate(1.2)}

.gl-fan .gl-fan-card:hover:not(:disabled) .gl-card-orb,.gl-fan .gl-fan-card:focus-visible .gl-card-orb{opacity:.45;filter:saturate(1.2)}

.gl-header-updated{font-size:10px;line-height:16px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums;white-space:nowrap;margin-right:-5px}
.gl-picker-list .gl-model-cell,.gl-picker-list .gl-effort-button,.gl-picker-list .gpt-reset-menu .reset-choice-card{border:1px solid var(--dsw-alias-border-l3);border-radius:9px;background:var(--dsw-alias-bg-layer-1);font-family:inherit;font-size:11px;font-weight:500;text-align:center;box-sizing:border-box;padding:5px 7px;isolation:isolate}
.gl-picker-list .gl-model-cell,.gl-picker-list .gl-effort-button{height:32px;min-height:32px;justify-content:center}
.gl-picker-list .gpt-reset-menu .reset-choice-card{height:44px;justify-content:center;align-items:center}
.gl-picker-list .reset-choice-card>strong{font-size:11px;font-weight:500;line-height:15px}
.gl-picker-list .gl-mini-orb,.gl-picker-list .reset-choice-orb{opacity:1}
.gl-picker-list .gl-mini-orb .gl-card-orb,.gl-picker-list .reset-choice-orb .gl-card-orb{opacity:.23}
.gl-picker-list .gl-mini-orb::after,.gl-picker-list .reset-choice-orb::after{background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 42%,transparent)}

/* One compact material for resets, effort and models. */
.gl-picker-list .gpt-reset-menu .reset-choice-card{width:112px;flex-basis:112px;height:48px;padding:5px 7px;gap:1px;border-radius:9px}
.gl-picker-list .reset-choice-card>strong{font-size:10px;line-height:14px}
.gl-picker-list .reset-choice-expiry{font-size:9px;line-height:12px}
.gl-picker-list .reset-choice-cards{gap:5px;padding:5px 2px 3px}
.gl-picker-list .gl-efforts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;padding-top:3px}
.gl-picker-list .gl-efforts[data-six=true]{grid-template-columns:repeat(3,minmax(0,1fr))}
.gl-efforts .gl-context{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(66px,1fr));gap:5px;align-items:center}
.gl-context>span,.gl-context>small{grid-column:1/-1;line-height:1.35;color:var(--dsw-alias-label-secondary);font-size:10px}
.gl-efforts .gl-persistent,.gl-efforts .gl-effort-consent{grid-column:1/-1;margin:0}
.gl-efforts .gl-persistent{flex-wrap:wrap;row-gap:2px}
.gl-efforts .gl-persistent small{font-size:10px;color:var(--dsw-alias-label-secondary)}
.gl-efforts .gl-effort-consent{display:flex;flex-wrap:wrap;gap:5px;color:var(--dsw-alias-label-primary);line-height:1.4}
.gl-efforts .gl-effort-consent>span{flex-basis:100%}
.gl-picker-list .gl-efforts[data-persistent=true] .gl-effort-button:disabled{opacity:.52;filter:grayscale(1);cursor:default}
.gl-picker-list .gl-efforts>span{grid-column:1/-1;font-size:10px;margin:0;line-height:14px}
.gl-picker-list .gl-effort-button,.gl-picker-list .gl-model-cell{position:relative;isolation:isolate;overflow:hidden;box-sizing:border-box;display:flex;align-items:center;justify-content:center;border:1px solid var(--dsw-alias-border-l3);border-radius:9px;background:var(--dsw-alias-bg-layer-1);padding:5px 6px;color:var(--dsw-alias-label-primary);font-size:11px;line-height:16px;min-height:30px;height:30px;cursor:pointer}
.gl-picker-list .gl-effort-button[aria-pressed=true],.gl-picker-list .gl-model-cell[aria-pressed=true]{border-color:var(--dsw-alias-state-business-primary);color:var(--dsw-alias-state-business-primary);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--dsw-alias-state-business-primary) 30%,transparent)}
.gl-picker-list .gl-model-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;padding-top:3px}
.gl-mini-label{position:relative;z-index:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gl-mini-orb{position:absolute;inset:0;z-index:0;border-radius:inherit;overflow:hidden;pointer-events:none}
.gl-mini-orb::after{content:'';position:absolute;inset:0;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 48%,transparent)}
.gl-mini-orb .gl-card-orb{opacity:.18}
.gl-mini-orb .gl-card-orb::after{backdrop-filter:none}
.gl-effort-button:hover:not(:disabled) .gl-card-orb,.gl-model-cell:hover:not(:disabled) .gl-card-orb,.gl-effort-button:focus-visible .gl-card-orb,.gl-model-cell:focus-visible .gl-card-orb{opacity:.42;filter:saturate(1.2)}
.gl-picker-list .gl-effort-button:focus-visible,.gl-picker-list .gl-model-cell:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:-2px}
@media(max-width:380px){.gl-picker-list .gl-model-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}

/* Keep header hover paint inside the rounded picker. */
.gl-picker-dialog{overflow:hidden!important;clip-path:inset(0 round 16px)}
.gl-picker-shell>.gl-picker-head{overflow:hidden;isolation:isolate;border-radius:15px 15px 0 0}
.gl-picker-head>.gl-icon{position:relative;flex:0 0 28px;width:28px;height:28px;min-width:28px;min-height:28px;box-sizing:border-box;padding:0;margin:0;overflow:hidden;border-radius:7px;clip-path:inset(0 round 7px);box-shadow:none}
.gl-picker-head>.gl-icon:hover{box-shadow:none;transform:none}
.gl-picker-head>.gl-icon::before,.gl-picker-head>.gl-icon::after{display:none!important}

/* Fixed text tracks: labels never shrink into each other. */
.gl-fan .gl-fan-card{display:grid!important;grid-template-rows:14px 17px 14px 13px 13px 14px;align-content:center;row-gap:2px!important;padding:9px!important;height:120px!important;min-height:120px;overflow:hidden}
.gl-fan .gl-fan-card>.gl-fan-top{grid-row:1;font-size:10px;line-height:14px}
.gl-fan .gl-fan-card>.gl-fan-name{grid-row:2;margin:0;font-size:12px;line-height:17px}
.gl-fan .gl-fan-card>.gl-fan-remaining{grid-row:3;font-size:10px;line-height:14px}
.gl-fan .gl-fan-card>.gl-fan-reset{grid-row:4;font-size:9px;line-height:13px}
.gl-fan .gl-fan-card>.gl-fan-reset-count{grid-row:5;font-size:10px;line-height:13px}
.gl-fan .gl-fan-card>.gl-fan-state{grid-row:6;font-size:10px;line-height:14px}
.gl-fan .gl-fan-card>.gl-fan-top,.gl-fan .gl-fan-card>.gl-fan-name,.gl-fan .gl-fan-card>.gl-fan-remaining,.gl-fan .gl-fan-card>.gl-fan-reset,.gl-fan .gl-fan-card>.gl-fan-reset-count,.gl-fan .gl-fan-card>.gl-fan-state{min-width:0;min-height:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

.gl-fan-reset-count{position:relative;z-index:1;font-size:10px;line-height:13px;color:var(--dsw-alias-label-secondary);white-space:nowrap;font-variant-numeric:tabular-nums}

.gl-fan-card>.gl-fan-reset{position:relative;z-index:1;font-size:9px;line-height:13px;color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gl-fan-card{gap:3px!important;padding:9px!important}
.gl-fan[data-many=true] .gl-fan-card{height:120px!important}
.gl-account-actions{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:start;gap:8px;flex:none}
.gl-account-actions>.gpt-reset-menu{margin-top:0}
.gl-account-refresh{display:flex;align-items:center;gap:3px;font-size:10px;color:var(--dsw-alias-label-tertiary);height:28px;font-variant-numeric:tabular-nums}


.gl-limit-animated{position:relative;isolation:isolate;overflow:hidden}
.gl-limit-animated>.gl-limit-title,.gl-limit-animated>.gl-limit-meta,.gl-limit-animated>.gl-limit-track,.gl-limit-animated>.gpt-reset-menu{position:relative;z-index:1}
.gl-limit-animated[data-orb-hot=true] .gl-card-orb{opacity:.52;filter:saturate(1.3)}
.gl-limit-animated[data-offscreen=true] .gl-card-orb,.gl-limit-animated[data-offscreen=true] .gl-card-orb::before,.gl-limit-animated[data-offscreen=true] .gl-card-orb-sheen{animation-play-state:paused}

/* Siri Orb mesh adapted from SmoothUI (MIT), Eduardo Calvo.
   idle: rotation 20/.6=33.333s, sheen 12/(1+.6)*2=15s, breath5.5s. */
@property --gl-orb-angle{syntax:"<angle>";inherits:false;initial-value:0deg}
.gl-card-orb-clip{position:absolute;inset:1px;border-radius:inherit;overflow:hidden;pointer-events:none;z-index:0;clip-path:inset(calc(100% - var(--gl-quota-fill,0%)) 0 0 0);transition:clip-path .65s cubic-bezier(.22,1,.36,1)}
.gl-fan-card[data-quota-known=false] .gl-card-orb-clip{visibility:hidden}
.gl-fan-card[data-quota-stale=true] .gl-card-orb-clip{opacity:.65}
@media(prefers-reduced-motion:reduce){.gl-card-orb-clip{transition:none}}
.gl-card-orb{display:block;position:absolute;inset:-18%;width:136%;height:136%;border-radius:inherit;isolation:isolate;opacity:.23;pointer-events:none;background:var(--dsw-alias-bg-layer-1);animation:gl-orb-breathe 5.5s cubic-bezier(.645,.045,.355,1) infinite;transition:opacity .3s ease,filter .3s ease;filter:saturate(.8)}
.gl-fan-card:not(:disabled):hover .gl-card-orb,.gl-fan-card:not(:disabled):focus-visible .gl-card-orb{opacity:.52;filter:saturate(1.3)}
.gl-card-orb-clip::after{content:'';position:absolute;inset:0;background:linear-gradient(to bottom,color-mix(in srgb,var(--dsw-alias-bg-layer-1) 12%,transparent),color-mix(in srgb,var(--dsw-alias-bg-layer-1) 72%,transparent));pointer-events:none;z-index:1}
.gl-fan-card>.gl-fan-top,.gl-fan-card>.gl-fan-name,.gl-fan-card>.gl-fan-remaining,.gl-fan-card>.gl-fan-state{position:relative;z-index:1}
.gl-card-orb::before,.gl-card-orb::after,.gl-card-orb-sheen,.gl-card-orb-rim{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none}
.gl-card-orb{--gl-c1:var(--dsw-alias-state-business-primary);--gl-c2:color-mix(in srgb,var(--dsw-alias-state-business-primary) 50%,var(--dsw-alias-label-primary));--gl-c3:color-mix(in srgb,var(--dsw-alias-state-business-primary) 80%,var(--dsw-alias-bg-layer-1));--gl-c4:color-mix(in srgb,var(--dsw-alias-state-business-primary) 65%,var(--dsw-alias-label-secondary))}
.gl-card-orb::before{background:conic-gradient(from calc(var(--gl-orb-angle)*2) at 25% 70%,var(--gl-c3),transparent 20% 80%,var(--gl-c3)),conic-gradient(from calc(var(--gl-orb-angle)*2) at 45% 75%,var(--gl-c2),transparent 30% 60%,var(--gl-c2)),conic-gradient(from calc(var(--gl-orb-angle)*-3) at 80% 20%,var(--gl-c1),transparent 40% 60%,var(--gl-c1)),conic-gradient(from calc(var(--gl-orb-angle)*1.5) at 60% 35%,var(--gl-c4),transparent 25% 75%,var(--gl-c4)),conic-gradient(from calc(var(--gl-orb-angle)*2) at 15% 5%,var(--gl-c2),transparent 10% 90%,var(--gl-c2)),conic-gradient(from var(--gl-orb-angle) at 20% 80%,var(--gl-c1),transparent 10% 90%,var(--gl-c1)),conic-gradient(from calc(var(--gl-orb-angle)*-2) at 85% 10%,var(--gl-c3),transparent 20% 80%,var(--gl-c3));filter:blur(4px) contrast(1.5) saturate(1.05);animation:gl-orb-turn 66.666667s linear infinite}
.gl-card-orb::after{background-image:radial-gradient(circle at center,var(--dsw-alias-bg-layer-1) .1px,transparent .1px);background-size:.2px .2px;backdrop-filter:blur(8px) contrast(3);mix-blend-mode:overlay;mask-image:radial-gradient(black 25%,transparent 75%)}
.gl-card-orb-sheen{background:radial-gradient(circle at 30% 24%,color-mix(in srgb,var(--dsw-alias-label-primary) 32%,transparent),transparent 34%),radial-gradient(circle at 72% 80%,color-mix(in srgb,var(--dsw-alias-label-primary) 7%,transparent),transparent 48%);animation:gl-orb-drift 15s ease-in-out infinite alternate;mix-blend-mode:screen}
.gl-card-orb-rim{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--dsw-alias-label-primary) 16%,transparent),inset 0 7px 14px color-mix(in srgb,var(--dsw-alias-label-primary) 22%,transparent),inset 0 -8px 16px color-mix(in srgb,var(--dsw-alias-bg-layer-1) 40%,transparent)}
.gl-card-orb::before{animation-delay:var(--gl-orb-phase,0s);animation-direction:var(--gl-orb-direction,normal)}
.gl-card-orb-sheen{animation-delay:var(--gl-orb-phase,0s)}
.gl-card-orb{animation-delay:var(--gl-orb-phase,0s)}
@keyframes gl-orb-turn{to{--gl-orb-angle:720deg}}
@keyframes gl-orb-drift{from{transform:translate(-6%,-4%) scale(1.05)}to{transform:translate(7%,6%) scale(1.12)}}
@keyframes gl-orb-breathe{0%,100%{transform:scale(.94)}50%{transform:scale(.9729)}}
@media(prefers-reduced-motion:reduce){.gl-card-orb,.gl-card-orb::before,.gl-card-orb-sheen{animation:none!important;transition:none!important}}

.gl-fan[data-paused=true] .gl-card-orb,.gl-fan[data-paused=true] .gl-card-orb::before,.gl-fan[data-paused=true] .gl-card-orb-sheen,.gl-fan-card[data-offscreen=true] .gl-card-orb,.gl-fan-card[data-offscreen=true] .gl-card-orb::before,.gl-fan-card[data-offscreen=true] .gl-card-orb-sheen{animation-play-state:paused}
.gl-fan[data-many=true] .gl-card-orb::after{backdrop-filter:none}
.gl-fan{position:relative;height:164px;flex:none;min-width:0;margin:0 4px 2px;font-family:inherit;isolation:isolate}
.gl-fan-card{box-sizing:border-box;position:absolute;left:50%;top:28px;width:128px;height:120px;transform-origin:50% 100%;border:1px solid var(--dsw-alias-border-l3);border-radius:var(--dsw-radius-xl,12px);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);padding:10px;text-align:left;display:flex;flex-direction:column;gap:5px;font:inherit;cursor:pointer;will-change:transform}
.gl-fan-card:nth-child(3n+1){background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 96%,var(--dsw-alias-label-primary))}
.gl-fan-card:nth-child(3n+2){background:var(--dsw-alias-bg-layer-1)}
.gl-fan-card:nth-child(3n){background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 93%,var(--dsw-alias-label-primary))}
.gl-fan-card[aria-pressed=true]{border-color:var(--dsw-alias-state-business-primary);box-shadow:inset 0 0 0 1px var(--dsw-alias-state-business-primary)}
.gl-fan-card:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}
.gl-fan-card:disabled{cursor:default;opacity:.6}
.gl-fan-top{display:flex;justify-content:space-between;font-size:10px;color:var(--dsw-alias-label-tertiary)}
.gl-fan-name{font-size:12px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:auto}
.gl-fan-remaining{font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gl-fan-state{font-size:10px;line-height:14px;color:var(--dsw-alias-state-business-primary)}
.gl-fan[data-many=true]{height:auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:6px;padding:4px 0}
.gl-fan[data-many=true] .gl-fan-card{position:relative;top:auto;left:auto;width:100%!important;height:100px;will-change:auto}
@media(prefers-reduced-motion:reduce){.gl-fan-card{will-change:auto}}

.gl-compact-tabs{display:flex;align-items:center;flex-wrap:wrap;gap:4px;padding:0 12px 8px;flex:none}
.gl-new-chat-defaults{margin-left:auto;display:flex;align-items:center;gap:7px;min-height:30px;font-size:11px;color:var(--dsw-alias-label-primary);cursor:pointer;position:relative}
.gl-new-chat-defaults input{position:absolute;inset-inline-start:0;top:50%;width:32px;height:20px;margin:0;transform:translateY(-50%);opacity:0;cursor:inherit;z-index:1}
.gl-switch-track{display:block;box-sizing:border-box;flex:none;width:32px;height:20px;padding:3px;border:1px solid var(--dsw-alias-label-secondary);border-radius:999px;background:var(--dsw-alias-bg-layer-1);pointer-events:none}
.gl-switch-track::before{content:'';display:block;width:12px;height:12px;border-radius:50%;background:var(--dsw-alias-label-primary);transition:transform .15s ease}
.gl-new-chat-defaults input:checked + .gl-switch-track{background:var(--dsw-alias-state-business-primary);border-color:var(--dsw-alias-label-primary)}
.gl-new-chat-defaults input:checked + .gl-switch-track::before{transform:translateX(12px);background:var(--dsw-alias-bg-layer-1)}
.gl-new-chat-defaults input:focus-visible + .gl-switch-track{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:3px}
.gl-new-chat-defaults:has(input:disabled){opacity:.6;cursor:default}
.gl-settings-switch{margin-inline-start:0;font-size:13px}
@media(forced-colors:active){.gl-switch-track{background:Canvas;border-color:ButtonText}.gl-switch-track::before{background:ButtonText}.gl-new-chat-defaults input:checked + .gl-switch-track{background:Highlight;border-color:Highlight}.gl-new-chat-defaults input:checked + .gl-switch-track::before{background:HighlightText}.gl-new-chat-defaults input:focus-visible + .gl-switch-track{outline-color:Highlight}}
@media(prefers-reduced-motion:reduce){.gl-switch-track::before{transition:none}}
.gl-defaults-status{position:absolute;right:0;top:100%;z-index:2;max-width:240px;padding:4px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);border-radius:4px}
.gl-compact-tabs button,.gl-account-tab,.gl-effort-button{border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-secondary);border-radius:7px;padding:4px 9px;font:inherit;font-size:12px;cursor:pointer}
.gl-compact-tabs button[aria-pressed=true],.gl-account-tab[aria-pressed=true],.gl-effort-button[aria-pressed=true]{color:var(--dsw-alias-state-business-primary);border-color:var(--dsw-alias-state-business-primary);background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 8%,transparent)}
.gl-account-tabs{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(96px,1fr);gap:6px;flex:none;overflow-x:auto;overflow-y:hidden;padding:2px 0 4px;scrollbar-width:thin}
.gl-account-tab{position:relative;box-sizing:border-box;display:flex;flex-direction:column;align-items:stretch;justify-content:center;gap:3px;width:100%;height:54px;min-width:0;border-radius:9px;padding:7px 10px;text-align:left}
.gl-account-tab>span:first-child{display:block;min-width:0;max-width:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:500;padding-right:8px}
.gl-account-tab small{display:block;font-size:10px;line-height:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-tertiary)}
.gl-account-tab[data-current=true]::after{content:'';position:absolute;top:8px;right:8px;width:5px;height:5px;border-radius:50%;background:var(--dsw-alias-state-business-primary)}
.gl-account-tab:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}
.gl-account-tab[aria-pressed=true]{box-shadow:inset 0 0 0 1px var(--dsw-alias-state-business-primary)}
.gl-account-tab:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:-2px}
.gl-preview-caption{font-size:11px;color:var(--dsw-alias-label-tertiary);display:flex;gap:6px;align-items:center;overflow-wrap:anywhere}
.gl-model-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;flex:none}
.gl-model-cell{min-width:0;display:flex;align-items:center;justify-content:space-between;gap:4px;text-align:left;cursor:pointer;border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-primary);border-radius:8px;padding:7px 9px;font:inherit;font-size:12px;min-height:34px}
.gl-model-cell>span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gl-model-cell:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}
.gl-model-cell[aria-pressed=true]{border-color:var(--dsw-alias-state-business-primary);background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 8%,transparent)}
.gl-model-cell .gl-active-badge{font-size:9px;padding:0 4px}.gl-model-cell .gl-active-badge::before{display:none}
.gl-model-cell:disabled,.gl-account-tab:disabled,.gl-effort-button:disabled{opacity:.5;cursor:default}
.gl-efforts{display:flex;align-items:center;gap:4px;flex-wrap:wrap;font-size:11px;color:var(--dsw-alias-label-tertiary)}
.gl-efforts>span{margin-right:4px}.gl-effort-button{font-size:11px;padding:3px 8px}
.gl-compact-provider{width:100%;flex:none}

.gl-active-badge{display:inline-flex;align-items:center;flex:none;gap:4px;border-radius:5px;padding:1px 6px;font-size:10px;font-weight:500;line-height:16px;white-space:nowrap;color:var(--dsw-alias-state-business-primary);background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 10%,transparent)}
.gl-active-badge::before{content:'';width:4px;height:4px;border-radius:50%;background:currentColor}
.gl-picker-account[data-selected=true]{border-color:var(--dsw-alias-state-business-primary)}
.gl-picker-account[data-selected=true]::after{content:'';position:absolute;inset:0;border:1px solid var(--dsw-alias-state-business-primary);border-radius:inherit;box-shadow:inset 2px 0 0 var(--dsw-alias-state-business-primary);pointer-events:none;z-index:5}
.gl-picker-account[data-selected=true]>.gl-picker-account-name{background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 6%,transparent)}
.gl-picker-account-name{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.gl-picker-account-name>.gl-active-badge{margin-left:auto}
.gl-picker-row[data-active=true]{background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 8%,transparent);box-shadow:inset 2px 0 0 var(--dsw-alias-state-business-primary)}
.gl-picker-row[data-active=true]>button{display:flex;align-items:center;gap:8px}
.gl-picker-row[data-active=true]>button>.gl-active-badge{margin-left:auto}
.gl-picker-row>button>span:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gl-picker-account-name>span:first-child{min-width:0;overflow-wrap:anywhere}

.gl-limit{min-width:0;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;padding:9px 12px;display:flex;flex-direction:column;gap:5px;background:var(--dsw-alias-settings-card-fill)}
.gl-limit-title{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;font-weight:500;line-height:18px}
.gl-limit-title>.gl-limit-update{flex:none;gap:5px;font-weight:400;white-space:nowrap}
.gl-limit-meta{display:flex;align-items:baseline;justify-content:space-between;gap:10px;font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.gl-limit-meta [data-tone=error]{color:var(--dsw-alias-state-error-primary)}
.gl-limit-track{height:5px;overflow:hidden;border-radius:99px;background:var(--dsw-alias-bg-module-platform)}
.gl-limit-fill{height:100%;border-radius:99px;background:var(--dsw-alias-label-primary)}
.gl-limit-fill[data-tone=error]{background:var(--dsw-alias-state-error-primary)}
.gl-limit-stack{display:flex;flex-direction:column;gap:6px;min-width:0}
.gl-limit-update{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums}
.gl-limit-update .gl-icon{width:20px;height:20px}
.gl-picker-section{display:flex;flex-direction:column;gap:8px;flex:none}
.gl-picker-section>h3{font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:var(--dsw-alias-label-tertiary);margin:2px 0;font-weight:600}
.gl-picker-others{border-top:1px solid var(--dsw-alias-border-l2);padding-top:10px}
.gl-picker-account{position:relative;isolation:isolate;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;overflow:hidden;flex:none}
.gl-picker-account[data-selected=true]{border-color:var(--dsw-alias-state-business-primary)}
.gl-picker-account>.gl-picker-group{border:0;border-radius:0}
.gl-picker-account-name{padding:8px 10px;font-weight:600;font-size:12px;overflow-wrap:anywhere}
.gl-picker-account-name small{font-weight:400;color:var(--dsw-alias-label-tertiary)}
.gl-picker-account>.gl-limit-stack,.gl-picker-account>.gl-note{margin:0;padding:0 8px 8px}
.gl-picker-account .gl-limit{padding:7px 9px}

.gl-picker-trigger{display:inline-flex;align-items:center;gap:6px;max-width:360px;min-width:0;border:0;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font:inherit;font-size:12px;padding:4px 6px;border-radius:8px}
.gl-picker-trigger:hover{background:var(--dsw-alias-interactive-bg-hover)}
.gl-picker-trigger>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gl-trigger-model{flex:0 1 auto;min-width:min-content}
.gl-trigger-account{flex:0 1 auto;min-width:0;max-width:110px}
.gl-picker-quota{flex-shrink:2;min-width:0;overflow:hidden;text-overflow:ellipsis}
.gl-picker-quota{font-size:11px;color:var(--dsw-alias-label-tertiary);white-space:nowrap}
.gl-picker-dialog{box-sizing:border-box;width:min(480px,calc(100vw - 24px));max-height:min(640px,calc(100dvh - 32px));padding:0;border:1px solid var(--dsw-alias-border-l2);border-radius:16px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);overflow:hidden}
.gl-picker-dialog::backdrop{background:color-mix(in srgb,var(--dsw-alias-label-primary) 18%,transparent)}
.gl-picker-shell{display:flex;flex-direction:column;max-height:min(638px,calc(100dvh - 34px));font-size:13px;line-height:20px}
.gl-picker-head{display:flex;align-items:center;gap:10px;padding:10px 12px 8px}.gl-picker-head strong{flex:1;font-size:16px}
.gl-picker-search{margin:0 12px 8px;flex:none;box-sizing:border-box;width:calc(100% - 24px)}
.gl-picker-shell{min-height:0;overflow:hidden;isolation:isolate}
.gl-picker-shell>.gl-picker-head,.gl-picker-shell>.gl-picker-info{flex-shrink:0;position:relative;z-index:1;background:var(--dsw-alias-bg-layer-1)}
.gl-picker-list{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain;padding:4px 12px 12px;display:flex;flex-direction:column;gap:6px;position:relative;isolation:isolate;contain:paint;scroll-padding-block:8px}
.gl-picker-list .gl-picker-group>summary{position:static;inset:auto;z-index:auto}
.gl-picker-list .gl-picker-row{position:relative;z-index:auto;flex-shrink:0}
.gl-picker-list .gl-picker-group::details-content{position:static;overflow:visible}
.gl-picker-group{border:1px solid var(--dsw-alias-border-l2);border-radius:12px;overflow:hidden;flex:none}
.gl-picker-group>summary{cursor:pointer;list-style-position:inside;padding:8px 10px;background:var(--dsw-alias-settings-card-fill);overflow-wrap:anywhere;font-weight:600}
.gl-picker-group>summary small{display:block;font-size:11px;line-height:18px;font-weight:400;color:var(--dsw-alias-label-tertiary);margin:4px 0 0 16px}
.gl-picker-row{display:flex;align-items:center;gap:8px;padding:4px 10px;border-top:1px solid var(--dsw-alias-border-l2)}
.gl-picker-row>button{flex:1;min-width:0;text-align:left;border:0;background:transparent;color:inherit;cursor:pointer;padding:5px 4px;font:inherit;border-radius:6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gl-picker-row>button:hover{background:var(--dsw-alias-interactive-bg-hover)}.gl-picker-row button[aria-pressed=true]{font-weight:600;color:var(--dsw-alias-state-business-primary)}
.gl-picker-row select{flex:none;max-width:112px;height:28px;background:var(--dsw-alias-bg-layer-1);color:inherit;border:1px solid var(--dsw-alias-border-l3);border-radius:6px;font:inherit;font-size:11px}
.gl-picker-row button:disabled{opacity:.5;cursor:default}.gl-picker-info{padding:0 12px 8px;margin:0;font-size:11px;color:var(--dsw-alias-label-secondary)}
.gl-picker-shell>.gl-picker-busy{margin:4px 8px 6px;padding:7px 9px;border-inline-start:3px solid var(--dsw-alias-state-error-primary);border-radius:4px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 12%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-primary);font-size:12px;font-weight:600;line-height:1.4}
@media(max-width:420px){.gl-picker-head{padding:12px}.gl-picker-list{padding:0 10px 12px}.gl-picker-trigger{max-width:230px}.gl-picker-quota{max-width:95px;overflow:hidden;text-overflow:ellipsis}}
`
    // Motion behavior adapted from DesignBookmark Fan Cards. No global theme or timers.
    function FanAccounts({ accounts, previewId, selectedId, currentId, onSelect, compactQuota, quotas, selecting, disabled, t, now, resets }) {
      return h('div', { className: 'gl-account-mini-grid', role: 'group', 'aria-label': text(t, 'gptAccountsBlock') },
        accounts.map((account, index) => h(ResetChoiceCard, {
          key: account.id, className: 'gl-account-mini-card', blocked: selecting, disabled: !selecting && (disabled || !account.configured),
          style: { '--gl-account-quota-fill': (account.configured ? accountFill(quotas[account.id]) ?? 0 : 0) + '%' },
          'data-quota-stale': quotas[account.id]?.freshness === 'stale' ? 'true' : undefined,
          'aria-pressed': selectedId === account.id, 'data-preview': previewId === account.id && selectedId !== account.id ? 'true' : undefined, 'data-current': currentId === account.id ? 'true' : undefined,
          'aria-label': account.label + ' · ' + (account.configured ? compactQuota(quotas[account.id]) : text(t, 'unconfigured')),
          onClick: () => onSelect(account),
        }, h(MiniCardOrb, { seed: index + 11, quota: true }),
          h('strong', { className: 'gl-account-mini-name' }, account.label.split('@')[0]),
          h('span', null, account.configured ? compactQuota(quotas[account.id]) : text(t, 'unconfigured')),
          h('span', null, account.configured ? accountResetCaption(t, quotas[account.id], now) : '—'),
          resets ? h('span', null, text(t, 'cardResetCount', { n: String(account.configured && Number.isInteger(resets[account.id]?.availableCount) ? resets[account.id].availableCount : '—') })) : null,
          currentId === account.id ? h('span', { className: 'gl-account-mini-active' }, text(t, 'activeAccount')) : null)))
    }

    Object.assign(copy.ru, { defaultsLabel: 'По умолчанию для новых чатов', defaultsTitle: 'Сохранить этот аккаунт, текущую модель ChatGPT и уровень рассуждений только для будущих новых чатов', defaultsLoading: 'Загрузка настроек новых чатов…', defaultsError: 'Настройки новых чатов недоступны. Откройте виджет заново.', defaultsUnavailable: 'Выберите доступную модель ChatGPT и настроенный аккаунт.' })
    Object.assign(copy.en, { defaultsLabel: 'New chat defaults', defaultsTitle: 'Save this account, current ChatGPT model and reasoning effort for future new chats only', defaultsLoading: 'Loading new chat defaults…', defaultsError: 'New chat defaults unavailable. Reopen the widget.', defaultsUnavailable: 'Select an available ChatGPT model and a configured account.' })
    Object.assign(copy.zh, { defaultsLabel: '用于新会话', defaultsTitle: '仅为未来新会话保存此账号、当前 ChatGPT 模型和推理强度', defaultsLoading: '正在加载新会话设置…', defaultsError: '新会话设置不可用，请重新打开选择器。', defaultsUnavailable: '请选择可用的 ChatGPT 模型和已配置账号。' })

    function newChatCombo(current, nativeModels, account, reasoningEffort, tab) {
      if (current?.model?.includes('--ctx-')) return null
      if (reasoningEffort === 'persistent' || reasoningEffort === 'ultra') return null
      const nativeModel = current?.provider === 'chatgpt-session' && nativeModels.find(model => model.id === current.model)
      if (tab !== 'gpt' || !nativeModel || !account?.configured || typeof reasoningEffort !== 'string' || !nativeModel.reasoning?.efforts?.some(level => level.id === reasoningEffort)) return null
      return { accountId: account.id, model: nativeModel.id, reasoningEffort }
    }
    function defaultsMatch(saved, combo) {
      return !!(saved?.enabled && combo && saved.accountId === combo.accountId && saved.model === combo.model && saved.reasoningEffort === combo.reasoningEffort)
    }
    function NewChatDefaults({ open, combo, disabled, selecting, t }) {
      const [saved, setSaved] = React.useState(null)
      const [loading, setLoading] = React.useState(false)
      const [busy, setBusy] = React.useState(false)
      const [failed, setFailed] = React.useState(false)
      const operation = React.useRef({ epoch: 0, locked: false, controller: null })
      React.useEffect(() => {
        const op = operation.current, epoch = ++op.epoch
        op.controller?.abort(); op.locked = false
        setFailed(false); setBusy(false); setLoading(open)
        if (!open) return
        const controller = new AbortController(); op.controller = controller
        request('api/chatgpt-defaults', undefined, controller.signal).then(result => {
          if (epoch === op.epoch && !controller.signal.aborted) setSaved(result)
        }).catch(() => {
          if (epoch === op.epoch && !controller.signal.aborted) setFailed(true)
        }).finally(() => {
          if (epoch === op.epoch && !controller.signal.aborted) setLoading(false)
        })
        return () => { ++op.epoch; controller.abort(); op.locked = false }
      }, [open])
      const checked = defaultsMatch(saved, combo)
      // A missing saved account must not block explicitly replacing it with a valid preview.
      const unavailable = !saved || !combo
      const change = async () => {
        const op = operation.current
        if (!open || disabled || selecting || loading || failed || unavailable || op.locked) return
        op.locked = true; setBusy(true); setFailed(false)
        const epoch = op.epoch, signal = op.controller.signal
        try {
          const result = await request('api/chatgpt-defaults', checked ? { action: 'disable' } : { action: 'save', ...combo }, signal)
          if (epoch === op.epoch && !signal.aborted) setSaved(result)
        } catch {
          if (epoch === op.epoch && !signal.aborted) { setSaved(null); setFailed(true) }
        } finally {
          if (epoch === op.epoch && !signal.aborted) { op.locked = false; setBusy(false) }
        }
      }
      const status = failed ? 'defaultsError' : loading ? 'defaultsLoading' : unavailable ? 'defaultsUnavailable' : 'defaultsTitle'
      return h('label', { className: 'gl-new-chat-defaults' },
        h('input', { type: 'checkbox', role: 'switch', checked, disabled: !open || disabled || loading || busy || failed || unavailable, 'aria-disabled': selecting || undefined, onChange: change, 'aria-busy': loading || busy, 'aria-description': text(t, status) }),
        h('span', { className: 'gl-switch-track', 'aria-hidden': true }), h('span', null, text(t, 'defaultsLabel')),
        failed ? h('span', { className: 'gl-defaults-status', role: 'alert' }, text(t, status)) : null)
    }

    Object.assign(copy.ru, { catalogUnconfirmed: 'Обнаружена, совместимость не подтверждена' })
    Object.assign(copy.en, { catalogUnconfirmed: 'Discovered, compatibility unconfirmed' })
    Object.assign(copy.zh, { catalogUnconfirmed: '已发现，兼容性未确认' })
    Object.assign(copy.ru, { recommendedModel: 'рекомендуемая модель' })
    Object.assign(copy.en, { recommendedModel: 'recommended model' })
    Object.assign(copy.zh, { recommendedModel: '推荐模型' })
    const availabilityExtensions = new Set(['gpt-6.2-sol', 'gpt-6.2-astra', 'gpt-6.1-terra', ...PUBLIC_MODEL_ADDITIONS])
    const contextSizes = [272, 500, 872]
    const defaultContext = id => ['gpt-6.2-sol', 'gpt-6.1-sol', 'gpt-6.1-terra'].includes(id) ? 500 : 272
    function baseModelId(id) {
      if (typeof id !== 'string') return id
      const alias = /^(.+)--ctx-(272|500|872)k$/.exec(id)
      return alias && SUBAGENT_MODELS.includes(alias[1]) && Number(alias[2]) !== defaultContext(alias[1]) ? alias[1] : id
    }
    const customContext = current => current?.provider === 'chatgpt-session' && baseModelId(current.model) !== current.model
    function contextChoices(id, models, catalog) {
      const base = baseModelId(id)
      if (!SUBAGENT_MODELS.includes(base)) return []
      const defaultSize = defaultContext(base)
      const rows = catalog.rows.filter(row => row.id === base && row.visibility === 'list')
      const fresh = !catalog.stale && rows.length === 1 && Number.isFinite(catalog.checkedAt) && Date.now() - catalog.checkedAt < 300000
      const ceiling = fresh ? Math.max(...[rows[0].contextWindow, rows[0].maxContextWindow].map(n => Number.isSafeInteger(n) ? n : 0)) : 0
      return contextSizes.flatMap(size => {
        const target = size === defaultSize ? base : `${base}--ctx-${size}k`
        if (target !== base && (size * 1000 > ceiling || !models.some(model => model.id === target))) return []
        return [{ id: target, size, isDefault: target === base }]
      })
    }
    function catalogEffort(model, effort) {
      return effort === 'persistent' || effort === 'ultra' || (effort === 'max' && baseModelId(model) !== 'gpt-6.3-astra')
    }
    function availableEfforts(model, catalog) {
      const base = baseModelId(model.id)
      const advertised = !catalog.stale && catalog.rows.find(row => row.id === base)?.reasoningLevels
      return (model.reasoning?.efforts ?? []).filter(({ id }) => !catalogEffort(base, id) || (
        Array.isArray(advertised) && advertised.includes(id) && SUBAGENT_MODELS.includes(base) &&
        (id !== 'persistent' || base === 'gpt-6.3-astra') && (id !== 'ultra' || !base.endsWith('-luna'))
      ))
    }
    function accountEffortLocked(current) {
      return current?.provider === 'chatgpt-session' && catalogEffort(current.model, current.reasoningEffort)
    }
    function filterAvailableModels(models, available, currentModel) {
      // Rank only visible models. A previous selection cannot grant access to new routes.
      const visible = models.filter(({ id }) => id !== 'gpt-5.5' && (PUBLIC_MODEL_ADDITIONS.includes(id)
        ? available.has(id) : !availabilityExtensions.has(id) || available.has(id) || id === currentModel))
      const rank = id => id === 'gpt-6.3-astra' ? 0 : id === 'gpt-6.2-sol' ? 1 : id === 'gpt-6.2-astra' ? 2 : 3
      return visible.sort((a, b) => rank(a.id) - rank(b.id))
    }
    const toCatalogModel = row => ({ id: row.id, name: row.id, reasoning: { efforts: (row.reasoningLevels ?? []).map(id => ({ id })), defaultEffort: row.defaultReasoning } })
    function accountSupportsPickerModel(id, catalog) {
      id = baseModelId(id)
      if (availabilityExtensions.has(id)) return catalog.ids.has(id)
      if (SUBAGENT_MODELS.includes(id)) return true
      return catalog.rows.some(row => row.id === id && row.registration === 'registered')
    }
    const catalogCache = new Map()
    const catalogRequests = new Map()
    const catalogEvents = new EventTarget()
    const emptyCatalog = { ids: new Set(), rows: [] }
    function invalidateCatalog(accountId) {
      catalogRequests.get(accountId)?.abort()
      catalogRequests.delete(accountId)
      catalogCache.delete(accountId)
      catalogEvents.dispatchEvent(new Event('invalidated'))
    }
    function refreshCatalog(accountId, force = false) {
      const pending = catalogRequests.get(accountId)
      if (pending) return pending.done
      const cached = catalogCache.get(accountId)
      if (!force && cached && !cached.stale && Date.now() - cached.checkedAt < 300000) return cached
      const controller = new AbortController()
      catalogRequests.set(accountId, controller)
      return controller.done = request('api/chatgpt-catalog-report?accountId=' + encodeURIComponent(accountId), undefined, controller.signal).then(report => {
        if (controller.signal.aborted) return
        if (report?.error || !Number.isFinite(report?.checkedAt) || !Array.isArray(report?.models) ||
          !report.models.every(row => row && typeof row.id === 'string' && (row.visibility === null || typeof row.visibility === 'string'))) throw Error('CATALOG_UNAVAILABLE')
        const rows = report.models.filter(row => row.visibility === 'list')
        const catalog = { checkedAt: Date.now(), ids: new Set(rows.map(row => row.id)), rows }
        catalogCache.set(accountId, catalog)
        catalogEvents.dispatchEvent(new Event('changed'))
        return catalog
      }).catch(() => {
        if (controller.signal.aborted) return
        // Keep the previous model list visible but never grant new modes from stale data.
        catalogCache.set(accountId, { ...(cached ?? emptyCatalog), stale: true })
        catalogEvents.dispatchEvent(new Event('changed'))
      }).finally(() => {
        if (catalogRequests.get(accountId) === controller) catalogRequests.delete(accountId)
      })
    }
    function useAvailableCatalog(enabled, accountId, configured) {
      const [, update] = React.useState(0)
      React.useEffect(() => {
        const changed = () => update(value => value + 1)
        const refresh = () => { if (enabled && accountId && configured) refreshCatalog(accountId) }
        const invalidated = () => { changed(); refresh() }
        catalogEvents.addEventListener('changed', changed)
        catalogEvents.addEventListener('invalidated', invalidated)
        refresh()
        return () => { catalogEvents.removeEventListener('changed', changed); catalogEvents.removeEventListener('invalidated', invalidated) }
      }, [enabled, accountId, configured])
      return configured ? catalogCache.get(accountId) ?? emptyCatalog : emptyCatalog
    }

    // Keep consent and the return level in this window only, across picker remounts.
    // The active selection itself always comes from the session's ModelDirectory.
    const effortHistory = new Map()
    function rememberEffort(scope, effort, previous) {
      const history = effortHistory.get(scope) ?? {}
      if (effort === 'persistent') history.previous = previous
      history[effort] = true
      effortHistory.delete(scope)
      effortHistory.set(scope, history)
      if (effortHistory.size > 256) effortHistory.delete(effortHistory.keys().next().value)
    }
    function ContextButtons({ t, choices, current, selecting, disabled, changeContext }) {
      return h('div', { className: 'gl-context', role: 'group', 'aria-label': text(t, 'contextLabel') },
        h('span', null, text(t, 'contextLabel')),
        choices.map(({ id, size, isDefault }, index) => {
          const label = `${size}k` + (isDefault ? ` · ${text(t, 'contextDefault')}` : '')
          return h(ResetChoiceCard, { key: id, type: 'button', className: 'gl-effort-button', blocked: selecting,
            disabled: !selecting && disabled, 'aria-pressed': current === id, title: label, 'aria-label': label,
            onClick: () => void changeContext(id) }, h(MiniCardOrb, { seed: index + 7 }), h('span', { className: 'gl-mini-label' }, label))
        }), h('small', null, text(t, 'contextHint')))
    }
    function visibleEffort(id, simple) {
      return simple && (id === 'ultra' || id === 'persistent') ? undefined : id
    }
    function EffortPanel({ t, scope, levels, displayedEffort, fallback, selecting, disabled, changeEffort, contextButtons }) {
      const [pending, setPending] = React.useState(null)
      const returnFocus = React.useRef(null)
      const history = effortHistory.get(scope)
      const persistent = !!scope && displayedEffort === 'persistent'
      const canEnable = !!scope && levels.some(level => level.id === 'persistent')
      const buttons = scope ? levels.filter(level => level.id !== 'persistent') : levels
      const restore = [history?.previous, fallback, 'medium', ...buttons.map(level => level.id)]
        .find(id => (id !== 'ultra' || id === history?.previous) && buttons.some(level => level.id === id))
      const consent = pending && !disabled && !selecting && levels.some(level => level.id === pending) ? pending : null
      React.useEffect(() => {
        if (consent || selecting) return
        if (pending) setPending(null)
        const target = returnFocus.current
        returnFocus.current = null
        if (!disabled && target?.isConnected && document.activeElement === document.body) target.focus()
      }, [consent, pending, disabled, selecting, displayedEffort])
      const chooseLevel = async (id, confirmed = false, restoring = false, origin) => {
        if (selecting || disabled || !id || id === displayedEffort || (persistent && !restoring)) return
        if (origin) returnFocus.current = origin
        const expensive = scope && (id === 'persistent' || id === 'ultra')
        if (expensive && !history?.[id] && !confirmed && !persistent) { setPending(id); return }
        setPending(null)
        const success = await changeEffort(id, restoring)
        if (success && expensive) rememberEffort(scope, id, displayedEffort)
      }
      return h('div', { className: 'gl-efforts', role: 'group', 'aria-label': text(t, 'pickerReasoning'), 'data-six': !!scope && buttons.length === 6, 'data-persistent': persistent },
        buttons.map((level, index) => h(ResetChoiceCard, { className: 'gl-effort-button', type: 'button', key: level.id, blocked: selecting,
          disabled: persistent || (!selecting && disabled), 'aria-pressed': displayedEffort === level.id, onClick: e => void chooseLevel(level.id, false, false, e?.currentTarget) },
          h(MiniCardOrb, { seed: index + 1 }), h('span', { className: 'gl-mini-label' }, level.id))),
        canEnable || persistent ? h('label', { className: 'gl-new-chat-defaults gl-persistent' },
          h('input', { type: 'checkbox', role: 'switch', checked: persistent, disabled: disabled || selecting || (persistent && !restore),
            onChange: e => void chooseLevel(persistent ? restore : 'persistent', false, persistent, e?.currentTarget) }),
          h('span', { className: 'gl-switch-track', 'aria-hidden': true }), h('span', null, text(t, 'persistentLabel')), h('small', null, text(t, 'effortCost'))) : null,
        consent ? h('div', { className: 'gl-effort-consent' },
          h('span', { role: 'alert' }, text(t, consent === 'persistent' ? 'persistentWarning' : 'ultraWarning')),
          h('button', { type: 'button', className: 'gl-btn', autoFocus: true, onClick: () => setPending(null) }, text(t, 'cancel')),
          h('button', { type: 'button', className: 'gl-btn', onClick: () => void chooseLevel(consent, true) }, text(t, 'effortEnable'))) : null,
        contextButtons)
    }

    const astraMediaAccept = '.mp3,.wav,.ogg,.m4a,.mp4,.mov,.webm,.mkv'
    function astraMediaLimit(name) {
      if (typeof name !== 'string') return 0
      return /\.(mp3|wav|ogg|m4a)$/i.test(name) ? 100 : /\.(mp4|mov|webm|mkv)$/i.test(name) ? 512 : 0
    }
    function isAstraRoute(route) {
      return route?.provider === 'chatgpt-session' && baseModelId(route.model) === 'gpt-6.3-astra'
    }
    // Desktop's general file picker replaces local files with @path. Use the same
    // draft registry as DSH's upload branch, only for a file picked in this control.
    // These are optional controller methods in 0.3.0-rc.1, not the public input API.
    function mediaDraftService(ctx) {
      try {
        const service = ctx.get?.('conversation')
        if (['createDrafts', 'resolveDraftAttachments', 'releaseDraftAttachments'].every(k => typeof service?.[k] === 'function')) return service
      } catch { /* Older clients may have no draft registry. Leave the normal picker alone. */ }
    }
    function addMediaDraft(service, inputActions, sessionId, ids, file) {
      const max = astraMediaLimit(file?.name)
      if (!max || !Number.isSafeInteger(file.size) || file.size < 1 || /^image\//i.test(file.type)) return 'mediaInvalid'
      if (file.size > max * 1024 * 1024) return 'mediaSize'
      let drafts, accepted = false
      try {
        const existing = service.resolveDraftAttachments(ids)
        if (existing.length !== ids.length) return 'mediaFailed'
        if (existing.some(d => d.kind === 'file' && astraMediaLimit(d.file?.name))) return 'mediaDuplicate'
        drafts = service.createDrafts(sessionId, [file], true)
        if (drafts?.length === 1 && drafts[0]?.kind === 'file' && drafts[0].id) {
          accepted = inputActions.addAttachments([drafts[0].id]) === true
        }
        return accepted ? null : 'mediaFailed'
      } catch { return 'mediaFailed' }
      finally {
        if (!accepted && drafts?.length) {
          try { service.releaseDraftAttachments(drafts) } catch { /* Service may already be disposed. */ }
        }
      }
    }
    function mediaCommand(t) {
      const targets = new Map()
      const target = ({ sessionId }) => targets.get(sessionId)
      function MediaIcon({ size = 16, className }) {
        return h('svg', { className, width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
          strokeWidth: 1.8, strokeLinecap: 'round', 'aria-hidden': true }, h('path', { d: 'M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4' }))
      }
      return {
        bind(sessionId, control) {
          targets.set(sessionId, control)
          return () => { if (targets.get(sessionId) === control) targets.delete(sessionId) }
        },
        command: {
          name: 'astra-media', icon: MediaIcon, label: () => text(t, 'mediaAttach') + ' · Astra',
          description: () => text(t, 'mediaHint'), available: session => target(session)?.ready() === true,
          ui: { kind: 'action', run(session) {
            const control = target(session)
            if (control?.ready()) control.open()
          } },
        },
      }
    }
    function AstraMedia({ t, sessionId, directory, model, inputActions, useAccess, useInput, useSession, getDraftService, disabled, media }) {
      const canSend = useAccess('session/prompt')
      const canUpload = useAccess('fileUploads/upload')
      const live = useSession(s => s.openState === 'open' && !s.removed && s.subagent === null)
      const ids = useInput(s => s.attachmentIds)
      const phase = useInput(s => s.phase)
      const picker = React.useRef(null)
      const [error, setError] = React.useState(null)
      const enabled = canSend && canUpload && live && Array.isArray(ids) && !!getDraftService()
      const blocked = disabled || phase !== 'plain'
      React.useLayoutEffect(() => {
        if (!enabled || blocked) return
        return media.bind(sessionId, {
          ready: () => {
            const current = directory.store.getSnapshot().current
            return !!picker.current && isAstraRoute(current) && current.model === model && !!getDraftService()
          },
          open: () => { setError(null); picker.current?.click() },
        })
      }, [enabled, blocked, media, sessionId, directory, model, getDraftService])
      React.useEffect(() => {
        if (!error) return
        const timer = setTimeout(() => setError(null), 8000)
        return () => clearTimeout(timer)
      }, [error])
      if (!enabled) return null
      const pick = e => {
        const node = e.currentTarget
        const file = node.files?.[0]
        node.value = '' // allow reselecting after removal, refusal or upload failure
        if (!file || node !== picker.current) return
        const current = directory.store.getSnapshot().current
        const service = getDraftService()
        if (blocked || !service || !isAstraRoute(current) || current.model !== model) { setError('mediaFailed'); return }
        const failure = addMediaDraft(service, inputActions, sessionId, ids, file)
        // After acceptance, DSH owns progress, upload errors, retries and removal.
        setError(failure)
      }
      return h(React.Fragment, null,
        h('input', { type: 'file', hidden: true, ref: picker, accept: astraMediaAccept, 'data-gl-astra-media': 'file',
          'aria-label': text(t, 'mediaAttach'), disabled: blocked, onChange: pick }),
        error ? h('span', { className: 'gl-media-notice', role: 'alert' }, text(t, error)) : null)
    }
    // The built-in picker exclusively owns its child slots. Use the same
    // session RPC and settings form, not a second slot declaration or DOM access.
    function teamBridge(ctx) {
      const listeners = new Set()
      let rpc, form, snapshot = null
      const publish = () => {
        snapshot = rpc ? { rpc, form } : null
        for (const notify of listeners) notify()
      }
      const attach = scope => {
        scope.effect(() => {
          const service = scope.remote.agentTeams
          if (typeof service?.setEnabled !== 'function') return
          const send = (id, enabled) => {
            if (rpc !== send) throw new Error('TEAM_UNAVAILABLE')
            return service.setEnabled(id, enabled)
          }
          rpc = send; publish()
          return () => { if (rpc === send) { rpc = undefined; publish() } }
        }, 'chatgpt: session team mode')
      }
      ctx.inject(['remote:agentTeams'], attach)
      ctx.inject(['remote.agentTeams'], child => { if (!child.get('remote:agentTeams')) attach(child) })
      // DSH 0.3 exposes a static defaultEnabled, not a live preference.
      // Require the modern RPC key as well as a writable, revisioned form.
      ctx.inject(['configForms', 'remote:agentTeams'], child => {
        child.effect(() => {
          const current = child.configForms.get('agent-team')
          if (!current?.getSnapshot || !current.subscribe || !current.mutate) return
          form = current; publish()
          return () => { if (form === current) { form = undefined; publish() } }
        }, 'chatgpt: optional team default')
      })
      return { read: () => snapshot, subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) } }
    }
    function teamIcon(title) {
      return h('svg', { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8,
        strokeLinecap: 'round', className: title ? 'gl-team-mark' : undefined, 'aria-hidden': true },
        title ? h('title', null, title) : null, h('circle', { cx: 9, cy: 8, r: 3.5 }),
        h('path', { d: 'M2 20v-1a7 5 0 0 1 14 0v1M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5q4 1 4 5' }))
    }
    function TeamMark({ useProjection, t, id }) {
      const active = useProjection('agentTeam', value => value?.enabled === true)
      const label = text(t, 'teamTitle') + ': ' + text(t, 'teamOn')
      return h(React.Fragment, null, active ? teamIcon(label) : null, h('span', { id, hidden: true }, active ? label : ''))
    }
    function TeamDefault({ form, disabled, t, toggle }) {
      const subscribe = React.useCallback(fn => form.subscribe(fn), [form])
      const state = React.useSyncExternalStore(subscribe, () => form.getSnapshot())
      if (state.status !== 'ready' || typeof state.value?.defaultEnabled !== 'boolean') return null
      const writable = state.writable === true && Number.isSafeInteger(state.revision)
      return teamSwitch(text(t, 'teamFuture'), state.value.defaultEnabled, disabled || !writable, next => {
        if (!writable || disabled || form.getSnapshot() !== state) return
        toggle(() => form.mutate([{ op: 'set', path: ['defaultEnabled'], value: next }], state.revision))
      })
    }
    function teamSwitch(label, checked, disabled, change, ref, hint) {
      return h('label', { className: 'gl-new-chat-defaults' },
        h('input', { type: 'checkbox', role: 'switch', ref, checked, disabled, 'aria-describedby': hint,
          onChange: event => { if (!disabled && event.target.checked !== checked) change(event.target.checked) } }),
        h('span', { className: 'gl-switch-track', 'aria-hidden': true }), h('span', null, label))
    }
    function TeamControl({ team, sessionId, t, open, locked, useProjection, useSession, useSessions, useAccess }) {
      const enabled = useProjection('agentTeam', value => value?.enabled)
      const used = useProjection('modelSelection', value => value && value.lastUsed !== null)
      const root = useSession(s => s.subagent === null && !s.removed && s.openState === 'open')
      const child = useSessions(s => s.byId[sessionId]?.origin === 'subagent')
      const allowed = useAccess('agentTeams/setEnabled')
      const shown = root && !child && allowed === true && typeof enabled === 'boolean'
      const [expanded, setExpanded] = React.useState(false), [confirm, setConfirm] = React.useState(false)
      const [pending, setPending] = React.useState(false), [failed, setFailed] = React.useState(null)
      const saving = React.useRef(false), summary = React.useRef(null), current = React.useRef(null), cancel = React.useRef(null)
      const panelId = React.useId(), hint = React.useId()
      const disabled = locked || pending || typeof used !== 'boolean'
      React.useLayoutEffect(() => {
        if (!open || !shown) { setExpanded(false); setConfirm(false); setFailed(null); return }
        if (!enabled || locked) setConfirm(false)
      }, [open, shown, enabled, locked])
      React.useLayoutEffect(() => {
        if (!expanded) return
        const target = confirm ? cancel.current : current.current
        if (target && !target.disabled) target.focus()
      }, [expanded, confirm])
      if (!shown) return null
      async function save(target, write) {
        if (!open || disabled || saving.current) return
        // The confirmation buttons unmount and switches become disabled.
        // Move focus before that happens, never on a late RPC completion.
        summary.current?.focus({ preventScroll: true })
        saving.current = true; setPending(true); setFailed(null); setConfirm(false)
        try { if (await write() !== true) setFailed(target) }
        catch { setFailed(target) }
        finally { saving.current = false; setPending(false) }
      }
      const select = next => save('teamHere', async () => (await team.rpc(sessionId, next))?.ok === true)
      const back = () => {
        if (confirm) { setConfirm(false); return }
        setExpanded(false); summary.current?.focus({ preventScroll: true })
      }
      return h('div', { className: 'gl-team', onKeyDown: e => {
        if (expanded && !e.defaultPrevented && !e.nativeEvent?.isComposing && (e.key === 'Escape' || (e.shiftKey && e.key === 'Tab' && e.target === current.current))) {
          e.preventDefault(); e.stopPropagation(); back()
        }
      } },
        h('button', { type: 'button', className: 'gl-team-summary', ref: summary, 'aria-expanded': expanded,
          'aria-controls': expanded ? panelId : undefined, 'data-enabled': enabled,
          onClick: () => { setConfirm(false); setExpanded(!expanded) } },
          teamIcon(), h('span', null, text(t, 'teamTitle')), h('span', null, text(t, enabled ? 'teamOn' : 'teamOff')),
          h('b', { 'aria-hidden': true }, expanded ? '−' : '+')),
        expanded ? h('div', { id: panelId, className: 'gl-team-body', role: 'group', 'aria-label': text(t, 'teamTitle') },
          h('p', { id: hint }, text(t, 'teamHint')),
          confirm ? h(React.Fragment, null,
            h('p', { role: 'alert' }, text(t, 'teamWarning')),
            h('div', { className: 'gl-choices' },
              h('button', { ref: cancel, type: 'button', className: 'gl-btn', onClick: back }, text(t, 'cancel')),
              h('button', { type: 'button', className: 'gl-btn', disabled: disabled || !enabled, onClick: () => { if (enabled) void select(false) } }, text(t, 'teamDisable'))))
            : h(React.Fragment, null,
              teamSwitch(text(t, 'teamHere'), enabled, disabled, next => !next && used ? setConfirm(true) : select(next), current, hint),
              team.form ? h(TeamDefault, { t, form: team.form, disabled, toggle: write => save('teamFuture', write) }) : null)) : null,
        pending || failed ? h('p', { className: 'gl-team-feedback', role: failed ? 'alert' : 'status' },
          failed ? text(t, failed) + ': ' + text(t, 'teamFailed') : text(t, 'loading')) : null)
    }
    // Streaming can move the composer without scrolling or resizing either
    // element. Observe the trigger's old rectangle instead of polling each frame.
    function followTrigger(anchor, node, place) {
      let frame, movement, closed = false
      const schedule = () => {
        if (!closed && frame === undefined) frame = requestAnimationFrame(update)
      }
      function update() {
        frame = undefined
        movement?.disconnect()
        const box = anchor.getBoundingClientRect()
        place(box)
        if (typeof IntersectionObserver !== 'function' || !box.width || !box.height) return
        const { clientWidth, clientHeight } = document.documentElement
        const margins = [box.top, clientWidth - box.right, clientHeight - box.bottom, box.left]
        movement = new IntersectionObserver((_, source) => {
          if (closed || source !== movement) return
          // Ignore the initial delivery, including a partially clipped trigger.
          const current = anchor.getBoundingClientRect()
          if (current.top !== box.top || current.right !== box.right) schedule()
        }, { rootMargin: margins.map(n => `${-Math.floor(n)}px`).join(' '), threshold: [0, 0.99, 1] })
        movement.observe(anchor)
      }
      const observer = new ResizeObserver(schedule)
      observer.observe(node); observer.observe(anchor)
      window.addEventListener('resize', schedule)
      document.addEventListener('scroll', schedule, true)
      update()
      return () => {
        closed = true
        if (frame !== undefined) cancelAnimationFrame(frame)
        observer.disconnect(); movement?.disconnect()
        window.removeEventListener('resize', schedule); document.removeEventListener('scroll', schedule, true)
      }
    }
    function UnifiedPicker({ t, sessionId, useSession, directory, locked, useAccess, useInput, inputActions, getDraftService, media, teams, useProjection, useSessions }) {
      const team = React.useSyncExternalStore(teams.subscribe, teams.read)
      const hasTeam = team && [useProjection, useSessions, useAccess].every(fn => typeof fn === 'function')
      const teamStatusId = React.useId()
      const activated = advancedActivation.useEnabled()
      const modeEnabled = developerMode.useEnabled()
      const simple = !(activated && modeEnabled)
      const state = React.useSyncExternalStore(directory.store.subscribe, directory.store.getSnapshot, directory.store.getSnapshot)
      const { snapshot, refresh, mutate, error: accountError } = useAccounts(sessionId)
      const unavailable = useSession(s => s.subagent !== null)
      const busy = useSession(s => s.running || s.awaitingFirstTurn || s.pendingSubmissions.length > 0 || s.removed || s.subagent !== null) || locked
      // Generating blocks model changes, not an explicitly confirmed manual reset.
      const resetUnavailable = useSession(s => s.removed || s.subagent !== null) || locked
      const [open, setOpen] = React.useState(false)
      const [query, setQuery] = React.useState('')
      const [quotas, setQuotas] = React.useState({})
      const showResets = !simple
      const [resets, setResets] = React.useState({})
      const quotaRequests = React.useRef(new Map())
      const [now, setNow] = React.useState(Date.now())
      React.useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(timer) }, [])
      const [error, setError] = React.useState('')
      const [adminModeFailed, setAdminModeFailed] = React.useState(false)
      const [selecting, setSelecting] = React.useState(false)
      const [resetBusy, setResetBusy] = React.useState(false)
      const [refreshingAll, setRefreshingAll] = React.useState(false)
      const refreshAllLock = React.useRef(false)
      const [tab, setTab] = React.useState('gpt')
      const [previewId, setPreviewId] = React.useState(null)
      const [otherProvider, setOtherProvider] = React.useState(null)
      const dialog = React.useRef(null), trigger = React.useRef(null), inFlight = React.useRef(false)
      const selectedId = snapshot?.sessionAccountId
      const accounts = snapshot?.accounts ?? []
      const selectedAccount = accounts.find(a => a.id === selectedId)
      const previewAccount = accounts.find(a => a.id === previewId) ?? selectedAccount ?? accounts[0]
      const availableCatalog = useAvailableCatalog(open && tab === 'gpt', previewAccount?.id, previewAccount?.configured)
      const availableModelIds = availableCatalog.ids
      const group = state.groups.find(g => g.id === state.current?.provider)
      const custom = customContext(state.current)
      const currentBase = custom ? baseModelId(state.current.model) : state.current?.model
      const currentModel = group?.models.find(m => m.id === state.current?.model) ?? (custom ? group?.models.find(m => m.id === currentBase) : undefined) ?? (state.current?.provider === 'chatgpt-session' && previewAccount?.id === selectedId ? availableCatalog.rows.filter(row => row.id !== 'gpt-5.5' && row.registration === 'registered').map(toCatalogModel).find(row => row.id === state.current?.model) : undefined)
      const loadQuota = React.useCallback(async (ids, force = false, signal) => {
        await Promise.all(ids.map(async id => {
          const previous = quotaRequests.current.get(id)
          if (previous && !previous.signal?.aborted && (!force || previous.force)) return previous.done
          const pending = { signal, force }
          quotaRequests.current.set(id, pending)
          const isCurrent = () => !signal?.aborted && quotaRequests.current.get(id) === pending
          pending.done = (async () => {
            try {
              const card = await request('api/chatgpt-quota?accountId=' + encodeURIComponent(id), force ? {} : undefined, signal)
              if (isCurrent()) setQuotas(old => ({ ...old, [id]: card }))
            } catch {
              if (isCurrent()) setQuotas(old => old[id] ? { ...old, [id]: { ...old[id], freshness: 'stale' } } : old)
            } finally {
              if (quotaRequests.current.get(id) === pending) quotaRequests.current.delete(id)
            }
          })()
          return pending.done
        }))
      }, [])
      const loadResets = React.useCallback(async (ids, force = false, signal) => {
        await Promise.all(ids.map(async id => {
          try {
            const result = await request('api/chatgpt-resets' + (force ? '' : '?accountId=' + encodeURIComponent(id)), force ? { action: 'list', accountId: id } : undefined, signal)
            if (!signal?.aborted) setResets(old => ({ ...old, [id]: result?.error ? { availableCount: null } : result }))
          } catch { if (!signal?.aborted) setResets(old => ({ ...old, [id]: { availableCount: null } })) }
        }))
      }, [])
      React.useEffect(() => {
        if (!open || !showResets) return
        const controller = new AbortController()
        const ids = accounts.filter(a => a.configured).map(a => a.id)
        if (ids.length) void loadResets(ids, false, controller.signal)
        const timer = setInterval(() => { if (ids.length) void loadResets(ids, false, controller.signal) }, 60000)
        return () => { controller.abort(); clearInterval(timer) }
      }, [open, showResets, accounts.map(a => a.id + a.configured).join(','), loadResets])
      React.useEffect(() => { if (!unavailable) void directory.load().catch(e => setError(e.message)) }, [directory, unavailable])
      React.useEffect(() => {
        const controller = new AbortController()
        const ids = (open ? accounts.filter(a => a.configured).map(a => a.id) : selectedId ? [selectedId] : [])
        if (ids.length) void loadQuota(ids, false, controller.signal)
        const timer = setInterval(() => { if (ids.length) void loadQuota(ids, false, controller.signal) }, 60000)
        return () => { controller.abort(); clearInterval(timer) }
      }, [open, selectedId, accounts.map(a => a.id + a.configured).join(','), loadQuota])
      React.useLayoutEffect(() => {
        const node = dialog.current
        if (!node || !open || unavailable) return
        if (node.showPopover) node.showPopover()
        else if (!node.open) node.show()
        node.focus({ preventScroll: true })
        return () => {
          if (node.hidePopover && node.matches(':popover-open')) node.hidePopover()
          if (node.open) node.close()
        }
      }, [open, unavailable])
      React.useLayoutEffect(() => {
        const node = dialog.current, anchor = trigger.current
        if (!node || !anchor || !open || unavailable) return
        return followTrigger(anchor, node, box => {
          const edge = 8, gap = 7
          const width = Math.min(440, window.innerWidth - edge * 2)
          const above = Math.max(0, box.top - edge - gap), below = Math.max(0, window.innerHeight - box.bottom - edge - gap)
          const upwards = above > below
          // Keep the compact picker anchored. The advanced picker may extend
          // across the trigger before resorting to an internal scrollbar.
          const maxHeight = simple ? Math.max(80, Math.min(620, upwards ? above : below))
            : Math.max(1, window.innerHeight - edge * 2)
          node.style.width = width + 'px'
          node.style.setProperty('--gl-widget-height', maxHeight + 'px')
          const height = Math.min(node.getBoundingClientRect().height || maxHeight, maxHeight)
          node.style.left = Math.max(edge, Math.min(window.innerWidth - width - edge, box.right - width)) + 'px'
          node.style.top = Math.max(edge, Math.min(window.innerHeight - height - edge, upwards ? box.top - gap - height : box.bottom + gap)) + 'px'
          node.dataset.side = upwards ? 'above' : 'below'
        })
      }, [open, unavailable, simple])
      React.useEffect(() => {
        if (!open) return
        const outside = event => {
          if (!dialog.current?.contains(event.target) && !trigger.current?.contains(event.target) && !inFlight.current && !resetBusy) { setOpen(false); trigger.current?.focus({ preventScroll: true }) }
        }
        const escape = event => {
          if (event.key === 'Escape' && !event.defaultPrevented && !inFlight.current && !resetBusy) { event.preventDefault(); setOpen(false); trigger.current?.focus({ preventScroll: true }) }
        }
        document.addEventListener('pointerdown', outside); document.addEventListener('keydown', escape)
        return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape) }
      }, [open, resetBusy])
      const switchTab = (next) => {
        if (inFlight.current || resetBusy) return
        setTab(next); setQuery('')
      }
      const close = () => { if (!inFlight.current && !resetBusy) { setOpen(false); trigger.current?.focus() } }
      const bindAccount = async (account, verifiedMax) => {
        const current = directory.store.getSnapshot().current
        if (customContext(current)) {
          setPreviewId(null)
          throw new Error(text(t, 'contextBeforeSwitch'))
        }
        if (accountEffortLocked(current) && !(current.reasoningEffort === 'max' && verifiedMax === current.model)) {
          setPreviewId(null)
          throw new Error(text(t, 'effortBeforeSwitch'))
        }
        // Publish the POST snapshot immediately, even if a follow-up read fails.
        if (!await mutate({ action: 'select', sessionId, accountId: account.id })) throw new Error(text(t, 'pickerBindingUnknown'))
      }
      const pickAccount = async account => {
        if (locked || resetBusy || inFlight.current || !snapshot || !account.configured) return
        setError(''); setQuery('')
        // During generation an account card can still show quotas and reset options, but never rebind.
        if (busy || account.id === selectedId) { setPreviewId(account.id); return }
        inFlight.current = true; setSelecting(true)
        try {
          const current = directory.store.getSnapshot().current
          if (customContext(current)) {
            setPreviewId(null)
            setError(text(t, 'contextBeforeSwitch')); return
          }
          if (accountEffortLocked(current)) {
            setPreviewId(null)
            // Special orchestration must be exited explicitly. Ordinary Max can
            // move only with fresh evidence for this exact model on the target.
            if (current.reasoningEffort === 'max') {
              const target = await refreshCatalog(account.id, true)
              const latest = directory.store.getSnapshot().current
              const levels = target?.rows.find(row => row.id === current.model)?.reasoningLevels
              if (latest?.provider === current.provider && latest.model === current.model && latest.reasoningEffort === 'max' &&
                target === catalogCache.get(account.id) && !target?.stale && Array.isArray(levels) && levels.includes('max')) {
                await bindAccount(account, current.model); return
              }
            }
            setError(text(t, 'effortBeforeSwitch')); return
          }
          setPreviewId(account.id)
          if (current?.provider === 'chatgpt-session') {
            if (!accountSupportsPickerModel(current.model, catalogCache.get(account.id) ?? emptyCatalog)) await refreshCatalog(account.id)
            const latest = directory.store.getSnapshot().current
            if (latest?.provider !== current.provider || latest.model !== current.model || !accountSupportsPickerModel(current.model, catalogCache.get(account.id) ?? emptyCatalog)) {
              setError(text(t, 'pickerChooseCompatible')); return
            }
          }
          await bindAccount(account)
          setPreviewId(null)
        } catch (e) { setError(e.message ?? text(t, 'pickerBindingUnknown')) }
        finally { inFlight.current = false; setSelecting(false) }
      }
      const choose = async (account, provider, model) => {
        if (busy || resetBusy || inFlight.current || (provider === 'chatgpt-session' && (!snapshot || !account?.configured))) return
        inFlight.current = true; setSelecting(true); setError('')
        let changedAccount = false
        try {
          if (account && (account.id !== selectedId || PUBLIC_MODEL_ADDITIONS.includes(model.id)) && !accountSupportsPickerModel(model.id, catalogCache.get(account.id) ?? emptyCatalog)) {
            setError(text(t, 'pickerChooseCompatible')); return
          }
          if (account && account.id !== selectedId) {
            await bindAccount(account)
            changedAccount = true
            setPreviewId(null)
          }
          const preferredEffort = state.current?.reasoningEffort
          const same = !changedAccount && state.current?.provider === provider && state.current?.model === model.id
          if (same && accountEffortLocked(state.current)) return
          const gpt = provider === 'chatgpt-session'
          const carry = !accountEffortLocked(state.current) && (!gpt || !catalogEffort(model.id, preferredEffort))
          const fallback = model.reasoning?.defaultEffort
          const effort = carry && model.reasoning?.efforts?.some(level => level.id === preferredEffort) ? preferredEffort
            : gpt && catalogEffort(model.id, fallback) ? model.reasoning?.efforts?.find(level => !catalogEffort(model.id, level.id))?.id : fallback
          const result = await directory.select({ provider, model: model.id, ...(effort ? { reasoningEffort: effort } : {}) })
          if (!result.ok) throw new Error(result.error?.message ?? 'Selection failed')
        } catch (e) {
          setError((changedAccount ? text(t, 'pickerPartial') + ' ' : '') + (e.message ?? 'Selection failed'))
        } finally { inFlight.current = false; setSelecting(false) }
      }
      const nativeModels = (state.groups.find(g => g.id === 'chatgpt-session')?.models ?? []).filter(model => SUBAGENT_MODELS.includes(model.id))
      const otherGroups = state.groups.filter(g => g.id !== 'chatgpt-session')
      const previewGroup = otherGroups.find(g => g.id === otherProvider) ?? otherGroups.find(g => g.id === state.current?.provider) ?? otherGroups[0]
      const provider = tab === 'gpt' ? 'chatgpt-session' : previewGroup?.id
      const previewIsCurrent = tab === 'gpt' ? state.current?.provider === 'chatgpt-session' && previewAccount?.id === selectedId : state.current?.provider === provider
      const dynamicModels = availableCatalog.rows.filter(row => row.registration === 'registered' && !row.id.includes('--ctx-')).map(toCatalogModel)
      const canResetContext = tab === 'gpt' && custom && (previewIsCurrent || !selectedAccount?.configured)
      // Even if discovery fails or the account disappears, clicking the active model
      // must always clear its session-only context without rebinding an account.
      const visibleIds = canResetContext ? new Set([...availableModelIds, currentBase]) : availableModelIds
      const models = tab === 'gpt' ? [...filterAvailableModels(nativeModels, visibleIds, previewIsCurrent ? currentBase : null), ...dynamicModels.filter(row => !nativeModels.some(model => model.id === row.id))] : previewGroup?.models ?? []
      const currentModelListed = tab !== 'gpt' || !PUBLIC_MODEL_ADDITIONS.includes(currentBase) || availableModelIds.has(currentBase)
      // If an account was removed or signed out, permit exiting a session-only mode
      // before binding another account, never enabling one from its preview catalog.
      const exitOnly = tab === 'gpt' && snapshot && !selectedAccount?.configured && accountEffortLocked(state.current)
      // Hide the selection, not the session state. A normal card can explicitly exit either mode.
      const displayedEffort = previewIsCurrent || exitOnly ? visibleEffort(state.current?.reasoningEffort ?? currentModel?.reasoning?.defaultEffort, simple) : undefined
      const effortScope = currentModel && exitOnly ? 'exit-only' : tab === 'gpt' && previewIsCurrent && selectedId && selectedAccount?.configured && currentModel
        ? JSON.stringify([sessionId, selectedId, currentBase]) : null
      // Stale or missing catalog data must never trap the user in an expensive mode.
      const eligibleLevels = exitOnly && currentModel ? availableEfforts(currentModel, emptyCatalog) : !previewIsCurrent ? [] : tab !== 'gpt' ? currentModel?.reasoning?.efforts ?? []
        : effortScope && (currentModelListed || accountEffortLocked(state.current)) ? availableEfforts(currentModel, availableCatalog) : []
      const levels = eligibleLevels.filter(level => visibleEffort(level.id, simple))
      const contextChoicesForChat = !simple && tab === 'gpt' && currentModel && (canResetContext || (previewIsCurrent && selectedAccount?.configured))
        ? contextChoices(state.current.model, group.models, previewIsCurrent && selectedAccount?.configured ? availableCatalog : emptyCatalog) : []
      const changeContext = async target => {
        if (!open || busy || resetBusy || inFlight.current || tab !== 'gpt' || state.current?.provider !== 'chatgpt-session') return
        const latest = directory.store.getSnapshot().current
        if (!latest || latest.provider !== state.current.provider || latest.model !== state.current.model || latest.reasoningEffort !== state.current.reasoningEffort || target === latest.model) return
        if (target === currentBase) {
          if (!canResetContext) return
        } else {
          if (simple || !previewIsCurrent || !selectedAccount?.configured || availableCatalog !== catalogCache.get(selectedId) ||
            !contextChoices(latest.model, group.models, availableCatalog).some(choice => choice.id === target)) return
        }
        inFlight.current = true; setSelecting(true); setError('')
        try {
          const result = await directory.select({ provider: latest.provider, model: target, ...(latest.reasoningEffort ? { reasoningEffort: latest.reasoningEffort } : {}) })
          if (!result.ok) throw new Error(result.error?.message ?? 'Selection failed')
        } catch (e) { setError(e.message ?? 'Selection failed') }
        finally { inFlight.current = false; setSelecting(false) }
      }
      const contextButtons = contextChoicesForChat.length && (custom || contextChoicesForChat.length > 1)
        ? h(ContextButtons, { t, choices: contextChoicesForChat, current: state.current.model, selecting, disabled: !open || busy || resetBusy, changeContext }) : null
      const changeEffort = async (effort, restoring = false) => {
        if (busy || resetBusy || inFlight.current) return
        if (state.current?.provider === 'chatgpt-session' && displayedEffort === 'persistent' && !restoring) return
        // Reasoning changes only the active compatible model, never the provider or account.
        if (!levels.some(level => level.id === effort) || displayedEffort === effort) return
        const latest = directory.store?.getSnapshot().current
        if (latest && (latest.provider !== state.current.provider || latest.model !== currentModel.id || latest.reasoningEffort !== state.current.reasoningEffort)) return
        inFlight.current = true; setSelecting(true); setError('')
        try {
          const result = await directory.select({ provider: state.current.provider, model: currentModel.id, reasoningEffort: effort })
          if (!result.ok) throw new Error(result.error?.message ?? 'Selection failed')
          return true
        } catch (e) {
          setError(e.message ?? 'Selection failed')
        } finally { inFlight.current = false; setSelecting(false) }
      }
      const filter = query.trim().toLowerCase()
      const visibleModels = models.filter(m => m.name.toLowerCase().includes(filter))
      const reservedModels = tab === 'gpt' && !filter ? [...availabilityExtensions].filter(id => !visibleModels.some(model => model.id === id)) : []
      const compactQuota = card => {
        const remaining = accountFill(card)
        return remaining === null ? '—' : text(t, 'remaining', { n: String(Math.round(remaining)) }) + (card.freshness === 'stale' ? ' ≈' : '')
      }
      const triggerQuotaText = (card, compact = false) => {
        const w = card?.windows?.find(w => w.windowDurationMins === 10080 && !w.id.includes(':')) ?? card?.windows?.[0]
        if (!w) return compact ? '—' : text(t, 'pickerUnknown')
        const remaining = Number.isFinite(w.usedPercent) ? Math.round(Math.max(0, Math.min(100, 100 - w.usedPercent))) + '%' : '—'
        const reset = Number.isFinite(w.resetsAt) ? text(t, 'resetCountdown', { span: span(t, w.resetsAt - now) }) : text(t, 'noReset')
        const stale = card.freshness === 'stale' ? '≈' : ''
        if (compact) return stale + remaining + (Number.isFinite(w.resetsAt) ? ' · ↻ ' + span(t, w.resetsAt - now) : ' · ↻ —')
        return remaining + ' · ' + reset + (stale ? ' ' + stale : '')
      }
      const labelEffort = visibleEffort(state.current?.reasoningEffort, simple) ?? (state.current?.reasoningEffort ? text(t, 'effortCost') : '')
      const modelLabel = currentModel ? currentModel.name + (labelEffort ? ' · ' + labelEffort : '') : text(t, 'pickerChoose')
      const accountLabel = currentModel && state.current?.provider === 'chatgpt-session' ? selectedAccount?.label?.split('@')[0] : null
      const triggerLabel = accountLabel ? modelLabel + ' · ' + accountLabel : modelLabel
      if (unavailable) return null
      const updatedAt = Math.max(0, ...Object.values(quotas).map(q => q?.fetchedAt ?? 0), ...Object.values(resets).map(r => r?.fetchedAt ?? 0))
      const updatedDate = updatedAt > 0 ? new Date(updatedAt) : null
      const sectionLabel = () => null
      const previewQuota = quotas[previewAccount?.id]
      const limitRows = previewQuota?.windows ?? []
      return h(React.Fragment, null,
        h('style', null, css + pickerCss + presentationCss),
        selectedAccount?.configured && isAstraRoute(state.current) && media &&
          typeof useAccess === 'function' && typeof useInput === 'function' && typeof inputActions?.addAttachments === 'function' && getDraftService
          ? h(AstraMedia, { key: JSON.stringify([sessionId, selectedId, state.current.model]), t, sessionId, directory, model: state.current.model,
            inputActions, useAccess, useInput, useSession, getDraftService, disabled: !!(busy || selecting || resetBusy), media }) : null,
        h('button', { ref: trigger, type: 'button', className: 'gl-picker-trigger', 'aria-label': triggerLabel, 'aria-describedby': hasTeam ? teamStatusId : undefined, onClick: () => { if (resetBusy || inFlight.current) return; if (open) { close(); return } setQuery(''); setTab(state.current?.provider === 'chatgpt-session' || !state.current?.provider ? 'gpt' : 'other'); setPreviewId(selectedId ?? null); setOtherProvider(state.current?.provider ?? null); setOpen(true) }, disabled: !!locked || resetBusy, 'aria-haspopup': 'dialog', 'aria-expanded': open },
          hasTeam ? h(TeamMark, { useProjection, t, id: teamStatusId }) : null,
          h('span', { className: 'gl-trigger-model' }, modelLabel), accountLabel ? h('span', { className: 'gl-trigger-account' }, '· ' + accountLabel) : null, state.current?.provider === 'chatgpt-session' && selectedId ? h('small', { className: 'gl-picker-quota', 'aria-hidden': true }, triggerQuotaText(quotas[selectedId], true)) : null, ' ▾'),
        h('dialog', { ref: dialog, popover: 'manual', tabIndex: -1, className: 'gl-picker-dialog gl-picker-widget', 'aria-modal': false, 'aria-label': text(t, 'pickerTitle'), onCancel: e => { e.preventDefault(); close() }, onClick: e => { if (e.target === dialog.current) close() } },
          h('div', { className: 'gl-picker-shell' },
            h('header', { className: 'gl-picker-head' },
               h('div', { className: 'gl-picker-provider-tabs', role: 'group', 'aria-label': text(t, 'pickerTitle') },
                 h('button', { className: 'gl-model-cell', type: 'button', 'aria-pressed': tab === 'gpt', disabled: resetBusy, onClick: () => switchTab('gpt') }, 'ChatGPT'),
                 h('button', { className: 'gl-model-cell', type: 'button', 'aria-pressed': tab === 'other', disabled: resetBusy, onClick: () => switchTab('other') }, text(t, 'pickerTabOther'))),
              h(updatedDate ? 'time' : 'span', { className: 'gl-header-updated', dateTime: updatedDate?.toISOString() },
                text(t, 'updatedAt', { time: updatedDate ? updatedDate.toLocaleDateString(undefined, { day: '2-digit', month: '2-digit' }) + ' · ' + clockTime(updatedAt) : '—' })),
              h('button', { type: 'button', className: 'gl-icon', 'aria-label': text(t, 'pickerRefresh'), 'aria-busy': refreshingAll, 'data-spin': refreshingAll ? 'true' : undefined, disabled: selecting || resetBusy || refreshingAll, onClick: async () => {
                if(refreshAllLock.current)return
                refreshAllLock.current=true;setRefreshingAll(true)
                 try { const ids=accounts.filter(a=>a.configured).map(a=>a.id); await Promise.all([directory.load().catch(e=>setError(e.message)),refresh(),loadQuota(ids,true),showResets ? loadResets(ids,true) : undefined,
                   tab === 'gpt' && previewAccount?.configured ? refreshCatalog(previewAccount.id, true) : undefined]) }
                finally {refreshAllLock.current=false;setRefreshingAll(false)}
              } }, RefreshIcon),
              h('button', { type: 'button', className: 'gl-icon', 'aria-label': text(t, 'pickerClose'), disabled: selecting || resetBusy, onClick: close }, CloseIcon)),
            tab === 'other' ? h('input', { className: 'gl-input gl-picker-search', value: query, placeholder: text(t, 'pickerChoose'), 'aria-label': text(t, 'pickerSearch'), onChange: e => setQuery(e.target.value) }) : null,
            busy ? h('p', { className: 'gl-picker-info gl-picker-busy', role: 'status' }, text(t, 'pickerBusy')) : null,
            accountError ? h('p', { className: 'gl-picker-info', role: 'alert' }, text(t, accountError)) : !snapshot ? h('p', { className: 'gl-picker-info', role: 'status' }, text(t, 'loading')) : !accounts.length ? h('p', { className: 'gl-picker-info' }, text(t, 'pickerEmptyAccounts')) : null,
            error || state.error ? h('p', { className: 'gl-picker-info', role: 'alert' },
              simple && error === text(t, 'effortBeforeSwitch') ? text(t, 'simpleEffortBeforeSwitch') : error || state.error) : null,
            tab === 'gpt' && availableCatalog.stale ? h('p', { className: 'gl-picker-info', role: 'status' }, text(t, 'catalogStale')) : null,
            adminModeFailed ? h('p', { className: 'gl-picker-info', role: 'alert' }, text(t, 'adminModeError')) : null,
             tab === 'gpt' && !busy && !selecting && !error && !accountError && accounts.some(account => account.configured) && (!selectedId || state.current?.provider !== 'chatgpt-session')
               ? h('p', { className: 'gl-picker-info', role: 'status' }, text(t, selectedId ? 'pickerBindingSaved' : 'pickerBindFirst')) : null,
            h('div', { className: 'gl-picker-list' },
              tab === 'gpt' ? h(React.Fragment, null,
                sectionLabel('sectionAccount'),
                 accounts.length ? h(FanAccounts, { accounts, previewId, selectedId, currentId: state.current?.provider === 'chatgpt-session' ? selectedId : null,
                  onSelect: account => void pickAccount(account), compactQuota, quotas, selecting, disabled: !!locked || resetBusy, t, now, resets: showResets ? resets : null }) : null,
                 previewId && previewId !== selectedId && previewAccount ? h('p', { className: 'gl-note', role: 'status' }, `${text(t, 'pickerPreview')}: ${previewAccount.label.split('@')[0]} — ${text(t, 'pickerNotApplied')}`) : null,
                 accounts.length <= 1 ? sectionLabel('sectionLimits') : null,
                 simple && !resetBusy ? accounts.length > 1 ? null : h('ul', { className: 'gl-simple-limits' }, limitRows.length ? limitRows.map(w => {
                   const remaining = Number.isFinite(w.usedPercent) ? Math.max(0, Math.min(100, 100 - w.usedPercent)) : null
                   return h('li', { key: w.id },
                     h('span', null, windowLabel(t, w) + ' · ' + triggerQuotaText({ windows: [w], freshness: previewQuota.freshness })),
                     remaining === null ? null : h('div', { className: 'gl-simple-limit-track', 'aria-hidden': true, 'data-stale': previewQuota.freshness === 'stale' || undefined },
                       h('span', { className: 'gl-simple-limit-fill', style: { width: remaining + '%' } })))
                 }) : h('li', null, text(t, 'pickerUnknown'))) : previewAccount?.configured ? h(ResetMenu, { key: previewAccount.id, t, accountId: previewAccount.id, accountLabel: previewAccount.label, autoOpen: true, selecting, disabled: resetUnavailable || selecting, onBusyChange: setResetBusy, onConsumed: id => { void loadQuota([id], true); void loadResets([id], true) } }) : null)
                : h('select', { className: 'gl-input gl-compact-provider', value: previewGroup?.id ?? '', 'aria-label': text(t, 'otherProvidersBlock'), onChange: e => { setOtherProvider(e.target.value); setQuery('') } }, otherGroups.map(g => h('option', { value: g.id, key: g.id }, g.name))),
              levels.length ? sectionLabel('sectionEffort') : null,
               levels.length || contextButtons ? h(EffortPanel, { key: JSON.stringify([effortScope, open]), t, scope: effortScope, levels, displayedEffort, contextButtons,
                 fallback: currentModel?.reasoning?.defaultEffort, selecting, disabled: !open || busy || resetBusy, changeEffort }) : null,
              sectionLabel('sectionModel', tab === 'gpt' && visibleModels.some(model => model.id === 'gpt-6.2-sol')
                 ? h('span', { className: 'gl-model-recommendation' }, ModelStar, '— ' + text(t, 'recommendedModel')) : null),
               h('div', { className: 'gl-model-grid' }, visibleModels.map(model => {
                 const recommended = simple && tab === 'gpt' && model.id === 'gpt-6.2-sol'
                 const restoreBase = canResetContext && currentBase === model.id
                 const active = restoreBase || (previewIsCurrent && currentBase === model.id)
                 const restoreLabel = restoreBase ? `${model.name} · ${text(t, 'contextLabel')}: ${state.current.model.split('--ctx-')[1]} → ${defaultContext(currentBase)}k (${text(t, 'contextDefault')})` : undefined
                 return h(ResetChoiceCard, { type: 'button', className: 'gl-model-cell', key: model.id, 'aria-pressed': active,
                   title: restoreLabel, 'aria-label': restoreLabel ?? (recommended ? model.name + ' — ' + text(t, 'recommendedModel') : undefined),
                   blocked: selecting, disabled: !selecting && (busy || resetBusy || (!restoreBase && tab === 'gpt' && (!previewAccount?.configured || (!previewId && !selectedId)))),
                   onClick: () => restoreBase ? void changeContext(currentBase) : void choose(tab === 'gpt' ? previewAccount : null, provider, model) },
                  h(MiniCardOrb, { seed: visibleModels.indexOf(model) + 5 }), h('span', { className: 'gl-mini-label' }, model.name), recommended ? ModelStar : null)
              }), reservedModels.map(id => h('span', { key: 'reserved:' + id, className: 'gl-model-cell', style: { visibility: 'hidden' }, 'aria-hidden': true }))),
                !simple && tab === 'gpt' && availableCatalog.rows.filter(row => row.registration === 'unconfirmed' && !row.id.includes('--ctx-')).map(row => h('p', { key: row.id, className: 'gl-note' }, row.id + ' — ' + text(t, 'catalogUnconfirmed'))),
              hasTeam ? h(TeamControl, { key: sessionId, team, sessionId, t, open, useProjection, useSession, useSessions, useAccess,
                locked: !!(busy || selecting || resetBusy || state.pending) }) : null,
              h('div', { className: 'gl-picker-footer' },
                 tab === 'gpt' ? h(NewChatDefaults, { open, combo: newChatCombo(state.current, nativeModels, previewIsCurrent && currentModelListed && levels.some(level => level.id === displayedEffort) ? selectedAccount : null, displayedEffort, tab), disabled: !!locked, selecting, t }) : null,
                 activated ? h('label', { className: 'gl-new-chat-defaults gl-picker-admin-switch' },
                   h('input', { type: 'checkbox', role: 'switch', checked: !simple, disabled: resetBusy || selecting, onChange: event => {
                     if (resetBusy || inFlight.current) return
                     try { developerMode.write(event.target.checked); setAdminModeFailed(false) } catch { setAdminModeFailed(true) }
                   } }), h('span', { className: 'gl-switch-track', 'aria-hidden': true }), h('span', null, text(t, 'adminMode'))) : null),
              !visibleModels.length ? h('p', { className: 'gl-note', role: 'status' }, text(t, state.status === 'loading' ? 'pickerLoad' : query ? 'pickerNoResults' : 'pickerEmptyModels')) : null,
              null))))

    }

    // A link glyph, drawn with currentColor through a mask so it follows the nav's own color.
    const NAV_GLYPH = encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="#000" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7.2 5.6l.9-.9a2.6 2.6 0 0 1 3.7 3.7l-1.5 1.5a2.6 2.6 0 0 1-3.7 0"/><path d="M8.8 10.4l-.9.9a2.6 2.6 0 0 1-3.7-3.7l1.5-1.5a2.6 2.6 0 0 1 3.7 0"/></svg>')
    const navCss = `
[data-gl-nav] > svg{display:none}
[data-gl-nav]::before{content:"";flex:none;width:16px;height:16px;background:currentColor;-webkit-mask:url("data:image/svg+xml,${NAV_GLYPH}") center/16px no-repeat;mask:url("data:image/svg+xml,${NAV_GLYPH}") center/16px no-repeat}
`

    /**
     * Give this section's nav entry its own icon.
     *
     * The settings shell picks nav icons from a fixed table of built-in ids and gives every
     * other section a gear, with no way to pass one in. So the entry is found by its label
     * and only marked with an attribute; the swap itself is CSS, which leaves React's nodes
     * untouched. If the shell changes its markup, the gear simply comes back.
     */
    function markNavEntry(label) {
      const style = document.createElement('style')
      style.textContent = navCss
      document.head.appendChild(style)
      let queued = 0
      const mark = () => {
        queued = 0
        const name = label()
        for (const span of document.querySelectorAll('button > span:last-child')) {
          const button = span.parentElement
          if (span.textContent === name && button.firstElementChild?.tagName.toLowerCase() === 'svg') {
            if (!button.hasAttribute('data-gl-nav')) button.setAttribute('data-gl-nav', '')
          } else if (button.hasAttribute('data-gl-nav')) {
            button.removeAttribute('data-gl-nav')
          }
        }
      }
      // Element additions are what open settings or relabel the nav; text edits (a streaming
      // reply) are not watched, and a burst of mutations costs one scan per frame.
      const observer = new MutationObserver(() => {
        if (queued === 0) queued = requestAnimationFrame(mark)
      })
      observer.observe(document.body, { childList: true, subtree: true })
      mark()
      return () => {
        observer.disconnect()
        cancelAnimationFrame(queued)
        style.remove()
        for (const button of document.querySelectorAll('[data-gl-nav]')) button.removeAttribute('data-gl-nav')
      }
    }

    // DSH language dictionaries for the additional locales. Keep interpolation keys in sync with English.
    Object.assign(copy, {
      "ja": {
        "nav": "ChatGPT Link",
        "intro": "お使いの ChatGPT アカウントで DSH の GPT モデルを利用できます。利用枠の確認とモデルの実行には同じアカウントを使います。",
        "account": "ChatGPT アカウント",
        "signedIn": "ログイン済み",
        "signedOut": "未ログイン",
        "signingIn": "ログイン中…",
        "loginCancelled": "ログインをキャンセルしました",
        "loginFailed": "ログインに失敗しました",
        "signedOutHint": "ログインすると、モデル一覧から GPT モデルを選べます。",
        "signedInHint": "モデル一覧にある GPT モデルを利用できます。",
        "signIn": "ChatGPT でログイン",
        "signOut": "ログアウト",
        "cancel": "キャンセル",
        "submit": "送信",
        "chooseMethod": "ログイン方法を選択",
        "method_browser": "ブラウザー（推奨）",
        "method_device_code": "デバイスコード",
        "browserOpened": "ブラウザーでログインページを開きました。ログインが完了すると、この画面が更新されます。",
        "browserFallback": "ブラウザーが開きませんでしたか？",
        "openManually": "ログインページを開く",
        "deviceCode": "認証ページにこのコードを入力してください：",
        "openVerification": "認証ページを開く",
        "pasteCallback": "ログイン後にこの画面へ戻らない場合は、ブラウザーのアドレスバーに表示されている URL を省略せずにここに貼り付けてください。",
        "revokedOk": "ログアウトし、OpenAI 側のセッションも終了しました。",
        "revokedFailed": "このアプリからはログアウトしましたが、OpenAI 側のセッションを終了できませんでした。ChatGPT の「設定 → セキュリティ → アクティブなセッション」から該当するセッションを終了してください。",
        "NO_FLOW": "ChatGPT のログイン処理が見つかりません。DSH に dsh-llm-pi-ai が読み込まれているか確認してください。",
        "ALREADY_IN_FLIGHT": "すでにログイン処理が進行中です。",
        "NOT_COMMITTED": "ログイン処理は完了しましたが、認証情報が保存されませんでした。もう一度お試しください。",
        "UNKNOWN_METHOD": "そのログイン方法は利用できません。",
        "bad-request": "リクエストの形式が正しくありません。",
        "login-failed": "ログインが完了しませんでした。もう一度お試しください。",
        "logout-failed": "保存済みの認証情報を削除できなかったため、ログアウトが完了しませんでした。もう一度お試しください。",
        "quota": "利用枠",
        "refresh": "更新",
        "refreshing": "更新中",
        "updatedJustNow": "たった今更新",
        "updatedAt": "更新：{time}",
        "staleAt": "古いデータ（{time} 時点）",
        "limitReached": "上限に達しました",
        "used": "{n}% 使用済み",
        "resetsIn": "リセットまであと {span}",
        "noReset": "リセット時刻なし",
        "day": "{n}日",
        "hour": "{n}時間",
        "minute": "{n}分",
        "soon": "1分未満",
        "windowFiveHour": "5時間",
        "windowWeekly": "週次",
        "windowHours": "{n}時間",
        "windowDays": "{n}日",
        "windowMinutes": "{n}分",
        "group-code-review": "コードレビュー",
        "noWindows": "応答に利用枠の対象期間が含まれていません。",
        "quota-signed-out": "利用枠を確認するにはログインしてください。",
        "quota-token-stale": "ログインの有効期限が切れました。メッセージを送信すると認証が更新されます。再ログインして更新することもできます。",
        "quota-token-rejected": "OpenAI が認証を拒否しました。再ログインしてください。",
        "quota-throttled": "確認リクエストが多すぎます。少し待ってから更新してください。",
        "quota-blocked": "ChatGPT 側の保護機能がこのリクエストをブロックしました。ログインに問題はありません。少し待ってから更新してください。",
        "quota-unavailable": "現在、利用枠を取得できません。ネットワーク接続を確認してから更新してください。",
        "quota-stopped": "プラグインは停止しています。",
        "accounts": "ChatGPT アカウント",
        "addAccount": "アカウントを追加",
        "accountLabel": "アカウントの表示名",
        "signInAgain": "再ログイン",
        "rename": "名前を変更",
        "remove": "削除",
        "confirmRemove": "このアカウントのローカル認証情報を削除しますか？ このアカウントに紐づくセッションは、別のアカウントを選択するまで利用できなくなります。OpenAI 側のセッションは終了しません。",
        "confirm": "削除する",
        "emptyAccounts": "アカウントがありません。アカウントを追加した後、手動でログインしてください。",
        "sessionAccount": "ChatGPT",
        "chooseAccount": "アカウントを選択",
        "unconfigured": "未ログイン",
        "loading": "読み込み中…",
        "busySession": "このセッションが処理中の間は、アカウントを切り替えられません。",
        "isolatedHint": "アカウントを分離するには、モデル選択画面で「ChatGPT (session account)」（chatgpt-session）を選択してください。この操作でモデルが自動的に切り替わることはありません。",
        "requestFailed": "リクエストに失敗しました。再試行するか、画面を更新してください。",
        "retry": "再試行",
        "subagentHint": "サブエージェントではアカウントを選択できません。",
        "manageAccount": "アカウントを管理",
        "setupHint": "1. アカウントを追加してログインします。2. チャットでアカウントを選びます。3. 「ChatGPT (session account)」のモデルを選びます。",
        "routeHint": "「ChatGPT (session account)」のモデルを使用します。従来の OpenAI Codex は共有アカウントを使用します。",
        "accountDetails": "名前の変更と削除",
        "inheritedAccount": "親セッションのアカウント",
        "remaining": "残り {n}%",
        "resetCountdown": "リセットまで：{span}",
        "gptAccountsBlock": "ChatGPT アカウント",
        "otherProvidersBlock": "その他のプロバイダー",
        "quotaStale": "古いデータ",
        "quotaWeekly": "週次上限",
        "quotaFiveHour": "5時間ごとの上限",
        "resetLimit": "利用枠をリセット",
        "resetRefresh": "リセット一覧を更新",
        "resetLoading": "リセット一覧を読み込み中…",
        "resetEmpty": "利用できるリセットはありません。",
        "resetError": "リセット一覧を読み込めませんでした。更新してもう一度お試しください。",
        "resetExpires": "有効期限：{time}",
        "resetNoExpiry": "有効期限の情報なし",
        "resetType": "リセットの種類：{type}",
        "resetUnknownType": "指定なし",
        "resetStepOne": "警告（1/2）",
        "resetStepTwo": "最終警告（2/2）",
        "resetWarningOne": "アカウント：{account}。{type}。実行すると、手動リセットを1回分消費し、元には戻せません。利用枠の自動リセットとは別の操作です。",
        "resetWarningTwo": "アカウント：{account}。{type}。一度消費したリセットは取り戻せません。今すぐこのリセットを使う場合のみ続行してください。",
        "resetContinue": "最終警告へ進む",
        "resetSpend": "はい、リセットを1回分使う",
        "resetCancel": "キャンセル",
        "resetUnknown": "実行結果を確認できませんでした。リセットの実行を繰り返さないでください。利用枠を確認し、リセット一覧を更新してください。",
        "resetDone": "リセットを1回分消費しました。利用枠の更新をリクエストしました。",
        "resetActionError": "確認に失敗しました。キャンセルして一覧を更新してください。",
        "resetUpdated": "一覧の更新：{time}",
        "resetFreshness": "データの鮮度：{value}",
        "resetCodexType": "Codex の利用枠を完全リセット",
        "resetDescription": "対象となる Codex の5時間枠と週次枠を回復します。契約プランは変わりません。",
        "resetWait": "しばらくお待ちください…",
        "resetNothing": "利用枠はすでに回復しているため、今はリセットする必要がありません。",
        "resetNoCredit": "このリセットは利用できなくなりました。一覧を更新してください。",
        "resetAlready": "このリセットはすでに使用済みです。一覧を更新してください。",
        "resetCardTitle": "完全リセット",
        "resetCardsTitle": "利用可能なリセット",
        "resetCardExpiry": "{time} まで",
        "resetBusyError": "このアカウントはセッションで使用中です。処理が終わってから、もう一度リセットを選択してください。",
        "resetAuthError": "アカウントの認証が期限切れになったか、拒否されました。ChatGPT の設定で再認証してください。",
        "resetCreditError": "このリセットは期限切れか、利用できなくなっています。上の ↻ で更新してください。",
        "resetConsentError": "確認の有効期限が切れたか、アカウントが変更されました。リセットを選び直してください。",
        "resetOriginError": "DSH のオリジンチェックでブロックされました。ページを再読み込みし、問題が続く場合はエラーコードを報告してください。",
        "resetNetworkError": "リセットサービスを利用できないか、リクエスト数の上限に達しました。時間をおいてお試しください。",
        "cardResetIn": "リセットまで：{span}",
        "cardResetCount": "リセット：{n}回",
        "cardResetCountHint": "Codex の利用枠を手動でリセットできる残り回数",
        "setupTitle": "サブエージェントのモデル",
        "setupReady": "設定済み：ChatGPT の全11件のルートが許可されています。",
        "setupNeeded": "設定が必要です。",
        "setupAction": "サブエージェントを設定",
        "setupNewChats": "権限はプロファイル全体に適用されます。chatgpt-session のサブエージェントは親のアカウントを引き継ぎます。既定のモデルは変わりません。",
        "setupConfirm": "モデル選択を有効にし、この11件のルートを追加しますか？ openai-codex を含むその他の権限は変更されません。不要なルートはサブエージェント設定で削除してください。",
        "setupSaved": "権限を保存しました。",
        "setupUnavailable": "サブエージェント設定を利用できません。公式の Subagent プラグインを確認し、状態を更新してください。",
        "setupReadOnly": "設定は読み取り専用です。",
        "setupConflict": "同時に別の操作で設定が変更されました。状態を更新し、もう一度確認してください。",
        "setupFailed": "設定を保存できませんでした。状態を更新し、もう一度確認してください。",
        "webSearchTitle": "モデルに応じたウェブ検索",
        "webSearchCurrent": "DSH で設定中のプロバイダー：{provider}",
        "webSearchNativeAuto": "DSH では未設定",
        "webSearchDeepSeek": "DSH が DeepSeek Search を使う場合、ChatGPT のチャットでも DeepSeek の利用枠を消費したり、DeepSeek の料金が発生したりすることがあります。対象はウェブ検索のみで、通常のメッセージには適用されません。",
        "webSearchHint": "この Auto モードは選択されていません。どの利用枠や料金が適用されるかは、DSH が使用するウェブ検索プロバイダーによって異なります。",
        "webSearchOn": "Auto は有効です。ChatGPT の検索は ChatGPT の利用枠を消費し、他のモデルは標準の DeepSeek Search を使います。",
        "webSearchAction": "モデルに応じた検索を有効にする",
        "webSearchConfirm": "このプロファイルのウェブ検索プロバイダーを「Auto: ChatGPT / DeepSeek」に切り替えますか？ ChatGPT の検索は ChatGPT の利用枠を消費し、他のモデルは標準の DeepSeek Search を使います。ウェブページの取得方法は変わりません。",
        "webSearchUnavailable": "この設定を利用できません。ウェブ検索プロバイダーの一覧を確認するか、状態を更新してください。",
        "webSearchConflict": "読み込み後に設定が変更されました。更新して、もう一度確認してください。",
        "webSearchSaveUnknown": "設定が保存されたか確認できませんでした。再試行する前に更新してください。",
        "setupApply": "設定を適用",
        "webSearchApply": "Auto を有効にする",
        "adminMode": "管理者モード",
        "adminModeError": "インターフェースのモードを保存できませんでした。",
        "sectionAccount": "アカウント",
        "sectionLimits": "利用上限",
        "sectionEffort": "推論の強度",
        "sectionModel": "モデル",
        "pickerTitle": "アカウントとモデル",
        "pickerSearch": "アカウントやモデルを検索",
        "pickerClose": "閉じる",
        "pickerQuota": "使用済み",
        "pickerUnknown": "利用枠を取得できません",
        "pickerChoose": "モデルを選択",
        "pickerOther": "その他のプロバイダー",
        "pickerBusy": "セッションの処理が終わると、モデルを変更できます。",
        "pickerRefresh": "利用枠を更新",
        "pickerPartial": "アカウントは切り替わりましたが、モデルの選択に失敗しました。メッセージを送る前に選択内容を確認してください。",
        "pickerNoResults": "一致する項目がありません",
        "pickerLoad": "モデルを読み込み中…",
        "pickerInstruction": "推論の強度を選んでからモデルをクリックしてください。",
        "pickerEmptyAccounts": "「設定 → ChatGPT Link」でアカウントを追加してください。",
        "pickerEmptyModels": "利用可能なモデルがありません。右上の更新ボタンを押してください。",
        "activeAccount": "使用中",
        "activeModel": "現在のモデル",
        "pickerPreview": "プレビュー",
        "pickerReasoning": "推論",
        "pickerApplyHint": "モデルをクリックすると、選択内容が適用されます",
        "pickerTabOther": "その他",
        "pickerNotApplied": "未適用",
        "defaultsLabel": "新しいチャットの既定値",
        "defaultsTitle": "このアカウント、現在の ChatGPT モデル、推論の強度を、今後の新しいチャットにのみ適用する既定値として保存します",
        "defaultsLoading": "新しいチャットの既定値を読み込み中…",
        "defaultsError": "新しいチャットの既定値を取得できません。ウィジェットを開き直してください。",
        "defaultsUnavailable": "利用可能な ChatGPT モデルと設定済みのアカウントを選択してください。",
        "catalogUnconfirmed": "検出済み・互換性は未確認",
        "recommendedModel": "推奨モデル"
      },
      "es": {
        "nav": "ChatGPT Link",
        "intro": "Usa modelos GPT en DSH con tu cuenta de ChatGPT. La misma cuenta se utiliza para consultar la cuota y ejecutar los modelos.",
        "account": "Cuenta de ChatGPT",
        "signedIn": "Sesión iniciada",
        "signedOut": "Sin iniciar sesión",
        "signingIn": "Iniciando sesión…",
        "loginCancelled": "Se canceló el inicio de sesión",
        "loginFailed": "No se pudo iniciar sesión",
        "signedOutHint": "Inicia sesión para poder elegir modelos GPT en la lista de modelos.",
        "signedInHint": "Los modelos GPT de la lista ya están listos para usarse.",
        "signIn": "Iniciar sesión con ChatGPT",
        "signOut": "Cerrar sesión",
        "cancel": "Cancelar",
        "submit": "Enviar",
        "chooseMethod": "Elige cómo iniciar sesión",
        "method_browser": "Navegador (recomendado)",
        "method_device_code": "Código de dispositivo",
        "browserOpened": "La página de inicio de sesión está abierta en tu navegador. Este estado se actualizará cuando termines.",
        "browserFallback": "¿No se abrió el navegador?",
        "openManually": "Abrir la página de inicio de sesión",
        "deviceCode": "Introduce este código en la página de verificación:",
        "openVerification": "Abrir la página de verificación",
        "pasteCallback": "¿El navegador no te redirigió después de iniciar sesión? Pega aquí la dirección completa que aparece en la barra de direcciones.",
        "revokedOk": "Se cerró la sesión aquí y en OpenAI.",
        "revokedFailed": "Se cerró la sesión aquí, pero no se pudo cerrar en OpenAI. Ciérrala en Configuración de ChatGPT → Seguridad → Sesiones activas.",
        "NO_FLOW": "No se encontró un método de inicio de sesión para ChatGPT. Comprueba que DSH cargue dsh-llm-pi-ai.",
        "ALREADY_IN_FLIGHT": "Ya hay un inicio de sesión en curso.",
        "NOT_COMMITTED": "El inicio de sesión terminó sin guardar ninguna credencial. Inténtalo de nuevo.",
        "UNKNOWN_METHOD": "Ese método de inicio de sesión no está disponible.",
        "bad-request": "La solicitud tiene un formato incorrecto.",
        "login-failed": "No se completó el inicio de sesión. Inténtalo de nuevo.",
        "logout-failed": "No se completó el cierre de sesión: no se pudo eliminar la credencial guardada. Inténtalo de nuevo.",
        "quota": "Cuota",
        "refresh": "Actualizar",
        "refreshing": "Actualizando",
        "updatedJustNow": "Se acaba de actualizar",
        "updatedAt": "Última actualización: {time}",
        "staleAt": "Datos desactualizados (última consulta: {time})",
        "limitReached": "Se alcanzó el límite",
        "used": "{n} % utilizado",
        "resetsIn": "Se restablece en {span}",
        "noReset": "Sin hora de restablecimiento",
        "day": "{n} d",
        "hour": "{n} h",
        "minute": "{n} min",
        "soon": "un momento",
        "windowFiveHour": "5 horas",
        "windowWeekly": "Semanal",
        "windowHours": "{n} horas",
        "windowDays": "{n} días",
        "windowMinutes": "{n} minutos",
        "group-code-review": "Revisión de código",
        "noWindows": "La respuesta no incluía ningún período de cuota.",
        "quota-signed-out": "Inicia sesión para ver tu cuota.",
        "quota-token-stale": "La sesión ha caducado. Envía un mensaje para renovarla o vuelve a iniciar sesión.",
        "quota-token-rejected": "OpenAI rechazó esta sesión. Vuelve a iniciar sesión.",
        "quota-throttled": "Se hicieron demasiadas consultas. Vuelve a actualizar en unos momentos.",
        "quota-blocked": "La protección perimetral de ChatGPT bloqueó esta solicitud, pero tu sesión sigue siendo válida. Vuelve a actualizar en unos momentos.",
        "quota-unavailable": "La cuota no está disponible en este momento. Comprueba la conexión y actualiza.",
        "quota-stopped": "El complemento se ha detenido.",
        "accounts": "Cuentas de ChatGPT",
        "addAccount": "Añadir cuenta",
        "accountLabel": "Nombre de la cuenta",
        "signInAgain": "Volver a iniciar sesión",
        "rename": "Cambiar nombre",
        "remove": "Eliminar",
        "confirmRemove": "¿Eliminar la autorización local de esta cuenta? Las sesiones vinculadas dejarán de funcionar hasta que selecciones otra cuenta. Esto no cierra la sesión en OpenAI.",
        "confirm": "Confirmar eliminación",
        "emptyAccounts": "Aún no hay cuentas. Añade una cuenta y después inicia sesión manualmente.",
        "sessionAccount": "ChatGPT",
        "chooseAccount": "Elige una cuenta",
        "unconfigured": "Sin iniciar sesión",
        "loading": "Cargando…",
        "busySession": "No puedes cambiar de cuenta mientras esta sesión esté ocupada.",
        "isolatedHint": "Para mantener las cuentas aisladas, selecciona «ChatGPT (session account)» (chatgpt-session) en el selector de modelos. Este control nunca cambia tu modelo automáticamente.",
        "requestFailed": "La solicitud falló. Vuelve a intentarlo o actualiza.",
        "retry": "Volver a intentar",
        "subagentHint": "No se puede elegir una cuenta para los subagentes.",
        "manageAccount": "Administrar cuenta",
        "setupHint": "1. Añade las cuentas e inicia sesión. 2. Elige una cuenta en el chat. 3. Elige un modelo en ChatGPT (session account).",
        "routeHint": "Usa modelos de ChatGPT (session account). La versión anterior de OpenAI Codex usa la cuenta compartida.",
        "accountDetails": "Nombre y eliminación",
        "inheritedAccount": "Cuenta de la sesión principal",
        "remaining": "{n} % restante",
        "resetCountdown": "Se restablece en: {span}",
        "gptAccountsBlock": "Cuentas de ChatGPT",
        "otherProvidersBlock": "Otros proveedores",
        "quotaStale": "Datos desactualizados",
        "quotaWeekly": "Límite semanal",
        "quotaFiveHour": "Límite de 5 horas",
        "resetLimit": "Restablecer el límite",
        "resetRefresh": "Actualizar restablecimientos",
        "resetLoading": "Cargando restablecimientos…",
        "resetEmpty": "No hay restablecimientos disponibles.",
        "resetError": "No se pudieron cargar los restablecimientos. Actualiza para volver a intentarlo.",
        "resetExpires": "Caduca: {time}",
        "resetNoExpiry": "Sin fecha de caducidad indicada",
        "resetType": "Tipo de restablecimiento: {type}",
        "resetUnknownType": "Sin especificar",
        "resetStepOne": "Advertencia · 1 de 2",
        "resetStepTwo": "Advertencia final · 2 de 2",
        "resetWarningOne": "Cuenta: {account}. {type}. Esta acción consume un restablecimiento de forma irreversible. No es el temporizador de restablecimiento automático de la cuota.",
        "resetWarningTwo": "Cuenta: {account}. {type}. No se puede deshacer el consumo de este restablecimiento. Continúa solo si quieres utilizarlo ahora.",
        "resetContinue": "Continuar a la advertencia final",
        "resetSpend": "Sí, usar el restablecimiento",
        "resetCancel": "Cancelar",
        "resetUnknown": "Se desconoce el resultado. No vuelvas a intentar usar el restablecimiento. Comprueba la cuota y actualiza la lista de restablecimientos.",
        "resetDone": "Se consumió el restablecimiento. Se solicitó actualizar la cuota.",
        "resetActionError": "No se pudo confirmar. Cancela y actualiza la lista.",
        "resetUpdated": "Última actualización de la lista: {time}",
        "resetFreshness": "Vigencia de los datos: {value}",
        "resetCodexType": "Restablecimiento completo de los límites de uso de Codex",
        "resetDescription": "Restablece los límites de 5 horas y semanales de Codex que admiten el restablecimiento, sin cambiar tu plan.",
        "resetWait": "Espera un momento…",
        "resetNothing": "Los límites ya están restablecidos. No hay nada que restablecer ahora.",
        "resetNoCredit": "Este restablecimiento ya no está disponible. Actualiza la lista.",
        "resetAlready": "Este restablecimiento ya se utilizó. Actualiza la lista.",
        "resetCardTitle": "Restablecimiento completo",
        "resetCardsTitle": "Restablecimientos disponibles",
        "resetCardExpiry": "Hasta {time}",
        "resetBusyError": "La cuenta está ocupada en una sesión activa. Espera a que termine y vuelve a seleccionar el restablecimiento.",
        "resetAuthError": "La autorización de la cuenta caducó o fue rechazada. Vuelve a autorizar la cuenta en la configuración de ChatGPT.",
        "resetCreditError": "Este restablecimiento caducó o ya no está disponible. Actualiza con el botón ↻ de arriba.",
        "resetConsentError": "La confirmación caducó o la cuenta cambió. Vuelve a seleccionar el restablecimiento.",
        "resetOriginError": "La verificación de origen de DSH bloqueó la solicitud. Recarga la página e informa del código si el problema persiste.",
        "resetNetworkError": "El servicio de restablecimiento no está disponible o alcanzó el límite de solicitudes. Inténtalo más tarde.",
        "cardResetIn": "Restablecimiento: {span}",
        "cardResetCount": "Restablecimientos: {n}",
        "cardResetCountHint": "Restablecimientos manuales disponibles para los límites de Codex",
        "setupTitle": "Modelos de subagentes",
        "setupReady": "Configuración lista: las 11 rutas de ChatGPT están permitidas.",
        "setupNeeded": "Se requiere configuración.",
        "setupAction": "Configurar subagentes",
        "setupNewChats": "Los permisos se aplican a todo el perfil. Los subagentes de chatgpt-session heredan la cuenta principal. El modelo predeterminado no cambia.",
        "setupConfirm": "¿Activar la selección de modelos y añadir estas 11 rutas? Los demás permisos, incluido openai-codex, no cambian. Puedes quitar las rutas que no quieras en la configuración de Subagent.",
        "setupSaved": "Permisos guardados.",
        "setupUnavailable": "La configuración de subagentes no está disponible. Comprueba el complemento oficial Subagent y actualiza el estado.",
        "setupReadOnly": "La configuración es de solo lectura.",
        "setupConflict": "La configuración cambió al mismo tiempo. Actualiza el estado y vuelve a confirmar.",
        "setupFailed": "No se pudo guardar la configuración. Actualiza el estado y vuelve a confirmar.",
        "webSearchTitle": "Búsqueda web según el modelo",
        "webSearchCurrent": "Proveedor en la configuración de DSH: {provider}",
        "webSearchNativeAuto": "No se ha definido en la configuración de DSH",
        "webSearchDeepSeek": "Cuando DSH usa DeepSeek Search, puede consumir cuota de DeepSeek o generar cargos de DeepSeek incluso en un chat de ChatGPT. Esto se aplica a las búsquedas, no a los mensajes normales.",
        "webSearchHint": "Este modo Auto no está seleccionado. El consumo depende del proveedor de búsqueda web que use DSH.",
        "webSearchOn": "Auto está activado: la búsqueda de ChatGPT consume cuota de ChatGPT; los demás modelos usan DeepSeek Search de forma nativa.",
        "webSearchAction": "Activar búsqueda según el modelo",
        "webSearchConfirm": "¿Cambiar el proveedor de búsqueda web de este perfil a Auto: ChatGPT / DeepSeek? La búsqueda de ChatGPT consumirá cuota de ChatGPT y los demás modelos usarán DeepSeek Search de forma nativa. La obtención de páginas web no cambia.",
        "webSearchUnavailable": "Opción no disponible. Comprueba la lista de proveedores de búsqueda web o actualiza el estado.",
        "webSearchConflict": "La configuración cambió desde la última consulta. Actualiza y vuelve a confirmar.",
        "webSearchSaveUnknown": "No se pudo comprobar que se guardara el cambio. Actualiza antes de volver a intentarlo.",
        "setupApply": "Aplicar configuración",
        "webSearchApply": "Activar Auto",
        "adminMode": "Modo de administrador",
        "adminModeError": "No se pudo guardar el modo de la interfaz.",
        "sectionAccount": "Cuenta",
        "sectionLimits": "Límites",
        "sectionEffort": "Nivel de razonamiento",
        "sectionModel": "Modelo",
        "pickerTitle": "Cuenta y modelo",
        "pickerSearch": "Buscar cuentas o modelos",
        "pickerClose": "Cerrar",
        "pickerQuota": "Consumido",
        "pickerUnknown": "Cuota no disponible",
        "pickerChoose": "Elegir modelo",
        "pickerOther": "Otros proveedores",
        "pickerBusy": "Puedes cambiar el modelo cuando la sesión deje de estar ocupada.",
        "pickerRefresh": "Actualizar cuotas",
        "pickerPartial": "Se cambió la cuenta, pero no se pudo seleccionar el modelo. Revisa tu selección antes de enviar un mensaje.",
        "pickerNoResults": "No hay coincidencias",
        "pickerLoad": "Cargando modelos…",
        "pickerInstruction": "Elige el nivel de razonamiento y luego selecciona un modelo.",
        "pickerEmptyAccounts": "Añade una cuenta en Configuración → ChatGPT Link.",
        "pickerEmptyModels": "No hay modelos disponibles. Usa el botón de actualización de la esquina superior derecha.",
        "activeAccount": "En uso",
        "activeModel": "Actual",
        "pickerPreview": "Vista previa",
        "pickerReasoning": "Razonamiento",
        "pickerApplyHint": "Haz clic en un modelo para aplicar tu selección",
        "pickerTabOther": "Otros",
        "pickerNotApplied": "Aún no se ha aplicado",
        "defaultsLabel": "Valores predeterminados para chats nuevos",
        "defaultsTitle": "Guardar esta cuenta, el modelo actual de ChatGPT y el nivel de razonamiento solo para los chats que se creen en el futuro",
        "defaultsLoading": "Cargando los valores predeterminados para chats nuevos…",
        "defaultsError": "Los valores predeterminados para chats nuevos no están disponibles. Vuelve a abrir el selector.",
        "defaultsUnavailable": "Selecciona un modelo de ChatGPT disponible y una cuenta configurada.",
        "catalogUnconfirmed": "Detectado; compatibilidad sin confirmar",
        "recommendedModel": "modelo recomendado"
      },
      "fr": {
        "nav": "ChatGPT Link",
        "intro": "Utilisez les modèles GPT dans DSH avec votre compte ChatGPT. Le même compte sert à consulter le quota et à exécuter les modèles.",
        "account": "Compte ChatGPT",
        "signedIn": "Connecté",
        "signedOut": "Non connecté",
        "signingIn": "Connexion en cours…",
        "loginCancelled": "Connexion annulée",
        "loginFailed": "Échec de la connexion",
        "signedOutHint": "Connectez-vous pour pouvoir choisir des modèles GPT dans la liste des modèles.",
        "signedInHint": "Les modèles GPT de la liste sont prêts à l’emploi.",
        "signIn": "Se connecter avec ChatGPT",
        "signOut": "Se déconnecter",
        "cancel": "Annuler",
        "submit": "Envoyer",
        "chooseMethod": "Choisissez un mode de connexion",
        "method_browser": "Navigateur (recommandé)",
        "method_device_code": "Code d’appareil",
        "browserOpened": "La page de connexion est ouverte dans votre navigateur. Cet écran s’actualisera une fois la connexion terminée.",
        "browserFallback": "Le navigateur ne s’est pas ouvert ?",
        "openManually": "Ouvrir la page de connexion",
        "deviceCode": "Saisissez ce code sur la page de vérification :",
        "openVerification": "Ouvrir la page de vérification",
        "pasteCallback": "Le navigateur ne vous a pas redirigé après la connexion ? Copiez l’adresse complète de sa barre d’adresse et collez-la ici.",
        "revokedOk": "Vous êtes déconnecté et la session a été fermée chez OpenAI.",
        "revokedFailed": "Vous êtes déconnecté ici, mais la session n’a pas pu être fermée chez OpenAI. Fermez-la dans ChatGPT : Paramètres → Sécurité → Sessions actives.",
        "NO_FLOW": "Aucune procédure de connexion à ChatGPT n’a été trouvée. Vérifiez que DSH charge dsh-llm-pi-ai.",
        "ALREADY_IN_FLIGHT": "Une connexion est déjà en cours.",
        "NOT_COMMITTED": "La connexion s’est terminée sans que les informations d’authentification soient enregistrées. Réessayez.",
        "UNKNOWN_METHOD": "Ce mode de connexion n’est pas disponible.",
        "bad-request": "La requête est mal formée.",
        "login-failed": "La connexion n’a pas abouti. Réessayez.",
        "logout-failed": "La déconnexion n’a pas abouti : les informations d’authentification enregistrées n’ont pas pu être supprimées. Réessayez.",
        "quota": "Quota",
        "refresh": "Actualiser",
        "refreshing": "Actualisation en cours",
        "updatedJustNow": "Mis à jour à l’instant",
        "updatedAt": "Dernière mise à jour : {time}",
        "staleAt": "Données obsolètes (dernière mise à jour : {time})",
        "limitReached": "Limite atteinte",
        "used": "{n} % utilisés",
        "resetsIn": "Réinitialisation dans {span}",
        "noReset": "Heure de réinitialisation inconnue",
        "day": "{n} j",
        "hour": "{n} h",
        "minute": "{n} min",
        "soon": "un instant",
        "windowFiveHour": "5 heures",
        "windowWeekly": "Hebdomadaire",
        "windowHours": "{n} heures",
        "windowDays": "{n} jours",
        "windowMinutes": "{n} minutes",
        "group-code-review": "Revue de code",
        "noWindows": "La réponse ne contient aucune période de quota.",
        "quota-signed-out": "Connectez-vous pour voir votre quota.",
        "quota-token-stale": "Votre connexion a expiré. Envoyez un message pour la renouveler ou reconnectez-vous.",
        "quota-token-rejected": "OpenAI a refusé cette authentification. Reconnectez-vous.",
        "quota-throttled": "Trop de vérifications. Patientez un instant, puis actualisez à nouveau.",
        "quota-blocked": "La protection réseau de ChatGPT a bloqué cette requête ; votre connexion reste valide. Patientez un instant, puis actualisez à nouveau.",
        "quota-unavailable": "Le quota est actuellement indisponible. Vérifiez votre connexion réseau, puis actualisez.",
        "quota-stopped": "Le plugin est arrêté.",
        "accounts": "Comptes ChatGPT",
        "addAccount": "Ajouter un compte",
        "accountLabel": "Nom du compte",
        "signInAgain": "Se reconnecter",
        "rename": "Renommer",
        "remove": "Supprimer",
        "confirmRemove": "Supprimer l’autorisation locale de ce compte ? Les sessions qui y sont associées ne pourront plus être utilisées tant que vous n’aurez pas choisi un autre compte. La session chez OpenAI ne sera pas révoquée.",
        "confirm": "Confirmer la suppression",
        "emptyAccounts": "Aucun compte pour l’instant. Ajoutez un compte, puis connectez-vous manuellement.",
        "sessionAccount": "ChatGPT",
        "chooseAccount": "Choisir un compte",
        "unconfigured": "Non connecté",
        "loading": "Chargement…",
        "busySession": "Vous ne pouvez pas changer de compte tant que cette session est occupée.",
        "isolatedHint": "Pour isoler les comptes, sélectionnez « ChatGPT (session account) » (chatgpt-session) dans le sélecteur de modèles. Ce contrôle ne change jamais votre modèle automatiquement.",
        "requestFailed": "La requête a échoué. Réessayez ou actualisez.",
        "retry": "Réessayer",
        "subagentHint": "Le choix de compte n’est pas disponible pour les sous-agents.",
        "manageAccount": "Gérer le compte",
        "setupHint": "1. Ajoutez des comptes et connectez-vous. 2. Choisissez un compte dans la discussion. 3. Choisissez un modèle dans ChatGPT (session account).",
        "routeHint": "Utilise les modèles de ChatGPT (session account). L’ancienne intégration OpenAI Codex utilise le compte partagé.",
        "accountDetails": "Nom et suppression",
        "inheritedAccount": "Compte du parent",
        "remaining": "{n} % restants",
        "resetCountdown": "Réinitialisation dans {span}",
        "gptAccountsBlock": "Comptes ChatGPT",
        "otherProvidersBlock": "Autres fournisseurs",
        "quotaStale": "Données obsolètes",
        "quotaWeekly": "Limite hebdomadaire",
        "quotaFiveHour": "Limite sur 5 heures",
        "resetLimit": "Réinitialiser la limite",
        "resetRefresh": "Actualiser la liste des réinitialisations",
        "resetLoading": "Chargement des réinitialisations…",
        "resetEmpty": "Aucune réinitialisation disponible.",
        "resetError": "Impossible de charger les réinitialisations. Actualisez pour réessayer.",
        "resetExpires": "Expire le : {time}",
        "resetNoExpiry": "Échéance non indiquée",
        "resetType": "Type de réinitialisation : {type}",
        "resetUnknownType": "Non précisé",
        "resetStepOne": "Avertissement · 1 sur 2",
        "resetStepTwo": "Dernier avertissement · 2 sur 2",
        "resetWarningOne": "Compte : {account}. {type}. Cette action consomme définitivement un crédit de réinitialisation. Elle est distincte du compte à rebours de la réinitialisation automatique du quota.",
        "resetWarningTwo": "Compte : {account}. {type}. L’utilisation de ce crédit de réinitialisation est irréversible. Ne continuez que si vous souhaitez l’utiliser maintenant.",
        "resetContinue": "Passer au dernier avertissement",
        "resetSpend": "Oui, utiliser le crédit",
        "resetCancel": "Annuler",
        "resetUnknown": "Le résultat est inconnu. Ne renouvelez pas la tentative de consommation du crédit. Vérifiez le quota et actualisez la liste des réinitialisations.",
        "resetDone": "Crédit de réinitialisation utilisé. L’actualisation du quota a été demandée.",
        "resetActionError": "La confirmation a échoué. Annulez et actualisez la liste.",
        "resetUpdated": "Liste actualisée : {time}",
        "resetFreshness": "Actualité des données : {value}",
        "resetCodexType": "Réinitialisation complète des limites d’utilisation de Codex",
        "resetDescription": "Rétablit les limites Codex admissibles sur 5 heures et sur une semaine, sans modifier votre formule.",
        "resetWait": "Veuillez patienter…",
        "resetNothing": "Les limites sont déjà rétablies ; il n’y a rien à réinitialiser pour le moment.",
        "resetNoCredit": "Cette réinitialisation n’est plus disponible. Actualisez la liste.",
        "resetAlready": "Ce crédit de réinitialisation a déjà été utilisé. Actualisez la liste.",
        "resetCardTitle": "Réinitialisation complète",
        "resetCardsTitle": "Réinitialisations disponibles",
        "resetCardExpiry": "Jusqu’à {time}",
        "resetBusyError": "Le compte est occupé par une session en cours. Attendez qu’elle se termine, puis sélectionnez de nouveau la réinitialisation.",
        "resetAuthError": "L’autorisation du compte a expiré ou a été refusée. Renouvelez-la dans les paramètres ChatGPT.",
        "resetCreditError": "Ce crédit de réinitialisation a expiré ou n’est plus disponible. Actualisez avec ↻ ci-dessus.",
        "resetConsentError": "La confirmation a expiré ou le compte a changé. Sélectionnez de nouveau la réinitialisation.",
        "resetOriginError": "La vérification de l’origine par DSH a bloqué la requête. Rechargez la page et signalez le code si le problème persiste.",
        "resetNetworkError": "Le service de réinitialisation est indisponible ou a limité le nombre de requêtes. Réessayez plus tard.",
        "cardResetIn": "Réinitialisation : {span}",
        "cardResetCount": "Réinitialisations : {n}",
        "cardResetCountHint": "Réinitialisations manuelles disponibles pour les limites Codex",
        "setupTitle": "Modèles des sous-agents",
        "setupReady": "Configuration terminée : les 11 routes ChatGPT sont autorisées.",
        "setupNeeded": "Configuration requise.",
        "setupAction": "Configurer les sous-agents",
        "setupNewChats": "Les autorisations concernent tout le profil. Les sous-agents sur chatgpt-session héritent du compte parent. Le modèle par défaut reste inchangé.",
        "setupConfirm": "Activer le choix du modèle et ajouter ces 11 routes ? Toutes les autres autorisations, y compris openai-codex, restent inchangées. Vous pouvez retirer les routes dont vous n’avez pas besoin dans les paramètres de Subagent.",
        "setupSaved": "Autorisations enregistrées.",
        "setupUnavailable": "Les paramètres des sous-agents sont indisponibles. Vérifiez le plugin officiel Subagent et actualisez l’état.",
        "setupReadOnly": "Les paramètres sont en lecture seule.",
        "setupConflict": "Les paramètres ont été modifiés par une autre opération. Actualisez l’état et confirmez à nouveau.",
        "setupFailed": "Impossible d’enregistrer les paramètres. Actualisez l’état et confirmez à nouveau.",
        "webSearchTitle": "Recherche web selon le modèle",
        "webSearchCurrent": "Fournisseur dans les paramètres de DSH : {provider}",
        "webSearchNativeAuto": "Non défini dans les paramètres de DSH",
        "webSearchDeepSeek": "Lorsque DSH utilise DeepSeek Search, la recherche peut entamer votre quota DeepSeek ou entraîner des frais chez DeepSeek, même dans une discussion ChatGPT. Cela concerne la recherche, pas les messages ordinaires.",
        "webSearchHint": "Ce mode Auto n’est pas sélectionné. La consommation dépend du fournisseur de recherche web utilisé par DSH.",
        "webSearchOn": "Le mode Auto est activé : la recherche ChatGPT utilise le quota ChatGPT ; les autres modèles utilisent le service natif DeepSeek Search.",
        "webSearchAction": "Activer la recherche selon le modèle",
        "webSearchConfirm": "Choisir « Auto: ChatGPT / DeepSeek » comme fournisseur de recherche web pour ce profil ? La recherche ChatGPT utilisera le quota ChatGPT et les autres modèles utiliseront le service natif DeepSeek Search. La récupération des pages reste inchangée.",
        "webSearchUnavailable": "Ce paramètre est indisponible. Vérifiez la liste des fournisseurs de recherche web ou actualisez l’état.",
        "webSearchConflict": "Les paramètres ont changé depuis leur dernière lecture. Actualisez et confirmez à nouveau.",
        "webSearchSaveUnknown": "Impossible de vérifier si le paramètre a été enregistré. Actualisez avant de réessayer.",
        "setupApply": "Appliquer les paramètres",
        "webSearchApply": "Activer le mode Auto",
        "adminMode": "Mode administrateur",
        "adminModeError": "Impossible d’enregistrer le mode de l’interface.",
        "sectionAccount": "Compte",
        "sectionLimits": "Limites",
        "sectionEffort": "Effort de raisonnement",
        "sectionModel": "Modèle",
        "pickerTitle": "Compte et modèle",
        "pickerSearch": "Rechercher un compte ou un modèle",
        "pickerClose": "Fermer",
        "pickerQuota": "Utilisé",
        "pickerUnknown": "Quota indisponible",
        "pickerChoose": "Choisir un modèle",
        "pickerOther": "Autres fournisseurs",
        "pickerBusy": "Vous pourrez changer de modèle quand la session sera inactive.",
        "pickerRefresh": "Actualiser les quotas",
        "pickerPartial": "Le compte a changé, mais la sélection du modèle a échoué. Vérifiez votre sélection avant d’envoyer un message.",
        "pickerNoResults": "Aucun résultat",
        "pickerLoad": "Chargement des modèles…",
        "pickerInstruction": "Choisissez l’effort de raisonnement, puis cliquez sur un modèle.",
        "pickerEmptyAccounts": "Ajoutez un compte dans Paramètres → ChatGPT Link.",
        "pickerEmptyModels": "Aucun modèle disponible. Actualisez avec le bouton en haut à droite.",
        "activeAccount": "En cours d’utilisation",
        "activeModel": "Actuel",
        "pickerPreview": "Aperçu",
        "pickerReasoning": "Raisonnement",
        "pickerApplyHint": "Cliquez sur un modèle pour appliquer votre sélection",
        "pickerTabOther": "Autres",
        "pickerNotApplied": "Pas encore appliqué",
        "defaultsLabel": "Par défaut pour les nouvelles discussions",
        "defaultsTitle": "Enregistrer ce compte, le modèle ChatGPT actuel et l’effort de raisonnement pour les nouvelles discussions uniquement",
        "defaultsLoading": "Chargement des réglages par défaut des nouvelles discussions…",
        "defaultsError": "Les réglages par défaut des nouvelles discussions sont indisponibles. Rouvrez le sélecteur.",
        "defaultsUnavailable": "Sélectionnez un modèle ChatGPT disponible et un compte configuré.",
        "catalogUnconfirmed": "Détecté, compatibilité non confirmée",
        "recommendedModel": "modèle recommandé"
      },
      "de": {
        "nav": "ChatGPT Link",
        "intro": "Nutzen Sie GPT-Modelle in DSH mit Ihrem ChatGPT-Konto. Kontingent und Modellanfragen laufen über dasselbe Konto.",
        "account": "ChatGPT-Konto",
        "signedIn": "Angemeldet",
        "signedOut": "Nicht angemeldet",
        "signingIn": "Anmeldung läuft…",
        "loginCancelled": "Anmeldung abgebrochen",
        "loginFailed": "Anmeldung fehlgeschlagen",
        "signedOutHint": "Melden Sie sich an, um GPT-Modelle aus der Modellliste auszuwählen.",
        "signedInHint": "Die GPT-Modelle in der Modellliste sind einsatzbereit.",
        "signIn": "Mit ChatGPT anmelden",
        "signOut": "Abmelden",
        "cancel": "Abbrechen",
        "submit": "Absenden",
        "chooseMethod": "Anmeldemethode auswählen",
        "method_browser": "Browser (empfohlen)",
        "method_device_code": "Gerätecode",
        "browserOpened": "Die Anmeldeseite ist im Browser geöffnet. Der Status wird nach Abschluss der Anmeldung aktualisiert.",
        "browserFallback": "Der Browser hat sich nicht geöffnet?",
        "openManually": "Anmeldeseite öffnen",
        "deviceCode": "Geben Sie diesen Code auf der Bestätigungsseite ein:",
        "openVerification": "Bestätigungsseite öffnen",
        "pasteCallback": "Der Browser hat Sie nach der Anmeldung nicht zurückgeleitet? Fügen Sie hier die vollständige Adresse aus der Adressleiste ein.",
        "revokedOk": "Sie wurden abgemeldet. Die Sitzung bei OpenAI wurde beendet.",
        "revokedFailed": "Sie wurden hier abgemeldet, die Sitzung bei OpenAI konnte jedoch nicht beendet werden. Beenden Sie sie in ChatGPT unter Einstellungen → Sicherheit → Aktive Sitzungen.",
        "NO_FLOW": "Es wurde kein Anmeldeverfahren für ChatGPT gefunden. Prüfen Sie, ob dsh-llm-pi-ai in DSH eingebunden ist.",
        "ALREADY_IN_FLIGHT": "Es läuft bereits eine Anmeldung.",
        "NOT_COMMITTED": "Die Anmeldung wurde abgeschlossen, ohne Anmeldedaten zu speichern. Versuchen Sie es erneut.",
        "UNKNOWN_METHOD": "Diese Anmeldemethode ist nicht verfügbar.",
        "bad-request": "Die Anfrage hatte ein ungültiges Format.",
        "login-failed": "Die Anmeldung wurde nicht abgeschlossen. Versuchen Sie es erneut.",
        "logout-failed": "Die Abmeldung konnte nicht abgeschlossen werden: Die gespeicherten Anmeldedaten konnten nicht entfernt werden. Versuchen Sie es erneut.",
        "quota": "Kontingent",
        "refresh": "Aktualisieren",
        "refreshing": "Wird aktualisiert",
        "updatedJustNow": "Gerade aktualisiert",
        "updatedAt": "Aktualisiert: {time}",
        "staleAt": "Veraltet (Stand: {time})",
        "limitReached": "Limit erreicht",
        "used": "{n} % verbraucht",
        "resetsIn": "Wird in {span} zurückgesetzt",
        "noReset": "Kein Zeitpunkt für die Zurücksetzung angegeben",
        "day": "{n} T",
        "hour": "{n} Std.",
        "minute": "{n} Min.",
        "soon": "Kürze",
        "windowFiveHour": "5 Stunden",
        "windowWeekly": "Wöchentlich",
        "windowHours": "{n} Std.",
        "windowDays": "{n} Tg.",
        "windowMinutes": "{n} Min.",
        "group-code-review": "Code-Review",
        "noWindows": "Die Antwort enthielt kein Zeitfenster für das Kontingent.",
        "quota-signed-out": "Melden Sie sich an, um Ihr Kontingent zu sehen.",
        "quota-token-stale": "Die Anmeldung ist abgelaufen. Senden Sie eine Nachricht, um sie zu erneuern, oder melden Sie sich erneut an.",
        "quota-token-rejected": "OpenAI hat diese Anmeldung abgelehnt. Melden Sie sich erneut an.",
        "quota-throttled": "Zu viele Abfragen. Aktualisieren Sie in Kürze erneut.",
        "quota-blocked": "Das Schutzsystem von ChatGPT hat diese Anfrage blockiert. Die Anmeldung ist weiterhin gültig. Aktualisieren Sie in Kürze erneut.",
        "quota-unavailable": "Das Kontingent ist derzeit nicht abrufbar. Prüfen Sie die Netzwerkverbindung und aktualisieren Sie dann erneut.",
        "quota-stopped": "Das Plug-in wurde beendet.",
        "accounts": "ChatGPT-Konten",
        "addAccount": "Konto hinzufügen",
        "accountLabel": "Kontoname",
        "signInAgain": "Erneut anmelden",
        "rename": "Umbenennen",
        "remove": "Entfernen",
        "confirmRemove": "Die lokale Autorisierung für dieses Konto entfernen? Verknüpfte Sitzungen können erst weiterverwendet werden, wenn Sie ein anderes Konto auswählen. Die Sitzung bei OpenAI wird dadurch nicht beendet.",
        "confirm": "Entfernen bestätigen",
        "emptyAccounts": "Noch keine Konten vorhanden. Fügen Sie ein Konto hinzu und melden Sie sich anschließend damit an.",
        "sessionAccount": "ChatGPT",
        "chooseAccount": "Konto auswählen",
        "unconfigured": "Nicht angemeldet",
        "loading": "Wird geladen…",
        "busySession": "Solange diese Sitzung beschäftigt ist, können Sie das Konto nicht wechseln.",
        "isolatedHint": "Wählen Sie in der Modellauswahl „ChatGPT (session account)“ (chatgpt-session), damit die Konten getrennt bleiben. Dieses Bedienelement wechselt das Modell nie automatisch.",
        "requestFailed": "Anfrage fehlgeschlagen. Versuchen Sie es erneut oder aktualisieren Sie die Anzeige.",
        "retry": "Erneut versuchen",
        "subagentHint": "Für Subagenten steht die Kontoauswahl nicht zur Verfügung.",
        "manageAccount": "Konto verwalten",
        "setupHint": "1. Fügen Sie Konten hinzu und melden Sie sich an. 2. Wählen Sie im Chat ein Konto aus. 3. Wählen Sie unter „ChatGPT (session account)“ ein Modell aus.",
        "routeHint": "Verwendet Modelle von „ChatGPT (session account)“. Der bisherige OpenAI Codex verwendet das gemeinsame Konto.",
        "accountDetails": "Kontoname und Entfernen",
        "inheritedAccount": "Konto der übergeordneten Sitzung",
        "remaining": "{n} % übrig",
        "resetCountdown": "Zurücksetzung in: {span}",
        "gptAccountsBlock": "ChatGPT-Konten",
        "otherProvidersBlock": "Andere Anbieter",
        "quotaStale": "Veraltete Daten",
        "quotaWeekly": "Wochenlimit",
        "quotaFiveHour": "5-Stunden-Limit",
        "resetLimit": "Limit zurücksetzen",
        "resetRefresh": "Zurücksetzungen aktualisieren",
        "resetLoading": "Zurücksetzungen werden geladen…",
        "resetEmpty": "Keine Zurücksetzungen verfügbar.",
        "resetError": "Zurücksetzungen konnten nicht geladen werden. Aktualisieren Sie die Liste, um es erneut zu versuchen.",
        "resetExpires": "Läuft ab: {time}",
        "resetNoExpiry": "Kein Ablaufdatum angegeben",
        "resetType": "Art der Zurücksetzung: {type}",
        "resetUnknownType": "Nicht angegeben",
        "resetStepOne": "Warnung · 1 von 2",
        "resetStepTwo": "Letzte Warnung · 2 von 2",
        "resetWarningOne": "Konto: {account}. {type}. Dabei wird ein Guthaben für eine Zurücksetzung endgültig verbraucht. Das hat nichts mit dem Countdown für die automatische Zurücksetzung des Kontingents zu tun.",
        "resetWarningTwo": "Konto: {account}. {type}. Das Einlösen dieser Zurücksetzung lässt sich nicht rückgängig machen. Fahren Sie nur fort, wenn Sie sie jetzt einlösen möchten.",
        "resetContinue": "Weiter zur letzten Warnung",
        "resetSpend": "Ja, Zurücksetzung einlösen",
        "resetCancel": "Abbrechen",
        "resetUnknown": "Das Ergebnis ist unklar. Lösen Sie die Zurücksetzung nicht erneut ein. Prüfen Sie das Kontingent und aktualisieren Sie die Liste der Zurücksetzungen.",
        "resetDone": "Zurücksetzung eingelöst. Aktualisierung des Kontingents angefordert.",
        "resetActionError": "Bestätigung fehlgeschlagen. Brechen Sie ab und aktualisieren Sie die Liste.",
        "resetUpdated": "Liste aktualisiert: {time}",
        "resetFreshness": "Aktualität: {value}",
        "resetCodexType": "Vollständige Zurücksetzung der Codex-Nutzungslimits",
        "resetDescription": "Stellt die dafür infrage kommenden 5-Stunden- und Wochenlimits von Codex wieder her. Ihr Tarif bleibt unverändert.",
        "resetWait": "Bitte warten…",
        "resetNothing": "Die Limits sind bereits wiederhergestellt. Derzeit gibt es nichts zurückzusetzen.",
        "resetNoCredit": "Diese Zurücksetzung ist nicht mehr verfügbar. Aktualisieren Sie die Liste.",
        "resetAlready": "Diese Zurücksetzung wurde bereits eingelöst. Aktualisieren Sie die Liste.",
        "resetCardTitle": "Vollständige Zurücksetzung",
        "resetCardsTitle": "Verfügbare Zurücksetzungen",
        "resetCardExpiry": "Bis {time}",
        "resetBusyError": "Das Konto wird in einer laufenden Sitzung verwendet. Warten Sie, bis diese Sitzung abgeschlossen ist, und wählen Sie die Zurücksetzung dann erneut aus.",
        "resetAuthError": "Die Autorisierung des Kontos ist abgelaufen oder wurde abgelehnt. Autorisieren Sie das Konto erneut in den ChatGPT-Einstellungen.",
        "resetCreditError": "Diese Zurücksetzung ist abgelaufen oder nicht mehr verfügbar. Aktualisieren Sie die Liste über ↻ oben.",
        "resetConsentError": "Die Bestätigung ist abgelaufen oder das Konto wurde gewechselt. Wählen Sie die Zurücksetzung erneut aus.",
        "resetOriginError": "Die Herkunftsprüfung von DSH hat die Anfrage blockiert. Laden Sie die Seite neu und melden Sie den Fehlercode, falls das Problem bestehen bleibt.",
        "resetNetworkError": "Der Dienst für Zurücksetzungen ist nicht verfügbar oder begrenzt derzeit die Zahl der Anfragen. Versuchen Sie es später erneut.",
        "cardResetIn": "Zurücksetzung in {span}",
        "cardResetCount": "Zurücksetzungen: {n}",
        "cardResetCountHint": "Verfügbare manuelle Zurücksetzungen der Codex-Limits",
        "setupTitle": "Modelle für Subagenten",
        "setupReady": "Eingerichtet: Alle 11 ChatGPT-Routen sind erlaubt.",
        "setupNeeded": "Einrichtung erforderlich.",
        "setupAction": "Subagenten einrichten",
        "setupNewChats": "Berechtigungen gelten im gesamten Profil. Subagenten mit chatgpt-session übernehmen das Konto der übergeordneten Sitzung. Das Standardmodell bleibt unverändert.",
        "setupConfirm": "Die Modellauswahl aktivieren und diese 11 Routen hinzufügen? Alle anderen Berechtigungen, einschließlich openai-codex, bleiben unverändert. Entfernen Sie unerwünschte Routen in den Subagenten-Einstellungen.",
        "setupSaved": "Berechtigungen gespeichert.",
        "setupUnavailable": "Die Subagenten-Einstellungen sind nicht verfügbar. Prüfen Sie das offizielle Subagenten-Plug-in und aktualisieren Sie den Status.",
        "setupReadOnly": "Die Einstellungen sind schreibgeschützt.",
        "setupConflict": "Die Einstellungen wurden zwischenzeitlich geändert. Aktualisieren Sie den Status und bestätigen Sie erneut.",
        "setupFailed": "Die Einstellungen konnten nicht gespeichert werden. Aktualisieren Sie den Status und bestätigen Sie erneut.",
        "webSearchTitle": "Modellabhängige Websuche",
        "webSearchCurrent": "Anbieter in den DSH-Einstellungen: {provider}",
        "webSearchNativeAuto": "In den DSH-Einstellungen nicht festgelegt",
        "webSearchDeepSeek": "Wenn DSH die DeepSeek-Suche verwendet, kann sie auch in einem ChatGPT-Chat DeepSeek-Kontingent verbrauchen oder Kosten bei DeepSeek verursachen. Das gilt nur für die Suche, nicht für normale Nachrichten.",
        "webSearchHint": "Dieser Auto-Modus ist nicht ausgewählt. Der Verbrauch hängt davon ab, welchen Websuchanbieter DSH verwendet.",
        "webSearchOn": "Auto ist aktiviert: Die ChatGPT-Suche verbraucht ChatGPT-Kontingent. Andere Modelle nutzen die integrierte DeepSeek-Suche.",
        "webSearchAction": "Modellabhängige Suche aktivieren",
        "webSearchConfirm": "Den Websuchanbieter dieses Profils auf „Auto: ChatGPT / DeepSeek“ umstellen? Die ChatGPT-Suche verbraucht dann ChatGPT-Kontingent, und andere Modelle nutzen die integrierte DeepSeek-Suche. Der Abruf von Webseiten bleibt unverändert.",
        "webSearchUnavailable": "Die Einstellung ist nicht verfügbar. Prüfen Sie die Liste der Websuchanbieter oder aktualisieren Sie den Status.",
        "webSearchConflict": "Die Einstellungen wurden seit dem letzten Abruf geändert. Aktualisieren Sie den Status und bestätigen Sie erneut.",
        "webSearchSaveUnknown": "Es ließ sich nicht bestätigen, dass die Einstellung gespeichert wurde. Aktualisieren Sie den Status, bevor Sie es erneut versuchen.",
        "setupApply": "Einstellungen übernehmen",
        "webSearchApply": "Auto aktivieren",
        "adminMode": "Administratormodus",
        "adminModeError": "Der Modus der Benutzeroberfläche konnte nicht gespeichert werden.",
        "sectionAccount": "Konto",
        "sectionLimits": "Limits",
        "sectionEffort": "Denktiefe",
        "sectionModel": "Modell",
        "pickerTitle": "Konto und Modell",
        "pickerSearch": "Konten oder Modelle suchen",
        "pickerClose": "Schließen",
        "pickerQuota": "Verbraucht",
        "pickerUnknown": "Kontingent nicht abrufbar",
        "pickerChoose": "Modell auswählen",
        "pickerOther": "Andere Anbieter",
        "pickerBusy": "Das Modell lässt sich nur wechseln, wenn die Sitzung gerade nicht aktiv ist.",
        "pickerRefresh": "Kontingente aktualisieren",
        "pickerPartial": "Das Konto wurde gewechselt, die Modellauswahl ist jedoch fehlgeschlagen. Prüfen Sie Ihre Auswahl vor dem Senden.",
        "pickerNoResults": "Keine Treffer",
        "pickerLoad": "Modelle werden geladen…",
        "pickerInstruction": "Wählen Sie die Denktiefe und klicken Sie dann auf ein Modell.",
        "pickerEmptyAccounts": "Fügen Sie unter Einstellungen → ChatGPT Link ein Konto hinzu.",
        "pickerEmptyModels": "Keine Modelle verfügbar. Aktualisieren Sie die Liste über die Schaltfläche oben rechts.",
        "activeAccount": "In Verwendung",
        "activeModel": "Aktuell",
        "pickerPreview": "Vorschau",
        "pickerReasoning": "Denktiefe",
        "pickerApplyHint": "Klicken Sie auf ein Modell, um Ihre Auswahl zu übernehmen",
        "pickerTabOther": "Andere",
        "pickerNotApplied": "Noch nicht übernommen",
        "defaultsLabel": "Standard für neue Chats",
        "defaultsTitle": "Dieses Konto, das aktuelle ChatGPT-Modell und die Denktiefe ausschließlich für künftige neue Chats speichern",
        "defaultsLoading": "Standardeinstellungen für neue Chats werden geladen…",
        "defaultsError": "Die Standardeinstellungen für neue Chats sind nicht verfügbar. Öffnen Sie das Auswahlfenster erneut.",
        "defaultsUnavailable": "Wählen Sie ein verfügbares ChatGPT-Modell und ein eingerichtetes Konto aus.",
        "catalogUnconfirmed": "Gefunden, Kompatibilität nicht bestätigt",
        "recommendedModel": "empfohlenes Modell"
      },
      "pt": {
        "nav": "ChatGPT Link",
        "intro": "Use modelos GPT no DSH com sua conta do ChatGPT. O DSH usa a mesma conta para consultar a cota e executar os modelos.",
        "account": "Conta do ChatGPT",
        "signedIn": "Conectado",
        "signedOut": "Não conectado",
        "signingIn": "Entrando…",
        "loginCancelled": "Login cancelado",
        "loginFailed": "Falha ao entrar",
        "signedOutHint": "Entre para selecionar modelos GPT na lista de modelos.",
        "signedInHint": "Os modelos GPT da lista já estão prontos para uso.",
        "signIn": "Entrar com o ChatGPT",
        "signOut": "Sair",
        "cancel": "Cancelar",
        "submit": "Enviar",
        "chooseMethod": "Escolha como entrar",
        "method_browser": "Navegador (recomendado)",
        "method_device_code": "Código do dispositivo",
        "browserOpened": "A página de login está aberta no seu navegador. Esta tela será atualizada quando você concluir o login.",
        "browserFallback": "O navegador não abriu?",
        "openManually": "Abrir a página de login",
        "deviceCode": "Digite este código na página de verificação:",
        "openVerification": "Abrir a página de verificação",
        "pasteCallback": "O navegador não retornou após o login? Copie o endereço completo da barra de endereços e cole aqui.",
        "revokedOk": "Você saiu, e a sessão na OpenAI foi encerrada.",
        "revokedFailed": "Você saiu daqui, mas não foi possível encerrar a sessão na OpenAI. Remova-a em Configurações do ChatGPT → Segurança → Sessões ativas.",
        "NO_FLOW": "Nenhum fluxo de login do ChatGPT foi encontrado. Verifique se o DSH carrega dsh-llm-pi-ai.",
        "ALREADY_IN_FLIGHT": "Já há um login em andamento.",
        "NOT_COMMITTED": "O login foi concluído sem salvar a credencial. Tente novamente.",
        "UNKNOWN_METHOD": "Esse método de login não está disponível.",
        "bad-request": "A solicitação estava em um formato inválido.",
        "login-failed": "O login não foi concluído. Tente novamente.",
        "logout-failed": "Não foi possível sair: a credencial salva não pôde ser removida. Tente novamente.",
        "quota": "Cota",
        "refresh": "Atualizar",
        "refreshing": "Atualizando",
        "updatedJustNow": "Atualizado agora mesmo",
        "updatedAt": "Atualizado: {time}",
        "staleAt": "Dados desatualizados de {time}",
        "limitReached": "Limite atingido",
        "used": "{n}% da cota usada",
        "resetsIn": "Redefinição em {span}",
        "noReset": "Sem horário de redefinição",
        "day": "{n}d",
        "hour": "{n}h",
        "minute": "{n}min",
        "soon": "instantes",
        "windowFiveHour": "5 horas",
        "windowWeekly": "Semanal",
        "windowHours": "{n} horas",
        "windowDays": "{n} dias",
        "windowMinutes": "{n} minutos",
        "group-code-review": "Revisão de código",
        "noWindows": "A resposta não incluiu nenhum período de cota.",
        "quota-signed-out": "Entre para ver sua cota.",
        "quota-token-stale": "Seu login expirou. Envie uma mensagem para renová-lo ou entre novamente.",
        "quota-token-rejected": "A OpenAI rejeitou este login. Entre novamente.",
        "quota-throttled": "Muitas consultas. Atualize novamente daqui a pouco.",
        "quota-blocked": "A proteção de rede do ChatGPT bloqueou esta solicitação; seu login continua válido. Atualize novamente daqui a pouco.",
        "quota-unavailable": "A cota está indisponível no momento. Verifique a conexão e atualize.",
        "quota-stopped": "O plugin foi interrompido.",
        "accounts": "Contas do ChatGPT",
        "addAccount": "Adicionar conta",
        "accountLabel": "Nome da conta",
        "signInAgain": "Entrar novamente",
        "rename": "Renomear",
        "remove": "Remover",
        "confirmRemove": "Remover a autorização local desta conta? As sessões vinculadas deixarão de funcionar até que você selecione outra conta. Isso não encerra a sessão na OpenAI.",
        "confirm": "Confirmar remoção",
        "emptyAccounts": "Nenhuma conta adicionada ainda. Adicione uma conta e depois faça login nela.",
        "sessionAccount": "ChatGPT",
        "chooseAccount": "Escolha uma conta",
        "unconfigured": "Não conectado",
        "loading": "Carregando…",
        "busySession": "Não é possível trocar de conta enquanto esta sessão estiver ocupada.",
        "isolatedHint": "Para manter as contas isoladas, selecione “ChatGPT (session account)” (chatgpt-session) no seletor de modelos. Este controle nunca muda o modelo automaticamente.",
        "requestFailed": "A solicitação falhou. Tente novamente ou atualize.",
        "retry": "Tentar novamente",
        "subagentHint": "A seleção de conta não está disponível para subagentes.",
        "manageAccount": "Gerenciar conta",
        "setupHint": "1. Adicione as contas e entre nelas. 2. Escolha uma conta no chat. 3. Escolha um modelo em ChatGPT (session account).",
        "routeHint": "Usa os modelos de ChatGPT (session account). A versão legada do OpenAI Codex usa a conta compartilhada.",
        "accountDetails": "Nome e remoção",
        "inheritedAccount": "Conta da sessão pai",
        "remaining": "{n}% restante",
        "resetCountdown": "Redefinição em: {span}",
        "gptAccountsBlock": "Contas do ChatGPT",
        "otherProvidersBlock": "Outros provedores",
        "quotaStale": "Dados desatualizados",
        "quotaWeekly": "Limite semanal",
        "quotaFiveHour": "Limite de 5 horas",
        "resetLimit": "Redefinir limite",
        "resetRefresh": "Atualizar lista de redefinições",
        "resetLoading": "Carregando redefinições…",
        "resetEmpty": "Nenhuma redefinição disponível.",
        "resetError": "Não foi possível carregar as redefinições. Atualize para tentar novamente.",
        "resetExpires": "Expira em: {time}",
        "resetNoExpiry": "Prazo de validade não informado",
        "resetType": "Tipo de redefinição: {type}",
        "resetUnknownType": "Não especificado",
        "resetStepOne": "Aviso · 1 de 2",
        "resetStepTwo": "Aviso final · 2 de 2",
        "resetWarningOne": "Conta: {account}. {type}. Esta ação consome definitivamente uma redefinição. Não confunda com a contagem regressiva para a redefinição automática da cota.",
        "resetWarningTwo": "Conta: {account}. {type}. O uso desta redefinição não pode ser desfeito. Continue apenas se quiser usá-la agora.",
        "resetContinue": "Continuar para o aviso final",
        "resetSpend": "Sim, usar redefinição",
        "resetCancel": "Cancelar",
        "resetUnknown": "Não foi possível determinar o resultado. Não tente usar a redefinição novamente. Verifique a cota e atualize a lista de redefinições.",
        "resetDone": "Redefinição consumida. Atualização da cota solicitada.",
        "resetActionError": "A confirmação falhou. Cancele e atualize a lista.",
        "resetUpdated": "Lista atualizada: {time}",
        "resetFreshness": "Estado da atualização: {value}",
        "resetCodexType": "Redefinição completa dos limites de uso do Codex",
        "resetDescription": "Restaura os limites elegíveis do Codex (de 5 horas e semanal), sem alterar seu plano.",
        "resetWait": "Aguarde…",
        "resetNothing": "Os limites já foram restaurados. Não há nada para redefinir agora.",
        "resetNoCredit": "Esta redefinição não está mais disponível. Atualize a lista.",
        "resetAlready": "Esta redefinição já foi usada. Atualize a lista.",
        "resetCardTitle": "Redefinição completa",
        "resetCardsTitle": "Redefinições disponíveis",
        "resetCardExpiry": "Até {time}",
        "resetBusyError": "A conta está ocupada em uma sessão em andamento. Aguarde o fim da sessão e selecione a redefinição novamente.",
        "resetAuthError": "A autorização da conta expirou ou foi rejeitada. Autorize a conta novamente nas configurações do ChatGPT.",
        "resetCreditError": "Esta redefinição expirou ou não está mais disponível. Use ↻ acima para atualizar.",
        "resetConsentError": "A confirmação expirou ou a conta mudou. Selecione a redefinição novamente.",
        "resetOriginError": "A verificação de origem do DSH bloqueou a solicitação. Recarregue a página e, se o erro persistir, informe o código.",
        "resetNetworkError": "O serviço de redefinição está indisponível ou atingiu o limite de solicitações. Tente mais tarde.",
        "cardResetIn": "Redefinição em: {span}",
        "cardResetCount": "Redefinições: {n}",
        "cardResetCountHint": "Redefinições manuais disponíveis para os limites do Codex",
        "setupTitle": "Modelos dos subagentes",
        "setupReady": "Configuração concluída: as 11 rotas do ChatGPT estão permitidas.",
        "setupNeeded": "É preciso configurar.",
        "setupAction": "Configurar subagentes",
        "setupNewChats": "As permissões valem para todo o perfil. Subagentes em chatgpt-session herdam a conta da sessão pai. O modelo padrão não muda.",
        "setupConfirm": "Ativar a seleção de modelos e adicionar estas 11 rotas? Todas as outras permissões, incluindo openai-codex, permanecem inalteradas. Remova as rotas indesejadas nas configurações de subagentes.",
        "setupSaved": "Permissões salvas.",
        "setupUnavailable": "As configurações de subagentes não estão disponíveis. Verifique o plugin oficial Subagent e atualize o status.",
        "setupReadOnly": "As configurações são somente leitura.",
        "setupConflict": "As configurações foram alteradas ao mesmo tempo. Atualize o status e confirme novamente.",
        "setupFailed": "Não foi possível salvar as configurações. Atualize o status e confirme novamente.",
        "webSearchTitle": "Busca na web conforme o modelo",
        "webSearchCurrent": "Provedor nas configurações do DSH: {provider}",
        "webSearchNativeAuto": "Não definido nas configurações do DSH",
        "webSearchDeepSeek": "Quando o DSH usa a busca do DeepSeek, ela pode consumir a cota do DeepSeek ou gerar cobranças no DeepSeek, mesmo em um chat com o ChatGPT. Isso se aplica à busca, não às mensagens comuns.",
        "webSearchHint": "Este modo Auto não está selecionado. O consumo depende do provedor de busca na web que o DSH usa.",
        "webSearchOn": "Modo Auto ativado: a busca do ChatGPT usa a cota do ChatGPT; os outros modelos usam a busca nativa do DeepSeek.",
        "webSearchAction": "Ativar busca conforme o modelo",
        "webSearchConfirm": "Mudar o provedor de busca na web deste perfil para Auto: ChatGPT / DeepSeek? A busca do ChatGPT usará a cota do ChatGPT e os outros modelos usarão a busca nativa do DeepSeek. A obtenção do conteúdo de páginas não muda.",
        "webSearchUnavailable": "Configuração indisponível. Confira a lista de provedores de busca na web ou atualize o status.",
        "webSearchConflict": "As configurações mudaram desde a última leitura. Atualize e confirme novamente.",
        "webSearchSaveUnknown": "Não foi possível confirmar se a configuração foi salva. Atualize antes de tentar novamente.",
        "setupApply": "Aplicar configurações",
        "webSearchApply": "Ativar modo Auto",
        "adminMode": "Modo administrador",
        "adminModeError": "Não foi possível salvar o modo da interface.",
        "sectionAccount": "Conta",
        "sectionLimits": "Limites",
        "sectionEffort": "Esforço de raciocínio",
        "sectionModel": "Modelo",
        "pickerTitle": "Conta e modelo",
        "pickerSearch": "Buscar contas ou modelos",
        "pickerClose": "Fechar",
        "pickerQuota": "Usado",
        "pickerUnknown": "Cota indisponível",
        "pickerChoose": "Escolher modelo",
        "pickerOther": "Outros provedores",
        "pickerBusy": "Você pode mudar o modelo quando não houver atividade nesta sessão.",
        "pickerRefresh": "Atualizar cotas",
        "pickerPartial": "A conta foi alterada, mas a seleção do modelo falhou. Confira sua seleção antes de enviar.",
        "pickerNoResults": "Nenhum resultado",
        "pickerLoad": "Carregando modelos…",
        "pickerInstruction": "Escolha o esforço de raciocínio e clique em um modelo.",
        "pickerEmptyAccounts": "Adicione uma conta em Configurações → ChatGPT Link.",
        "pickerEmptyModels": "Nenhum modelo disponível. Use o botão de atualização no canto superior direito.",
        "activeAccount": "Em uso",
        "activeModel": "Atual",
        "pickerPreview": "Prévia",
        "pickerReasoning": "Raciocínio",
        "pickerApplyHint": "Clique em um modelo para aplicar sua seleção",
        "pickerTabOther": "Outros",
        "pickerNotApplied": "Ainda não aplicado",
        "defaultsLabel": "Padrão para novos chats",
        "defaultsTitle": "Salvar esta conta, o modelo atual do ChatGPT e o esforço de raciocínio apenas para novos chats",
        "defaultsLoading": "Carregando padrões para novos chats…",
        "defaultsError": "Padrões para novos chats indisponíveis. Feche e abra o painel novamente.",
        "defaultsUnavailable": "Selecione um modelo disponível do ChatGPT e uma conta configurada.",
        "catalogUnconfirmed": "Encontrado, mas com compatibilidade não confirmada",
        "recommendedModel": "modelo recomendado"
      }
    })

    // Activation and authorization status copy is registered in every supported language.
    for (const [lang, values] of Object.entries({
      ru: ['Активировать расширенный режим', 'Включает расширенные функции и переключатель в меню модели. Выключение режима в меню не отменяет эту настройку.', 'Требуется обновление авторизации. Обновите квоту; повторный вход обычно не нужен.', 'Временно не удалось обновить авторизацию. Повторите позже; входить заново пока не требуется.', 'Для обновления авторизации войдите в этот аккаунт снова.', 'Сервис квот отклонил запрос. Это ещё не означает, что нужно входить заново. Обновите позже.'],
      en: ['Activate advanced mode', 'Enables advanced features and the switch in the model menu. Turning the mode off in the menu does not revoke this setting.', 'Authorization needs refreshing. Refresh the quota; signing in again is usually unnecessary.', 'Authorization could not be refreshed temporarily. Try later; you do not need to sign in again yet.', 'Sign in to this account again to renew authorization.', 'The quota service rejected the request. This does not by itself require signing in again. Refresh later.'],
      zh: ['激活高级模式', '启用高级功能和模型菜单中的开关。在菜单中关闭模式不会取消此设置。', '需要更新授权。请刷新额度，通常无需重新登录。', '暂时无法更新授权，请稍后重试，目前无需重新登录。', '请重新登录此账号以更新授权。', '额度服务拒绝了请求，但这本身并不表示需要重新登录。请稍后刷新。'],
      ja: ['詳細モードを有効化', '詳細機能とモデルメニューのスイッチを有効にします。メニューでモードをオフにしても、この設定は解除されません。', '認証の更新が必要です。利用枠を更新してください。通常、再ログインは不要です。', '認証を一時的に更新できませんでした。後でお試しください。現時点では再ログインは不要です。', '認証を更新するには、このアカウントに再ログインしてください。', '利用枠サービスがリクエストを拒否しました。これだけでは再ログインが必要とは限りません。後で更新してください。'],
      es: ['Activar el modo avanzado', 'Activa las funciones avanzadas y el interruptor del menú de modelos. Desactivarlo en el menú no revoca este permiso.', 'Es necesario renovar la autorización. Actualiza la cuota; normalmente no hace falta volver a iniciar sesión.', 'No se pudo renovar la autorización temporalmente. Inténtalo más tarde; por ahora no necesitas volver a iniciar sesión.', 'Vuelve a iniciar sesión en esta cuenta para renovar la autorización.', 'El servicio de cuotas rechazó la solicitud. Esto no implica por sí solo que debas volver a iniciar sesión. Actualiza más tarde.'],
      fr: ['Activer le mode avancé', 'Active les fonctions avancées et le commutateur du menu des modèles. Désactiver le mode dans ce menu ne révoque pas ce réglage.', 'L’autorisation doit être renouvelée. Actualisez le quota ; une nouvelle connexion n’est généralement pas nécessaire.', 'Le renouvellement de l’autorisation a temporairement échoué. Réessayez plus tard ; une nouvelle connexion n’est pas encore nécessaire.', 'Reconnectez-vous à ce compte pour renouveler l’autorisation.', 'Le service des quotas a refusé la requête. Cela ne signifie pas à lui seul qu’une nouvelle connexion est nécessaire. Actualisez plus tard.'],
      de: ['Erweiterten Modus aktivieren', 'Aktiviert erweiterte Funktionen und den Schalter im Modellmenü. Das Ausschalten im Menü widerruft diese Einstellung nicht.', 'Die Autorisierung muss erneuert werden. Aktualisieren Sie das Kontingent; eine erneute Anmeldung ist normalerweise nicht nötig.', 'Die Autorisierung konnte vorübergehend nicht erneuert werden. Versuchen Sie es später erneut; eine erneute Anmeldung ist noch nicht nötig.', 'Melden Sie sich bei diesem Konto erneut an, um die Autorisierung zu erneuern.', 'Der Kontingentdienst hat die Anfrage abgelehnt. Dies allein erfordert keine erneute Anmeldung. Aktualisieren Sie später erneut.'],
      pt: ['Ativar modo avançado', 'Ativa os recursos avançados e o interruptor no menu de modelos. Desativar o modo no menu não revoga esta configuração.', 'A autorização precisa ser renovada. Atualize a cota; geralmente não é necessário entrar novamente.', 'Não foi possível renovar a autorização temporariamente. Tente mais tarde; ainda não é necessário entrar novamente.', 'Entre novamente nesta conta para renovar a autorização.', 'O serviço de cotas rejeitou a solicitação. Isso, por si só, não significa que você precisa entrar novamente. Atualize mais tarde.'],
    })) {
      const [advancedActivation, advancedActivationHint, stale, refreshFailed, reauthRequired, tokenRejected] = values
      Object.assign(copy[lang], { advancedActivation, advancedActivationHint, 'quota-token-stale': stale, 'quota-refresh-failed': refreshFailed, 'quota-reauth-required': reauthRequired, 'quota-token-rejected': tokenRejected })
    }

    for (const [lang, values] of Object.entries({
      ru: ['Глубокий анализ (Persistent)', 'Больше токенов', 'Включить Persistent для этого чата? Работа до 24 ч возможна только при запущенном DSH. Расход токенов может значительно вырасти.', 'Включить Ultra для этого чата? Модель может поручать задачи разрешённым субагентам и расходовать значительно больше токенов.', 'Включить', 'Перед сменой аккаунта выберите уровень от low до xhigh. Если включён Persistent, сначала выключите его.', 'Не удалось обновить каталог моделей. Новые режимы временно недоступны.'],
      en: ['Deep analysis (Persistent)', 'More tokens', 'Enable Persistent for this chat? Work can last up to 24 h only while DSH is running. Token usage may rise significantly.', 'Enable Ultra for this chat? The model may delegate to permitted subagents and use significantly more tokens.', 'Enable', 'Select low through xhigh before switching accounts. If Persistent is on, turn it off first.', 'Could not refresh the model catalog. New modes are temporarily unavailable.'],
      zh: ['深度分析 (Persistent)', '更多令牌', '为此会话启用 Persistent？仅在 DSH 运行时可持续工作最多 24 小时，令牌用量可能大幅增加。', '为此会话启用 Ultra？模型可将任务委派给获准的子代理，令牌用量可能大幅增加。', '启用', '切换账号前请选择 low 到 xhigh 之间的等级。如已开启 Persistent，请先关闭。', '无法刷新模型目录。新模式暂不可用。'],
      ja: ['深い分析 (Persistent)', 'トークン消費増', 'このチャットで Persistent を有効にしますか？DSH の起動中のみ最長 24 時間動作し、トークン消費量が大幅に増える場合があります。', 'このチャットで Ultra を有効にしますか？許可されたサブエージェントに作業を委任し、トークン消費量が大幅に増える場合があります。', '有効にする', 'アカウントを切り替える前に low から xhigh までのレベルを選択してください。Persistent がオンの場合は先にオフにします。', 'モデル一覧を更新できませんでした。新しいモードは一時的に利用できません。'],
      es: ['Análisis profundo (Persistent)', 'Más tokens', '¿Activar Persistent para este chat? Puede trabajar hasta 24 h solo mientras DSH esté en ejecución. El consumo de tokens puede aumentar mucho.', '¿Activar Ultra para este chat? El modelo puede delegar en subagentes autorizados y consumir muchos más tokens.', 'Activar', 'Elige un nivel entre low y xhigh antes de cambiar de cuenta. Si Persistent está activo, desactívalo primero.', 'No se pudo actualizar el catálogo de modelos. Los modos nuevos no están disponibles temporalmente.'],
      fr: ['Analyse approfondie (Persistent)', 'Plus de jetons', 'Activer Persistent pour cette discussion ? Le travail peut durer jusqu’à 24 h si DSH reste actif. La consommation de jetons peut fortement augmenter.', 'Activer Ultra pour cette discussion ? Le modèle peut déléguer aux sous-agents autorisés et consommer beaucoup plus de jetons.', 'Activer', 'Sélectionnez un niveau de low à xhigh avant de changer de compte. Si Persistent est actif, désactivez-le au préalable.', 'Impossible de mettre à jour le catalogue des modèles. Les nouveaux modes sont momentanément indisponibles.'],
      de: ['Tiefenanalyse (Persistent)', 'Mehr Token', 'Persistent für diesen Chat aktivieren? Die Arbeit kann bis zu 24 Stunden dauern, solange DSH läuft. Der Tokenverbrauch kann deutlich steigen.', 'Ultra für diesen Chat aktivieren? Das Modell kann Aufgaben an zugelassene Subagenten delegieren und deutlich mehr Token verbrauchen.', 'Aktivieren', 'Wählen Sie vor dem Kontowechsel eine Stufe von low bis xhigh. Wenn Persistent aktiv ist, schalten Sie es zuerst aus.', 'Der Modellkatalog konnte nicht aktualisiert werden. Neue Modi sind vorübergehend nicht verfügbar.'],
      pt: ['Análise profunda (Persistent)', 'Mais tokens', 'Ativar Persistent nesta conversa? Pode trabalhar por até 24 h apenas com o DSH em execução. O consumo de tokens pode aumentar muito.', 'Ativar Ultra nesta conversa? O modelo pode delegar tarefas aos subagentes autorizados e consumir muito mais tokens.', 'Ativar', 'Escolha um nível entre low e xhigh antes de trocar de conta. Se Persistent estiver ativo, desative-o primeiro.', 'Não foi possível atualizar o catálogo de modelos. Os novos modos estão temporariamente indisponíveis.'],
    })) {
      const [persistentLabel, effortCost, persistentWarning, ultraWarning, effortEnable, effortBeforeSwitch, catalogStale] = values
      Object.assign(copy[lang], { persistentLabel, effortCost, persistentWarning, ultraWarning, effortEnable, effortBeforeSwitch, catalogStale })
    }

    for (const [lang, values] of Object.entries({
      ru: ['Прикрепить аудио или видео', 'При выборе файл загрузится в DSH. При отправке через Astra звук и кадры получит OpenAI.', 'Выберите непустой файл MP3, WAV, OGG, M4A, MP4, MOV, WebM или MKV.', 'Аудио — до 100 МиБ, видео — до 512 МиБ.', 'Удалите предыдущее медиа из черновика или отправьте его отдельно.', 'Не удалось добавить файл в черновик. Откройте меню и повторите выбор.'],
      en: ['Attach audio or video', 'Selecting uploads the file to DSH. Sending with Astra shares audio and frames with OpenAI.', 'Choose a nonempty MP3, WAV, OGG, M4A, MP4, MOV, WebM or MKV file.', 'Audio: up to 100 MiB. Video: up to 512 MiB.', 'Remove the previous media attachment or send it separately.', 'Could not add the file to the draft. Reopen the menu and choose it again.'],
      zh: ['附加音频或视频', '选择后文件将上传到 DSH。通过 Astra 发送时，音频和画面将发送给 OpenAI。', '请选择非空的 MP3、WAV、OGG、M4A、MP4、MOV、WebM 或 MKV 文件。', '音频最大 100 MiB，视频最大 512 MiB。', '请先移除草稿中的媒体或单独发送。', '无法将文件添加到草稿。请重新打开菜单并选择文件。'],
      ja: ['音声または動画を添付', '選択時にファイルを DSH にアップロードし、Astra で送信時に音声と映像のフレームを OpenAI に送ります。', '空でない MP3、WAV、OGG、M4A、MP4、MOV、WebM、MKV ファイルを選択してください。', '音声は 100 MiB、動画は 512 MiB までです。', '下書きのメディアを削除するか、別々に送信してください。', 'ファイルを下書きに追加できません。メニューを開き直して選択してください。'],
      es: ['Adjuntar audio o vídeo', 'Al elegir el archivo se sube a DSH. Al enviar con Astra, OpenAI recibe el audio y los fotogramas.', 'Elige un archivo MP3, WAV, OGG, M4A, MP4, MOV, WebM o MKV no vacío.', 'Audio: hasta 100 MiB. Vídeo: hasta 512 MiB.', 'Quita el archivo multimedia anterior o envíalo por separado.', 'No se pudo añadir el archivo al borrador. Vuelve a abrir el menú y selecciónalo de nuevo.'],
      fr: ['Joindre un audio ou une vidéo', 'Le fichier est envoyé à DSH dès sa sélection. À l’envoi via Astra, OpenAI reçoit le son et les images.', 'Choisissez un fichier MP3, WAV, OGG, M4A, MP4, MOV, WebM ou MKV non vide.', 'Audio : 100 Mio maximum. Vidéo : 512 Mio maximum.', 'Retirez le média précédent ou envoyez-le séparément.', 'Impossible d’ajouter le fichier au brouillon. Rouvrez le menu et sélectionnez-le à nouveau.'],
      de: ['Audio oder Video anhängen', 'Die Auswahl lädt die Datei zu DSH hoch. Beim Senden mit Astra erhält OpenAI Ton und Einzelbilder.', 'Wähle eine nicht leere MP3-, WAV-, OGG-, M4A-, MP4-, MOV-, WebM- oder MKV-Datei.', 'Audio: bis 100 MiB. Video: bis 512 MiB.', 'Entferne den vorherigen Medienanhang oder sende ihn separat.', 'Datei konnte nicht zum Entwurf hinzugefügt werden. Öffne das Menü erneut und wähle sie noch einmal aus.'],
      pt: ['Anexar áudio ou vídeo', 'Ao selecionar o arquivo, ele é enviado ao DSH. Ao enviar com Astra, a OpenAI recebe o áudio e os quadros.', 'Escolha um arquivo MP3, WAV, OGG, M4A, MP4, MOV, WebM ou MKV não vazio.', 'Áudio: até 100 MiB. Vídeo: até 512 MiB.', 'Remova a mídia anterior ou envie-a separadamente.', 'Não foi possível adicionar o arquivo ao rascunho. Reabra o menu e selecione-o novamente.'],
    })) {
      const [mediaAttach, mediaHint, mediaInvalid, mediaSize, mediaDuplicate, mediaFailed] = values
      Object.assign(copy[lang], { mediaAttach, mediaHint, mediaInvalid, mediaSize, mediaDuplicate, mediaFailed })
    }
    for (const [lang, simpleEffortBeforeSwitch] of Object.entries({
      ru: 'Перед сменой аккаунта выберите уровень от low до xhigh.',
      en: 'Select low through xhigh before switching accounts.',
      zh: '切换账号前请选择 low 到 xhigh 之间的等级。',
      ja: 'アカウントを切り替える前に low から xhigh までのレベルを選択してください。',
      es: 'Elige un nivel entre low y xhigh antes de cambiar de cuenta.',
      fr: 'Sélectionnez un niveau de low à xhigh avant de changer de compte.',
      de: 'Wählen Sie vor dem Kontowechsel eine Stufe von low bis xhigh.',
      pt: 'Escolha um nível entre low e xhigh antes de trocar de conta.',
    })) copy[lang].simpleEffortBeforeSwitch = simpleEffortBeforeSwitch

    for (const [lang, [contextLabel, contextDefault, contextHint, contextBeforeSwitch]] of Object.entries({
      ru: ['Окно контекста', 'База', 'Большой контекст может быстрее расходовать лимит.', 'Перед сменой аккаунта нажмите текущую модель, чтобы вернуть стандартный контекст.'],
      en: ['Context window', 'Default', 'Longer contexts may use more quota.', 'Click the active model to restore its default context before switching accounts.'],
      zh: ['上下文窗口', '默认', '较长的上下文可能会消耗更多配额。', '切换账号前，点击当前模型恢复默认上下文。'],
      ja: ['コンテキスト長', '既定', '長いコンテキストは利用枠をより多く消費することがあります。', 'アカウントを切り替える前に現在のモデルを押して既定の長さに戻してください。'],
      es: ['Ventana de contexto', 'Normal', 'Un contexto más largo puede consumir más cuota.', 'Pulsa el modelo activo para restaurar el contexto predeterminado antes de cambiar de cuenta.'],
      fr: ['Fenêtre de contexte', 'Défaut', 'Un contexte plus long peut consommer plus de quota.', 'Avant de changer de compte, cliquez sur le modèle actif pour rétablir le contexte par défaut.'],
      de: ['Kontextfenster', 'Standard', 'Ein längerer Kontext kann mehr Kontingent verbrauchen.', 'Klicken Sie vor dem Kontowechsel auf das aktive Modell, um den Standardkontext wiederherzustellen.'],
      pt: ['Janela de contexto', 'Padrão', 'Um contexto maior pode consumir mais cota.', 'Clique no modelo ativo para restaurar o contexto padrão antes de trocar de conta.'],
    })) Object.assign(copy[lang], { contextLabel, contextDefault, contextHint, contextBeforeSwitch })

    for (const [lang, values] of Object.entries({
      ru: [
        'Вход сохранён', 'Вход проверен', 'Нужно войти снова', 'Проверка временно недоступна', 'Проверка отклонена', 'Запрос отклонён. Это не означает, что нужно входить заново.',
        'Проверить вход', 'Автопроверка через {n} с', 'Можно проверить через {n} с', 'Копировать диагностику', 'Скопировано', 'Не удалось скопировать. Проверьте доступ к буферу обмена.',
        'Аккаунт занят. Дождитесь завершения запросов и повторите действие.', 'Завершите или отмените текущий вход, затем повторите действие.',
        'Не удалось прочитать данные входа. Повторите проверку.', 'Не удалось удалить данные входа. Проверьте доступ к хранилищу DSH.', 'Не удалось сохранить данные входа. Проверьте доступ к хранилищу DSH.',
        'Повторный вход не удался. Предыдущий вход сохранён.', 'Время ожидания истекло. Проверьте состояние перед повтором.',
      ],
      en: [
        'Sign-in saved', 'Sign-in verified', 'Sign in again', 'Check temporarily unavailable', 'Check rejected', 'The request was rejected. This alone does not mean you need to sign in again.',
        'Check sign-in', 'Automatic check in {n}s', 'Check again in {n}s', 'Copy diagnostics', 'Copied', 'Copy failed. Check clipboard access.',
        'Account busy. Wait for requests to finish and try again.', 'Finish or cancel the current sign-in, then try again.',
        'Could not read the saved sign-in. Try checking again.', 'Could not remove the saved sign-in. Check access to DSH storage.', 'Could not save the sign-in. Check access to DSH storage.',
        'Sign-in failed. The previous sign-in is still saved.', 'Request timed out. Check the current state before trying again.',
      ],
      zh: [
        '已保存登录信息', '登录已验证', '需要重新登录', '暂时无法检查', '检查请求被拒绝', '请求被拒绝，但这本身并不表示需要重新登录。',
        '检查登录状态', '{n} 秒后自动检查', '{n} 秒后可再次检查', '复制诊断信息', '已复制', '复制失败，请检查剪贴板权限。',
        '账号正忙，请等待请求完成后重试。', '请完成或取消当前登录，然后重试。',
        '无法读取登录信息，请重新检查。', '无法删除登录信息，请检查 DSH 存储权限。', '无法保存登录信息，请检查 DSH 存储权限。',
        '重新登录失败，原登录信息仍保留。', '请求超时，请先确认当前状态再重试。',
      ],
      ja: [
        'ログイン情報を保存済み', 'ログイン確認済み', '再ログインが必要です', '一時的に確認できません', '確認が拒否されました', 'リクエストが拒否されましたが、再ログインが必要とは限りません。',
        'ログインを確認', '{n} 秒後に自動確認', '{n} 秒後に再確認できます', '診断情報をコピー', 'コピーしました', 'コピーできませんでした。クリップボードの権限を確認してください。',
        '使用中です。リクエストが完了してから再試行してください。', '現在のログインを完了またはキャンセルしてから再試行してください。',
        'ログイン情報を読み取れません。再確認してください。', 'ログイン情報を削除できません。DSH のストレージ権限を確認してください。', 'ログイン情報を保存できません。DSH のストレージ権限を確認してください。',
        '再ログインに失敗しました。以前のログイン情報は残っています。', 'タイムアウトしました。再試行する前に現在の状態を確認してください。',
      ],
      es: [
        'Sesión guardada', 'Sesión verificada', 'Vuelve a iniciar sesión', 'Verificación no disponible temporalmente', 'Verificación rechazada', 'Se rechazó la solicitud. Esto no implica que debas volver a iniciar sesión.',
        'Verificar sesión', 'Verificación automática en {n} s', 'Podrás verificar en {n} s', 'Copiar diagnóstico', 'Copiado', 'No se pudo copiar. Comprueba el acceso al portapapeles.',
        'Cuenta ocupada. Espera a que terminen las solicitudes y vuelve a intentarlo.', 'Completa o cancela el inicio de sesión actual y vuelve a intentarlo.',
        'No se pudo leer la sesión. Vuelve a verificarla.', 'No se pudo eliminar la sesión. Comprueba el acceso al almacenamiento de DSH.', 'No se pudo guardar la sesión. Comprueba el acceso al almacenamiento de DSH.',
        'No se pudo volver a iniciar sesión. Se conserva la sesión anterior.', 'Tiempo de espera agotado. Comprueba el estado antes de reintentar.',
      ],
      fr: [
        'Connexion enregistrée', 'Connexion vérifiée', 'Reconnexion nécessaire', 'Vérification temporairement indisponible', 'Vérification refusée', 'La requête a été refusée. Cela ne signifie pas que vous devez vous reconnecter.',
        'Vérifier la connexion', 'Vérification automatique dans {n} s', 'Vérification possible dans {n} s', 'Copier le diagnostic', 'Copié', 'Échec de la copie. Vérifiez l’accès au presse-papiers.',
        'Compte occupé. Attendez la fin des requêtes et réessayez.', 'Terminez ou annulez la connexion en cours, puis réessayez.',
        'Impossible de lire la connexion enregistrée. Réessayez.', 'Impossible de supprimer la connexion. Vérifiez l’accès au stockage DSH.', 'Impossible d’enregistrer la connexion. Vérifiez l’accès au stockage DSH.',
        'La reconnexion a échoué. Les données précédentes ont été conservées.', 'Délai dépassé. Vérifiez l’état avant de réessayer.',
      ],
      de: [
        'Anmeldung gespeichert', 'Anmeldung geprüft', 'Erneute Anmeldung nötig', 'Prüfung vorübergehend nicht möglich', 'Prüfung abgelehnt', 'Die Anfrage wurde abgelehnt. Eine erneute Anmeldung ist deshalb nicht unbedingt nötig.',
        'Anmeldung prüfen', 'Automatische Prüfung in {n} s', 'Erneute Prüfung in {n} s möglich', 'Diagnose kopieren', 'Kopiert', 'Kopieren fehlgeschlagen. Zugriff auf die Zwischenablage prüfen.',
        'Konto belegt. Warten Sie, bis die Anfragen abgeschlossen sind, und versuchen Sie es erneut.', 'Schließen Sie die laufende Anmeldung ab oder brechen Sie sie ab. Versuchen Sie es dann erneut.',
        'Anmeldung konnte nicht gelesen werden. Erneut prüfen.', 'Anmeldung konnte nicht gelöscht werden. Zugriff auf den DSH-Speicher prüfen.', 'Anmeldung konnte nicht gespeichert werden. Zugriff auf den DSH-Speicher prüfen.',
        'Erneute Anmeldung fehlgeschlagen. Die bisherige Anmeldung bleibt gespeichert.', 'Zeitüberschreitung. Prüfen Sie vor dem nächsten Versuch den Status.',
      ],
      pt: [
        'Login salvo', 'Login verificado', 'Entre novamente', 'Verificação temporariamente indisponível', 'Verificação recusada', 'A solicitação foi recusada. Isso não significa que seja preciso entrar novamente.',
        'Verificar login', 'Verificação automática em {n} s', 'Verificação disponível em {n} s', 'Copiar diagnóstico', 'Copiado', 'Falha ao copiar. Verifique o acesso à área de transferência.',
        'Conta ocupada. Aguarde o fim das solicitações e tente novamente.', 'Conclua ou cancele o login atual e tente novamente.',
        'Falha ao ler o login salvo. Verifique novamente.', 'Falha ao remover o login. Verifique o acesso ao armazenamento do DSH.', 'Falha ao salvar o login. Verifique o acesso ao armazenamento do DSH.',
        'Falha ao entrar novamente. O login anterior foi mantido.', 'Tempo esgotado. Verifique o estado antes de tentar novamente.',
      ],
    })) {
      const [authSaved, authVerified, authRequired, checkUnavailable, checkRejected, checkRejectedHint, checkAccess, checkIn, manualCheckIn,
        copyDiagnostic, copied, copyFailed, ACCOUNT_BUSY, LOGIN_IN_PROGRESS, CREDENTIAL_READ_FAILED, CREDENTIAL_DELETE_FAILED, CREDENTIAL_WRITE_FAILED, reloginFailed, REQUEST_TIMEOUT] = values
      Object.assign(copy[lang], { authSaved, authVerified, authRequired, checkUnavailable, checkRejected, checkRejectedHint, checkAccess, checkIn, manualCheckIn,
        copyDiagnostic, copied, copyFailed, ACCOUNT_BUSY, LOGIN_IN_PROGRESS, CREDENTIAL_READ_FAILED, CREDENTIAL_DELETE_FAILED, CREDENTIAL_WRITE_FAILED, reloginFailed, REQUEST_TIMEOUT })
    }

    for (const [lang, labels] of Object.entries({
      ru: ['Проверка не удалась', 'Проверьте выбранный аккаунт и повторите проверку.', 'Обновление входа', 'Квота', 'Хранилище DSH',
        'Истекло время ожидания', 'Ошибка сети', 'Ошибка чтения', 'Ошибка записи', 'Некорректные данные', 'Данные отсутствуют', 'Доступ отозван', 'Данные входа изменились', 'Неизвестная ошибка', 'Запрос заблокирован'],
      en: ['Check failed', 'Confirm the selected account and check again.', 'Sign-in refresh', 'Quota', 'DSH storage',
        'Timed out', 'Network error', 'Read failed', 'Write failed', 'Invalid data', 'Missing data', 'Access revoked', 'Sign-in data changed', 'Unknown error', 'Request blocked'],
      zh: ['检查失败', '请确认所选账号并重新检查。', '更新登录信息', '额度', 'DSH 存储',
        '超时', '网络错误', '读取失败', '写入失败', '数据无效', '缺少数据', '访问权限已撤销', '登录信息已更改', '未知错误', '请求被拦截'],
      ja: ['確認に失敗しました', '選択したアカウントを確認してから再試行してください。', '認証更新', '利用枠', 'DSH ストレージ',
        'タイムアウト', 'ネットワークエラー', '読み取り失敗', '書き込み失敗', '無効なデータ', 'データなし', 'アクセス権の取り消し', 'ログイン情報が変更されました', '不明なエラー', 'リクエストがブロックされました'],
      es: ['Verificación fallida', 'Confirma la cuenta seleccionada y vuelve a verificarla.', 'Renovación de sesión', 'Cuota', 'Almacenamiento de DSH',
        'Tiempo agotado', 'Error de red', 'Error de lectura', 'Error de escritura', 'Datos no válidos', 'Faltan datos', 'Acceso revocado', 'Los datos de sesión han cambiado', 'Error desconocido', 'Solicitud bloqueada'],
      fr: ['Échec de la vérification', 'Confirmez le compte sélectionné et réessayez.', 'Renouvellement de la connexion', 'Quota', 'Stockage DSH',
        'Délai dépassé', 'Erreur réseau', 'Échec de lecture', 'Échec d’écriture', 'Données invalides', 'Données manquantes', 'Accès révoqué', 'Identifiants modifiés', 'Erreur inconnue', 'Requête bloquée'],
      de: ['Prüfung fehlgeschlagen', 'Kontrollieren Sie das ausgewählte Konto und prüfen Sie es erneut.', 'Anmeldung erneuern', 'Kontingent', 'DSH-Speicher',
        'Zeitüberschreitung', 'Netzwerkfehler', 'Lesefehler', 'Schreibfehler', 'Ungültige Daten', 'Fehlende Daten', 'Zugriff widerrufen', 'Anmeldedaten geändert', 'Unbekannter Fehler', 'Anfrage blockiert'],
      pt: ['Falha na verificação', 'Confirme a conta selecionada e verifique novamente.', 'Renovação do login', 'Cota', 'Armazenamento do DSH',
        'Tempo esgotado', 'Erro de rede', 'Falha de leitura', 'Falha de gravação', 'Dados inválidos', 'Dados ausentes', 'Acesso revogado', 'Dados de login alterados', 'Erro desconhecido', 'Solicitação bloqueada'],
    })) {
      const keys = ['checkFailed', 'checkFailedHint', 'stage-refresh', 'stage-usage', 'stage-credentials', 'reason-timeout', 'reason-network', 'reason-read',
        'reason-write', 'reason-invalid', 'reason-missing', 'reason-revoked', 'reason-changed', 'reason-unknown', 'reason-blocked']
      keys.forEach((key, index) => { copy[lang][key] = labels[index] })
      copy[lang]['reason-http'] = 'HTTP'
    }

    for (const [lang, value] of Object.entries({
      ru: 'Метка поиска для LLM Gateway', en: 'LLM Gateway search slot', zh: 'LLM Gateway 搜索槽位',
      ja: 'LLM Gateway 検索スロット', es: 'Ranura de búsqueda de LLM Gateway', fr: 'Emplacement de recherche LLM Gateway',
      de: 'Suchslot für LLM Gateway', pt: 'Slot de pesquisa do LLM Gateway',
    })) copy[lang].gatewaySearchSlot = value

    for (const [lang, labels] of Object.entries({
      ru: ['Совместная работа агентов', 'Вкл.', 'Выкл.', 'Команда в этом чате', 'Включать команду в новых чатах', 'Агенты распределяют работу на общей доске задач. Это может увеличить расход токенов.', 'Отключить команду в этом чате? Агенты потеряют доступ к общим задачам. Повторное использование кэша может снизиться, а расходы — вырасти.', 'Отключить', 'Не удалось подтвердить сохранение. Проверьте состояние перед повторной попыткой.'],
      en: ['Agent teamwork', 'On', 'Off', 'Teamwork in this chat', 'Enable teamwork in new chats', 'Agents coordinate on a shared task board. This can use more tokens.', 'Disable teamwork in this chat? Agents will lose access to shared tasks. Cache reuse may drop and costs may rise.', 'Disable', 'Save not confirmed. Check the current state before retrying.'],
      zh: ['智能体团队协作', '已开启', '已关闭', '本会话的团队协作', '新会话默认开启团队协作', '智能体通过共享任务板协作，可能消耗更多令牌。', '关闭本会话的协作？智能体将无法使用共享任务，缓存复用率可能降低，费用可能增加。', '确认关闭', '无法确认保存结果，请检查当前状态后再重试。'],
      ja: ['エージェント連携', 'オン', 'オフ', 'このチャットで連携', '新しいチャットで連携を有効にする', '共有タスクボードで作業を分担します。トークン使用量が増えることがあります。', 'このチャットの連携を無効にしますか？共有タスクが使用できなくなり、キャッシュ再利用率が下がって費用が増える場合があります。', '無効にする', '保存を確認できませんでした。再試行の前に現在の状態をご確認ください。'],
      es: ['Colaboración entre agentes', 'Sí', 'No', 'Colaboración en este chat', 'Activar colaboración en chats nuevos', 'Los agentes coordinan tareas en un tablero común. Esto puede consumir más tokens.', '¿Desactivar la colaboración en este chat? Los agentes perderán el acceso a las tareas compartidas. Puede reducirse la reutilización de la caché y aumentar el coste.', 'Desactivar', 'No se pudo confirmar el guardado. Comprueba el estado antes de reintentar.'],
      fr: ['Collaboration entre agents', 'Activée', 'Désactivée', 'Collaboration dans cette discussion', 'Activer la collaboration dans les nouvelles discussions', 'Les agents partagent un tableau de tâches. Cela peut consommer plus de jetons.', 'Désactiver la collaboration ici ? Les agents perdront l’accès aux tâches partagées. Le cache risque d’être moins réutilisé et les coûts peuvent augmenter.', 'Désactiver', 'Enregistrement non confirmé. Vérifiez l’état avant de réessayer.'],
      de: ['Agentenzusammenarbeit', 'Ein', 'Aus', 'Teammodus in diesem Chat', 'Teammodus für neue Chats aktivieren', 'Agenten nutzen ein gemeinsames Aufgabenboard. Dabei können mehr Tokens verbraucht werden.', 'Zusammenarbeit in diesem Chat deaktivieren? Agenten verlieren den Zugriff auf gemeinsame Aufgaben. Die Cache-Nutzung kann sinken und die Kosten können steigen.', 'Deaktivieren', 'Speicherung nicht bestätigt. Bitte vor einem erneuten Versuch den Status prüfen.'],
      pt: ['Colaboração entre agentes', 'Ativa', 'Inativa', 'Colaboração nesta conversa', 'Ativar colaboração em novas conversas', 'Os agentes usam um quadro de tarefas compartilhado. Isso pode consumir mais tokens.', 'Desativar a colaboração nesta conversa? Os agentes perderão acesso às tarefas compartilhadas. O reaproveitamento do cache pode cair e os custos podem aumentar.', 'Desativar', 'Não foi possível confirmar a gravação. Verifique o estado antes de tentar novamente.'],
    })) {
      const keys = ['teamTitle', 'teamOn', 'teamOff', 'teamHere', 'teamFuture', 'teamHint', 'teamWarning', 'teamDisable', 'teamFailed']
      keys.forEach((key, index) => { copy[lang][key] = labels[index] })
    }

    for (const [lang, value] of Object.entries({
      ru: 'Вспомогательная модель DSH: авто. Для заголовков и отчётов DSH может отправлять данные чата в DeepSeek и расходовать его лимит независимо от веб-поиска. Проверьте раздел «Модели» и настройки отдельных плагинов.',
      en: 'DSH auxiliary model: automatic. Titles and reports may send chat data to DeepSeek and use its quota independently of web search. Check Models and individual plugin settings.',
      zh: 'DSH 辅助模型：自动。标题和报告可能会将聊天数据发送至 DeepSeek 并消耗其额度，与网页搜索无关。请检查模型和各插件的设置。',
      ja: 'DSH 補助モデル：自動。ウェブ検索とは別に、タイトルやレポートの生成時にチャット内容が DeepSeek に送られ、利用枠を消費することがあります。モデルと各プラグインの設定をご確認ください。',
      es: 'Modelo auxiliar de DSH: automático. Los títulos e informes pueden enviar datos del chat a DeepSeek y consumir su cuota al margen de la búsqueda web. Revisa Modelos y los ajustes de cada complemento.',
      fr: 'Modèle auxiliaire DSH : automatique. Les titres et rapports peuvent envoyer des données de discussion à DeepSeek et utiliser son quota, indépendamment de la recherche web. Vérifiez Modèles et les paramètres des extensions.',
      de: 'DSH-Hilfsmodell: automatisch. Titel und Berichte können unabhängig von der Websuche Chatdaten an DeepSeek senden und dessen Kontingent nutzen. Prüfe Modelle und die jeweiligen Plugin-Einstellungen.',
      pt: 'Modelo auxiliar do DSH: automático. Títulos e relatórios podem enviar dados da conversa ao DeepSeek e consumir sua cota independentemente da pesquisa na web. Confira Modelos e as configurações de cada plugin.',
    })) copy[lang].auxiliaryAuto = value

    // Selection feedback is shared by all DSH languages.
    for (const [lang, values] of Object.entries({
      ru: ['Расширенный режим', 'Добавьте аккаунт ChatGPT и войдите в него.', 'Аккаунт подключён. Новые чаты используют настройки по умолчанию, если они включены. В открытом чате при необходимости выберите аккаунт и модель.', 'Выберите аккаунт для этого чата.', 'Аккаунт для ChatGPT сохранён. Текущая модель не изменилась.', 'Текущая модель не подтверждена для этого аккаунта. Привязка не изменена. Выберите доступную модель.', 'Не удалось подтвердить привязку аккаунта. Проверьте текущий выбор.'],
      en: ['Advanced mode', 'Add a ChatGPT account and sign in.', 'Account connected. Newly created chats use defaults if enabled. In an open chat, choose an account and model if needed.', 'Choose an account for this chat.', 'ChatGPT account saved. The current model did not change.', 'The current model is not confirmed for this account. The binding did not change. Choose an available model.', 'Could not confirm the account binding. Check the current selection.'],
      zh: ['高级模式', '添加 ChatGPT 账号并登录。', '账号已连接。如果已启用默认设置，新建会话将使用默认设置。已打开的会话可按需选择账号和模型。', '请为此会话选择一个账号。', '已保存 ChatGPT 账号，当前模型未更改。', '此账号尚未确认支持当前模型，账号绑定未更改。请选择可用的模型。', '无法确认账号绑定。请检查当前选择。'],
      ja: ['詳細モード', 'ChatGPT アカウントを追加してログインしてください。', 'アカウントを接続しました。既定値が有効なら新規チャットに適用されます。開いているチャットでは必要に応じてアカウントとモデルを選択してください。', 'このチャットのアカウントを選択してください。', 'ChatGPT アカウントを保存しました。現在のモデルは変更していません。', 'このアカウントでは現在のモデルの利用可否を確認できません。アカウントの紐付けは変更していません。利用できるモデルを選択してください。', 'アカウントの紐付けを確認できません。現在の選択を確認してください。'],
      es: ['Modo avanzado', 'Añade una cuenta de ChatGPT e inicia sesión.', 'Cuenta conectada. Los chats nuevos usan los valores predeterminados si están habilitados. En un chat abierto, elige una cuenta y un modelo si es necesario.', 'Elige una cuenta para este chat.', 'Cuenta de ChatGPT guardada. El modelo actual no cambió.', 'El modelo actual no está confirmado para esta cuenta. La vinculación no cambió. Elige un modelo disponible.', 'No se pudo confirmar la vinculación. Revisa la selección actual.'],
      fr: ['Mode avancé', 'Ajoutez un compte ChatGPT et connectez-vous.', 'Compte connecté. Les nouvelles discussions utilisent les réglages par défaut s’ils sont activés. Dans une discussion déjà ouverte, choisissez un compte et un modèle au besoin.', 'Choisissez un compte pour cette discussion.', 'Compte ChatGPT enregistré. Le modèle actuel n’a pas changé.', 'Le modèle actuel n’est pas confirmé pour ce compte. Le compte associé n’a pas changé. Choisissez un modèle disponible.', 'Impossible de confirmer le compte associé. Vérifiez la sélection actuelle.'],
      de: ['Erweiterter Modus', 'Fügen Sie ein ChatGPT-Konto hinzu und melden Sie sich an.', 'Konto verbunden. Neue Chats nutzen die Standardeinstellungen, sofern sie aktiviert sind. Wählen Sie in einem offenen Chat bei Bedarf Konto und Modell.', 'Wählen Sie ein Konto für diesen Chat.', 'ChatGPT-Konto gespeichert. Das aktuelle Modell wurde nicht geändert.', 'Das aktuelle Modell ist für dieses Konto nicht bestätigt. Die Kontoverknüpfung wurde nicht geändert. Wählen Sie ein verfügbares Modell.', 'Die Kontoverknüpfung konnte nicht bestätigt werden. Prüfen Sie die aktuelle Auswahl.'],
      pt: ['Modo avançado', 'Adicione uma conta do ChatGPT e entre nela.', 'Conta conectada. Novos chats usam os padrões se estiverem ativados. Em um chat aberto, escolha conta e modelo se necessário.', 'Escolha uma conta para este chat.', 'Conta do ChatGPT salva. O modelo atual não mudou.', 'O modelo atual não foi confirmado para esta conta. O vínculo não mudou. Escolha um modelo disponível.', 'Não foi possível confirmar o vínculo da conta. Confira a seleção atual.'],
    })) {
      const [adminMode, setupHint, setupConnected, pickerBindFirst, pickerBindingSaved, pickerChooseCompatible, pickerBindingUnknown] = values
      Object.assign(copy[lang], { adminMode, setupHint, setupConnected, pickerBindFirst, pickerBindingSaved, pickerChooseCompatible, pickerBindingUnknown })
    }

    return {
      inject: ['slots', 'locale', 'modelDirectories', 'remote'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, copy), 'dsh-gpt-link: locale')
        const t = ctx.locale.bind(NS)
        const media = mediaCommand(t)
        const teams = teamBridge(ctx)
        ctx.inject(['commandUi'], child => {
          child.effect(() => child.commandUi.register(media.command), 'chatgpt: Astra media in composer menu')
        })
        ctx.effect(() => {
          const controller = new AbortController()
          request('api/chatgpt-accounts', undefined, controller.signal).then(snapshot => {
            if (controller.signal.aborted || !Array.isArray(snapshot?.accounts)) return
            for (const account of snapshot.accounts) if (account?.configured && typeof account.id === 'string') refreshCatalog(account.id)
          }).catch(() => {})
          return () => {
            controller.abort()
            for (const pending of catalogRequests.values()) pending.abort()
            catalogRequests.clear()
            catalogCache.clear()
          }
        }, 'dsh-gpt-link: warm model catalog')
        // Navigation keeps the host's own icon; do not mutate other slots' DOM.
        // Do not filter another provider's DOM or auto-select a model/account.
        ctx.slots.inject('conversation.input.model', () => ctx.slots.register({
          name: 'conversation.input.model', priority: -100, locale: NS,
        }, props => h(UnifiedPicker, { ...props, t, directory: ctx.modelDirectories.directoryFor(props.sessionId),
          media, teams, getDraftService: () => mediaDraftService(ctx) })))
        // Cordis 4.3 aliases dotted names to colon names, so both injections
        // can fire. Mount exactly once and keep the picker independent of RPCs.
        function mountSettings(scope, webKey) {
          let readWebProviders
          scope.inject([webKey], child => {
            const read = () => child.remote.web.listProviders()
            child.effect(() => {
              readWebProviders = read
              return () => { if (readWebProviders === read) readWebProviders = undefined }
            }, 'chatgpt: web search provider discovery')
          })
          const remote = settingsView(scope.remote.settings, { listProviders: () => readWebProviders?.() })
          scope.slots.inject('settings.section', () => scope.slots.register({
            name: 'settings.section', id: 'codex-link', order: 40, label: () => t('nav'), locale: NS,
          }, function GptLinkSettings() { return h(GptLinkSection, { t, remote }) }))
        }
        ctx.inject(['remote:settings'], child => mountSettings(child, 'remote:web'))
        ctx.inject(['remote.settings'], child => {
          if (!child.get('remote:settings')) mountSettings(child, 'remote.web')
        })
      },
    }
  },
})
