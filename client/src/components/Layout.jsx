import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { SITE } from '../site.js';
import { useApi } from '../api.js';
import { useMounted } from './common.jsx';
import { useAccount } from '../account/AccountContext.jsx';
import InstallApp from './InstallApp.jsx';
import '../navmenu.css';
import { ShaadiNudge, CAMPAIGN_ON, CAMPAIGN_PATH } from './ShaadiPromo.jsx';
import {
  IconInstagram, IconFacebook, IconYoutube, IconPhone, IconMail, IconPin, IconClock, IconArrow, IconWhatsApp,
} from './Icons.jsx';

const CAREERS = { to: '/careers', label: 'Careers', hint: 'We’re hiring · join the team' };
const CLIENT_GALLERY = { to: '/client', label: 'Client Gallery', hint: 'View & download your photos' };

const NAV = [
  { to: '/', label: 'Home', end: true, hint: 'Start here' },
  { to: '/portfolio', label: 'Portfolio', hint: 'Weddings, pre-wedding & portraits' },
  { to: '/albums', label: 'Albums', hint: 'Flip through real wedding albums' },
  { to: '/films', label: 'Films', hint: 'Wedding films & reels' },
  { to: '/services', label: 'Services & Pricing', hint: 'Packages, process & FAQs' },
  { to: '/about', label: 'Our Studio', hint: 'Our story & the team' },
  { to: '/gift-cards', label: 'Gift Cards', hint: 'Give the gift of memories' },
  { to: '/invites', label: 'Invites', hint: 'Digital wedding invitations' },
  ...(CAMPAIGN_ON ? [{ to: CAMPAIGN_PATH, label: 'Shaadi Reels', hint: 'Same-day wedding reels for Instagram', isNew: true }] : []),
  { to: '/blog', label: 'Blog', hint: 'Tips, ideas & stories' },
  { to: '/contact', label: 'Contact', hint: 'Check dates & enquire' },
];


/** Drawer account link: "Log in" when signed out, the customer's first name when signed in. */
function AccountLink({ className = '', onDark }) {
  const { user, loading } = useAccount();
  if (loading) return <span className={`nav__account ${className}`} aria-hidden="true" />;
  const label = user ? String(user.name || 'Account').split(' ')[0] : 'Log in';
  return (
    <Link to={user ? '/account' : '/account/login'} className={`nav__account ${className} ${onDark ? 'is-light' : ''}`} aria-label={user ? 'My account' : 'Log in to your account'}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></svg>
      <span>{label}</span>
    </Link>
  );
}

const byPath = (to) => [...NAV, CAREERS, CLIENT_GALLERY].find((n) => n.to === to);

// Desktop mega menu: any group opens one panel listing every group as a text column.
const MENUS = [
  { label: 'Work', title: 'Our work', text: 'Weddings, pre-weddings and films from across Delhi NCR.', items: ['/portfolio', '/albums', '/films'] },
  { label: 'Services', title: 'What we do', text: 'Photography, films, reels, invitations and gifting.', items: ['/services', ...(CAMPAIGN_ON ? [CAMPAIGN_PATH] : []), '/invites', '/gift-cards'] },
  { label: 'Studio', title: 'The studio', text: 'The family behind the camera, our journal and your gallery.', items: ['/about', '/blog', '/careers', '/client'] },
].map((m) => ({ ...m, mega: true, items: m.items.map(byPath).filter(Boolean) }));

const Chevron = () => <svg className="nmenu__chev" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>;

/**
 * One header dropdown. Opens on hover (mouse) or click/Enter/Space (touch, keyboard);
 * closes on Escape, outside click, leaving it, or navigation.
 */
