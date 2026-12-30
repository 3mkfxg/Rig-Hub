// Decides which Rig Hub category an item belongs to, its brand, and the specs used by the filters.
import { FIRST_NAMES, MORE_NAMES, moreSpecs } from './more-specs.mjs';
import { CHOICE_NAMES, FEATURES, addFeatures } from './features.mjs';

/** `desc` is the shop's short text, kept up to KEPT letters and used to sort items and fill filters (some only read the first SHOWN).
 * `full` is the whole description with its line breaks, only for showing on the product page. FULL just stops runaway pages. */
export const KEPT = 1500, SHOWN = 400, FULL = 60000;

export const GROUPS = [
  { id: 'pc-parts', name: 'PC Parts', cats: [
    ['gpu', 'Graphics Cards'], ['cpu', 'Processors'], ['motherboard', 'Motherboards'], ['ram', 'Memory (RAM)'], ['ssd', 'SSDs'], ['hdd', 'Hard Drives'],
    ['psu', 'Power Supplies'], ['case', 'PC Cases'], ['cooling', 'Cooling & Fans']] },
  { id: 'computers', name: 'Computers', cats: [
    ['laptop', 'Laptops'], ['desktop', 'Desktops & Gaming PCs'], ['tablet', 'Tablets'], ['server', 'Servers & NAS'], ['laptop-part', 'Laptop Parts'], ['laptop-acc', 'Laptop Bags & Stands'], ['software', 'Software']] },
  { id: 'displays', name: 'Displays', cats: [
    ['monitor', 'Monitors'], ['tv', 'TVs & Streaming'], ['projector', 'Projectors'], ['mount', 'Monitor Arms & Mounts']] },
  { id: 'peripherals', name: 'Peripherals', cats: [
    ['keyboard', 'Keyboards'], ['mouse', 'Mice'], ['combo', 'Keyboard & Mouse Sets'], ['mousepad', 'Mouse Pads'], ['webcam', 'Webcams'], ['microphone', 'Microphones'], ['chair', 'Chairs & Desks'], ['pen-tablet', 'Drawing Tablets']] },
  { id: 'audio', name: 'Audio', cats: [
    ['headset', 'Gaming Headsets'], ['headphones', 'Headphones'], ['earbuds', 'Earbuds'], ['speaker', 'Speakers & Soundbars']] },
  { id: 'gaming', name: 'Gaming', cats: [
    ['console', 'Consoles'], ['controller', 'Controllers'], ['sim', 'Racing & VR'], ['game', 'Video Games'], ['console-acc', 'Console Accessories'], ['giftcard', 'Gift Cards & Codes']] },
  { id: 'phones', name: 'Phones', cats: [
    ['phone', 'Smartphones'], ['phone-case', 'Cases & Screen Protectors'], ['charger', 'Chargers'], ['powerbank', 'Power Banks'], ['phone-holder', 'Holders & Phone Accessories'], ['phone-part', 'Phone Repair Parts']] },
  { id: 'wearables', name: 'Wearables', cats: [['smartwatch', 'Smart Watches & Bands'], ['watch-strap', 'Watch Straps & Accessories'], ['tracker', 'Trackers & Smart Glasses']] },
  { id: 'storage', name: 'Portable Storage', cats: [['external', 'External Drives'], ['usb-drive', 'USB Flash Drives'], ['memory-card', 'Memory Cards & Readers']] },
  { id: 'networking', name: 'Networking', cats: [
    ['router', 'Routers & Mesh Wi-Fi'], ['switch', 'Network Switches'], ['access-point', 'Access Points & Extenders'], ['net-adapter', 'Network Adapters'], ['net-cable', 'Network Cables & Tools']] },
  { id: 'cables', name: 'Cables & Power', cats: [['cable', 'Cables'], ['hub', 'Hubs, Docks & Adapters'], ['ups', 'UPS & Surge Protection'], ['battery', 'Batteries']] },
  { id: 'smart-home', name: 'Cameras & Smart Home', cats: [['security-cam', 'Security Cameras'], ['camera', 'Cameras & Lenses'], ['drone', 'Drones & Action Cams'], ['camera-acc', 'Camera & Studio Gear'], ['smart-home', 'Smart Home'], ['robot-vacuum', 'Robot Vacuums']] },
  { id: 'maker', name: 'Raspberry Pi & Electronics', cats: [
    ['maker-board', 'Raspberry Pi, Arduino & Boards'], ['maker-sensor', 'Sensors & Modules'], ['maker-motor', 'Motors & Robotics'], ['maker-part', 'Electronic Parts'], ['maker-tool', 'Soldering & Tools'], ['print3d', '3D Printers'], ['filament', '3D Printer Filament'], ['resin', '3D Printer Resin'], ['print3d-part', '3D Printer Parts']] },
  { id: 'printing', name: 'Printing & Office', cats: [['printer', 'Printers'], ['ink', 'Ink & Toner'], ['scanner', 'Scanners'], ['pos', 'POS & Barcode']] },
  { id: 'coffee-machines', name: 'Coffee Machines', cats: [
    ['espresso', 'Espresso Machines'], ['capsule-machine', 'Capsule Machines'], ['coffee-maker', 'Filter Coffee Makers'], ['turkish', 'Turkish Coffee Makers'], ['grinder', 'Coffee Grinders'], ['frother', 'Milk Frothers'], ['coffee-part', 'Machine Parts & Care']] },
  { id: 'coffee', name: 'Coffee', cats: [['beans', 'Coffee Beans'], ['capsules', 'Capsules & Pods'], ['ground', 'Ground & Instant Coffee'], ['syrup', 'Syrups & Sauces']] },
  { id: 'coffee-gear', name: 'Coffee Gear', cats: [['brewer', 'Pour Over, Press & Moka'], ['filters', 'Coffee Filters'], ['barista', 'Barista Tools'], ['scale', 'Scales & Kettles'], ['cups', 'Cups, Mugs & Storage']] },
  { id: 'other', name: 'More Tech', cats: [['tech', 'Other Tech']] },
];
export const CAT_NAME = Object.fromEntries(GROUPS.flatMap(g => g.cats));
export const GROUP_OF = Object.fromEntries(GROUPS.flatMap(g => g.cats.map(c => [c[0], g.id])));

// Anything cheaper than this is a placeholder price, not an offer.
const FLOOR = { laptop: 60, desktop: 60, gpu: 20, phone: 10, tablet: 25, monitor: 25, tv: 12, console: 25, server: 50, projector: 20, espresso: 25, 'capsule-machine': 25, motherboard: 15, camera: 15, 'robot-vacuum': 30, drone: 15, printer: 20, 'maker-part': 0.01, 'maker-sensor': 0.01, 'maker-tool': 0.01 };
export const sanePrice = (cat, p) => p && p >= (FLOOR[cat] ?? 0.1) && p < 60000 ? p : null;

const COFFEE_HOSTS = new Set(['bunni.coffee', 'dimitriscoffee.com', 'jfnasr.com', 'neboroastery.com', 'bonas-jo.com', 'dejabrew-jo.com', 'kaffeinejo.com', 'rawsmith.com', 'illyjo.com', 'nespresso.com', 'belmio.jo']);

// Things these shops sell that Rig Hub does not cover.
const NOT_OURS = /\b(refrigerator|fridge|freezer|wash(?:ing|er) machine|front load|top load|washer|dryer|dishwasher|air[ -]?condition\w*|microwave|cooker|oven|stove|cooktop|\w*hob|hood|air ?fr[iy]er|fryer|toaster|blender|mixer|juicer|chopper|food processor|iron(?:ing)?|steamer|heater|water dispenser|water cooler|humidifier|hair ?(?:dryer|styler|clipper|straightener|brush|trimmer)|shaver|epilator|trimmer|grooming|toothbrush|flosser|perfume|makeup|lipstick|cream|shampoo|eyebrow|brow|mascara|eyeliner|duvet|bedding|bedsheet|lotion|serum|toy|toys|doll|lego|puzzle|stroller|diaper|pacifier|baby|crib|plush|board game|crayon\w*|markers?|stationery|notebook a[45]|spiral|school bag|lunch ?box|shoes?|t-?shirt|hoodie|dress|jacket|wallet|sunglasses|bicycle|scooter|treadmill|dumbbell|drill|saw|grinder disc|angle grinder|screwdriver bit|hammer|wrench|lawn|generator|compressor|downlight|chandelier|lamp ?shade|mattress|pillow|blanket|sofa|curtain|cookware|frying pan|pan set|knife|knives|cutlery|rice|sugar|oil|soap|detergent|vacuum flask|vacuum cleaner|handheld vacuum|upright vacuum|massager|massage|sewing|meat|popcorn|waffle|grill|sandwich maker|ice ?maker|egg boiler|insect|mosquito|aquarium|pet|car seat|binoculars|telescope|walkie|floor plan|fiber \d+ ?mbps|prepaid|postpaid|sim card|data bundle|insurance|installation service|delivery|shipping|donation|men watch|women watch|chronograph|analog watch|tumble|bearing|stator|rotor|armature|spark plug|carbon brush(?:es)?|fan heater|tower fan|standing fan|stand fan|pedestal fan|ceiling fan|desk fan|box fan)\b|غسالة|ثلاجة|مكيف|فرن|مكواة|خلاط|عجانة|مكياج|عطر|شامبو|كريم|ألعاب أطفال|لعبة أطفال|دراجة|دريل|مثقاب|مفك|منشار|صاروخ جلخ|خطوط الدفع|فايبر|خط الزوار|أرز|سكر|زيت|شعر|حلاقة|طنجرة|قدر |مفرش|لحاف|قلاية|شواية|مدفأة|صوبة|جهاز مشي|بسكليت|غلاية|سخان|فريزر|جلاية|نشافة|مكنسة(?! روبوت)|ستاتور|محامل|بيرل|درل|صاروخ|انكو|\bingco\b|جاديفر|\bjadever\b|\bemtop\b|\bmakita\b|\bmetabo\b|\bdewalt\b|عمال|بنطلون|جزمة|حذاء|قفاز|فرشاة|أسنان|فرامة|مفرمة|تنقية|فلتر مياه|سكوتر|شواء|حرارة للطعام|سفرطاس|محاضرات|لحام|مضخة|صمام|قواطع|قاطع|ماتور|كمبريسر|رافعة|سلم ألمنيوم|دهان|براغي|\bswatch\b|\breebok\b|\b(?:dial|watch) for (?:men|women)\b|black dial/i;
const NOT_OURS_CATS = /toys|make-?up|المكياج|العطور|اكسسوارات الشعر|beauty|grooming|refrigerat|washing machine|dishwasher|air condition|baby|maternity|clothing|fashion|furniture|stationery|الرز|البقالة|grocer|hair care|personal care|garden|power tools|SpareParts|3IND|0RET|FITNESS|CARDIO|خطوط|internet plan|casio|men'?s? watch|large appliances|cookware|الأدوات المنزلية/i;

const COFFEE = /coffee|espresso|nespresso|cappuccino|barista|dolce ?gusto|portafilter|aeropress|chemex|\bv60\b(?=.*(drip|filter|paper|kettle|server|brew))|french press|moka|قهوة|اسبريسو|إسبريسو|اسبرسو|كبسولات|(?<![\u0600-\u06ff])بن (?:تركي|محمص|مطحون|كولومبي|برازيلي|إثيوبي|اسبر|قهوة|عربي|مختص)|turkish coffee|lavazza|\billy\b|timemore|hario|bialetti|de'?longhi.*(ec\d|magnifica|dedica|eletta|dinamica|la specialista)/i;

