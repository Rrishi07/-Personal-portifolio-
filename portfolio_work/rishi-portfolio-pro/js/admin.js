(() => {
  const config = window.PORTFOLIO_SUPABASE_CONFIG || {};
  const configured = config.url?.startsWith('https://') && config.anonKey && !config.anonKey.includes('PASTE_');
  const $ = (id) => document.getElementById(id);
  const authModal = $('owner-auth-modal');
  const editorModal = $('project-editor-modal');
  const ownerTools = $('owner-tools');
  const managedList = $('managed-project-list');
  let client = null;
  let currentUser = null;
  let projects = [];
  let certificates = [];
  let profileSettings = null;
  const profileDefaults = { email: 'rrishikk07@gmail.com', phone: '9851273152', photo_url: null };

  function message(id, text, error = false) {
    const el = $(id); if (!el) return;
    el.textContent = text; el.classList.toggle('is-error', error);
  }
  function showModal(el) { el.hidden = false; document.body.style.overflow = 'hidden'; }
  function hideModal(el) { el.hidden = true; if (authModal.hidden && editorModal.hidden && $('profile-settings-modal').hidden && $('certificate-manager-modal').hidden) document.body.style.overflow = ''; }
  function safeText(tag, className, value) { const el = document.createElement(tag); if (className) el.className = className; el.textContent = value || ''; return el; }

  if (configured && window.supabase?.createClient) {
    client = window.supabase.createClient(config.url, config.anonKey);
    client.auth.getSession().then(({ data }) => setSession(data.session));
    client.auth.onAuthStateChange((_event, session) => setSession(session));
  }

  async function setSession(session) {
    currentUser = session?.user || null;
    ownerTools.hidden = !currentUser;
    if (!currentUser && pageEditActive) togglePageEdit(false);
    $('owner-login-trigger').textContent = currentUser ? 'Sign out' : 'Owner sign in';
    await loadProjects();
    await loadProfileSettings();
    await loadPageContent();
    await loadCertificates();
  }

  async function loadProfileSettings() {
    if (!client) return;
    const { data, error } = await client.from('portfolio_settings').select('*').limit(1).maybeSingle();
    if (error) { console.warn('Profile settings could not be loaded:', error.message); return; }
    profileSettings = data || profileDefaults;
    if (currentUser) { $('profile-email').value = profileSettings.email || profileDefaults.email; $('profile-phone').value = profileSettings.phone || profileDefaults.phone; }
    applyProfileSettings(profileSettings);
    const preview = $('profile-photo-preview'); if (preview) { preview.replaceChildren(); if (profileSettings.photo_url) { const img = document.createElement('img'); img.src = profileSettings.photo_url; img.alt = 'Current profile photo'; preview.append(img); } }
  }

  function applyProfileSettings(settings) {
    const email = settings.email || profileDefaults.email;
    const phone = settings.phone || profileDefaults.phone;
    document.querySelectorAll('.contact-panel .email-link[href^="mailto:"]').forEach(a => { a.href = `mailto:${email}`; a.innerHTML = `${email} <span>↗</span>`; });
    document.querySelectorAll('.contact-panel .email-link[href^="tel:"]').forEach(a => { a.href = `tel:${phone.replace(/[^+\d]/g, '')}`; a.innerHTML = `${phone} <span>↗</span>`; });
    document.querySelectorAll('.contact-actions a[href^="https://wa.me/"]').forEach(a => { a.href = `https://wa.me/${phone.replace(/\D/g, '')}`; });
    const mark = $('brand-profile-mark');
    if (mark && settings.photo_url) { mark.classList.add('profile-photo-mark'); const img = document.createElement('img'); img.src = settings.photo_url; img.alt = 'Rishi profile photo'; mark.replaceChildren(img); }
  }

  // Owner-only editor for the existing portfolio page: text, labels, links and images.
  const pageTextSelector = 'main h1, main h2, main h3, main h4, main p, main .section-kicker, main .project-type, main .project-date, main .timeline-date, main .timeline-place, main .fact-label, main .wiki-category, main .wiki-bottom span, main .project-note, main .section-aside, main .cert-list, main .tag-row span, main .skill-tags span, main .nepal-metrics strong, main .nepal-metrics small, main a[href]';
  let pageEditActive = false;
  let pageSnapshot = null;
  let pageContent = {};
  function registerPageElements() {
    document.querySelectorAll(pageTextSelector).forEach((el, i) => { el.dataset.pageEditable = 'true'; el.dataset.pageKey = `text-${i}`; });
    document.querySelectorAll('main img').forEach((el, i) => { el.dataset.pageImage = 'true'; el.dataset.pageImageKey = `image-${i}`; });
    document.querySelectorAll('main a[href]').forEach((el, i) => { el.dataset.pageLinkKey = `link-${i}`; });
  }
  function applyPageContent(data) {
    pageContent = data || {};
    document.querySelectorAll('[data-page-key]').forEach(el => { const saved = pageContent[el.dataset.pageKey]; if (saved && typeof saved.html === 'string') el.innerHTML = saved.html; });
    document.querySelectorAll('[data-page-image-key]').forEach(el => { const saved = pageContent[el.dataset.pageImageKey]; if (saved?.src) el.src = saved.src; if (saved?.alt) el.alt = saved.alt; });
    document.querySelectorAll('[data-page-link-key]').forEach(el => { const saved = pageContent[el.dataset.pageLinkKey]; if (saved?.href) el.href = saved.href; });
  }
  async function loadPageContent() {
    if (!client) return;
    const { data, error } = await client.from('portfolio_content').select('content').eq('id', 'main-page').maybeSingle();
    if (error) { console.warn('Page content could not be loaded:', error.message); return; }
    applyPageContent(data?.content || {});
  }
  function togglePageEdit(active) {
    pageEditActive = active;
    document.body.classList.toggle('page-editing', active);
    document.querySelectorAll('[data-page-editable="true"]').forEach(el => { el.contentEditable = active ? 'true' : 'false'; el.spellcheck = active; });
    $('toggle-page-edit').hidden = active;
    $('save-page-edit').hidden = !active;
    $('cancel-page-edit').hidden = !active;
    if (active) {
      pageSnapshot = JSON.parse(JSON.stringify(pageContent));
      const hint = document.createElement('p'); hint.className = 'page-edit-hint'; hint.id = 'page-edit-hint'; hint.textContent = 'Edit text directly. Click any image to replace it. Save page changes when finished.';
      $('owner-tools').append(hint);
    } else $('page-edit-hint')?.remove();
  }
  async function savePageContent() {
    if (!client || !currentUser) return;
    const next = {};
    document.querySelectorAll('[data-page-key]').forEach(el => { next[el.dataset.pageKey] = { html: el.innerHTML }; });
    document.querySelectorAll('[data-page-image-key]').forEach(el => { next[el.dataset.pageImageKey] = { src: el.src, alt: el.alt }; });
    document.querySelectorAll('[data-page-link-key]').forEach(el => { next[el.dataset.pageLinkKey] = { href: el.href }; });
    const { error } = await client.from('portfolio_content').upsert({ id: 'main-page', owner_id: currentUser.id, content: next, updated_at: new Date().toISOString() }, { onConflict: 'id' });
    if (error) throw error;
    pageContent = next;
  }
  registerPageElements();
  $('toggle-page-edit').addEventListener('click', () => { if (currentUser) togglePageEdit(true); });
  $('cancel-page-edit').addEventListener('click', () => { applyPageContent(pageSnapshot || {}); togglePageEdit(false); });
  $('save-page-edit').addEventListener('click', async () => {
    const button = $('save-page-edit'); button.disabled = true; button.textContent = 'Saving…';
    try { await savePageContent(); togglePageEdit(false); alert('Portfolio page changes saved.'); }
    catch (error) { alert(`Could not save page changes: ${error.message}`); }
    finally { button.disabled = false; button.textContent = 'Save page changes'; }
  });
  let selectedPageImage = null;
  document.querySelectorAll('[data-page-image="true"]').forEach(img => img.addEventListener('click', () => { if (!pageEditActive || !currentUser) return; selectedPageImage = img; $('page-image-picker').click(); }));
  document.querySelectorAll('[data-page-link-key]').forEach(link => link.addEventListener('click', event => { if (!pageEditActive || !currentUser) return; event.preventDefault(); const nextUrl = prompt('Edit link destination URL:', link.href); if (nextUrl !== null && nextUrl.trim()) link.href = nextUrl.trim(); }));
  $('page-image-picker').addEventListener('change', async event => {
    const file = event.target.files[0]; if (!file || !selectedPageImage) return;
    try { selectedPageImage.src = await uploadFile(file, 'page-images'); alert('Image selected. Click Save page changes to publish it.'); }
    catch (error) { alert(`Image upload failed: ${error.message}`); }
    event.target.value = '';
  });

  async function loadProjects() {
    if (!client) return;
    const { data, error } = await client.from('portfolio_projects').select('*').order('created_at', { ascending: false });
    if (error) { message('project-editor-message', `Could not load projects: ${error.message}`, true); return; }
    projects = data || [];
    renderManagedProjects();
  }

  function renderManagedProjects() {
    managedList.replaceChildren();
    projects.forEach(project => {
      const card = document.createElement('article'); card.className = 'project-card managed-project-card';
      const art = document.createElement('div'); art.className = 'project-art managed-project-art';
      if (project.cover_url) { const img = document.createElement('img'); img.src = project.cover_url; img.alt = `${project.title} project cover`; art.append(img); }
      else art.append(safeText('span', 'managed-cover-placeholder', 'PROJECT / PORTFOLIO'));
      const content = document.createElement('div'); content.className = 'project-content';
      content.append(safeText('span', 'project-type', 'PERSONAL PROJECT'));
      content.append(safeText('h3', '', project.title));
      content.append(safeText('p', 'project-subtitle', project.subtitle));
      content.append(safeText('p', '', project.description));
      const tags = document.createElement('div'); tags.className = 'tag-row';
      (project.technologies || []).forEach(t => tags.append(safeText('span', '', t)));
      content.append(tags);
      const evidence = document.createElement('div'); evidence.className = 'managed-evidence';
      (project.evidence_urls || []).forEach((url, i) => { const img = document.createElement('img'); img.src = url; img.alt = `${project.title} evidence ${i + 1}`; img.addEventListener('click', () => openLightbox(url, img.alt)); evidence.append(img); });
      content.append(evidence);
      if (project.github_url) { const link = document.createElement('a'); link.className = 'project-open'; link.href = project.github_url; link.target = '_blank'; link.rel = 'noopener'; link.textContent = 'View source ↗'; content.append(link); }
      if (currentUser) {
        const actions = document.createElement('div'); actions.className = 'managed-actions';
        const edit = safeText('button', 'project-open', 'Edit project'); edit.type = 'button'; edit.addEventListener('click', () => openEditor(project));
        const del = safeText('button', 'project-open danger-action', 'Delete'); del.type = 'button'; del.addEventListener('click', () => deleteProject(project));
        actions.append(edit, del); content.append(actions);
      }
      card.append(art, content); managedList.append(card);
    });
  }

  $('owner-login-trigger').addEventListener('click', async () => {
    if (currentUser && client) {
      const { error } = await client.auth.signOut();
      if (error) alert(error.message);
      return;
    }
    if (!configured) {
      alert('Owner dashboard is not connected yet. Follow SUPABASE-SETUP.md to connect your private owner account.');
      return;
    }
    showModal(authModal);
  });

  $('owner-auth-form').addEventListener('submit', async event => {
    event.preventDefault();
    if (!client) return;
    message('owner-auth-message', 'Signing in…');
    const { error } = await client.auth.signInWithPassword({ email: $('owner-email').value.trim(), password: $('owner-password').value });
    if (error) message('owner-auth-message', error.message, true);
    else { message('owner-auth-message', 'Signed in.'); hideModal(authModal); }
  });

  $('open-profile-settings').addEventListener('click', async () => {
    if (!currentUser) return;
    await loadProfileSettings(); showModal($('profile-settings-modal'));
  });

  $('profile-settings-form').addEventListener('submit', async event => {
    event.preventDefault();
    if (!client || !currentUser) return message('profile-settings-message', 'Owner authentication is required.', true);
    const save = event.submitter; save.disabled = true; message('profile-settings-message', 'Saving profile settings…');
    try {
      let photoUrl = profileSettings?.photo_url || null;
      const photo = $('profile-photo').files[0];
      if (photo) photoUrl = await uploadFile(photo, 'profile');
      const payload = { owner_id: currentUser.id, email: $('profile-email').value.trim(), phone: $('profile-phone').value.trim(), photo_url: photoUrl, updated_at: new Date().toISOString() };
      const { error } = await client.from('portfolio_settings').upsert(payload, { onConflict: 'owner_id' });
      if (error) throw error;
      profileSettings = payload; applyProfileSettings(payload); message('profile-settings-message', 'Settings saved.');
      setTimeout(() => hideModal($('profile-settings-modal')), 500);
    } catch (error) { message('profile-settings-message', error.message || 'Could not save settings.', true); }
    finally { save.disabled = false; }
  });

  // Owner-only certificate upload and public certificate gallery.
  $('manage-certificates-button').addEventListener('click', async () => { if (!currentUser) return; await loadCertificates(); showModal($('certificate-manager-modal')); });
  async function loadCertificates() {
    if (!client) return;
    const { data, error } = await client.from('portfolio_certificates').select('*').order('created_at', { ascending: false });
    if (error) { console.warn('Certificates could not be loaded:', error.message); return; }
    certificates = data || []; renderCertificates();
  }
  function renderCertificates() {
    const gallery = $('certificate-gallery'); const ownerList = $('certificate-owner-list');
    gallery.replaceChildren(); ownerList?.replaceChildren();
    certificates.forEach(cert => {
      const card = document.createElement('article'); card.className = 'certificate-card';
      const title = safeText('h4', '', cert.title); card.append(title);
      if (cert.issuer) card.append(safeText('p', 'certificate-meta', cert.issuer));
      if (cert.issue_date) card.append(safeText('p', 'certificate-meta', cert.issue_date));
      const link = document.createElement('a'); link.className = 'certificate-open'; link.href = cert.file_url; link.target = '_blank'; link.rel = 'noopener'; link.textContent = 'View certificate ↗'; card.append(link); gallery.append(card);
      if (currentUser && ownerList) {
        const row = document.createElement('div'); row.className = 'certificate-owner-row'; row.append(safeText('span', '', cert.title));
        const edit = safeText('button', 'project-open', 'Edit'); edit.type = 'button'; edit.addEventListener('click', () => { $('certificate-id').value = cert.id; $('certificate-title').value = cert.title; $('certificate-issuer').value = cert.issuer || ''; $('certificate-date').value = cert.issue_date || ''; $('certificate-file').value = ''; });
        const del = safeText('button', 'project-open danger-action', 'Delete'); del.type = 'button'; del.addEventListener('click', async () => { if (!confirm(`Delete certificate “${cert.title}”?`)) return; const { error } = await client.from('portfolio_certificates').delete().eq('id', cert.id).eq('owner_id', currentUser.id); if (error) message('certificate-message', error.message, true); else await loadCertificates(); });
        row.append(edit, del); ownerList.append(row);
      }
    });
    if (!certificates.length) gallery.append(safeText('p', 'certificate-empty', 'Certificates will appear here when uploaded.'));
  }
  $('certificate-form').addEventListener('submit', async event => {
    event.preventDefault(); if (!client || !currentUser) return message('certificate-message', 'Owner authentication is required.', true);
    const button = event.submitter; button.disabled = true; message('certificate-message', 'Uploading certificate…');
    try {
      const id = $('certificate-id').value; const previous = certificates.find(c => c.id === id); let fileUrl = previous?.file_url || null;
      const file = $('certificate-file').files[0]; if (file) fileUrl = await uploadFile(file, 'certificates');
      if (!fileUrl) throw new Error('Choose a certificate file before saving.');
      const payload = { owner_id: currentUser.id, title: $('certificate-title').value.trim(), issuer: $('certificate-issuer').value.trim(), issue_date: $('certificate-date').value.trim(), file_url: fileUrl, updated_at: new Date().toISOString() };
      const query = id ? client.from('portfolio_certificates').update(payload).eq('id', id).eq('owner_id', currentUser.id) : client.from('portfolio_certificates').insert(payload);
      const { error } = await query; if (error) throw error; $('certificate-form').reset(); $('certificate-id').value = ''; message('certificate-message', 'Certificate saved.'); await loadCertificates();
    } catch (error) { message('certificate-message', error.message || 'Could not save certificate.', true); }
    finally { button.disabled = false; }
  });
  $('profile-photo').addEventListener('change', event => { const file = event.target.files[0]; const preview = $('profile-photo-preview'); preview.replaceChildren(); if (file) { const img = document.createElement('img'); img.src = URL.createObjectURL(file); img.alt = 'Selected profile photo preview'; preview.append(img); } });

  $('add-project-button').addEventListener('click', () => openEditor());
  function openEditor(project = null) {
    $('project-editor-title').textContent = project ? 'Edit project' : 'Add a project';
    $('edit-project-id').value = project?.id || '';
    $('project-title').value = project?.title || '';
    $('project-subtitle').value = project?.subtitle || '';
    $('project-description').value = project?.description || '';
    $('project-tech').value = (project?.technologies || []).join(', ');
    $('project-github').value = project?.github_url || '';
    $('project-cover').value = ''; $('project-evidence').value = '';
    message('project-editor-message', ''); showModal(editorModal);
  }

  async function uploadFile(file, folder) {
    if (file.size > 10 * 1024 * 1024) throw new Error('File is larger than 10 MB.');
    const allowed = ['image/png','image/jpeg','image/webp','application/pdf'];
    if (!allowed.includes(file.type)) throw new Error('Unsupported file type. Use PDF, JPG, PNG or WebP.');
    const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`;
    const path = `${currentUser.id}/${folder}/${safeName}`;
    const { error } = await client.storage.from('portfolio-media').upload(path, file, { upsert: false, contentType: file.type });
    if (error) throw error;
    const { data } = client.storage.from('portfolio-media').getPublicUrl(path);
    return data.publicUrl;
  }

  $('project-editor-form').addEventListener('submit', async event => {
    event.preventDefault();
    if (!client || !currentUser) return message('project-editor-message', 'Owner authentication is required.', true);
    const save = event.submitter; save.disabled = true; message('project-editor-message', 'Saving project and uploading images…');
    try {
      const id = $('edit-project-id').value;
      const previous = projects.find(p => p.id === id);
      let coverUrl = previous?.cover_url || null;
      const coverFile = $('project-cover').files[0];
      if (coverFile) coverUrl = await uploadFile(coverFile, 'covers');
      const evidenceUrls = [...(previous?.evidence_urls || [])];
      for (const file of $('project-evidence').files) evidenceUrls.push(await uploadFile(file, 'evidence'));
      const payload = {
        owner_id: currentUser.id,
        title: $('project-title').value.trim(),
        subtitle: $('project-subtitle').value.trim(),
        description: $('project-description').value.trim(),
        technologies: $('project-tech').value.split(',').map(x => x.trim()).filter(Boolean),
        github_url: $('project-github').value.trim() || null,
        cover_url: coverUrl,
        evidence_urls: evidenceUrls
      };
      const query = id ? client.from('portfolio_projects').update(payload).eq('id', id).eq('owner_id', currentUser.id) : client.from('portfolio_projects').insert(payload);
      const { error } = await query;
      if (error) throw error;
      hideModal(editorModal); await loadProjects();
    } catch (error) { message('project-editor-message', error.message || 'Could not save project.', true); }
    finally { save.disabled = false; }
  });

  async function deleteProject(project) {
    if (!client || !currentUser || !confirm(`Delete “${project.title}”? This cannot be undone.`)) return;
    const { error } = await client.from('portfolio_projects').delete().eq('id', project.id).eq('owner_id', currentUser.id);
    if (error) alert(error.message); else await loadProjects();
  }

  document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => hideModal($(button.dataset.close))));
  [authModal, editorModal].forEach(modal => modal.addEventListener('click', e => { if (e.target === modal) hideModal(modal); }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!authModal.hidden) hideModal(authModal); if (!editorModal.hidden) hideModal(editorModal); $('image-lightbox').hidden = true; } });

  const lightbox = $('image-lightbox');
  function openLightbox(url, alt) { $('lightbox-image').src = url; $('lightbox-image').alt = alt; lightbox.hidden = false; }
  $('image-lightbox-close').addEventListener('click', () => { lightbox.hidden = true; });
  lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.hidden = true; });

  // Add a lightbox to all evidence thumbnails in the portfolio, including this project's charts.
  document.querySelectorAll('.evidence-thumb').forEach(img => img.addEventListener('click', () => openLightbox(img.src, img.alt)));
})();