function NavMenu({ label, items, align = 'center', trigger, triggerLabel, className = '', mega = false, title, text, onToggle }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const ref = useRef(null);
  const timer = useRef(0);
  const id = `nmenu-${label.toLowerCase().replace(/\W+/g, '-')}`;
  const active = items.some((n) => pathname === n.to || pathname.startsWith(`${n.to}/`));
  const hasNew = items.some((n) => n.isNew);

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => { onToggle?.(label, open); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); ref.current?.querySelector('.nmenu__trigger')?.focus(); } };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);
  const hover = (v) => (e) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(v), v ? 60 : 160);
  };

  return (
    <div className={`nmenu nmenu--${align} ${mega ? 'nmenu--mega' : ''} ${open ? 'is-open' : ''} ${active ? 'is-active' : ''} ${className}`} ref={ref} onPointerEnter={hover(true)} onPointerLeave={hover(false)}>
      <button type="button" className="nmenu__trigger" aria-expanded={open} aria-controls={id} aria-label={triggerLabel} onClick={() => setOpen((o) => !o)}>
        {trigger || <>{label}{hasNew && <i className="nmenu__dot" aria-hidden="true" />}</>}
        <Chevron />
      </button>
      <div className="nmenu__panel" id={id} hidden={!open}>
        {mega ? (
          <div className="container nmega2" style={{ '--cols': items.length }}>
            <div className="nmega2__intro">
              <p className="nmega2__kicker">{label}</p>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
            <ul className="nmega2__list">
              {items.map((n, i) => (
                <li key={n.to}>
                  <NavLink to={n.to} end={n.end} className="nmega2__link" onClick={() => setOpen(false)}>
                    <span className="nmega2__num">{String(i + 1).padStart(2, '0')}</span>
                    <strong>{n.label}{n.isNew && <span className="nav-new">New</span>}</strong>
                    {n.hint && <small>{n.hint}</small>}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ) : (
        <ul>
          {items.map((n) => (
            <li key={n.to}>
              <NavLink to={n.to} end={n.end} className="nmenu__link" onClick={() => setOpen(false)}>
                <strong>{n.label}{n.isNew && <span className="nav-new">New</span>}</strong>
                {n.hint && <small>{n.hint}</small>}
              </NavLink>
            </li>
          ))}
        </ul>
        )}
      </div>
    </div>
  );
}

/** Phone/tablet drawer: Home, the same Work / Services / Studio groups as the desktop mega menu (accordions), Contact. */
function DrawerMenu() {
  const { pathname } = useLocation();
  const inGroup = (g) => g.items.some((n) => pathname === n.to || pathname.startsWith(`${n.to}/`));
  const [openGroup, setOpenGroup] = useState(() => MENUS.find(inGroup)?.label || '');
  const home = byPath('/');
  const contact = byPath('/contact');
  const Row = ({ n, i }) => (
    <li style={{ '--i': i }}>
      <NavLink to={n.to} end={n.end} className="drawer__link">
        <span className="drawer__num">{String(i + 1).padStart(2, '0')}</span>
        <span className="drawer__text"><strong>{n.label}</strong><small>{n.hint}</small></span>
        <IconArrow width={20} height={20} className="drawer__arrow" />
      </NavLink>
    </li>
  );
  return (
    <ol className="drawer__links drawer__links--groups">
      <Row n={home} i={0} />
      {MENUS.map((g, gi) => {
        const isOpen = openGroup === g.label;
        const id = `drawer-${g.label.toLowerCase()}`;
        return (
          <li key={g.label} style={{ '--i': gi + 1 }} className={`drawer__group ${isOpen ? 'is-open' : ''} ${inGroup(g) ? 'is-active' : ''}`}>
            <button type="button" className="drawer__link drawer__toggle" aria-expanded={isOpen} aria-controls={id} onClick={() => setOpenGroup(isOpen ? '' : g.label)}>
              <span className="drawer__num">{String(gi + 2).padStart(2, '0')}</span>
              <span className="drawer__text">
                <strong>{g.label}{g.items.some((n) => n.isNew) && <span className="nav-new">New</span>}</strong>
                <small>{isOpen ? g.text : g.items.map((n) => n.label).join(' · ')}</small>
              </span>
              <svg className="drawer__chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            </button>
            <div className="drawer__panel" id={id}>
              <ul className="drawer__sub">
                {g.items.map((n) => (
                  <li key={n.to}>
                    <NavLink to={n.to} end={n.end} className="drawer__sublink">
                      <strong>{n.label}{n.isNew && <span className="nav-new">New</span>}</strong>
                      {n.hint && <small>{n.hint}</small>}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        );
      })}
      <Row n={contact} i={MENUS.length + 1} />
    </ol>
  );
}

/** Account menu: client gallery login + customer account, behind one icon. */
function AccountMenu() {
  const { user, loading } = useAccount();
  const first = user ? String(user.name || 'Account').split(' ')[0] : '';
  const items = [
    { to: '/client', label: 'Client gallery', hint: 'View & download your wedding photos' },
    user ? { to: '/account', label: `My account`, hint: `Signed in as ${first}` } : { to: '/account/login', label: 'Log in', hint: 'Invitations, gift cards & profile' },
  ];
  return (
    <NavMenu
      label="Account"
      align="end"
      className="nmenu--account"
      items={loading ? items.slice(0, 1) : items}
      triggerLabel={user ? `Account menu, signed in as ${first}` : 'Account menu: client gallery and log in'}
      trigger={(
        <>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></svg>
          {first && <span className="nmenu__name">{first}</span>}
        </>
      )}
    />
  );
}

function Navbar() {
  const mounted = useMounted();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
  }, [open]);
  // Transparent, light-on-dark header only while it sits over the home page's photo hero.
  // While a mega menu is open the bar takes the panel's light surface, so header + panel read as one.
  const [megaOpen, setMegaOpen] = useState([]);
  const onMega = (label, isOpen) => setMegaOpen((l) => (isOpen ? [...l.filter((x) => x !== label), label] : l.filter((x) => x !== label)));
  const mega = megaOpen.length > 0 && !open;
  const over = pathname === '/' && !scrolled && !open && !mega;
  const darkApp = pathname.startsWith('/client/') || pathname.startsWith('/admin'); // galleries + admin keep the dark theme

  return (
    <>
    <header className={`nav ${scrolled || pathname !== '/' ? 'nav--solid' : ''} ${open ? 'nav--open' : ''} ${over ? 'nav--over' : ''} ${mega ? 'nav--mega' : ''}`}>
      <div className="container nav__inner nav__inner--bar">
        <Link to="/" className={`nav__logo ${over || darkApp ? 'is-light' : ''}`} aria-label={`${SITE.name} home`}>
          <img className="nav__logo-dark" src="/images/brand/logo-dark.png" alt={SITE.name} width="120" height="48" />
          <img className="nav__logo-light" src="/images/brand/logo.png" alt="" aria-hidden="true" width="120" height="48" />
        </Link>
        <nav className="nav__links nav__links--menus" aria-label="Main">
          {MENUS.map((m) => <NavMenu key={m.label} {...m} onToggle={onMega} />)}
          <NavLink to="/contact">Contact</NavLink>
        </nav>
        <div className="nav__actions">
          <AccountMenu />
          <Link to="/contact" className="nav__cta">
            <span>Book a date</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
          <button
            className="nav__burger"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <span /><span /><span />
          </button>
        </div>
      </div>
    </header>
    {mounted && createPortal( /* menu drawer: added after mount, so server HTML and first browser render match */
      <div className="nav__drawer" hidden={!open} aria-label="Menu">
        <div className="drawer__scroll">
          <p className="drawer__eyebrow">Menu</p>
          <DrawerMenu />

          <div className="drawer__quick" style={{ '--i': NAV.length + 1 }}>
            <a href={`tel:${SITE.phoneRaw}`}><IconPhone width={20} height={20} /><span>Call</span></a>
            <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noreferrer"><IconWhatsApp width={20} height={20} /><span>WhatsApp</span></a>
            <a href={SITE.social.instagram} target="_blank" rel="noreferrer"><IconInstagram width={20} height={20} /><span>Instagram</span></a>
          </div>

          <Link to="/services" className="drawer__promo" style={{ '--i': NAV.length + 2 }}>
            <img src={SITE.promo?.image || '/images/wedding/w05.jpg'} alt="" loading="lazy" />
            <span>
              <small>{SITE.promo?.label}</small>
              <strong>{SITE.promo?.text}</strong>
            </span>
            <IconArrow width={18} height={18} />
          </Link>

          <p className="drawer__meta" style={{ '--i': NAV.length + 3 }}>
            <IconClock width={16} height={16} /> {SITE.hours}
            <br />
            <IconPin width={16} height={16} /> Arun Vihar, Sector 37, Noida
          </p>
        </div>

        <div className="drawer__ctas">
          <AccountLink className="drawer__account" />
          <Link to="/portfolio" className="btn btn--ghost">Our work</Link>
          <Link to="/contact" className="btn btn--primary">Book a session <IconArrow width={18} height={18} /></Link>
        </div>
      </div>,
      document.body
    )}
    </>
  );
}

function Footer() {
  const { pathname } = useLocation();
  // Home and Contact already end with an enquiry form, so skip the footer's own call-to-action there.
  const showCta = pathname !== '/' && !pathname.startsWith('/contact') && !pathname.startsWith('/careers');
  const F = SITE.footer || {};
  const cities = useApi('/cities').data || {};
  const wedCities = cities.wedding || [];
  const corpCities = cities.corporate || [];
  const strip = (F.strip || []).map((x) => (typeof x === 'string' ? x : x?.src)).filter(Boolean).slice(0, 6);
  const year = new Date().getFullYear();
  const wa = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(`Hi ${SITE.name}, I’d like to check availability for my date.`)}`;
  const insta = SITE.social.instagram;
  const handle = (String(insta || '').match(/instagram\.com\/([^/?#]+)/) || [])[1];
  const instaLabel = F.instagramLabel || (handle ? `@${handle}` : 'Follow on Instagram');
  return (
    <footer className="footer dark-zone">
      <div className="footer__glow" aria-hidden="true" />

      {showCta && <div className="container footer__cta">
        <div>
          <p className="footer__eyebrow"><span /> {F.eyebrow || `Now booking ${year}–${String(year + 1).slice(2)} weddings`}</p>
          <h2 className="footer__headline">{F.title ?? 'Let’s tell'} {F.titleAccent && <em>{F.titleAccent}</em>}{F.titleRest ?? ''}</h2>
        </div>
        <div className="footer__cta-actions">
          <Link to="/contact" className="btn btn--primary">Check your date <IconArrow /></Link>
          <a href={wa} target="_blank" rel="noreferrer" className="btn btn--ghost"><IconWhatsApp /> WhatsApp</a>
        </div>
      </div>}

      {strip.length > 0 && (
        <a className="footer__strip" style={{ '--n': strip.length }} href={insta} target="_blank" rel="noreferrer" aria-label="Follow us on Instagram">
          {strip.map((src) => <img key={src} src={src} alt="" loading="lazy" />)}
          <span className="footer__strip-cta"><IconInstagram /> {instaLabel}</span>
        </a>
      )}

      <div className="container footer__grid">
        <div className="footer__brand">
          <img src="/images/brand/logo.png" alt={SITE.name} className="footer__logo" />
          <p>{SITE.tagline}. Based in {SITE.location}.</p>
          <div className="socials">
            <a href={SITE.social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><IconInstagram /></a>
            <a href={SITE.social.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><IconFacebook /></a>
            <a href={SITE.social.youtube} target="_blank" rel="noreferrer" aria-label="YouTube"><IconYoutube /></a>
          </div>
        </div>
        <div>
          <h4>Visit the studio</h4>
          <ul className="footer__contact">
            <li><IconPin /> <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.mapQuery || SITE.address)}`} target="_blank" rel="noreferrer">{SITE.address}</a></li>
            <li><IconClock /> <span>{SITE.hours}</span></li>
          </ul>
        </div>
        <div>
          <h4>Say hello</h4>
          <ul className="footer__contact">
            <li><IconPhone /> <a href={`tel:${SITE.phoneRaw}`}>{SITE.phone}</a></li>
            <li><IconMail /> <a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li><IconWhatsApp /> <a href={wa} target="_blank" rel="noreferrer">Chat on WhatsApp</a></li>
          </ul>
        </div>
        <div>
          <h4>Explore</h4>
          <ul className="footer__links">
            {NAV.slice(1).map((n) => <li key={n.to}><Link to={n.to}>{n.label}{n.isNew && <span className="footer__tag">New</span>}</Link></li>)}
            <li><Link to="/client">Client gallery login</Link></li>
            <li><Link to="/careers">Careers <span className="footer__tag">Hiring</span></Link></li>
            <li><Link to="/privacy">Privacy policy</Link></li>
          </ul>
        </div>
      </div>

      {(wedCities.length > 0 || corpCities.length > 0) && (
        <nav className="container footer__cities" aria-label="Photographers by city">
          {wedCities.length > 0 && <div>
            <h4>Weddings</h4>
            <ul>{wedCities.map((c) => <li key={c.slug}><Link to={`/wedding-photographers-in-${c.slug}`}>Wedding photographers in {c.name}</Link></li>)}</ul>
          </div>}
          {corpCities.length > 0 && <div>
            <h4>Corporate events</h4>
            <ul>{corpCities.map((c) => <li key={c.slug}><Link to={`/corporate-photographers-in-${c.slug}`}>Corporate photography in {c.name}</Link></li>)}</ul>
          </div>}
        </nav>
      )}

      <div className="container">
        <p className="footer__wordmark" aria-hidden="true">Guide <em>Photo</em> Studio</p>
      </div>

      <div className="container footer__bottom">
        <span>© {new Date().getFullYear()} {SITE.name}. All photographs are the property of {SITE.name}.</span>
        <div className="footer__bottom-links">
          <Link to="/privacy">Privacy</Link>
          <Link to="/admin">Studio admin</Link>
        </div>
      </div>
    </footer>
  );
}

