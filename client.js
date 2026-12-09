/**
 * VoxCPM speech — Web page.
 *
 * One sidebar entry and one panel. The Host half owns the CLI and the model;
 * this page only posts text to `/voxcpm/api/synthesize` and plays the WAV the
 * Host streams back from `/voxcpm/api/audio`. Nothing about the model or the
 * Python runtime is duplicated here.
 */
window.__ModuleLoader__.load({
  id: 'dsh-voxcpm',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'dsh-voxcpm'
    const PANEL_ID = 'dsh-voxcpm'
    const STATUS_PATH = '/voxcpm/api/status'
    const SYNTHESIZE_PATH = '/voxcpm/api/synthesize'
    const REVEAL_PATH = '/voxcpm/api/reveal'
    const CHECK_PATH = '/voxcpm/api/check'

    const zh = {
      panel: 'VoxCPM 语音',
      title: 'VoxCPM 语音',
      subtitle: '本地 2B 语音合成 · 离线运行',
      status: {
        checking: '正在检查运行环境…',
        ready: 'CLI 就绪',
        missing: 'CLI 未找到',
        model: '模型已就绪',
        noModel: '模型未找到',
        failed: '无法读取运行状态：{message}',
      },
      form: {
        text: '文本',
        textPlaceholder: '输入要合成的文字，例如：你好，这是 VoxCPM 在本机合成的语音。',
        control: '音色控制（可选）',
        controlPlaceholder: '例如：年轻女声，温暖温柔，略带微笑',
        advanced: '高级参数',
        seed: '随机种子',
        steps: '推理步数',
        cfg: 'CFG',
        normalize: '文本归一化',
        submit: '合成语音',
        submitting: '合成中…',
        hint: '音频会保存到 ~/Downloads/VoxCPM，并在这里直接播放。',
      },
      result: {
        title: '合成结果',
        reveal: '在 Finder 中显示',
        duration: '{seconds}s',
        size: '{size}',
        path: '{path}',
      },
      history: {
        title: '最近生成',
        empty: '还没有生成记录。',
        play: '播放',
      },
      actions: {
        check: '检查更新',
        refresh: '刷新状态',
      },
      error: { prefix: '出错了' },
      update: {
        checking: '正在检查更新…',
        latest: '已是最新版本',
        outdated: '有新版本可用',
        ahead: '当前版本高于线上',
        development: '开发版本',
        commits: 'main 有新提交',
        unknown: '无法比较版本',
        failed: '检查更新失败：{message}',
      },
      boundary: {
        message: '面板渲染出错。',
        retry: '重试',
        details: '详情',
      },
    }

    const en = {
      panel: 'VoxCPM speech',
      title: 'VoxCPM speech',
      subtitle: 'Local 2B speech synthesis · runs offline',
      status: {
        checking: 'Checking the local runtime…',
        ready: 'CLI ready',
        missing: 'CLI not found',
        model: 'Model ready',
        noModel: 'Model not found',
        failed: 'Cannot read runtime status: {message}',
      },
      form: {
        text: 'Text',
        textPlaceholder: 'Type what to say, e.g. “Hello from VoxCPM on this Mac.”',
        control: 'Voice style (optional)',
        controlPlaceholder: 'e.g. young female voice, warm and gentle, slightly smiling',
        advanced: 'Advanced',
        seed: 'Seed',
        steps: 'Steps',
        cfg: 'CFG',
        normalize: 'Text normalization',
        submit: 'Synthesize',
        submitting: 'Synthesizing…',
        hint: 'Audio is saved to ~/Downloads/VoxCPM and plays here.',
      },
      result: {
        title: 'Result',
        reveal: 'Reveal in Finder',
        duration: '{seconds}s',
        size: '{size}',
        path: '{path}',
      },
      history: {
        title: 'Recent',
        empty: 'Nothing generated yet.',
        play: 'Play',
      },
      actions: {
        check: 'Check for updates',
        refresh: 'Refresh status',
      },
      error: { prefix: 'Something went wrong' },
      update: {
        checking: 'Checking for updates…',
        latest: 'Already up to date',
        outdated: 'A newer version is available',
        ahead: 'This build is newer than the latest release',
        development: 'Development build',
        commits: 'main has newer commits',
        unknown: 'Cannot compare versions',
        failed: 'Update check failed: {message}',
      },
      boundary: {
        message: 'The panel failed to render.',
        retry: 'Retry',
        details: 'Details',
      },
    }

    const CSS = `
.vx-page{display:flex;flex-direction:column;height:100%;min-height:0;color:var(--dsw-alias-label-primary)}
.vx-scroll{flex:1;min-height:0;overflow:auto}
.vx-content{max-width:760px;margin:0 auto;padding:28px 24px 48px}
.vx-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:18px}
.vx-head h1{margin:0;font-size:20px;line-height:28px;font-weight:500}
.vx-sub{margin:6px 0 0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}
.vx-chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
.vx-chip{display:inline-flex;align-items:center;gap:6px;font-size:11px;line-height:18px;color:var(--dsw-alias-label-secondary);border:.5px solid var(--dsw-alias-border-l1);border-radius:999px;padding:2px 10px}
.vx-dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-success-primary);flex:none}
.vx-dot[data-ok='false']{background:var(--dsw-alias-state-error-primary)}
.vx-card{border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-1);padding:16px;margin-bottom:16px}
.vx-label{display:block;font-size:12px;font-weight:500;line-height:18px;color:var(--dsw-alias-label-secondary);margin-bottom:6px}
.vx-textarea,.vx-input{box-sizing:border-box;width:100%;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:20px;padding:8px 10px;outline:none}
.vx-textarea{min-height:132px;resize:vertical}
.vx-textarea:focus,.vx-input:focus{border-color:var(--dsw-alias-state-business-primary)}
.vx-row2{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:14px}
.vx-actions{display:flex;align-items:center;gap:8px}
.vx-primary{height:32px;padding:0 14px;border:0;border-radius:var(--dsw-radius-md);background:var(--dsw-alias-state-business-primary);color:var(--dsw-static-neutral-00);font-size:13px;font-weight:500;cursor:pointer}
.vx-primary:disabled{opacity:.5;cursor:default}
.vx-secondary{height:32px;padding:0 12px;border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:transparent;color:var(--dsw-alias-label-primary);font-size:13px;cursor:pointer}
.vx-secondary:disabled{opacity:.5;cursor:default}
.vx-link{border:0;background:transparent;color:var(--dsw-alias-link);font:inherit;font-size:12px;cursor:pointer;padding:2px 4px;border-radius:var(--dsw-radius-sm)}
.vx-link:hover{background:var(--dsw-alias-interactive-bg-hover)}
.vx-hint{margin:10px 0 0;font-size:11px;line-height:18px;color:var(--dsw-alias-label-tertiary)}
.vx-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:12px}
.vx-check{display:flex;align-items:center;gap:8px;margin-top:12px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.vx-check input{accent-color:var(--dsw-alias-state-business-primary)}
.vx-error{margin:12px 0 0;font-size:12px;line-height:18px;color:var(--dsw-alias-state-error-primary);white-space:pre-wrap}
.vx-note{margin:12px 0 0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
.vx-audio{display:block;width:100%;margin-top:10px}
.vx-meta{display:flex;flex-wrap:wrap;gap:12px;margin-top:8px;font-size:11px;line-height:18px;color:var(--dsw-alias-label-tertiary)}
.vx-meta code{font-family:var(--ds-font-family-code);font-size:11px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.vx-history{margin-top:4px}
.vx-history h2{margin:0 0 8px;font-size:13px;line-height:20px;font-weight:500}
.vx-history-row{display:flex;align-items:center;gap:10px;padding:7px 0;border-top:.5px solid var(--dsw-alias-border-l1);min-width:0}
.vx-history-row:first-of-type{border-top:0}
.vx-history-text{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
.vx-history-meta{flex:none;font-size:11px;color:var(--dsw-alias-label-tertiary)}
.vx-skeleton{height:120px;border-radius:var(--dsw-radius-lg);border:.5px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
@media (max-width:620px){.vx-grid{grid-template-columns:1fr}.vx-head{flex-direction:column}}
`

    /** Flatten a nested dictionary into the dotted keys the locale service expects. */
    function flatten(source, prefix = '') {
      const out = {}
      for (const [key, value] of Object.entries(source)) {
        const name = prefix === '' ? key : `${prefix}.${key}`
        if (value !== null && typeof value === 'object') Object.assign(out, flatten(value, name))
        else out[name] = value
      }
      return out
    }

    /** JSON request helper with a readable failure message. */
    async function requestJson(url, options) {
      const response = await fetch(url, options)
      let data = {}
      try {
        data = await response.json()
      } catch {
        data = {}
      }
      if (!response.ok) throw new Error(data && data.error ? data.error : `HTTP ${response.status}`)
      return data
    }

    /** Bytes as a short binary unit. */
    function formatBytes(bytes) {
      const value = Number(bytes)
      if (!Number.isFinite(value) || value <= 0) return '—'
      if (value >= 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(1)} MB`
      return `${Math.max(1, Math.round(value / 1024))} KB`
    }

    /** The localized sentence for one update-check result. */
    function describeUpdate(data, t) {
      if (data === null || typeof data !== 'object') return t('update.unknown')
      const status = typeof data.status === 'string' ? data.status : ''
      // The CLI reports `installed`; older app-side payloads used `current`.
      const current = typeof data.current === 'string'
        ? data.current
        : typeof data.installed === 'string' ? data.installed : ''
      const latest = typeof data.latest === 'string' ? data.latest : ''
      const key = {
        'up-to-date': 'update.latest',
        outdated: 'update.outdated',
        ahead: 'update.ahead',
        development: 'update.development',
        'new-commits': 'update.commits',
      }[status]
      if (key === undefined) return t('update.unknown')
      const suffix = latest !== '' && latest !== current ? ` · ${latest}` : ''
      return `${t(key)}${suffix}`
    }

    /** One sidebar icon: a speaker with two sound waves. */
    function VoxcpmIcon({ size = 16 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true },
        h('path', {
          d: 'M4 9.5h3.2L12 5.8v12.4L7.2 14.5H4a1.2 1.2 0 0 1-1.2-1.2v-2.6A1.2 1.2 0 0 1 4 9.5Z',
          stroke: 'currentColor',
          strokeWidth: 1.7,
          strokeLinejoin: 'round',
        }),
        h('path', { d: 'M15.6 8.6a5 5 0 0 1 0 6.8', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' }),
        h('path', { d: 'M18.2 6.2a8.4 8.4 0 0 1 0 11.6', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' }))
    }

    /** The panel body. */
    function PageContent(props) {
      const t = typeof props.t === 'function' ? props.t : (key) => key
      const [status, setStatus] = React.useState(null)
      const [statusError, setStatusError] = React.useState('')
      const [text, setText] = React.useState('')
      const [control, setControl] = React.useState('')
      const [advanced, setAdvanced] = React.useState(false)
      const [seed, setSeed] = React.useState('')
      const [steps, setSteps] = React.useState('10')
      const [cfg, setCfg] = React.useState('2.0')
      const [normalize, setNormalize] = React.useState(false)
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState('')
      const [notice, setNotice] = React.useState('')
      const [result, setResult] = React.useState(null)
      const [history, setHistory] = React.useState([])

      const loadStatus = React.useCallback(() => {
        setStatusError('')
        requestJson(STATUS_PATH)
          .then((data) => setStatus(data))
          .catch((failure) => setStatusError(String(failure && failure.message ? failure.message : failure)))
      }, [])

      React.useEffect(() => {
        let alive = true
        requestJson(STATUS_PATH)
          .then((data) => {
            if (alive) setStatus(data)
          })
          .catch((failure) => {
            if (alive) setStatusError(String(failure && failure.message ? failure.message : failure))
          })
        return () => {
          alive = false
        }
      }, [])

      const synthesize = async () => {
        if (busy) return
        setBusy(true)
        setError('')
        setNotice('')
        try {
          const data = await requestJson(SYNTHESIZE_PATH, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
              text,
              control,
              seed: seed === '' ? undefined : Number(seed),
              steps: steps === '' ? undefined : Number(steps),
              cfgValue: cfg === '' ? undefined : Number(cfg),
              normalize,
            }),
          })
          setResult(data)
          setHistory((previous) => [{ ...data, at: Date.now() }, ...previous].slice(0, 6))
        } catch (failure) {
          setError(String(failure && failure.message ? failure.message : failure))
        } finally {
          setBusy(false)
        }
      }

      const reveal = async (id) => {
        try {
          await requestJson(REVEAL_PATH, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ id }),
          })
        } catch (failure) {
          setError(String(failure && failure.message ? failure.message : failure))
        }
      }

      const check = async () => {
        setNotice(t('update.checking'))
        try {
          const data = await requestJson(CHECK_PATH, { method: 'POST' })
          setNotice(describeUpdate(data, t))
        } catch (failure) {
          setNotice(t('update.failed', { message: String(failure && failure.message ? failure.message : failure) }))
        }
      }

      const ready = status !== null && status.available === true
      const chips = status === null
        ? [h('span', { key: 'checking', className: 'vx-chip' }, t('status.checking'))]
        : [
          h('span', { key: 'cli', className: 'vx-chip' },
            h('span', { className: 'vx-dot', 'data-ok': ready ? 'true' : 'false' }),
            ready ? t('status.ready') : t('status.missing')),
          status.version && status.version !== 'unknown'
            ? h('span', { key: 'version', className: 'vx-chip' }, `v${status.version}`)
            : null,
          h('span', { key: 'model', className: 'vx-chip' },
            h('span', { className: 'vx-dot', 'data-ok': status.modelReady ? 'true' : 'false' }),
            status.modelReady ? t('status.model') : t('status.noModel')),
          status.device && status.device !== 'auto'
            ? h('span', { key: 'device', className: 'vx-chip' }, String(status.device).toUpperCase())
            : null,
        ].filter(Boolean)

      return h('section', { className: 'vx-page', 'aria-label': t('title') },
        h('style', null, CSS),
        h('div', { className: 'vx-scroll' },
          h('div', { className: 'vx-content' },
            h('header', { className: 'vx-head' },
              h('div', null,
                h('h1', null, t('title')),
                h('p', { className: 'vx-sub' }, t('subtitle'))),
              h('div', { className: 'vx-actions' },
                h('button', { type: 'button', className: 'vx-secondary', onClick: check }, t('actions.check')),
                h('button', { type: 'button', className: 'vx-secondary', onClick: loadStatus }, t('actions.refresh')))),
            h('div', { className: 'vx-chips', 'aria-live': 'polite' }, chips),
            statusError === '' ? null : h('p', { className: 'vx-note', role: 'alert' }, t('status.failed', { message: statusError })),

            h('div', { className: 'vx-card' },
              h('label', { className: 'vx-label', htmlFor: 'vx-text' }, t('form.text')),
              h('textarea', {
                id: 'vx-text',
                className: 'vx-textarea',
                value: text,
                placeholder: t('form.textPlaceholder'),
                onChange: (event) => setText(event.target.value),
              }),
              h('div', { style: { marginTop: '12px' } },
                h('label', { className: 'vx-label', htmlFor: 'vx-control' }, t('form.control')),
                h('input', {
                  id: 'vx-control',
                  className: 'vx-input',
                  value: control,
                  placeholder: t('form.controlPlaceholder'),
                  onChange: (event) => setControl(event.target.value),
                })),
              h('div', { className: 'vx-row2' },
                h('button', {
                  type: 'button',
                  className: 'vx-link',
                  onClick: () => setAdvanced((value) => !value),
                  'aria-expanded': advanced,
                }, `${advanced ? '▾' : '▸'} ${t('form.advanced')}`),
                h('div', { className: 'vx-actions' },
                  h('button', {
                    type: 'button',
                    className: 'vx-primary',
                    disabled: busy || text.trim() === '',
                    onClick: synthesize,
                  }, busy ? t('form.submitting') : t('form.submit')))),
              advanced
                ? h(React.Fragment, null,
                  h('div', { className: 'vx-grid' },
                    h('div', null,
                      h('label', { className: 'vx-label', htmlFor: 'vx-seed' }, t('form.seed')),
                      h('input', {
                        id: 'vx-seed',
                        className: 'vx-input',
                        inputMode: 'numeric',
                        value: seed,
                        placeholder: '42',
                        onChange: (event) => setSeed(event.target.value),
                      })),
                    h('div', null,
                      h('label', { className: 'vx-label', htmlFor: 'vx-steps' }, t('form.steps')),
                      h('input', {
                        id: 'vx-steps',
                        className: 'vx-input',
                        inputMode: 'numeric',
                        value: steps,
                        placeholder: '10',
                        onChange: (event) => setSteps(event.target.value),
                      })),
                    h('div', null,
                      h('label', { className: 'vx-label', htmlFor: 'vx-cfg' }, t('form.cfg')),
                      h('input', {
                        id: 'vx-cfg',
                        className: 'vx-input',
                        inputMode: 'decimal',
                        value: cfg,
                        placeholder: '2.0',
                        onChange: (event) => setCfg(event.target.value),
                      }))),
                  h('label', { className: 'vx-check' },
                    h('input', { type: 'checkbox', checked: normalize, onChange: (event) => setNormalize(event.target.checked) }),
                    t('form.normalize')))
                : null,
              h('p', { className: 'vx-hint' }, t('form.hint')),
              error === '' ? null : h('p', { className: 'vx-error', role: 'alert' }, `${t('error.prefix')}: ${error}`),
              notice === '' ? null : h('p', { className: 'vx-note', role: 'status' }, notice)),

            result === null
              ? null
              : h('div', { className: 'vx-card' },
                h('h2', { style: { margin: '0 0 8px', fontSize: '13px', lineHeight: '20px', fontWeight: 500 } }, t('result.title')),
                h('audio', { className: 'vx-audio', controls: true, autoPlay: true, src: result.url }),
                h('div', { className: 'vx-meta' },
                  result.durationSeconds ? h('span', null, t('result.duration', { seconds: Number(result.durationSeconds).toFixed(2) })) : null,
                  h('span', null, formatBytes(result.bytes)),
                  h('code', null, result.path)),
                h('div', { className: 'vx-actions', style: { marginTop: '10px' } },
                  h('button', { type: 'button', className: 'vx-secondary', onClick: () => reveal(result.id) }, t('result.reveal')))),

            h('div', { className: 'vx-history' },
              h('h2', null, t('history.title')),
              history.length === 0
                ? h('p', { className: 'vx-note' }, t('history.empty'))
                : history.map((entry, index) => h('div', { key: `${entry.id}-${index}`, className: 'vx-history-row' },
                  h('button', {
                    type: 'button',
                    className: 'vx-link',
                    onClick: () => setResult(entry),
                  }, t('history.play')),
                  h('span', { className: 'vx-history-text' }, entry.text),
                  h('span', { className: 'vx-history-meta' },
                    entry.durationSeconds ? t('result.duration', { seconds: Number(entry.durationSeconds).toFixed(1) }) : '')))))))
    }

    /** Keep one render crash from blanking the panel. */
    class PageBoundary extends React.Component {
      constructor(props) {
        super(props)
        this.state = { error: null }
      }

      static getDerivedStateFromError(error) {
        return { error }
      }

      render() {
        const t = typeof this.props.t === 'function' ? this.props.t : (key) => key
        if (this.state.error === null) return this.props.children
        const detail = String(this.state.error && this.state.error.stack ? this.state.error.stack : this.state.error)
        return h('section', { className: 'vx-page' },
          h('div', { className: 'vx-content' },
            h('h1', { style: { paddingTop: '28px' } }, t('title')),
            h('p', { className: 'vx-error', style: { display: 'block', marginTop: '16px' } }, t('boundary.message')),
            h('details', { className: 'vx-error', style: { display: 'block', marginTop: '12px' } },
              h('summary', null, t('boundary.details')),
              h('pre', { style: { whiteSpace: 'pre-wrap', maxHeight: '50vh', overflow: 'auto', margin: '12px 0 0' } }, detail)),
            h('button', {
              type: 'button',
              className: 'vx-secondary',
              style: { marginTop: '16px' },
              onClick: () => this.setState({ error: null }),
            }, t('boundary.retry'))))
      }
    }

    function Page(props) {
      const t = typeof props.t === 'function' ? props.t : (key) => key
      return h(PageBoundary, { t }, h(PageContent, props))
    }

    return {
      name: 'dsh-voxcpm-client',
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, 'zh', flatten(zh)), 'dsh-voxcpm: zh dictionary')
        ctx.effect(() => ctx.locale.register(NS, 'en', flatten(en)), 'dsh-voxcpm: en dictionary')
        const translate = ctx.locale.bind(NS)
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
        }, Page))
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 24,
          locale: NS,
          label: () => translate('panel'),
        }, VoxcpmIcon))
      },
    }
  },
})
