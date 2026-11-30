let contacts = JSON.parse(localStorage.getItem('contactHubData')) || [];

const contactModalEl = document.getElementById('contactModal');
const contactModal = new bootstrap.Modal(contactModalEl);
const contactForm = document.getElementById('contactForm');
const modalTitle = document.getElementById('modalTitle');

const contactIdInput = document.getElementById('contactId');
const contactNameInput = document.getElementById('contactName');
const contactPhoneInput = document.getElementById('contactPhone');
const contactEmailInput = document.getElementById('contactEmail');
const contactAddressInput = document.getElementById('contactAddress');
const contactGroupInput = document.getElementById('contactGroup');
const contactNotesInput = document.getElementById('contactNotes');
const contactFavoriteInput = document.getElementById('contactFavorite');
const contactEmergencyInput = document.getElementById('contactEmergency');
const avatarInput = document.getElementById('avatarInput');
const avatarPathInput = document.getElementById('avatarPath');
const avatarPreview = document.getElementById('avatarPreview');

const nameError = document.getElementById('contactNameError');
const phoneError = document.getElementById('contactPhoneError');
const emailError = document.getElementById('contactEmailError');

const searchInput = document.getElementById('searchInput');
const contactsContainer = document.getElementById('contactsContainer');
const favoritesContainer = document.getElementById('favoritesContainer');
const emergencyContainer = document.getElementById('emergencyContainer');

const totalCountEl = document.getElementById('totalCount');
const favoritesCountEl = document.getElementById('favoritesCount');
const emergencyCountEl = document.getElementById('emergencyCount');

function saveToStorage() {
  localStorage.setItem('contactHubData', JSON.stringify(contacts));
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .map(word => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function resetForm() {
  contactForm.reset();
  contactIdInput.value = '';
  avatarPathInput.value = '';
  avatarPreview.innerHTML = '<i class="fa-solid fa-user"></i>';
  nameError.classList.add('d-none');
  phoneError.classList.add('d-none');
  emailError.classList.add('d-none');
}

document.getElementById('addContactBtn').addEventListener('click', () => {
  resetForm();
  modalTitle.textContent = 'Add New Contact';
  contactModal.show();
});

avatarInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    avatarPathInput.value = reader.result;
    avatarPreview.innerHTML = `<img src="${reader.result}" alt="Avatar" />`;
  };
  reader.readAsDataURL(file);
});

function validateForm() {
  let isValid = true;
  const nameVal = contactNameInput.value.trim();
  const phoneVal = contactPhoneInput.value.trim();
  const emailVal = contactEmailInput.value.trim();

  const nameRegex = /^[a-zA-Z\u0600-\u06FF\s]{2,50}$/;
  const phoneRegex = /^01[0125][0-9]{8}$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!nameRegex.test(nameVal)) {
    nameError.classList.remove('d-none');
    isValid = false;
  } else {
    nameError.classList.add('d-none');
  }

  if (!phoneRegex.test(phoneVal)) {
    phoneError.classList.remove('d-none');
    isValid = false;
  } else {
    phoneError.classList.add('d-none');
  }

  if (emailVal !== '' && !emailRegex.test(emailVal)) {
    emailError.classList.remove('d-none');
    isValid = false;
  } else {
    emailError.classList.add('d-none');
  }

  return isValid;
}

contactForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!validateForm()) return;

  const id = contactIdInput.value;
  const contactData = {
    id: id ? Number(id) : Date.now(),
    name: contactNameInput.value.trim(),
    phone: contactPhoneInput.value.trim(),
    email: contactEmailInput.value.trim(),
    address: contactAddressInput.value.trim(),
    group: contactGroupInput.value,
    notes: contactNotesInput.value.trim(),
    isFavorite: contactFavoriteInput.checked,
    isEmergency: contactEmergencyInput.checked,
    avatar: avatarPathInput.value
  };

  if (id) {
    const index = contacts.findIndex(c => c.id === Number(id));
    if (index !== -1) contacts[index] = contactData;
    Swal.fire({
      icon: 'success',
      title: 'Updated!',
      text: 'Contact has been updated successfully.',
      timer: 1500,
      showConfirmButton: false
    });
  } else {
    contacts.unshift(contactData);
    Swal.fire({
      icon: 'success',
      title: 'Added!',
      text: 'New contact has been added successfully.',
      timer: 1500,
      showConfirmButton: false
    });
  }

  saveToStorage();
  renderAll();
  contactModal.hide();
});

function openEditModal(id) {
  const contact = contacts.find(c => c.id === id);
  if (!contact) return;

  resetForm();
  modalTitle.textContent = 'Edit Contact';
  contactIdInput.value = contact.id;
  contactNameInput.value = contact.name;
  contactPhoneInput.value = contact.phone;
  contactEmailInput.value = contact.email;
  contactAddressInput.value = contact.address;
  contactGroupInput.value = contact.group;
  contactNotesInput.value = contact.notes;
  contactFavoriteInput.checked = contact.isFavorite;
  contactEmergencyInput.checked = contact.isEmergency;
  avatarPathInput.value = contact.avatar || '';

  if (contact.avatar) {
    avatarPreview.innerHTML = `<img src="${contact.avatar}" alt="${contact.name}" />`;
  } else {
    avatarPreview.textContent = getInitials(contact.name);
  }

  contactModal.show();
}

function deleteContact(id) {
  Swal.fire({
    title: 'Are you sure?',
    text: "You won't be able to revert this!",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#dc2626',
    cancelButtonColor: '#6b7280',
    confirmButtonText: 'Yes, delete it!'
  }).then((result) => {
    if (result.isConfirmed) {
      contacts = contacts.filter(c => c.id !== id);
      saveToStorage();
      renderAll();
      Swal.fire({
        icon: 'success',
        title: 'Deleted!',
        text: 'Contact has been deleted.',
        timer: 1500,
        showConfirmButton: false
      });
    }
  });
}

function toggleFavorite(id) {
  const contact = contacts.find(c => c.id === id);
  if (!contact) return;
  contact.isFavorite = !contact.isFavorite;
  saveToStorage();
  renderAll();
}

function toggleEmergency(id) {
  const contact = contacts.find(c => c.id === id);
  if (!contact) return;
  contact.isEmergency = !contact.isEmergency;
  saveToStorage();
  renderAll();
}

function renderSidebarList(list, container, emptyText) {
  if (list.length === 0) {
    container.innerHTML = `<p class="text-muted small text-center py-3 mb-0">${emptyText}</p>`;
    return;
  }

  container.innerHTML = list.map(contact => `
    <div class="mini-item d-flex align-items-center justify-content-between gap-2">
      <div class="d-flex align-items-center gap-2 overflow-hidden">
        <div class="mini-avatar">
          ${contact.avatar ? `<img src="${contact.avatar}" alt="${contact.name}" />` : getInitials(contact.name)}
        </div>
        <div class="overflow-hidden">
          <h6 class="small fw-semibold text-dark text-truncate mb-0">${contact.name}</h6>
          <p class="x-small text-muted text-truncate mb-0">${contact.phone}</p>
        </div>
      </div>
      <a href="tel:${contact.phone}" class="action-btn btn-call flex-shrink-0" title="Call">
        <i class="fa-solid fa-phone small"></i>
      </a>
    </div>
  `).join('');
}