const tabIcon = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
const TABS = [
  { to: '/', label: 'Home', end: true, icon: <svg {...tabIcon}><path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1v-8.5Z" /></svg> },
  { to: '/portfolio', label: 'Work', icon: <svg {...tabIcon}><rect x="3" y="7" width="14" height="14" rx="3" /><path d="M7 3h11a3 3 0 0 1 3 3v11" /><path d="m7 16 2.5-2.5L14 18" /></svg> },
  { to: '/contact', label: 'Book', primary: true, icon: <svg {...tabIcon} strokeWidth="2"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" /><circle cx="12" cy="13.5" r="3.5" /></svg> },
  { to: '/films', label: 'Films', icon: <svg {...tabIcon}><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m10 9.5 5 2.5-5 2.5Z" fill="currentColor" /></svg> },
  { to: '/services', label: 'Pricing', icon: <svg {...tabIcon}><path d="M3 12V4.5A1.5 1.5 0 0 1 4.5 3H12l9 9-9 9-9-9Z" /><circle cx="7.5" cy="7.5" r="1.4" /></svg> },
];

/** App-style bottom tab bar (phones only). */
function TabBar() {
  const { pathname } = useLocation();
  return (
    <nav className="tabbar" aria-label="Quick navigation">
      {TABS.map((t) => {
        const active = t.end ? pathname === t.to : pathname.startsWith(t.to);
        return (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={`tabbar__item ${t.primary ? 'tabbar__item--primary' : ''} ${active ? 'is-active' : ''}`}
            aria-current={active ? 'page' : undefined}
          >
            <span className="tabbar__icon">{t.icon}</span>
            <span className="tabbar__label">{t.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) { window.scrollTo(0, 0); return undefined; }
    // Links like /services#corporate-enquiry: wait for the target to render, then scroll to it.
    // Scroll once more after content above it (API data) has loaded and shifted the layout.
    let tries = 0;
    const timers = [];
    const find = () => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) {
        el.scrollIntoView({ block: 'start' });
        timers.push(setTimeout(() => el.scrollIntoView({ block: 'start' }), 700));
      } else if (tries++ < 20) timers.push(setTimeout(find, 100));
      else window.scrollTo(0, 0);
    };
    find();
    return () => timers.forEach(clearTimeout);
  }, [pathname, hash]);
  return null;
}

/** On phones the WhatsApp button waits until the visitor scrolls past the first screen,
 *  and stays off pages that already have WhatsApp/contact actions. */
function useWhatsAppVisible() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);
  // Hide while a form is on screen so the button never covers fields or submit buttons.
  const [overForm, setOverForm] = useState(false);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const visible = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      setOverForm(visible.size > 0);
    }, { threshold: 0.05 });
    const watch = () => document.querySelectorAll('main form, footer.footer').forEach((f) => io.observe(f));
    watch();
    // forms can mount after data loads
    const mo = new MutationObserver(watch);
    const main = document.getElementById('main');
    if (main) mo.observe(main, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); setOverForm(false); };
  }, [pathname]);
  const hiddenHere = pathname.startsWith('/contact') || pathname.startsWith('/client') || pathname.startsWith('/admin') || pathname.startsWith('/wedding-details');
  return { scrolled, hiddenHere, overForm };
}

