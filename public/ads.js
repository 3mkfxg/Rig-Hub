// Ads from Adsterra. Set `on` to false to hide them everywhere. Each banner's code is in the page named here (ad-wide.html and so on).
// The six banner sizes run now and the Native Banner is off. A spot with an empty page shows nothing: to use it again, put its page back, such as '/ad-native'.
// Only use "Banner" and "Native Banner" units, never Popunder, Social Bar or Smartlink.
export const ADS = {
  on: true,
  askToAllow: true, // true: thank visitors who allow ads (the heart) and ask the others to turn off their ad blocker
  wide: { page: '/ad-wide', w: 728, h: 90 },     // main banner on computers
  medium: { page: '/ad-medium', w: 468, h: 60 }, // main banner on tablets and small windows
  narrow: { page: '/ad-narrow', w: 320, h: 50 }, // main banner on phones
  box: { page: '/ad-box', w: 300, h: 250 },      // second spot on result and product pages
  tall: { page: '/ad-tall', w: 160, h: 600 },    // beside the results on wide screens
  short: { page: '/ad-short', w: 160, h: 300 },  // under the cart
  native: { page: '', w: 1280, h: 280 }, // row of ads at the bottom of every page, and above similar items on product pages. As wide as the page allows; ad-native.html sets the height
};
