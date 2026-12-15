// Runs before the page is drawn, so a visitor who chose Arabic never sees the page jump from left to right. The words come from lang.js.
try { if (localStorage.getItem('righub.lang') === 'ar') { const h = document.documentElement; h.lang = 'ar'; h.dir = 'rtl'; h.classList.add('wait-ar'); } } catch { /* storage is off: English */ }
