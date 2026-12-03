/**
 * City landing pages: /wedding-photographers-in-<slug>.
 * One source for the page content (served at /api/cities), its <head> tags, JSON-LD and the sitemap (seo.js).
 *
 * Keep each city's copy genuinely different: pages that only swap the city name are treated by Google as
 * "doorway pages". To add a city, append an entry with its own intro, locations and FAQs.
 */
export const CITIES = [
  {
    slug: 'noida',
    name: 'Noida',
    region: 'Uttar Pradesh',
    title: 'Wedding Photographers in Noida | Guide Photo Studio',
    description: 'Candid wedding photographers in Noida since the 1940s. Wedding photography, cinematic films & pre-wedding shoots from our Sector 37 studio. Check your date.',
    image: '/images/wedding/w05.jpg',
    lead: 'Noida is home. Our studio has stood in Arun Vihar, Sector 37 for four generations, and most of the weddings we photograph are a short drive away.',
    introTitle: 'A Noida family studio for your Noida wedding',
    intro: [
      'Guide Photo Studio began in Noida with the late Shri Parvesh Chopra, was built up by his son Sandeep Chopra, and today is led creatively by Sarthak Chopra. When you book us for a wedding in Noida you are booking the people whose names are on the door, not a team you will meet for the first time on the day.',
      'Noida weddings move quickly: a haldi at home in the morning, a banquet or farmhouse baraat in the evening, and a pheras that runs well past midnight. Being local means we can walk your venue in advance, plan the light for each function, and be back the next morning for the vidaai without travel days added to your bill.',
      'Our coverage blends candid storytelling with posed family portraits, so the grandparents get their group photos and you get the unguarded moments in between. Every wedding is delivered as 500–1000 edited images in an online gallery, with cinematic films and premium albums available in our packages.',
    ],
    facts: [
      ['Studio', 'Arun Vihar, Sector 37, Noida'],
      ['Travel', 'No outstation travel or stay to add'],
      ['Team', 'Lead photographers Sandeep & Sarthak Chopra'],
    ],
    spots: [
      ['Okhla Bird Sanctuary', 'Wetland paths and open sky at the Delhi–Noida border, best at sunrise.'],
      ['Noida Botanical Garden', 'Shaded walkways and greenery for a soft, natural look.'],
      ['Our Sector 37 studio', 'Controlled lighting and backdrops for portraits in any weather.'],
    ],
    faqs: [
      ['How far in advance should we book a wedding photographer in Noida?', 'For the October–February wedding season, couples usually book 4–8 months ahead, because popular muhurat dates fill quickly. Off-season dates can often be booked a few weeks out. Send us your date and we will confirm availability, usually the same day.'],
      ['Can we visit your studio in Noida before booking?', 'Yes. The studio is at 2013, near AVCC Club, Arun Vihar, Sector 37, Noida, open every day from 9 AM to 9 PM. Come and see albums and prints in person, and meet the photographers who will shoot your wedding.'],
      ['Do you also shoot pre-wedding and portrait sessions in Noida?', 'Yes. Alongside weddings we photograph pre-wedding stories, engagements, family portraits and professional headshots, on location around Noida or in our studio.'],
    ],
  },
  {
    slug: 'greater-noida',
    name: 'Greater Noida',
    region: 'Uttar Pradesh',
    title: 'Wedding Photographers in Greater Noida | Guide Studio',
    description: 'Wedding photographers for Greater Noida resort, banquet and farmhouse weddings. Candid photography, wedding films & pre-wedding shoots by Guide Photo Studio.',
    image: '/images/wedding/w12.jpg',
    lead: 'Wide lawns, resort venues and long open evenings: Greater Noida weddings have room to breathe, and we shoot them that way.',
    introTitle: 'Photographing Greater Noida’s resort and lawn weddings',
    intro: [
      'Greater Noida weddings tend to be big, outdoor and spread out: resort lawns along the Expressway, farmhouses with separate mandap and dinner areas, and banquet halls built for several hundred guests. That scale changes how a wedding should be covered, with more ground to move across and more light changes between functions.',
      'We plan coverage around that. Our team splits between the couple and the guests during the baraat and the entry, and we bring lighting suited to large outdoor spaces after sunset, so the pheras look as good as the golden-hour portraits.',
      'Greater Noida is a straight run down the Noida–Greater Noida Expressway from our Sector 37 studio, so we can do a recce of your venue before the day and there is no outstation travel or stay to arrange.',
    ],
    facts: [
      ['From our studio', 'Down the Noida–Greater Noida Expressway'],
      ['Travel', 'No outstation travel or stay to add'],
      ['Best for', 'Lawn, resort & large banquet weddings'],
    ],
    spots: [
      ['Surajpur Wetland', 'A lake, reeds and birdlife for a calm, natural pre-wedding story.'],
      ['Resort lawns and gardens', 'Many Greater Noida venues allow a portrait session on the grounds before the event.'],
      ['Open roads at golden hour', 'Wide, quiet stretches for cinematic couple shots and car frames.'],
    ],
    faqs: [
      ['Do you cover large outdoor weddings in Greater Noida?', 'Yes. For big lawn and resort weddings we recommend a fuller team, so one photographer stays with the couple while others cover guests and rituals. We will suggest the right team size when you share your guest count and functions.'],
      ['Is there a travel charge for weddings in Greater Noida?', 'Greater Noida is within Delhi NCR and a short drive from our Noida studio, so there is no outstation travel or stay to arrange. Your quote shows the full cost upfront.'],
      ['Can you visit our Greater Noida venue before the wedding?', 'Yes. A venue visit helps us plan where the light falls for each function and where to set up portraits. Ask for one when you confirm your booking.'],
    ],
  },
  {
    slug: 'delhi',
    name: 'Delhi',
    region: 'Delhi',
    title: 'Wedding Photographers in Delhi | Guide Photo Studio',
    description: 'Candid wedding photographers in Delhi for farmhouse, hotel and home weddings. Cinematic wedding films & pre-wedding shoots by a family studio. Check your date.',
    image: '/images/wedding/w15.jpg',
    lead: 'From South Delhi farmhouses to five-star ballrooms and family homes in the old city, Delhi weddings come in every scale. We have been photographing them for decades.',
    introTitle: 'Wedding photography across Delhi',
    intro: [
      'A Delhi wedding can mean a farmhouse in Chhatarpur with a mandap under the stars, a hotel ballroom with a tightly timed program, or a sangeet at home with the whole extended family. Each needs a different approach: discretion and speed in a hotel, wide storytelling at a farmhouse, and patience with the many relatives in a family home.',
      'Our photographers are used to Delhi’s pace and its traffic. We plan arrival times around your functions, keep a second photographer on the guests while the lead stays with the couple, and make sure the family portraits everyone remembers are actually taken.',
      'We are based just across the Yamuna in Noida, so Delhi is part of our everyday working area. There is no outstation travel or stay to add, and we can visit your venue before the wedding.',
    ],
    facts: [
      ['From our studio', 'Across the river in Noida'],
      ['Travel', 'No outstation travel or stay to add'],
      ['Best for', 'Farmhouse, hotel & home weddings'],
    ],
    spots: [
      ['Lodhi Garden', 'Old tombs, tall trees and lawns, a classic Delhi pre-wedding setting.'],
      ['Sunder Nursery', 'Restored Mughal gardens and monuments with beautiful morning light.'],
      ['Hauz Khas', 'Lakeside ruins and village lanes for a mix of heritage and city.'],
    ],
    faqs: [
      ['Do we need a permit for a pre-wedding shoot at Delhi monuments?', 'Some protected monuments and gardens require advance permission or a fee for professional photography, and rules change from time to time. We will tell you what each location needs while planning your shoot.'],
      ['Do you photograph hotel weddings with fixed timings in Delhi?', 'Yes. For hotel weddings we work to the venue’s schedule, plan portraits in the gaps between functions, and coordinate with your planner so nothing is missed.'],
      ['Is there a travel charge for weddings in Delhi?', 'Delhi is part of our home area in Delhi NCR, so there is no outstation travel or stay to arrange. Your quote shows the full cost upfront.'],
    ],
  },
  {
    slug: 'gurgaon',
    name: 'Gurgaon',
    region: 'Haryana',
    title: 'Wedding Photographers in Gurgaon | Guide Photo Studio',
    description: 'Wedding photographers in Gurgaon (Gurugram) for hotel, resort and farmhouse weddings. Candid photos, cinematic films & pre-wedding shoots. Check your date.',
    image: '/images/wedding/w08.jpg',
    lead: 'Gurgaon’s hotels, Aravalli resorts and farmhouses make for polished, modern weddings. We bring a candid, cinematic eye to match.',
    introTitle: 'Candid wedding photography in Gurgaon (Gurugram)',
    intro: [
      'Gurgaon weddings are often hosted at large hotels, resorts on the edge of the Aravallis, or farmhouses along the city’s quieter roads. Venues are polished and programs are tightly planned, so the photography has to be both well organised and unobtrusive.',
      'We work alongside your planner and venue team, plan portrait time into the schedule rather than hoping for it, and use the venue’s architecture and gardens for couple portraits that feel modern without looking staged.',
      'Gurgaon is within Delhi NCR, so there is no outstation travel or stay to add, and we can visit the venue beforehand to plan light and locations.',
    ],
    facts: [
      ['Also known as', 'Gurugram'],
      ['Travel', 'No outstation travel or stay to add'],
      ['Best for', 'Hotel, resort & farmhouse weddings'],
    ],
    spots: [
      ['Sultanpur National Park', 'Lakes and birdlife on the city’s edge, lovely in winter mornings.'],
      ['Damdama Lake', 'Water, hills and open skies within an easy drive.'],
      ['Aravalli Biodiversity Park', 'Rugged trails and greenery for a natural, earthy look.'],
    ],
    faqs: [
      ['Do you work with wedding planners at Gurgaon hotels and resorts?', 'Yes. We share our shot plan with your planner, align with the venue’s timings, and agree where and when portraits will be taken so the day runs smoothly.'],
      ['Is there a travel charge for weddings in Gurgaon?', 'Gurgaon is within Delhi NCR, so there is no outstation travel or stay to arrange. Your quote shows the full cost upfront.'],
      ['Can you shoot a pre-wedding in Gurgaon and the wedding elsewhere?', 'Of course. Many couples shoot their pre-wedding near home and the wedding at another city or a destination. We can plan both together.'],
    ],
  },
  {
    slug: 'ghaziabad',
    name: 'Ghaziabad',
    region: 'Uttar Pradesh',
    title: 'Wedding Photographers in Ghaziabad | Guide Photo Studio',
    description: 'Wedding photographers in Ghaziabad, Indirapuram and Raj Nagar Extension. Candid wedding photography, films & pre-wedding shoots by Guide Photo Studio, Noida.',
    image: '/images/wedding/w20.jpg',
    lead: 'Indirapuram, Vaishali, Raj Nagar Extension: Ghaziabad sits right next to our Noida studio, and its family weddings are some of our favourites to photograph.',
    introTitle: 'Family weddings in Ghaziabad, photographed with care',
    intro: [
      'Ghaziabad weddings are often deeply family-centred, with functions at home, in the neighbourhood and at banquet halls across Indirapuram, Vaishali and Raj Nagar Extension. They are full of relatives, rituals and small moments that are easy to miss in a crowded room.',
      'Our approach is to stay close and quiet: candid coverage of the rituals, careful family groupings so every side of the family is photographed, and couple portraits planned into the day without taking you away from your guests for long.',
      'Ghaziabad borders Noida, so we can be at your home for an early-morning haldi and at the banquet that evening without any outstation travel or stay to add.',
    ],
    facts: [
      ['Areas we cover', 'Indirapuram, Vaishali, Raj Nagar Ext. & more'],
      ['Travel', 'No outstation travel or stay to add'],
      ['Best for', 'Home functions & banquet weddings'],
    ],
    spots: [
      ['City Forest, Ghaziabad', 'Greenery, a lake and open spaces for a relaxed outdoor story.'],
      ['Our Noida studio', 'Next door in Sector 37, for portraits whatever the weather.'],
      ['Home and neighbourhood', 'Your own home often makes the most personal pre-wedding backdrop.'],
    ],
    faqs: [
      ['Do you cover home functions like haldi and mehendi in Ghaziabad?', 'Yes. Many Ghaziabad weddings begin at home, and those functions are often the most emotional. We cover them as part of your wedding package.'],
      ['Is there a travel charge for weddings in Ghaziabad?', 'Ghaziabad is right next to our Noida studio and within Delhi NCR, so there is no outstation travel or stay to arrange. Your quote shows the full cost upfront.'],
      ['How do we confirm our wedding date?', 'A 50% advance secures your date, and the balance is due on the event day. Editing begins once the final payment is received.'],
    ],
  },
  {
    slug: 'faridabad',
    name: 'Faridabad',
    region: 'Haryana',
    title: 'Wedding Photographers in Faridabad | Guide Photo Studio',
    description: 'Wedding photographers in Faridabad and around Surajkund. Candid wedding photography, cinematic films & pre-wedding shoots by Guide Photo Studio, Delhi NCR.',
    image: '/images/wedding/w03.jpg',
    lead: 'Between the Aravalli hills and the resorts around Surajkund, Faridabad offers some of Delhi NCR’s most scenic wedding settings.',
    introTitle: 'Wedding photography in Faridabad and Surajkund',
    intro: [
      'Faridabad weddings often take place at resorts and farmhouses near Surajkund and along the Aravalli edge, or at banquet halls across the city’s sectors. The greenery and rocky hills here give outdoor functions a backdrop you do not find elsewhere in NCR.',
      'We make the most of it: couple portraits timed for the late-afternoon light over the hills, wide frames that show the venue, and candid coverage of the baraat, jaimala and pheras as they really happened.',
      'Faridabad is within Delhi NCR, so there is no outstation travel or stay to add, and we are happy to see your venue before the wedding.',
    ],
    facts: [
      ['Near', 'Surajkund & the Aravalli hills'],
      ['Travel', 'No outstation travel or stay to add'],
      ['Best for', 'Resort, farmhouse & banquet weddings'],
    ],
    spots: [
      ['Around Surajkund', 'Stone steps, open grounds and hills for a timeless look.'],
      ['Aravalli hill trails', 'Rocky ridges and wide views, beautiful at sunset.'],
      ['Badkhal area', 'Open landscapes and greenery on the city’s edge.'],
    ],
    faqs: [
      ['Do you shoot weddings at resorts near Surajkund?', 'Yes. Resort and farmhouse weddings around Surajkund are a great fit for our style, and we plan portraits around the venue’s gardens and the hills behind them.'],
      ['Is there a travel charge for weddings in Faridabad?', 'Faridabad is within Delhi NCR, so there is no outstation travel or stay to arrange. Your quote shows the full cost upfront.'],
      ['What will we receive after the wedding?', '500–1000 professionally edited images in high and low resolution through an online gallery. Premium packages add a customisable album, and wedding films include a 5–30 minute film plus a short teaser.'],
    ],
  },
  {
    slug: 'jaipur',
    name: 'Jaipur',
    region: 'Rajasthan',
    title: 'Destination Wedding Photographers in Jaipur | Guide Studio',
    description: 'Destination wedding photographers in Jaipur for palace, heritage-hotel and resort weddings. Candid photography & cinematic films by Guide Photo Studio, Noida.',
    image: '/images/wedding/w21.jpg',
    lead: 'Palaces, havelis and heritage hotels: Jaipur is made for a destination wedding, and for photographs that feel as grand as the setting.',
    introTitle: 'Destination wedding photography in Jaipur',
    intro: [
      'A Jaipur wedding is usually a destination wedding: two or three days of functions at a palace hotel, a heritage haveli or a resort outside the city, with guests travelling in from across the country. That calls for a team that can plan ahead, travel with you and stay with the story across every function.',
      'We travel from our Noida studio with a full team of photographers and cinematographers, scout the venue on arrival, and use the architecture (the courtyards, arches, jharokhas and lawns) as part of your story rather than just a backdrop. Our film of Subhangi & Manu at The Tree House, Jaipur is a good example of how we work there.',
      'For outstation weddings, travel, local transport and stay are covered by the client. We are happy to book these for you and add them to your invoice, so planning stays simple.',
    ],
    facts: [
      ['Wedding type', 'Destination, over 2–3 days'],
      ['Travel', 'Travel & stay billed at actuals'],
      ['Best for', 'Palace, heritage & resort weddings'],
    ],
    spots: [
      ['Amer Fort', 'Golden ramparts and courtyards for a regal pre-wedding.'],
      ['Nahargarh', 'Hilltop views over the Pink City at sunset.'],
      ['Jal Mahal & the old city', 'Lakeside views and colourful bazaars for a vibrant story.'],
    ],
    faqs: [
      ['How do travel and stay work for a Jaipur wedding?', 'For outstation weddings, travel, local transport and stay for our team are covered by the client. We can book these for you and add them to your invoice at actual cost.'],
      ['Do we need permission to shoot at Jaipur forts and monuments?', 'Some forts and monuments require advance permission or a fee for professional photography, and timings vary. We will tell you what each location needs while planning your shoot.'],
      ['Can you cover all the functions of a multi-day Jaipur wedding?', 'Yes. We plan coverage across every day and function (mehendi, haldi, sangeet, wedding and reception) and travel as a team so the same people stay with your story throughout.'],
    ],
  },
];

