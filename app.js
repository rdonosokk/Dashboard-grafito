const REFS = { hf: 30, energia: 2800, efluentes: 1.2, recuperacion: 40, pureza: 99 };

const lotes = [
  { codigo: 'L-001', metodo: 'quimica',  masa: 10, hf: 420,  energia: 28000, efluentes: 16,  recuperado: 800,  pureza: 99.3 },
  { codigo: 'L-002', metodo: 'termica',  masa: 8,  hf: 0,    energia: 27200, efluentes: 2.4, recuperado: 720,  pureza: 99.6 },
  { codigo: 'L-003', metodo: 'alcalina', masa: 12, hf: 60,   energia: 30000, efluentes: 4.8, recuperado: 1680, pureza: 99.8 }
];

function calcIndicadores(l) {
  return {
    hf:           l.hf / l.masa,
    energia:      l.energia / l.masa,
    efluentes:    l.efluentes / l.masa,
    recuperacion: (l.recuperado / (l.masa * 1000)) * 100,
    pureza:       l.pureza
  };
}

function getEstado(ind) {
  let critico = 0, advertencia = 0;
  if (ind.hf > REFS.hf * 1.3)            critico++;    else if (ind.hf > REFS.hf)            advertencia++;
  if (ind.energia > REFS.energia * 1.3)  critico++;    else if (ind.energia > REFS.energia)  advertencia++;
  if (ind.efluentes > REFS.efluentes * 1.3) critico++; else if (ind.efluentes > REFS.efluentes) advertencia++;
  if (ind.recuperacion < REFS.recuperacion * 0.7) critico++; else if (ind.recuperacion < REFS.recuperacion) advertencia++;
  if (critico > 0)    return 'crit';
  if (advertencia > 0) return 'warn';
  return 'ok';
}

function estadoLabel(e) {
  return e === 'crit' ? 'Crítico' : e === 'warn' ? 'Advertencia' : 'Adecuado';
}

function renderCards() {
  const l   = lotes[lotes.length - 1];
  const ind = calcIndicadores(l);
  const defs = [
    { label: 'HF consumido',  val: ind.hf.toFixed(1),        unit: 'kg/t', check: ind.hf <= REFS.hf ? 'ok' : ind.hf <= REFS.hf * 1.3 ? 'warn' : 'crit' },
    { label: 'Energía',       val: Math.round(ind.energia),   unit: 'kWh/t', check: ind.energia <= REFS.energia ? 'ok' : ind.energia <= REFS.energia * 1.3 ? 'warn' : 'crit' },
    { label: 'Efluentes',     val: ind.efluentes.toFixed(2),  unit: 'm³/t', check: ind.efluentes <= REFS.efluentes ? 'ok' : ind.efluentes <= REFS.efluentes * 1.3 ? 'warn' : 'crit' },
    { label: 'Recuperación',  val: ind.recuperacion.toFixed(1), unit: '%', check: ind.recuperacion >= REFS.recuperacion ? 'ok' : ind.recuperacion >= REFS.recuperacion * 0.7 ? 'warn' : 'crit' },
    { label: 'Pureza final',  val: ind.pureza.toFixed(1),     unit: '%', check: ind.pureza >= REFS.pureza ? 'ok' : 'warn' },
    { label: 'Estado lote',   val: estadoLabel(getEstado(ind)), unit: '', check: getEstado(ind) }
  ];
  document.getElementById('cards-resumen').innerHTML = defs.map(d => `
    <div class="card">
      <div class="card-label">${d.label}</div>
      <div class="card-val">${d.val}<span class="card-unit">${d.unit}</span></div>
      <span class="badge ${d.check}">${estadoLabel(d.check)}</span>
    </div>`).join('');
}

function renderHistorial() {
  document.getElementById('tbody-historial').innerHTML = lotes.map(l => {
    const ind = calcIndicadores(l);
    const est = getEstado(ind);
    return `<tr>
      <td>${l.codigo}</td>
      <td>${l.metodo}</td>
      <td>${ind.hf.toFixed(1)}</td>
      <td>${Math.round(ind.energia)}</td>
      <td>${ind.efluentes.toFixed(2)}</td>
      <td>${ind.recuperacion.toFixed(1)}</td>
      <td>${ind.pureza.toFixed(1)}</td>
      <td><span class="badge ${est}">${estadoLabel(est)}</span></td>
    </tr>`;
  }).join('');
}