function renderAll() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = contacts.filter(c =>
    c.name.toLowerCase().includes(query) ||
    c.phone.toLowerCase().includes(query) ||
    (c.email && c.email.toLowerCase().includes(query))
  );

  const favList = contacts.filter(c => c.isFavorite);
  const emgList = contacts.filter(c => c.isEmergency);

  totalCountEl.textContent = contacts.length;
  favoritesCountEl.textContent = favList.length;
  emergencyCountEl.textContent = emgList.length;

  renderSidebarList(favList, favoritesContainer, 'No favorite contacts yet');
  renderSidebarList(emgList, emergencyContainer, 'No emergency contacts yet');

  if (filtered.length === 0) {
    contactsContainer.innerHTML = `
      <div class="col-12">
        <div class="stat-card p-5 text-center">
          <i class="fa-solid fa-address-book text-muted fs-1 mb-3 opacity-50"></i>
          <h5 class="fw-bold text-dark">No contacts found</h5>
          <p class="text-muted small mb-0">Try adjusting your search or add a new contact.</p>
        </div>
      </div>
    `;
    return;
  }

  contactsContainer.innerHTML = filtered.map(contact => `
    <div class="col-12 col-md-6">
      <div class="contact-card p-4 h-100 d-flex flex-column justify-content-between">
        <div>
          <div class="d-flex align-items-start justify-content-between gap-2 mb-3">
            <div class="d-flex align-items-center gap-3 overflow-hidden">
              <div class="contact-avatar">
                ${contact.avatar ? `<img src="${contact.avatar}" alt="${contact.name}" />` : getInitials(contact.name)}
              </div>
              <div class="overflow-hidden">
                <h5 class="h6 fw-bold text-dark text-truncate mb-1">${contact.name}</h5>
                ${contact.group ? `<span class="badge-group badge-${contact.group}">${contact.group}</span>` : ''}
              </div>
            </div>
            <div class="d-flex gap-1">
              <button onclick="toggleFavorite(${contact.id})" class="action-btn btn-fav ${contact.isFavorite ? 'active' : ''}" title="Favorite">
                <i class="fa-solid fa-star small"></i>
              </button>
              <button onclick="toggleEmergency(${contact.id})" class="action-btn btn-emg ${contact.isEmergency ? 'active' : ''}" title="Emergency">
                <i class="fa-solid fa-heart-pulse small"></i>
              </button>
            </div>
          </div>

          <div class="d-flex flex-column gap-2 mb-3 small text-secondary">
            <div class="d-flex align-items-center gap-2">
              <i class="fa-solid fa-phone text-muted width-16"></i>
              <span>${contact.phone}</span>
            </div>
            ${contact.email ? `
              <div class="d-flex align-items-center gap-2 text-truncate">
                <i class="fa-solid fa-envelope text-muted width-16"></i>
                <span class="text-truncate">${contact.email}</span>
              </div>
            ` : ''}
            ${contact.address ? `
              <div class="d-flex align-items-center gap-2 text-truncate">
                <i class="fa-solid fa-location-dot text-muted width-16"></i>
                <span class="text-truncate">${contact.address}</span>
              </div>
            ` : ''}
            ${contact.notes ? `
              <p class="x-small text-muted bg-light p-2 rounded-3 mb-0 mt-1">${contact.notes}</p>
            ` : ''}
          </div>
        </div>

        <div class="pt-3 border-top d-flex align-items-center justify-content-between">
          <div class="d-flex gap-2">
            <a href="tel:${contact.phone}" class="action-btn btn-call" title="Call">
              <i class="fa-solid fa-phone small"></i>
            </a>
            ${contact.email ? `
              <a href="mailto:${contact.email}" class="action-btn btn-mail" title="Email">
                <i class="fa-solid fa-envelope small"></i>
              </a>
            ` : ''}
          </div>
          <div class="d-flex gap-2">
            <button onclick="openEditModal(${contact.id})" class="action-btn btn-edit" title="Edit">
              <i class="fa-solid fa-pen small"></i>
            </button>
            <button onclick="deleteContact(${contact.id})" class="action-btn btn-delete" title="Delete">
              <i class="fa-solid fa-trash small"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

searchInput.addEventListener('input', renderAll);

renderAll();