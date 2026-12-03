import { Link, useLocation } from 'react-router-dom';
import { useApi } from '../api.js';
import { SITE } from '../site.js';
import CorporateServices from '../components/CorporateServices.jsx';
import Gallery from '../components/Gallery.jsx';
import InquiryForm from '../components/InquiryForm.jsx';
import FilmPlaylist from '../components/FilmPlaylist.jsx';
import KindWords from '../components/KindWords.jsx';
import { Faq, NotFound } from './Info.jsx';
import { useTitle, useReveal, Loader } from '../components/common.jsx';
import { IconArrow, IconWhatsApp } from '../components/Icons.jsx';

export const CITY_RX = /^\/wedding-photographers-in-([a-z0-9-]+)\/?$/;
export const CORP_RX = /^\/corporate-photographers-in-([a-z0-9-]+)\/?$/;
export const cityPath = (slug) => `/wedding-photographers-in-${slug}`;
export const corporatePath = (slug) => `/corporate-photographers-in-${slug}`;

/**
 * Local landing page: /wedding-photographers-in-<city>. Content comes from server/src/cities.js (via /api/cities/:slug),
 * the same source the server uses for this page's title, description, JSON-LD and sitemap entry.
 */
export function CityPage() {
  const { pathname } = useLocation();
  const slug = pathname.match(CITY_RX)?.[1];
  const city = useApi(`/cities/${slug}`);
  const cities = useApi('/cities');
  const weddings = useApi('/categories/wedding');
  const preWed = useApi('/categories/pre-wedding');
  const faqs = useApi('/faqs');
  const testimonials = useApi('/testimonials');
  const c = city.data;
  useTitle(c ? `Wedding Photographers in ${c.name}` : '');
  useReveal(`${c?.slug}-${weddings.data?.images?.length}-${preWed.data?.images?.length}`);

  if (city.loading) return <div className="section"><Loader /></div>;
  if (!c) return <NotFound />;

  const others = (cities.data?.wedding || []).filter((x) => x.slug !== c.slug);
  const corp = cities.data?.corporate?.find((x) => x.slug === c.slug);
  const allFaqs = [
    ...c.faqs.map(([question, answer], i) => ({ _id: `city-${i}`, question, answer })),
    ...(faqs.data || []),
  ];
  const wa = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(`Hi, we're planning a wedding in ${c.name} and would like to check your availability.`)}`;

  return (
    <>
      {/* Hero */}
      <section className="page-hero page-hero--img ecity-hero">
        <div className="container page-hero__grid">
          <div className="page-hero__content">
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link> <span>/</span> <span>Wedding photographers in {c.name}</span>
            </nav>
            <p className="eyebrow">Wedding photography · {c.name}</p>
            <h1>Candid Wedding Photographers in <em>{c.name}</em></h1>
            <p className="lead">{c.lead}</p>
            <div className="ecity-hero__ctas">
              <a href="#enquire" className="ebtn ebtn--dark">Check your date <IconArrow width={16} height={16} /></a>
              <a href={wa} target="_blank" rel="noreferrer" className="ebtn ebtn--line"><IconWhatsApp width={16} height={16} /> WhatsApp</a>
            </div>
          </div>
          <figure className="page-hero__fig">
            <img src={c.image} alt={`Wedding photography in ${c.name} by Guide Photo Studio`} className="page-hero__bg" fetchpriority="high" />
          </figure>
        </div>
      </section>

      {/* Intro */}
      <section className="esec ecity-intro">
        <div className="container ecity-intro__grid">
          <article className="ecity-intro__copy" data-reveal>
            <h2 className="etitle">{c.introTitle}</h2>
            {c.intro.map((p) => <p key={p.slice(0, 32)}>{p}</p>)}
            <p>
              See more in our <Link to="/portfolio/wedding">wedding portfolio</Link>, watch our <Link to="/films">wedding films</Link>,
              or read about <Link to="/services">packages &amp; pricing</Link>.
            </p>
          </article>
          <aside className="ecity-facts" data-reveal style={{ '--d': '120ms' }} aria-label={`Wedding photography in ${c.name} at a glance`}>
            <h3>At a glance</h3>
            <dl>
              {c.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              <div><dt>Delivery</dt><dd>500–1000 edited images, online gallery</dd></div>
              <div><dt>Films</dt><dd>5–30 min wedding film + teaser</dd></div>
            </dl>
            <a href="#enquire" className="elink">Check your date <IconArrow width={14} height={14} /></a>
          </aside>
        </div>
      </section>

      {/* Wedding portfolio */}
      <section className="esec ecity-gal">
        <div className="container">
          <div className="ehead" data-reveal>
            <div>
              <p className="eyebrow">Our portfolio</p>
              <h2 className="etitle">Wedding photography <em>in {c.name}</em> &amp; beyond</h2>
            </div>
            <Link to="/portfolio/wedding" className="elink">Full wedding portfolio <IconArrow width={14} height={14} /></Link>
          </div>
          {weddings.loading && <Loader />}
          {weddings.data?.images?.length > 0 && <Gallery images={weddings.data.images.slice(0, 15)} />}
        </div>
      </section>

      {/* Pre-wedding */}
      <section className="esec ecity-pre">
        <div className="container">
          <div className="ehead" data-reveal>
            <div>
              <p className="eyebrow">Pre-wedding shoots</p>
              <h2 className="etitle">Pre-wedding shoot locations <em>in {c.name}</em></h2>
            </div>
            <Link to="/portfolio/pre-wedding" className="elink">Pre-wedding portfolio <IconArrow width={14} height={14} /></Link>
          </div>
          <ol className="ecity-spots" data-reveal>
            {c.spots.map(([name, text], i) => (
              <li key={name}><span>{String(i + 1).padStart(2, '0')}</span><h3>{name}</h3><p>{text}</p></li>
            ))}
          </ol>
          {preWed.data?.images?.length > 0 && <Gallery images={preWed.data.images.slice(0, 9)} />}
        </div>
      </section>

      <FilmPlaylist films={SITE.films || []} title="Wedding Films" max={6} />

      {/* FAQs */}
      <section className="esec ecity-faq">
        <div className="container ecity-faq__inner">
          <div className="ehead ehead--center" data-reveal>
            <div>
              <p className="eyebrow">FAQs</p>
              <h2 className="etitle">Wedding photographers in {c.name}: <em>your questions</em></h2>
            </div>
          </div>
          <Faq items={allFaqs} />
        </div>
      </section>

      <KindWords items={testimonials.data || []} />

      {/* Enquiry */}
      <section className="esec eclose" id="enquire">
        <div className="container eclose__grid">
          <div className="eclose__copy" data-reveal>
            <p className="eyebrow">Wedding in {c.name}?</p>
            <h2 className="etitle">Check your date <em>with us</em></h2>
            <p>Share your date, venue and functions. We’ll confirm availability and send package options, usually the same day.</p>
            <ul className="eclose__list">
              <li><span>Call</span><a href={`tel:${SITE.phoneRaw}`}>{SITE.phone}</a></li>
              <li><span>Email</span><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
              <li><span>Studio</span>{SITE.address}</li>
            </ul>
          </div>
          <div className="eclose__form" data-reveal>
            <InquiryForm compact source={`city-${c.slug}`} defaultEventType="Wedding" />
          </div>
        </div>
      </section>

      {/* Other areas */}
      {others.length > 0 && (
        <section className="esec ecity-more">
          <div className="container">
            <h2 className="ecity-more__title">We also photograph weddings in</h2>
            <ul className="ecity-more__list">
              {others.map((x) => <li key={x.slug}><Link to={cityPath(x.slug)}>Wedding photographers in {x.name}</Link></li>)}
            </ul>
            {corp && <p className="ecity-more__alt">Planning a company event? See <Link to={corporatePath(corp.slug)}>corporate photographers in {corp.name}</Link>.</p>}
          </div>
        </section>
      )}
    </>
  );
}

/** Corporate landing page: /corporate-photographers-in-<city>. Content from server/src/cities.js (CORPORATE_CITIES). */
export function CorporateCityPage() {
  const { pathname } = useLocation();
  const slug = pathname.match(CORP_RX)?.[1];
  const city = useApi(`/cities/corporate/${slug}`);
  const cities = useApi('/cities');
  const heads = useApi('/categories/headshot');
  const c = city.data;
  useTitle(c ? `Corporate Photographers in ${c.name}` : '');
  useReveal(`${c?.slug}-${cities.data ? 1 : 0}`);

  if (city.loading) return <div className="section"><Loader /></div>;
  if (!c) return <NotFound />;

  const others = (cities.data?.corporate || []).filter((x) => x.slug !== c.slug);
  const wed = cities.data?.wedding?.find((x) => x.slug === c.slug);
  const faqs = c.faqs.map(([question, answer], i) => ({ _id: `corp-${i}`, question, answer }));
  const image = heads.data?.cover;

  return (
    <>
      <section className={`page-hero ${image ? 'page-hero--img' : ''} ecity-hero`}>
        <div className="container page-hero__grid">
          <div className="page-hero__content">
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link> <span>/</span> <Link to="/services">Services</Link> <span>/</span> <span>Corporate photographers in {c.name}</span>
            </nav>
            <p className="eyebrow">Corporate photography · {c.name}</p>
            <h1>Corporate Photographers in <em>{c.name}</em></h1>
            <p className="lead">{c.lead}</p>
            <div className="ecity-hero__ctas">
              <a href="#corporate-enquiry" className="ebtn ebtn--dark">Get a proposal <IconArrow width={16} height={16} /></a>
              <a href={`tel:${SITE.phoneRaw}`} className="ebtn ebtn--line">Call {SITE.phone}</a>
            </div>
          </div>
          {image && (
            <figure className="page-hero__fig">
              <img src={image} alt={`Corporate headshot photography in ${c.name} by Guide Photo Studio`} className="page-hero__bg" fetchpriority="high" />
            </figure>
          )}
        </div>
      </section>

      <section className="esec ecity-intro">
        <div className="container ecity-intro__grid">
          <article className="ecity-intro__copy" data-reveal>
            <h2 className="etitle">{c.introTitle}</h2>
            {c.intro.map((p) => <p key={p.slice(0, 32)}>{p}</p>)}
            <p>
              See our <Link to="/portfolio/headshot">headshot portfolio</Link> and <Link to="/services">all services &amp; pricing</Link>,
              or <Link to="/about">meet the studio</Link>.
            </p>
          </article>
          <aside className="ecity-facts" data-reveal style={{ '--d': '120ms' }} aria-label={`Corporate photography in ${c.name} at a glance`}>
            <h3>At a glance</h3>
            <dl>{c.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            <a href="#corporate-enquiry" className="elink">Get a proposal <IconArrow width={14} height={14} /></a>
          </aside>
        </div>
      </section>

      <CorporateServices withForm className="ecorp--page" />

      <section className="esec ecity-faq">
        <div className="container ecity-faq__inner">
          <div className="ehead ehead--center" data-reveal>
            <div>
              <p className="eyebrow">FAQs</p>
              <h2 className="etitle">Corporate photography in {c.name}: <em>your questions</em></h2>
            </div>
          </div>
          <Faq items={faqs} />
        </div>
      </section>

      {others.length > 0 && (
        <section className="esec ecity-more">
          <div className="container">
            <h2 className="ecity-more__title">Corporate photography across Delhi NCR</h2>
            <ul className="ecity-more__list">
              {others.map((x) => <li key={x.slug}><Link to={corporatePath(x.slug)}>Corporate photographers in {x.name}</Link></li>)}
            </ul>
            {wed && <p className="ecity-more__alt">Planning a wedding? See <Link to={cityPath(wed.slug)}>wedding photographers in {wed.name}</Link>.</p>}
          </div>
        </section>
      )}
    </>
  );
}

/** Catch-all route: a city landing page if the URL matches, otherwise the 404 page. */
export function CityOrNotFound() {
  const { pathname } = useLocation();
  if (CITY_RX.test(pathname)) return <CityPage key={pathname} />;
  if (CORP_RX.test(pathname)) return <CorporateCityPage key={pathname} />;
  return <NotFound />;
}
