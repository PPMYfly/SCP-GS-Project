'use strict';

const $ = selector => document.querySelector(selector);
const labels = {
  pcgs: 'PCGS', hac: 'HAC++', light: 'LightGaussian', meson: 'MesonGS', gt: 'Ground truth', ours: 'SCP-GS'
};
const scenes = {
  coast: { name: 'Coast', scores: { gt: '∞', hac: '20.62', light: '16.62', meson: '21.44', pcgs: '20.63', ours: '27.04' } },
  bedroom: { name: 'Bedroom', scores: { gt: '∞', hac: '20.30', light: '21.66', meson: '20.08', pcgs: '20.45', ours: '27.25' } },
  laboratory: { name: 'Laboratory', scores: { gt: '∞', hac: '17.40', light: '18.69', meson: '20.59', pcgs: '17.33', ours: '25.87' } },
  garden: { name: 'Rooftop', scores: { gt: '∞', hac: '15.71', light: '22.00', meson: '21.91', pcgs: '14.55', ours: '25.39' } }
};

const viewers = [...document.querySelectorAll('.scene-grid .viewer')];
const baseline = $('#baseline');

baseline.addEventListener('change', () => {
  const method = baseline.value;
  for (const viewer of viewers) {
    const key = viewer.dataset.scene;
    const { name, scores } = scenes[key];
    const asset = `assets/${key}-${method}`;
    const panorama = viewer.querySelector('.before-image');
    panorama.src = `${asset}.webp`;
    panorama.alt = `${name} reconstruction using ${labels[method]}`;
    for (const crop of viewer.querySelectorAll('[data-crop="before"]')) {
      const region = crop.closest('.detail-region').classList.contains('blue') ? 'Blue' : 'Red';
      crop.src = `${asset}-detail.webp`;
      crop.alt = `${region} region from the ${name.toLowerCase()} reconstruction using ${labels[method]}`;
    }
    for (const label of viewer.querySelectorAll('.baseline-name, .detail-baseline')) {
      label.textContent = labels[method];
    }
    const unit = document.createElement('small');
    unit.textContent = 'dB';
    viewer.querySelector('.baseline-score').replaceChildren(`${scores[method]} `, unit);
  }
});

for (const viewer of viewers) {
  const slider = viewer.querySelector('input[type="range"]');
  slider.addEventListener('input', () => {
    slider.parentElement.style.setProperty('--position', `${slider.value}%`);
  });
}

const dialog = $('#figure-dialog');
for (const button of document.querySelectorAll('.figure-open')) {
  button.addEventListener('click', () => {
    $('#dialog-image').src = button.dataset.figure;
    $('#dialog-image').alt = button.dataset.caption;
    $('#figure-caption').textContent = button.dataset.caption;
    dialog.showModal();
  });
}
$('#close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
});

async function loadResults() {
  try {
    const response = await fetch('assets/results.json');
    if (!response.ok) throw new Error('Results unavailable');
    const { system } = await response.json();
    const body = $('#results-body');
    for (const row of system) {
      const tr = document.createElement('tr');
      const proposed = row.method.startsWith('OUR');
      if (proposed) tr.className = 'ours';
      const heading = document.createElement('th');
      heading.scope = 'row';
      heading.textContent = row.method;
      if (proposed) heading.textContent = `Ours · ${row.method.replace('OUR ', '')} (${row.config})`;
      if (row.method === 'PCGS') heading.textContent = `PCGS · ${row.config}`;
      tr.append(heading);
      const values = [row.storage_mib.toFixed(3), row.ws_psnr_db.toFixed(3), row.lpips.toFixed(4), row.v_psnr_db.toFixed(3), row.ws_ssim.toFixed(4)];
      for (const value of values) {
        const cell = document.createElement('td');
        cell.textContent = value;
        tr.append(cell);
      }
      body.append(tr);
    }
  } catch {
    $('#rd-data-status').textContent = 'The table could not load. The CSV is available below.';
  }
}

loadResults();