/** Ordered rules: the first match wins, so accessories come before the thing they belong to. */
const COFFEE_RULES = [
  ['coffee-part', /descal|clean(?:ing|er)? (?:tablet|powder|liquid|kit|brush)|(?:milk|grinder|frother|machine|brewer) (?:system )?clean|\bcleaner\b|cafiza|rinza|\bpuly|cafetto|urnex|إزالة الترسبات|ازالة الترسبات|قطع غيار/i, /self-?clean|auto(?:matic)? clean|easy clean/i],
  ['coffee-part', /gasket|group ?head|portafilter|shower screen|water (?:filter|tank|softener)|filter basket|\bbasket\b|spare part|replacement|steam wand|brew(?:ing)? (?:group|unit)|drip tray|carafe for|\bburrs?\b|maintenance/i, /machine|maker|grinder|espresso.*\bbar\b|ماكينة/i],
  ['frother', /froth|milk foam|aeroccino|lattego cup|مخفقة|رغوة/i, /machine|maker(?! with)|pitcher|ماكينة|آلة|grinder/i],
  ['barista', /tamp(?:er|ing)|knock ?box|pitcher|milk jug|\bjug\b|distribut|leveler|leveller|\bwdt\b|puck|dosing|doser|thermometer|\btray\b|bottomless|barista (?:kit|tool|mat)|spoon|shot glass|measuring|stirr/i, /machine|maker|grinder with|mug|\bcups?\b|ماكينة/i],
  ['filters', /filter paper|paper filter|\bfilters?\b(?=.*(?:v60|chemex|aeropress|paper|pcs|sheets|\b\d{2,3}\b))|فلاتر|ورق ترشيح|abaca/i, /machine|maker|brewer|roast|beans|blend|capsule|\d+ ?(?:g|gr|gm|kg)\b/i],
  ['scale', /\bscales?\b|kettle|gooseneck|ميزان|إبريق|ابريق/i, /machine|beans|ماكينة|موكا|brewing set/i],
  ['grinder', /grinder|\bmill\b|مطحنة|طحن/i, /machine (?:with|w\/)|built[- ]?in grinder|with (?:integrated |conical )?(?:burr )?grinder|espresso (?:coffee )?machine|coffee (?:machine|maker)|bean[- ]to[- ]cup|fully automatic|beans/i],
  ['turkish', /(?:turkish|greek).*(?:machine|maker|pot|electric|\d+ ?w)|(?:machine|maker).*turkish|\bokka\b(?!.*espresso)|arzum dallah|coffee pot|القهوة التركية|cezve|\bibrik\b|غلاية قهوة|ماكينة (?:ال)?قهوة تركي/i, /beans|roast|\d+ ?(?:gr|gm|kg)\b|\bcups?\b(?!.*(?:maker|machine))|grinder/i],
  ['capsules', /capsule|\bpods?\b|كبسول|k-?cup/i, /محضر|آلة|صانعة|machine|maker|dispenser|holder|stand|drawer|ماكينة|capstore|reusable/i],
  ['capsule-machine', /(?:nespresso|dolce ?gusto|capsule|\bpods?\b|vertuo|essenza|citiz|lattissima|inissia|pixie|iperespresso|creatista|belmio).*(?:machine|maker|\bpop\b|plus|mini|next)|(?:machine|maker).*(?:capsule|nespresso|dolce ?gusto|iperespresso)|(?:ماكينة|محضرة|آلة).*كبسول|\b(?:essenza|citiz|lattissima|inissia|creatista)\b/i, /dispenser|holder|stand|capstore|mugs?\b/i],
  ['brewer', /french press|moka|موكا|فرنش بريس|aeropress|chemex|dripper|pour[- ]?over|cold brew(?:er)? (?:maker|pot|bottle)|\bv60\b(?!.*beans)|syphon|siphon|coffee server|range server|plunger|brewing kit|brewista|percolator|stovetop/i, /cup set|set of \d cups|paper|beans|roast|blend|electric|\d+ ?(?:g|gr|gm|kg)\b/i],
  ['cups', /saucer|\bcups?\b|\bmugs?\b|tumbler|glass(?:es)?\b|thermos|travel|canister|\bjar\b|vacuum container|bottle|dispenser|capstore|capsule (?:holder|stand|drawer)|كوب|أكواب|فنجان|فناجين/i, /machine|maker|ماكينة|beans|roast|-cup|cup(?:s)? (?:capacity|coffee)|ground|instant|sachet|\d+ ?(?:g|gr|gm|kg)\b/i],
  ['syrup', /syrup|\bsauces?\b|topping|سيرب|صوص|puree|concentrate|frapp|\bpowder\b/i, /clean|descal/i],
  ['coffee-maker', /(?:filter|drip|american)[- ]*(?:coffee)? *(?:machine|maker|brewer)|coffee ?maker(?!.*(?:espresso|bar\b|turkish))|صانعة قهوة|ماكينة قهوة (?:أمريكي|امريكي|فلتر)|coffee brewer|batch brew/i, /espresso|\bbars?\b|capsule/i],
  ['espresso', /espresso.*(?:machine|maker)|(?:machine|maker).*(?:espresso|cappuccino|bean)|coffee (?:machine|maker)|bean[- ]to[- ]cup|fully automatic|super ?automatic|la marzocco|\bbarista (?:express|pro|touch|max)|magnifica|dedica|eletta|dinamica|la specialista|lattego|oracle|bambino|portable espresso|ماكينة (?:صنع )?(?:القهوة|قهوة|اسبر|إسبر)|آلة (?:قهوة|صنع)|2[- ]group|\boutin\b.*nano/i],
  ['ground', /\bground\b|instant|sachet|3 ?in ?1|soluble|nescafe|مطحون|سريعة|فورية|gold blend|drip bags?|turkish coffee/i, /whole bean|machine|maker|genio|cooler|minipresso|wacaco|piccolo|grinder|\d+ ?w\b/i],
  ['beans', /beans?|whole bean|roast|blend|single origin|arabica|robusta|ethiopia|colombia|brazil|kenya|guatemala|costa rica|honduras|rwanda|uganda|panama|yemen|indonesia|sumatra|geisha|bourbon|decaf|washed|natural|anaerobic|حبوب|بن |\d+ ?(?:g|gr|gm|kg)\b/i, /machine|maker/i],
];

