/* PickupProof: listing claims only. Nothing here verifies a device. */
(function (root) {
  'use strict';

  function analyze(text) {
    const s = String(text ?? '').normalize('NFKC').replace(/[’‘]/g, "'")
      .replace(/[‐‑–—]/g, '-').replace(/[\r\n;|]+/g, '. ').replace(/\s+/g, ' ').trim();
    const first = re => s.match(re)?.[0]?.trim() || null;
    // Limit negation to the local assertion, not the entire listing.
    function asserted(re) {
      for (const m of s.matchAll(re)) {
        const before = s.slice(Math.max(0, m.index - 70), m.index)
          .split(/[.!?,;]|\b(?:but|however|except|though)\b/i).pop();
        const after = s.slice(m.index + m[0].length, m.index + m[0].length + 48);
        if (/\b(?:no|not|never|without|zero|isn't|wasn't|don't|doesn't|free (?:of|from)|removed|disabled|cleared|unlocked|off)\b(?:[\s:/-]+(?!charger\b|but\b|however\b)[\w'-]+){0,4}[\s:/-]*$/i.test(before)) continue;
        if (/^[\s:-]*(?:(?:has been|is|was|are|already|fully|successfully)\s+)*(?:no\b|none\b|not (?:required|needed|present|enabled|active|set|enrolled|locked|an issue)|free\b|off\b|removed\b|cleared\b|disabled\b|unlocked\b|absent\b|resolved\b|fixed\b|repaired\b|signed out|turned off|logged out)/i.test(after)) continue;
        return m[0];
      }
      return null;
    }

    const mac = first(/\bmac\s?book(?:\s*(?:air|pro))?\b/i);
    const year = first(/\b20(?:0[6-9]|[12]\d)\b/);
    const size = s.match(/\b(1[1-8](?:\.\d)?)\s*-?\s*(?:["″”]|inch(?:es)?\b|in\b)/i)?.[1];
    const pc = first(/\b(?:(?:lenovo|dell|hp|acer|asus|microsoft|razer|msi|samsung)\s+)?(?:thinkpad|thinkbook|ideapad(?: slim)?|yoga(?: slim)?|legion(?: slim)?|latitude|inspiron|precision|vostro|xps|elitebook|probook|zbook(?: firefly| studio)?|envy|spectre|pavilion|victus|omen|surface (?:laptop(?: go| studio)?|book|pro|go)|zenbook|vivobook|rog (?:zephyrus|strix)|tuf(?: gaming)?|aspire|swift|nitro|predator helios|blade|galaxy book|chromebook|framework laptop|alienware)(?:[ -](?:x360\s+)?(?![im][3579]\b|\d+\s*(?:gb|tb)\b)[a-z]{0,4}\d{1,5}[a-z]{0,4}\b)?(?:\s+(?:gen\s*\d+|g\d{1,2}|carbon|yoga|plus|pro|\d{4}[a-z]?|[a-z]{1,4}\d{2,4}[a-z]{1,4})\b){0,2}/i)
      || first(/\b(?:dell|hp|asus|acer|msi|lenovo)\s+(?:[a-z]{1,4}\d{2,4}[a-z]*|\d{2}-[a-z]+\d+[a-z0-9]*)\b/i);
    const model = mac ? [mac, size && size + '"', year || first(/\bA\d{4}\b/i)].filter(Boolean).join(' ') : pc;
    const chip = first(/\b(?:apple\s+)?m[1-9](?:\s+(?:pro|max|ultra))?\b/i)
      || first(/\b(?:intel\s+)?(?:core\s+)?(?:i[3579][ -]?\d{3,5}[a-z]{0,3}\d?\w*|(?:ultra\s+)?[3579][ -]\d{3,4}[a-z]{1,3}|(?:celeron|pentium|processor)\s+[a-z]?\d{3,5}[a-z]?|N\d{3})\b/i)
      || first(/\b(?:AMD\s+)?(?:ryzen\s+(?:AI\s+)?[3579]\s+(?:pro\s+|HX\s+)?\d{3,5}[a-z]{0,4}|(?:ryzen\s+)?\d{4}(?:U|H|HS|HX)|snapdragon X(?: elite| plus)?(?: X1[EP]-[\d-]+)?)\b/i);

    let ram = null, storage = null;
    const pair = s.match(/\b(4|8|12|16|18|24|32|36|48|64|96|128)\s*(?:gb?)?\s*\/\s*(64|128|256|500|512|1024|[1248]\s*tb)(?:\s*gb)?\b/i);
    if (pair) {
      ram = pair[1] + ' GB';
      storage = /tb/i.test(pair[2]) ? parseInt(pair[2], 10) + ' TB' : pair[2] + ' GB';
    }
    for (const m of s.matchAll(/\b(\d{1,4}(?:[.,]\d{1,3})?)\s*(GB|TB|G|T)\b/gi)) {
      const before = s.slice(Math.max(0, m.index - 30), m.index);
      const after = s.slice(m.index + m[0].length, m.index + m[0].length + 36);
      if (/^\s*(?:vram|graphics|gddr|gpu|video memory)/i.test(after) || /(?:vram|rtx\s*\d+|gtx\s*\d+)\s*[:=-]?\s*$/i.test(before)) continue;
      const n = Number(m[1].replace(',', ''));
      const tb = /^t/i.test(m[2]);
      const cap = n + (tb ? ' TB' : ' GB');
      const drive = after.match(/^[\s-]*(?:of\s+)?((?:PCIe\s+)?(?:NVMe\s*)?(?:SSD|HDD|eMMC|NVMe|hard drive|flash storage)|storage)\b/i)?.[1];
      const memory = /^\s*(?:of\s+)?(?:unified|ram|(?:lp)?ddr\d?|memory)\b/i.test(after);
      if (!memory && (tb || drive || /(?:ssd|hdd|storage|nvme)\s*[:=-]?\s*$/i.test(before) || (n >= 64 && !/(?:ram|memory)\s*[:=-]?\s*$/i.test(before)))) {
        storage ||= cap + (drive && !/^storage$/i.test(drive) ? ' ' + drive : '');
      } else if (n >= 2 && n <= 256) ram ||= cap;
    }

    const cycles = s.match(/\b(\d{1,4})\s*(?:charge |battery )?cycles?\b|\bcycle(?:s| count)?\s*[:=-]?\s*(\d{1,4})\b/i);
    const health = s.match(/(?:battery(?: health| capacity)?|maximum capacity|health|capacity)\s*(?:is|at|:|-|=)?\s*(100|\d{1,2})\s*%|\b(100|\d{1,2})\s*%\s*(?:battery|health|capacity)/i);
    const runtime = s.match(/(?:battery(?: life)?|lasts?|holds? (?:a )?charge|runs?)\s*(?:is|for|of|:|-|lasts?)?\s*(?:only |around |about |~|up to )?(an?|one|\d+(?:\.\d+)?(?:\s*-\s*\d+)?)\s*(hours?|hrs?|h|minutes?|mins?)\b|\b(\d+(?:\.\d+)?)\s*(hours?|hrs?|h|minutes?|mins?)\s*(?:of )?battery\b/i);
    const short = runtime && (parseFloat(runtime[1] || runtime[3]) || 1) * (/^m/i.test(runtime[2] || runtime[4]) ? 1 : 60) <= 120;
    const badBattery = asserted(/\b(?:service (?:battery|recommended)|(?:bad|weak|dead|poor|failing|faulty|worn(?: out)?) battery|battery (?:is )?(?:bad|weak|dead|poor|faulty|failing|needs (?:service|replacement|replacing)|drains (?:fast|quickly))|only (?:works|runs) (?:when )?plugged in)\b/gi)
      || first(/\b(?:(?:won't|can't|doesn't|will not|does not) hold (?:a )?charge|no battery(?: installed)?(?! (?:issues?|problems?|wear|damage|swelling))|needs (?:a )?(?:new )?battery)\b/i);
    const swollen = asserted(/\b(?:(?:swollen|bulging|puffy) battery|battery (?:is )?(?:swollen|bulging|swelling))\b/gi);
    const pct = health && Number(health[1] ?? health[2]);
    const count = cycles && Number(cycles[1] ?? cycles[2]);
    const battery = [swollen || badBattery, health && pct + '%', cycles && count + ' cycles', runtime && `${/^(an?|one)$/i.test(runtime[1]) ? 1 : runtime[1] || runtime[3]} ${runtime[2] || runtime[4]} runtime`].filter(Boolean).join(', ')
      || first(/\b(?:(?:good|great|excellent|new|replaced|healthy|original) battery|battery (?:is |condition: ?)?(?:normal|good|great|excellent|new|replaced|healthy))\b/i);
    const absent = first(/\b(?:(?:no|without|missing|lost|doesn't (?:come with|include)|does not (?:come with|include)|not including) (?:a |the |any )?(?:power adapter|charger|charging cable|power cord)(?! (?:issues?|problems?|damage))|(?:charger|power adapter|power cord) (?:is )?(?:missing|not included|not supplied|sold separately|extra|lost)|laptop only)\b/i);
    const included = first(/\b(?:(?:with|w\/|includes?|included|comes with|plus|and|have|has)\s*(?:a |an |the )?(?:(?:original|official|apple|oem|usb-c|magsafe|\d+\s*w|power|generic|aftermarket) )*(?:charger|adapter|power cord)|(?:charger|power adapter|power cord)\s*(?:is |: ?)?(?:included|provided|comes with it|yes)|(?:original|oem|apple|\d+\s*w) charger)\b/i);
    const charger = absent ? 'Not included' : included ? 'Included' : null;

    const flags = [], questions = [];
    const flag = (title, detail, severity = 'warn') => flags.push({title, detail, severity});
    const locked = asserted(/\b(?:mdm|remote[ -]management|autopilot|intune|(?:company|school|organization|corporate)[ -](?:managed|locked|enrolled)|(?:icloud|activation|bios|firmware|password|account|apple id|admin)[ -]?(?:lock(?:ed)?|password)|locked (?:to|out)|(?:icloud|activation|bios|firmware) is locked|managed by (?:an? |my |the )?(?:company|school|organization|employer)|(?:icloud|activation lock|mdm) bypass(?:ed)?|find my (?:mac |device )?(?:is )?(?:on|enabled)|forgot(?:ten)? (?:the )?(?:password|passcode)|bitlocker (?:locked|recovery))\b/gi)
      || first(/\b(?:can't|cannot|unable to|won't) (?:remove|disable|bypass|turn off) (?:the )?(?:mdm|lock|icloud|find my|remote management)\b/i);
    const deposit = asserted(/\b(?:deposits?|down payment|advance payment|prepayment|prepay|(?:pay(?:ment)?|money|cash|venmo|zelle) (?:up[ -]?front|in advance|before (?:pickup|meeting|viewing))|(?:send )?\$\d+ (?:to|for) (?:hold|reserve)|reservation fee)\b/gi);
    const damage = asserted(/\b(?:crack(?:ed|s)?|dent(?:ed|s)?|broken|flicker(?:s|ing)?|dead pixels?|liquid damage|water damage|(?:water|coffee|liquid) spill|overheat(?:s|ing)?|missing keys?|sticky keys?|screen lines|hinge damage|faulty|(?:keyboard|trackpad|screen|ports?) (?:doesn't work|not working))\b/gi);
    const parts = asserted(/\b(?:for parts|parts only|as[ -]is|untested|not working|dead laptop|bricked|won't (?:boot|start|turn on)|doesn't (?:boot|start|turn on))\b/gi) || first(/\bno (?:power|boot|display|post)\b/i);
    const restricted = first(/\b(?:no (?:testing|tests|inspection|pickup|meetups?)|(?:shipping|delivery|ship) only|can't test|cannot test|won't allow testing)\b/i);
    if (locked) flag('Possible lock or management', 'Ask for removal by the owner or organization. Check online setup after a reset before paying.', 'stop');
    if (deposit) flag('Advance payment', 'Do not send a deposit. Pay only after inspecting the laptop in person.', 'stop');
    if (swollen) flag('Possible swollen battery', 'Do not power on or charge it. Have a professional inspect it.', 'stop');
    if (restricted) flag('Inspection may be restricted', 'Skip the purchase if you cannot inspect it before payment.', 'stop');
    if (parts) flag('Condition uncertain', `Seller says “${parts}”. Treat it as a repair purchase until tested.`);
    if (damage) flag('Possible damage', `Listing mentions “${damage}”. Ask for close-ups and assess repair costs.`);
    if (!swollen && (badBattery || short || (pct !== null && pct < 80) || count >= 800)) flag('Battery wear possible', 'Check full-charge capacity and unplugged runtime. Allow for a possible replacement.');
    if (absent) flag('Charger not included', 'Budget for a compatible charger and arrange a way to test charging.');
    if (asserted(/\b(?:passed (?:all )?(?:tests|diagnostics)|diagnostics? (?:passed|clean|clear|ran|done)|ran (?:live |apple )?diagnostics|fully tested|tested (?:and )?working|all tests passed)\b/gi)) flag('Seller-reported tests', 'These results are not independently verified. Repeat the checks in person.');

    const missing = [];
    if (!model || (mac && !year && !chip) || /^(?:thinkpad|latitude|inspiron|chromebook)$/i.test(model)) missing.push('model and year');
    if (!chip) missing.push('exact processor');
    if (!ram) missing.push('RAM');
    if (!storage) missing.push('storage capacity');
    if (locked) questions.push('Can you remove all locks and management and show online setup after a reset?');
    if (deposit || restricted) questions.push('Can we meet for inspection and payment in person with no deposit?');
    if (swollen) questions.push('Has a technician inspected and replaced the swollen battery?');
    if (missing.length) questions.push(`Could you confirm the ${missing.length < 2 ? missing[0] : missing.slice(0, -1).join(', ') + ' and ' + missing.at(-1)}?`);
    if (parts || damage) questions.push('Could you share close-ups and tell me what needs repair?');
    if (!swollen && !health && !cycles && !/no battery/i.test(badBattery || '')) questions.push(mac ? 'Could you share the battery health and cycle count?' : 'Could you share the battery report with design and full-charge capacity?');
    if (!charger) questions.push('Is a compatible charger included?');
    if (absent && !swollen) questions.push('Can we arrange a compatible charger to test it at pickup?');
    if (!swollen && !restricted && !locked && !deposit && !absent) questions.push('Could I test it and check for account or management locks before paying?');
    const message = `Hi! I'm interested in ${model ? 'the ' + model : 'your laptop'}. ${questions.slice(0, 3).join(' ')} Thanks!`;

    let price = null;
    for (const m of s.matchAll(/(?:\$\s*|\b(?:USD|price|asking|selling for)\s*[:=-]?\s*\$?\s*)(\d[\d,]*(?:\.\d{1,2})?)|\b(\d[\d,]*(?:\.\d{1,2})?)\s*(?:USD|dollars?|bucks)\b/gi)) {
      const before = s.slice(Math.max(0, m.index - 35), m.index);
      const after = s.slice(m.index + m[0].length, m.index + m[0].length + 40);
      if (/(?:deposit|down payment|originally|paid|retail|was|msrp|shipping)\s*(?:of|is|:)?\s*$/i.test(before) || /^\s*(?:deposit|down payment|to hold|shipping|per month|\/mo)\b/i.test(after)) continue;
      price = Number((m[1] || m[2]).replace(/,/g, ''));
      break;
    }
    const specs = [['Model', model], ['Chip', chip], ['RAM', ram], ['Storage', storage], ['Battery', battery], ['Charger', charger]].map(([label, value]) => ({label, value: value || null}));
    return {specs, flags, questions, message, price, missingCharger: Boolean(absent)};
  }
  // Work in cents. A missing accessory with no estimate is not a free accessory.
  function estimate({price, repairs, comparison}, missingCharger) {
    const blank = v => v == null || v === '';
    const cents = v => Math.round(Number(v) * 100);
    const pending = missingCharger && blank(repairs);
    const invalid = v => !blank(v) && (Number(v) < 0 || !Number.isSafeInteger(cents(v)));
    if (invalid(price) || invalid(repairs)) return {error: 'Check amounts'};
    if (blank(price)) return {error: 'Add a price'};
    const total = cents(price) + (blank(repairs) ? 0 : cents(repairs));
    if (!Number.isSafeInteger(total)) return {error: 'Check amounts'};
    const difference = pending || blank(comparison) || invalid(comparison) ? null : (total - cents(comparison)) / 100;
    return {amount: total / 100, pending, difference};
  }
  analyze.estimate = estimate;
  root.analyze = analyze;
  if (typeof module !== 'undefined' && module.exports) module.exports = analyze;
})(globalThis);
