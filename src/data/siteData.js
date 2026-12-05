// Default / fallback content. The live content is saved from the Dashboard (/admin) into Supabase
// and overrides these values. If Supabase is not set up yet, the site simply shows this content.
export const defaultSite = {
  // Background music link (set from the Dashboard → গান). Leave empty to hide the music button.
  musicUrl: '',
  musicVolume: 0.6,      // 0 to 1
  autoScroll: true,      // the page scrolls by itself 4 seconds after the envelope opens
  scrollSpeed: 60,       // auto-scroll speed in pixels per second (set from the Dashboard → স্ক্রল)
  brideFirst: false,     // true = bride's name is written first everywhere
  bride: { name: 'বৃষ্টি', full: 'বৃষ্টি', father: 'জনাব সুমন রড্রিক্স', mother: 'জনাবা লিলি রড্রিক্স' },
  groom: { name: 'নিলয়', full: 'নিলয়', father: 'জনাব পিটার গমেজ', mother: 'জনাবা মারিয়া গমেজ' },
  weddingDate: '2026-12-28T12:00',
  headline: 'ঈশ্বরের আশীর্বাদে শুরু হচ্ছে আমাদের নতুন জীবন',
  invitation: {
    greeting: 'প্রিয়জন,',
    body: 'দুটি পরিবার, দুটি ঘর, আজ বাঁধা পড়ছে এক নতুন বন্ধনে। জীবনের এই নতুন পথচলায় আপনাদের উপস্থিতি ও প্রার্থনা আমাদের কাছে অনেক আনন্দের। আমাদের এই বিশেষ দিনে আপনাদের পাশে পেলে মুহূর্তটি আরও স্মরণীয় হয়ে উঠবে।',
  },
  blessing: { title: 'আশীর্বাদ ও প্রার্থনা', text: 'ঈশ্বরের ভালোবাসায় দুটি জীবন এক হচ্ছে। আপনাদের প্রার্থনায় আমাদের এই যাত্রা আশীর্বাদময় হোক।', reference: '১ করিন্থীয় ১৩:৪–৭' },
  gallery: [
    { cat: 'যুগল', cap: 'যুগল ছবি ১', ratio: '3/4' }, { cat: 'বিবাহ-পূর্ব', cap: 'বিবাহ-পূর্ব ছবি', ratio: '1/1' },
    { cat: 'বাগদান', cap: 'বাগদানের দিন', ratio: '4/5' }, { cat: 'পরিবার', cap: 'পরিবারের সঙ্গে', ratio: '4/3' },
    { cat: 'যুগল', cap: 'যুগল ছবি ২', ratio: '2/3' }, { cat: 'বিবাহ-পূর্ব', cap: 'এক সন্ধ্যায়', ratio: '1/1' },
  ].map((g, i) => ({ ...g, id: i, src: null })),
  events: [
    { id: 1, name: 'গায়ে হলুদ', start: '2026-12-26T16:00', venue: 'পরিবারের বাড়ির উঠান', address: 'নমুনা ঠিকানা, ঢাকা', hours: 3 },
    { id: 2, name: 'গির্জায় বিবাহ অনুষ্ঠান', start: '2026-12-28T12:00', venue: 'নমুনা গির্জা', address: 'নমুনা ঠিকানা, ঢাকা', hours: 2 },
    { id: 3, name: 'বৌভাত', start: '2026-12-28T19:00', venue: 'নমুনা কমিউনিটি সেন্টার', address: 'নমুনা ঠিকানা, ঢাকা', hours: 3 },
  ],
  schedule: [
    { time: 'সকাল ১১:০০', title: 'বরযাত্রীর আগমন' }, { time: 'সকাল ১১:৩০', title: 'অতিথি অভ্যর্থনা' },
    { time: 'দুপুর ১২:০০', title: 'প্রার্থনা ও বিবাহ অনুষ্ঠান' }, { time: 'দুপুর ১:০০', title: 'আংটি বদল ও ছবি তোলা' },
    { time: 'দুপুর ২:০০', title: 'প্রীতিভোজ' },
  ],
  gift: 'আপনাদের উপস্থিতি, ভালোবাসা এবং প্রার্থনা আমাদের জীবনের সবচেয়ে বড় উপহার।',
  wishes: [
    { name: 'তানিয়া', text: 'তোমাদের নতুন জীবন ভালোবাসায় ভরে থাকুক।' },
    { name: 'রফিক ভাই', text: 'ঈশ্বর তোমাদের দুজনকে সুখী রাখুন।' },
  ],
  contacts: [
    { side: 'কনের পরিবার', name: 'নমুনা নাম', phone: '01700000000' },
    { side: 'বরের পরিবার', name: 'নমুনা নাম', phone: '01800000000' },
  ],
}

const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})
// Combine saved content with the defaults so a missing field never breaks the page.
export function mergeSite(remote) {
  const r = obj(remote)
  return {
    ...defaultSite, ...r,
    bride: { ...defaultSite.bride, ...obj(r.bride) },
    groom: { ...defaultSite.groom, ...obj(r.groom) },
    invitation: { ...defaultSite.invitation, ...obj(r.invitation) },
    blessing: { ...defaultSite.blessing, ...obj(r.blessing) },
  }
}
// Names appear in this order everywhere (hero, envelope, footer, car). Controlled by "brideFirst" in the Dashboard.
export const coupleOf = (s) => (s.brideFirst ? [s.bride, s.groom] : [s.groom, s.bride])