/** Light editorial theme on the public pages; the client gallery and admin keep their dark app styling. */
function useEditorialTheme() {
  const { pathname } = useLocation();
  useEffect(() => {
    const on = !pathname.startsWith('/admin') && !pathname.startsWith('/client/'); // /client (login) is light too
    const white = on && pathname === '/'; // home page: white instead of cream (editorial.css → .ed--white)
    document.body.classList.toggle('ed', on);
    document.body.classList.toggle('ed--white', white);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', white ? '#ffffff' : on ? '#f7f3ec' : '#0b0b0c');
  }, [pathname]);
}

/** Full-screen "website offline" notice, switched on in Admin → Site settings. Shown only in the browser (after mount). */
function OfflineNotice() {
  const mounted = useMounted();
  const off = SITE.offline;
  useEffect(() => {
    if (!mounted || !off?.enabled) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [mounted, off?.enabled]);
  if (!mounted || !off?.enabled) return null;
  return createPortal(
    <div className="offline-notice" role="alertdialog" aria-modal="true" aria-labelledby="offline-notice-title">
      <div className="offline-notice__card">
        <span className="offline-notice__icon" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 2l20 20" /><path d="M8.5 16.5a5 5 0 0 1 7 0" /><path d="M5 12.9a10 10 0 0 1 5.2-2.8" /><path d="M19 12.9a10 10 0 0 0-2.3-1.6" /><path d="M2 8.8a15 15 0 0 1 4.2-2.6" /><path d="M22 8.8A15 15 0 0 0 11 5" /><path d="M12 20h.01" /></svg>
        </span>
        <h2 id="offline-notice-title">{off.title || 'We’re temporarily offline'}</h2>
        {off.message && <p>{off.message}</p>}
        <div className="offline-notice__actions">
          {SITE.phoneRaw && <a className="btn btn--primary" href={`tel:${SITE.phoneRaw}`}><IconPhone /> Call {SITE.phone}</a>}
          {SITE.whatsapp && <a className="btn btn--ghost" href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noreferrer"><IconWhatsApp /> WhatsApp</a>}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function Layout() {
  useEditorialTheme();
  const wa = useWhatsAppVisible();
  return (
    <>
      <ScrollToTop />
      <a className="skip" href="#main">Skip to content</a>
      <Navbar />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <TabBar />
      <InstallApp />
      <ShaadiNudge />
      <OfflineNotice />
      <a
        className={`wa-float ${wa.scrolled ? 'is-scrolled' : ''} ${wa.hiddenHere ? 'is-hidden-here' : ''} ${wa.overForm ? 'is-over-form' : ''}`}
        href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent('Hi Guide Photo Studio, I would like to enquire about a shoot.')}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with us on WhatsApp"
      >
        <span className="wa-float__icon">
          {/* WhatsApp glyph (filled) */}
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.28-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88a9.83 9.83 0 0 1 9.88 9.89c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.41Z" />
          </svg>
          <span className="wa-float__dot" aria-hidden="true" />
        </span>
        <span className="wa-float__label">Chat with us</span>
      </a>
    </>
  );
}
