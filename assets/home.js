/* ================================================================
   HOME PAGE — pipeline playground + stack explorer
   Needs script.js first (uses window.AO_LOGOS for the tool logos).
================================================================ */

/* ── Pipeline playground: "Try to break my pipeline" ──
   Visitors slip one bad record into a batch of order changes and
   watch which check stops it. Modelled on StreamShop CDC; counts
   and timings are illustrative, not live data. Nothing runs until
   the visitor sends a batch. */
(function initPlayground() {
  var root = document.getElementById('playground');
  if (!root) return;

  var STAGES = [
    { name: 'Capture', tool: 'Debezium', logo: 'debezium' },
    { name: 'Stream', tool: 'Redpanda', logo: 'redpanda' },
    { name: 'Load', tool: 'ClickHouse', logo: 'clickhouse' },
    { name: 'Model', tool: 'dbt', logo: 'dbt' },
    { name: 'Serve', tool: 'Dashboard', icon: '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><rect x="3" y="10" width="3" height="7" rx="1"/><rect x="8.5" y="6" width="3" height="11" rx="1"/><rect x="14" y="3" width="3" height="14" rx="1"/></svg>' }
  ];
  var LOAD = 2, MODEL = 3, LAST = STAGES.length - 1;
  var TESTS = 8;

  /* Each record is a list of [field, value, isTheProblem]. */
  var FAULTS = [
    {
      id: 'null', chip: 'Missing customer', at: MODEL, kind: 'catch', tag: 'not_null test failed',
      record: [['op', '"c"'], ['order_id', '10482'], ['customer_id', 'null', 1], ['amount', '42.50'], ['status', '"paid"']],
      lines: [['dbt', 'FAIL 1 not_null_stg_orders_customer_id', 'fail'], ['dbt', '1 row moved to orders_quarantine', 'warn']],
      result: 'Caught at Model. A dbt not_null test flagged the order with no customer and moved it to quarantine. The other {good} rows reached the dashboard.'
    },
    {
      id: 'neg', chip: 'Negative amount', at: MODEL, kind: 'catch', tag: 'accepted_range test failed',
      record: [['op', '"c"'], ['order_id', '10483'], ['customer_id', '3317'], ['amount', '-42.50', 1], ['status', '"paid"']],
      lines: [['dbt', 'FAIL 1 accepted_range_fct_orders_amount', 'fail'], ['dbt', '1 row moved to orders_quarantine', 'warn']],
      result: 'Caught at Model. A range test says an order amount can\u2019t be below zero, so the row went to quarantine instead of into revenue.'
    },
    {
      id: 'status', chip: 'Typo in status', at: MODEL, kind: 'catch', tag: 'accepted_values test failed',
      record: [['op', '"u"'], ['order_id', '10477'], ['customer_id', '2291'], ['amount', '18.00'], ['status', '"shipd"', 1]],
      lines: [['dbt', 'FAIL 1 accepted_values_stg_orders_status', 'fail'], ['dbt', '1 row moved to orders_quarantine', 'warn']],
      result: 'Caught at Model. \u201Cshipd\u201D isn\u2019t an allowed status, so the typo never turns up as a new category on a chart.'
    },
    {
      id: 'text', chip: 'Amount as text', at: LOAD, kind: 'catch', tag: 'type check failed',
      record: [['op', '"c"'], ['order_id', '10484'], ['customer_id', '4120'], ['amount', '"42,50"', 1], ['status', '"paid"']],
      lines: [['sink', 'amount "42,50" is not a number', 'fail'], ['sink', '1 row sent to the orders.dlq topic', 'warn']],
      result: 'Caught at Load. The sink couldn\u2019t read \u201C42,50\u201D as a number, so it parked the row on a dead-letter topic instead of guessing.'
    },
    {
      id: 'replay', chip: 'Replayed event', at: MODEL, kind: 'merge', tag: 'duplicate dropped',
      record: [['op', '"u"'], ['order_id', '10482'], ['lsn', '"0/16B3D48"', 1], ['amount', '42.50'], ['status', '"paid"']],
      lines: [['dbt', 'order 10482 seen twice, same LSN', 'warn'], ['dbt', 'kept one row, dropped the replay', 'ok']],
      result: 'Handled at Model. Debezium can resend an event after a restart, so the model keeps one row per order and log position. Revenue isn\u2019t counted twice.'
    },
    {
      id: 'clean', chip: 'Clean batch', clean: true,
      record: [['op', '"c"'], ['order_id', '10485'], ['customer_id', '1876'], ['amount', '64.99'], ['status', '"paid"']],
      result: 'All {tests} tests passed and {good} rows reached the dashboard. Now try a bad record.'
    }
  ];
  var FAULT_COUNT = FAULTS.filter(function (f) { return !f.clean; }).length;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SEG = reduced ? 700 : 560;   // time for a record to move between two stages
  var GAP = 190;     // time between records leaving Capture
  var PACKETS = 10;
  var BAD = 1;       // which packet carries the bad record

  var track = root.querySelector('.pg-track');
  var nodesEl = root.querySelector('.pg-nodes');
  var tray = root.querySelector('.pg-tray');
  var layer = root.querySelector('.pg-packets');
  var chipsEl = root.querySelector('.pg-chips');
  var recordEl = root.querySelector('.pg-record');
  var runBtn = root.querySelector('.pg-run');
  var runLabel = runBtn.querySelector('span');
  var triedEl = root.querySelector('.pg-tried');
  var totalEl = root.querySelector('.pg-total');
  var detailEl = root.querySelector('.pg-detail');
  var logEl = root.querySelector('.pg-log');

  var current = FAULTS[0], nodes = [], chips = [], timers = [], anims = [];
  var running = false, tried = {}, ambient = null, visible = true, played = false;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function fmt(n) { return n.toLocaleString('en-GB'); }
  function fill(s, v) { return s.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; }); }
  function say(text, tone) {
    detailEl.textContent = text;
    detailEl.className = 'pg-detail' + (tone ? ' is-' + tone : '');
  }

  /* ── Log ── */
  function clock() {
    var d = new Date();
    return [d.getHours(), d.getMinutes(), d.getSeconds()].map(function (x) { return (x < 10 ? '0' : '') + x; }).join(':');
  }
  function log(src, msg, tone) {
    var li = el('li', tone ? 'is-' + tone : null);
    li.appendChild(el('span', 'pg-log-t', clock()));
    li.appendChild(el('span', 'pg-log-s', src));
    li.appendChild(el('span', 'pg-log-m', msg));
    logEl.appendChild(li);
    while (logEl.children.length > 14) logEl.removeChild(logEl.firstChild);
  }

  /* ── Stages ── */
  STAGES.forEach(function (s) {
    var li = el('li', 'pg-n');
    li.title = s.name + ': ' + s.tool;
    var box = el('span', 'pg-box');
    var logo = s.logo && window.AO_LOGOS && window.AO_LOGOS.make(s.logo);
    if (logo) box.appendChild(logo);
    else if (s.icon) box.innerHTML = s.icon;
    else box.appendChild(el('span', 'pg-mono', s.tool.slice(0, 2)));
    li.appendChild(box);
    li.appendChild(el('span', 'pg-n-name', s.name));
    li.appendChild(el('span', 'pg-n-tool', s.tool));
    nodesEl.appendChild(li);
    nodes.push({ li: li, box: box });
  });
  function mark(i, state) {
    var li = nodes[i].li;
    li.classList.remove('is-hit', 'is-done', 'is-catch', 'is-merge');
    if (state) li.classList.add('is-' + state);
  }

  /* ── Record picker ── */
  function showRecord(f) {
    recordEl.textContent = '';
    recordEl.appendChild(document.createTextNode('{ '));
    f.record.forEach(function (pair, i) {
      var part = el(pair[2] ? 'mark' : 'span', null, '"' + pair[0] + '": ' + pair[1]);
      recordEl.appendChild(part);
      if (i < f.record.length - 1) recordEl.appendChild(document.createTextNode(', '));
    });
    recordEl.appendChild(document.createTextNode(' }'));
    recordEl.classList.toggle('is-clean', !!f.clean);
  }
  function choose(f) {
    current = f;
    chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.id === f.id)); });
    showRecord(f);
    if (!running) runLabel.textContent = f.clean ? 'Send a clean batch' : 'Send the batch';
  }
  FAULTS.forEach(function (f) {
    var b = el('button', 'pg-chip' + (f.clean ? ' is-clean' : ''), f.chip);
    b.type = 'button';
    b.dataset.id = f.id;
    b.addEventListener('click', function () { choose(f); });
    chipsEl.appendChild(b);
    chips.push(b);
  });

  /* ── Moving records ── */
  function geom() {
    var t = track.getBoundingClientRect();
    var xs = nodes.map(function (n) { var b = n.box.getBoundingClientRect(); return b.left + b.width / 2 - t.left; });
    var b0 = nodes[0].box.getBoundingClientRect();
    var tr = tray.getBoundingClientRect();
    return { xs: xs, y: b0.top + b0.height / 2 - t.top, ty: tr.top + tr.height / 2 - t.top, w: t.width };
  }
  function animate(dot, frames, dur, keep) {
    if (!dot.animate) { dot.style.transform = frames[frames.length - 1].transform; return; }
    var a = dot.animate(frames, { duration: dur, easing: 'linear', fill: 'forwards' });
    anims.push(a);
    if (!keep) a.onfinish = function () { if (dot.parentNode) dot.parentNode.removeChild(dot); };
  }
  function tx(x, y) { return 'translate(' + x + 'px,' + (y || 0) + 'px)'; }

  function sendDot(cls, dur) {
    if (reduced) return;
    var g = geom();
    var d = el('span', 'pg-dot ' + cls);
    d.style.top = g.y + 'px';
    layer.appendChild(d);
    animate(d, [{ transform: tx(g.xs[0]) }, { transform: tx(g.xs[LAST]) }], dur);
  }
  function sendBad(f) {
    var g = geom();
    var d = el('span', 'pg-dot is-bad');
    d.style.top = g.y + 'px';
    layer.appendChild(d);
    var x = g.xs[f.at], travel = f.at * SEG;
    if (f.kind === 'merge') {
      animate(d, [{ transform: tx(g.xs[0]) }, { transform: tx(x), offset: travel / (travel + 380) }, { transform: tx(x) + ' scale(0)', opacity: 0 }], travel + 380, true);
    } else {
      animate(d, [{ transform: tx(g.xs[0]) }, { transform: tx(x), offset: travel / (travel + 480) }, { transform: tx(x, g.ty - g.y) }], travel + 480, true);
    }
  }
  function tag(f) {
    var g = geom();
    var t = el('span', 'pg-tag' + (f.kind === 'merge' ? ' is-merge' : ''), f.tag);
    if (f.kind === 'merge') {
      t.style.left = '0.75rem';
    } else if (g.xs[f.at] > g.w / 2) {
      t.style.right = (g.w - g.xs[f.at] + 14) + 'px';
    } else {
      t.style.left = (g.xs[f.at] + 14) + 'px';
    }
    tray.appendChild(t);
    tray.classList.add('has-tag');
  }

  /* With reduced motion the bad record simply appears where it was stopped. */
  function placeBad(f) {
    if (f.kind === 'merge') return;
    var g = geom();
    var d = el('span', 'pg-dot is-bad');
    d.style.top = g.y + 'px';
    d.style.transform = tx(g.xs[f.at], g.ty - g.y);
    layer.appendChild(d);
  }

  /* Quiet trickle before the first run, so the pipe looks alive
     without claiming any result. */
  function startAmbient() {
    if (reduced || ambient || played) return;
    ambient = setInterval(function () {
      if (visible && !document.hidden) sendDot('is-ambient', LAST * SEG * 1.7);
    }, 900);
  }
  function stopAmbient() { clearInterval(ambient); ambient = null; }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(root);
  }

  /* ── A run ── */
  function reset() {
    timers.forEach(clearTimeout); timers = [];
    anims.forEach(function (a) { a.cancel(); }); anims = [];
    layer.textContent = '';
    Array.prototype.slice.call(tray.querySelectorAll('.pg-tag')).forEach(function (t) { t.remove(); });
    tray.classList.remove('has-tag');
    nodes.forEach(function (n, i) { mark(i, null); });
    root.classList.remove('is-failed', 'is-passed', 'is-handled');
  }

  function run() {
    if (running) return;
    var f = current;
    running = true; played = true;
    stopAmbient(); reset();
    runBtn.disabled = true;
    runLabel.textContent = 'Running';
    root.classList.add('is-running');

    var total = 1100 + Math.floor(Math.random() * 1800);
    var good = f.clean ? total : total - 1;
    var events = [];
    function at(t, fn) { events.push({ t: t, fn: fn }); }
    var first = function (k) { return k * SEG; };
    var lastPass = function (k) { return (PACKETS - 1) * GAP + k * SEG; };
    var badAt = f.clean ? -1 : BAD * GAP + f.at * SEG;

    at(0, function () {
      say(f.clean ? 'Sending a clean batch of ' + fmt(total) + ' order changes\u2026' : 'Sending ' + fmt(total) + ' order changes with your bad record hidden inside\u2026');
      log('run', 'batch of ' + fmt(total) + ' order changes', 'muted');
    });

    for (var i = 0; i < PACKETS; i++) (function (i) {
      at(i * GAP, function () {
        if (i === BAD && !f.clean) sendBad(f);
        else sendDot('', LAST * SEG);
      });
    })(i);

    STAGES.forEach(function (s, k) {
      at(first(k), function () {
        mark(k, 'hit');
        if (k === 0) log('debezium', 'captured ' + fmt(total) + ' changes on public.orders');
        if (k === 1) log('redpanda', 'orders.cdc received them in order');
        if (k === LOAD) log('sink', 'writing rows to ClickHouse raw.orders');
        if (k === MODEL) log('dbt', 'building models and ' + TESTS + ' tests');
      });
      at(lastPass(k) + SEG * 0.35, function () {
        if (!f.clean && f.at === k) return;
        mark(k, 'done');
        if (k === MODEL) {
          if (!f.clean && f.kind === 'catch' && f.at === MODEL) log('dbt', (TESTS - 1) + ' tests passed, 1 failed', 'warn');
          else log('dbt', 'PASS ' + TESTS + ' of ' + TESTS + ' tests', 'ok');
        }
        if (k === LAST) log('serve', 'dashboard refreshed with ' + fmt(good) + ' rows', 'ok');
      });
    });

    if (!f.clean) {
      at(badAt, function () {
        if (reduced) placeBad(f);
        mark(f.at, f.kind === 'merge' ? 'merge' : 'catch');
        f.lines.forEach(function (l) { log(l[0], l[1], l[2]); });
      });
      at(badAt + (reduced ? 0 : (f.kind === 'merge' ? 380 : 480)), function () { tag(f); });
    }

    at(lastPass(LAST) + SEG * 0.6, function () {
      if (!f.clean) {
        tried[f.id] = true;
        chips.forEach(function (c) { if (tried[c.dataset.id]) c.classList.add('is-tried'); });
      }
      var n = Object.keys(tried).length;
      triedEl.textContent = n;
      var text = fill(f.result, { good: fmt(good), tests: TESTS });
      if (!f.clean && n === FAULT_COUNT) text += ' That\u2019s all ' + FAULT_COUNT + ' faults, and none of them reached the dashboard.';
      else if (!f.clean) text += ' Try another fault.';
      say(text, f.clean ? 'ok' : (f.kind === 'merge' ? 'warn' : 'fail'));
      root.classList.remove('is-running');
      root.classList.add(f.clean ? 'is-passed' : (f.kind === 'merge' ? 'is-handled' : 'is-failed'));
      running = false;
      runBtn.disabled = false;
      runLabel.textContent = current.clean ? 'Send another clean batch' : 'Send another batch';
      if (!current.clean && !tried[current.id]) runLabel.textContent = 'Send the batch';
    });

    events.sort(function (a, b) { return a.t - b.t; });
    events.forEach(function (e) { timers.push(setTimeout(e.fn, e.t)); });
  }

  if (totalEl) totalEl.textContent = FAULT_COUNT;
  runBtn.addEventListener('click', run);
  choose(FAULTS[0]);
  say('Pick a bad record above, then send the batch. See if you can get it onto the dashboard.');
  log('dbt', TESTS + ' tests ready: not_null, unique, accepted_values, accepted_range', 'muted');
  log('run', 'waiting for a batch', 'muted');
  runBtn.disabled = false;
  root.classList.add('is-ready');
  setTimeout(startAmbient, 1400);
})();

