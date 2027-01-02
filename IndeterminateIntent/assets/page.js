document.querySelectorAll('.reel img').forEach(image => {
  function useNativeEmoji() {
    const frame = document.createElement('span');
    frame.style.cssText = image.style.cssText;
    frame.textContent = image.alt;
    image.replaceWith(frame);
  }
  if (image.complete && !image.naturalWidth) useNativeEmoji();
  else image.addEventListener('error',useNativeEmoji,{once:true});
});

const related = document.querySelector('#related');
document.addEventListener('click', event => {
  if (!related.contains(event.target) || event.target.closest('a')) related.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && related.open) {
    related.open = false;
    related.querySelector('summary').focus();
  }
});

document.querySelectorAll('.switch').forEach(group => {
  const controls = [...group.children];
  const panels = [...group.parentElement.children].slice(1);
  function select(index) {
    controls.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(index === i));
      panels[i].hidden = i !== index;
    });
  }
  group.setAttribute('role','group');
  controls.forEach((button, i) => {
    panels[i].id = group.closest('section').id + '-panel-' + i;
    button.setAttribute('aria-controls', panels[i].id);
    button.addEventListener('click', () => select(i));
  });
  select(0);
});

const viewer = document.querySelector('#viewer');
document.querySelectorAll('figure a').forEach(link => {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || !viewer.showModal) return;
    event.preventDefault();
    const image = viewer.querySelector('img');
    image.src = link.href;
    image.alt = link.closest('figure').querySelector('img').alt;
    viewer.showModal();
  });
});
viewer.addEventListener('click', () => viewer.close());

const copy = document.querySelector('#copy');
copy.addEventListener('click', async () => {
  const bib = document.querySelector('#bib');
  try {
    await navigator.clipboard.writeText(bib.textContent);
    copy.textContent = 'Copied ✓';
  } catch {
    window.getSelection().selectAllChildren(bib);
    copy.textContent = 'Selected for copying';
  }
  setTimeout(() => {copy.textContent = 'Copy BibTeX'}, 2200);
});
const hoverMode = matchMedia('(hover:hover) and (pointer:fine) and (min-width:700px)');
const tip = document.createElement('div');
tip.className = 'figure-tip';
tip.id = 'figure-tip';
tip.setAttribute('role','tooltip');
tip.hidden = true;
document.body.append(tip);
let activeRegion;

function dismiss(button) {
  if (!activeRegion || activeRegion !== button) return;
  activeRegion.removeAttribute('aria-describedby');
  tip.hidden = true;
  activeRegion = null;
}

function positionTip() {
  if (!activeRegion) return;
  const box = activeRegion.getBoundingClientRect();
  const gap = 12;
  const right = box.left + box.right <= innerWidth;
  const space = right ? innerWidth - box.right : box.left;
  tip.style.width = Math.min(300,space - 2*gap)+'px';
  tip.style.left = (right ? box.right + gap : box.left - gap - tip.offsetWidth)+'px';
  const top = box.top + (box.height - tip.offsetHeight)/2;
  tip.style.top = Math.max(54,Math.min(top,innerHeight - tip.offsetHeight - gap))+'px';
}

function preview(button) {
  dismiss(activeRegion);
  activeRegion = button;
  const i = columns.indexOf(button);
  const heading = document.createElement('strong');
  heading.textContent = button.getAttribute('aria-label');
  const detail = document.createElement('p');
  tip.replaceChildren(heading,detail);
  if (i >= 0) {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    detail.textContent = panel.querySelector('p').textContent;
    tip.append(panel.querySelector('small').cloneNode(true));
  } else {
    detail.textContent = examples[rows.indexOf(button)][1];
  }
  button.setAttribute('aria-describedby',tip.id);
  tip.hidden = false;
  positionTip();
}
window.addEventListener('scroll',positionTip,{passive:true});
window.addEventListener('resize',positionTip);
hoverMode.addEventListener('change',()=>dismiss(activeRegion));
document.addEventListener('keydown',event=>{
  if (event.key === 'Escape') dismiss(activeRegion);
});

// Coordinates are percentages of each original figure, independent of its display size.
function region(figure, label, left, top, width, height, onSelect) {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', label);
  Object.assign(button.style, {left:left+'%',top:top+'%',width:width+'%',height:height+'%'});
  button.addEventListener('click', () => {
    if (hoverMode.matches) return preview(button);
    onSelect();
    document.querySelector(figure === 6 ? '.explorer' : '.example').scrollIntoView({block:'nearest'});
  });
  button.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch' && hoverMode.matches) preview(button);
  });
  button.addEventListener('focus', () => {
    if (hoverMode.matches && button.matches(':focus-visible')) preview(button);
  });
  button.addEventListener('pointerleave', () => dismiss(button));
  button.addEventListener('blur', () => dismiss(button));
  document.querySelector('#diagram-'+figure+' .map').append(button);
  return button;
}

const forms = [...document.querySelectorAll('.explorer .switch button')];
const columns = forms.map((form,i) => {
  const column = region(6,form.textContent,8.1+i*21.15,8.1,20.1,71.5,()=>form.click());
  column.setAttribute('aria-controls',form.getAttribute('aria-controls'));
  form.addEventListener('click',()=>columns.forEach((c,j)=>c.setAttribute('aria-pressed',i===j)));
  return column;
});
forms[0].click();

const examples = [
  ['Ambiguity','“Light” might refer to color or weight. The designer needs to choose between distinct readings.'],
  ['Vagueness','The designer means a lighter color. How pale should it be?'],
  ['Uncertainty','The designer has two palettes but lacks evidence about how each will look in daylight.'],
  ['Tacitness','The designer recognizes the right finish in a sample but struggles to describe it in words.'],
  ['Clarify & Select','The system asks whether “light” means a paler color or less weight, then presents alternatives.'],
  ['Approximate & Tune','A continuous slider lets the designer compare small changes in brightness.'],
  ['Reveal & Verify','The system previews the same palette under several lighting conditions so the designer can check a choice.'],
  ['Externalize & Elicit','The designer points to a sample. The system generates variations that make the preferred qualities easier to express.'],
  ['Entry State','Before the interaction, “light” has several possible meanings. We code which questions are still open.'],
  ['Interaction','The system presents two interpretations. We record the mechanism it offers, independently of the designer’s state.'],
  ['Derived State','After choosing color over weight, the designer still has to decide how pale the color should be.'],
  ['Stance','Can the designer return to an earlier interpretation, or has the system fixed the choice?']
];
const example = document.querySelector('.example');
function showExample(i) {
  rows.forEach((row,j)=>row.setAttribute('aria-pressed',i===j));
  example.querySelector('h3').textContent = examples[i][0];
  example.querySelector('p').textContent = examples[i][1];
}
const rows = examples.map(([name],i)=>{
  const bounds = i<4 ? [1,12.7+i*14.45,47.8,12.3]
    : i<8 ? [51.3,12.55+(i-4)*13.55,47.7,i===7?15.7:12.3]
    : [0.4+(i-8)*25.1,83.2,24.5,15.8];
  return region(5,name,...bounds,()=>showExample(i));
});
showExample(4);
