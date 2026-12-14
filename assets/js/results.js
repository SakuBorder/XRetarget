'use strict';
// Quantitative results from XRetarget: Tables 1, 2, and 3.
const evalSettings = [
  {
    key: 'main',
    label: '1,020 transfers (Table 1)',
    description: '1,020 cross-robot transfers among 6 humanoids (G1, H1-2, H2, K1, Oli, W1). Left: valid sequence rate (%). Right: foot-contact F1 (%).',
    leftTitle: '01 / Geometric validity',
    leftHeading: 'Valid sequence rate across 1,020 transfers',
    leftY: 'Valid sequences (%)',
    leftCaption: 'Percentage of 1,020 sequences passing strict ground-clearance, self-collision, and joint-limit thresholds (Table 1).',
    leftRows: [
      { name: 'XRetarget (Ours)', label: ['XRetarget', '(Ours)'], color: '#477561', value: 99.71 },
      { name: 'HHTools', label: 'HHTools', color: '#8eabb2', value: 52.75 },
      { name: 'GMR-R2R', label: 'GMR-R2R', color: '#baa78b', value: 20.00 },
      { name: 'Copy', label: 'Copy', color: '#c4b8a6', value: 19.61 },
      { name: 'robot_retargeter', label: ['robot_', 'retargeter'], color: '#b28c83', value: 1.76 },
      { name: 'LocoMuJoCo', label: ['Loco-', 'MuJoCo'], color: '#d0c5b3', value: 1.18 },
    ],
    leftCallouts: [
      { strong: '1,017 / 1,020', span: 'XRetarget valid sequences' },
      { strong: '+46.96 pp', span: 'vs. best baseline (HHTools)' },
      { strong: '0.02%', span: 'Ground penetration dur.' },
    ],
    rightTitle: '02 / Contact preservation',
    rightHeading: 'Foot-contact F1 across 1,020 transfers',
    rightY: 'Contact F1 (%)',
    rightCaption: 'Agreement between target and source foot-contact schedules (Table 1, scaled to %).',
    rightRows: [
      { name: 'XRetarget (Ours)', label: ['XRetarget', '(Ours)'], color: '#477561', value: 90.0 },
      { name: 'robot_retargeter', label: ['robot_', 'retargeter'], color: '#95aa8f', value: 88.0 },
      { name: 'GMR-R2R', label: 'GMR-R2R', color: '#baa78b', value: 84.0 },
      { name: 'HHTools', label: 'HHTools', color: '#8eabb2', value: 77.0 },
      { name: 'LocoMuJoCo', label: ['Loco-', 'MuJoCo'], color: '#b28c83', value: 75.0 },
      { name: 'Copy', label: 'Copy', color: '#d0c5b3', value: 65.0 },
    ],
    rightCallout: { strong: '7.6%', span: 'Foot skating dur. (lowest among all methods)' },
  },
  {
    key: 'ablation',
    label: 'Ablation · 204 transfers (Table 2)',
    description: 'Ablation on 204 transfers among G1, H1-2, and K1. Left: strictly violation-free sequences (%). Right: foot-skating duration (%).',
    leftTitle: '01 / Design choices',
    leftHeading: 'Violation-free sequences under ablations',
    leftY: 'Violation-free (%)',
    leftCaption: 'Percentage of 204 sequences with zero violating frames (Table 2). Removing orientation or repair sharply degrades feasibility.',
    leftRows: [
      { name: 'Full XRetarget', label: 'Full', color: '#477561', value: 86.76 },
      { name: 'w/o support', label: ['w/o', 'support'], color: '#95aa8f', value: 65.69 },
      { name: 'w/o repair', label: ['w/o', 'repair'], color: '#8eabb2', value: 26.96 },
      { name: '+ positions', label: ['+', 'positions'], color: '#baa78b', value: 8.82 },
      { name: 'Positions only', label: ['Positions', 'only'], color: '#b28c83', value: 0.00 },
    ],
    leftCallouts: [
      { strong: '177 / 204', span: 'Full violation-free' },
      { strong: '−59.80 pp', span: 'w/o boundary repair' },
      { strong: '−86.76 pp', span: 'Positions only (0/204)' },
    ],
    rightTitle: '02 / Support timing',
    rightHeading: 'Foot-skating duration (lower is better)',
    rightY: 'Foot skating dur. (%)',
    rightCaption: 'Removing foot-contact timing (w/o support) increases foot skating from 9.3% to 39.7% (Table 2).',
    rightRows: [
      { name: 'Full XRetarget', label: 'Full', color: '#477561', value: 9.3 },
      { name: 'w/o repair', label: ['w/o', 'repair'], color: '#95aa8f', value: 9.5 },
      { name: 'Positions only', label: ['Positions', 'only'], color: '#baa78b', value: 8.8 },
      { name: '+ positions', label: ['+', 'positions'], color: '#8eabb2', value: 13.2 },
      { name: 'w/o support', label: ['w/o', 'support'], color: '#b28c83', value: 39.7 },
    ],
    rightCallout: { strong: '−30.4 pp', span: 'Skating reduction from foot-contact timing' },
  },
  {
    key: 'g1',
    label: 'Downstream · Target G1 (Table 3)',
    description: 'BeyondMimic motion-tracking policies trained on H1-2 → G1 references. Left: sim with domain randomization. Right: MuJoCo sim2sim deployment.',
    leftTitle: '01 / Training simulator (sim-dr)',
    leftHeading: 'Tracking success with domain randomization',
    leftY: 'Success (%)',
    leftCaption: 'Full-motion completion rate in Isaac Lab with domain randomization (Table 3, Target: G1).',
    leftRows: [
      { name: 'XRetarget (Ours)', label: ['XRetarget', '(Ours)'], color: '#477561', value: 95.0 },
      { name: 'GMR-R2R', label: 'GMR-R2R', color: '#95aa8f', value: 93.1 },
      { name: 'Copy', label: 'Copy', color: '#baa78b', value: 93.1 },
      { name: 'robot_retargeter', label: ['robot_', 'retargeter'], color: '#8eabb2', value: 92.9 },
      { name: 'LocoMuJoCo', label: ['Loco-', 'MuJoCo'], color: '#c4b8a6', value: 92.5 },
      { name: 'HHTools', label: 'HHTools', color: '#b28c83', value: 91.8 },
    ],
    leftCallouts: [
      { strong: '95.0%', span: 'sim-dr (matches curated 94.8%)' },
      { strong: '27.4 mm', span: 'Lowest E_mpbpe error' },
      { strong: '580 mrad', span: 'Lowest E_mpjpe error' },
    ],
    rightTitle: '02 / Deployment controller (sim2sim)',
    rightHeading: 'MuJoCo sim2sim deployment success',
    rightY: 'Success (%)',
    rightCaption: 'Zero-shot transfer to BeyondMimic’s MuJoCo deployment controller (Table 3, Target: G1).',
    rightRows: [
      { name: 'XRetarget (Ours)', label: ['XRetarget', '(Ours)'], color: '#477561', value: 99.0 },
      { name: 'HHTools', label: 'HHTools', color: '#95aa8f', value: 97.0 },
      { name: 'Copy', label: 'Copy', color: '#baa78b', value: 97.0 },
      { name: 'robot_retargeter', label: ['robot_', 'retargeter'], color: '#8eabb2', value: 96.0 },
      { name: 'GMR-R2R', label: 'GMR-R2R', color: '#c4b8a6', value: 88.5 },
      { name: 'LocoMuJoCo', label: ['Loco-', 'MuJoCo'], color: '#b28c83', value: 87.0 },
    ],
    rightCallout: { strong: '99.0%', span: 'sim2sim success on G1 (vs. 100.0% curated)' },
  },
  {
    key: 'h12',
    label: 'Downstream · Target H1-2 (Table 3)',
    description: 'BeyondMimic motion-tracking policies trained on G1 → H1-2 references. Left: sim with domain randomization. Right: MuJoCo sim2sim deployment.',
    leftTitle: '01 / Training simulator (sim-dr)',
    leftHeading: 'Tracking success with domain randomization',
    leftY: 'Success (%)',
    leftCaption: 'Full-motion completion rate in Isaac Lab with domain randomization (Table 3, Target: H1-2).',
    leftRows: [
      { name: 'XRetarget (Ours)', label: ['XRetarget', '(Ours)'], color: '#477561', value: 92.8 },
      { name: 'GMR-R2R', label: 'GMR-R2R', color: '#95aa8f', value: 92.5 },
      { name: 'robot_retargeter', label: ['robot_', 'retargeter'], color: '#8eabb2', value: 92.2 },
      { name: 'HHTools', label: 'HHTools', color: '#baa78b', value: 89.9 },
      { name: 'Copy', label: 'Copy', color: '#c4b8a6', value: 77.7 },
      { name: 'LocoMuJoCo', label: ['Loco-', 'MuJoCo'], color: '#b28c83', value: 69.5 },
    ],
    leftCallouts: [
      { strong: '92.8%', span: 'sim-dr (exceeds curated 90.3%)' },
      { strong: '100.0%', span: 'Clean sim success' },
      { strong: '575 mrad', span: 'Lowest E_mpjpe error' },
    ],
    rightTitle: '02 / Deployment controller (sim2sim)',
    rightHeading: 'MuJoCo sim2sim deployment success',
    rightY: 'Success (%)',
    rightCaption: 'Zero-shot transfer to BeyondMimic’s MuJoCo deployment controller (Table 3, Target: H1-2).',
    rightRows: [
      { name: 'XRetarget (Ours)', label: ['XRetarget', '(Ours)'], color: '#477561', value: 82.5 },
      { name: 'GMR-R2R', label: 'GMR-R2R', color: '#95aa8f', value: 83.5 },
      { name: 'HHTools', label: 'HHTools', color: '#8eabb2', value: 79.5 },
      { name: 'robot_retargeter', label: ['robot_', 'retargeter'], color: '#baa78b', value: 70.5 },
      { name: 'Copy', label: 'Copy', color: '#c4b8a6', value: 66.5 },
      { name: 'LocoMuJoCo', label: ['Loco-', 'MuJoCo'], color: '#b28c83', value: 42.0 },
    ],
    rightCallout: { strong: '82.5%', span: 'sim2sim success on H1-2 (vs. 75.0% curated)' },
  },
];

