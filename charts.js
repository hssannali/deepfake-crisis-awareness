/* Animated charts. Use <div data-chart="key"></div> anywhere. Edit the numbers below.
   Every figure links to its source. Charts re-play each time they scroll into view. */
(function () {
  const fmt = n => Number(n).toLocaleString('en-US');
  const DRF23 = 'https://digitalrightsfoundation.pk/wp-content/uploads/2024/04/DRFs-Cyber-Harassment-Helpline-Report-2023.pdf';
  const DRF25 = 'https://digitalrightsfoundation.pk/wp-content/uploads/2026/05/2025-Helpline-Annual-Report-1.pdf';
  const SUMSUB = 'https://sumsub.com/identity-fraud-report-2025';

  const C = {
    'drf-years': {
      type: 'cols', title: 'Cases reaching one Pakistani helpline', sub: 'Digital Rights Foundation helpline, cases per year', max: 3500,
      items: [['2023', 1371], ['2024', 3171]],
      note: 'The helpline covers all online harassment, not only deepfakes. In 2023 it logged 155 deepfake cases among its 1,371 complaints.',
      src: ['DRF helpline reports + Dawn', 'https://www.dawn.com/news/1959376']
    },
    'drf-types': {
      type: 'bars', title: 'What people in Pakistan reported', sub: 'New helpline cases, May 2024 to Dec 2025 (5,041 in total)', max: 600,
      items: [['Hacking', 531], ['Image-based abuse and deepfakes', 514]],
      note: 'Fake and abusive images are now almost as common a complaint as hacked accounts.',
      src: ['DRF Helpline Annual Report 2025', DRF25]
    },
    'fraud-line': {
      type: 'line', title: 'Global identity fraud rate', sub: '% of verification attempts that were fraud', unit: '%', ymax: 3,
      items: [['2023', 2.0], ['2024', 2.6], ['2025', 2.2]],
      note: 'The total went slightly down. The attacks got smarter, see the next chart. Data comes from one verification company, so it reflects its own customers.',
      src: ['Sumsub Identity Fraud Report 2025-26', SUMSUB]
    },
    'multistep': {
      type: 'cols', title: 'Multi-step (sophisticated) attacks', sub: '% of all identity fraud', unit: '%', max: 30,
      items: [['2024', 10], ['2025', 28]],
      note: 'Scammers now chain tricks together: a fake face, a fake document and a fake story in one attack.',
      src: ['Sumsub Identity Fraud Report 2025-26', SUMSUB]
    },
    'deeptrace': {
      type: 'donut', value: 96, title: 'Who deepfakes were made to hurt', sub: '2019 study of deepfake videos online',
      label: 'of deepfake videos found were non-consensual sexual content. All of the people in them were women.',
      src: ['Deeptrace via MIT Technology Review', 'https://www.technologyreview.com/2019/10/07/132735/deepfake-porn-deeptrace-legislation-california-election-disinformation/']
    },
    'sumsub-deepfake': {
      type: 'donut', value: 11, title: 'Deepfakes inside identity fraud', sub: 'Global, 2025',
      label: 'of identity-fraud cases involved a deepfake.',
      src: ['Sumsub Identity Fraud Report 2025-26', SUMSUB]
    },
    'uk-deepfake': {
      type: 'donut', value: 94, title: 'Deepfake attacks in the UK', sub: 'Growth in 2025', plus: true,
      label: 'more deepfake attempts than the year before. Almost double.',
      src: ['Sumsub, Nov 2025', 'https://financialit.net/news/fraud-detection/sophisticated-fraud-180-globally-and-uk-deepfake-attacks-double-warns-sumsub']
    }
  };

  const src = s => s ? `<a class="src-chip" href="${s[1]}" target="_blank" rel="noopener">Source: <strong>${s[0]}</strong></a>` : '';
  const head = d => `<figcaption><span class="gx-title">${d.title}</span><span class="gx-sub">${d.sub || ''}</span></figcaption>`;
  const foot = d => (d.note ? `<p class="gx-note">${d.note}</p>` : '') + src(d.src);
  const u = d => d.unit || '';

  const R = {
    cols(d) {
      const cols = d.items.map(([l, v], i) => `<div class="gx-col" style="--h:${(v / d.max) * 100}%;--i:${i}">
        <span class="gx-val"><span class="count" data-to="${v}">${v}</span>${u(d)}</span><span class="gx-colbar"></span><span class="gx-lab">${l}</span></div>`).join('');
      return head(d) + `<div class="gx-cols" role="img" aria-label="${d.title}: ${d.items.map(x => x[0] + ' ' + fmt(x[1]) + u(d)).join(', ')}">${cols}</div>` + foot(d);
    },
    bars(d) {
      const rows = d.items.map(([l, v], i) => `<div class="gx-row" style="--w:${(v / d.max) * 100}%;--i:${i}">
        <span class="gx-lab">${l}</span><span class="gx-val"><span class="count" data-to="${v}">${v}</span>${u(d)}</span><span class="gx-track"><i></i></span></div>`).join('');
      return head(d) + `<div class="gx-bars" role="img" aria-label="${d.title}: ${d.items.map(x => x[0] + ' ' + fmt(x[1])).join(', ')}">${rows}</div>` + foot(d);
    },
    line(d) {
      const W = 600, H = 260, px = 54, py = 28, n = d.items.length;
      const X = i => px + (i * (W - 2 * px)) / (n - 1), Y = v => H - py - (v / d.ymax) * (H - 2 * py);
      const pts = d.items.map(([, v], i) => [X(i), Y(v)]);
      const path = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
      const area = path + ` L${X(n - 1)} ${H - py} L${X(0)} ${H - py} Z`;
      let grid = '';
      for (let g = 0; g <= d.ymax; g++) grid += `<line x1="${px}" x2="${W - px}" y1="${Y(g)}" y2="${Y(g)}" class="gx-grid"/><text x="${px - 10}" y="${Y(g) + 4}" text-anchor="end" class="gx-axis">${g}${u(d)}</text>`;
      const dots = pts.map((p, i) => `<g class="gx-dot" style="--i:${i}"><circle cx="${p[0]}" cy="${p[1]}" r="6"/><text x="${p[0]}" y="${p[1] - 16}" text-anchor="middle" class="gx-pt">${d.items[i][1]}${u(d)}</text></g><text x="${p[0]}" y="${H - 6}" text-anchor="middle" class="gx-axis">${d.items[i][0]}</text>`).join('');
      return head(d) + `<svg class="gx-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${d.title}: ${d.items.map(x => x[0] + ' ' + x[1] + u(d)).join(', ')}">
        <defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
        ${grid}<path d="${area}" class="gx-area" fill="url(#lg)"/><path d="${path}" class="gx-path" pathLength="1"/>${dots}</svg>` + foot(d);
    },
    donut(d) {
      return head(d) + `<div class="gx-donutwrap"><svg class="gx-donut" viewBox="0 0 160 160" role="img" aria-label="${d.value}% ${d.label}">
        <circle class="gx-ring" cx="80" cy="80" r="64" pathLength="100"/><circle class="gx-arc" cx="80" cy="80" r="64" pathLength="100" style="--v:${d.value}" transform="rotate(-90 80 80)"/></svg>
        <div class="gx-center"><span class="count" data-to="${d.value}">${d.value}</span>${d.plus ? '' : ''}<small>%</small></div></div><p class="gx-label">${d.plus ? '+' : ''}${d.value}% ${d.label}</p>` + src(d.src);
    }
  };

  document.querySelectorAll('[data-chart]').forEach(el => {
    const d = C[el.dataset.chart];
    if (!d) return;
    el.classList.add('gx', 'gt-' + d.type);
    el.innerHTML = R[d.type](d);
  });
})();