function renderAlertas() {
  const msgs = [];
  lotes.forEach(l => {
    const ind = calcIndicadores(l);
    if (ind.hf > REFS.hf)
      msgs.push({ tipo: ind.hf > REFS.hf * 1.3 ? 'crit' : 'warn', msg: `Lote ${l.codigo}: consumo de HF (${ind.hf.toFixed(1)} kg/t) supera el umbral de ${REFS.hf} kg/t.` });
    if (ind.energia > REFS.energia)
      msgs.push({ tipo: ind.energia > REFS.energia * 1.3 ? 'crit' : 'warn', msg: `Lote ${l.codigo}: consumo energético (${Math.round(ind.energia)} kWh/t) supera el umbral de ${REFS.energia} kWh/t.` });
    if (ind.efluentes > REFS.efluentes)
      msgs.push({ tipo: ind.efluentes > REFS.efluentes * 1.3 ? 'crit' : 'warn', msg: `Lote ${l.codigo}: efluentes generados (${ind.efluentes.toFixed(2)} m³/t) superan el umbral de ${REFS.efluentes} m³/t.` });
    if (ind.recuperacion < REFS.recuperacion)
      msgs.push({ tipo: ind.recuperacion < REFS.recuperacion * 0.7 ? 'crit' : 'warn', msg: `Lote ${l.codigo}: tasa de recuperación (${ind.recuperacion.toFixed(1)}%) está bajo la meta de ${REFS.recuperacion}%.` });
  });
  if (msgs.length === 0)
    msgs.push({ tipo: 'ok', msg: 'Todos los indicadores dentro de los valores de referencia.' });
  document.getElementById('alertas-container').innerHTML = msgs.map(m =>
    `<div class="alert-box ${m.tipo}"><span class="alert-icon">${m.tipo === 'crit' ? '⚠' : m.tipo === 'warn' ? '△' : '✓'}</span>${m.msg}</div>`
  ).join('');
}

let chartEvol = null, chartCompara = null;

function renderChartEvol() {
  if (chartEvol) chartEvol.destroy();
  const labels  = lotes.map(l => l.codigo);
  const hfData  = lotes.map(l => parseFloat((l.hf / l.masa).toFixed(1)));
  const recData = lotes.map(l => parseFloat(((l.recuperado / (l.masa * 1000)) * 100).toFixed(1)));
  chartEvol = new Chart(document.getElementById('chartEvol'), {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label: 'HF (kg/t)', data: hfData, borderColor: '#E24B4A', backgroundColor: 'rgba(226,75,74,0.08)', borderWidth: 2, tension: 0.3, pointRadius: 5 },
        { label: 'Recuperación (%)', data: recData, borderColor: '#1D9E75', backgroundColor: 'rgba(29,158,117,0.08)', borderWidth: 2, tension: 0.3, pointRadius: 5 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { grid: { color: 'rgba(128,128,128,0.1)' }, ticks: { color: '#898781', font: { size: 11 } } },
        x: { grid: { display: false }, ticks: { color: '#898781', font: { size: 11 } } }
      }
    }
  });
}

function renderChartCompara() {
  if (chartCompara) chartCompara.destroy();
  chartCompara = new Chart(document.getElementById('chartCompara'), {
    type: 'bar',
    data: {
      labels: ['HF (kg/t)', 'Efluentes (m³/t)', 'Recuperación (%)'],
      datasets: [
        { label: 'Antes', data: [45, 1.8, 12], backgroundColor: '#F09595', borderRadius: 4 },
        { label: 'Después', data: [0, 0.3, 65], backgroundColor: '#97C459', borderRadius: 4 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: { grid: { color: 'rgba(128,128,128,0.1)' }, ticks: { color: '#898781', font: { size: 11 } } },
        x: { grid: { display: false }, ticks: { color: '#898781', font: { size: 11 } } }
      }
    }
  });
}

function registrarLote() {
  const codigo     = document.getElementById('f-codigo').value.trim();
  const masa       = parseFloat(document.getElementById('f-masa').value);
  const metodo     = document.getElementById('f-metodo').value;
  const hf         = parseFloat(document.getElementById('f-hf').value) || 0;
  const energia    = parseFloat(document.getElementById('f-energia').value) || 0;
  const efluentes  = parseFloat(document.getElementById('f-efluentes').value) || 0;
  const recuperado = parseFloat(document.getElementById('f-recuperado').value) || 0;
  const pureza     = parseFloat(document.getElementById('f-pureza').value) || 99;

  if (!codigo || !masa) {
    document.getElementById('form-msg').textContent = 'Completa el código y la masa procesada.';
    return;
  }
  lotes.push({ codigo, metodo, masa, hf, energia, efluentes, recuperado, pureza });
  document.getElementById('lote-count').textContent = `${lotes.length} lotes registrados`;
  document.getElementById('form-msg').textContent = `Lote ${codigo} registrado correctamente.`;
  renderCards();
  renderHistorial();
  renderAlertas();
  renderChartEvol();
}

function showTab(name, btn) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-' + name).classList.add('active');
  btn.classList.add('active');
  if (name === 'resumen')     setTimeout(renderChartEvol, 50);
  if (name === 'comparacion') setTimeout(renderChartCompara, 50);
}

renderCards();
renderHistorial();
renderAlertas();
window.addEventListener('load', () => { setTimeout(renderChartEvol, 100); });
