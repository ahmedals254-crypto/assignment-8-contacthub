(() => {
  'use strict';

  var STORAGE_KEY = 'contactHubContacts';
  var $ = (selector) => document.querySelector(selector);
  var rowData = $('#rowData');
  var favoritesList = $('#favoritesList');
  var emergencyList = $('#emergencyList');
  var form = $('#contactForm');
  var modalElement = $('#addContactModal');
  var modal = window.bootstrap ? bootstrap.Modal.getOrCreateInstance(modalElement) : null;
  var editingId = null;
  var selectedPhoto = '';

  var starterContacts = [
    {
      id: 'contact-alyssa', name: 'Alyssa Larsen', phone: '01050079305',
      email: 'hevufohejy@mailinator.com', address: 'Possimus veniam co',
      group: 'other', notes: '', favorite: false, emergency: false, photo: ''
    },
    {
      id: 'contact-uta', name: 'Uta Salas', phone: '01050079307',
      email: 'damuluvuca@mailinator.com', address: 'Architecto omnis qui',
      group: 'family', notes: '', favorite: true, emergency: true, photo: ''
    }
  ];

  function loadContacts() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      return saved === null ? starterContacts : JSON.parse(saved);
    } catch (error) {
      console.warn('Could not read saved contacts:', error);
      return starterContacts;
    }
  }

  var contacts = loadContacts();
  if (!Array.isArray(contacts)) contacts = starterContacts;

  function saveContacts() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
  }

  function escapeHTML(value = '') {
    return String(value).replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function initials(name) {
    return String(name).trim().split(/\s+/).slice(0, 2).map(part => part[0] || '').join('').toUpperCase();
  }

  function colorFor(contact) {
    var colors = ['bg-primary', 'bg-danger', 'bg-success', 'bg-warning', 'bg-info'];
    var total = 0;
    for (var char of contact.name) total += char.charCodeAt(0);
    return colors[total % colors.length];
  }

  function showMessage(title, text, icon = 'success') {
    if (window.Swal) return Swal.fire({ title, text, icon, confirmButtonColor: '#6d28d9' });
    window.alert(`${title}\n${text}`);
    return Promise.resolve({ isConfirmed: true });
  }

  function renderContact(contact) {
    var group = contact.group || 'other';
    var avatar = contact.photo
      ? `<img src="${contact.photo}" alt="${escapeHTML(contact.name)}">`
      : escapeHTML(initials(contact.name));
    return `
      <div class="col-md-6" data-contact-id="${escapeHTML(contact.id)}">
        <article class="contact-card">
          <div class="contact-header">
            <div class="contact-avatar ${colorFor(contact)} ${contact.favorite ? 'favorite' : ''} ${contact.emergency ? 'emergency' : ''}">${avatar}</div>
            <div class="contact-info"><h4>${escapeHTML(contact.name)}</h4></div>
          </div>
          <div class="contact-details">
            <div class="contact-detail phone"><i class="fas fa-phone"></i><span>${escapeHTML(contact.phone)}</span></div>
            ${contact.email ? `<div class="contact-detail email"><i class="fas fa-envelope"></i><span>${escapeHTML(contact.email)}</span></div>` : ''}
            ${contact.address ? `<div class="contact-detail address"><i class="fas fa-map-marker-alt"></i><span>${escapeHTML(contact.address)}</span></div>` : ''}
          </div>
          <div class="contact-tags">
            <span class="tag ${escapeHTML(group)}">${escapeHTML(group.charAt(0).toUpperCase() + group.slice(1))}</span>
            ${contact.emergency ? '<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>' : ''}
          </div>
          <div class="contact-actions">
            <a class="contact-action call" title="Call" href="tel:${escapeHTML(contact.phone)}"><i class="fas fa-phone"></i></a>
            <a class="contact-action email" title="Email" href="mailto:${escapeHTML(contact.email || '')}" ${contact.email ? '' : 'aria-disabled="true"'}><i class="fas fa-envelope"></i></a>
            <button type="button" class="contact-action favorite ${contact.favorite ? 'active' : ''}" data-action="favorite" title="Favorite"><i class="${contact.favorite ? 'fas' : 'far'} fa-star"></i></button>
            <button type="button" class="contact-action emergency ${contact.emergency ? 'active' : ''}" data-action="emergency" title="Emergency"><i class="${contact.emergency ? 'fas' : 'far'} fa-heart"></i></button>
            <button type="button" class="contact-action" data-action="edit" title="Edit"><i class="fas fa-edit"></i></button>
            <button type="button" class="contact-action delete" data-action="delete" title="Delete"><i class="fas fa-trash"></i></button>
          </div>
        </article>
      </div>`;
  }

  function renderSidebarContact(contact, type) {
    var avatar = contact.photo
      ? `<img src="${contact.photo}" alt="${escapeHTML(contact.name)}">`
      : escapeHTML(initials(contact.name));
    return `<div class="sidebar-contact-card">
      <div class="sidebar-contact-avatar ${colorFor(contact)}">${avatar}</div>
      <div class="sidebar-contact-info"><h5>${escapeHTML(contact.name)}</h5><p>${escapeHTML(contact.phone)}</p></div>
      <a class="sidebar-call-btn ${type === 'favorite' ? 'favorites-call' : 'emergency-call'}" href="tel:${escapeHTML(contact.phone)}" title="Call ${escapeHTML(contact.name)}"><i class="fas fa-phone"></i></a>
    </div>`;
  }

  function render() {
    var query = ($('#searchInput').value || '').trim().toLowerCase();
    var filtered = contacts.filter(contact =>
      [contact.name, contact.phone, contact.email, contact.address].some(value => String(value || '').toLowerCase().includes(query))
    );

    rowData.innerHTML = filtered.length
      ? filtered.map(renderContact).join('')
      : '<div class="col-12"><p class="alert alert-light text-center mb-0">No contacts found</p></div>';

    var favorites = contacts.filter(contact => contact.favorite);
    var emergencies = contacts.filter(contact => contact.emergency);
    favoritesList.innerHTML = favorites.length ? favorites.map(contact => renderSidebarContact(contact, 'favorite')).join('') : '<div class="empty-state">No favorites yet</div>';
    emergencyList.innerHTML = emergencies.length ? emergencies.map(contact => renderSidebarContact(contact, 'emergency')).join('') : '<div class="empty-state">No emergency contacts</div>';

    $('#totalContacts').textContent = contacts.length;
    $('#favoritesCount').textContent = favorites.length;
    $('#emergencyCount').textContent = emergencies.length;
    $('#contactsCount').textContent = contacts.length;
  }

  function resetForm() {
    form.reset();
    editingId = null;
    selectedPhoto = '';
    $('#contactPhotoPreview')?.remove();
    var preview = $('.contact-photo-preview');
    if (preview) preview.innerHTML = '<i class="fas fa-user"></i>';
    $('#addContactModalLabel').textContent = 'Add New Contact';
    $('#saveContactBtn').classList.remove('d-none');
    $('#updateContactBtn').classList.add('d-none');
  }

  function openEdit(contact) {
    resetForm();
    editingId = contact.id;
    $('#fullName').value = contact.name || '';
    $('#phoneNumber').value = contact.phone || '';
    $('#emailAddress').value = contact.email || '';
    $('#address').value = contact.address || '';
    $('#group').value = contact.group || '';
    $('#notes').value = contact.notes || '';
    $('#isFavorite').checked = !!contact.favorite;
    $('#isEmergency').checked = !!contact.emergency;
    selectedPhoto = contact.photo || '';
    if (selectedPhoto) $('.contact-photo-preview').innerHTML = `<img src="${selectedPhoto}" alt="Contact photo" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`;
    $('#addContactModalLabel').textContent = 'Edit Contact';
    $('#saveContactBtn').classList.add('d-none');
    $('#updateContactBtn').classList.remove('d-none');
    modal?.show();
  }

  function getFormContact() {
    var name = $('#fullName').value.trim();
    var phone = $('#phoneNumber').value.trim();
    var email = $('#emailAddress').value.trim();
    if (!name || !phone) {
      showMessage('Missing information', 'Please enter the contact name and phone number.', 'warning');
      return null;
    }
    if (!/^[+\d\s().-]{7,20}$/.test(phone)) {
      showMessage('Invalid phone number', 'Please enter a valid phone number.', 'warning');
      return null;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showMessage('Invalid email', 'Please enter a valid email address.', 'warning');
      return null;
    }
    return {
      id: editingId || `contact-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      name, phone, email, address: $('#address').value.trim(), group: $('#group').value || 'other',
      notes: $('#notes').value.trim(), favorite: $('#isFavorite').checked,
      emergency: $('#isEmergency').checked, photo: selectedPhoto
    };
  }

  function saveContact(isUpdate) {
    if (!form.reportValidity()) return;
    var contact = getFormContact();
    if (!contact) return;
    if (isUpdate) {
      var index = contacts.findIndex(item => item.id === editingId);
      if (index !== -1) contacts[index] = contact;
    } else {
      contacts.unshift(contact);
    }
    saveContacts();
    render();
    modal?.hide();
    resetForm();
    showMessage(isUpdate ? 'Contact updated' : 'Contact added', `${contact.name} has been saved successfully.`);
  }

  $('#saveContactBtn').addEventListener('click', () => saveContact(false));
  $('#updateContactBtn').addEventListener('click', () => saveContact(true));
  $('#addContactBtn').addEventListener('click', resetForm);
  modalElement.addEventListener('hidden.bs.modal', resetForm);
  $('#searchInput').addEventListener('input', render);

  rowData.addEventListener('click', async (event) => {
    var button = event.target.closest('button[data-action]');
    if (!button) return;
    var card = button.closest('[data-contact-id]');
    var contact = contacts.find(item => item.id === card?.dataset.contactId);
    if (!contact) return;
    var action = button.dataset.action;

    if (action === 'edit') openEdit(contact);
    if (action === 'favorite' || action === 'emergency') {
      contact[action] = !contact[action];
      saveContacts();
      render();
    }
    if (action === 'delete') {
      var confirmed = false;
      if (window.Swal) {
        var result = await Swal.fire({ title: 'Delete contact?', text: `Are you sure you want to delete ${contact.name}?`, icon: 'warning', showCancelButton: true, confirmButtonText: 'Yes, delete', cancelButtonText: 'Cancel', confirmButtonColor: '#dc3545' });
        confirmed = result.isConfirmed;
      } else {
        confirmed = window.confirm(`Delete ${contact.name}?`);
      }
      if (confirmed) {
        contacts = contacts.filter(item => item.id !== contact.id);
        saveContacts();
        render();
        showMessage('Deleted', `${contact.name} was deleted.`);
      }
    }
  });

  $('#photoInput').addEventListener('change', (event) => {
    var file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showMessage('Invalid file', 'Please choose an image file.', 'warning');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showMessage('Image too large', 'Please choose an image smaller than 2 MB.', 'warning');
      event.target.value = '';
      return;
    }
    var reader = new FileReader();
    reader.onload = () => {
      selectedPhoto = reader.result;
      $('.contact-photo-preview').innerHTML = `<img src="${selectedPhoto}" alt="Contact photo" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`;
    };
    reader.readAsDataURL(file);
  });

  render();
})();
