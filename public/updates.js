// The messages on the Updates page, oldest first, in English (en) and Arabic (ar).
// This file can be rewritten by a program. It can also be edited by hand, but comments added below may be lost.
//   id     never change it after publishing: browsers use it to remember what was seen or made small
//   date   year-month-day. The page shows it as day/month/year
//   needs  the pop-up waits until the price data has this filter or category. The Updates page shows the message at once
//   link   a button. It is shown where the text says {}, and opens its address in the same tab
// The text is HTML: write &amp; &lt; &gt; for & < >, and put <bdi> around English words in Arabic text.
export const UPDATES = [
  {
    "id": "2026-12-start",
    "date": "2026-12-13",
    "en": {
      "title": "Start from the dev 3MK F X G",
      "text": [
        "Hey everyone, I have opened this website to help myself and others to find the things we need for cheap, because all of us know that some stores overprice things. This website helps you find websites and look through so many websites, and simplifies your cart into xlsx (Excel sheet) or txt (text). I hope this website helps you, and thank you for the support.",
        "To be completely honest, I added ads to get paid back for the money I spent making this website, and I tried as much as I can to make them unannoying. If you want to leave a comment, click on any message and DM me your review. I really hope this helps, and thanks for trying Rig Hub 🤎"
      ]
    },
    "ar": {
      "title": "البداية من المطوّر <bdi>3MK F X G</bdi>",
      "text": [
        "مرحباً جميعاً، فتحت هذا الموقع لأساعد نفسي والآخرين على إيجاد ما نحتاجه بسعر رخيص، لأننا كلنا نعرف أن بعض المتاجر تبالغ في أسعارها. هذا الموقع يساعدك على إيجاد المواقع والبحث في الكثير منها، ويحوّل سلتك ببساطة إلى ملف <bdi>xlsx</bdi> (جدول إكسل) أو <bdi>txt</bdi> (نص). أتمنى أن يساعدك هذا الموقع، وشكراً على دعمك.",
        "بصراحة تامة، أضفت الإعلانات لأسترد المال الذي صرفته على صنع هذا الموقع، وحاولت قدر ما أستطيع أن أجعلها غير مزعجة. إذا أردت ترك تعليق، اضغط على أي رسالة وأرسل لي رأيك على الخاص. أتمنى حقاً أن يفيدك هذا، وشكراً لتجربتك <bdi>Rig Hub</bdi> 🤎"
      ]
    }
  },
  {
    "id": "2026-12-best-offers",
    "date": "2026-12-15",
    "needs": "board",
    "en": {
      "title": "Update 1 message from the dev 3MK F X G",
      "text": [
        "Hello! Here is what is new on Rig Hub:"
      ],
      "changes": [
        ["Best offers right now", "A new bar on the home page with items in stock that cost much less than similar ones."],
        ["Many more filters", "Pick by motherboard size, RAM slots, M.2 SSD slots, cores, screen, battery, colour and more, in almost every category."],
        ["In stock first", "You now see only items that are in stock. Untick \"In stock\" to see the rest."],
        ["Sold out items are one click away", "When some items are out of stock, a link tells you how many and shows them."],
        ["Easier to sort", "You can sort any list by best offers."],
        ["Arabic and English", "A new button at the top switches the whole website between Arabic and English, and the website remembers your choice."],
        ["New Updates tab", "A new tab beside Cart that shows every update and what changed."]
      ],
      "bye": "Thank you for using Rig Hub. Happy building! 🤎"
    },
    "ar": {
      "title": "رسالة التحديث 1 من المطوّر <bdi>3MK F X G</bdi>",
      "text": [
        "أهلاً! هذا هو الجديد في <bdi>Rig Hub</bdi>:"
      ],
      "changes": [
        ["أفضل العروض الآن", "شريط جديد في الصفحة الرئيسية يعرض منتجات متوفرة سعرها أقل بكثير من المنتجات المشابهة."],
        ["فلاتر أكثر بكثير", "اختر حسب حجم اللوحة الأم وعدد منافذ الرام ومنافذ <bdi>M.2 SSD</bdi> وعدد الأنوية والشاشة والبطارية واللون وغيرها، في كل الأقسام تقريباً."],
        ["المتوفر أولاً", "تظهر لك الآن المنتجات المتوفرة فقط. أزل علامة الصح عن \"متوفر\" لرؤية الباقي."],
        ["المنتجات غير المتوفرة بضغطة واحدة", "عندما تكون بعض المنتجات غير متوفرة، يخبرك رابط بعددها ويعرضها لك."],
        ["ترتيب أسهل", "يمكنك ترتيب أي قائمة حسب أفضل العروض."],
        ["العربية والإنجليزية", "زر جديد في الأعلى يحوّل الموقع كله بين العربية والإنجليزية، والموقع يتذكر اختيارك."],
        ["صفحة التحديثات الجديدة", "صفحة جديدة بجانب السلة تعرض كل التحديثات وما الذي تغيّر."]
      ],
      "bye": "شكراً لاستخدامك <bdi>Rig Hub</bdi>. تجميعة موفقة! 🤎"
    }
  },
  {
    "id": "2026-12-share-cart",
    "date": "2026-12-15",
    "en": {
      "title": "Update 2 message from the dev 3MK F X G",
      "text": [
        "Hello again! Here is what is new on Rig Hub:"
      ],
      "changes": [
        ["Share your cart with a QR code", "Open your cart and press \"Share with a QR code\". Anyone who scans it sees your list on Rig Hub."],
        ["Add a shared list to your cart", "When someone shares a list with you, one button adds everything in it to your own cart."]
      ],
      "bye": "Thank you for using Rig Hub. Happy sharing! 🤎"
    },
    "ar": {
      "title": "رسالة التحديث 2 من المطوّر <bdi>3MK F X G</bdi>",
      "text": [
        "أهلاً من جديد! هذا هو الجديد في <bdi>Rig Hub</bdi>:"
      ],
      "changes": [
        ["شارك سلتك برمز <bdi>QR</bdi>", "افتح سلتك واضغط \"شارك برمز <bdi>QR</bdi>\". كل من يمسح الرمز يرى قائمتك على <bdi>Rig Hub</bdi>."],
        ["أضف قائمة مشتركة إلى سلتك", "عندما يشاركك أحدهم قائمة، يمكنك إضافة كل ما فيها إلى سلتك بضغطة واحدة."]
      ],
      "bye": "شكراً لاستخدامك <bdi>Rig Hub</bdi>. مشاركة موفقة! 🤎"
    }
  },
  {
    "id": "2026-12-ad-blocker",
    "date": "2026-12-18",
    "en": {
      "title": "Update 3.0 Warning from the dev 3MK F X G",
      "text": [
        "If you have an ad blocker, please turn it on and keep it on while you use Rig Hub.",
        "We know that you want and love to support Rig Hub, but for now we are asking you not to stop your ad blocker, because the ads got out of hand."
      ],
      "bye": "Thank you for your support! 🤎"
    },
    "ar": {
      "title": "التحديث 3.0 تنبيه من المطوّر <bdi>3MK F X G</bdi>",
      "text": [
        "إذا كان لديك مانع إعلانات، شغّله من فضلك وأبقه يعمل أثناء استخدامك <bdi>Rig Hub</bdi>.",
        "نعرف أنك تحب دعم <bdi>Rig Hub</bdi> وتريد ذلك، لكننا نطلب منك حالياً ألّا توقف مانع الإعلانات، لأن الإعلانات خرجت عن السيطرة."
      ],
      "bye": "شكراً لدعمك! 🤎"
    }
  },
  {
    "id": "2026-12-maker-3d",
    "date": "2026-12-18",
    "needs": "filament",
    "en": {
      "title": "Update 3.1 Warning from the dev 3MK F X G",
      "text": [
        "As we said, keep your ad blocker on. The ads are still out of hand.",
        "Here is what is new on Rig Hub:"
      ],
      "changes": [
        ["New categories", "9 new categories in the menu: boards, sensors, motors, electronic parts, tools, 3D printers, filament, resin and 3D printer parts."],
        ["New filters", "Find things faster: sit/stand and desk type for desks, headrest and back support for chairs, board family, voltage, motor speed, 3D printer type, and filament material, colour and roll size."],
        ["Raspberry Pi &amp; Electronics", "A new section with Raspberry Pi, Arduino and ESP32 boards, sensors, motors, robot parts, electronic parts and soldering tools."],
        ["3D printers and filament", "3D printers, filament, resin and spare parts, each with its own category. You can pick filament by material, like PLA, PETG or TPU."],
        ["Chairs &amp; Desks", "Office chairs and desks now sit beside the gaming ones."],
        ["7 new Jordanian shops", "Waslleh, Abela Electronics, Future Electronics, Carezma, JOCAM, PRINTie 3D and Amman3D."],
        ["Better Arabic search", "You can search for the new items in Arabic too."]
      ],
      "bye": "Thank you for your support! 🤎"
    },
    "ar": {
      "title": "التحديث 3.1 تنبيه من المطوّر <bdi>3MK F X G</bdi>",
      "text": [
        "كما قلنا، أبقِ مانع الإعلانات يعمل. الإعلانات ما زالت خارجة عن السيطرة.",
        "هذا هو الجديد في <bdi>Rig Hub</bdi>:"
      ],
      "changes": [
        ["أقسام جديدة", "9 أقسام جديدة في القائمة: لوحات وحساسات ومحركات وقطع إلكترونية وأدوات وطابعات ثلاثية الأبعاد وفيلامنت وريزن وقطع طابعات ثلاثية الأبعاد."],
        ["فلاتر جديدة", "اعثر على ما تريد أسرع: جلوس ووقوف ونوع المكتب للمكاتب، ومسند الرأس ودعم الظهر للكراسي، وعائلة اللوحة والجهد وسرعة المحرك ونوع الطابعة ثلاثية الأبعاد، ومادة الفيلامنت ولونه ووزن البكرة."],
        ["راسبيري باي والإلكترونيات", "قسم جديد فيه لوحات <bdi>Raspberry Pi</bdi> و<bdi>Arduino</bdi> و<bdi>ESP32</bdi> وحساسات ومحركات وقطع روبوتات وقطع إلكترونية وأدوات لحام."],
        ["طابعات ثلاثية الأبعاد وفيلامنت", "طابعات ثلاثية الأبعاد وفيلامنت وريزن وقطع غيار، ولكل منها قسم خاص. يمكنك اختيار الفيلامنت حسب المادة مثل <bdi>PLA</bdi> أو <bdi>PETG</bdi> أو <bdi>TPU</bdi>."],
        ["الكراسي والمكاتب", "كراسي ومكاتب العمل أصبحت الآن بجانب كراسي ومكاتب الألعاب."],
        ["7 متاجر أردنية جديدة", "<bdi>Waslleh</bdi> و<bdi>Abela Electronics</bdi> و<bdi>Future Electronics</bdi> و<bdi>Carezma</bdi> و<bdi>JOCAM</bdi> و<bdi>PRINTie 3D</bdi> و<bdi>Amman3D</bdi>."],
        ["بحث أفضل بالعربية", "يمكنك البحث عن المنتجات الجديدة بالعربية أيضاً."]
      ],
      "bye": "شكراً لدعمك! 🤎"
    }
  },
  {
    "id": "2026-12-ads-fixed",
    "date": "2026-12-18",
    "link": {
      "href": "/list#i=XLZoSkGJt.HU2qfKkaM.5vtNU9q2O-2.KKxlivzx0.DOWCUIFpJ.xLizZulsv-2.jOTfsOGvk.bBTvAsDey.OD4MhG0bD.7DLNewjzr-3.JqcdxsWyz.KEd9mgXb3.WHrnx9ZPp.YQrz2qPQf.28YIaE1Zm-4.dwBhh4vfJ.9Cp9XTkex.mxLXlejqm.JZjlXF6zy.9Q2gxvQ9f.4NPW7j9Or-2.cTKxsrvjq-2.99KL1haxm.hV38x8xSY.xN9qmcZKT-3.i8rqlbLdB.Hk7xHhiEh.UzdHFLjlY.xYhYBLVN2.zxts5XWnH.O4Nov3LWj.W959xXKED.9ToMJYTxn.Td67px8pb.6EjUGnRxZ.Q1qgWosPd.xfAtSyj0j.j6wzx5FSw.uVHaDhIa2.3XGmTXf7h.e0dhiFE3B.xvqco5r0x.ARCkIPAiD.8zRvy225D.CUYjdH4MY.jBXV8Vj3u-2.SN7vZ3tZl.meLaR3rrw-8.45Hxxj5Qa",
      "en": "Click here to see my cart",
      "ar": "اضغط هنا لرؤية سلتي"
    },
    "en": {
      "title": "Update 3.2 message from the dev 3MK F X G",
      "text": [
        "This is the last update for today. You can now turn off your ad blocker, because we have fixed the ads!",
        "I also want to share my cart with everyone:",
        "{}",
        "Here is everything we changed since the last update:"
      ],
      "changes": [
        ["Ads fixed", "The old ad is gone and new banners took its place."],
        ["The brown heart is back", "See the heart beside the Rig Hub name? Click it for a thank-you message. If it is broken, your ad blocker is still on."],
        ["A small reminder", "If your ad blocker is on, a speech bubble comes out of the heart on the home page for 5 seconds, then closes by itself."],
        ["Full descriptions", "Item descriptions are no longer cut short, and they keep their lines and bullet points. Some shops will follow after the next price refresh."],
        ["Filters in order", "Filter choices are now sorted from small to big."],
        ["My goal", "My cart now has a countdown to 1/1/2031. Getting everything in it is my goal for the next 4 years."]
      ],
      "bye": "Thank you for your support! 🤎"
    },
    "ar": {
      "title": "رسالة التحديث 3.2 من المطوّر <bdi>3MK F X G</bdi>",
      "text": [
        "هذا آخر تحديث لليوم. يمكنك الآن إيقاف مانع الإعلانات، لأننا أصلحنا الإعلانات!",
        "وأريد أيضاً أن أشارك سلتي مع الجميع:",
        "{}",
        "هذا كل ما غيّرناه منذ التحديث الأخير:"
      ],
      "changes": [
        ["أصلحنا الإعلانات", "أزلنا الإعلان القديم ووضعنا مكانه إعلانات جديدة."],
        ["عاد القلب البني", "هل ترى القلب بجانب اسم <bdi>Rig Hub</bdi>؟ اضغط عليه لتظهر لك رسالة شكر. إذا كان مكسوراً، فمانع الإعلانات ما زال يعمل لديك."],
        ["تذكير صغير", "إذا كان مانع الإعلانات يعمل، تخرج من القلب فقاعة كلام في الصفحة الرئيسية لمدة 5 ثوانٍ ثم تختفي وحدها."],
        ["أوصاف كاملة", "لم تعد أوصاف المنتجات مقطوعة، وبقيت أسطرها ونقاطها كما هي. بعض المتاجر ستكتمل أوصافها بعد تحديث الأسعار القادم."],
        ["فلاتر مرتّبة", "خيارات الفلاتر أصبحت مرتّبة من الصغير إلى الكبير."],
        ["هدفي", "في سلتي الآن عدّ تنازلي حتى 1/1/2031. الحصول على كل ما فيها هو هدفي للسنوات الأربع القادمة."]
      ],
      "bye": "شكراً لدعمك! 🤎"
    }
  },
  {
    "id": "2026-12-rig-ai",
    "date": "2026-12-27",
    "en": {
      "title": "Update 4 message from the dev 3MK F X G",
      "text": [
        "Hello! Rig Hub can now check your PC parts before you buy them. Here is what is new:"
      ],
      "changes": [
        ["Rig AI", "A new tab in the menu. Pick a processor and a graphics card to see the estimated FPS in 8 games, like Fortnite, Warzone, CS2 and GTA V."],
        ["Find the bottleneck", "See which part holds your PC back, and about how many FPS you lose."],
        ["Upgrade or save", "When there is a good swap, Rig AI shows a faster part, or a cheaper one with about the same FPS, and the new total."],
        ["Power supply help", "It tells you how many watts your power supply should have."],
        ["Rig AI in your cart", "Add a processor or a graphics card to your cart, and the check shows under your list."],
        ["Your own settings", "Choose your screen, your graphics settings, and DLSS or FSR. Ultrawide screens are there too."],
        ["Parts in order", "Graphics cards in Rig AI are listed by generation, newest first, with their VRAM. Processors are listed by family, newest first."],
        ["Light coffee look", "If your browser is in light mode, the website now has a light coffee background."],
        ["Please remember", "The FPS numbers are estimates, not tests of your exact PC. Your real FPS can be higher or lower."]
      ],
      "bye": "Thank you for using Rig Hub. Happy building! 🤎"
    },
    "ar": {
      "title": "رسالة التحديث 4 من المطوّر <bdi>3MK F X G</bdi>",
      "text": [
        "أهلاً! يمكن الآن لموقع <bdi>Rig Hub</bdi> أن يفحص قطع جهازك قبل أن تشتريها. هذا هو الجديد:"
      ],
      "changes": [
        ["<bdi>Rig AI</bdi>", "صفحة جديدة في القائمة. اختر معالجاً وكرت شاشة لترى عدد الإطارات (<bdi>FPS</bdi>) التقديري في 8 ألعاب، مثل <bdi>Fortnite</bdi> و<bdi>Warzone</bdi> و<bdi>CS2</bdi> و<bdi>GTA V</bdi>."],
        ["اعرف عنق الزجاجة", "اعرف أي قطعة تحدّ من أداء جهازك، وكم <bdi>FPS</bdi> تخسر تقريباً."],
        ["رقِّ جهازك أو وفّر", "عندما يوجد تبديل مناسب، يعرض لك <bdi>Rig AI</bdi> قطعة أسرع، أو قطعة أرخص بنفس عدد الإطارات تقريباً، مع المجموع الجديد."],
        ["مساعدة في مزوّد الطاقة", "يخبرك كم واط يجب أن تكون قدرة مزوّد الطاقة."],
        ["<bdi>Rig AI</bdi> في سلتك", "أضف معالجاً أو كرت شاشة إلى سلتك، ويظهر الفحص تحت قائمتك."],
        ["إعداداتك أنت", "اختر شاشتك وإعدادات الرسومات و<bdi>DLSS</bdi> أو <bdi>FSR</bdi>. الشاشات العريضة جداً موجودة أيضاً."],
        ["قطع مرتّبة", "كروت الشاشة في <bdi>Rig AI</bdi> مرتّبة حسب الجيل من الأحدث إلى الأقدم مع حجم ذاكرتها (<bdi>VRAM</bdi>). والمعالجات مرتّبة حسب الفئة من الأحدث إلى الأقدم."],
        ["لون قهوة فاتح", "إذا كان متصفحك على الوضع الفاتح، أصبحت خلفية الموقع بلون القهوة الفاتح."],
        ["تذكّر من فضلك", "أرقام <bdi>FPS</bdi> تقديرية وليست اختباراً لجهازك بالضبط. قد يكون الرقم الحقيقي أعلى أو أقل."]
      ],
      "bye": "شكراً لاستخدامك <bdi>Rig Hub</bdi>. تجميعة موفقة! 🤎"
    }
  },
  {
    "id": "2026-12-ready-carts",
    "date": "2026-12-27",
    "link": {
      "href": "https://carts.righub.pages.dev/",
      "en": "Open the carts website",
      "ar": "افتح موقع السلات"
    },
    "en": {
      "title": "Update 4.1 message from the dev 3MK F X G",
      "text": [
        "Hello! We made a carts website, with ready PC builds for every type of user:",
        "{}",
        "Pick a build, open it on Rig Hub, then press \"Add all to my cart\". You can change any part after that. Here are all of them:"
      ],
      "changes": [
        ["Decaf", "For browsing and study."],
        ["Americano", "For home and office."],
        ["Espresso", "For 1080p gaming."],
        ["Ristretto", "For high FPS esports."],
        ["Cappuccino", "For 1440p gaming."],
        ["Double Shot", "For 1440p at high FPS."],
        ["Affogato", "For gaming and streaming."],
        ["Latte Art", "For video editing."],
        ["Cold Brew", "For starting with local AI."],
        ["Qahwa Sada", "For AI and 4K editing, our strongest workstation."],
        ["Brownie", "A combo for your desk: gaming gear."],
        ["Croissant", "A combo for your desk: streaming gear."],
        ["Biscotti", "A combo for your desk: productivity gear."]
      ],
      "bye": "Thank you for using Rig Hub. Happy building! 🤎"
    },
    "ar": {
      "title": "رسالة التحديث 4.1 من المطوّر <bdi>3MK F X G</bdi>",
      "text": [
        "أهلاً! صنعنا موقعاً للسلات، فيه تجميعات كمبيوتر جاهزة لكل أنواع المستخدمين:",
        "{}",
        "اختر تجميعة وافتحها في <bdi>Rig Hub</bdi>، ثم اضغط \"أضف الكل إلى سلتي\". يمكنك تغيير أي قطعة بعد ذلك. هذه هي كلها:"
      ],
      "changes": [
        ["ديكاف", "للتصفح والدراسة."],
        ["أمريكانو", "للمنزل والمكتب."],
        ["إسبريسو", "للألعاب بدقة <bdi>1080p</bdi>."],
        ["ريستريتو", "للألعاب التنافسية بإطارات عالية."],
        ["كابتشينو", "للألعاب بدقة <bdi>1440p</bdi>."],
        ["دبل شوت", "للألعاب بدقة <bdi>1440p</bdi> وإطارات عالية."],
        ["أفوغاتو", "للألعاب والبث المباشر."],
        ["لاتيه آرت", "لمونتاج الفيديو."],
        ["كولد برو", "لبداية الذكاء الاصطناعي المحلي."],
        ["قهوة سادة", "للذكاء الاصطناعي ومونتاج <bdi>4K</bdi>، وهي أقوى محطة عمل لدينا."],
        ["براوني", "مجموعة لمكتبك: عدة الألعاب."],
        ["كرواسون", "مجموعة لمكتبك: عدة البث المباشر."],
        ["بسكوتي", "مجموعة لمكتبك: عدة العمل والإنتاجية."]
      ],
      "bye": "شكراً لاستخدامك <bdi>Rig Hub</bdi>. تجميعة موفقة! 🤎"
    }
  }
];
