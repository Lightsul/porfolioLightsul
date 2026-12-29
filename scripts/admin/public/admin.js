// Page de l'outil admin : la liste des cartes est la seule source de vérité
const token = document.querySelector('meta[name="jeton-admin"]').content;
const list = document.querySelector('[data-photo-list]');
const dropZone = document.querySelector('[data-drop-zone]');
const fileInput = document.querySelector('[data-file-input]');
const dropErrors = document.querySelector('[data-drop-errors]');
const saveButton = document.querySelector('[data-save]');
const previewButton = document.querySelector('[data-preview]');
const publishButton = document.querySelector('[data-publish]');
const message = document.querySelector('[data-message]');
const details = document.querySelector('[data-details]');

const fields = [
  { name: 'title-fr', label: 'Titre FR' },
  { name: 'title-en', label: 'Titre EN' },
  { name: 'alt-fr', label: 'Description FR' },
  { name: 'alt-en', label: 'Description EN' },
];

let hasUnsavedChanges = false;
let draggedCard = null;
let swapSource = null;

function markChanged() {
  hasUnsavedChanges = true;
}

function showMessage(text, moreDetails = '') {
  message.textContent = text;
  details.textContent = moreDetails;
  details.hidden = moreDetails === '';
}

function createPreview(imageUrl) {
  if (!imageUrl) {
    const placeholder = document.createElement('div');

    placeholder.className = 'preview preview-empty';
    placeholder.textContent = 'Aperçu après publication';
    return placeholder;
  }

  const image = document.createElement('img');

  image.className = 'preview';
  image.src = imageUrl;
  image.alt = '';
  return image;
}

function createField(field, value) {
  const label = document.createElement('label');
  const caption = document.createElement('span');
  const input = document.createElement('input');

  label.className = 'field';
  caption.textContent = field.label;
  input.type = 'text';
  input.value = value;
  input.dataset.field = field.name;
  label.append(caption, input);
  return label;
}

function createButton(text, action, ariaLabel) {
  const button = document.createElement('button');

  button.type = 'button';
  button.className = 'small-button';
  button.textContent = text;
  button.dataset.action = action;

  if (ariaLabel) {
    button.setAttribute('aria-label', ariaLabel);
  }

  return button;
}

function createCard(photo, imageUrl) {
  const card = document.createElement('li');
  const handle = document.createElement('span');
  const fileName = document.createElement('p');
  const fieldGroup = document.createElement('div');
  const buttons = document.createElement('div');
  const values = [photo.title.fr, photo.title.en, photo.alt.fr, photo.alt.en];

  card.className = 'photo-card';
  card.dataset.file = photo.file;

  // Seule la poignée se glisse, pour garder la sélection de texte dans les champs
  handle.className = 'handle';
  handle.draggable = true;
  handle.textContent = '⠿';
  handle.title = 'Glisser pour déplacer';

  fileName.className = 'file-name';
  fileName.textContent = photo.file;

  fieldGroup.className = 'fields';
  fields.forEach((field, index) => {
    fieldGroup.append(createField(field, values[index]));
  });

  buttons.className = 'card-buttons';
  buttons.append(
    createButton('↑', 'up', 'Monter'),
    createButton('↓', 'down', 'Descendre'),
    createButton('Échanger', 'swap'),
    createButton('Supprimer', 'remove'),
  );

  card.append(handle, createPreview(imageUrl), fileName, fieldGroup, buttons);
  return card;
}

function readValue(card, name) {
  return card.querySelector(`[data-field="${name}"]`).value;
}

function readPhotos() {
  return [...list.children].map((card) => ({
    file: card.dataset.file,
    title: { fr: readValue(card, 'title-fr'), en: readValue(card, 'title-en') },
    alt: { fr: readValue(card, 'alt-fr'), en: readValue(card, 'alt-en') },
  }));
}

// Entoure en rouge les cartes incomplètes et place le curseur dans le premier champ vide
function checkTexts() {
  let firstEmpty = null;

  for (const card of list.children) {
    const emptyInputs = [...card.querySelectorAll('[data-field]')].filter((input) => {
      return input.value.trim() === '';
    });

    card.classList.toggle('is-incomplete', emptyInputs.length > 0);

    if (!firstEmpty && emptyInputs.length > 0) {
      firstEmpty = emptyInputs[0];
    }
  }

  if (firstEmpty) {
    firstEmpty.focus();
    return false;
  }

  return true;
}

async function postJson(url, body) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-jeton-admin': token },
    body: JSON.stringify(body),
  });

  return response.json();
}

function describeErrors(data) {
  if (data.erreurs) {
    return data.erreurs.join('\n');
  }

  return data.message;
}

async function sendGallery(url, successText) {
  if (!checkTexts()) {
    showMessage('Remplis les champs entourés en rouge.');
    return;
  }

  const data = await postJson(url, { photos: readPhotos() });

  if (data.ok) {
    hasUnsavedChanges = false;
    showMessage(data.message ?? successText);
    return;
  }

  showMessage(describeErrors(data), data.details ?? '');
}

async function save() {
  try {
    await sendGallery('/api/enregistrer', 'Enregistré.');
  } catch (error) {
    showMessage(`Le serveur ne répond pas : ${error.message}`);
  }
}

function setBusy(isBusy) {
  saveButton.disabled = isBusy;
  previewButton.disabled = isBusy;
  publishButton.disabled = isBusy;
}

