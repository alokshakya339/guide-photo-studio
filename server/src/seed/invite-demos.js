/**
 * Demo wedding invitations used by the "See a live demo" links on /invites.
 * Safe to run any time (and on production): it creates or refreshes only these demo slugs.
 *
 *   npm run seed:invite-demos --prefix server
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import { Invitation } from '../invites/models.js';

const W = (n) => `/images/wedding/w${String(n).padStart(2, '0')}.jpg`;

const shared = {
  partner1: 'Riya', partner2: 'Raman',
  headline: 'invite you to celebrate their wedding',
  families: 'Mr. Rakesh & Mrs. Sunita Sharma and Mr. Anil & Mrs. Kavita Kapoor request the pleasure of your company',
  weddingDate: '2027-02-14',
  city: 'Mussoorie, Uttarakhand',
  hashtag: '#RiyaWedsRaman',
  coverPhoto: W(12),
  couplePhoto: W(15),
  gallery: [W(1), W(4), W(5), W(8), W(14)],
  couple: {
    p1Parents: 'Daughter of Mr. Rakesh & Mrs. Sunita Sharma',
    p1Bio: 'An architect who sketches every sunrise she sees — and has seen more of them than most.',
    p1Photo: '',
    p2Parents: 'Son of Mr. Anil & Mrs. Kavita Kapoor',
    p2Bio: 'An engineer who plans every trek down to the last snack, and still forgets his jacket.',
    p2Photo: '',
  },
  timeline: [
    { year: '2019', title: 'A wrong turn', text: 'Two lost hikers, one map, and a long argument about which way was north.' },
    { year: '2022', title: 'Base camp', text: 'Weekend climbs became weekday dinners, and the map stayed in one backpack.' },
    { year: '2026', title: 'The summit', text: 'At the top of a misty ridge, a ring came out of a snack pouch. She said yes.' },
  ],
  events: [
    { name: 'Haldi', date: '2027-02-12', time: '10:00 AM', venue: 'Pine Courtyard', address: 'Kempty Road, Mussoorie, Uttarakhand 248179', dressCode: 'Bright and easy — it will get messy.', colors: ['#f2c14e', '#f7e1a0', '#ffffff'] },
    { name: 'Mehendi', date: '2027-02-12', time: '4:00 PM', venue: 'Pine Courtyard', address: 'Kempty Road, Mussoorie, Uttarakhand 248179', dressCode: 'Garden greens and florals.', colors: ['#5b8c3a', '#a8cf5f', '#efe6cf'] },
    { name: 'Sangeet', date: '2027-02-13', time: '7:00 PM', venue: 'Ridge Ballroom', address: 'Camel’s Back Road, Mussoorie, Uttarakhand 248179', dressCode: 'Indo-western', colors: [] },
    { name: 'Wedding & Reception', date: '2027-02-14', time: '6:00 PM onwards', venue: 'Cloud Meadow Lawn', address: 'Landour Cantt, Mussoorie, Uttarakhand 248179', dressCode: 'Traditional finery with a touch of gold.', colors: ['#b8902f', '#8c2f2f', '#f3ead8'] },
  ],
  family: [
    { name: 'Rohan Sharma', relation: 'Brother of the bride', photo: '' },
    { name: 'Isha Kapoor', relation: 'Sister of the groom', photo: '' },
  ],
  contacts: [
    { name: 'Rakesh Sharma', role: 'Bride’s family', phone: '+919205128749' },
    { name: 'Anil Kapoor', role: 'Groom’s family', phone: '+919205128749' },
  ],
  rsvpEnabled: true,
  rsvpDeadline: '2027-01-31',
  wishesEnabled: true,
  showStudioCta: true,
  package: 'luxury',
  paymentStatus: 'waived',
  status: 'preview', // reachable only with the preview link, like the /invites page uses
  notes: 'Demo invitation for the /invites page. Recreate with: npm run seed:invite-demos --prefix server',
};

// slugs + preview tokens must match the DEMO links in client/src/pages/Invites.jsx
const DEMOS = [
  { slug: 'riya-raman-editorial', template: 'editorial', previewToken: '7ac156702610955deecc28c4d9424765' },
  { slug: 'riya-raman-demo', template: 'royal', previewToken: '0b791c53afd83aafb416a2256d7c89c6' },
  { slug: 'riya-raman-floral', template: 'floral', previewToken: 'bebaa3acc2a1d8d43bc4b678c7509d00', coverPhoto: W(17) },
  { slug: 'riya-raman-marigold', template: 'marigold', previewToken: '02a72dc65bdb456a7a2082dd44502510', coverPhoto: W(5) },
  { slug: 'riya-raman-midnight', template: 'midnight', previewToken: '57643efa6d353dd83cf150ca17510f59', coverPhoto: '/images/home/couple-3.jpg' },
  { slug: 'riya-raman-minimal', template: 'minimal', previewToken: 'a99a3ad51dde1edc1f3033601cfd618c', coverPhoto: '/images/home/couple-4.jpg' },
  { slug: 'riya-raman-temple', template: 'temple', previewToken: '3f9c1e7a5b2d48c6a0e4f71b9d2c86e5', coverPhoto: W(5) },
  { slug: 'riya-raman-scroll', template: 'scroll', previewToken: 'c4e82a1f9b6d4073a5e1d8f2b7c39a60', coverPhoto: W(17) },
  {
    slug: 'riya-raman-rajwada', template: 'rajwada', previewToken: '5d2a9e7c1b4f4a38b6e0c3d9f8a17e42', coverPhoto: '/images/home/couple-2.jpg',
    family: [
      { name: 'Shri Suresh Sharma & Family', relation: 'Chacha-Chachi' },
      { name: 'Shri Manoj Sharma & Family', relation: 'Tau-Tai' },
      { name: 'Smt. Asha Gupta & Family', relation: 'Bua' },
      { name: 'Shri Rajendra Mehta & Family', relation: 'Mama-Mami' },
    ],
  },
  { slug: 'riya-raman-cinema', template: 'cinema', previewToken: '922b94249195d7ac74f78b3ed21bfd9a', coverPhoto: '/images/home/couple-1.jpg', heroScene: 'meadow',
    story: 'Two lost hikers, one folded map and a long argument about which way was north. Somewhere between the wrong turn and the summit, we stopped arguing about directions and started walking the same way.' },
  {
    slug: 'riya-raman-shoreline', template: 'shoreline', previewToken: 'e5c1a7f39b2d4e8a96f0b3d7c4a1e258', coverPhoto: W(14), couplePhoto: W(14),
    headline: 'Together by the sea', city: 'Candolim, North Goa',
    families: 'Mr. Rakesh & Mrs. Sunita Sharma and Mr. Anil & Mrs. Kavita Kapoor invite you to the wedding of their children',
    timeline: [
      { year: '2019', title: 'A borrowed umbrella', text: 'A monsoon afternoon on a Goa beach, one umbrella and two strangers who had to share it.' },
      { year: '2022', title: 'Sunset regulars', text: 'Every trip back ended at the same shack, watching the same sun go down.' },
      { year: '2026', title: 'Written in the sand', text: 'He wrote the question at low tide. She answered before the waves could.' },
    ],
    events: [
      { name: 'Haldi', date: '2027-02-12', time: '10:00 AM', venue: 'The Palm Deck', address: 'Candolim Beach Road, North Goa 403515', dressCode: 'Yellow and white, barefoot friendly.', colors: ['#f2c14e', '#fff3c4', '#ffffff'] },
      { name: 'Sangeet', date: '2027-02-13', time: '7:00 PM', venue: 'Shoreline Lawns', address: 'Candolim Beach Road, North Goa 403515', dressCode: 'Breezy Indo-western', colors: ['#1d7f86', '#e0745a', '#f1e2c8'] },
      { name: 'Wedding by the sea', date: '2027-02-14', time: '5:00 PM · sunset pheras', venue: 'Sunset Point Beach', address: 'Sinquerim, North Goa 403515', dressCode: 'Pastels and light fabrics.', colors: ['#f7c6c0', '#bfe5e1', '#fff6e3'] },
    ],
    essentials: [
      { label: 'Weather', text: 'Sunny days around 31°, breezy evenings. Bring sunglasses and a light shawl for the night.' },
      { label: 'Stay for staff', text: 'Rooms for drivers and staff are booked at Sea Breeze Lodge, a two-minute walk from the venue.' },
      { label: 'Parking', text: 'Valet parking is available at the venue for all functions.' },
      { label: 'Getting here', text: 'Goa airport (GOX) is 45 minutes away. Write to us and we will arrange your pickup.' },
    ],
  },
  {
    slug: 'simran-harjot-phulkari', template: 'phulkari', previewToken: '7d3f9a2c6e1b4d58a0c9e4b2f6a8d1c3',
    partner1: 'Simran', partner2: 'Harjot', hashtag: '#SimranDiHarjot',
    headline: 'With the grace of Waheguru', city: 'Chandigarh, Punjab', coverPhoto: W(12), couplePhoto: W(12),
    families: 'S. Harbhajan Singh & Sardarni Manjit Kaur and S. Gurdeep Singh & Sardarni Jaswinder Kaur request the honour of your presence',
    couple: {
      p1Parents: 'Daughter of S. Harbhajan Singh & Sardarni Manjit Kaur',
      p1Bio: 'A doctor who hums Punjabi folk songs on night shifts and makes the best makki di roti in the family.',
      p1Photo: '',
      p2Parents: 'Son of S. Gurdeep Singh & Sardarni Jaswinder Kaur',
      p2Bio: 'An architect who never misses a Sunday at the gurdwara langar, and never wins an argument with his sister.',
      p2Photo: '',
    },
    timeline: [
      { year: '2020', title: 'A seva shift', text: 'Two volunteers, one langar hall and a mountain of rotis to serve.' },
      { year: '2023', title: 'The families meet', text: 'Over tea and pinnis, both mothers decided long before we did.' },
      { year: '2026', title: 'The roka', text: 'Rings, blessings, and more bhangra than either of us expected.' },
    ],
    events: [
      { name: 'Jaggo', date: '2027-02-12', time: '8:00 PM onwards', venue: 'Family residence', address: 'Sector 9, Chandigarh 160009', dressCode: 'Bright Punjabi colours.', colors: ['#e98a15', '#d9476b', '#2f7d4a'] },
      { name: 'Mehndi & Sangeet', date: '2027-02-13', time: '5:00 PM', venue: 'The Rose Lawns', address: 'Sector 16, Chandigarh 160015', dressCode: 'Greens and pinks.', colors: ['#5b8c3a', '#f2a7c0', '#fff3c4'] },
      { name: 'Anand Karaj', date: '2027-02-14', time: '9:30 AM · followed by langar', venue: 'Gurdwara Sahib', address: 'Sector 34, Chandigarh 160022', dressCode: 'Traditional. Please cover your head inside the gurdwara.', colors: ['#e98a15', '#fff7e6', '#8e1b1b'] },
      { name: 'Reception', date: '2027-02-14', time: '7:30 PM', venue: 'Lake View Ballroom', address: 'Sector 6, Chandigarh 160001', dressCode: 'Evening formal.', colors: [] },
    ],
    essentials: [
      { label: 'Weather', text: 'Cool February mornings around 10°, up to 22° in the day. Bring a warm shawl for the Jaggo night.' },
      { label: 'At the gurdwara', text: 'Please cover your head and leave your shoes at the joda ghar. Rumals will be available at the entrance.' },
      { label: 'Stay for staff', text: 'We recommend Hotel Pine Lodge near the venue for drivers and staff.' },
      { label: 'Parking', text: 'Valet parking will be available for all our guests at every venue.' },
    ],
    contacts: [
      { name: 'Harbhajan Singh', role: 'Bride’s family', phone: '+919205128749' },
      { name: 'Gurdeep Singh', role: 'Groom’s family', phone: '+919205128749' },
    ],
  },
  {
    slug: 'simran-harjot-lanterns', template: 'lanternsky', previewToken: '4b8e2f6a1c9d4370b5e8a2d6f1c4e9b7',
    partner1: 'Simran', partner2: 'Harjot', hashtag: '#SimranDiHarjot', city: 'Chandigarh, Punjab',
    coverPhoto: W(14), couplePhoto: W(14), gallery: [W(12), W(17), W(4), W(19), W(15)],
    families: 'S. Harbhajan Singh & Sardarni Manjit Kaur and S. Gurdeep Singh & Sardarni Jaswinder Kaur',
    story: 'We are both so delighted that you are able to join us in celebrating what we hope will be one of the happiest days of our lives. The affection shown to us by so many people since our roka has touched us deeply, and we would like to thank everyone most sincerely for their kindness. We are looking forward to seeing you at the wedding.',
    couple: { p1Parents: 'Daughter of S. Harbhajan Singh & Sardarni Manjit Kaur', p1Bio: 'A doctor who hums old Punjabi folk songs through night shifts.', p1Photo: '', p2Parents: 'Son of S. Gurdeep Singh & Sardarni Jaswinder Kaur', p2Bio: 'An architect who has never missed a Sunday at the langar.', p2Photo: '' },
    timeline: [
      { year: '2020', title: 'A seva shift at the langar hall', text: '' },
      { year: '2023', title: 'The families meet over tea', text: '' },
      { year: '2026', title: 'Roka, rings and bhangra', text: '' },
    ],
    events: [
      { name: 'Mehndi', date: '2027-02-11', time: '4:00 PM onwards', venue: 'The Rose Lawns', address: 'Sector 16, Chandigarh 160015', dressCode: 'Greens and pinks.' },
      { name: 'Jaggo', date: '2027-02-12', time: '8:00 PM onwards', venue: 'Family residence', address: 'Sector 9, Chandigarh 160009', dressCode: 'Bright Punjabi colours.' },
      { name: 'Sangeet', date: '2027-02-13', time: '7:00 PM', venue: 'Lake View Ballroom', address: 'Sector 6, Chandigarh 160001', dressCode: 'Indo-western.' },
      { name: 'Anand Karaj', date: '2027-02-14', time: '9:30 AM · followed by langar', venue: 'Gurdwara Sahib', address: 'Sector 34, Chandigarh 160022', dressCode: 'Traditional. Please cover your head.' },
      { name: 'Reception', date: '2027-02-14', time: '7:30 PM', venue: 'Lake View Ballroom', address: 'Sector 6, Chandigarh 160001', dressCode: 'Evening formal.' },
    ],
    essentials: [
      { label: 'Weather', text: 'Mostly clear, around 10° in the morning and up to 22° in the day.' },
      { label: 'Staff', text: 'We recommend Hotel Pine Lodge near the venue for drivers and staff.' },
      { label: 'Parking', text: 'Valet parking for all our guests will be available at the venue.' },
    ],
  },
  { slug: 'riya-raman-codex', template: 'codex', previewToken: '8b1d5f3e7a2c4e96b0d4a8f1c6e37b25', coverPhoto: '/images/home/couple-2.jpg' },
];

await mongoose.connect(process.env.MONGO_URI);
for (const d of DEMOS) {
  const res = await Invitation.findOneAndUpdate({ slug: d.slug }, { $set: { ...shared, ...d } }, { upsert: true, new: true, runValidators: true });
  console.log(`✓ ${res.slug} (${res.template}) → /invite/${res.slug}?preview=${res.previewToken}`);
}
await mongoose.disconnect();
