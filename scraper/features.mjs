// Yes/no features ("Bluetooth", "Touch screen") and extra choices for every category, read from the shop's title and whole description.
// To add a feature, add one line to FEATURES and its Arabic to WORDS in public/ar.js. When a shop does not say, the item is simply not marked.
// Like more-specs.mjs, nothing here decides whether two shops sell the same item.

/** key: [name shown to visitors, what shops write, categories]. A fourth value 't' means only the title counts, because descriptions often mention it for another reason. */
export const FEATURES = {
  // ---------------------------------------------------------------- connections
  hasWifi: ['Wi-Fi', /wi-?fi|802\.11|واي ?فاي/i, 'desktop tv projector camera pos scanner net-adapter maker-board print3d smart-home security-cam printer'],
  hasBluetooth: ['Bluetooth', /bluetooth|\bbt ?[4-6]\.\d|\bble\b|بلوتوث/i, 'desktop tv projector keyboard combo mouse headset speaker controller pos net-adapter maker-board printer tech scale console-acc phone-holder earbuds headphones'],
  has24: ['2.4GHz USB receiver', /2\.4 ?g(?:hz)?\b|usb (?:receiver|dongle)|nano receiver|tri-?mode/i, 'keyboard combo mouse headset controller microphone'],
  hasUsbc: ['USB-C', /usb[- ]?(?:type-?)?c\b|type-?c\b|تايب ?سي/i, 'motherboard case laptop keyboard mouse headphones speaker controller microphone webcam maker-board camera powerbank external battery robot-vacuum'],
  thunderbolt: ['Thunderbolt or USB4', /thunderbolt|\busb ?4(?:\.0)?\b(?! ?(?:ports?|x))/i, 'motherboard laptop desktop hub external cable monitor'],
  hasHdmi: ['HDMI', /\bhdmi\b/i, 'motherboard gpu monitor projector laptop desktop camera hub'],
  hasDp: ['DisplayPort', /display ?port|\bdp ?[12]\.\d/i, 'motherboard gpu monitor desktop hub'],
  hasVga: ['VGA', /\bvga\b(?! ?card)|d-?sub/i, 'monitor projector motherboard hub'],
  hdmi21: ['HDMI 2.1', /hdmi ?(?:™|®)? ?2\.1/i, 'tv monitor gpu cable'],
  hasLan: ['Network cable port', /\brj-?45|ethernet|\blan\b/i, 'laptop printer tv hub pos'],
  cardSlot: ['Memory card slot', /(?:micro ?)?\bsd\b ?(?:card)?(?: ?(?:slot|reader|card|support))|\btf\b ?card|card (?:slot|reader)|memory card/i, 'laptop speaker security-cam hub tablet phone camera'],
  aux: ['AUX (3.5mm)', /\baux\b|3\.5 ?mm/i, 'speaker headphones phone tablet controller'],
  sfp: ['SFP (fibre) ports', /\bsfp/i, 'switch router net-adapter'],
  usbPort: ['USB port', /\busb\b(?![- ]?c\b)/i, 'router speaker tv ups laptop-acc'],
  multi: ['Connects to several devices', /multi-?(?:device|point)|(?:two|2|three|3) devices|dual (?:device|connection)|easy-?switch|tri-?mode/i, 'keyboard combo mouse headset headphones earbuds controller speaker'],
  jackSplit: ['Works with a phone jack', /(?:trrs|omtp|ctia|for (?:phones?|smartphones?))/i, 'microphone'],
  remote: ['Remote control', /\bremote(?: control)?\b|ريموت/i, 'speaker projector mount smart-home camera-acc cooling chair'],
  app: ['Phone app', /\bapp\b|mobile application|تطبيق/i, 'smart-home robot-vacuum security-cam speaker earbuds espresso print3d keyboard'],
  voice: ['Alexa or Google voice control', /alexa|google (?:home|assistant)|voice (?:control|assistant)|\bsiri\b/i, 'smart-home robot-vacuum tv speaker earbuds headphones smartwatch router security-cam projector'],
  forMac: ['Works with Mac', /\bmac ?(?:os|book)?\b/i, 'keyboard mouse combo external webcam printer hub pen-tablet microphone'],

  // ---------------------------------------------------------------- PC parts
  biosFlash: ['BIOS update button', /bios flash|flash ?back|q-?flash plus|flash bios/i, 'motherboard'],
  overclock: ['Factory overclocked', /\boc\b|overclocked/i, 'gpu', 't'],
  liquid: ['Liquid cooled', /liquid[- ]cool|water[- ]cool|\baio\b/i, 'gpu desktop'],
  x3d: ['3D V-Cache (made for gaming)', /\d x?3d\b|\d{4}x3d|v-?cache/i, 'cpu', 't'],
  coolerIn: ['Cooler included', /(?:with|includ\w*|\+) ?(?:stock |box |wraith \w+ |amd |intel )*(?:cooler|fan|heatsink)|wraith/i, 'cpu'],
  unlocked: ['Can be overclocked', /unlocked|overclock/i, 'cpu'],
  xmp: ['XMP or EXPO', /\bxmp|\bexpo\b/i, 'ram'],
  ramSink: ['Heat spreader', /heat ?(?:spreader|sink)/i, 'ram'],
  dram: ['DRAM cache', /dram cache|with (?:\w+ )?dram\b/i, 'ssd'],
  ps5ok: ['Works with PS5', /\bps ?5\b|playstation ?5/i, 'ssd headset tv monitor'],
  quietFan: ['Silent fan mode', /zero[- ]?rpm|0 ?db|fan-?less|semi-?(?:passive|fanless)|silent mode|zero fan/i, 'psu gpu'],
  japanCaps: ['Japanese capacitors', /japanese (?:\w+ )?cap/i, 'psu'],
  singleRail: ['Single 12V rail', /single (?:\+?12v )?rail/i, 'psu'],
  meshFront: ['Mesh front', /mesh/i, 'case'],
  psuIn: ['Power supply included', /(?:with|includ\w*|\+) ?(?:\d{3} ?w ?)?(?:power supply|psu)|\d{3}w psu/i, 'case', 't'],
  dustFilter: ['Dust filters', /dust ?(?:filter|proof)/i, 'case'],
  panoramic: ['Panoramic glass', /panoram|dual[- ]chamber|fish ?tank|270 ?°|pillar-?less/i, 'case'],
  pwm: ['PWM speed control', /\bpwm\b/i, 'cooling'],

  // ---------------------------------------------------------------- computers and screens
  backlit: ['Backlit keyboard', /back-?lit|backlight(?:ed)? key|keyboard (?:back-?light|light)|rgb (?:back-?lit )?keyboard|illuminated key/i, 'laptop'],
  finger: ['Fingerprint reader', /finger ?-?print|بصمة/i, 'laptop phone tablet smart-home keyboard external pos'],
  faceId: ['Face unlock', /face (?:id|unlock|recognition)|windows hello|\bir cam/i, 'laptop phone tablet pos smart-home'],
  numPad: ['Number pad', /num(?:ber|eric)? ?-?(?:pad|key)|full-?size(?:d)? keyboard/i, 'laptop'],
  aiPc: ['AI PC (NPU)', /copilot ?\+|\bnpu\b|\bai pc\b|ryzen ai|core ultra/i, 'laptop desktop'],
  metal: ['Metal', /alumini?um|metal (?:body|chassis|case|housing|build|frame)|all-?metal|stainless/i, 'laptop keyboard usb-drive external hub powerbank mount laptop-acc phone-holder tablet turkish barista switch'],
  milSpec: ['Tough (military standard)', /mil-?(?:std|spec|itary)|military[- ]grade/i, 'laptop phone tablet external phone-case'],
  withKeyMouse: ['Keyboard and mouse included', /(?:keyboard|kb) ?(?:&|\+|and|,|\/) ?mouse|كيبورد وماوس/i, 'desktop'],
  caseIn: ['Case or cover included', /(?:with|\+|includ\w*|free) ?(?:\w+ )?(?:case|cover|bag|pouch)\b|carrying case/i, 'tablet headphones headset drone controller external camera projector'],
  sync: ['FreeSync or G-Sync', /free ?-?sync|g-?sync|adaptive[- ]sync/i, 'monitor'],
  vesa: ['Can hang on an arm or wall (VESA)', /\bvesa\b(?! ?display)|wall[- ]mount/i, 'monitor tv projector'],
  thinEdge: ['Thin frame', /frame-?less|border-?less|bezel-?less|(?:thin|slim|narrow|zero)[- ]?bezel|(?:3|4)-?sided?/i, 'monitor tv'],
  eyeCare: ['Easy on the eyes', /flicker[- ]?free|low blue|blue ?light|eye[- ]?(?:care|safe|comfort)|anti-?flicker/i, 'monitor laptop tablet'],
  kvm: ['KVM (one keyboard for two PCs)', /\bkvm\b/i, 'monitor'],
  atmos: ['Dolby sound', /dolby (?:atmos|audio|digital)/i, 'tv laptop phone tablet speaker'],
  gameMode: ['Game mode', /game (?:mode|motion|bar|optimi)|gaming (?:mode|tv)|\ballm\b|\bvrr\b/i, 'tv earbuds'],
  keystone: ['Straightens the picture by itself', /auto\w* (?:\w+ ){0,3}keystone|keystone correction/i, 'projector'],
  shortThrow: ['Short throw', /short[- ]throw/i, 'projector'],
  hasBattery: ['Built-in battery', /built-?in (?:\d+ ?mah )?(?:rechargeable )?battery|rechargeable|\d{3,5} ?mah|بطارية/i, 'projector pos printer scale frother grinder smart-home security-cam laptop-acc tech maker-tool'],
  gasSpring: ['Gas spring', /gas[- ]?(?:spring|strut)/i, 'mount'],
  fullMotion: ['Turns and tilts', /full[- ]motion|swivel|articulat|tilt/i, 'mount'],
  foldable: ['Folds up', /fold(?:able|ing|s)\b|collapsible|قابل للطي/i, 'laptop-acc phone-holder headphones headset keyboard charger speaker drone'],
  adjust: ['Adjustable', /(?:height|angle)[- ]?adjust|adjustable|قابل للتعديل/i, 'laptop-acc phone-holder microphone'],
  waterBag: ['Water resistant', /water-?(?: ?proof| ?resist| ?repell)|مقاوم للماء|ضد الماء/i, 'laptop-acc keyboard combo mousepad phone phone-case watch-strap camera-acc smart-home powerbank smartwatch tracker controller'],
  usbCharge: ['USB charging port', /usb (?:charging )?port|charging port/i, 'laptop-acc chair'],
  redundant: ['Two power supplies', /redundant|dual (?:power|psu)|2 ?x ?\d+ ?w/i, 'server'],
  hotSwapDisk: ['Hot-swap drives', /hot[- ]?(?:swap|plug)/i, 'server'],

  // ---------------------------------------------------------------- peripherals and sound
  wristRest: ['Wrist rest', /(?:wrist|palm)[- ]?(?:rest|support|pad)/i, 'keyboard combo mousepad'],
  macros: ['Programmable keys', /programmable|macro|\bqmk\b|\bvia\b (?:support|software)|customi[sz]able (?:key|button)/i, 'keyboard mouse combo pen-tablet controller'],
  knob: ['Volume knob', /\bknob\b|volume (?:wheel|roller|dial)/i, 'keyboard'],
  pbt: ['PBT keycaps', /\bpbt\b/i, 'keyboard'],
  quietKeys: ['Quiet keys', /silent|quiet|whisper|صامت/i, 'keyboard combo'],
  gasket: ['Gasket mount', /gasket/i, 'keyboard'],
  rapid: ['Rapid trigger', /rapid ?trigger/i, 'keyboard'],
  recharge: ['Rechargeable', /rechargeable|\d{3,4} ?mah|built-?in battery|قابل(?:ة)? للشحن/i, 'mouse keyboard combo controller webcam drone camera-acc phone-holder'],
  leftHand: ['Fits the left hand', /ambidextrous|left-?hand|both hands/i, 'mouse'],
  poll8k: ['Very fast (4000Hz or more)', /\b[48],?000 ?hz|\b[48]k ?hz|[48]k polling/i, 'mouse keyboard controller'],
  nonSlip: ['Non-slip base', /(?:non|anti)-?[ -]?(?:slip|skid)/i, 'mousepad laptop-acc phone-holder'],
  stitched: ['Stitched edges', /stitch/i, 'mousepad'],
  padCharge: ['Wireless phone charging', /wireless charg|\bqi\b/i, 'mousepad speaker mount'],
  hasMic: ['Microphone', /\bmic(?:rophone)?s?\b|مايك|ميكروفون/i, 'webcam headphones speaker monitor headset security-cam'],
  micOff: ['Removable microphone', /(?:detach|remov|retract)\w* (?:\w+ ){0,2}mic|mic(?:rophone)? (?:is )?(?:detach|remov)/i, 'headset'],
  cleanMic: ['Clear calls (microphone removes noise)', /\benc\b|noise[- ]?(?:cancel\w*|reduc\w*|isolat\w*) (?:mic|boom)|(?:mic|microphone)s?[^.]{0,30}noise|call noise|environmental noise/i, 'headset headphones earbuds'],
  shutter: ['Privacy cover', /privacy (?:shutter|cover|cap)|lens cover|webcam cover|camera (?:shutter|cover)/i, 'webcam laptop'],
  ringLight: ['Built-in light', /ring light|fill light|built-?in (?:led )?light\b|flash ?light\b|torch|(?<![ء-ي])كشاف/i, 'webcam powerbank phone-holder charger drone'],
  muteKey: ['Mute button', /\bmute\b/i, 'microphone headset'],
  oneWay: ['Hears only the front (cardioid)', /cardioid/i, 'microphone'],
  tripodIn: ['Stand or tripod included', /(?:with|\+|includ\w*) (?:\w+ ){0,2}(?:tripod|stand|arm)\b|tripod (?:stand )?includ/i, 'microphone webcam camera drone projector headset'],
  massage: ['Massage', /massag|مساج/i, 'chair'],
  footRest: ['Footrest', /foot ?rest|leg ?rest|مسند (?:ال)?قدم/i, 'chair'],
  leansBack: ['Leans far back', /reclin|(?:135|150|155|160|165|170|175|180) ?(?:°|deg)/i, 'chair'],
  wheels: ['On wheels', /\bcast[eo]rs?\b|\bwheels?\b|عجلات/i, 'chair'],
  drawers: ['Drawers or shelves', /drawer|shel(?:f|ves)|cabinet|أدراج|جوارير/i, 'chair'],
  penTilt: ['Feels the pen tilt', /\btilt/i, 'pen-tablet'],
  freePen: ['Pen without battery', /battery-?free/i, 'pen-tablet'],
  hiRes: ['Hi-Res sound', /hi-?res|\bldac\b|lossless|hi-?fi/i, 'headset headphones earbuds speaker'],
  bassy: ['Strong bass', /(?:deep|extra|heavy|powerful|strong|super|punchy|mega|enhanced|rich) bass|bass ?boost|\bbass\+/i, 'headphones earbuds speaker headset'],
  spatial: ['3D sound', /spatial|360 ?(?:°|degree)? ?(?:audio|sound|reality)|3d (?:audio|sound|surround)/i, 'headphones earbuds speaker'],
  lowLag: ['Low delay for games', /low[- ]?laten|\b(?:3\d|4\d|5\d|60) ?ms\b/i, 'earbuds headphones headset keyboard mouse speaker'],
  caseWireless: ['Case charges wirelessly', /wireless(?:ly)? charg|qi[- ]/i, 'earbuds'],
  caseScreen: ['Screen on the case', /(?:led|lcd|digital|power|battery|touch) ?(?:digital )?(?:display|screen)|\bdisplay\b/i, 'earbuds'],
  touchCtl: ['Touch controls', /(?:touch|tap)[- ](?:control|sensor|operat)|smart touch|لمس/i, 'earbuds headphones'],
  quickCharge: ['Fast charging', /(?:fast|quick|rapid|super|turbo|flash) ?-?charg|شحن سريع/i, 'earbuds headphones headset speaker smartwatch cable phone tablet laptop'],
  pairTwo: ['Two can play together', /\btws\b|stereo pair|party ?(?:boost|cast|link|connect)|pair (?:two|2)|auracast|wireless party/i, 'speaker'],
  radio: ['FM radio', /\bfm\b/i, 'speaker phone'],
  subIn: ['Subwoofer included', /sub-?woofer/i, 'speaker'],

  // ---------------------------------------------------------------- gaming
  vibrates: ['Vibration', /vibrat|rumble|haptic/i, 'controller sim'],
  gyro: ['Motion control', /gyro|motion (?:control|sens)|six-?axis|6-?axis/i, 'controller'],
  turbo: ['Turbo button', /\bturbo\b/i, 'controller'],
  chargeDock: ['Charging dock included', /(?:with|\+|includ\w*) (?:\w+ ){0,2}(?:charging )?(?:dock|stand|base)|charging dock/i, 'controller mouse headset'],
  forceBack: ['Force feedback', /force[- ]feedback/i, 'sim'],
  directDrive: ['Direct drive', /direct[- ]drive/i, 'sim'],
  withGame: ['Game included', /(?:with|\+|bundle|includ\w*) .{0,25}(?:games?\b(?! console)|fc ?\d\d|fifa|god of war|spider|mario|call of duty|gran turismo|astro)|bundle/i, 'console', 't'],
  twoPads: ['Two controllers', /(?<!joy-?con(?:™)? )\b(?:2|two|extra|second) (?:wireless )?(?:controllers?|dualsense|game ?pads?)/i, 'console'],
  multiplayer: ['For several players', /multi-?player|co-?op|\b2-4 players|split-?screen|play with friends/i, 'game'],
  specialEdition: ['Special edition', /deluxe|ultimate|gold edition|complete edition|definitive|collector|game of the year|goty|premium edition|special edition|day one/i, 'game', 't'],
  openWorld: ['Open world', /open[- ]world/i, 'game'],
  fanIn: ['Cooling fan', /cool(?:ing|er)|\bfans?\b/i, 'console-acc laptop-acc phone-holder'],

  // ---------------------------------------------------------------- phones, watches, power
  nfc: ['NFC', /\bnfc\b/i, 'phone smartwatch headphones speaker smart-home pos'],
  esim: ['eSIM', /\be-?sim\b/i, 'phone tablet smartwatch router'],
  twoSims: ['Two SIM cards', /dual[- ]?(?:nano[- ]?)?sim|2 ?sim|شريحتين/i, 'phone'],
  airCharge: ['Wireless charging', /wireless(?:ly)? (?:reverse )?charg|\bqi2?\b|magsafe|شحن لاسلكي/i, 'phone smartwatch powerbank phone-holder phone-case mouse'],
  optZoom: ['Zoom camera', /telephoto|periscope|optical zoom|\b[23456810]+x zoom/i, 'phone security-cam'],
  stabil: ['Steady video', /\bois\b|stabili[sz]|steady ?(?:shot|cam)|\bibis\b|\beis\b/i, 'phone camera drone'],
  kick: ['Stand', /kick-?stand|ring stand|\bstand\b|bracket|حامل/i, 'phone-case powerbank charger tablet'],
  cards: ['Holds cards', /wallet|card (?:holder|slot|pocket)|محفظة/i, 'phone-case'],
  bumper: ['Drop protection', /shock-?(?: ?proof| ?absor| ?resist)|drop[- ]?(?:protect|proof|test|resist)|anti-?(?:shock|drop)|armou?r|مضاد للصدمات|ضد الصدمات/i, 'phone-case'],
  camGuard: ['Camera protection', /(?:camera|lens) (?:\w+ )?(?:protect|cover|guard|bump)|raised (?:edge|bezel|lip)/i, 'phone-case'],
  fullCover: ['Covers the whole screen', /full (?:cover|glue|screen|coverage)|edge[- ]to[- ]edge|\b(?:9|10|11|21)d\b/i, 'phone-case'],
  privacy: ['Privacy (others cannot see)', /privacy|anti-?spy|خصوصية/i, 'phone-case'],
  pd: ['USB-C fast charging (PD)', /\bpd\b|power delivery|\bpps\b/i, 'charger powerbank cable hub monitor laptop laptop-part'],
  ukPlug: ['UK plug (3 pins)', /\buk\b|3[- ]?pins?|three[- ]?pin/i, 'charger ups smart-home'],
  threeInOne: ['Charges phone, watch and earbuds', /3 ?-?in ?-?1|three-?in-?one|(?:watch|iwatch).{0,40}(?:airpods|earbuds)|4 ?-?in ?-?1/i, 'charger powerbank'],
  safeCharge: ['Protection from overheating', /over-?(?:heat|charg|current|volt)|multi-?protect|short[- ]?circuit|temperature (?:control|protect)/i, 'charger powerbank ups battery hub'],
  flyOk: ['Allowed on planes', /airline|airplane|flight|(?:\b3c\b|ccc) cert|carry-?on/i, 'powerbank'],
  slimBank: ['Slim', /\bslim\b|ultra-?thin|compact|pocket/i, 'powerbank usb-drive external', 't'],
  spin360: ['Turns 360°', /360 ?(?:°|deg|rotat|adjust)|rotat/i, 'phone-holder charger mount tablet'],
  grabsAuto: ['Grips the phone by itself', /auto(?:matic)?[- ]?(?:clamp|lock|grip|open)|infrared|smart sensor/i, 'phone-holder'],
  withFrame: ['With frame', /with frame|\+ ?frame|مع فريم|بفريم/i, 'phone-part'],
  oledPart: ['OLED', /oled/i, 'phone-part laptop-part'],
  genuine: ['Original', /\boriginal\b|genuine|\boem\b|service pack|أصلي|اصلي/i, 'phone-part laptop-part battery watch-strap', 't'],
  toolsIn: ['Tools included', /(?:with|\+|includ\w*|free) (?:\w+ ){0,3}(?:tools?|screwdriver|opening)/i, 'phone-part battery laptop-part print3d-part'],
  heart: ['Heart rate', /heart ?-?(?:rate|beat)|نبض|ضربات القلب/i, 'smartwatch earbuds'],
  oxygen: ['Blood oxygen', /spo2|blood[- ]?oxygen|\bsp ?o ?2\b|أكسجين/i, 'smartwatch'],
  sleepLog: ['Sleep tracking', /sleep|النوم/i, 'smartwatch'],
  alwaysOn: ['Always-on screen', /always[- ]?on|\baod\b/i, 'smartwatch phone'],
  women: ['Period tracking', /menstrual|female health|women'?s health|\bcycle track/i, 'smartwatch'],
  ecg: ['ECG', /\becg\b|electrocardio/i, 'smartwatch'],
  extraStrap: ['Extra straps', /(?:extra|2|two|3|7|additional|\d+) (?:\w+ )?straps|double strap/i, 'smartwatch'],
  rings: ['Makes a sound to find it', /\brings?\b|speaker|loud|beep|play (?:a )?sound/i, 'tracker'],

  // ---------------------------------------------------------------- storage
  encrypt: ['Password protection', /encrypt|password|\baes\b/i, 'external usb-drive ssd'],
  adapterIn: ['Adapter included', /(?:with|\+|includ\w*|w\/) ?(?:\w+ ){0,2}adapt[eo]r|sd adapter/i, 'memory-card watch-strap camera-acc'],
  forCam4k: ['For 4K video', /\b4k\b/i, 'memory-card'],
  forPhones: ['For phones', /android|smart ?phone|mobile (?:phone|device)|iphone|\botg\b/i, 'memory-card usb-drive external'],
  forCctv: ['For security cameras', /surveillance|cctv|dash ?cam|endurance|security cam/i, 'memory-card hdd ssd'],
  tiny: ['Tiny', /\b(?:nano|mini|tiny|ultra fit)\b/i, 'usb-drive net-adapter', 't'],
  toolFree: ['Opens without tools', /tool-?(?:free|less)|screw-?less/i, 'external case'],

  // ---------------------------------------------------------------- network, cables, power
  sim: ['SIM card slot', /\bsim\b|\b[45]g\b(?!hz)|\blte\b/i, 'router security-cam camera'],
  gigabit: ['Gigabit', /gigabit|10\/100\/1000|\bgbe\b/i, 'net-adapter access-point hub net-cable laptop'],
  meshable: ['Works as mesh', /\bmesh\b|easymesh|onemesh/i, 'router access-point'],
  parental: ['Parental controls', /parental/i, 'router'],
  vpn: ['VPN', /\bvpn\b/i, 'router'],
  wpa3: ['WPA3 security', /\bwpa ?3\b/i, 'router access-point net-adapter'],
  mumimo: ['Good for many devices (MU-MIMO)', /mu-?mimo|\bofdma\b/i, 'router access-point net-adapter'],
  poePlus: ['PoE+ (strong)', /poe\+|802\.3at|802\.3bt|poe\+\+/i, 'switch access-point'],
  farPoe: ['Long distance mode (250m)', /250 ?m\b|extend mode/i, 'switch'],
  antenna: ['Outside antenna', /(?:external|high[- ](?:gain|performance)|detachable|removable|adjustable|\b\d|dual|two|three|four|six) ?[x×*]? ?(?:(?!built|internal)[\w-]+ ){0,2}antennas?/i, 'net-adapter router access-point'],
  forOutdoor: ['For outdoors', /outdoor|weather-?proof|\bip6[5-8]\b/i, 'net-cable speaker ups smart-home camera-acc'],
  copper: ['Pure copper', /pure copper|100% copper|solid copper|bare copper|\bofc\b|oxygen-?free/i, 'net-cable cable'],
  flat: ['Flat', /\bflat\b/i, 'net-cable cable', 't'],
  angled: ['Bent plug (90°)', /90 ?(?:°|deg)|right[- ]angle|l-?shape|elbow/i, 'cable hub'],
  magCable: ['Magnetic', /magnet|مغناطيس/i, 'cable'],
  retract: ['Rolls up', /retract|coiled|spring cable/i, 'cable charger'],
  dataToo: ['Charges and moves files', /data (?:transfer|transmission|sync|cable)|sync|نقل البيانات/i, 'cable'],
  cableScreen: ['Shows the watts', /(?:led|lcd|digital|power|watt) ?(?:digital )?(?:display|screen)|with display/i, 'cable charger'],
  goldPlug: ['Gold-plated plugs', /gold[- ]?plated/i, 'cable net-cable hub'],
  usb3: ['USB 3 (fast)', /usb ?-?3|5 ?gbps|10 ?gbps|superspeed/i, 'hub net-adapter cable case'],
  video4k: ['4K picture', /\b4k\b|2160/i, 'hub'],
  video8k: ['8K picture', /\b8k\b/i, 'hub'],
  plugAndPlay: ['No setup needed', /plug[- ]?(?:and|&|n)[- ]?play|driver-?(?:free|less)|no driver/i, 'hub net-adapter webcam microphone switch'],
  surge: ['Surge protection', /surge|over-?voltage/i, 'ups'],
  sine: ['Pure sine wave', /pure sine/i, 'ups'],
  lcdInfo: ['Screen', /\blcd\b|\bdisplay\b|شاشة/i, 'ups grinder coffee-maker turkish scale smart-home maker-tool print3d printer'],
  longCord: ['Long cable (3m or more)', /(?<![\d.])(?:[3-9]|10)(?:\.\d)? ?-?(?:m|meters?|metres?|متر)\b/i, 'ups'],

  // ---------------------------------------------------------------- cameras and home
  personAi: ['Knows people from other movement', /human|person detect|\bai\b|smart detect|acusense|vehicle|body detect/i, 'security-cam'],
  siren: ['Siren or warning light', /siren|alarm|strobe|deterrence/i, 'security-cam'],
  twoLens: ['Two lenses', /dual[- ]?(?:lens|cam)|two lens|triple lens/i, 'security-cam'],
  cloud: ['Cloud storage', /\bcloud\b/i, 'security-cam'],
  tracks: ['Follows movement', /(?:auto|motion|smart|human|ai)[- ]?track|follow(?:s|ing)? (?:motion|movement)|auto follow/i, 'security-cam webcam phone-holder camera-acc drone'],
  lensIn: ['Lens included', /(?:with|\+|and|&|kit) .{0,30}\d{2}(?:-\d{2,3})? ?mm|\blens kit|kit lens/i, 'camera', 't'],
  bodyOnly: ['Body only', /body only|\bbody\b/i, 'camera', 't'],
  flipScreen: ['Screen that turns', /(?:flip|vari-?angle|articulat|tilt\w*|rotat\w*) ?(?:\w+ )?(?:screen|lcd|touch|display)/i, 'camera'],
  extraBatt: ['Combo (more in the box)', /fly more|(?:2|3|two|three|extra) ?x? ?batter|combo|bundle/i, 'drone', 't'],
  frontView: ['Front screen', /(?:front|dual) (?:\w+ )?(?:screen|display)/i, 'drone'],
  avoids: ['Avoids obstacles', /obstacle|anti-?collision|structured light/i, 'drone robot-vacuum'],
  rgbLight: ['Colour light', /\brgb\b|\bcolou?r(?:ful|s)? (?:light|chang)|16 million|multi-?colou?r/i, 'camera-acc smart-home'],
  bagIn: ['Bag included', /(?:with|\+|includ\w*) (?:\w+ ){0,2}(?:bag|case|pouch)|carry(?:ing)? (?:bag|case)/i, 'camera-acc'],
  solarHome: ['Solar', /solar|شمسية/i, 'smart-home security-cam camera-acc tech'],
  motion: ['Motion sensor', /motion (?:sens|detect)|\bpir\b/i, 'smart-home'],
  noNeutral: ['No neutral wire needed', /no neutral|without neutral|neutral (?:wire )?(?:is )?not/i, 'smart-home'],
  laserMap: ['Laser map of the house', /lidar|\blds\b|laser (?:nav|dist|map)|360 ?° ?laser/i, 'robot-vacuum'],
  carpet: ['Senses carpets', /carpet|سجاد/i, 'robot-vacuum'],
  petHair: ['Good for pet hair', /\bpets?\b|anti-?(?:tangle|hair)|tangle-?free|\bhair\b/i, 'robot-vacuum'],
  hotMop: ['Washes the mop with hot water', /hot[- ]water/i, 'robot-vacuum'],
  noGo: ['No-go areas', /no-?go|virtual (?:wall|boundar)|restricted (?:area|zone)/i, 'robot-vacuum'],

  // ---------------------------------------------------------------- electronics and 3D printing
  soldered: ['Pins already soldered', /pre-?soldered|with headers?|soldered headers?/i, 'maker-board maker-sensor'],
  i2c: ['I2C', /\bi[²2]c\b|\biic\b/i, 'maker-sensor maker-board'],
  spi: ['SPI', /\bspi\b/i, 'maker-sensor maker-board'],
  uart: ['UART / serial', /\buart\b|\bttl\b|serial (?:port|comm|interface)/i, 'maker-sensor maker-board'],
  analog: ['Analog output', /analog(?:ue)? (?:out|signal|volt|read)|\bao\b/i, 'maker-sensor'],
  forArduino: ['Works with Arduino', /arduino/i, 'maker-sensor maker-motor maker-part'],
  forPi: ['Works with Raspberry Pi', /raspberry/i, 'maker-sensor maker-motor maker-part'],
  logic33: ['3.3V', /\b3\.3 ?v/i, 'maker-sensor maker-board'],
  logic5: ['5V', /(?<![\d.])5(?:\.0)? ?v\b/i, 'maker-sensor maker-board'],
  hasCam: ['Camera', /\bcam(?:era)?\b/i, 'maker-board print3d'],
  metalGear: ['Metal gears', /metal gear|(?:copper|steel|titanium|brass) gear/i, 'maker-motor'],
  fullTurn: ['Turns all the way round (360°)', /\b360 ?(?:°|deg)?|continuous rotation/i, 'maker-motor'],
  strongMotor: ['High power', /high[- ]power|\bhp\b|high[- ]torque/i, 'maker-motor'],
  smd: ['SMD (surface mount)', /\bsm[dt]\b|surface[- ]mount|\bsot-?\d|\bsoic|\bsop-?\d|\b(?:0402|0603|0805|1206)\b/i, 'maker-part'],
  tht: ['Through-hole', /through[- ]?hole|\bdip-?\d*\b|\bto-?(?:92|220|247)\b/i, 'maker-part'],
  cordless: ['Cordless', /cordless|battery[- ]powered|rechargeable|wireless/i, 'maker-tool'],
  tempSet: ['Adjustable temperature', /(?:adjust\w*|variable|digital|control\w*) (?:\w+ )?temp|temp\w* (?:adjust|control|range)|\d{3} ?[-~] ?\d{3} ?°?c\b/i, 'maker-tool'],
  smartTool: ['Digital', /digital|\blcd\b/i, 'maker-tool'],
  closedBox: ['Closed box', /enclos|chamber/i, 'print3d'],
  selfLevel: ['Levels itself', /auto\w*[- ]?(?:bed )?[- ]?level|self-?level|\bcr ?-?touch|\bbl ?-?touch|level-?free/i, 'print3d'],
  fastPrint: ['Fast (500mm/s or more)', /\b(?:[5-9]\d\d|1000) ?mm\/s|high[- ]speed/i, 'print3d filament'],
  matte: ['Matte', /\bmatte?\b/i, 'filament phone-case resin'],
  silk: ['Silk (shiny)', /\bsilk/i, 'filament'],
  glow: ['Glows in the dark', /glow|luminous/i, 'filament'],

  // ---------------------------------------------------------------- printing and shops
  adf: ['Feeds many pages by itself (ADF)', /\badf\b|document feeder|sheet-?fed|auto\w* (?:document )?feed/i, 'printer scanner'],
  fax: ['Fax', /\bfax/i, 'printer'],
  phonePrint: ['Prints from a phone', /airprint|mopria|mobile print|print(?:ing)? from (?:your )?(?:phone|mobile|smart)|smart app|wi-?fi direct/i, 'printer'],
  touchPanel: ['Touch panel', /touch ?-?screen|touch (?:panel|display|lcd|control)|شاشة لمس/i, 'printer pos espresso coffee-maker smart-home print3d tech'],
  wide2d: ['Reads QR codes', /\b2d\b|\bqr\b/i, 'pos'],
  autoCut: ['Cuts the paper itself', /auto\w*[- ]?cut/i, 'pos printer'],
  handsFree: ['Hands-free with stand', /hands?-?free|with stand|auto-?(?:sense|scan|induct)/i, 'pos'],
  hasChip: ['With chip', /with chip|\bchip\b/i, 'ink'],

  // ---------------------------------------------------------------- coffee
  twoCups: ['Makes 2 cups at once', /(?:two|2|double) ?(?:cups?|coffees?|espressos?) (?:at|simult|in one)|2 cups|two cups|double (?:cup|shot|spout)|فنجانين|كوبين/i, 'espresso capsule-machine'],
  ownPods: ['Also takes pods', /\bese\b|\bpods?\b|capsules?|كبسول/i, 'espresso'],
  cupWarm: ['Warms the cups', /cup[- ]?(?:warm|heat)|warm\w* (?:tray|plate|function)|تسخين (?:ال)?(?:أكواب|فناجين)/i, 'espresso'],
  preInfuse: ['Wets the coffee first (pre-infusion)', /pre-?infus|pre-?brew/i, 'espresso'],
  steadyHeat: ['Exact temperature (PID or thermoblock)', /\bpid\b|thermo-?(?:block|coil|jet)/i, 'espresso'],
  autoOff: ['Switches itself off', /auto(?:matic)?(?:ally)?[- ]?(?:shut|power|switch|turn)?[- ]?(?:s )?off|auto-?shut|إيقاف تلقائي|إطفاء تلقائي/i, 'espresso capsule-machine coffee-maker turkish frother scale smart-home'],
  easyClean: ['Easy to clean', /(?:self|auto|automatic|easy)[- ]?(?:to )?clean|dishwasher|removable (?:brew|drip|tray)|سهل(?:ة)? التنظيف|تنظيف تلقائي/i, 'espresso capsule-machine coffee-maker grinder frother cups brewer turkish'],
  keepsHot: ['Keeps it warm', /keep[- ]?warm|warming plate|hot ?plate|warm function|insulated|thermal/i, 'coffee-maker brewer cups'],
  noSpill: ['Stops before it boils over', /(?:anti|no|prevent)[- ]?(?:overflow|spill)|overflow|cook ?sense|فوران/i, 'turkish'],
  milkTurkish: ['Can use milk', /milk|حليب/i, 'turkish'],
  grindSteps: ['Adjustable grind size', /adjustable|grind (?:setting|size|level)|\b\d{1,3} (?:grind|setting|step|level)|درجات/i, 'grinder'],
  coldFoam: ['Cold foam too', /cold/i, 'frother'],
  doubleWall: ['Double wall', /double[- ]?wall/i, 'cups brewer'],
  withLid: ['With lid', /\blid\b|غطاء/i, 'cups'],
  arabica: ['100% Arabica', /100 ?% ?arabica|أرابيكا|ارابيكا 100/i, 'beans ground capsules'],
  cardamom: ['With cardamom', /cardamom|هيل/i, 'beans ground turkish'],
  sugarFree: ['Sugar free', /sugar[- ]?free|zero sugar/i, 'syrup'],
  timerScale: ['Timer', /timer|مؤقت/i, 'scale'],
};
/** The yes/no filters that were here before, see more-specs.mjs and classify.mjs. */
const OLDER = 'curved anc poe functions touch pen keyb kids hdr usbc stand sound swap silent surround gan lead brick lcd mag net gps calls tough turns talk mop duplex tank big hall paddles slim ecc sink gpuPlug panelSide head lumbar corner coder colours wash focus timer pots grinder decaf display light'.split(' ');
/** Filters with a single choice. The site lists them together under "Features". */
export const FEATURE_KEYS = [...Object.keys(FEATURES), ...OLDER];
const BY_CAT = {}; for (const [k, [, , cats]] of Object.entries(FEATURES)) for (const c of cats.split(' ')) (BY_CAT[c] ??= []).push(k);

/** Extra filters with several choices. */
export const CHOICE_NAMES = {
  forCpu: 'Processor brand', series: 'Graphics card series', psuNeed: 'Power supply it needs', threads: 'Threads', boost: 'Top speed', tdp: 'Power use', each: 'Size of each stick', write: 'Write speed', cache: 'Cache', gpuMax: 'Longest graphics card', fanSize: 'Fan size', noise: 'Noise',
  kg: 'Weight', gmem: 'Graphics memory', term: 'Lasts for', edition: 'Edition', nits: 'Screen brightness', maxInch: 'Biggest screen it holds', maxKg: 'Weight it holds', buttons: 'Buttons', driver: 'Driver size', btv: 'Bluetooth version', levels: 'Pen pressure levels', soc: 'Processor maker', plugType: 'Wall plug', days: 'Days on one charge', face: 'Watch shape',
  antennas: 'Antennas', shield: 'Shielding', data: 'File speed', upsType: 'UPS type', lensMm: 'Lens (mm)', mpix: 'Photo size', flight: 'Flight or battery time', gangs: 'Number of switches', runtime: 'Cleaning time', tall: 'Tripod height', volume: 'Biggest print', thick: 'Filament thickness', nozzle: 'Nozzle size', ppm: 'Pages per minute', forPrinter: 'For printers by', roll58: 'Paper width', power: 'Power', ml: 'Holds', partFor: 'Fits machines by',
};

const NOT_BEFORE = /(?:\b(?:no|non|not|without|w\/o|lacks?|lacking|excluding|eschewing|optional|sold separately|(?:does|do|is|are)n[’']?t)\b|بدون|بلا|لا يوجد|لا يدعم|لا تدعم|غير)[^.,;:•|\n]{0,24}$/i, NOT_AFTER = /^[^.,;•|\n]{0,14}(?:not (?:included|supported|available)|\(?optional|غير (?:مرفق|متوفر))|^[^.;•|\n]{0,40}sold separately|^[\w ]{0,20}[:=-] ?(?:no\b|none\b|n\/a|not\b|✗|❌|x\b|لا(?![ء-ي]))/i, SAYS_NO = /^ No(?:$|,| [A-Z])/;
/** The words of an item's specs that the search box finds. The small new features are left out, or "memory card" would find every laptop with a card slot. */
// Shops write Wi-Fi in many ways and people type "wifi", so both are kept. A board without Wi-Fi must not be found by "wifi".
const FOUND = new Set('hasWifi hasBluetooth nfc esim finger thunderbolt forPrinter soc'.split(' '));
export const searchWords = sp => Object.entries(sp).filter(([k]) => FOUND.has(k) || !(k in FEATURES || k in CHOICE_NAMES)).map(([, v]) => v === 'No Wi-Fi' ? '' : v.replace(/Wi-Fi/g, 'Wi-Fi wifi')).join(' ');
/** Whether the text says the item has it. "No Bluetooth", "without a stand" and "Fax: No" do not count. */
export function says(text, re) {
  for (const m of text.matchAll(new RegExp(re.source, 'gi'))) if (!NOT_BEFORE.test(text.slice(Math.max(0, m.index - 48), m.index)) && !NOT_AFTER.test(text.slice(m.index + m[0].length, m.index + m[0].length + 60)) && !SAYS_NO.test(text.slice(m.index + m[0].length, m.index + m[0].length + 6))) return true;
  return false;
}

const steps = (n, ...list) => n > 0 ? list.find(([top]) => n <= top)?.[1] ?? null : null;
const found = (s, re) => [...s.matchAll(re)].map(m => +m[1].replace(/[, ]/g, '')), most = l => l.length ? Math.max(...l) : 0, first = (s, list) => list.find(([, re]) => re.test(s))?.[0] ?? null;
const WIFI = '(?:wi-?fi|wireless(?! charg)|802\\.11)';
/** What a shop says about Wi-Fi on a motherboard: 'Wi-Fi 6E', 'Wi-Fi' when the version is not given, 'No Wi-Fi', or null. A slot for a Wi-Fi card is not Wi-Fi. */
export function boardWifi(title, text) {
  const version = s => /wi-?fi ?7|\bwf7|802\.11 ?be/i.test(s) ? 'Wi-Fi 7' : /wi-?fi ?6e|\bwf6e/i.test(s) ? 'Wi-Fi 6E' : /wi-?fi ?6|\bwf6|802\.11 ?ax/i.test(s) ? 'Wi-Fi 6' : /wi-?fi ?5/i.test(s) ? 'Wi-Fi 5' : null;
  const parts = text.split(/[.;•|\n✓✔](?!\d|11)|, (?=and |no |without )/).filter(s => new RegExp(WIFI, 'i').test(s));
  const none = new RegExp(`(?:\\b(?:no|without|non|lacks?|not have|eschewing)\\b|بدون|بلا|لا يوجد)[^,:]{0,40}?${WIFI}|(?:eschew|omit|lack)\\w*[^:]{0,60}?${WIFI}|${WIFI}[^,]{0,12}[:=] ?(?:no\\b|none|n/a)`, 'i'), maybe = /optional|key[- ]?e\b|slot|socket|modules?\b|cards?\b|adapt[eo]r|ready|expansion|room for|header|supports? wi-?fi module/i;
  if (new RegExp(`(?:non|no|without)[- ]*${WIFI}`, 'i').test(title)) return 'No Wi-Fi';
  const real = parts.filter(s => !none.test(s) && (!maybe.test(s) || /wi-?fi ez|(?:built-?in|onboard|integrated|on-board) (?:\w+ )?wi-?fi|bluetooth ?(?:v|®)? ?\d/i.test(s) && !/optional|key[- ]?e\b/i.test(s)));
  if (/wi-?fi|\bwf\d|wireless|\bax[ei]?\b|\bac\b/i.test(title)) return version(title) || version(real.join(' ')) || 'Wi-Fi';
  if (new RegExp(`${WIFI}[ \\w]{0,4}\\(?optional`, 'i').test(text)) return null; // sold with and without it
  if (real.length) return version(real.join(' ')) || 'Wi-Fi';
  return parts.some(s => none.test(s)) ? 'No Wi-Fi' : null;
}

/** Adds the features and choices to `sp`. `t` is the title and `d` the title with the whole description. */
export function addFeatures(t, d, cat, sp) {
  const clean = s => s.replace(/[‐‑‒–]/g, '-').replace(/\u00a0/g, ' '), set = (k, v) => { if (v != null && v !== '' && sp[k] == null) sp[k] = v; }; t = clean(t); d = clean(d);
  for (const k of BY_CAT[cat] || []) { const [name, re, , where] = FEATURES[k]; if (says(where === 't' ? t : d, re)) set(k, name); }
  const btv = () => set('btv', (v => v && `Bluetooth ${v}`)(d.match(/(?:bluetooth|\bbt)[^\d.]{0,14}(4\.[0-2]|5\.[0-4]|6\.[0-2])\b/i)?.[1])), hours = () => set('lasts', steps(most(found(d, /\b(\d{1,3}) ?-?(?:h|hrs?|hours?)\b/gi).filter(n => n >= 3 && n <= 120)), [10, 'Up to 10 hours'], [24, 'Up to 24 hours'], [35, 'Up to 35 hours'], [120, 'Over 35 hours']));
  const kilos = s => most(found(s, /(?<![\d.])(\d{1,3})(?:\.\d+)? ?kgs?\b/gi)), holds = () => set('maxKg', steps(kilos(d), [2, 'Up to 2 kg'], [5, 'Up to 5 kg'], [10, 'Up to 10 kg'], [20, 'Up to 20 kg'], [50, 'Up to 50 kg'], [200, 'Over 50 kg']));
  const lan = s => /\b10 ?(?:gbe|gbase|gigabit)\b/i.test(s) ? '10 Gb' : /2\.5 ?(?:g|gb|gbe|gbps|gigabit)\b/i.test(s) ? '2.5 Gb' : /gigabit|10\/100\/1000|\bgbe\b|1000 ?mbps/i.test(s) ? '1 Gb' : /10\/100|fast ethernet|100 ?mbps/i.test(s) ? '100 Mb' : null;
  const watts = (...list) => set('power', steps(most(found(d, /\b(\d{2,4}) ?(?:w|watts?|واط)\b/gi).filter(n => n >= 50 && n <= 3500)), ...list)), aerials = () => { const w = d.match(/\b(\d|two|three|four|six) ?[x×*]? ?(?:(?:external|fixed|high-gain|omni-?directional|detachable|\d ?dbi) ?){0,3}antennas?\b/i)?.[1], n = { two: 2, three: 3, four: 4, six: 6 }[w?.toLowerCase()] || +w; if (n >= 1 && n <= 8) set('antennas', n === 1 ? '1 antenna' : `${n} antennas`); };
  switch (cat) {
    case 'motherboard': {
      set('forCpu', /^AM|^STR/.test(sp.socket) ? 'AMD' : /^LGA/.test(sp.socket) ? 'Intel' : null);
      const w = boardWifi(t, d); set('wlan', w);
      // Every motherboard sold with Wi-Fi has Bluetooth on the same chip, so shops often do not write it.
      if (w && w !== 'No Wi-Fi') { set('hasWifi', 'Wi-Fi'); set('hasBluetooth', 'Bluetooth'); }
      set('finish', /\bice\b|\bwhite\b|\bsnow\b|أبيض/i.test(t) ? 'White' : null); break;
    }
    case 'gpu': {
      const [, fam, n] = sp.gpu?.match(/^(RTX|GTX|RX|Arc) ([AB]?\d+)/) || []; set('series', !fam ? null : fam === 'RTX' && /^[2-5]0\d\d$/.test(n) ? `RTX ${n.slice(0, 2)} series` : fam === 'GTX' ? (/^1[06]\d\d$/.test(n) ? `GTX ${n.slice(0, 2)} series` : 'Older GTX') : fam === 'RX' ? (/^[5-9]\d{3}$/.test(n) ? `RX ${n[0]}000 series` : /^\d{3}$/.test(n) ? 'RX 400 and 500 series' : null) : fam === 'Arc' ? 'Intel Arc' : null);
      set('kind', /quadro|\brtx a?\d{4} ?ada|\brtx a\d{3,4}|\bt[14]\d{2,3}\b|radeon pro|firepro|\bnvs\b|workstation/i.test(t) ? 'Work (3D and design)' : sp.gpu ? 'Gaming' : /\bgt ?\d{3,4}\b|\bhd ?\d{4}|\br[57] ?\d{3}|\b(?:210|610|710|730|1030)\b/i.test(t) ? 'Basic (just for a picture)' : null);
      set('psuNeed', (v => v >= 300 && v <= 1200 ? `${v}W` : null)(+(d.match(/(?:recommended|minimum|suggested|required)[^.\d]{0,30}(?:psu|power|supply)[^.\d]{0,25}(\d{3,4}) ?w/i)?.[1] || d.match(/(?:psu|power supply)[^.\d]{0,25}(\d{3,4}) ?w/i)?.[1] || 0))); break;
    }
    case 'cpu': {
      const n = +(d.match(/\b(\d{1,3})[ -]?threads?\b/i) || d.match(/\bthreads?:? ?(\d{1,3})\b/i) || d.match(/\b\d{1,2}c ?\/ ?(\d{1,3})t\b/i) || [])[1]; if (n >= 2 && n <= 128) set('threads', `${n} threads`);
      set('boost', steps(most([...d.matchAll(/\b([2-6]\.\d{1,2}) ?ghz/gi)].map(m => +m[1])), [3.99, 'Under 4 GHz'], [4.49, '4 to 4.4 GHz'], [4.99, '4.5 to 4.9 GHz'], [5.49, '5 to 5.4 GHz'], [6.5, '5.5 GHz and up'])); set('ramType', d.match(/\bddr5\b/i) && d.match(/\bddr4\b/i) ? 'DDR4 and DDR5' : d.match(/\b(ddr[345])\b/i)?.[1].toUpperCase());
      if (/\d{3,5}(?:k|kf|ks|x|xt|x3d)\b/i.test(sp.cpuModel || '')) set('unlocked', 'Can be overclocked'); set('tdp', steps(+(d.match(/\b(\d{2,3}) ?w(?:atts?)?\b/i)?.[1] || 0), [65, 'Up to 65W'], [105, 'Up to 105W'], [125, 'Up to 125W'], [350, 'Over 125W'])); break;
    }
    case 'ram': { const m = t.match(/\b([1248]) ?[x×*] ?(\d{1,3}) ?gb/i), k = t.match(/\b(\d{1,3}) ?gb ?[x×*] ?([1248])\b/i), n = m ? +m[2] : k ? +k[1] : sp.sticks === '1 stick' ? parseInt(sp.capacity) : 0; set('each', [2, 4, 8, 16, 24, 32, 48, 64].includes(n) ? `${n}GB each` : null); break; }
    case 'ssd': set('write', steps(most(found(d, /writ\w*[^.;•]{0,30}?(\d{1,2}[, ]?\d{3}|\d{3}) ?mb/gi)), [650, 'Up to 650 MB/s'], [2500, 'Up to 2,500 MB/s'], [4000, 'Up to 4,000 MB/s'], [6000, 'Up to 6,000 MB/s'], [16000, 'Over 6,000 MB/s'])); break;
    case 'hdd': set('cache', (v => [8, 16, 32, 64, 128, 256, 512].includes(v) ? `${v}MB` : null)(+(d.match(/\b(\d{1,3}) ?mb\b(?!\/|ps)/i)?.[1] || 0))); set('interface', first(d, [['SAS', /\bsas\b/i], ['SATA', /\bsata/i]])); break;
    case 'psu': set('light', /\ba?rgb\b/i.test(t) ? 'RGB lighting' : null); set('fanSize', (v => v && `${v}mm`)(d.match(/\b(80|92|120|135|140) ?mm\b/i)?.[1])); break;
    case 'case': set('gpuMax', steps(most(found(d, /(?:gpu|graphics?(?: card)?|vga)[^.;•]{0,45}?(\d{3}) ?mm/gi).filter(n => n >= 200 && n <= 500)), [320, 'Up to 320mm'], [360, 'Up to 360mm'], [400, 'Up to 400mm'], [500, 'Over 400mm'])); break;
    case 'cooling': if (sp.type === 'Thermal paste') break; if (sp.type !== 'Liquid cooler') set('fanSize', (v => v && `${v}mm`)(d.match(/\b(80|92|120|140) ?mm\b/i)?.[1])); set('tdp', steps(most(found(d, /\b(\d{2,3}) ?w\b/gi).filter(n => n >= 65 && n <= 400)), [130, 'Up to 130W'], [200, 'Up to 200W'], [260, 'Up to 260W'], [400, 'Over 260W'])); set('noise', steps(+(d.match(/\b(\d{2})(?:\.\d+)? ?db/i)?.[1] || 0), [24, 'Very quiet (under 25 dB)'], [30, 'Quiet (25 to 30 dB)'], [60, 'Over 30 dB'])); break;
    // Every laptop has both, and shops often do not write it.
    case 'laptop': {
      set('hasWifi', 'Wi-Fi'); set('hasBluetooth', 'Bluetooth');
      const kg = Math.min(...[...d.matchAll(/\b(\d\.\d{1,2}) ?kg/gi)].map(m => +m[1]).filter(n => n >= 0.7 && n <= 4.5)); if (Number.isFinite(kg)) set('kg', steps(kg, [1.3, 'Up to 1.3 kg (very light)'], [1.6, '1.4 to 1.6 kg'], [2, '1.7 to 2 kg'], [4.5, 'Over 2 kg']));
      set('wlan', /wi-?fi ?7/i.test(d) ? 'Wi-Fi 7' : /wi-?fi ?6e/i.test(d) ? 'Wi-Fi 6E' : /wi-?fi ?6|802\.11 ?ax/i.test(d) ? 'Wi-Fi 6' : /wi-?fi ?5|802\.11 ?ac/i.test(d) ? 'Wi-Fi 5' : null);
      set('gmem', (v => [2, 4, 6, 8, 10, 12, 16, 24].includes(v) ? `${v}GB` : null)(+(d.match(/(?:rtx|gtx|\brx|arc) ?\w* ?(?:ti |super |xt )?(?:laptop gpu )?[(,-]? ?(\d{1,2}) ?gb/i)?.[1] || d.match(/\b(\d{1,2}) ?gb (?:of )?gddr/i)?.[1] || 0))); const n = +(d.match(/\b(\d{1,2})[ -]?cores?\b/i)?.[1] || 0); if (n > 1 && n <= 24) set('cores', `${n} cores`); break;
    }
    case 'desktop': set('light', /\ba?rgb\b/i.test(d) ? 'RGB lighting' : null); { const n = +(d.match(/\b(\d{1,2})[ -]?cores?\b/i)?.[1] || 0); if (n > 1 && n <= 64) set('cores', `${n} cores`); } break;
    case 'server': set('ramType', d.match(/\b(ddr[345])\b/i)?.[1].toUpperCase()); set('lan', lan(d)); set('fits4', null); break;
    case 'laptop-part': set('power', (v => v >= 30 && v <= 330 ? `${v}W` : null)(+(t.match(/\b(\d{2,3}) ?w\b/i)?.[1] || 0))); set('volts', (v => v && `${+v}V`)(t.match(/\b(\d{1,2}(?:\.\d{1,2})?) ?v\b/i)?.[1])); break;
    case 'laptop-acc': set('material', first(d, [['Leather', /leather|جلد/i], ['Metal', /alumini?um|metal|steel/i], ['Fabric', /nylon|polyester|fabric|canvas|oxford/i], ['Wood', /\bwood|bamboo/i], ['Plastic', /plastic|\babs\b/i]])); break;
    case 'software': set('term', /lifetime|perpetual|مدى الحياة/i.test(d) ? 'For life' : (n => n >= 1 && n <= 5 ? `${n} year${n > 1 ? 's' : ''}` : null)(+(t.match(/\b(\d) ?-?years?\b/i)?.[1] || 0))); set('edition', first(t, [['Home & Business', /home (?:and|&) business/i], ['Home & Student', /home (?:and|&) student/i], ['Server', /server/i], ['Professional', /\bpro(?:fessional)?\b/i], ['Family', /family/i], ['Personal', /personal/i], ['Home', /\bhome\b/i]])); break;
    case 'monitor': case 'tablet': case 'phone': set('nits', steps(most(found(d, /\b(\d{1,2},?\d{3}|\d{3}) ?(?:nits?|cd\/m)/gi)), [250, 'Up to 250 nits'], [350, 'Up to 350 nits'], [500, 'Up to 500 nits'], [1000, 'Up to 1,000 nits'], [9999, 'Over 1,000 nits']));
      if (cat === 'monitor') break;
      if (cat === 'tablet') { const hz = most(found(d, /\b(\d{2,3}) ?hz/gi).filter(x => [60, 90, 120, 144].includes(x))); set('hz', hz ? `${hz}Hz` : null); set('battery', steps(most(found(d, /\b(\d{1,2}[, ]?\d{3}) ?mah/gi)), [4999, 'Under 5,000 mAh'], [6999, '5,000 to 6,999 mAh'], [8999, '7,000 to 8,999 mAh'], [20000, '9,000 mAh and up'])); }
      set('panel', /oled/i.test(d) ? 'OLED' : /\b(?:ips|lcd|tft|pls)\b/i.test(d) ? 'LCD' : null); if (cat === 'phone') { set('fast', steps(most(found(d, /\b(\d{2,3}) ?w\b/gi).filter(n => n >= 10 && n <= 240)), [20, 'Up to 20W'], [35, 'Up to 35W'], [70, 'Up to 70W'], [240, 'Over 70W'])); }
      set('soc', first(d, [['Snapdragon', /snapdragon/i], ['MediaTek', /mediatek|helio|dimensity/i], ['Samsung Exynos', /exynos/i], ['Apple', /\ba1\d(?: pro| bionic)?\b|\bbionic\b|\bm[1-5]\b chip/i], ['Unisoc', /unisoc|spreadtrum/i], ['Google Tensor', /tensor/i], ['Kirin', /kirin/i]])); break;
    case 'mount': set('maxInch', steps(most(found(d, /\b(\d{2,3}) ?(?:"|''|-?inch|in\b)/gi).filter(n => n >= 13 && n <= 120)), [27, 'Up to 27"'], [32, 'Up to 32"'], [49, 'Up to 49"'], [65, 'Up to 65"'], [120, 'Over 65"'])); holds(); break;
    case 'mouse': { const n = +(d.match(/\b(\d{1,2}) ?(?:programmable |customi[sz]able |side )?(?:buttons?|keys?)\b/i)?.[1] || 0); if (n >= 3 && n <= 20) set('buttons', `${n} buttons`); break; }
    case 'headset': case 'headphones': hours(); set('driver', (v => v && `${v}mm`)(d.match(/\b(30|32|40|50|53|57)(?:\.\d)? ?mm\b/i)?.[1])); btv(); break;
    case 'earbuds': btv(); if (sp.connection === 'Wireless') set('hasBluetooth', 'Bluetooth'); break;
    case 'controller': btv(); break;
    case 'speaker': hours(); btv(); break;
    case 'chair': if (sp.kind === 'Chair') set('maxKg', steps(kilos(d.replace(/(?:net|gross|item|product)? ?weight:? ?\d+(?:\.\d+)? ?kg/gi, '')), [59, null], [110, 'Up to 110 kg'], [130, 'Up to 130 kg'], [150, 'Up to 150 kg'], [250, 'Over 150 kg'])); break;
    case 'pen-tablet': set('levels', (v => v && Number(v.replace(',', '')).toLocaleString('en-US'))(d.match(/\b(2,?048|4,?096|8,?192|16,?384)\b/)?.[1])); break;
    case 'giftcard': { const m = t.match(/\b(\d{1,2}) ?-?(months?|years?|days?|شهر|أشهر|سنة)/i); if (m) { const n = /year|سنة/i.test(m[2]) ? m[1] * 12 : /day/i.test(m[2]) ? 0 : +m[1]; set('term', n >= 1 && n <= 24 ? n === 12 ? '1 year' : n === 24 ? '2 years' : `${n} month${n > 1 ? 's' : ''}` : null); } break; }
    case 'charger': set('plugType', first(d, [['UK (3 pins)', /\buk\b|3[- ]?pins?|three[- ]pin/i], ['EU (2 round pins)', /\beu\b|\beurope|2[- ]?pins?/i], ['US (2 flat pins)', /\bus plug|\bus\b (?:standard|version)/i]])); break;
    case 'powerbank': set('out', /(?=.*(?:usb-?c|type-?c))(?=.*usb-?a\b)/is.test(d) ? 'USB-C and USB-A' : /usb-?c|type-?c|\bpd\b/i.test(d) ? 'USB-C' : /\busb\b/i.test(d) ? 'USB-A' : null); { const n = { two: 2, dual: 2, three: 3, triple: 3 }[d.match(/\b(two|dual|three|triple)[- ](?:\w+[- ]){0,2}ports?\b/i)?.[1].toLowerCase()] || +(d.match(/\b(\d)[- ](?:\w+[- ]){0,2}ports?\b/i)?.[1] || 0); if (n >= 1 && n <= 6) set('ports4', n === 1 ? '1 port' : `${n} ports`); } break;
    case 'smartwatch': btv(); set('works', (a => a[0] && a[1] ? 'iPhone and Android' : a[0] ? 'iPhone' : a[1] ? 'Android' : null)([/\bios\b|iphone/i.test(d), /android/i.test(d)])); set('days', steps(most(found(d, /\b(\d{1,2}) ?-?days?\b/gi).filter(n => n <= 60)), [2, 'Up to 2 days'], [7, 'Up to 7 days'], [14, 'Up to 14 days'], [60, 'Over 14 days'])); set('face', first(d, [['Round', /\bround\b|circular|دائري/i], ['Square', /\bsquare\b|rectang|مربع/i]])); break;
    case 'watch-strap': set('maker', first(t, [['Apple Watch', /apple|iwatch|\b(?:38|40|41|42|44|45|46|49) ?mm|ultra/i], ['Samsung', /samsung|galaxy/i], ['Huawei', /huawei/i], ['Garmin', /garmin/i], ['Xiaomi, Redmi & Poco', /xiaomi|redmi|\bmi\b/i], ['Fitbit', /fitbit/i]])); break;
    case 'external': set('drive', first(d, [['M.2 2280', /\bm\.?2\b|nvme/i], ['2.5 inch', /2\.5/], ['3.5 inch', /3\.5/]])); set('read', null); break;
    case 'router': case 'access-point': aerials(); set('lan', lan(d)); break;
    case 'net-adapter': aerials(); set('lan', lan(d)); set('plug', first(t, [['USB-C', /type-?c|usb-?c/i], ['PCIe', /pci/i], ['USB', /\busb\b/i]])); break;
    case 'hub': set('lan', /rj-?45|ethernet|\blan\b/i.test(d) ? lan(d) : null); break;
    case 'net-cable': set('shield', first(d, [['Shielded (SFTP, FTP or STP)', /\b(?:s\/?ftp|f\/?utp|s\/?utp|ftp|stp)\b|(?<!un)shielded/i], ['Not shielded (UTP)', /\butp\b|unshielded/i]])); break;
    case 'cable': if (!/^(?:Audio|VGA)$/.test(sp.type)) set('data', (v => v && `${v} Gb/s`)([80, 48, 40, 32.4, 20, 18, 10, 5].find(n => new RegExp(`(?<![\\d.])${String(n).replace('.', '\\.')} ?gb(?:ps|\\/s|it)`, 'i').test(d))) || (/480 ?mb/i.test(d) ? '0.48 Gb/s' : null)); break;
    case 'ups': if (sp.kind === 'UPS') set('upsType', first(d, [['Line interactive', /line[- ]interactive/i], ['Online (best protection)', /on-?line|double[- ]conversion/i], ['Offline (basic)', /off-?line|standby/i]])); break;
    case 'battery': { const n = +((t.match(/\b(?:pack of|x) ?(\d{1,2})\b/i) || t.match(/\b(\d{1,2}) ?(?:pcs|pieces|-?pack|batteries|حبات)\b/i))?.[1] || 0); if (n >= 1 && n <= 48) set('setOf', n === 1 ? '1 piece' : `${n} pieces`); set('volts', (v => v && `${+v}V`)(t.match(/\b(\d{1,2}(?:\.\d{1,2})?) ?v\b/i)?.[1])); break; }
    case 'security-cam': set('lensMm', (v => v && `${v}mm`)(d.match(/\b(2\.8|3\.6|4|6|8|12)(?:\.0)? ?mm\b/i)?.[1])); break;
    case 'camera': { const n = most([...d.matchAll(/\b(\d{1,3}(?:\.\d)?) ?(?:mp|mega ?pixels?)\b/gi)].map(m => +m[1]).filter(x => x >= 5 && x <= 110)); set('mpix', steps(n, [16, 'Up to 16MP'], [22, 'Up to 22MP'], [26.9, 'Up to 26MP'], [35, 'Up to 35MP'], [110, 'Over 35MP'])); break; }
    case 'drone': set('flight', steps(most(found(d, /\b(\d{2,3}) ?-?min/gi).filter(n => n >= 10 && n <= 300)), [30, 'Up to 30 minutes'], [60, 'Up to 60 minutes'], [120, 'Up to 2 hours'], [300, 'Over 2 hours'])); break;
    case 'camera-acc': if (/Tripod|Light stand/.test(sp.kind)) { const m = [...d.matchAll(/\b(\d{2,3}|\d\.\d{1,2}) ?(cm|m)\b/gi)].map(x => /cm/i.test(x[2]) ? +x[1] : x[1] * 100).filter(n => n >= 15 && n <= 320); set('tall', steps(most(m), [60, 'Up to 60cm'], [120, 'Up to 120cm'], [160, 'Up to 160cm'], [200, 'Up to 200cm'], [320, 'Over 200cm'])); } if (/Tripod|Gimbal|Light stand|Cage/.test(sp.kind)) holds(); set('material', first(d, [['Carbon fibre', /carbon/i], ['Metal', /alumini?um|metal|steel|alloy/i], ['Plastic', /plastic|\babs\b/i]])); break;
    case 'smart-home': { const n = { one: 1, two: 2, three: 3, four: 4 }[t.match(/\b(one|two|three|four)[- ]gang/i)?.[1].toLowerCase()] || +(t.match(/\b([1-6]) ?-?(?:gang|way|button|ch\b|channel)/i)?.[1] || 0); if (n) set('gangs', n === 1 ? '1 button' : `${n} buttons`); break; }
    case 'robot-vacuum': set('runtime', steps(most(found(d, /\b(\d{2,3}) ?-?(?:min\b|mins\b|minutes?|دقيقة)/gi).filter(n => n >= 40 && n <= 400)), [120, 'Up to 120 minutes'], [180, 'Up to 180 minutes'], [400, 'Over 180 minutes'])); break;
    case 'maker-part': { const n = +(t.match(/\b(\d{1,4}) ?(?:pcs|pieces|pc|pack)\b/i)?.[1] || t.match(/(?:pack of|set of) (\d{1,4})/i)?.[1] || 0); set('setOf', steps(n, [1, '1 piece'], [10, '2 to 10 pieces'], [50, '11 to 50 pieces'], [100, '51 to 100 pieces'], [9999, 'Over 100 pieces'])); if (/power supply|adapt|batter|\bfan\b|relay|regulator/i.test(t)) set('volts', (v => v && `${+v}V`)(t.match(/(?<![\d.\-])(\d{1,2}(?:\.\d)?) ?v\b/i)?.[1])); break; }
    case 'print3d': { const m = d.match(/\b(\d{2,3})(?:\.\d+)? ?(?:mm)? ?[x×*] ?(\d{2,3})(?:\.\d+)? ?(?:mm)? ?[x×*] ?(\d{2,3})/i); set('volume', steps(m ? Math.max(+m[1], +m[2]) : 0, [190, 'Small (up to 19cm)'], [240, 'Medium (up to 24cm)'], [300, 'Large (up to 30cm)'], [900, 'Very large (over 30cm)'])); break; }
    case 'filament': set('thick', (v => v && `${v}mm`)(d.match(/\b(1\.75|2\.85|3\.0) ?mm/i)?.[1])); break;
    case 'resin': { const m = d.match(/\b(\d+(?:\.\d+)?) ?(kg|g|ml|l)\b/i), g = m ? +m[1] * (/^(?:kg|l)$/i.test(m[2]) ? 1000 : 1) : 0; set('roll', g >= 100 && g <= 10000 ? g >= 1000 ? `${g / 1000} kg` : `${g} g` : null); set('tint', first(t, [['Clear', /clear|transparent/i], ['Grey', /gr[ae]y/i], ['White', /white/i], ['Black', /black/i], ['Beige', /beige|skin|\ba[123]\b/i]])); break; }
    case 'print3d-part': set('nozzle', (v => v && `${v}mm`)(t.match(/\b(0\.[2468]|1\.0) ?mm/i)?.[1])); break;
    case 'printer': set('ppm', steps(most(found(d, /\b(\d{1,3}) ?-?(?:ppm|pages? per min|pages\/min)/gi).filter(n => n <= 120)), [15, 'Up to 15'], [25, 'Up to 25'], [35, 'Up to 35'], [120, 'Over 35'])); break;
    case 'scanner': set('ppm', steps(most(found(d, /\b(\d{1,3}) ?-?(?:ppm|pages? per min|pages\/min)/gi)), [25, 'Up to 25'], [35, 'Up to 35'], [200, 'Over 35'])); break;
    case 'ink': set('forPrinter', first(t, [['HP', /\bhp\b|laser ?jet|desk ?jet/i], ['Canon', /canon|\bpg-?\d|\bcl-?\d|\bcrg|\bgi-?\d/i], ['Epson', /epson|ecotank/i], ['Brother', /brother|\btn-?\d{3,4}|\bdr-?\d{3,4}|\blc-?\d/i], ['Samsung', /samsung|\bmlt|\bclt/i], ['Xerox', /xerox/i], ['Kyocera', /kyocera|\btk-?\d/i], ['Ricoh', /ricoh/i], ['Lexmark', /lexmark/i], ['Pantum', /pantum/i], ['Sharp', /\bsharp\b/i], ['Konica Minolta', /konica|minolta/i], ['Toshiba', /toshiba/i], ['Zebra', /zebra/i]])); break;
    case 'pos': set('roll58', (v => v && `${v}mm`)(d.match(/\b(58|80|110) ?mm\b/i)?.[1])); break;
    case 'espresso': case 'capsule-machine': watts([1200, 'Up to 1,200W'], [1400, 'Up to 1,400W'], [1600, 'Up to 1,600W'], [3500, 'Over 1,600W']); break;
    case 'coffee-maker': case 'turkish': watts([500, 'Up to 500W'], [800, 'Up to 800W'], [1000, 'Up to 1,000W'], [3500, 'Over 1,000W']); break;
    case 'grinder': watts([150, 'Up to 150W'], [250, 'Up to 250W'], [3500, 'Over 250W']); break;
    case 'cups': case 'brewer': case 'syrup': set('ml', steps((m => m ? m[1] * (/^l/i.test(m[2]) ? 1000 : 1) : 0)(d.match(/\b(\d+(?:\.\d+)?) ?(ml|l|liters?|مل)(?![\p{L}])/iu)), [120, 'Up to 120 ml'], [250, 'Up to 250 ml'], [400, 'Up to 400 ml'], [750, 'Up to 750 ml'], [5000, 'Over 750 ml'])); set('material', first(d, [['Glass', /\bglass\b|زجاج/i], ['Metal', /stainless|steel|copper|alumini?um|metal/i], ['Ceramic', /ceramic|porcelain|سيراميك|بورسلان/i], ['Paper', /\bpaper\b|ورق/i], ['Plastic', /plastic|acrylic/i]])); break;
    case 'barista': case 'filters': case 'coffee-part': set('porta', (v => v && `${v}mm`)(d.match(/\b(49|51|53|54|58)(?:\.\d+)? ?mm/i)?.[1])); set('partFor', first(d, [["De'Longhi", /de ?'?’?longhi/i], ['Nespresso', /nespresso/i], ['Philips', /philips|saeco/i], ['Breville or Sage', /breville|\bsage\b/i], ['Hario V60', /hario|v ?60/i], ['Chemex', /chemex/i]])); break;
    case 'frother': case 'scale': set('material', first(d, [['Glass', /\bglass\b/i], ['Metal', /stainless|steel|metal/i], ['Plastic', /plastic|\babs\b/i]])); break;
  }
  return sp;
}
