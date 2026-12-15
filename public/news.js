// The messages on the Updates page, oldest first. Add a new one at the end, in English (en) and Arabic (ar).
// Each visitor also sees the newest one once, in a pop-up.
//   id     never change it after publishing: browsers use it to remember what was seen or made small
//   date   year-month-day. The page shows it as day/month/year
//   needs  the pop-up waits until the price data has this filter. The Updates page shows the message at once
export const INSTAGRAM = 'https://www.instagram.com/rig_hub_3mk_f_x_g/'; // where the Reply button goes

export const UPDATES = [
  {
    id: '2026-12-start', date: '2026-12-13',
    en: {
      title: 'Start from the dev 3MK F X G',
      text: [
        'Hey everyone, I have opened this website to help myself and others to find the things we need for cheap, because all of us know that some stores overprice things. This website helps you find websites and look through so many websites, and simplifies your cart into xlsx (Excel sheet) or txt (text). I hope this website helps you, and thank you for the support.',
        'To be completely honest, I added ads to get paid back for the money I spent making this website, and I tried as much as I can to make them unannoying. If you want to leave a comment, click on any message and DM me your review. I really hope this helps, and thanks for trying Rig Hub 🤎',
      ],
    },
    ar: {
      title: 'البداية من المطوّر <bdi>3MK F X G</bdi>',
      text: [
        'مرحباً جميعاً، فتحت هذا الموقع لأساعد نفسي والآخرين على إيجاد ما نحتاجه بسعر رخيص، لأننا كلنا نعرف أن بعض المتاجر تبالغ في أسعارها. هذا الموقع يساعدك على إيجاد المواقع والبحث في الكثير منها، ويحوّل سلتك ببساطة إلى ملف <bdi>xlsx</bdi> (جدول إكسل) أو <bdi>txt</bdi> (نص). أتمنى أن يساعدك هذا الموقع، وشكراً على دعمك.',
        'بصراحة تامة، أضفت الإعلانات لأسترد المال الذي صرفته على صنع هذا الموقع، وحاولت قدر ما أستطيع أن أجعلها غير مزعجة. إذا أردت ترك تعليق، اضغط على أي رسالة وأرسل لي رأيك على الخاص. أتمنى حقاً أن يفيدك هذا، وشكراً لتجربتك <bdi>Rig Hub</bdi> 🤎',
      ],
    },
  },
  {
    id: '2026-12-best-offers', date: '2026-12-15', needs: 'board',
    en: {
      title: 'Update 1 message from the dev 3MK F X G',
      text: ['Hello! Here is what is new on Rig Hub:'],
      changes: [
        ['Best offers right now', 'A new bar on the home page with items in stock that cost much less than similar ones.'],
        ['Many more filters', 'Pick by motherboard size, RAM slots, M.2 SSD slots, cores, screen, battery, colour and more, in almost every category.'],
        ['In stock first', 'You now see only items that are in stock. Untick "In stock" to see the rest.'],
        ['Sold out items are one click away', 'When some items are out of stock, a link tells you how many and shows them.'],
        ['Easier to sort', 'You can sort any list by best offers.'],
        ['Arabic and English', 'A new button at the top switches the whole website between Arabic and English, and the website remembers your choice.'],
        ['New Updates tab', 'A new tab beside Cart that shows every update and what changed.'],
      ],
      bye: 'Thank you for using Rig Hub. Happy building! 🤎',
    },
    ar: {
      title: 'رسالة التحديث 1 من المطوّر <bdi>3MK F X G</bdi>',
      text: ['أهلاً! هذا هو الجديد في <bdi>Rig Hub</bdi>:'],
      changes: [
        ['أفضل العروض الآن', 'شريط جديد في الصفحة الرئيسية يعرض منتجات متوفرة سعرها أقل بكثير من المنتجات المشابهة.'],
        ['فلاتر أكثر بكثير', 'اختر حسب حجم اللوحة الأم وعدد منافذ الرام ومنافذ <bdi>M.2 SSD</bdi> وعدد الأنوية والشاشة والبطارية واللون وغيرها، في كل الأقسام تقريباً.'],
        ['المتوفر أولاً', 'تظهر لك الآن المنتجات المتوفرة فقط. أزل علامة الصح عن "متوفر" لرؤية الباقي.'],
        ['المنتجات غير المتوفرة بضغطة واحدة', 'عندما تكون بعض المنتجات غير متوفرة، يخبرك رابط بعددها ويعرضها لك.'],
        ['ترتيب أسهل', 'يمكنك ترتيب أي قائمة حسب أفضل العروض.'],
        ['العربية والإنجليزية', 'زر جديد في الأعلى يحوّل الموقع كله بين العربية والإنجليزية، والموقع يتذكر اختيارك.'],
        ['صفحة التحديثات الجديدة', 'صفحة جديدة بجانب السلة تعرض كل التحديثات وما الذي تغيّر.'],
      ],
      bye: 'شكراً لاستخدامك <bdi>Rig Hub</bdi>. تجميعة موفقة! 🤎',
    },
  },
  {
    id: '2026-12-share-cart', date: '2026-12-15',
    en: {
      title: 'Update 2 message from the dev 3MK F X G',
      text: ['Hello again! Here is what is new on Rig Hub:'],
      changes: [
        ['Share your cart with a QR code', 'Open your cart and press "Share with a QR code". Anyone who scans it sees your list on Rig Hub.'],
        ['Add a shared list to your cart', 'When someone shares a list with you, one button adds everything in it to your own cart.'],
      ],
      bye: 'Thank you for using Rig Hub. Happy sharing! 🤎',
    },
    ar: {
      title: 'رسالة التحديث 2 من المطوّر <bdi>3MK F X G</bdi>',
      text: ['أهلاً من جديد! هذا هو الجديد في <bdi>Rig Hub</bdi>:'],
      changes: [
        ['شارك سلتك برمز <bdi>QR</bdi>', 'افتح سلتك واضغط "شارك برمز <bdi>QR</bdi>". كل من يمسح الرمز يرى قائمتك على <bdi>Rig Hub</bdi>.'],
        ['أضف قائمة مشتركة إلى سلتك', 'عندما يشاركك أحدهم قائمة، يمكنك إضافة كل ما فيها إلى سلتك بضغطة واحدة.'],
      ],
      bye: 'شكراً لاستخدامك <bdi>Rig Hub</bdi>. مشاركة موفقة! 🤎',
    },
  },
];
/** The pop-up message: always the newest one. */
export const NEWS = UPDATES.at(-1);

// The heart beside the name shows one of these at random when ads are allowed. The Arabic is in ar.js.
export const THANKS = [
  'Thank you so much for helping! Every ad you see keeps Rig Hub free for everyone. You\'re awesome. 🤎',
  'You just made 3MK F X G\'s day. Thank you for keeping Rig Hub alive! 🤎',
  'Thanks a lot! People like you are the reason Rig Hub can stay free. 🤎',
  'Thank you! Your support means more than you know. Happy building! 🤎',
  'You\'re a legend. Thanks for allowing ads and helping Rig Hub grow! 🤎',
  'Big thanks from Rig Hub! May your prices be low and your frames be high. 🤎',
  'Thank you for being kind to a small, free website. It really helps a lot! 🤎',
  'Thanks for the support! Hope you find exactly what you\'re looking for today. 🤎',
];