let evalSetting = 0;
const plotMono = 'Menlo, Consolas, "Liberation Mono", monospace';
const plotLabels = {
  id: 'percentLabels',
  afterDatasetsDraw(chart) {
    const { ctx } = chart;
    ctx.save();
    ctx.fillStyle = '#393d35';
    ctx.font = (chart.width > 650 ? '14px ' : '11px ') + plotMono;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    chart.getDatasetMeta(0).data.forEach((bar, i) => {
      ctx.fillText(chart.data.datasets[0].data[i].toFixed(1) + '%', bar.x, bar.y - 6);
    });
    ctx.restore();
  },
};
const plotBackground = {
  id: 'plotBackground',
  beforeDraw(chart) {
    const { ctx } = chart;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = '#fffdf8';
    ctx.fillRect(0, 0, chart.width, chart.height);
    ctx.restore();
  },
};

function makePlot(id) {
  return new Chart($(id), {
    type: 'bar',
    data: { labels: [], datasets: [{ label: 'Value (%)', data: [], backgroundColor: [], borderRadius: 3, barPercentage: 0.7, categoryPercentage: 0.78, maxBarThickness: 64 }] },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: reducedMotion.matches ? false : { duration: 500 },
      layout: { padding: { top: 24, right: 6, left: 0 } },
      plugins: {
        legend: { display: false },
        title: { display: false },
        tooltip: {
          backgroundColor: '#30372f',
          titleFont: { family: plotMono, size: 11 },
          bodyFont: { family: plotMono, size: 11 },
          padding: 10,
          callbacks: {
            label: item => item.raw.toFixed(2) + '%',
          },
        },
      },
      scales: {
        y: {
          min: 0,
          max: 105,
          border: { display: false },
          grid: { color: '#e9e3d9', drawTicks: false },
          ticks: { stepSize: 25, color: '#8a8377', padding: 7, font: { family: plotMono, size: 10 } },
          title: { display: true, text: '', color: '#80796d', font: { family: plotMono, size: 10 } },
        },
        x: {
          border: { color: '#d9d1c4' },
          grid: { display: false },
          ticks: { color: '#6e695f', font: { family: plotMono, size: 10, lineHeight: 1.35 }, maxRotation: 0, autoSkip: false },
        },
      },
    },
    plugins: [plotBackground, plotLabels],
  });
}

