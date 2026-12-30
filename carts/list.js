// The ready carts on https://carts.righub.pages.dev, in the order they are shown.
// To add one:
//   1. Fill a cart on https://righub.pages.dev, press "Share with a QR code", then "Copy link".
//   2. Copy a block below, paste that link into it, and write a name and a short line about it. `ar` is the Arabic.
//      `nick` and `nickAr` are the big nickname. Without them the name itself is the title.
//   3. Run: npm run publish-carts
//      Put `combo: true` in a block of keyboards, mice and so on. It is then shown under Combos instead of PC builds.
// Prices, pictures and stock are read live, so they are never written here.
export const CARTS = [
  // PC builds
  {
    nick: 'Decaf', nickAr: 'ديكاف', name: 'Browsing and study', ar: 'التصفح والدراسة',
    about: 'Core i3-13100 for the web, video calls, documents and films.',
    aboutAr: 'معالج Core i3-13100 للتصفح ومكالمات الفيديو والمستندات والأفلام.',
    link: 'https://righub.pages.dev/list#i=buaTdi68d.FCxAbesvJ.S8z9NVv3l.L5PxhywSS.VOkXH2HIb.W42HvPaDl.xVlybLmjg.gKvVIs7JA',
  },
  {
    nick: 'Americano', nickAr: 'أمريكانو', name: 'Home and office', ar: 'المنزل والمكتب',
    about: '8-core Ryzen 7 5700G for heavy multitasking, plus light games without a graphics card.',
    aboutAr: 'معالج Ryzen 7 5700G بثماني أنوية لتعدد المهام، مع ألعاب خفيفة بدون كرت شاشة.',
    link: 'https://righub.pages.dev/list#i=kJ3OjtyTi.FCxAbesvJ.H3OyViWBx.KuznwL7S7.IEGciro8m.W42HvPaDl.xVlybLmjg.gKvVIs7JA',
  },
  {
    nick: 'Espresso', nickAr: 'إسبريسو', name: '1080p gaming', ar: 'ألعاب 1080p',
    about: 'Ryzen 5 5600 and RTX 5060 for new games at 1080p.',
    aboutAr: 'معالج Ryzen 5 5600 وكرت RTX 5060 للألعاب الحديثة بدقة 1080p.',
    link: 'https://righub.pages.dev/list#i=kOpqx4jTu.FCxAbesvJ.H3OyViWBx.KuznwL7S7.Jkg5j0ySw.IEGciro8m.evdPpZvkk.qN9xuJNeI.gKvVIs7JA',
  },
  {
    nick: 'Ristretto', nickAr: 'ريستريتو', name: 'High FPS esports', ar: 'ألعاب تنافسية بإطارات عالية',
    about: 'Ryzen 7 7800X3D and RTX 5060 Ti for fast shooters on a high refresh rate screen.',
    aboutAr: 'معالج Ryzen 7 7800X3D وكرت RTX 5060 Ti لألعاب التصويب السريعة على شاشة بتردد عالٍ.',
    link: 'https://righub.pages.dev/list#i=kIxNB37Kl.beSdBXk8x.o5Cvko7x6.DzbMC3kC3.edhYKhefO.IEGciro8m.1xkLh0VTk.ZQEjio7mQ',
  },
  {
    nick: 'Cappuccino', nickAr: 'كابتشينو', name: '1440p gaming', ar: 'ألعاب 1440p',
    about: 'Ryzen 5 9600X and RTX 5070 for sharp 1440p gaming.',
    aboutAr: 'معالج Ryzen 5 9600X وكرت RTX 5070 لألعاب واضحة بدقة 1440p.',
    link: 'https://righub.pages.dev/list#i=EX809AF0N.beSdBXk8x.o5Cvko7x6.DzbMC3kC3.wUvEjxMDT.IEGciro8m.1xkLh0VTk.Y3qOLkMJG',
  },
  {
    nick: 'Double Shot', nickAr: 'دبل شوت', name: '1440p high FPS', ar: 'ألعاب 1440p بإطارات عالية',
    about: 'Ryzen 7 9800X3D and RTX 5070 Ti for high frame rates at 1440p, and 4K too.',
    aboutAr: 'معالج Ryzen 7 9800X3D وكرت RTX 5070 Ti لإطارات عالية بدقة 1440p وللعب بدقة 4K أيضاً.',
    link: 'https://righub.pages.dev/list#i=Z6NwEM9ui.hZ8byw05A.QPqaeSLAs.KrV20KdiL.ltaJglxxJ.Cb05ZfIsl.J86rQuURR.Y3qOLkMJG',
  },
  {
    nick: 'Affogato', nickAr: 'أفوغاتو', name: 'Gaming and streaming', ar: 'الألعاب والبث المباشر',
    about: '12-core Ryzen 9 9900X and RTX 5070, to play and stream from one PC.',
    aboutAr: 'معالج Ryzen 9 9900X باثنتي عشرة نواة وكرت RTX 5070 للعب والبث من جهاز واحد.',
    link: 'https://righub.pages.dev/list#i=973d4Pwxc.hZ8byw05A.53W18bapx.KrV20KdiL.t3pTiM7xh.Cb05ZfIsl.J86rQuURR.Y3qOLkMJG',
  },
  {
    nick: 'Latte Art', nickAr: 'لاتيه آرت', name: 'Video editing', ar: 'مونتاج الفيديو',
    about: '20-core Core Ultra 7 265K, RTX 5070 Ti and 64GB of memory for 4K timelines.',
    aboutAr: 'معالج Core Ultra 7 265K بعشرين نواة وكرت RTX 5070 Ti وذاكرة 64GB لمونتاج 4K.',
    link: 'https://righub.pages.dev/list#i=OtZxMkVAR.hZ8byw05A.JX3AUO4SI.LrpverCv7.ltaJglxxJ.Cb05ZfIsl.J86rQuURR.Y3qOLkMJG',
  },
  {
    nick: 'Cold Brew', nickAr: 'كولد برو', name: 'Local AI starter', ar: 'بداية الذكاء الاصطناعي المحلي',
    about: 'RTX 5060 Ti with 16GB of video memory, to run small and medium AI models at home.',
    aboutAr: 'كرت RTX 5060 Ti بذاكرة 16GB لتشغيل نماذج الذكاء الاصطناعي الصغيرة والمتوسطة في المنزل.',
    link: 'https://righub.pages.dev/list#i=2YKxeVf42.beSdBXk8x.QPqaeSLAs.KrV20KdiL.t6HFvQMQ9.Cb05ZfIsl.1xkLh0VTk.Y3qOLkMJG',
  },
  {
    nick: 'Qahwa Sada', nickAr: 'قهوة سادة', name: 'AI and 4K editing workstation', ar: 'محطة الذكاء الاصطناعي ومونتاج 4K',
    about: '16-core Ryzen 9 9950X, RTX 5080, 96GB of memory and 4TB for the heaviest work.',
    aboutAr: 'معالج Ryzen 9 9950X بست عشرة نواة وكرت RTX 5080 وذاكرة 96GB وتخزين 4TB لأثقل الأعمال.',
    link: 'https://righub.pages.dev/list#i=ym7o3phes.hpqSUhoaF.agatoo7Sa.DgClrXwZb.wqhFOmYv0.KkLifqxGx.TDhNWPXgx.AXY5aKOU6',
  },
  // Combos: added on top of what is already in the cart
  {
    combo: true, nick: 'Brownie', nickAr: 'براوني', name: 'Gaming gear', ar: 'عدة الألعاب',
    about: 'Mechanical keyboard, wireless mouse, headset, 2K webcam and a big mouse pad.',
    aboutAr: 'لوحة مفاتيح ميكانيكية وماوس لاسلكي وسماعة وكاميرا 2K ولوحة ماوس كبيرة.',
    link: 'https://righub.pages.dev/list#i=wyD0gxA2U.sT0k9Hj78.FVMe1DmWZ.n6iXc6aEF.yTriLVn8v',
  },
  {
    combo: true, nick: 'Croissant', nickAr: 'كرواسون', name: 'Streaming gear', ar: 'عدة البث المباشر',
    about: 'Microphone with a boom arm, stream webcam, ring light, Stream Deck, mechanical keyboard, mouse and headset.',
    aboutAr: 'ميكروفون مع ذراع وكاميرا بث وإضاءة حلقية وStream Deck ولوحة مفاتيح ميكانيكية وماوس وسماعة.',
    link: 'https://righub.pages.dev/list#i=9rGx39W5E.SOsbx8aGf.uCoUDbp0K.aW90AorvB.2ZdqV2sBG.G3EdPxSEK.alwlxDJPL',
  },
  {
    combo: true, nick: 'Biscotti', nickAr: 'بسكوتي', name: 'Productivity gear', ar: 'عدة العمل والإنتاجية',
    about: 'Wireless mechanical keyboard, MX Master 3S mouse, noise cancelling headphones, webcam, desk mat and monitor arm.',
    aboutAr: 'لوحة مفاتيح ميكانيكية لاسلكية وماوس MX Master 3S وسماعة عازلة للضوضاء وكاميرا ولوحة مكتب وذراع شاشة.',
    link: 'https://righub.pages.dev/list#i=WLo55p8Vb.JLuvTM9gt.7wKPmYpqA.dhGXFowPM.4NPW7j9Or.4XayG2NCh',
  },
];