export const cityBySlug = (slug) => CITIES.find((c) => c.slug === slug) || null;
export const cityPath = (slug) => `/wedding-photographers-in-${slug}`;

/**
 * Corporate landing pages: /corporate-photographers-in-<slug>. Same rules as above: each city's copy must be its own.
 * The services list and enquiry form on the page come from the site's corporate section.
 */
export const CORPORATE_CITIES = [
  {
    slug: 'noida',
    name: 'Noida',
    region: 'Uttar Pradesh',
    title: 'Corporate Photographers in Noida | Guide Photo Studio',
    description: 'Corporate photographers in Noida for conferences, office events, executive headshots, product shoots and company films. A Sector 37 studio. Get a proposal.',
    lead: 'From IT campuses in Sectors 62 and 63 to factories on the city’s industrial belt, Noida businesses are on our doorstep.',
    introTitle: 'Corporate photography and films for Noida businesses',
    intro: [
      'Noida is home to IT and electronics companies, media houses around Film City, and a large manufacturing base. That mix needs a photography partner who can shoot a leadership offsite one day and a production line the next.',
      'We cover conferences and annual days, executive and team headshots, product and catalogue photography, factory and industrial documentation, and corporate films and interviews. Because our studio is in Sector 37, we can visit your office for a recce, and shoots that need controlled lighting can happen in the studio itself.',
      'Every project starts with a short brief: what you need, when and where. We reply with a tailored proposal and quote.',
    ],
    facts: [['Studio', 'Arun Vihar, Sector 37, Noida'], ['Business hubs', 'Sectors 62/63, Film City, industrial sectors'], ['On-site or studio', 'Both, depending on the brief']],
    faqs: [
      ['Can you shoot employee headshots at our Noida office?', 'Yes. We can photograph headshots on-site at your office or in our Sector 37 studio. Share your headcount and dates and we will plan a schedule that keeps disruption to a minimum.'],
      ['Do you photograph factories and industrial units in Noida?', 'Yes. Industrial and factory photography is one of our corporate services: machinery, processes, people at work and facility overviews, shot with your safety rules in mind.'],
      ['How do we get a quote for corporate photography?', 'Send a short brief through the enquiry form (what you need, when and where) and we will reply with a tailored proposal and quote.'],
    ],
  },
  {
    slug: 'greater-noida',
    name: 'Greater Noida',
    region: 'Uttar Pradesh',
    title: 'Corporate Photographers in Greater Noida | Guide Studio',
    description: 'Corporate and exhibition photographers in Greater Noida: trade shows at India Expo Centre, conferences, industrial shoots and company films. Get a proposal.',
    lead: 'Trade fairs, exhibitions and a growing industrial base make Greater Noida one of NCR’s busiest places for business events.',
    introTitle: 'Exhibition, event and industrial photography in Greater Noida',
    intro: [
      'Greater Noida hosts some of India’s largest trade shows and exhibitions at the India Expo Centre & Mart, alongside industrial areas, universities and corporate campuses. Exhibitors and organisers need fast, reliable coverage: stalls, product launches, keynote sessions and visitor footfall.',
      'We photograph and film exhibitions and conferences, shoot products and stalls, document factories and facilities, and create short social-media content during the event so you can post while it is still happening.',
      'Greater Noida is a direct run down the Expressway from our Noida studio, so there is no outstation travel to add.',
    ],
    facts: [['Known for', 'Trade fairs at India Expo Centre & Mart'], ['Also', 'Industrial areas & corporate campuses'], ['Travel', 'No outstation travel to add']],
    faqs: [
      ['Do you cover trade shows and exhibitions in Greater Noida?', 'Yes. We photograph and film exhibition stalls, product launches, keynote sessions and visitor engagement, and can deliver a quick selection during the event for social media.'],
      ['Can you shoot our products at the exhibition stall?', 'Yes. We can photograph products at your stall, or arrange a cleaner studio-style product shoot before or after the event.'],
      ['How do we get a quote for corporate photography?', 'Send a short brief through the enquiry form (what you need, when and where) and we will reply with a tailored proposal and quote.'],
    ],
  },
  {
    slug: 'delhi',
    name: 'Delhi',
    region: 'Delhi',
    title: 'Corporate Photographers in Delhi | Guide Photo Studio',
    description: 'Corporate event photographers in Delhi for conferences, launches, award nights, executive headshots and corporate films. Delhi NCR studio. Get a proposal.',
    lead: 'Conferences at convention centres, launches in Aerocity hotels, offices in Connaught Place and Okhla: Delhi’s business calendar never stops.',
    introTitle: 'Corporate event photography across Delhi',
    intro: [
      'Delhi hosts national conferences, policy events, product launches and award nights, often at large convention centres and the hotels around Aerocity and central Delhi. These events run to tight schedules and need photographers who know when to stay out of the way and when to get the shot.',
      'We cover keynotes and panels, networking and awards, executive portraits and headshots, and short corporate films and interviews. For multi-hall events we bring more than one photographer so parallel sessions are covered.',
      'We are based just across the river in Noida, so Delhi is part of our everyday working area, with no outstation travel to add.',
    ],
    facts: [['Typical venues', 'Convention centres, Aerocity & central hotels'], ['Offices', 'Connaught Place, Okhla, Nehru Place & more'], ['Travel', 'No outstation travel to add']],
    faqs: [
      ['Can you cover a multi-day conference in Delhi?', 'Yes. For multi-day or multi-hall conferences we plan a team so keynotes, parallel sessions, networking and branding are all covered, with daily selections if you need them.'],
      ['Do you photograph award nights and product launches?', 'Yes. We cover stage moments, winners and guests, brand set-ups and media interactions, and can add a short highlight film.'],
      ['How do we get a quote for corporate photography?', 'Send a short brief through the enquiry form (what you need, when and where) and we will reply with a tailored proposal and quote.'],
    ],
  },
  {
    slug: 'gurgaon',
    name: 'Gurgaon',
    region: 'Haryana',
    title: 'Corporate Photographers in Gurgaon | Guide Photo Studio',
    description: 'Corporate photographers in Gurgaon (Gurugram) for offsites, town halls, executive headshots, brand shoots and company films. Delhi NCR studio. Get a proposal.',
    lead: 'Cyber City towers, Golf Course Road offices and Udyog Vihar campuses: Gurgaon is where many of NCR’s corporate headquarters sit.',
    introTitle: 'Corporate photography and films in Gurgaon (Gurugram)',
    intro: [
      'Gurgaon is home to multinational offices, startups and consulting firms, with town halls, offsites, leadership portraits and brand content happening every week. The work has to look polished and fit your brand guidelines.',
      'We shoot executive and team headshots with consistent lighting across departments, cover town halls and offsites, produce office and culture photography for careers pages, and make short brand films, interviews and social content.',
      'Gurgaon is within Delhi NCR, so there is no outstation travel to add, and we can do a quick recce of your office beforehand.',
    ],
    facts: [['Also known as', 'Gurugram'], ['Business hubs', 'Cyber City, Golf Course Road, Udyog Vihar'], ['Travel', 'No outstation travel to add']],
    faqs: [
      ['Can you keep headshots consistent across a large team?', 'Yes. We set up the same lighting, background and framing for everyone, so headshots shot on different days or floors still match on your website and LinkedIn.'],
      ['Do you shoot office and culture photos for careers pages?', 'Yes. We photograph your workspace, teams at work and candid culture moments for careers pages, employer branding and social media.'],
      ['How do we get a quote for corporate photography?', 'Send a short brief through the enquiry form (what you need, when and where) and we will reply with a tailored proposal and quote.'],
    ],
  },
  {
    slug: 'ghaziabad',
    name: 'Ghaziabad',
    region: 'Uttar Pradesh',
    title: 'Corporate Photographers in Ghaziabad | Guide Photo Studio',
    description: 'Corporate and industrial photographers in Ghaziabad: factory documentation, product and catalogue shoots, company events and films. Noida-based studio.',
    lead: 'Ghaziabad’s industrial areas and growing businesses sit right next to our Noida studio.',
    introTitle: 'Industrial, product and event photography in Ghaziabad',
    intro: [
      'Ghaziabad has long been one of NCR’s manufacturing centres, with industrial areas such as Sahibabad and units along the Meerut Road, alongside schools, hospitals and growing local businesses.',
      'For manufacturers we document facilities, machinery and processes, and shoot products for catalogues, websites and marketplaces. For businesses and institutions we cover annual days, inaugurations and events, and make short company profile films.',
      'Ghaziabad borders Noida, so a site visit before the shoot is easy, and there is no outstation travel to add.',
    ],
    facts: [['Industrial areas', 'Sahibabad, Meerut Road & more'], ['Best for', 'Factory, product & catalogue shoots'], ['Travel', 'No outstation travel to add']],
    faqs: [
      ['Do you shoot product catalogues for manufacturers in Ghaziabad?', 'Yes. We photograph products on clean backgrounds for catalogues, websites and marketplaces, and in context at your facility.'],
      ['Can you make a company profile film for our factory?', 'Yes. Corporate films and company profile videos are one of our services: facility walkthroughs, processes, leadership interviews and a clear story of what you make.'],
      ['How do we get a quote for corporate photography?', 'Send a short brief through the enquiry form (what you need, when and where) and we will reply with a tailored proposal and quote.'],
    ],
  },
  {
    slug: 'faridabad',
    name: 'Faridabad',
    region: 'Haryana',
    title: 'Corporate Photographers in Faridabad | Guide Photo Studio',
    description: 'Corporate and industrial photographers in Faridabad for factory shoots, product photography, corporate films and company events. NCR studio. Get a quote.',
    lead: 'Faridabad is one of Haryana’s biggest industrial cities, and its factories and businesses have stories worth showing well.',
    introTitle: 'Industrial and corporate photography in Faridabad',
    intro: [
      'Faridabad’s economy is built on manufacturing, from engineering and auto components to consumer goods, with large industrial sectors across the city. Companies here need imagery for websites, tenders, investor decks and trade fairs.',
      'We document plants and processes safely and accurately, photograph products for catalogues, shoot leadership portraits, and make corporate films that explain what you do. We also cover company events, dealer meets and annual days.',
      'Faridabad is within Delhi NCR, so there is no outstation travel to add.',
    ],
    facts: [['Known for', 'Engineering & manufacturing'], ['Best for', 'Factory, product & corporate film shoots'], ['Travel', 'No outstation travel to add']],
    faqs: [
      ['Do you follow factory safety rules during shoots in Faridabad?', 'Yes. We follow your site’s safety rules and PPE requirements, and agree in advance which areas and processes can be photographed.'],
      ['Can you photograph a dealer meet or annual day in Faridabad?', 'Yes. We cover company events end to end: stage moments, awards, guests and team photos, with an optional highlight film.'],
      ['How do we get a quote for corporate photography?', 'Send a short brief through the enquiry form (what you need, when and where) and we will reply with a tailored proposal and quote.'],
    ],
  },
];

export const corporateBySlug = (slug) => CORPORATE_CITIES.find((c) => c.slug === slug) || null;
export const corporatePath = (slug) => `/corporate-photographers-in-${slug}`;
