'use strict';
let methodStep = 0;
const METHOD_ROUNDS = 2;
let completedRounds = 0;
let touring = !reducedMotion.matches;
let methodState;

const methodStages = [
  {
    category: '01 / Semantic skeleton',
    badge: 'Active: (a) 14-link semantic skeleton',
    title: 'Relate diverse humanoids through 14 link correspondences.',
    description: 'Each robot URDF is mapped to a shared 14-link semantic skeleton covering pelvis, torso, head, arms, legs, and feet. Calibration poses align link local frames across morphologies without requiring matched link lengths.',
    output: '6 humanoid URDFs → 14-link semantic skeleton → Frame alignment',
    outro: 2.5,
    cards: [
      videoCard('media/lafan_01.mp4', 'G1 → H2', { poster: 'assets/thumbs/lafan_01.jpg', shape: 'pose' }),
      videoCard('media/lafan_16.mp4', 'G1 → W1', { poster: 'assets/thumbs/lafan_16.jpg', shape: 'pose' }),
      videoCard('media/lafan_14.mp4', 'Oli → G1', { poster: 'assets/thumbs/lafan_14.jpg', shape: 'pose' }),
      videoCard('media/lafan_13.mp4', 'W1 → K1', { poster: 'assets/thumbs/lafan_13.jpg', shape: 'pose' }),
    ],
    build: buildSkeleton,
  },
  {
    category: '02 / Orientation & contact transfer',
    badge: 'Active: (b) Orientation & contact transfer',
    title: 'Transfer link orientations and foot-contact timing, not keypoint positions.',
    description: 'Instead of scaling source joint positions, XRetarget transfers calibration-relative link orientations, height-scaled root displacements, and binary foot-contact schedules so target link positions adapt naturally.',
    output: 'Source motion → Orientations + Root scale + Contact timing',
    intro: 1.4,
    cards: [
      videoCard('media/lafan_01_source.mp4', 'Source (G1 · dance1)', { poster: 'assets/thumbs/lafan_01_source.jpg', shape: 'pose' }),
      videoCard('media/lafan_01_target.mp4', 'Target (H2 · dance1)', { poster: 'assets/thumbs/lafan_01_target.jpg', shape: 'pose' }),
      videoCard('media/lafan_16_target.mp4', 'Target (W1 · dance1)', { poster: 'assets/thumbs/lafan_16_target.jpg', shape: 'pose' }),
    ],
    build: buildTransfer,
  },
  {
    category: '03 / Constrained trajectory optimization',
    badge: 'Active: (c) Constrained optimization',
    title: 'Fit posture references under hard geometric constraints.',
    description: 'Per-window trajectory optimization tracks the transferred link orientations and root/contact references while enforcing hard ground-clearance, self-collision, and joint-limit constraints.',
    output: 'Soft posture references + Hard geometric constraints → Valid windows',
    intro: 1.0,
    cards: [
      videoCard('media/comparison_01.mp4', 'Source', { poster: 'assets/thumbs/comparison_01.jpg', shape: 'scene' }),
      videoCard('media/comparison_02.mp4', 'Position-based baseline', { poster: 'assets/thumbs/comparison_02.jpg', shape: 'scene' }),
      videoCard('media/comparison_07.mp4', 'XRetarget (Ours)', { poster: 'assets/thumbs/comparison_07.jpg', shape: 'scene' }),
    ],
    build: buildOptimization,
  },
  {
    category: '04 / Window blending & repair',
    badge: 'Active: (d) Blended & repaired target motion',
    title: 'Blend overlapping windows and repair boundary violations.',
    description: 'Consecutive window solutions are blended over their overlap, followed by a local repair pass that resolves residual boundary violations—raising strictly violation-free sequences from 55 to 177 out of 204 while preserving posture and contact timing.',
    output: 'Per-window trajectories → Overlap blending → Boundary repair → Target motion qᵀ₁:ₙ',
    intro: 0.8,
    cards: [
      videoCard('media/lafan_16.mp4', 'G1 → W1 · dance1_subject1', { poster: 'assets/thumbs/lafan_16.jpg', shape: 'scene' }),
      videoCard('media/native_05.mp4', 'G1 → W1 · Walk right turn', { poster: 'assets/thumbs/native_05.jpg', shape: 'scene' }),
      videoCard('media/lafan_15.mp4', 'W1 → Oli · dance2_subject2', { poster: 'assets/thumbs/lafan_15.jpg', shape: 'scene' }),
    ],
    build: buildDeployment,
  },
];

function panel(markup, className) {
  const node = element('div', className);
  node.innerHTML = markup;
  return node;
}
function ease(value) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}
function insertScene(root, scene) {
  const controls = root.querySelector('.group-controls');
  root.replaceChildren(scene, controls);
}

function syncPipelineDiagram(step, fraction) {
  const nodes = document.querySelectorAll('#pipeline-stage .pipeline-node');
  nodes.forEach((node, i) => {
    node.classList.toggle('is-current', i === step);
    node.classList.toggle('is-past', i < step);
    node.classList.toggle('is-future', i > step);
  });
  const stops = [15, 48, 78, 100];
  const prev = step === 0 ? 0 : stops[step - 1];
  const cur = stops[step];
  const beam = document.querySelector('#pipeline-stage .pipeline-beam i');
  if (beam) beam.style.width = (prev + (cur - prev) * Math.min(1, fraction || 0.25)) + '%';
  const badge = $('#pipeline-stage-badge');
  if (badge) badge.textContent = methodStages[step].badge;
}

