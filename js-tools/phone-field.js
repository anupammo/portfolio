/*
 * Adds a country code picker to every phone field (input type="tel" name="phone").
 * The original input stays in the form, hidden, and always holds the full number, e.g. "+91 9474460058",
 * so every form script keeps reading it by the same id and name. Without JavaScript the plain field remains.
 */
(function () {
  var CODES = 'AF93 AL355 DZ213 AD376 AO244 AG1268 AR54 AM374 AW297 AU61 AT43 AZ994 BS1242 BH973 BD880 BB1246 BY375 BE32 BZ501 BJ229 BM1441 BT975 BO591 BA387 BW267 BR55 BN673 BG359 BF226 BI257 KH855 CM237 CA1 CV238 KY1345 CF236 TD235 CL56 CN86 CO57 KM269 CG242 CD243 CR506 CI225 HR385 CU53 CW599 CY357 CZ420 DK45 DJ253 DM1767 DO1809 EC593 EG20 SV503 GQ240 ER291 EE372 SZ268 ET251 FJ679 FI358 FR33 PF689 GA241 GM220 GE995 DE49 GH233 GI350 GR30 GL299 GD1473 GP590 GU1671 GT502 GN224 GW245 GY592 HT509 HN504 HK852 HU36 IS354 IN91 ID62 IR98 IQ964 IE353 IL972 IT39 JM1876 JP81 JO962 KZ7 KE254 KI686 KW965 KG996 LA856 LV371 LB961 LS266 LR231 LY218 LI423 LT370 LU352 MO853 MG261 MW265 MY60 MV960 ML223 MT356 MH692 MR222 MU230 MX52 FM691 MD373 MC377 MN976 ME382 MA212 MZ258 MM95 NA264 NR674 NP977 NL31 NC687 NZ64 NI505 NE227 NG234 KP850 MK389 NO47 OM968 PK92 PW680 PS970 PA507 PG675 PY595 PE51 PH63 PL48 PT351 PR1787 QA974 RE262 RO40 RU7 RW250 KN1869 LC1758 VC1784 WS685 SM378 ST239 SA966 SN221 RS381 SC248 SL232 SG65 SK421 SI386 SB677 SO252 ZA27 KR82 SS211 ES34 LK94 SD249 SR597 SE46 CH41 SY963 TW886 TJ992 TZ255 TH66 TL670 TG228 TO676 TT1868 TN216 TR90 TM993 TV688 UG256 UA380 AE971 GB44 US1 UY598 UZ998 VU678 VE58 VN84 YE967 ZM260 ZW263';
  var FIRST = ['IN', 'US', 'AU', 'CA', 'IL', 'GB', 'AE'];
  // Time zone is a better guess than browser language: many phones in India are set to US English.
  var ZONES = [
    [/^Asia\/(Kolkata|Calcutta)$/, 'IN'], [/^Australia\//, 'AU'], [/^Asia\/(Jerusalem|Tel_Aviv)$/, 'IL'],
    [/^Asia\/Dubai$/, 'AE'], [/^Europe\/London$/, 'GB'], [/^Asia\/Dhaka$/, 'BD'], [/^Asia\/Singapore$/, 'SG'],
    [/^Asia\/Kuala_Lumpur$/, 'MY'], [/^Asia\/Riyadh$/, 'SA'], [/^Pacific\/Auckland$/, 'NZ'],
    [/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Montreal)$/, 'CA'],
    [/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Detroit|Boise|Anchorage|Indiana.*|Kentucky.*)$|^Pacific\/Honolulu$/, 'US']
  ];

  var names;
  try { names = new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) { /* old browser: show the short code */ }

  var dial = {};
  var countries = CODES.split(' ').map(function (entry) {
    var iso = entry.slice(0, 2);
    dial[iso] = entry.slice(2);
    return { iso: iso, name: names ? names.of(iso) : iso };
  }).sort(function (a, b) { return a.name.localeCompare(b.name); });

  function guess() {
    var zone = '';
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* use language */ }
    var hit = ZONES.filter(function (z) { return z[0].test(zone); })[0];
    if (hit) return hit[1];
    var region = (/-([A-Z]{2})$/.exec(navigator.language || '') || [])[1];
    return dial[region] ? region : 'IN';
  }

  // The longest matching code wins, so +1876 is Jamaica and not the US.
  // Where countries share a code, keep the selected one, else use the largest.
  function countryFor(digits, selected) {
    var length = 0;
    var matches = [];
    Object.keys(dial).forEach(function (iso) {
      if (digits.indexOf(dial[iso]) !== 0 || dial[iso].length < length) return;
      if (dial[iso].length > length) matches = [];
      length = dial[iso].length;
      matches.push(iso);
    });
    return [selected, 'US', 'RU'].filter(function (iso) { return matches.indexOf(iso) > -1; })[0] || matches[0];
  }

  function enhance(full, index) {
    var number = full.cloneNode();
    number.id = (full.id || 'phone' + index) + 'Number';
    number.removeAttribute('name');
    number.placeholder = 'Phone number';
    number.autocomplete = 'tel';
    number.value = '';

    var select = document.createElement('select');
    select.setAttribute('aria-label', 'Country code');
    function add(parent, c) { parent.appendChild(new Option(c.name + ' (+' + dial[c.iso] + ')', c.iso)); }
    [['Common', countries.filter(function (c) { return FIRST.indexOf(c.iso) > -1; })
      .sort(function (a, b) { return FIRST.indexOf(a.iso) - FIRST.indexOf(b.iso); })],
    ['All countries', countries.filter(function (c) { return FIRST.indexOf(c.iso) < 0; })]].forEach(function (g) {
      var group = document.createElement('optgroup');
      group.label = g[0];
      g[1].forEach(function (c) { add(group, c); });
      select.appendChild(group);
    });

    var shown = document.createElement('span');
    shown.setAttribute('aria-hidden', 'true');
    var picker = document.createElement('div');
    picker.className = 'form-select phone-code' + (full.classList.contains('form-control-lg') ? ' form-select-lg' : '');
    picker.append(shown, select);
    var group = document.createElement('div');
    group.className = 'input-group phone-group';
    group.append(picker, number);

    function sync() {
      var iso = select.value;
      var digits = number.value.replace(/\D/g, '');
      // Drop the leading 0 used only for calls inside a country. Italy keeps its 0.
      if (iso !== 'IT') digits = digits.replace(/^0+/, '');
      shown.textContent = iso + ' +' + dial[iso];
      full.value = digits ? '+' + dial[iso] + ' ' + digits : '';
      var total = (dial[iso] + digits).length;
      var bad = number.value.trim() && (digits.length < 5 || total > 15);
      number.setCustomValidity(bad ? 'Please check this phone number.' : '');
    }

    // A pasted or autofilled "+61 412..." sets the country and leaves only the local number.
    function split() {
      var typed = number.value.trim();
      var digits = typed.replace(/\D/g, '');
      if (/^00/.test(typed)) digits = digits.slice(2);
      else if (typed.charAt(0) !== '+' && !(select.value === 'IN' && /^91\d{10}$/.test(digits))) return;
      var iso = countryFor(digits, select.value);
      if (!iso) return;
      select.value = iso;
      number.value = digits.slice(dial[iso].length);
    }

    var start = guess();
    select.value = start;
    number.addEventListener('input', sync);
    number.addEventListener('change', function () { split(); sync(); });
    select.addEventListener('change', sync);
    if (full.form) full.form.addEventListener('reset', function () {
      setTimeout(function () { select.value = start; number.value = ''; sync(); });
    });

    var label = full.id && document.querySelector('label[for="' + full.id + '"]');
    if (label) label.htmlFor = number.id;
    full.parentNode.insertBefore(group, full);
    full.required = false;
    full.type = 'hidden';
    sync();
  }

  var style = document.createElement('style');
  style.textContent = '.input-group.phone-group{margin:0;flex-wrap:nowrap}.phone-group>*{margin-bottom:0!important}' +
    '.phone-group>.phone-code.form-select{position:relative;flex:0 0 auto;width:auto;padding-right:2.25rem;white-space:nowrap}' +
    '.phone-code select{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:16px}' +
    '.phone-code:focus-within{z-index:5;border-color:#6441a5;box-shadow:0 0 0 .25rem rgba(100,65,165,.3)}';
  document.head.appendChild(style);
  document.querySelectorAll('input[type="tel"][name="phone"]').forEach(enhance);
})();
