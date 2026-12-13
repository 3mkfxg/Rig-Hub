// Runs inside the locked ad frame (see adSlot in app.js). The frame cannot read Rig Hub, move the visitor to another page, or open anything without a click.
const p = new URLSearchParams(location.search), key = p.get('key') || '', net = p.get('net') || '', w = Number(p.get('w')), h = Number(p.get('h'));
if (/^[a-z0-9]{16,64}$/i.test(key) && /^https:\/\/[a-z0-9.-]+\/$/i.test(net) && w && h) {
  window.atOptions = { key, format: 'iframe', height: h, width: w, params: {} };
  document.write('<script src="' + net + key + '/invoke.js"><\/script>');
}