const xrCharts = {
  left: makePlot('#left-chart'),
  right: makePlot('#right-chart'),
};

function showEvalSetting(index) {
  evalSetting = index;
  const s = evalSettings[index];
  selectTab($('#evidence-settings'), $('#evidence-setting-' + index));
  $('#evidence-panels').setAttribute('aria-labelledby', 'evidence-setting-' + index);
  $('#evidence-context').textContent = s.description;

  $('#left-plot-eyebrow').textContent = s.leftTitle;
  $('#left-plot-heading').textContent = s.leftHeading;
  $('#left-plot-caption').textContent = s.leftCaption;
  $('#right-plot-eyebrow').textContent = s.rightTitle;
  $('#right-plot-heading').textContent = s.rightHeading;
  $('#right-plot-caption').textContent = s.rightCaption;

  xrCharts.left.data.labels = s.leftRows.map(r => r.label);
  xrCharts.left.data.datasets[0].data = s.leftRows.map(r => r.value);
  xrCharts.left.data.datasets[0].backgroundColor = s.leftRows.map(r => r.color);
  xrCharts.left.options.scales.y.title.text = s.leftY;
  xrCharts.left.update();

  xrCharts.right.data.labels = s.rightRows.map(r => r.label);
  xrCharts.right.data.datasets[0].data = s.rightRows.map(r => r.value);
  xrCharts.right.data.datasets[0].backgroundColor = s.rightRows.map(r => r.color);
  xrCharts.right.options.scales.y.title.text = s.rightY;
  xrCharts.right.options.scales.y.max = s.key === 'ablation' ? 50 : 105;
  xrCharts.right.options.scales.y.ticks.stepSize = s.key === 'ablation' ? 10 : 25;
  xrCharts.right.update();

  $('#left-callouts').replaceChildren();
  s.leftCallouts.forEach(c => {
    const item = element('div', '');
    item.append(element('strong', '', c.strong), element('span', '', c.span));
    $('#left-callouts').append(item);
  });
  $('#right-callout').replaceChildren(
    element('strong', '', s.rightCallout.strong),
    element('span', '', s.rightCallout.span)
  );
}