function buildSkeleton(root, cards) {
  const scene = panel('<div class="video-grid" style="--cols:4"></div>', 'skeleton-scene');
  const grid = scene.querySelector('.video-grid');
  cards.forEach(card => grid.append(card));
  insertScene(root, scene);
  return (time, duration) => {
    const p = time / duration;
    cards.forEach((card, i) => {
      const a = ease((p - i * 0.08) / 0.25);
      card.style.opacity = 0.3 + 0.7 * a;
    });
  };
}

function buildTransfer(root, cards) {
  const scene = panel('<div class="video-grid" style="--cols:3"></div>', 'transfer-scene');
  const grid = scene.querySelector('.video-grid');
  cards.forEach(card => grid.append(card));
  insertScene(root, scene);
  return time => {
    cards.forEach((card, i) => {
      const p = ease((time - i * 0.25) / 0.9);
      card.style.opacity = 0.25 + 0.75 * p;
      card.style.transform = 'translateX(' + ((1 - p) * -14) + 'px)';
    });
  };
}

function buildOptimization(root, cards) {
  const scene = panel('<div class="video-grid" style="--cols:3"></div>', 'optimization-scene');
  const grid = scene.querySelector('.video-grid');
  cards.forEach(card => grid.append(card));
  insertScene(root, scene);
  return time => {
    cards.forEach((card, i) => {
      const p = ease((time - i * 0.2) / 0.9);
      card.style.opacity = 0.25 + 0.75 * p;
    });
  };
}

function buildDeployment(root, cards) {
  const scene = panel('<div class="video-grid" style="--cols:3"></div>', 'deployment-scene');
  const grid = scene.querySelector('.video-grid');
  cards.forEach(card => grid.append(card));
  insertScene(root, scene);
  return time => {
    cards.forEach((card, i) => {
      const a = ease((time - i * 0.25) / 0.8);
      card.style.opacity = 0.25 + 0.75 * a;
    });
  };
}

function updateMethodProgress(fraction) {
  const stepProgress = Math.min(1, (completedRounds + fraction) / METHOD_ROUNDS);
  document.querySelectorAll('.method-chapters li').forEach((node, i) => {
    node.classList.toggle('is-current', i === methodStep);
    node.classList.toggle('is-past', i < methodStep);
    if (i === methodStep) node.querySelector('button').setAttribute('aria-current', 'step');
    else node.querySelector('button').removeAttribute('aria-current');
    node.querySelector('i').style.width = (i < methodStep ? 100 : i === methodStep ? stepProgress * 100 : 0) + '%';
  });
  syncPipelineDiagram(methodStep, stepProgress);
}

function setTour(active) {
  touring = active;
  $('#method-tour').textContent = active ? 'Ⅱ Pause walkthrough' : '▶ Play walkthrough';
  $('#method-tour').setAttribute('aria-pressed', String(active));
  if (methodState) {
    methodState.paused = !active;
    methodState.last = null;
    methodState.toggle.textContent = active ? 'Ⅱ Pause group' : '▶ Play group';
    if (!active) pauseState(methodState);
  }
}

function showMethod(index) {
  methodStep = index;
  completedRounds = 0;
  const stage = methodStages[index];
  $('#method-category').textContent = stage.category;
  $('#method-heading').textContent = stage.title;
  $('#method-description').textContent = stage.description;
  $('#method-output').textContent = stage.output;
  $('#method-count').textContent = String(index + 1).padStart(2, '0') + ' / 04';
  $('#method-prev').disabled = index === 0;
  const intro = stage.intro || 0;
  const outro = stage.outro || 0;
  methodState = group($('#method-media'), stage.cards, stage.cards.length, {
    cycleDuration: mediaDuration => intro + mediaDuration + outro,
    mediaTime: (time, i) => (index === 1 && i === 0 ? time : time - intro),
    onCycle: () => {
      completedRounds++;
      if (touring && completedRounds >= METHOD_ROUNDS) {
        showMethod((methodStep + 1) % methodStages.length);
        return true;
      }
      return false;
    },
  });
  const animate = stage.build(methodState.root, [...methodState.root.querySelectorAll('.video-card')]);
  methodState.onFrame = (time, duration) => {
    animate(time, duration);
    updateMethodProgress(time / duration);
  };
  methodState.onReset = () => {
    completedRounds = 0;
    updateMethodProgress(0);
  };
  methodState.onPause = paused => setTour(!paused);
  animate(0, 1);
  updateMethodProgress(0);
  setTour(touring);
}

$('#method-tour').addEventListener('click', () => {
  if (!touring) setGlobalPause(false);
  setTour(!touring);
});
$('#method-replay').addEventListener('click', () => {
  setGlobalPause(false);
  touring = true;
  showMethod(0);
});
$('#method-prev').addEventListener('click', () => showMethod(methodStep - 1));
$('#method-next').addEventListener('click', () => showMethod((methodStep + 1) % methodStages.length));
$('#method-progress').addEventListener('click', event => {
  const button = event.target.closest('[data-step]');
  if (button) showMethod(Number(button.dataset.step));
});
$('#pipeline-stage').addEventListener('click', event => {
  const button = event.target.closest('.pipeline-node[data-step]');
  if (button) showMethod(Number(button.dataset.step));
});
showMethod(0);
