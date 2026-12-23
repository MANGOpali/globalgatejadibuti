import { useEffect, useState, useSyncExternalStore } from 'react'
import Robot from './Robot'
import { Accent, ArrowUpRight } from './ui'
import { aiInterviewUrl, waLink, SETTINGS } from '../data/site'

// Corner popup promoting the AI Pre-CAS interview simulator. Text, on/off and delay: "GG-Bot popup" tab of the site settings.
// Appears once per visit after the delay (20 s) or half a page of scrolling; "Maybe later" shrinks it to a small robot button.
const BOT = SETTINGS.ggBot
const DELAY = (Number(BOT.delaySeconds) > 0 ? Number(BOT.delaySeconds) : 20) * 1000
const KEY = 'ggbot-state'
const read = () => { try { return sessionStorage.getItem(KEY) } catch { return null } }
const save = (v) => { try { sessionStorage.setItem(KEY, v) } catch { /* private mode */ } }

// false while the pre-rendered HTML is being hydrated, true afterwards — keeps the first render identical to the server's
const noSubscribe = () => () => {}
const useHydrated = () => useSyncExternalStore(noSubscribe, () => true, () => false)

export default function GGBotPopup() {
  if (BOT.enabled === false) return null
  return <GGBot />
}

function GGBot() {
  const hydrated = useHydrated()
  const [picked, setState] = useState(null)
  const state = picked ?? (hydrated && read() === 'min' ? 'min' : 'hidden')

  useEffect(() => {
    if (state !== 'hidden') return
    let done = false
    const show = () => {
      if (done) return
      done = true
      setState('open')
      save('min')   // after the first showing, later pages start minimised
    }
    const timer = setTimeout(show, DELAY)
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (max > 0 && window.scrollY / max > 0.5) show()
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { clearTimeout(timer); window.removeEventListener('scroll', onScroll) }
  }, [state])

  useEffect(() => {
    if (state !== 'open') return
    const onKey = (e) => { if (e.key === 'Escape') setState('min') }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [state])

  if (state === 'hidden') return null

  return (
    <div className="ggbot">
      {state === 'open' ? (
        <div className="ggbot-card" role="dialog" aria-modal="false" aria-labelledby="ggbot-title">
          <div className="ggbot-robot"><Robot width={132} /></div>
          <div className="ggbot-hi" aria-hidden="true">{BOT.hi}</div>
          <button type="button" className="ggbot-close" aria-label="Close" onClick={() => setState('min')}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
          <div className="ggbot-status"><i />{BOT.status}</div>
          <h3 id="ggbot-title"><Accent text={BOT.title} className="accent" /></h3>
          {BOT.text && <p>{BOT.text}</p>}
          {BOT.tags.length > 0 && <div className="ggbot-tags">{BOT.tags.map(t => <span key={t}>{t}</span>)}</div>}
          <a className="btn btn-red" href={aiInterviewUrl('robot-popup')} target="_blank" rel="noopener noreferrer" onClick={() => setState('min')}>
            {`${BOT.ctaLabel || "Yes, let's practise"} `}<ArrowUpRight />
          </a>
          <button type="button" className="ggbot-later" onClick={() => setState('min')}>{BOT.laterLabel || 'Maybe later'}</button>
          <div className="ggbot-foot">
            {BOT.footText && `${BOT.footText} · `}<a href={waLink(SETTINGS.aiLoginMessage)} target="_blank" rel="noopener noreferrer">{BOT.footLinkLabel || 'get your login'}</a>
          </div>
        </div>
      ) : (
        <div className="ggbot-launch">
          <span aria-hidden="true">{BOT.launcherLabel}</span>
          <button type="button" aria-label="Open Pre-CAS interview practice" onClick={() => setState('open')}>
            <Robot width={54} title="" />
          </button>
        </div>
      )}
    </div>
  )
}
