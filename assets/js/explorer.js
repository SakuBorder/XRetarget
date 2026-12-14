'use strict';
let explorerSource = 'lafan';
let explorerStage = 'paired';
const EXPLORER_COLUMNS = 4;

const sourceMeta = {
  lafan: { title: 'LAFAN1 · 16 cross-robot transfers', grid: 'lafan' },
  amass: { title: 'AMASS · 16 cross-robot transfers', grid: 'amass' },
  native: { title: 'Robot-native · 16 cross-robot transfers', grid: 'native' },
};

const explorerDescriptions = {
  paired: 'Side-by-side paired renderings of source motion and XRetarget output across 16 sequences.',
  split: 'Source robot motion (top) compared against the XRetargeted target robot motion (bottom).',
  grid: 'Synchronized 4×4 overview grid across all 16 sequences in this motion source.',
};

function showExplorerMedia() {
  $('#bank-stage-panel').setAttribute('aria-labelledby', 'data-stage-' + explorerStage);
  $('#bank-description').textContent = explorerDescriptions[explorerStage];
  const items = data.cases[explorerSource];
  if (explorerStage === 'paired') {
    group($('#bank-media'), items.map(item =>
      videoCard(item.video, item.title, { poster: item.poster, tag: item.subtitle })
    ), EXPLORER_COLUMNS);
  } else if (explorerStage === 'split') {
    const subset = items.slice(0, 8);
    group($('#bank-media'), [], EXPLORER_COLUMNS, {
      rows: [
        {
          label: 'Source robot motion (first 8 sequences)',
          columns: EXPLORER_COLUMNS,
          cards: subset.map(item => videoCard(item.source, item.title.split(' → ')[0] + ' · ' + item.subtitle, { poster: item.source_poster, tag: 'Source' })),
        },
        {
          label: 'XRetarget target output (first 8 sequences)',
          columns: EXPLORER_COLUMNS,
          cards: subset.map(item => videoCard(item.target, item.title.split(' → ')[1] + ' · ' + item.subtitle, { poster: item.target_poster, tag: 'Target' })),
        },
      ],
    });
  } else {
    const col = data.collections[sourceMeta[explorerSource].grid];
    group($('#bank-media'), [
      videoCard(col.video, sourceMeta[explorerSource].title + ' (4×4 grid)', { poster: col.poster, tag: 'Overview' }),
    ], 1);
  }
}

function showSource(key) {
  explorerSource = key;
  selectTab($('#mode-tabs'), $('#bank-tab-' + key));
  $('#bank-panel').setAttribute('aria-labelledby', 'bank-tab-' + key);
  $('#bank-heading').textContent = sourceMeta[key].title;
  showExplorerMedia();
}

$('#mode-tabs').addEventListener('click', event => {
  const button = event.target.closest('[data-source]');
  if (button) showSource(button.dataset.source);
});
$('#bank-stages').addEventListener('click', event => {
  const button = event.target.closest('[data-stage]');
  if (!button) return;
  explorerStage = button.dataset.stage;
  selectTab($('#bank-stages'), button);
  showExplorerMedia();
});
showSource('lafan');