function exportChartPng(side) {
  const chart = xrCharts[side];
  const s = evalSettings[evalSetting];
  chart.stop();
  chart.update('none');
  const w = chart.width;
  const h = chart.height;
  const scale = window.devicePixelRatio || 1;
  const canvas = document.createElement('canvas');
  canvas.width = w * scale;
  canvas.height = (h + 95) * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  ctx.fillStyle = '#fffdf8';
  ctx.fillRect(0, 0, w, h + 95);
  ctx.fillStyle = '#343c32';
  ctx.font = 'bold 15px ' + plotMono;
  ctx.fillText(side === 'left' ? s.leftHeading : s.rightHeading, 12, 24);
  ctx.font = '10px ' + plotMono;
  ctx.fillStyle = '#80776b';
  ctx.fillText(s.label + ' · XRetarget', 12, 43);
  ctx.drawImage(chart.canvas, 0, 60, w, h);
  ctx.fillText('XRetarget · Quantitative Results', 12, h + 83);
  return canvas.toDataURL('image/png');
}

for (const side of ['left', 'right']) {
  $('#' + side + '-download').addEventListener('click', event => {
    event.currentTarget.href = exportChartPng(side);
    event.currentTarget.download = 'xretarget-' + evalSettings[evalSetting].key + '-' + side + '.png';
  });
}

$('#evidence-settings').addEventListener('click', event => {
  const button = event.target.closest('[data-setting]');
  if (button) showEvalSetting(Number(button.dataset.setting));
});
showEvalSetting(0);