/* ── Stack explorer ──
   A wall of tool logos; picking one shows what it is used for and
   which projects on this site use it. */
(function initStackExplorer() {
  var root = document.getElementById('stackExplorer');
  if (!root) return;

  var PROJECTS = {
    'tfl-lakehouse': 'TfL Real-Time Lakehouse',
    'london-housing': 'London Housing Analytics',
    'streamshop-cdc': 'StreamShop CDC',
    'air-quality-lakehouse': 'London Air Quality Lakehouse',
    'f1-raceops': 'F1 RaceOps Warehouse',
    'premier-league-warehouse': 'Premier League Warehouse',
    'mini-lake': 'Mini Lake',
    'deep-stock-insights': 'Deep Stock Insights',
    'lstm-prediction': 'LSTM Stock Forecasting',
    'ai-trading-agent': 'AI Trading Agent'
  };
  var CLIENT = 'Used on freelance client work, so there is no public repo to link.';
  var TOOLS = [
    { name: 'Python', logo: 'python', role: 'The language behind every ingestion job, sink and model on this site.', all: true, uses: ['london-housing', 'tfl-lakehouse', 'streamshop-cdc', 'air-quality-lakehouse', 'ai-trading-agent'] },
    { name: 'SQL', logo: 'sql', role: 'Modelling, testing and tuning queries in every warehouse I build.', uses: ['london-housing', 'f1-raceops', 'premier-league-warehouse', 'mini-lake'] },
    { name: 'dbt', logo: 'dbt', role: 'Staging-to-mart models with tests, so transformations are reviewed like code.', uses: ['london-housing', 'tfl-lakehouse', 'streamshop-cdc', 'air-quality-lakehouse', 'f1-raceops', 'premier-league-warehouse', 'mini-lake'] },
    { name: 'Airflow', logo: 'apacheairflow', role: 'Schedules ingestion and keeps each run observable.', uses: ['tfl-lakehouse', 'air-quality-lakehouse'] },
    { name: 'DuckDB', logo: 'duckdb', role: 'Fast local analytics straight over Parquet files.', uses: ['tfl-lakehouse', 'mini-lake'] },
    { name: 'PostgreSQL', logo: 'postgresql', role: 'Source database for change data capture, and a serving layer.', uses: ['london-housing', 'streamshop-cdc', 'air-quality-lakehouse'] },
    { name: 'BigQuery', logo: 'googlebigquery', role: 'Cloud warehouse for dimensional marts and incremental models.', uses: ['premier-league-warehouse'] },
    { name: 'ClickHouse', logo: 'clickhouse', role: 'Column store for query-ready facts from streamed changes.', uses: ['streamshop-cdc'] },
    { name: 'Redpanda', logo: 'redpanda', role: 'Kafka-compatible broker that holds change events in order.', uses: ['streamshop-cdc'] },
    { name: 'Debezium', logo: 'debezium', role: 'Captures row-level changes from Postgres as events.', uses: ['streamshop-cdc'] },
    { name: 'Great Expectations', logo: 'greatexpectations', role: 'Validates every batch before it is trusted.', uses: ['tfl-lakehouse'] },
    { name: 'GitHub Actions', logo: 'githubactions', role: 'CI that runs dbt builds and tests on every push.', uses: ['london-housing', 'f1-raceops', 'premier-league-warehouse', 'mini-lake'] },
    { name: 'Docker', logo: 'docker', role: 'Packages services so a stack runs the same anywhere.', uses: ['london-housing', 'ai-trading-agent'] },
    { name: 'AWS', logo: 'amazonwebservices', role: 'S3, IAM, EC2 and RDS on freelance and Somalis in Tech work.', note: 'Used on client and community work, so there is no public repo to link.' },
    { name: 'Snowflake', logo: 'snowflake', role: 'Cloud warehouse on client data platforms.', note: CLIENT },
    { name: 'Terraform', logo: 'terraform', role: 'Infrastructure defined as code for client platforms.', note: CLIENT },
    { name: 'Power BI', logo: 'powerbi', role: 'KPI dashboards at HQ Analytics that replaced 16 hours of manual reporting a month.', note: 'Used at work, so there is no public repo to link.' },
    { name: 'Tableau', logo: 'tableau', role: 'Engagement dashboards at Somalis in Tech, alongside ThoughtSpot.', note: 'Used at work, so there is no public repo to link.' },
    { name: 'FastAPI', logo: 'fastapi', role: 'APIs that serve model predictions.', uses: ['deep-stock-insights', 'ai-trading-agent'] },
    { name: 'TensorFlow', logo: 'tensorflow', role: 'Deep learning models for time-series forecasting.', uses: ['deep-stock-insights', 'lstm-prediction'] },
    { name: 'PyTorch', logo: 'pytorch', role: 'Model training for the trading agent.', uses: ['ai-trading-agent'] }
  ];

  var grid = root.querySelector('.sx-grid');
  var panel = root.querySelector('.sx-panel');
  var tiles = [];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function mark(t, big) {
    var logo = t.logo && window.AO_LOGOS && window.AO_LOGOS.make(t.logo);
    var m = logo || el('span', 'sx-mono', t.mono || t.name.slice(0, 2));
    return m;
  }

  function show(i) {
    var t = TOOLS[i];
    tiles.forEach(function (b, j) { b.setAttribute('aria-pressed', String(i === j)); });
    panel.textContent = '';
    var head = el('div', 'sx-head');
    head.appendChild(mark(t, true));
    head.appendChild(el('h3', 'sx-name', t.name));
    panel.appendChild(head);
    panel.appendChild(el('p', 'sx-role', t.role));
    if (t.uses) {
      panel.appendChild(el('p', 'sx-count', 'Used in'));
      var ul = el('ul', 'sx-uses');
      t.uses.forEach(function (id) {
        var li = el('li');
        var a = el('a', null, PROJECTS[id]);
        a.href = 'projects.html#' + id;
        li.appendChild(a);
        ul.appendChild(li);
      });
      if (t.all) {
        var more = el('li');
        var all = el('a', null, 'and most other projects');
        all.href = 'projects.html';
        more.appendChild(all);
        ul.appendChild(more);
      }
      panel.appendChild(ul);
    } else {
      panel.appendChild(el('p', 'sx-note', t.note));
    }
  }

  TOOLS.forEach(function (t, i) {
    var li = el('li');
    var b = el('button', 'sx-tile');
    b.type = 'button';
    b.appendChild(mark(t));
    b.appendChild(el('span', 'sx-label', t.name));
    b.addEventListener('click', function () { show(i); });
    b.addEventListener('focus', function () { show(i); });
    b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') show(i); });
    li.appendChild(b);
    grid.appendChild(li);
    tiles.push(b);
  });
  show(2);
})();