// Aperçu et Publier prennent du temps : on bloque les boutons pour ne pas lancer deux fois
async function runLongAction(url, waitText, successText) {
  setBusy(true);
  showMessage(waitText);

  try {
    await sendGallery(url, successText);
  } catch (error) {
    showMessage(`Le serveur ne répond pas : ${error.message}`);
  } finally {
    setBusy(false);
  }
}

function preview() {
  runLongAction('/api/apercu', "Préparation de l'aperçu…", 'Aperçu prêt.');
}

function publish() {
  runLongAction('/api/publier', 'Publication en cours… (environ une minute)', 'Publié.');
}

function showDropError(text) {
  const item = document.createElement('li');

  item.textContent = text;
  dropErrors.append(item);
}

async function uploadFile(file) {
  const response = await fetch(`/api/originaux/${encodeURIComponent(file.name)}`, {
    method: 'PUT',
    headers: { 'x-jeton-admin': token },
    body: file,
  });
  const data = await response.json();

  if (!response.ok) {
    showDropError(describeErrors(data));
    return;
  }

  const photo = { file: data.file, title: { fr: '', en: '' }, alt: { fr: '', en: '' } };

  list.append(createCard(photo, URL.createObjectURL(file)));
  markChanged();
}

async function uploadFiles(files) {
  dropErrors.replaceChildren();

  for (const file of files) {
    try {
      await uploadFile(file);
    } catch (error) {
      showDropError(`${file.name} : ${error.message}`);
    }
  }
}

function moveCard(card, direction) {
  if (direction === 'up' && card.previousElementSibling) {
    list.insertBefore(card, card.previousElementSibling);
  }

  if (direction === 'down' && card.nextElementSibling) {
    list.insertBefore(card.nextElementSibling, card);
  }

  markChanged();
}

// Une carte vide sert de repère pendant l'échange des deux cartes
function swapCards(first, second) {
  const marker = document.createElement('li');

  first.replaceWith(marker);
  second.replaceWith(first);
  marker.replaceWith(second);
}

function setSwapSource(card) {
  if (swapSource) {
    swapSource.classList.remove('is-swap-source');
    swapSource.querySelector('[data-action="swap"]').textContent = 'Échanger';
  }

  swapSource = card;

  if (card) {
    card.classList.add('is-swap-source');
    card.querySelector('[data-action="swap"]').textContent = 'Annuler';
  }
}

// Premier clic : on choisit la photo ; deuxième clic sur une autre : elles changent de place
function chooseSwapCard(card) {
  if (!swapSource) {
    setSwapSource(card);
    showMessage(`Clique Échanger sur la photo qui doit prendre la place de ${card.dataset.file}.`);
    return;
  }

  if (swapSource === card) {
    setSwapSource(null);
    showMessage('Échange annulé.');
    return;
  }

  swapCards(swapSource, card);
  setSwapSource(null);
  markChanged();
  showMessage('Photos échangées. Enregistre ou publie pour garder le nouvel ordre.');
}

function handleCardButton(event) {
  const button = event.target.closest('[data-action]');

  if (!button) {
    return;
  }

  const card = button.closest('.photo-card');
  const action = button.dataset.action;

  if (action === 'remove') {
    if (card === swapSource) {
      setSwapSource(null);
    }

    card.remove();
    markChanged();
    return;
  }

  if (action === 'swap') {
    chooseSwapCard(card);
    button.focus();
    return;
  }

  moveCard(card, action);
  // Déplacer la carte peut faire perdre le focus au bouton
  button.focus();
}

function isFileDrag(event) {
  return event.dataTransfer.types.includes('Files');
}

function handleDragStart(event) {
  draggedCard = event.target.closest('.photo-card');
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setDragImage(draggedCard, 20, 20);
  draggedCard.classList.add('is-dragged');
}

// La carte glissée prend la place de celle survolée, avant ou après selon la moitié
function handleCardDragOver(event) {
  if (!draggedCard) {
    return;
  }

  event.preventDefault();

  const target = event.target.closest('.photo-card');

  if (!target || target === draggedCard) {
    return;
  }

  const box = target.getBoundingClientRect();
  const isAfter = event.clientY > box.top + box.height / 2;

  list.insertBefore(draggedCard, isAfter ? target.nextSibling : target);
}

function handleDragEnd() {
  draggedCard.classList.remove('is-dragged');
  draggedCard = null;
  markChanged();
}

async function loadGallery() {
  try {
    const response = await fetch('/api/galerie');
    const data = await response.json();

    for (const photo of data.photos) {
      list.append(createCard(photo, photo.thumbnail));
    }
  } catch (error) {
    showMessage(`Impossible de lire la galerie : ${error.message}`);
  }
}

dropZone.addEventListener('dragover', (event) => {
  if (isFileDrag(event)) {
    event.preventDefault();
    dropZone.classList.add('is-active');
  }
});

dropZone.addEventListener('dragleave', () => {
  dropZone.classList.remove('is-active');
});

dropZone.addEventListener('drop', (event) => {
  event.preventDefault();
  dropZone.classList.remove('is-active');
  uploadFiles(event.dataTransfer.files);
});

fileInput.addEventListener('change', () => {
  uploadFiles(fileInput.files);
  fileInput.value = '';
});

list.addEventListener('click', handleCardButton);
list.addEventListener('input', markChanged);
list.addEventListener('dragstart', handleDragStart);
list.addEventListener('dragover', handleCardDragOver);
list.addEventListener('dragend', handleDragEnd);

saveButton.addEventListener('click', save);
previewButton.addEventListener('click', preview);
publishButton.addEventListener('click', publish);

window.addEventListener('beforeunload', (event) => {
  if (hasUnsavedChanges) {
    event.preventDefault();
  }
});

loadGallery();