const FOR = '(?:for|compatible with|fits|ل|لجهاز)';
const PHONEISH = '(?:iphone|ipad|galaxy|samsung|huawei|xiaomi|redmi|honor|oppo|realme|tecno|infinix|pixel|oneplus|nothing phone|vivo|poco|s2[0-9]|z ?f(?:old|lip)|airpods|آيفون|ايفون|سامسونج|هواوي|شاومي|ريدمي|هونر)';
const TECH_RULES = [
  ['giftcard', /(?:store|card|apple|itunes|steam|xbox|playstation|google|amazon|nintendo|razer|blizzard|\$\d+|\d+ ?\$|usd|sar|aed).*gift ?cards?|gift ?cards?.*(?:\$|\d|usa?\b|uk|uae|ksa|global)|\bvouchers?\b|top[- ]?up|\bcodes?\b(?=.*(?:steam|xbox|psn|playstation|global))|game ?pass|psn |ps plus|playstation plus|\bwallet\b|itunes|\bv-?bucks\b|\bUC\b|robux|roblox \d|subscription|nintendo eshop|xbox live -|بطاقات?|اشتراك|شحن (?:ببجي|شدات)|جيم ?باس|أكواد/i, /graphics|barcode|reader|memory|greeting|قارئ|\d+ ?gb|ذاكرة|بطاقات (?:sd|usb)|بطاقة (?:ذاكرة|رسوم|شاشة)/i],
  ['software', /windows (?:10|11)(?: pro| home)? (?:license|key|oem|retail|dvd)|microsoft (?:365|office)|office (?:20\d\d|365)|antivirus|kaspersky|eset|bitdefender|norton|licen[cs]e key|\bsoftware\b|autocad/i, /laptop|notebook|\bpc\b|intel|ryzen|keyboard/i],
  ['phone-case', new RegExp(`screen ?protector|tempered glass|privacy glass|lens protector|camera (?:lens )?(?:protector|glass|film)|protective (?:film|glass|case)|(?:back|clear|silicone|magsafe|leather|bumper|armor|flip|book|hard|soft|folio|smart|rugged|shockproof|hybrid|matte?) ?(?:cover|case)s?\\b|(?:case|cover|skin|folio|sleeve)s? (?:${FOR}) .*${PHONEISH}|${PHONEISH}.*\\b(?:case|cover|folio|skin)s?\\b|\\bcases?\\b.*${PHONEISH}|كفر|جراب|حماية شاشة|لاصق|لاصقة|حافظة (?:هاتف|جوال|آيفون|ايفون|سامسونج|موبايل)|غطاء حماية|واقي شاشة|airpods.*case|(?:uniq|nillkin|spigen|levelo|skinarma|green lion|uag).*(?:case|cover)`, 'i'), /charging case|power ?case|pc case|tower|laptop|macbook|wireless charging case|case fan|with (?:case|cover)|ear ?buds|\d+ ?gb ?ram|ram \||memory card|\bwatch\b|camera case/i],
  ['phone-part', new RegExp(`(?:taptic|vibrator|charging (?:port|flex)|flex cable|power flex|volume (?:button )?flex|\\bflex\\b|digitizer|\\blcd\\b(?=.*${PHONEISH})|back ?(?:glass|door|housing)|housing|middle frame|front camera module|rear camera|camera module|ear ?speaker|loud ?speaker|bottom speaker|sim tray|repair|\\borm\\b|\\bogs\\b|service pack|incell|soft oled|replacement (?:screen|battery))|${PHONEISH}.*\\b(?:screen|battery|lcd|buzzer|antenna)\\b|\\b(?:screen|battery|lcd)\\b (?:for )?${PHONEISH}|(?:شاشة|بطارية|كاميرا|باك|فلاتة|سماعة داخلية|قاعدة شحن|بيت شريحة)(?: \\S+){0,3} ${PHONEISH}|شامل التركيب|صيانة الهواتف`, 'i'), /\d+ ?gb|monitor|laptop|notebook|macbook|keyboard|smart ?watch|tablet|inch|power ?bank|\btv\b|protector|projector|printer|\d{4,} ?mah|galaxy (?:tab|s\d\d)[^a-z]*(?:ultra)?$|security/i],
  ['watch-strap', /(?:watch|band|fit).*\b(?:strap|bracelet|loop)\b|\bstraps?\b|watch (?:band|bands|case|charger|charging|glass|protector)|sport (?:band|loop)|milanese|\bbands?\b (?:for|[-–]) .*watch|(?:case|cover|charger|protector|glass).*(?:apple |smart ?)?watch|سوار ساعة|حزام ساعة/i, /smart ?(?:watch|band) (?:\d|with)|camera strap|wrist ?strap|amoled/i],
  ['laptop-part', /(?:(?:battery|keyboard|screen|adapter|charger|hinge|fan|lcd|cover|palmrest|motherboard|dc jack|touchpad|speaker)s? (?:for|compatible).*(?:laptop|notebook|macbook|lenovo|\bhp\b|dell|asus|acer|toshiba|ideapad|thinkpad|inspiron|latitude|elitebook|probook))|(?:laptop|notebook|macbook).*(?:battery|replacement|adapter|charger|lcd|hinge)|(?:battery|adapter|charger) .*(?:laptop|notebook)|^keyboard for|بطارية لابتوب|شاشة لابتوب|شاحن لابتوب|كيبورد لابتوب/i, /intel|ryzen|\bssd\b|power ?bank|usb.?c hub|\bcore\b|ram\b|universal.*gan|wireless|bluetooth|celeron/i],
  ['laptop-acc', /(?:laptop|notebook|macbook|tablet).*(?:bag|backpack|sleeve|stand|cooler|cooling|case|cover|briefcase|table|riser|skin)|(?:bag|backpack|sleeve|stand|cooler|cooling pad|briefcase|cover|case) .*(?:laptop|notebook|macbook|15\.6)|cooling (?:pad|stand)|(?:laptop|fantech|razer|\basus|\bmsi|\bhp\b|dell|lenovo|wiwu|arctic hunter|targus|gaming|business|travel|anti-?theft|tigernu|rog).*backpack|backpack.*(?:laptop|usb|15|17)|briefcase|حقيبة (?:لابتوب|ظهر)|شنطة لابتوب|ستاند لابتوب|قاعدة (?:لابتوب|تبريد)/i, /\bcore i\d|intel core|ryzen|\bssd\b|rtx|camera|drone|controller|school|kids|wheeled|lunch|\bram\b|\drom/i],
  ['cable', /\bcables?\b|\bcord\b|\bkabel\b|كيبل|كابل|كيبلات|type-?c to (?:type-?c|lightning)|usb-?[ac]? to (?:type|usb|lightning|micro)|hdmi (?:to|male)/i, /\d{2,3} ?hz.*(?:ips|\bva\b|oled|g-?sync)|\bram\b|cat ?\.?[5-8]|ethernet|\brj ?45|network|lan cable|patch|fiber|utp|ftp|power ?bank|charger|hub|\bdock|keyboard|headset|headphone|mouse|controller|microphone|retractable.*\d+w|adapter|speaker|printer|cable (?:management|clip|tester|organi)|\d{4,} ?mah|monitor|router|camera|case\b/i],
  ['mount', /monitor (?:arm|stand|mount|desk mount|holder|riser|light)|(?:tv|monitor|lcd|led|screen|wall|vesa).*(?:mount|bracket|arm\b)|(?:mount|bracket|\barm\b).*(?:tv|monitor|vesa)|north bayou|\bnb\b ?[a-z]\d+|light ?bar|screen ?bar|حامل (?:شاشة|شاشات|تلفزيون|جداري)/i, /hz|camera|phone|car |microphone|android|google tv|projector$/i],
  ['cooling', /(?:cpu|liquid|water|air|aio|tower|heat ?pipe).{0,25}(?:cooler|cooling)|(?:cooler|cooling).{0,30}(?:cpu|aio|\d{3} ?mm|argb)|case fan|(?:120|140|360|240)\s?mm.*(?:fan|radiator|aio)|\bfans?\b.*(?:argb|rgb|pwm|120|140)|thermal (?:paste|pad|compound|grease|putty)|heatsink|radiator|\baio\b|معجون حراري|مبرد (?:مائي|معالج)|تبريد مائي|arctic mx|kryonaut/i, /all[- ]in[- ]one (?:pc|desktop|printer|computer)|laptop|gaming pc|desktop pc|\bmonitor\b|graphics card|\btower case|mid[- ]tower|pc case|geforce|radeon|intel core i\d.*ram|printer|power supply|motherboard|touch/i],
  ['desktop', /(?:gaming|desktop|custom|office|tower|mini|midi|budget|ready|workstation|all[- ]in[- ]one|aio|stick|business) ?(?:\w+ )?(?:pc|computer|build|desktop|workstation|setup)\b|pc build|\bpc\b.*(?:rtx|gtx|\brx ?\d|ryzen|core i\d|intel)|(?:rtx|gtx|ryzen|core i\d).*\bpc$|\bbuild\b(?=.*(?:rtx|gtx))|(?:rtx|gtx).*\bbuild\b|\bmcc gaming\b|\bi[3579][- ]\d{4,5}f?\b.*(?:rtx|gtx).*(?:ram|nvme|ssd)|expert ?cent(?:er|re)|\bimac\b|mac (?:mini|studio|pro)|optiplex|prodesk|elitedesk|thinkcentre|thinkstation|vostro desktop|precision \d{4} tower|\bnuc\b|mini ?pc|proone|veriton|rig\b.*rtx|barebone|alienware aurora|legion t\d|omen \d+l|desktop (?:pc|computer|i\d)|تجميعة|كمبيوتر (?:مكتبي|ألعاب|العاب)|جهاز كمبيوتر/i, /laptop|notebook(?!.*tower)|\bcase\b(?! )|pc case|monitor for|speakers?|headset|mouse\b(?!.*(?:ram|ssd))|keyboard(?!.*(?:ram|ssd|included|core))|power supply|desktop (?:processor|ram|memory|switch|charger|stand|holder|microphone|hard|ssd|card)|microphone|webcam|controller|\bchair|motherboard|switch\b.*port|adapter|(?<!intel )graphics card|for pc|macbook/i],
  ['laptop', /laptop|alienware \d\d\b|\b(?:\d{4,5}|[12]\d\d)(?:hx|hs|h|u)\b.*(?:ssd|tb|ram|rtx|gtx|ddr\d)|notebook|macbook|chromebook|ideapad|thinkpad|thinkbook|vivobook|zenbook|expertbook|\btuf (?:gaming )?(?:[af]1[5-8]|core [3579]\b|dash|20\d\d|ryzen)|razer blade|\bomen (?:by hp )?1[5-7]\b|\bdell g\d+ 1[5-7]\b|gaming a1[5-8]\b|creator a?1[5-8]|clamshell|rog (?:zephyrus|flow)|rog strix (?:g1|scar|g7)|\bvictus\b|\bomen\b(?=.*(?:ram|i\d|ryzen))|pavilion|probook|elitebook|omnibook|\bzbook|inspiron|latitude|\bxps\b|vostro|alienware m|\bnitro\b(?=.*(?:i\d|ryzen|ssd))|aspire|predator helios|\bswift\b(?=.*(?:i\d|ultra|ryzen))|travelmate|\bkatana\b|\bcyborg\b|\bstealth\b(?=.*rtx)|\bloq\b|legion (?:\d|pro|slim|5i|7i)|surface (?:laptop|book)|matebook|magicbook|لابتوب|gigabyte (?:g[56]|aorus 1[5-7])|msi (?:thin|modern|prestige|raider|vector|sword|crosshair|bravo)/i, /\bmouse\b(?!.*(?:ram|ssd))|keyboard(?!.*(?:ram|ssd|core|ryzen|intel|backlit))|docking|\bdock\b|\bhub\b|memory module|sodimm|so-dimm|laptop (?:ram|memory|ssd|hdd|hard|internal|lock|table|desk|speaker|webcam|led|batt)|(?:for|or) laptop|ram laptop|internal (?:ssd|solid)|windows \d+ pro\w*$|تسريع|شاشة لابتوب|حامل|charger|adapter(?!.*(?:ram|ssd))|monitor(?!.*ram)|power ?bank|headset|\block\b|printer|\bcable|\bram\b.*(?:\bfor\b|ddr\d.*mhz.*laptop)|motherboard|graphics card(?!.*(?:ram|ssd))|hard drive|wifi card|sticker|cleaning|light|screen extender|portable/i],
  ['tablet', /\bipad\b|\btablets?\b|galaxy tab|\btab [a-z]?\d+|matepad|redmi pad|xiaomi pad|honor pad|lenovo (?:tab|idea ?tab|yoga tab)|mediapad|surface pro|ايباد|آيباد|تابلت|تاب |pad (?:se|pro|mini|\d)/i, /drawing|graphic|pen tablet|wacom|huion|xp-?pen|case|cover|pencil|stylus|keyboard|stand|holder|mount|charger|cable|adapter|clean|mouse ?pad|dishwash|power bank|game ?pad|touch ?pad|cooling|sleeve|lens|battery|protector|writing|gaming pad|hub|deskpad|thermal/i],
  ['pen-tablet', /wacom|huion|xp-?pen|drawing (?:tablet|pen|display)|graphic(?:s)? (?:drawing )?(?:tablet|display)|pen (?:tablet|display)|bosto|writing tablet|lcd writing/i],
  ['webcam', /web ?cam|conference cam|web camera|كاميرا ويب|video conferenc/i, /cover$|laptop|monitor/i],
  ['security-cam', /(?:security|surveillance|ip|cctv|dome|bullet|turret|ptz|indoor|outdoor|wi-?fi|wireless|network|solar|battery|baby|doorbell|smart|pan|4g) ?(?:\w+ ){0,3}camera|\bdvr\b|\bnvr\b|\bxvr\b|hikvision|dahua|ezviz|\bimou\b|reolink|\btapo c\d|\bds-[27]|\bipc-|video doorbell|كاميرا (?:مراقبة|خارجية|داخلية|واي فاي)|colorvu|\bcctv\b/i, /phone|webcam|\bcanon\b|nikon|sony (?:a\d|zv)|action camera|mirrorless|plug|bulb|sensor kit|switch\b.*port|hdd|hard (?:drive|disk)/i],
  ['drone', /\bdrone|\bdji (?:mini|mavic|air|neo|avata|flip|osmo (?:action|360|pocket|nano))|action cam|gopro|insta ?360|osmo (?:action|360|pocket|nano)|go ?pro/i, /osmo mobile|strap|mount|battery|charger|case|filter|adapter|selfie/i],
  ['camera-acc', /tripod|gimbal|stabilizer|osmo mobile|softbox|godox|ring light|selfie|monopod|lens (?:filter|cap|hood|clean)|camera (?:bag|battery|strap|charger|case|light|accessor|mount|cage)|studio|video light|speedlite|\bflash\b.*(?:camera|ttl|trigger)|flash trigger|backdrop|light stand|umbrella|\bneewer|ulanzi|nicefoto|\bkupo\b|teleprompter|(?:gopro|insta ?360|osmo|dji|canon|nikon|sony).*(?:battery|mount|case|charger|strap|filter|cage|bag)|c-?stand|video transmi|ترايبود|حامل كاميرا|سيلفي|إضاءة (?:تصوير|حلقية)/i, /headphone|monitor|microphone|mouse|printer|toner|ink\b|keyboard|desk lamp|speaker|projector|laptop|cartridge|paper|calculator|headset/i],
  ['camera', /mirrorless|\bdslr\b|\beos\b|\bnikkor|nikon|fuji(?:film)? x|instax|polaroid|\blens\b|(?:digital|instant|compact|cinema|sony|canon|kodak|vlog\w*) camera|\b(?:rf|ef|ef-s|fe|xf|xc)\s?\d{2,3}(?:-\d+)? ?mm|\d{2,3} ?mm f|alpha a?\d|\bzv-|lumix|sigma \d+|tamron|كاميرا (?:كانون|كانن|نيكون|سوني|فورية)/i, /phone|protector|iphone|printer|toner|ink|cartridge|webcam|film$/i],
  ['microphone', /microphone|\bmic\b(?=.*(?:usb|wireless|lavalier|condenser|stream|collar|stand|arm|boom|xlr))|lavalier|\brode\b|boya|hollyland (?:lark|mars m)|\bfifine\b|dji mic|audio interface|ميكروفون|مايك|maono|yeti/i, /headset|headphone|earphone|earbuds|webcam|speaker|camera with|monitor|earpods/i],
  ['combo', /(?:keyboard|كيبورد).{0,30}(?:mouse|ماوس)|(?:mouse|ماوس).{0,30}(?:keyboard|كيبورد)|(?:gaming|wireless|office|desktop).{0,15}combo|4[- ]in[- ]1.*(?:keyboard|gaming)|\bmk\d{3}\b/i, /laptop|monitor|\bram\b|tablet|switch adapter|\bkvm\b|desk ?mat|ipad|hub/i],
  ['mousepad', /mouse ?(?:pad|mat)|desk ?(?:mat|pad)|\bqck\b|gaming (?:pad|surface|mat)|mouse bungee|wrist rest|ماوس ?باد|بادة/i, /cooling|game ?pad/i],
  ['keyboard', /keyboard|key ?caps?|\bkeypad|switch(?:es)? (?:set|pack).*(?:linear|tactile)|mechanical switch|wooting|stream ?deck|كيبورد|لوحة مفاتيح/i, /laptop|notebook|piano/i],
  ['mouse', /\bmouse\b|\bg(?:102|203|304|305|402|502|703|903)\b|superlight|\bmice\b|trackball|mx master|ماوس|\bpresenter\b/i, /trap|toy/i],
  ['controller', /controller|game ?pad|joy ?-?stick|joy-?con|dual ?sense|dual ?shock|arcade stick|\bgamesir\b|يد (?:تحكم|بلاي|اكس)|كنترولر|جويستيك/i, /skin|case|stand|charg|dock|grip|\bcap\b|raid|led|rgb|mppt|light|fan|cover|thumb|console(?!.*controller)|smart home/i],
  ['sim', /racing (?:wheel|simulator|seat|cockpit)|steering|\bg29\b|\bg92[03]\b|thrustmaster|moza|fanatec|simagic|shifter|pedals?|flight (?:stick|sim)|hotas|\bvr\b|virtual reality|meta quest|oculus|دركسون|نظارة (?:واقع|في ار)/i, /motherboard|ram\b|mosfet/i],
  ['console-acc', /(?:ps[2345]|playstation|xbox|nintendo|switch|console|\bdualsense\b|controller|joy-?con|steam deck|rog ally).*(?:stand|charg|dock|case|cover|skin|grip|bag|headset stand|thumb|cooling|fan|accessor|kit|pack\b|protector|adapter|storage set|faceplate|remote|holder|mount)|\bdobe\b|thumb ?grip/i, /\d+ ?(?:gb|tb)\b|motherboard|headset\b(?! stand)|pc case|network/i],
  ['console', /(?:playstation ?[45]|\bps[45]\b|xbox (?:series|one)|nintendo switch|switch (?:2|oled|lite)|steam deck|rog (?:xbox )?ally|legion go|msi claw|portal remote|playstation portal|retro|handheld|game stick|arcade).{0,60}(?:console|slim|pro\b|edition|\d+ ?(?:gb|tb)|bundle|digital|disc|oled|lite|player|portal|games)|game console|\bconsole\b|nintendo switch 2?$|بلايستيشن [45]|ميغا درايف/i, /headset|keyboard|mouse|cable|\bgame\b(?!.*console)|\bcd\b|ps[45] (?:game|used)|- ?ps[45]|for (?:ps|xbox|nintendo)|mixer|audio|wheel|microphone|server|ssd|mortal|fifa|fc ?2\d|call of duty|video games|disc drive|controller(?!.*(?:console|bundle))|earbuds|speaker|memory card/i],
  ['game', /\b(?:ps[345]|playstation ?[345]?|xbox|nintendo|switch|pc)\b.*\b(?:game|cd|edition|used)\b|\b(?:ps[45]|xbox(?: series x| one)?|nintendo switch)\b\)?$|[-–|(] ?(?:ps[45]|playstation [45]|xbox|switch)|^(?:ps[45]|xbox)\b|amiibo|steam key|fifa \d+|\bfc ?2\d\b|call of duty|resident evil|assassin|mortal kombat|grand theft|\bgta\b|god of war|spider-?man|elden ring|battlefield|minecraft|hogwarts|zelda|super mario|video game|لعبة|العاب (?:بلاي|ps)|gran turismo/i, /headset|keyboard|mouse|monitor|laptop|chair|cable|hdmi|controller|wheel|adapter|stand|microphone|earbuds|speaker|network|figure|ssd|pc case|desk|wireless|usb|case\b|power|switch \d|port|motherboard|mhz/i],
  ['monitor', /\bmonitors?\b|شاشة (?:كمبيوتر|العاب|ألعاب|كومبيوتر|جيمنج)|curved.*\d+ ?hz|\d+(?:\.\d+)?["”']?.*(?:ips|va|oled|fhd|qhd|wqhd|uhd|led).*\b\d{2,3} ?hz|\d{2,3} ?hz.*(?:\bips\b|\bva\b|g-?sync|free-?sync)|prodisplay|ultragear|odyssey/i, /\btv\b|baby|blood|arm\b|stand\b(?!.*hz)|in-ear|studio monitor|monitor speaker|cable|heart|smart ?watch|laptop|projector|glass|energy|temperature|air quality|headphone|tablet|touch pos|galaxy|phone|one piece|presentation|power switch/i],
  ['projector', /projector|xgimi|بروجكتر|بروجيكتور|جهاز عرض/i, /lamp$|mount|bracket|headlight/i],
  ['tv', /\b(?:smart )?tvs?\b|television|\b(?:qled|neo qled|nanocell|oled evo|mini led)\b.*\d{2}|\d{2} ?(?:inch|").*(?:qled|uhd|4k|google tv|webos|tizen)|tv box|android box|chromecast|fire ?(?:tv|stick)|apple ?tv|mi ?box|receiver|roku|تلفزيون|شاشة سمارت|شاشة تلفزيون|رسيفر|ريسيفر|iptv|google tv/i, /monitor|wall mount|remote|bra[c]?ket|ceiling|speaker|sound|music|pcmcia|bluetooth|\bfm\b|tv tuner|wireless (?:mouse|receiver)|usb receiver|soundbar|headphone|hdmi (?:cable|splitter)|bluetooth receiver|siri|audio receiver|transmitter|keyboard/i],
  ['robot-vacuum', /robot\w* ?(?:vacuum|mop|clean)|robo ?vac|roborock|deebot|dreame (?:l|x|d)\d+|roomba|مكنسة روبوت|مكانس روبوت|vacuum.*robot/i, /filter|brush|bag\b|dust bag|accessor|spare|solution|pad\b/i],
  ['headset', /head ?set|gaming head ?phones?|headphones?.*gaming|hyperx cloud|\bblackshark|arctis|\bg pro x\b|سماعات? (?:جيمنج|العاب|ألعاب)/i, /stand|holder|bluetooth headset for phone|earbuds|\btws\b|splitter|adapter|hook/i],
  ['earbuds', /ear ?buds?|ear ?phones?|airpods|air ?buds|\btws\b|freebuds|galaxy buds|\bbuds\b|in-?ear|handsfree|neckband|open[- ]ear|ear ?pods|ايربودز|سماعات? (?:أذن|اذن|بلوتوث|لاسلكية|سلكية)|لاسلكي.*سماعة/i, /case for|cover|charging case$/i],
  ['headphones', /head ?phones?|over[- ]ear|on[- ]ear|wh-[a-z0-9]+|\btune [5-7]\d\d|soundcore (?:q|space)|سماعة رأس|سماعات رأس/i, /stand|holder|splitter|amplifier|adapter/i],
  ['speaker', /speakers?|sound ?bar|sub ?woofer|party ?box|boom ?box|home ?pod|\becho (?:dot|show|pop)|bluetooth audio|\bamplifier|jbl (?:flip|charge|go|clip|xtreme)|سماعة|سماعات|مكبر|سبيكر|ساوند ?بار/i, /ear |phone speaker/i],
  ['tracker', /air ?tag|smart ?tag|\btile\b(?! )|key finder|(?:item|gps|luggage|tag) (?:tracker|finder)|itag|(?:smart|ray-?ban|ai|ar) ?(?:meta )?glasses|smart ring|xreal|rokid/i, /case|holder|keychain|cover|tempered/i],
  ['smartwatch', /smart ?(?:watch|band|bracelet)|apple watch|galaxy (?:watch|fit)|watch (?:fit|gt|ultra|series|se|d\d?|\d)|(?:mi|honor|huawei|redmi|fitness|health) (?:smart )?(?:band|watch|tracker)|amazfit|\bgarmin|fitbit|\bkieslect|\bwhoop\b|haylou|ساعة ذكية|ساعة|\bwatch\b/i, /strap|case|protector|charger|cable|stand|wall|band for|analog/i],
  ['ink', /\btoner|magentatoner|\bink\b|cartridge|\bdrum\b|ecotank.*bottle|\bribbon\b|حبر|خرطوشة|طابعة.*حبر أصلي|\bcf\d{3}[ax]\b/i, /printer\b(?!.*(?:cartridge|toner|ink bottle|for))|print head|all-in-one|multifunction|3-in-1|ink ?tank|ballpoint|drum kit set|skin|derma|\d+ ?ml\b(?=.*(?:face|toner))|eucerin|essence/i],
  ['pos', /\bpos\b|barcode|receipt printer|label printer|thermal (?:printer|label|paper|roll)|cash (?:drawer|register)|posiflex|money (?:counter|detector)|cash counter|\bzebra\b|honeywell|باركود|كاشير|label(?:s)? roll|attendance|fingerprint (?:time|device)|zkteco|queue/i, /lock/i],
  ['scanner', /\bscanner\b|scansnap|ماسح/i, /printer|print|multifunction|all-in-one/i],
  ['printer', /printer|laser ?jet|office ?jet|desk ?jet|pixma|ecotank|\bimagerunner|i-sensys|maxify|plotter|smart tank|laserjet|طابعة|3d print|\bphotocopier|copier|design ?jet|workforce/i, /cable|paper|filament|stand|ink bottle|cleaning/i],
  ['ram', /\bddr[2345]\b(?=.*(?:mhz|mt\/s|memory|ram|dimm|kit|cl\d))|\bram\b(?=.*(?:ddr|mhz))|desktop (?:ram|memory)|laptop (?:ram|memory)|so-?dimm|memory module|memory kit|\bvengeance\b|trident ?z|ripjaws|\bfury (?:beast|renegade|impact)\b(?!.*ssd)|رامات|الذاكرة العشوائية|t-?force (?:delta|vulcan)/i, /motherboard|graphics|geforce|radeon|\brtx|\bssd\b|laptop.*core|intel core|gddr|phone|tablet|nvme|mini pc|server$|android/i],
  ['gpu', /graphics? card|\b(?:rtx|gtx|rx) ?-?\d{3,4}|geforce|radeon|video card|quadro|\barc [ab]\d{3}|\bgt ?(?:210|610|710|730|1030)\b|\bvga card|كرت شاشة|كروت شاشة|بطاقة (?:رسوم|شاشة)/i, /motherboard|power supply|psu|\bapu\b|external|card adapt[eo]r|adapt[eo]r$|holder|bracket|riser|cable|waterblock|monitor|support|laptop|\bssd\b|core i\d|capture|mouse|keyboard|cpu cooler|processor/i],
  ['motherboard', /mother ?board|main ?board|\b(?:a320|a520|a620|b450|b550|b650|b840|b850|x570|x670|x870|h410|h510|h610|h81|b460|b560|b660|b760|b860|h810|z490|z590|z690|z790|z890)(?:m|e|i)?\b|لوحة ?ام|مذربورد|اللوحة الأم/i, /processor(?! support)|ryzen \d \d{4}(?!.*(?:motherboard|series))|cooler|case\b(?! )/i],
  ['cpu', /processor|\bcpu\b|(?:ryzen|threadripper) ?(?:\d|pro)? ?\d{4}|core (?:i[3579]|ultra [579])[- ]?\d{3,5}k?f?\b(?!.*(?:ram|ssd))|\bxeon\b|معالج/i, /cooler|cooling|fan\b|motherboard|paste|laptop|ram\b.*ssd|holder|mini pc|bracket|contact frame|stand|tablet|phone|food|audio|camera|server|tv\b|gaming pc/i],
  ['psu', /power supply|\bpsu\b|80 ?\+? ?plus|\b\d{3,4} ?w\b.*(?:modular|bronze|gold|platinum|titanium|atx)|مزود طاقة|باور سبلاي/i, /adapter|cctv|12v|24v|poe|\bups\b|laptop|charger|\bled\b|case with|redundant.*switch|speaker/i],
  ['case', /(?:pc|computer|gaming|atx|tower|mid|full|micro|mini|glass|itx) ?(?:\w+[- ])?case\b|(?:mid|full|mini|micro)[- ]?(?:atx )?tower|chassis|case.*(?:atx|tempered|argb)|كيس كمبيوتر|كيسات|صندوق كمبيوتر/i, /phone|iphone|galaxy|hard drive case|ssd case|enclosure|workstation|laptop|xeon|fan\b(?!s)|carry|airpods|poweredge|proliant|\bram\b/i],
  ['external', /(?:external|portable|expansion|my passport|elements|one touch|backup plus).{0,40}(?:hdd|ssd|hard|drive|disk|storage|\d ?tb)|(?:ssd|hdd|hard (?:drive|disk)).{0,30}(?:external|portable)|\bt[579] (?:shield|portable)|my passport|enclosure|hdd case|(?:ssd|hdd|nvme|hard drive).*(?:case|dock|adapter|caddy)|هارد خارجي|هارديسك خارجي/i, /blu-?ray|optical|dvd|laptop.*ram/i],
  ['usb-drive', /flash (?:drive|memory|disk)|\busb (?:drive|stick|flash)|pen ?drive|thumb drive|data ?traveler|cruzer|ultra (?:flair|fit|dual)|on-?the-?go drive|otg (?:drive|flash)|فلاش ?(?:ميموري|ة)?|\bflash\b.*\d+ ?gb/i, /camera|light/i],
  ['memory-card', /(?:micro|mini)? ?sd(?:hc|xc)?(?: |-)?(?:card|memory)|memory card|micro ?sd|\btf card|cfexpress|compact ?flash|card reader|canvas (?:select|go|react)|بطاقة ذاكرة|كرت ميموري|قارئ بطاقات/i, /camera(?!.*(?:card|sd))|hub|laptop|motherboard/i],
  ['ssd', /\bssd\b|solid state|\bnvme\b|\bm\.?2\b(?=.*(?:gb|tb|gen))/i, /laptop|\bram\b|motherboard|core i\d|pc\b(?!ie)|heatsink$|enclosure|server|console/i],
  ['hdd', /hard (?:drive|disk)|\bhdd\b|ironwolf|barracuda|skyhawk|wd (?:red|blue|black|purple|gold)|\b\d{4,5} ?rpm\b|هارد|هارديسك/i, /laptop|\bram\b|motherboard|\bfan\b|fans|camera|cooler|nvr|dvr/i],
  ['server', /\bservers?\b|proliant|poweredge|thinksystem|synology|\bqnap|\bnas\b|diskstation|rack ?mount|\bdl3\d0|سيرفر/i, /cable|coffee|print server|cabinet|license|case/i],
  ['net-cable', /cat ?\.?[5-8]e?\b|ethernet cable|network cable|patch (?:cord|cable|panel)|\brj ?45\b|\butp\b|\bftp\b cable|crimp|cable tester|keystone|face ?plate|fiber (?:optic )?(?:patch|cable)|cabinet|\brack\b|كيبل (?:نت|شبكة)|\bsfp\b|media converter|lan cable/i, /switch\b|router|hub|adapter.*usb|dock|camera|usb.*to.*(?:rj|lan|ethernet)|poe injector/i],
  ['net-adapter', /(?:wi-?fi|wireless|network|bluetooth|ethernet|lan) ?(?:\w+ ){0,3}(?:adapter|dongle|card|receiver)|usb.{0,20}(?:ethernet|lan|rj45|gigabit)|\barcher t\d|\btl-wn|nano usb|pcie.*(?:wi-?fi|ethernet)|bluetooth (?:5|usb)|poe injector/i, /hub|charger|mouse|keyboard|headset|display|car|audio|presenter|camera/i],
  ['access-point', /access point|range extender|wi-?fi (?:extender|repeater|booster)|repeater|\bextender\b(?!.*hdmi)|\bunifi\b|\bomada\b|\beap\d|powerline|\bre\d{3}\b|مقوي|antenna|ubiquiti|nanostation/i, /hdmi|usb extender|monitor|switch\b.*port/i],
  ['router', /router|\bmesh\b|\bdeco\b|modem|\bmi-?fi\b|hotspot|\barcher (?:a|c|ax|be|mr)|\bolt\b|\bont\b|gpon|راوتر|مودم/i, /chair|wood|ups|battery/i],
  ['switch', /\b\d{1,2}[- ]?ports?\b.*(?:switch|gigabit|poe|10\/100)|(?:network|gigabit|ethernet|poe|managed|unmanaged|desktop|rack\w*|smart) ?(?:\w+ ){0,2}switch|\btl-s[fg]\d|سويتش/i, /hdmi|kvm|nintendo|light|wall|keyboard|usb hub|vga/i],
  ['smart-home', /smart (?:plug|bulb|lamp|light|switch|lock|home|sensor|socket|strip|button|remote|door|curtain|thermostat|hub|scale|kitchen|led|irrigat|clock)|\btapo\b|\bsonoff|\btuya|\bzigbee|\bhue\b|door lock|light strip|led strip|rgb (?:strip|light|lamp)|motion sensor|alexa|nanoleaf|govee|smart life|switchbot|\baqara|ذكي|ذكية|air purifier|intercom|alarm/i, /phone|\btv\b|watch|pen\b|notebook/i],
  ['ups', /\bups\b|uninterrupt|surge|\bstabili[sz]er\b|\bavr\b|power strip|extension (?:socket|cord|lead)|power (?:socket|station|inverter)|inverter|\bpdu\b|توصيلة|وصلة كهرباء|وصلة ارضي|\b\d{3,4} ?va\b/i, /camera|gimbal|air|cooler|galaxy/i],
  ['powerbank', /power ?bank|بنك (?:ال)?طاقة|battery pack|portable charger|باور ?بانك|بور بانك|jump starter|بطارية متنقلة|شاحن متنقل/i, /drill|robot|amoled|\d+ ?gb\b/i],
  ['charger', /charg(?:er|ing)|power adapter|\bgan\b|wall adapter|magsafe|travel adapter|wireless pad|\bqi2?\b|\d{2,3} ?w\b.*(?:usb|type-?c|\bpd\b)|شاحن|شواحن|رأس شحن|راس شحن/i, /laptop bag|cable$|mouse|keyboard|speaker|lamp|battery charger|car jump/i],
  ['phone-holder', /(?:phone|car|bike|mobile|magnetic|desk|desktop|tablet|dashboard|air ?vent) ?(?:\w+ ){0,3}(?:holder|mount|stand|ring|grip)|حامل (?:ال)?(?:هاتف|مكتبي|مغناطيسي|تابلت)|pop ?socket|stylus|apple pencil|\bpencil\b|touch pen|\bs ?pen\b|phone (?:strap|lanyard|cooler)|حامل (?:موبايل|هاتف|سيارة|جوال)|قلم|fm transmitter|car (?:charger|kit|play)|carplay|selfie/i, /monitor|tv\b|headset stand/i],
  ['hub', /\bhub\b|\bdock(?:ing)?\b|converter|splitter|adapt[eo]r|\bkvm\b|card reader|multi-?port|capture card|video capture|hdmi (?:switch|extender|matrix)|display ?port|\botg\b|\brs-?232|\bvga\b|\bdvi\b|محول|هب |sound card|pcie? (?:card|riser)|expansion card/i, /travel|power adapter|ac adapter|12v/i],
  ['battery', /\bbatter(?:y|ies)\b|\bcr ?20\d\d|\baaa?\b|duracell|energizer|eneloop|بطارية|بطاريات/i, /with battery|camera|toy|core i\d|ryzen|laptop/i],
  ['chair', /(?:gaming|office|ergonomic|racing|mesh|executive|computer) ?(?:\w+ ){0,3}(?:chair|desk|table)|\bchairs?\b|gaming desk|standing desk|كرسي|كراسي|طاولة (?:ألعاب|جيمنج|كمبيوتر)/i, /director|dining|baby|car\b|lamp/i],
  ['phone', new RegExp(`\\biphone (?:\\d|air|se|x|duo)|galaxy [azsm] ?\\d{1,2}|galaxy z|\\b(?:redmi|poco|honor|oppo|realme|tecno|infinix|vivo|itel|nokia|motorola|moto|doogee|blackview|oukitel|ulefone|pixel|nothing|oneplus|huawei|xiaomi|zte|cat|benco|hmd|iplus|tcl|umidigi|oscal|hotwav|sony xperia)\\b.*(?:\\d+ ?(?:gb|g\\b|/ ?\\d+)|phone|note|5g|4g|pro|mobile)|smart ?phone|mobile phone|feature phone|rugged phone|آيفون \\d|ايفون \\d|موبايل|هاتف|سامسونج جالاكسي|جالاكسي [aszm]`, 'i'), /case|cover|protector|cable|holder|stand|router|lens|strap|flex|battery for|toner|projector|\btv\b|purifier|fan\b|scooter|toothbrush|lamp|scale|kettle|shell|(?:for|fits) (?:iphone|samsung|galaxy)|mechanic|stencil|buds|enco|حامل|واقي|اصلاح|إصلاح|باك |شاشة (?:تجارية|اصلية|أصلية)|robot/i],
  ['phone-part', /اصلاح|إصلاح|باك خلفي|شاشة (?:تجارية|كوبي|اصلية|أصلية)|front camera .*module|mechanic |بورد |flux paste/i],
  ['tech', /calculator|shredder|laminat|voice recorder|media player|interactive (?:board|display|flat)|soldering|multimeter|arduino|raspberry pi|\bgps\b|translator|led display|flash ?light|torch|dash ?cam|e-?reader|kindle|remote control|access control|fingerprint|door phone|crestron|megaphone|\bradio\b|metal detector|time attendance|آلة حاسبة|كشاف/i],
];

// When the title alone says nothing, the shop's own category usually does.
const HINTS = [
  ['phone-case', /cases?\b.*(?:mobile|phone|protection)|protection >|covers|screen protect|كفرات|حماية/i], ['phone-part', /صيانة|spare|باكات|شاشات|iphone (?:camera|screen|battery|parts)|repair/i], ['watch-strap', /straps?|watch (?:bands|accessories)/i],
  ['laptop-acc', /laptop bags?|bags? & sleeves|backpacks?|حقائب/i], ['ink', /ink|toner|احبار|أحبار/i], ['gpu', /graphics? cards?|\bgpu\b|vga/i], ['motherboard', /motherboards?/i], ['cpu', /processors?|\bcpu\b(?!.*(?:fan|cool))/i], ['ram', /\bram\b|desktop memory/i],
  ['psu', /power suppl|\bpsu\b/i], ['cooling', /cooling|cpu_fan|coolers?|\bfans\b/i], ['case', /pc cases?|computer cases?|chassis/i], ['ssd', /\bssd\b/i], ['hdd', /hard ?(?:drive|disk)/i], ['external', /external|portable storage/i], ['memory-card', /memory cards?/i], ['usb-drive', /flash/i],
  ['laptop', /laptops?|notebooks?|لابتوب/i], ['desktop', /desktops?|gaming pc|all in one/i], ['tablet', /tablets?|\bipad\b/i], ['monitor', /monitors?|شاشات (?:كمبيوتر|العاب)/i], ['tv', /\btvs?\b|televis|receivers/i], ['projector', /projectors?/i],
  ['giftcard', /gift cards?|بطاقات|أكواد/i], ['game', /video games|ps[45] (?:cd|games)|\bgames\b|nintendo games/i], ['console', /consoles?$/i], ['controller', /controllers?/i], ['keyboard', /keyboards?/i], ['mousepad', /mouse ?pads?/i], ['mouse', /\bmouse\b|mice|wired mouses/i],
  ['headset', /headsets?/i], ['earbuds', /earbuds|airpods|ear ?phones?|ايربودز/i], ['headphones', /headphones?/i], ['speaker', /speakers?|soundbars?/i], ['smartwatch', /smart ?watch|wearable/i], ['powerbank', /power ?banks?/i], ['charger', /chargers?|charging|شواحن/i],
  ['cable', /cables?/i], ['security-cam', /surveillance|security|cctv/i], ['camera', /cameras?$|lenses/i], ['camera-acc', /photography|studio|camera accessories/i], ['router', /routers?/i], ['switch', /switches/i], ['net-cable', /networking > |network cables?/i], ['printer', /printers?/i],
  ['smart-home', /smart ?home|المنزل الذكي/i], ['phone', /smart ?phones?|mobiles? ?phones?|الهواتف|android|\bphones?$/i], ['phone-holder', /holders?|car accessories/i], ['hub', /adapters?|hubs?|converters?/i], ['ups', /\bups\b/i],
];
const COFFEE_HINTS = [['syrup', /\bsauces?\b|syrup/i], ['coffee-part', /clean|spare|maintenance|parts/i], ['filters', /filter papers?/i], ['barista', /preparation tools|barista|tamper/i], ['cups', /tumbler|mugs?|cups?|drinkware|glassware|تخزين/i], ['grinder', /grinders?/i], ['capsules', /capsules?|pods/i],
  ['espresso', /espresso machines?|coffee machines?|coffee makers?/i], ['ground', /instant/i], ['brewer', /brewing|equipment:filter/i], ['beans', /beans?|specialty coffee|grind-select|coffee roastery|COFFEE:|our coffee|single|blend/i]];

// ---------------------------------------------------------------- electronics, 3D printing and office furniture shops
const MAKER_HOSTS = new Set(['waslleh.com', 'abelaelectronic.com', 'futureelectronicsjo.com']), PRINT3D_HOSTS = new Set(['jocam3d.com', 'printie3d.com', 'amman3d.com']), OFFICE_HOSTS = new Set(['carezmajo.com']);

// Never listed from these shops: fakes, and things that are dangerous or that may need a licence in Jordan (drones, SIM and long-range radio transmitters, blades, high voltage).
const NOT_SAFE = new RegExp([/\b(?:master|first|high) ?copy\b|\(\s*copy\b|\breplica\b|هاي ?كوبي|ماستر ?كوبي/, /\bdrones?\b|quad-?copter|\buav\b|flight control|درون/, /^(?!.*(?:motor|brushless)).*\b\d{2,4} ?kv\b|high[- ]voltage (?:gen|trans|boost|arc)|\btaser|stun gun|صاعق/,
  /jammer|\bspy\b|hidden cam|lock ?pick|flipper zero|deauth|key ?logger|تجسس|تشويش/, /\bkni(?:fe|ves)\b|\bdagger|سكين/, /\b(?:gsm|gprs|sim(?:800|808|900|7\d00)\w*|lora(?:wan)?|hc-?1[12]|sx12\d\d)\b/, /433 ?mhz.*(?:transmitter|transceiver|uart|serial|tx|ask)|(?:transmitter|transceiver|tx).*433 ?mhz/, /laser (?:diode|transmitter|pointer)/, /\bvape|e-?cig|shisha/].map(r => r.source).join('|'), 'i');

const PRINT3D = /\b3d[- ]?print(?:er|ing)?\b|\b(?:pla|petg|tpu|abs|asa)\b.*\b(?:filament|spool|1\.75|1 ?kg)|\bfilament\b.*\b(?:pla|petg|tpu|abs|asa|3d)\b|anker ?make|\bhot ?end\b|makerbot/i;
const BOARDS = /raspberry ?pi\b(?! ?nk)|\b(?:arduino|genuino) ?(?:uno|nano|mega|micro|pro|due|leonardo|mkr|giga|zero|every|r[34])|\besp-?(?:32|8266|12[ef])\b|nodemcu|\bstm32|\bteensy|micro:?bit|\bjetson\b|\borange pi\b|\bbanana pi\b|beagle ?bone/i;
const MAKER_RULES = [
  ['print3d', /3d printer|filament|\bresins?\b/i], ['maker-tool', /solder|multimeter|clamp meter|oscilloscope|plier|cutter|cutting tool|screwdriver|precision tool|tweezer|stripp|crimp|heat gun|hot air|microscope|hand tool|\btools?\b|desolder|\bflux\b|tester|screen refurb|curing|heating plates|adhesive|glue|engraver|\bcnc\b|laser (?:meter|distance measurer)|bench|lab .*power supply|caliper/i],
  ['maker-motor', /motors?\b(?!.*driver)|servo|gears?\b|gearmotor|wheels?\b|robot|chassis|actuator|encoder|solenoid|\bsumo\b|shaft|bearing|pumps?\b|propeller|bracket/i],
  ['maker-sensor', /sensors?\b|modules?\b|driver|converter|\brelays?\b|\bdisplays?\b|\blcd\b|\boled\b|shields?\b|amplifier|wireless|\brfid\b|\bnfc\b|bluetooth|regulator|keypad|controller|breakout|step-?(?:up|down)|boards?\b|panels?\b|bms|testers?\b/i],
];
// What these shops sell that already has its own place on Rig Hub, by their own department names.
const MAKER_DEPTS = [['external', /ssd.*(?:external|portable|enclosure)/i], ['ssd', /\bssd\b/i], ['usb-drive', /usb flash.*kingston|usb flash.*\d ?gb/i], ['memory-card', /sd and microsd.*\d ?[gt]b/i], ['ups', /uninterruptible|power strip/i], ['smart-home', /smart (?:wall |home|switches|sensors|systems)/i],
  ['battery', /batteries.*::.*(?:batter(?:y|ies)|lipo|\bcr\d{4}\b)/i, /charger|module|holder|display|\bbms\b|controller|switch|adapter|\bcase\b|protection|tester|panel|converter/i], ['charger', /charging station/i]];

const PART3D = /nozzle|hot ?end|extruder|sensor|\bbelt|\bfans?\b|board|screen|cutter|cover|bearing|support\b(?! for)|coupling|coupler|connector|fitting|\btubes?\b|pipe|motor|driver|\bhead\b|plate|thermistor|heat|holder|\bhub\b|\bams\b|dryer|buffer|swatch|screw|\bpen\b|\bwheels?\b|ramps|\bcnc\b|endstop|spool$|espool|ebox|evacuum|\bvat\b|release film|wash|\bglue\b|\bkit\b|bracket|clean|detection|controller|\bF[A-Z]{2}\d{3}/i;

/** 3D printers, their filament and resin, and the parts for them. */
function kind3d(title, cats, price, own) {
  if (/3d scan|einscan|einstar/i.test(title + cats)) return 'scanner';
  if (own && /spare|accessor/i.test(cats) || /ucure|uwash|\blcd for\b/i.test(title)) return 'print3d-part';
  if (/\b3d printer\b/i.test(title) && !/\bfor\b[^,|]*3d printer|\bresin$/i.test(title) && !(price <= 200) && !/screen|board|\bkit\b|nozzle/i.test(title)) return 'print3d';
  if (own && /printers/i.test(cats)) return 'print3d';
  if (own && /filaments|fdm materials/i.test(cats)) return PART3D.test(title) && !/filament|\b(?:pla|petg|abs|asa|tpu)\b/i.test(title) ? 'print3d-part' : 'filament';
  if (/\bresins?\b/i.test(title) && !/resin (?:3d )?printer|\bvat\b|wash(?!able)/i.test(title) || own && /resin/i.test(cats)) return 'resin';
  if (/\b1\.75 ?mm 3d filament|printing filament/i.test(title)) return 'filament';
  if (PART3D.test(title)) return 'print3d-part';
  if (/filament|\b(?:e?pla|petg|tpu|abs|asa)\b/i.test(title)) return 'filament';
  return price > 100 ? 'print3d' : 'print3d-part';
}

function makerShop(title, cats, host, price) {
  if (BOARDS.test(title) && !/(?:for|compatible with|with) (?:the )?(?:arduino|raspberry|esp)/i.test(title) || /raspberry|arduino compatible|esp boards|^boards|microcontrollers|development boards/i.test(cats) && !/\bsensor\b/i.test(title)) return 'maker-board';
  const [first, then] = host === 'abelaelectronic.com' ? [title, cats] : [cats, title]; // Abela has only 11 wide departments, so its names say more
  const dept = run(MAKER_DEPTS, cats + ' :: ' + title);
  if (dept) return dept;
  const kind = PRINT3D.test(title) || /3d printer|filament/i.test(cats) ? 'print3d' : run(MAKER_RULES, first) || run(MAKER_RULES, then) || 'maker-part';
  return kind === 'print3d' ? kind3d(title, cats, price) : kind;
}

/** Chairs and desks for an office or a gaming room. Kitchen, garden, bar and hall furniture is left out. */
function officeFurniture(title, cats) {
  if (!/office chair|desk|gaming chair/i.test(cats) || !/\bchairs?\b|\bdesks?\b|\btables?\b|كرسي|مكتب|طاولة/i.test(title)) return false;
  return !/sofa|banquet|bar ?stool|stool|dining|garden|kitchen|reception|massage|coffee table|folding table|\blamp\b|salon|restaurant|cafe table|table mate|medical bed/i.test(title) && (!/gardens and kitchen|stool bar|sofa/i.test(cats) || /office|manager|assistant|visitor|gaming|executive|\bdesk\b/i.test(title));
}

const run = (rules, s) => { for (const [id, yes, no] of rules) if (yes.test(s) && !no?.test(s)) return id; return null; };

export function classify(item, host) {
  const title = item.title, cats = item.cats || '';
  const maker = MAKER_HOSTS.has(host), print3d = PRINT3D_HOSTS.has(host), office = OFFICE_HOSTS.has(host);
  if ((maker || print3d || office) && NOT_SAFE.test(title)) return null;
  if (maker) return /\bknife\b|drone/i.test(cats) ? null : makerShop(title, cats, host, item.price);
  if (print3d) return /hypertherm|plasma|duramax|powermax|ohmic|copperplus|cubroid/i.test(title + cats) ? null : kind3d(title, cats, item.price, true);
  if (office) return officeFurniture(title, cats) ? 'chair' : null; // its other departments include lookalikes of well-known brands
  const coffeeShop = COFFEE_HOSTS.has(host);
  if (coffeeShop && /gift ?card|workshop|course|training|t-?shirt|tote|\bevent\b|best selling|\bcookies?\b|chocolate bar|\btea\b(?!.*coffee)|matcha|biscuit/i.test(title)) return null;
  const colour = new RegExp(`(?:${PHONEISH}|case|cover|strap|watch|bag|chair|keyboard).*coffee|coffee (?:table|brown|colou?r)|robot.*coffee`, 'i').test(title);
  if (coffeeShop || (!colour && (COFFEE.test(title) || /coffee|espresso/i.test(cats) && !/kettle|toaster|blender|juicer|\btea\b/i.test(title)))) {
    if (!coffeeShop && /\b(toy|hape|puzzle|book|perfume|scrub|soap|candle|sofa|shelf|cake|cream|biscuit|t-?shirt|lamp|sticker|lotion)\b/i.test(title)) return null;
    if (host === 'nespresso.com') { const u = item.url || ''; const r = run(COFFEE_RULES, title + ' ' + cats); return r && r !== 'beans' ? r : / x ?\d+$|serving|display|reuse|mug|cup|glass|dispenser|bin|spoon|set|tray|holder|capsule stand/i.test(title) ? 'cups' : /machine|citiz|essenza|vertuo (?:pop|next|plus|lattissima|creatista)|pixie|lattissima/i.test(title + u) ? 'capsule-machine' : 'capsules'; }
    const r = run(COFFEE_RULES, title) || run(COFFEE_HINTS, cats);
    if (host === 'belmio.jo') return r && r !== 'beans' ? r : (item.price > 60 ? 'capsule-machine' : /cup|glass|capstore/i.test(title) ? 'cups' : 'capsules');
    if (r) return r === 'beans' && item.price > 60 ? 'espresso' : r;
    if (coffeeShop) return item.price > 60 || /machine|maker|brewer|\bgroup\b/i.test(title) ? 'espresso' : 'beans';
  }
  if (item.price > 130 && /apple watch|galaxy watch|huawei watch/i.test(title)) return 'smartwatch';
  if (/gaming pc|pc build|custom build|gaming build/i.test(title) && /core i\d|ultra \d|ryzen|\bi[3579]\b/i.test(title)) return 'desktop';
  if (/blood|glucose|body (?:composition|fat)|tensiom|bathroom scale|heart rate monitor|baby monitor/i.test(title)) return null;
  const bad = NOT_OURS.test(title) || NOT_OURS_CATS.test(cats);
  let t = /\bmonitor\b/i.test(title) && /\d{2,3} ?hz/i.test(title) && !/laptop|\bram\b|ryzen|core i\d|\barm\b|\bcable|projector/i.test(title) ? 'monitor'
    : /\b\d{3,4} ?w\b/i.test(title) && /modular|80 ?(?:\+|plus)/i.test(title) && !/\bcase\b|ryzen|core i\d/i.test(title) ? 'psu'
    : /access points?\b/i.test(title) && /wi-?fi|tp-link|omada|ubiquiti|ceiling/i.test(title) ? 'access-point' : run(TECH_RULES, title);
  if (['printer', 'smart-home', 'tech', null].includes(t) && !bad) {
    if (PRINT3D.test(title) && !/book|bottle|lamp|mouse|كتاب/i.test(title)) return kind3d(title, cats, item.price);
    if (BOARDS.test(title) && t !== 'printer') return 'maker-board';
  }
  if (t === 'smartwatch' && item.price < 60 && /apple watch/i.test(title)) t = 'watch-strap';
  if (t === 'game' && item.price > 130) t = /xbox|playstation|ps ?5|switch/i.test(title) ? (/\bvr/i.test(title) ? 'sim' : 'console') : null;
  if (t === 'phone' && item.price && item.price < 50 && /iphone|galaxy/i.test(title)) return null; // really a case or a part, but the shop does not say which
  // Strong product words beat an unrelated shop department, weak ones do not.
  if (bad) return t && !['tech', 'giftcard', 'battery', 'smart-home', 'charger', 'phone', 'speaker', 'game', 'giftcard', 'switch', 'phone-part', 'smartwatch', 'tv', 'hub', 'ups', 'cooling', 'mount', 'camera-acc', 'phone-holder', 'case', 'ink', 'powerbank', 'cable', 'watch-strap', 'laptop-acc', 'chair', 'controller', 'sim', 'console', 'tablet', 'microphone', 'net-cable', 'external', 'camera', 'drone'].includes(t) && !NOT_OURS.test(title) ? t : t === 'robot-vacuum' ? t : null;
  if (t === 'watch-strap' && item.price > 130) return 'smartwatch';
  if (t) return t;
  if (title.length < 14 && !/\d/.test(title) && !/game|ألعاب|codes?/i.test(cats)) return null; // a shop's own category page, not an item
  if (/\b(?:ruler|clamp|paper|file|pen|sticky|post-it|binder|badge|folder|envelope|glue|tape|whiteboard|flip chart|action figure|figure|book|novel|screwdriver|pliers|spirit level|hose)\b|كتاب|رواية/i.test(title)) return null;
  if (host === 'jafarshop.com') return null; // its departments are too broad to trust
  const h = run(HINTS, cats);
  if (h === 'gpu' && /bracket|riser|holder|support|external|usb/i.test(title) && !/\b(?:rtx|gtx|gt|rx) ?-?a?\d{3,4}\b|geforce|radeon|quadro/i.test(title)) return null;
  if (h) return h;
  return null;
}

// ---------------------------------------------------------------- brands
const BRANDS = `Apple,Samsung,Xiaomi,Redmi,Poco,Huawei,Honor,Oppo,Realme,Tecno,Infinix,Vivo,Nokia,Motorola,OnePlus,Nothing,Google,Sony,LG,TCL,Hisense,ZTE,Doogee,Blackview,Oukitel,Ulefone,Itel,HMD,
ASUS,MSI,Gigabyte,ASRock,Biostar,Zotac,Palit,PNY,Inno3D,Gainward,Galax,Colorful,Sapphire,PowerColor,XFX,EVGA,Maxsun,Manli,Intel,AMD,NVIDIA,Corsair,Kingston,G.Skill,Crucial,TeamGroup,Adata,XPG,Lexar,Patriot,Micron,Netac,Apacer,Silicon Power,Transcend,SanDisk,Seagate,Western Digital,WD,Toshiba,Hikvision,Hiksemi,HikSemi,Kioxia,
Cooler Master,DeepCool,Thermaltake,NZXT,Lian Li,be quiet!,Noctua,Arctic,Antec,Cougar,Seasonic,FSP,DarkFlash,Montech,Aerocool,Xigmatek,1stPlayer,Gamdias,GameMax,Phanteks,Fractal Design,Thermalright,ID-Cooling,Jonsbo,Segotep,Aigo,Raidmax,
Dell,HP,HPE,Lenovo,Acer,Microsoft,Fujitsu,Alienware,Razer,Logitech,SteelSeries,HyperX,Redragon,Fantech,Rapoo,A4Tech,Bloody,Meetion,Havit,Genius,Trust,Glorious,Keychron,Ducky,Akko,Aula,Royal Kludge,Ajazz,Attack Shark,Gamesir,8BitDo,Dobe,Machenike,Pulsar,Lamzu,Wooting,Onikuma,Marvo,T-Dagger,Porodo,Gameon,Twisted Minds,Cherry,Philips,AOC,BenQ,ViewSonic,Koorui,iiyama,Eizo,Wacom,Huion,XP-Pen,Bosto,Elgato,Fifine,Maono,Rode,Boya,Hollyland,
Anker,Soundcore,Eufy,Nebula,Baseus,UGREEN,Belkin,Joyroom,Hoco,Mcdodo,WiWU,Yesido,Green Lion,Powerology,Remax,Proda,Ldnio,Borofone,Choetech,Vention,Haing,Awei,Earldom,Spigen,Nillkin,UAG,Uniq,Skinarma,Levelo,OtterBox,JCPal,Moshi,Momax,Wekome,XO,Budi,Totu,Usams,Essager,Acefast,Toocki,Ravpower,Vikusha,Konfulon,Romoss,Pavareal,
JBL,Bose,Sennheiser,Beats,Marshall,Harman Kardon,Skullcandy,Edifier,Creative,Jabra,Plantronics,Poly,Audio-Technica,AKG,Shure,Audionic,F&D,QCY,Haylou,Kieslect,Amazfit,Garmin,Fitbit,Whoop,Black Shark,Cubot,Mibro,
TP-Link,Tapo,Deco,D-Link,Mercusys,Tenda,Netgear,Linksys,Cisco,Ubiquiti,MikroTik,Aruba,Ruijie,Reyee,Zyxel,Edimax,Synology,QNAP,Dahua,Imou,EZVIZ,Reolink,Sonoff,Aqara,Tuya,Govee,ZKTeco,
Canon,Nikon,Fujifilm,Panasonic,GoPro,DJI,Insta360,Godox,Ulanzi,Neewer,NiceFoto,Sigma,Tamron,Kodak,Polaroid,Kupo,SmallRig,Tokina,Viltrox,Yongnuo,
Epson,Brother,Pantum,Xerox,Ricoh,Kyocera,Lexmark,Zebra,Honeywell,Posiflex,iMin,SPRT,Xprinter,Sunmi,Datalogic,
Nintendo,PlayStation,Xbox,Thrustmaster,Moza,Meta,Flashfire,PXN,Valve,Roborock,Ecovacs,Dreame,iRobot,XGIMI,Wanbo,North Bayou,Energizer,Duracell,APC,Eaton,Prolink,Gree,
De'Longhi,DeLonghi,Delonghi,Nespresso,Breville,Sage,Krups,Gaggia,Saeco,Jura,Lavazza,illy,Illy,Nescafe,Starbucks,Melitta,Bialetti,Hario,Chemex,AeroPress,Timemore,Baratza,Eureka,Mahlkonig,Fellow,La Marzocco,La Pavoni,Lelit,Rancilio,Ascaso,Smeg,Siemens,Bosch,Kenwood,Moulinex,Tefal,Braun,Ariete,Sencor,Beko,Arzum,Arnica,Conti,Black & Decker,Geepas,Sokany,Russell Hobbs,Ninja,Solis,Cecotec,Outin,Wacaco,Flair,1Zpresso,Comandante,Kingrinder,Cafelat,Motta,Urnex,Puly Caff,Cafec,Kalita,Monin,Belmio,Dolce Gusto,Kimbo,Segafredo,Bunni,Neouza,DejaBrew,Newton,Nutricook,Ikawa,Nuova Simonelli,Victoria Arduino,Kalerm,HiBREW,Fulgor,Gastroback,MHW-3Bomber,Brewista,Acaia,Cudy,Sades,G-Guard,Promate,Lenyes,Xiberia,Severin,Goldmaster,Ufesa,Gorenje,Cuisinart,Caso,Moccamaster,Karaca,Cafetto,Trisa,Pellini,LePresso,Riello,Huntkey,Schneider,Samix,Jmary,Folg,Nacon,Playx,AGI,Aiwa,Nutricook,Targus,Arctic Hunter,Tigernu,Devia,Mophie,Zagg,Keephone,Viking,Cellularline,Mecool,Magic,Skyworth,Haier,Sharp,Golon,Kisonli,Feex,HiFuture,Imilab,70mai,Mijia,Nacon,Turtle Beach,Astro,Corsair,JVC,Pioneer,Denon,Yamaha,Focusrite,Behringer,Vivitar,Samyang,Polar,Suunto,Withings,SoundPEATS,Edifier,Tronsmart,Awox,ORICO,Sabrent,StarTech,EZCast,EZCAP,Unitek,Cable Matters,Digitus,Panduit,Legrand,CyberPower,Marsriva,Tuncmatik,Mustek,Vertiv,Kenko,Hoya,Manfrotto,Benro,Zhiyun,FeiyuTech,Moza Racing,Logilink,2E,Ugee,Gaomon,Parblo`
  .split(/[,\n]+/).map(s => s.trim()).filter(Boolean);
const BRAND_FIX = { WD: 'Western Digital', 'DeLonghi': "De'Longhi", 'Delonghi': "De'Longhi", Illy: 'illy', HikSemi: 'Hiksemi', HPE: 'HP', Deco: 'TP-Link', Tapo: 'TP-Link', Bloody: 'A4Tech', Alienware: 'Dell' };
const SUB = [[/\b(iphone|ipad|macbook|airpods|imac|airtag|apple watch|آيفون|ايفون)\b|آيفون|ايفون|(?<![\u0600-\u06ff])(?:ابل|أبل|آبل)(?![\u0600-\u06ff])/i, 'Apple'], [/\bgalaxy\b|سامسونج/i, 'Samsung'], [/\b(ideapad|thinkpad|thinkbook|thinkcentre|legion|loq)\b/i, 'Lenovo'], [/\b(vivobook|zenbook|rog|tuf)\b/i, 'ASUS'], [/\b(victus|omen|elitebook|probook|pavilion|laserjet|omnibook|zbook|prodesk|elitedesk)\b/i, 'HP'],
  [/\b(inspiron|latitude|vostro|optiplex|poweredge|xps)\b/i, 'Dell'], [/\bplaystation|\bps5\b|dualsense|بلايستيشن/i, 'PlayStation'], [/\bxbox\b/i, 'Xbox'], [/\bpixma\b|i-sensys|\beos\b|كانون/i, 'Canon'], [/ecotank|workforce/i, 'Epson'], [/سوني/i, 'Sony'], [/شاومي/i, 'Xiaomi'], [/هواوي/i, 'Huawei'], [/أنكر|انكر/i, 'Anker'], [/ديلونجي/i, "De'Longhi"], [/هونر/i, 'Honor'], [/ريدمي/i, 'Redmi'], [/وي-وو|ويوو/, 'WiWU'], [/يوجرين|يوغرين/, 'UGREEN'], [/جوي ?روم/, 'Joyroom'], [/هوكو/, 'Hoco'], [/مكدودو/, 'Mcdodo'], [/يسيدو/, 'Yesido'], [/بيلكن/, 'Belkin'], [/جي ?بي ?[إا]ل/, 'JBL'], [/ريماكس/, 'Remax'], [/لينييس/, 'Lenyes'], [/لوجيتك|لوجيتيك/, 'Logitech'], [/كونتي/, 'Conti'], [/تابو/, 'TP-Link'], [/باسيوس|بيسوس/, 'Baseus'], [/جي جارد/, 'G-Guard'], [/سيكوتيك/, 'Cecotec'], [/جيباس/, 'Geepas'], [/يوفيسا/, 'Ufesa'], [/لينوفو/, 'Lenovo'], [/هيكفيجن/, 'Hikvision'], [/أوبو|اوبو/, 'Oppo'], [/ريلمي/, 'Realme'], [/تكنو/, 'Tecno'], [/انفينكس|إنفينكس/, 'Infinix'], [/فيليبس/, 'Philips'], [/ryzen|radeon/i, 'AMD'], [/geforce/i, 'NVIDIA'], [/\bcore i[3579]\b/i, 'Intel'], [/arctis/i, 'SteelSeries']];
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const brandKey = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const BRAND_MAP = new Map(BRANDS.map(b => [brandKey(b), BRAND_FIX[b] || b]));
const BRAND_RE = new RegExp(`(?<![a-z0-9])(${[...new Set(BRANDS)].sort((a, b) => b.length - a.length).map(b => esc(b).replace(/[ -]/g, '[ -]?')).join('|')})(?![a-z0-9])`, 'gi');
const WEAK = /^(arctic|fellow|flair|solis|conti|nothing|creative|genius|trust|poly|ninja|deco|valve|cherry|sage|meta|eureka|patriot|glorious|galax|intel|amd|nvidia|google|microsoft|budi|xo|fury|sigma|bosch|gree|eaton|newton|xbox|playstation|nintendo)$/i;

const MAKER_BRANDS = ['Raspberry Pi', 'Bambu Lab', 'Elegoo', 'Creality', 'Anycubic', 'AnkerMake', 'eSUN', 'Formlabs', 'Flashforge', 'Shining 3D', 'Pololu', 'JSUMO', "Pro'sKit", 'MECHANIC', 'SONOFF', 'Waveshare', 'Yahboom'];
const MAKER_BRAND_OF = new Map(MAKER_BRANDS.map(b => [brandKey(b), { AnkerMake: 'Anker', SONOFF: 'Sonoff' }[b] || b]));

export function brandOf(item, cat, host) {
  // Electronics: only a brand the name starts with or the shop states. "PLA Galaxy" is a colour, not a Samsung, and "Arduino Nano" is often a compatible board.
  if (/^maker-|^print3d|^filament$|^resin$/.test(cat)) {
    const start = brandKey(item.title), own = MAKER_BRAND_OF.get(brandKey(String(item.brand || '')));
    const named = [...MAKER_BRAND_OF].find(([k]) => start.startsWith(k))?.[1];
    return named || own || (start.startsWith('bambu') ? 'Bambu Lab' : start.startsWith('anker') ? 'Anker' : null);
  }
  if (host === 'nespresso.com') return 'Nespresso';
  if (host === 'belmio.jo') return 'Belmio';
  const own = BRAND_MAP.get(brandKey(String(item.brand || '').split(':')[0]));
  const found = [...item.title.replace(/\b(?:for|compatible with)\b.*$/i, m => cat === 'ink' ? m : '').matchAll(BRAND_RE)].map(m => [BRAND_MAP.get(brandKey(m[1])), m.index, m[1]]);
  if (['gpu', 'cpu', 'laptop', 'desktop'].includes(cat)) {
    const maker = found.find(([b]) => !/^(Intel|AMD|NVIDIA|Microsoft|Google|Crucial|Micron)$/.test(b));
    if (maker && cat !== 'cpu') return maker[0];
    if (cat === 'cpu') return /ryzen|\bamd\b|athlon|threadripper/i.test(item.title) ? 'AMD' : /intel|core|xeon|pentium|celeron/i.test(item.title) ? 'Intel' : own || null;
  }
  const strong = found.find(([b, i]) => i < 45 && !WEAK.test(b)) || (own ? null : found.find(([b, i]) => i < 4));
  if (strong) return strong[0];
  for (const [re, b] of SUB) if (re.test(item.title) && !(/^(Apple|Samsung|Xiaomi|Huawei|Honor|Redmi|Oppo|Realme|Tecno|Infinix|PlayStation|Xbox|Canon|Sony|Lenovo|HP|Dell|ASUS|Intel|AMD|NVIDIA)$/.test(b) && ['phone-case', 'phone-part', 'phone-holder', 'watch-strap', 'charger', 'cable', 'game', 'giftcard', 'console-acc', 'camera-acc'].includes(cat))) return b;
  if (own) return own;
  if (COFFEE_HOSTS.has(host) && ['beans', 'ground', 'capsules'].includes(cat)) return { 'bunni.coffee': 'Bunni', 'dimitriscoffee.com': "Dimitri's", 'neboroastery.com': 'Nebo', 'bonas-jo.com': 'Bonas', 'kaffeinejo.com': 'Kaffeine', 'rawsmith.com': 'Raw Smith', 'dejabrew-jo.com': 'DejaBrew', 'illyjo.com': 'illy', 'jfnasr.com': 'JF Nasr' }[host] || null;
  return found.find(([b]) => !WEAK.test(b))?.[0] || null;
}

// ---------------------------------------------------------------- specs
const m1 = (s, re) => s.match(re)?.[1];
const near = (n, list) => list.reduce((a, b) => Math.abs(b - n) < Math.abs(a - n) ? b : a);
const tb = (n, u) => /t/i.test(u) ? +n * 1000 : +n;
const sizeLabel = g => g >= 1000 ? `${+(g / 1000).toFixed(1)}TB` : `${g}GB`;

/** Specs shown as filters. `desc` fills gaps the title leaves, only where that is safe. */
export function specsOf(item, cat) {
  const s = ' ' + item.title.replace(/[“”″]/g, '"').replace(/[®™©]/g, '').replace(/\s+/g, ' ') + ' ', sp = {};
  const clean = str => str.replace(/[“”″]/g, '"').replace(/[®™©]/g, ''), desc = item.desc || '';
  const full = s + ' ' + desc.slice(0, SHOWN) + ' '; // the older specs also decide which items match, so they keep reading the short text
  const cond = /open ?box/i.test(s) ? 'Open box' : /refurb|renewed|مجدد/i.test(s) ? 'Refurbished' : /\bused\b|مستعمل/i.test(s + ' ' + (item.url || '').replace(/-/g, ' ')) ? 'Used' : null;
  if (cond) sp.condition = cond;
  const set = (k, v) => { if (v != null && v !== '' && sp[k] == null) sp[k] = v; };
  const gpuRe = /\b(RTX|GTX|RX|ARC)\s?-?([AB]?\d{3,4})\s?-?(TI SUPER|TI|SUPER|XTX|XT|GRE)?\b/i;
  const gpu = str => { const m = str.match(gpuRe); if (!m) return null; return `${m[1].toUpperCase() === 'ARC' ? 'Arc' : m[1].toUpperCase()} ${m[2].toUpperCase()}${m[3] ? ' ' + m[3].toUpperCase().replace('TI', 'Ti').replace('SUPER', 'Super') : ''}`; };
  const cpu = str => {
    let m = str.match(/\bultra\s*-?([579])(?:[\s-]*(?:processor\s*)?(\d{3}[a-z]{0,2}))?/i); if (m && /core|intel|ultra [579]\b/i.test(str)) return ['Core Ultra ' + m[1], m[2]?.toUpperCase()];
    m = str.match(/\bi([3579])[\s-]*(?:(\d{4,5}[a-z]{0,3}\d?))?/i); if (m) return ['Core i' + m[1], m[2]?.toUpperCase()];
    m = str.match(/\bryzen\s*(?:ai\s*)?(?:max\+?\s*)?([3579])(?:\s*(?:pro|hx|ai))?[\s-]*(\d{3,4}[a-z0-9]{0,3})?/i); if (m) return ['Ryzen ' + m[1], m[2]?.toUpperCase()];
    m = str.match(/\bcore\s*([3579])[\s-]+(?:processor\s*)?(\d{3}[a-z]{0,2})\b/i); if (m) return ['Core ' + m[1], m[2]?.toUpperCase()];
    m = str.match(/\b(?:apple |chip )?(m[1-6])(?: (pro|max|ultra))?\b/i); if (m && /mac|ipad|apple/i.test(str)) return ['Apple ' + m[1].toUpperCase() + (m[2] ? ' ' + m[2][0].toUpperCase() + m[2].slice(1).toLowerCase() : '')];
    m = str.match(/\b(celeron|pentium|xeon|athlon|snapdragon)\b/i); return m ? [m[1][0].toUpperCase() + m[1].slice(1).toLowerCase()] : [];
  };
  const inch = () => { const m = s.match(/(\d{1,3}(?:[.,]\d{1,2})?)\s*(?:"|''|-?\s?inch|in\b|inc\b|انش|إنش|بوصة)/i); return m ? +m[1].replace(',', '.') : null; };
  const hz = () => { const v = [...full.matchAll(/(\d{2,3})\s?hz/gi)].map(m => +m[1]).filter(n => n >= 50 && n <= 750); return v.length ? `${Math.max(...v.slice(0, 2))}Hz` : null; };
  const res = () => /\b8k\b/i.test(s) ? '8K' : /\b(4k|uhd|3840)\b/i.test(full) ? '4K' : /\b(5k)\b/i.test(s) ? '5K' : /\b(2k|w?qhd\+?|uwqhd|2560|1440p?|3440)\b/i.test(full) ? 'QHD' : /\b(fhd\+?|full hd|1920|1080p?|wuxga)\b/i.test(full) ? 'Full HD' : /\b(hd|1366|720p)\b/i.test(s) ? 'HD' : null;
  const panel = () => /oled/i.test(full) ? 'OLED' : /mini[- ]?led/i.test(full) ? 'Mini LED' : /qled/i.test(s) ? 'QLED' : /\bips\b/i.test(full) ? 'IPS' : /\bva\b/i.test(full) ? 'VA' : /\btn\b/i.test(full) ? 'TN' : null;
  const conn = () => { const w = /wireless|bluetooth|2\.4 ?g|tri-?mode|لاسلكي/i.test(s), c = /\bwired\b|سلكي(?!ة لا)/i.test(s) && !/لاسلكي/.test(s); return w ? 'Wireless' : c ? 'Wired' : null; };
  const memory = str => {
    let ram, disk;
    const caps = [...str.matchAll(/(\d{1,4}(?:\.\d)?)\s*(gb|tb|g\b|t\b)(?:\s*(?:x\s*\d+\s*)?)([^,|/+•]{0,18})/gi)].map(m => ({ n: tb(m[1], m[2]), after: m[3] || '', at: m.index, raw: m[0] }));
    for (const c of caps) {
      const before = str.slice(Math.max(0, c.at - 12), c.at);
      if (/rtx|gtx|\brx|geforce|radeon|vram|graphics|gddr/i.test(before + c.after.slice(0, 14)) && !/\bram\b(?!.*gddr)/i.test(c.after) && c.n <= 32) continue;
      if (!ram && c.n <= 192 && (/ram|ddr|memory|unified|رام/i.test(c.after) || /ram[: ]*$|ddr[45x]* *$|رام *$/i.test(before))) ram = c.n;
      else if (!disk && (/ssd|nvme|hdd|storage|m\.?2|rom|pcie|emmc|hard|تخزين/i.test(c.after) || c.n >= 240)) disk = c.n;
    }
    if (!ram) ram = caps.find(c => c.n <= 128 && c.n >= 4 && c.n !== disk && !/gddr|vram/i.test(c.after) && !/rtx|gtx|\brx/i.test(str.slice(Math.max(0, c.at - 12), c.at)))?.n;
    return { ram, disk };
  };

  switch (cat) {
    case 'laptop': case 'desktop': {
      const [fam, model] = cpu(s)[0] ? cpu(s) : cpu(full); set('cpu', fam); set('cpuModel', model);
      const g = gpu(s) || gpu(full); set('gpu', g && !/^(RX) \d{3}$/.test(g) ? g : null);
      const a = memory(s), b = memory(full); const ram = a.ram || b.ram, disk = a.disk || b.disk;
      set('ram', ram && [2, 4, 6, 8, 12, 16, 18, 20, 24, 32, 36, 40, 48, 64, 96, 128, 192].includes(ram) ? `${ram}GB` : null);
      set('storage', disk && disk >= 64 && disk <= 16000 ? sizeLabel([256, 512, 1000, 2000, 4000].find(x => Math.abs(x - disk) / x < 0.08) || disk) : null);
      const n = inch(); if (cat === 'laptop') { set('size', n >= 10 && n <= 18.5 ? `${near(n, [11.6, 13.3, 14, 15.6, 16, 17.3, 18])}"` : null); set('refresh', hz()); } break;
    }
    case 'phone': case 'tablet': {
      const pair = s.match(/(\d{1,2})(?:\s*\+\s*\d{1,2})?\s*(?:gb|g)?\s*(?:ram)?\s*[/+|&,-]\s*(\d{2,4})\s*(gb|g|tb)?/i);
      const caps = [...s.matchAll(/(\d{1,4})\s*(gb|tb|جيجا)/gi)].map(m => tb(m[1], m[2])).filter(n => [1, 2, 3, 4, 6, 8, 12, 16, 18, 24, 32, 64, 128, 256, 512, 1000, 2000].includes(n));
      const store = [32, 64, 128, 256, 512]; let disk = Math.max(0, ...caps.filter(n => n >= 32)), ram = Math.min(...caps.filter(n => n <= 24 && n > 1));
      if (pair && store.includes(+pair[2]) && +pair[1] <= 24) { disk ||= +pair[2]; if (!Number.isFinite(ram)) ram = +pair[1]; }
      set('storage', disk ? sizeLabel(disk) : null); set('ram', Number.isFinite(ram) ? `${ram}GB` : null);
      if (cat === 'tablet') { const n = inch(); set('size', n >= 6 && n <= 15 ? `${Math.round(n)}"` : null); }
      set('network', /\b5g\b/i.test(s) ? '5G' : /\b(4g|lte)\b/i.test(s) ? '4G' : cat === 'tablet' && /wi-?fi/i.test(s) ? 'Wi-Fi' : null); break;
    }
    case 'gpu': set('gpu', gpu(s)); set('vram', (v => v && +v <= 48 ? `${v}GB` : null)(m1(s, /(?<![\d.])(\d{1,2})(?:\.0)?\s?(?:gb|g)\b/i))); set('chip', /geforce|rtx|gtx|\bgt ?\d|quadro|nvidia/i.test(s) ? 'NVIDIA' : /radeon|\brx\b/i.test(s) ? 'AMD' : /\barc\b/i.test(s) ? 'Intel' : null); break;
    case 'cpu': { const [f, m] = cpu(s); set('cpu', f); set('cpuModel', m); set('socket', m1(full, /\b(am4|am5|lga ?1[78]\d\d|lga ?1200|lga ?115[01x]|str5)\b/i)?.toUpperCase().replace(/LGA ?/, 'LGA ')); break; }
    case 'motherboard': set('socket', m1(full, /\b(am4|am5|lga ?1[78]\d\d|lga ?1200|lga ?115[01])\b/i)?.toUpperCase().replace(/LGA ?/, 'LGA ')); set('chipset', m1(s, /\b([abhxz]\d{3}e?)(?:m|i|-|\b)/i)?.toUpperCase()); set('memory', m1(full, /\b(ddr[345])\b/i)?.toUpperCase());
      if (!sp.socket && sp.chipset) set('socket', /^(A320|A520|B450|B550|X570)/.test(sp.chipset) ? 'AM4' : /^(A620|B650|B840|B850|X670|X870)/.test(sp.chipset) ? 'AM5' : /^(H610|B660|B760|Z690|Z790)/.test(sp.chipset) ? 'LGA 1700' : /^(B860|Z890|H810)/.test(sp.chipset) ? 'LGA 1851' : /^(H410|H510|B460|B560|Z490|Z590)/.test(sp.chipset) ? 'LGA 1200' : null); break;
    case 'ram': { const kit = s.match(/(\d)\s*[x×*]\s*(\d{1,2})\s*gb/i) || s.match(/(\d{1,2})\s*gb\s*[x×*]\s*(\d)\b/i); const caps = [...s.matchAll(/(\d{1,3})\s?gb/gi)].map(m => +m[1]); const total = Math.max(0, kit ? kit[1] * kit[2] : 0, ...caps);
      set('capacity', total && total <= 256 ? `${total}GB` : null); set('memory', m1(full, /\b(ddr[2345])/i)?.toUpperCase()); set('speed', (v => v ? `${v} MHz` : null)(m1(s, /\b([1-9]\d{3})\s?(?:mhz|mt\/?s)?\b(?!\s*gb)/i))); set('form', /so-?dimm|laptop|notebook/i.test(full) ? 'Laptop' : 'Desktop'); break; }
    case 'ssd': case 'hdd': case 'external': case 'usb-drive': case 'memory-card': { const c = s.match(/(\d{1,4}(?:\.\d)?)\s?(gb|tb)/i); const n = c && tb(c[1], c[2]); set('capacity', n ? sizeLabel([128, 256, 500, 512, 1000, 2000, 4000, 8000].find(x => x === n) || (n === 1024 ? 1000 : n)) : null);
      if (cat === 'ssd') set('interface', /nvme|pcie|m\.?2(?!.*sata)/i.test(full) ? 'NVMe M.2' : /sata|2\.5/i.test(full) ? 'SATA' : null); if (cat === 'external') set('type', /ssd/i.test(s) ? 'SSD' : /enclosure|case|dock/i.test(s) ? 'Enclosure' : 'HDD'); break; }
    case 'psu': set('watts', (v => v >= 200 && v <= 2500 ? `${v}W` : null)(+m1(s, /(\d{3,4})\s?w/i))); set('rating', (v => v ? v[0].toUpperCase() + v.slice(1).toLowerCase() : null)(m1(full, /\b(bronze|gold|platinum|titanium|silver|white)\b/i))); set('modular', /full(?:y)?[- ]modular/i.test(full) ? 'Fully modular' : /semi[- ]modular/i.test(full) ? 'Semi modular' : null); break;
    case 'cooling': set('type', /thermal|paste|putty|compound|kryonaut|mx-?\d/i.test(s) ? 'Thermal paste' : /liquid|water|aio|مائي/i.test(s) ? 'Liquid cooler' : /cpu|tower|heatsink|processor/i.test(s) ? 'Air cooler' : 'Case fans'); set('radiator', (v => v ? `${v}mm` : null)(m1(s, /\b(120|140|240|280|360|420)\s?(?:mm)?\b/i))); break;
    case 'monitor': case 'tv': case 'projector': { const n = inch() || (cat === 'tv' ? +m1(s, /\b(24|32|40|42|43|48|50|55|58|60|65|70|75|77|83|85|86|98|100|115)\b/) : null); if (cat !== 'projector') set('size', n >= 14 && n <= 120 ? `${cat === 'tv' ? Math.round(n) : near(n, [15.6, 17, 19, 20, 21.5, 22, 23.8, 25, 27, 28, 29, 32, 34, 38, 40, 43, 45, 49, 57])}"`.replace('21.5"', '22"').replace('23.8"', '24"') : null); set('resolution', res()); if (cat === 'monitor') { set('refresh', hz()); set('curved', /curved|منحني/i.test(full) ? 'Curved' : null); } set('panel', cat === 'projector' ? null : panel()); break; }
    case 'keyboard': case 'combo': set('connection', conn()); if (cat === 'keyboard') set('type', /hall effect|magnetic|\bhe\b/i.test(s) ? 'Magnetic / Hall effect' : /mechanical|ميكانيك/i.test(full) ? 'Mechanical' : /membrane/i.test(full) ? 'Membrane' : null); set('layout', (v => v ? `${v}%` : null)(m1(s, /\b(60|65|75|80|98|96|100)\s?%/))); break;
    case 'mouse': case 'headset': case 'headphones': case 'controller': set('connection', conn()); break;
    case 'earbuds': set('connection', /\btws\b|wireless|bluetooth|buds|airpods|لاسلكي|بلوتوث/i.test(s) ? 'Wireless' : /wired|type-?c|3\.5|lightning/i.test(s) ? 'Wired' : null); set('anc', /\banc\b|noise cancel/i.test(full) ? 'Noise cancelling' : null); break;
    case 'powerbank': set('capacity', (v => v ? `${(+v.replace(/[, ]/g, '')).toLocaleString('en-US')} mAh` : null)(m1(s, /(\d{1,2}[, ]?\d{3})\s?(?:m?ah)/i))); break;
    case 'charger': set('watts', (v => v >= 5 && v <= 300 ? `${v}W` : null)(+m1(s, /(\d{1,3}(?:\.\d)?)\s?w(?:att)?\b/i))); set('type', /wireless|magsafe|qi/i.test(s) ? 'Wireless' : /\bcar\b|سيارة/i.test(s) ? 'Car' : 'Wall'); break;
    case 'cable': set('type', /hdmi/i.test(s) ? 'HDMI' : /display ?port|\bdp\b/i.test(s) ? 'DisplayPort' : /lightning|iphone/i.test(s) ? 'Lightning' : /type-?c|usb-?c/i.test(s) ? 'USB-C' : /micro/i.test(s) ? 'Micro USB' : /aux|3\.5|audio|rca/i.test(s) ? 'Audio' : /vga/i.test(s) ? 'VGA' : /usb/i.test(s) ? 'USB' : null); set('length', (v => v ? `${+v}m` : null)(m1(s, /\b(\d{1,2}(?:\.\d{1,2})?)\s?(?:m|meters?|متر)\b/i))); break;
    case 'printer': set('type', /3d/i.test(s) ? '3D' : /laser|i-sensys|toner/i.test(full) ? 'Laser' : /ink|pixma|tank|deskjet|officejet/i.test(full) ? 'Inkjet' : null); set('colour', /mono|black and white|b\/w/i.test(full) ? 'Mono' : /colou?r/i.test(full) ? 'Colour' : null); set('functions', /all[- ]in[- ]one|multi ?function|mfp|3[- ]in[- ]1|scan/i.test(full) ? 'Print, scan, copy' : null); break;
    case 'ink': set('type', /toner|drum|laser/i.test(s) ? 'Toner' : 'Ink'); set('original', /compatible|متوافق/i.test(s) ? 'Compatible' : /original|genuine|أصلي/i.test(s) ? 'Original' : null); break;
    case 'router': case 'access-point': case 'net-adapter': set('wifi', /wi-?fi 7|\bbe\d{4,5}/i.test(s) ? 'Wi-Fi 7' : /wi-?fi 6e|axe\d{4}/i.test(s) ? 'Wi-Fi 6E' : /wi-?fi 6|\bax ?\d{2,5}/i.test(s) ? 'Wi-Fi 6' : /\bac ?\d{3,4}|wi-?fi 5/i.test(s) ? 'Wi-Fi 5' : null); if (cat === 'router') set('type', /mesh|deco/i.test(s) ? 'Mesh' : /\b[45]g\b|lte|sim|mi-?fi|hotspot/i.test(s) ? '4G / 5G' : 'Home router'); break;
    case 'switch': set('ports', (v => v ? `${+v} ports` : null)(m1(s, /\b(\d{1,2})[- ]?port/i))); set('poe', /\bpoe/i.test(s) ? 'PoE' : null); break;
    case 'security-cam': set('type', /dvr|nvr|xvr/i.test(s) ? 'Recorder' : /doorbell/i.test(s) ? 'Doorbell' : /wi-?fi|wireless|battery|solar|4g/i.test(s) ? 'Wi-Fi camera' : 'Wired camera'); set('resolution', (v => v ? `${v}MP` : null)(m1(s, /\b(\d{1,2})\s?mp\b/i)) || (/4k|8mp/i.test(s) ? '4K' : /2k|3k/i.test(s) ? m1(s, /\b([23]k)\b/i)?.toUpperCase() : /1080/i.test(s) ? '2MP' : null)); break;
    case 'game': case 'console': case 'console-acc': set('platform', /ps5|playstation ?5|dualsense/i.test(s) ? 'PlayStation 5' : /ps4|playstation ?4/i.test(s) ? 'PlayStation 4' : /xbox/i.test(s) ? 'Xbox' : /nintendo|switch|\bns\b/i.test(s) ? 'Nintendo' : /steam|\bpc\b/i.test(s) ? 'PC' : /ps[23]/i.test(s) ? 'PlayStation 3 or older' : null); break;
    case 'giftcard': set('platform', /steam/i.test(s) ? 'Steam' : /playstation|psn|\bps\b/i.test(s) ? 'PlayStation' : /xbox|game ?pass|اكس بوكس/i.test(s) ? 'Xbox' : /nintendo/i.test(s) ? 'Nintendo' : /itunes|apple/i.test(s) ? 'Apple' : /google/i.test(s) ? 'Google Play' : /roblox|robux/i.test(s) ? 'Roblox' : /pubg|\buc\b|ببجي/i.test(s) ? 'PUBG' : null); break;
    case 'laptop-part': set('type', /battery|بطارية/i.test(s) ? 'Battery' : /charger|adapter|شاحن/i.test(s) ? 'Charger' : /keyboard|كيبورد/i.test(s) ? 'Keyboard' : /screen|lcd/i.test(s) ? 'Screen' : null); break;
    case 'phone-part': set('type', /batter|بطارية/i.test(s) ? 'Battery' : /camera|كاميرا/i.test(s) ? 'Camera' : /screen|lcd|oled|digitizer|شاشة/i.test(s) ? 'Screen' : /back|housing|frame|باك/i.test(s) ? 'Back & housing' : /charg|flex|فلات/i.test(s) ? 'Flex & charging port' : /speaker|buzzer/i.test(s) ? 'Speaker' : null); break;
    case 'phone-case': set('type', /protector|tempered|glass|film|لاصق|حماية شاشة/i.test(s) ? 'Screen & lens protection' : 'Case'); set('fits', (v => v ? v.replace(/\s+/g, ' ').replace(/^i?phone/i, 'iPhone').replace(/^galaxy/i, 'Galaxy').replace(/\b(pro|max|plus|ultra|air|duo|fe)\b/gi, w => /^fe$/i.test(w) ? 'FE' : w[0].toUpperCase() + w.slice(1).toLowerCase()).trim() : null)(m1(s, /\b(iphone (?:1[1-9]|duo|air)(?:\s?(?:pro max|pro|plus|mini|e))?|galaxy (?:s2\d|z (?:fold|flip) ?\d|a\d\d)(?:\s?(?:ultra|plus|fe))?)\b/i))); break;
    case 'espresso': case 'capsule-machine': case 'coffee-maker': case 'turkish': set('type', cat !== 'espresso' ? null : /fully|full[- ]auto|super|bean[- ]to[- ]cup|lattego|magnifica|eletta|dinamica|\becam/i.test(full) ? 'Bean-to-cup automatic' : /portable|travel|nano|handheld/i.test(s) ? 'Portable' : /2[- ]group|commercial|professional/i.test(s) ? 'Commercial' : 'Manual / pump'); set('grinder', cat === 'espresso' && /grinder|bean[- ]to[- ]cup|fully automatic|lattego|\becam/i.test(full) ? 'Built-in grinder' : null); set('pressure', (v => v ? `${+v} bar` : null)(m1(full, /\b(\d{1,2}(?:\.\d)?)[ -]?bars?\b/i))); if (cat === 'capsule-machine') set('system', /vertuo/i.test(full) ? 'Vertuo' : /dolce/i.test(full) ? 'Dolce Gusto' : /iperespresso/i.test(full) ? 'illy iperEspresso' : 'Nespresso Original'); break;
    case 'grinder': set('type', /manual|hand |يدوي/i.test(full) ? 'Manual' : 'Electric'); break;
    case 'beans': case 'ground': case 'capsules': {
      const k = s.match(/(\d+(?:\.\d+)?)\s?(kg|kilo|كيلو|كغ|g|gr|gm|grams?|غرام|غم)\b/i) || full.match(/\b(200|250|340|500|1000)\s?(g|gr|gm)\b/i); const g = k && (/k|كيلو|كغ/i.test(k[2]) ? +k[1] * 1000 : +k[1]);
      if (cat !== 'capsules') set('weight', g >= 50 && g <= 10000 ? (g >= 1000 ? `${g / 1000}kg` : `${g}g`) : null);
      set('roast', (v => v ? v[0].toUpperCase() + v.slice(1).toLowerCase() : null)(m1(full, /\b(light|medium|dark)(?:[- ]\w+)? roast/i))); set('decaf', /decaf/i.test(s) ? 'Decaf' : null);
      set('origin', (v => v ? v[0].toUpperCase() + v.slice(1).toLowerCase().replace(/ r/, ' R') : null)(m1(full, /\b(ethiopia|colombia|brazil|kenya|guatemala|costa rica|honduras|rwanda|uganda|panama|yemen|indonesia|mexico|peru|nicaragua|burundi|el salvador|india)/i)));
      if (cat === 'beans') set('brew', /espresso/i.test(s) ? 'Espresso' : /filter|v60|pour/i.test(s) ? 'Filter' : null); if (cat === 'capsules') set('system', /vertuo/i.test(full) ? 'Vertuo' : /dolce/i.test(full) ? 'Dolce Gusto' : /iperespresso/i.test(full) ? 'illy iperEspresso' : /professional|\bpro\b/i.test(full) ? 'Nespresso Professional' : /nespresso|belmio|compatible|original/i.test(full) ? 'Nespresso Original' : null); break;
    }
    case 'brewer': set('type', /french press|plunger/i.test(s) ? 'French press' : /moka|stovetop/i.test(s) ? 'Moka pot' : /aeropress/i.test(s) ? 'AeroPress' : /chemex/i.test(s) ? 'Chemex' : /cold brew/i.test(s) ? 'Cold brew' : /v60|dripper|pour/i.test(s) ? 'Pour over' : null); break;
  }
  moreSpecs(s, clean(s + ' ' + desc + ' '), cat, sp, [SHOWN, KEPT].some(n => desc.length >= n - 2 && desc.length <= n));
  return addFeatures(s, clean(`${s} . ${(item.full || desc).slice(0, 8000)} `), cat, sp);
}

// Which spec filters each category offers, in display order.
const { forCpu, ...CHOICES } = CHOICE_NAMES;
export const SPEC_NAMES = { ...FIRST_NAMES, forCpu, cpu: 'Processor', cpuModel: 'Processor model', gpu: 'Graphics', ram: 'RAM', storage: 'Storage', size: 'Screen size', refresh: 'Refresh rate', resolution: 'Resolution', panel: 'Panel', curved: 'Shape', vram: 'Video memory', chip: 'Chip maker', socket: 'Socket', chipset: 'Chipset', memory: 'Memory type', capacity: 'Capacity', speed: 'Speed', form: 'For', interface: 'Interface', watts: 'Power', rating: 'Efficiency', modular: 'Cabling', type: 'Type', radiator: 'Fan / radiator size', connection: 'Connection', layout: 'Layout', anc: 'Noise cancelling', length: 'Length', colour: 'Colour printing', functions: 'Functions', original: 'Original or compatible', wifi: 'Wi-Fi', ports: 'Ports', poe: 'PoE', platform: 'Platform', fits: 'Fits', network: 'Network', grinder: 'Grinder', pressure: 'Pressure', system: 'Capsule system', weight: 'Weight', roast: 'Roast', decaf: 'Decaf', origin: 'Origin', brew: 'Best for', ...MORE_NAMES, ...CHOICES, ...Object.fromEntries(Object.entries(FEATURES).map(([k, [name]]) => [k, name])), discount: 'Discount', condition: 'Condition' };
