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
    image.alt = link.querySelector('img').alt;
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