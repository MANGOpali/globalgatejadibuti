import { useState, useEffect } from 'react'
import { useLocation, Link } from 'react-router-dom'
import logo from '../logo/logo without bg.png'
import { SETTINGS, waLink } from '../data/site'
import { ArrowUpRight, NavItem } from './ui'

// menu links and the dark button: "Header menu" tab of the site settings in Sanity
const LINKS = SETTINGS.navLinks
const CTA = SETTINGS.navCta?.label ? SETTINGS.navCta : { label: 'Book free counseling', href: '#contact' }

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const onHome = pathname === '/'
  const hashHref = (hash) => (onHome || !hash.startsWith('#') ? hash : `/${hash}`)
  const links = LINKS.map(l => ({ ...l, href: hashHref(l.href) }))
  const isActive = (href) => href.startsWith('/') && href !== '/' && !href.includes('#') && pathname.startsWith(href)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const close = () => setOpen(false)

  return (
    <div className="topnav-wrap" id="top">
      <header className={`topnav${scrolled ? ' scrolled' : ''}`}>
        <Link to="/" className="brand" aria-label="Global Gate Educational Consultancy — home">
          <img src={logo} alt="Global Gate Educational Consultancy Pvt. Ltd." width="206" height="206" />
        </Link>

        <nav aria-label="Main">
          <ul className="navlinks">
            {links.map(l => (
              <li key={l.label + l.href}>
                <NavItem link={l} placement="navbar" className={isActive(l.href) ? 'active' : ''} onClick={l.newTab ? close : undefined} />
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav-actions">
          <a href={hashHref(CTA.href)} className="btn btn-dark btn-sm nav-cta">{`${CTA.label} `}<ArrowUpRight /></a>
          <a href={waLink()} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label="Chat on WhatsApp">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.7-5.2A8.5 8.5 0 1 1 21 11.5z" /></svg>
          </a>
          <button type="button" className="icon-btn nav-burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(o => !o)}>
            {open
              ? <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
              : <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>}
          </button>
        </div>
      </header>

      <nav id="mobile-menu" aria-label="Mobile" className={`mobile-menu${open ? ' open' : ''}`}>
        {links.map(l => <NavItem key={l.label + l.href} link={l} placement="navbar" onClick={close} />)}
        <a href={hashHref(CTA.href)} className="btn btn-red" onClick={close}>{CTA.label}</a>
      </nav>
    </div>
  )
}
