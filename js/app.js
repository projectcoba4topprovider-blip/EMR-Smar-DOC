/**
 * EMR TOP - Main Application Controller
 * Handles Screen Transitions, Patient Cards, Document Grid, Modals, and Doctor Signatures
 */

document.addEventListener('DOMContentLoaded', () => {
  // State
  let currentPatient = null;
  let activeDoc = null;
  let currentView = 'view-patients'; // 'view-patients', 'view-patient-docs', 'view-doc-editor'
  let canvasEngine = null;

  // Signature Pad State
  let sigPadDrawing = false;
  let sigPadCtx = null;
  let sigColor = '#0044cc';

  // DOM Elements
  const viewPatients = document.getElementById('view-patients');
  const viewPatientDocs = document.getElementById('view-patient-docs');
  const viewDocEditor = document.getElementById('view-doc-editor');

  const patientsGrid = document.getElementById('patients-grid');
  const documentsGrid = document.getElementById('documents-grid');

  const patientSearchInput = document.getElementById('patient-search-input');
  const docSearchInput = document.getElementById('doc-search-input');
  const filterLocation = document.getElementById('filter-location-1');
  const filterDocType = document.getElementById('doc-type-filter');

  // Modals
  const modalForward = document.getElementById('modal-forward-doc');
  const modalCreate = document.getElementById('modal-create-doc');
  const modalSigPad = document.getElementById('modal-signature-pad');

  // Dock items (Matching exact provided layout)
  const dockHome = document.getElementById('dock-btn-home');
  const dockPharmacy = document.getElementById('dock-btn-pharmacy');
  const dockHistory = document.getElementById('dock-btn-history');
  const dockSettings = document.getElementById('dock-btn-settings');
  const dockProfile = document.getElementById('dock-btn-profile');

  // Initialize
  initApp();

  function initApp() {
    try { renderPatientsList(); } catch (e) { console.error('renderPatientsList error:', e); }
    try { setupNavigationEvents(); } catch (e) { console.error('setupNavigationEvents error:', e); }
    try { setupFilters(); } catch (e) { console.error('setupFilters error:', e); }
    try { setupModals(); } catch (e) { console.error('setupModals error:', e); }
    try { setupSignaturePad(); } catch (e) { console.error('setupSignaturePad error:', e); }
    try { setupEditorToolbar(); } catch (e) { console.error('setupEditorToolbar error:', e); }
    try { setupClock(); } catch (e) { console.error('setupClock error:', e); }
    try { setupPharmacyQueue(); } catch (e) { console.error('setupPharmacyQueue error:', e); }
    try { setupArchiveView(); } catch (e) { console.error('setupArchiveView error:', e); }
    try { setupSettingsTemplates(); } catch (e) { console.error('setupSettingsTemplates error:', e); }
    try { setupCreateTemplateView(); } catch (e) { console.error('setupCreateTemplateView error:', e); }
    console.log('EMR TOP: App initialized successfully');
  }

  // Live Digital Clock
  function setupClock() {
    const updateTime = () => {
      const now = new Date();
      const hours = now.getHours().toString().padStart(2, '0');
      const mins = now.getMinutes().toString().padStart(2, '0');
      const statusEl = document.getElementById('status-time');
      if (statusEl) statusEl.textContent = `${hours}:${mins}`;
    };
    updateTime();
    setInterval(updateTime, 30000);
  }

  // ================= 1. VIEW SWITCHING & ROUTING =================
  function switchView(viewId) {
    document.querySelectorAll('.app-view').forEach(v => v.classList.remove('active'));
    const target = document.getElementById(viewId);
    if (target) {
      target.classList.add('active');
      currentView = viewId;
      window.scrollTo({ top: 0, behavior: 'smooth' });

      // Update Dock Highlight
      document.querySelectorAll('.dock-item').forEach(btn => btn.classList.remove('active'));
      if (viewId === 'view-patients' || viewId === 'view-patient-docs' || viewId === 'view-doc-editor') {
        if (dockHome) dockHome.classList.add('active');
      } else if (viewId === 'view-pharmacy') {
        if (dockPharmacy) dockPharmacy.classList.add('active');
        renderPharmacyQueue();
      } else if (viewId === 'view-history') {
        if (dockHistory) dockHistory.classList.add('active');
        onEnterArchiveView();
      } else if (viewId === 'view-settings' || viewId === 'view-create-template') {
        if (dockSettings) dockSettings.classList.add('active');
        if (viewId === 'view-settings') renderSettingsTemplates();
      }

      // Initialize canvas engine if entering editor view
      if (viewId === 'view-doc-editor') {
        initEditorCanvas();
      }
    }
  }

  function setupNavigationEvents() {
    // Back from docs to patients
    document.getElementById('btn-back-to-patients').addEventListener('click', () => {
      switchView('view-patients');
    });

    // Back/Cancel from editor to docs
    const backToDocsBtn = document.getElementById('btn-back-to-docs') || document.getElementById('btn-cancel-doc-edit');
    if (backToDocsBtn) {
      backToDocsBtn.addEventListener('click', () => {
        switchView('view-patient-docs');
      });
    }

    // Browser back button (if exists)
    const browserBackBtn = document.getElementById('browser-back-btn');
    if (browserBackBtn) {
      browserBackBtn.addEventListener('click', () => {
        if (currentView === 'view-doc-editor') {
          switchView(viewerOriginView || 'view-patient-docs');
        } else if (currentView === 'view-patient-docs') {
          switchView('view-patients');
        } else if (currentView === 'view-pharmacy' || currentView === 'view-history' || currentView === 'view-settings') {
          switchView('view-patients');
        }
      });
    }

    // 1. Dock Home (หน้าหลัก)
    if (dockHome) {
      dockHome.addEventListener('click', () => switchView('view-patients'));
    }

    // 2. Dock Pharmacy (ห้องยา)
    if (dockPharmacy) {
      dockPharmacy.addEventListener('click', () => switchView('view-pharmacy'));
    }

    // 3. Dock History (เอกสารย้อนหลัง)
    if (dockHistory) {
      dockHistory.addEventListener('click', () => switchView('view-history'));
    }

    // 4. Dock Settings (ตั้งค่า)
    if (dockSettings) {
      dockSettings.addEventListener('click', () => switchView('view-settings'));
    }

    // 5. Dock Profile / Avatar (ข้อมูลแพทย์)
    if (dockProfile) {
      dockProfile.addEventListener('click', () => {
        const modalProf = document.getElementById('modal-doctor-profile');
        if (modalProf) {
          modalProf.classList.add('open');
        } else {
          showToast('ข้อมูลแพทย์', 'นพ. ธนกฤต วิโรจน์กุล (ว.45892) ประจำแผนกศัลยกรรม');
        }
      });
    }

    // Button in settings to draw new signature
    const btnOpenSigPadSettings = document.getElementById('btn-open-sig-pad-settings');
    if (btnOpenSigPadSettings) {
      btnOpenSigPadSettings.addEventListener('click', () => {
        const modal = document.getElementById('modal-signature-pad');
        if (modal) modal.classList.add('open');
      });
    }

    // Quick Add Button (if exists)
    const quickNewDocBtn = document.getElementById('btn-quick-new-doc');
    if (quickNewDocBtn) {
      quickNewDocBtn.addEventListener('click', () => {
        if (!currentPatient) {
          currentPatient = DataService.getPatients()[0];
        }
        openCreateDocModal();
      });
    }
  }

  // ================= 2. VIEW 1: PATIENTS LIST RENDERING (IMAGE 1) =================
  function renderPatientsList() {
    const patients = DataService.getPatients();
    const query = patientSearchInput.value.trim().toLowerCase();
    const locFilter = filterLocation.value;

    const filtered = patients.filter(p => {
      const matchQuery = !query || 
        p.name.toLowerCase().includes(query) || 
        p.hn.toLowerCase().includes(query) || 
        p.ward.toLowerCase().includes(query) ||
        (p.documents && p.documents.some(d => d.title.toLowerCase().includes(query)));
      
      const matchLoc = locFilter === 'all' || p.department === locFilter;
      return matchQuery && matchLoc;
    });

    // Update stats
    document.getElementById('stat-total-patients').textContent = filtered.length;
    let totalDocs = 0;
    let totalAlerts = 0;
    filtered.forEach(p => {
      totalDocs += (p.documents ? p.documents.length : 0);
      if (p.vitals && p.vitals.o2Alert) totalAlerts++;
    });
    document.getElementById('stat-total-docs').textContent = totalDocs;
    document.getElementById('stat-o2-alert').textContent = totalAlerts;

    patientsGrid.innerHTML = '';

    if (filtered.length === 0) {
      patientsGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 40px 20px; color: #64748b; background: white; border-radius: 12px; border: 1px dashed #cbd5e1;">
          <i class="fa-regular fa-folder-open" style="font-size: 36px; margin-bottom: 10px; color: #94a3b8;"></i>
          <p style="font-size: 15px; font-weight: 600;">ไม่พบข้อมูลผู้ป่วยหรือเอกสารที่ตรงกับเงื่อนไข</p>
        </div>
      `;
      return;
    }

    filtered.forEach(patient => {
      const card = createPatientCard(patient);
      patientsGrid.appendChild(card);
    });
  }

  function createPatientCard(patient) {
    const card = document.createElement('div');
    card.className = 'patient-card';

    const genderSymbol = patient.gender === 'female' ? '♀' : '♂';
    const genderClass = patient.gender === 'female' ? 'female' : 'male';
    const o2Class = patient.vitals.o2Alert ? 'o2-alert-text' : '';

    card.innerHTML = `
      <div>
        <div class="patient-card-header">
          <div class="patient-avatar-container">
            <img src="${patient.avatar || 'images/avatar-female.jpg'}" alt="${patient.name}" class="patient-avatar-img" onerror="this.src='images/avatar-female.jpg'">
          </div>
          <div class="patient-card-info">
            <div class="patient-name-title">
              <span>${patient.name}</span>
              <span class="gender-icon ${genderClass}">${genderSymbol}</span>
            </div>
            <div class="patient-sub-meta">
              <div>อายุ: <strong>${patient.age}</strong></div>
              <div>HN: <strong>${patient.hn}</strong></div>
              <div class="ward-text">ห้อง: ${patient.ward}</div>
            </div>
          </div>
        </div>

        <div class="patient-vitals-box">
          <div class="vitals-row">
            <div class="vital-chunk">BP: <strong>${patient.vitals.bt} C</strong></div>
            <div class="vital-chunk">PR: <strong>${patient.vitals.pr_raw}</strong></div>
            <div class="vital-chunk">RR: <strong>${patient.vitals.rr_raw}</strong></div>
          </div>
          <div class="vitals-row">
            <div class="vital-chunk">BP: <strong>${patient.vitals.bp_raw}</strong></div>
            <div class="vital-chunk ${o2Class}">O2sat: <strong>${patient.vitals.o2sat}</strong></div>
          </div>
          <div class="vitals-divider-line"></div>
          <div class="vitals-row">
            <div class="vital-chunk">BMI: <strong>${patient.vitals.bmi}</strong></div>
            <div class="vital-chunk">Height: <strong>${patient.vitals.height_raw}</strong></div>
          </div>
          <div class="vitals-row">
            <div class="vital-chunk">รอบเอว: <strong>${patient.vitals.waist_raw}</strong></div>
            <div class="vital-chunk">Weight: <strong>${patient.vitals.weight_raw}</strong></div>
          </div>
        </div>
      </div>

      <div class="patient-card-actions">
        <button class="btn-card-forward" data-forward-id="${patient.id}">
          <i class="fa-solid fa-arrow-left"></i> ส่งต่อเอกสาร
        </button>
        <button class="btn-card-view" data-view-id="${patient.id}">
          <i class="fa-regular fa-eye"></i> ดูเอกสาร
        </button>
      </div>
    `;

    // Event handlers
    card.querySelector('[data-forward-id]').addEventListener('click', (e) => {
      e.stopPropagation();
      openForwardModal(patient);
    });

    card.querySelector('[data-view-id]').addEventListener('click', (e) => {
      e.stopPropagation();
      openPatientDocumentsView(patient);
    });

    card.addEventListener('click', () => {
      openPatientDocumentsView(patient);
    });

    return card;
  }

  // ================= 3. VIEW 2: PATIENT DOCUMENTS HUB (IMAGE 2) =================
  function openPatientDocumentsView(patient) {
    currentPatient = patient;
    updatePatientHeaderBanner(patient);
    renderDocumentsList(patient);
    switchView('view-patient-docs');
  }

  function updatePatientHeaderBanner(patient) {
    document.getElementById('banner-patient-img').src = patient.avatar;
    document.getElementById('banner-patient-name').textContent = patient.name;
    document.getElementById('banner-patient-age').textContent = patient.age;
    document.getElementById('banner-patient-hn').textContent = patient.hn;
    document.getElementById('banner-patient-ward').textContent = `${patient.ward} (${patient.bed})`;

    const genderTag = document.getElementById('banner-gender-tag');
    genderTag.textContent = patient.gender === 'female' ? '♀' : '♂';
    genderTag.className = `patient-banner-gender-tag ${patient.gender}`;

    // Vitals
    document.getElementById('val-bt').innerHTML = `${patient.vitals.bt} <span class="vital-unit">°C</span>`;
    document.getElementById('val-bp').textContent = patient.vitals.bp;
    document.getElementById('val-pr').innerHTML = `${patient.vitals.pr} <span class="vital-unit">bpm</span>`;
    document.getElementById('val-rr').innerHTML = `${patient.vitals.rr} <span class="vital-unit">/min</span>`;
    
    const o2Val = document.getElementById('val-o2');
    o2Val.textContent = patient.vitals.o2sat;
    if (patient.vitals.o2Alert) {
      o2Val.className = 'vital-value text-amber';
    } else {
      o2Val.className = 'vital-value text-teal';
    }

    document.getElementById('val-bmi').textContent = patient.vitals.bmi;
    document.getElementById('val-bmi-detail').textContent = `ส:${patient.vitals.height_raw.replace(' cm.', 'cm')} น:${patient.vitals.weight_raw.replace(' kg.', 'kg')}`;

    document.getElementById('val-height').textContent = patient.vitals.height;
    document.getElementById('val-weight').textContent = patient.vitals.weight;
    document.getElementById('val-waist').textContent = patient.vitals.waist;
    document.getElementById('val-record-time').textContent = patient.vitals.recordedAt;
  }

  function renderDocumentsList(patient) {
    const query = docSearchInput.value.trim().toLowerCase();
    const typeFilter = filterDocType.value;

    const docs = patient.documents || [];
    const filteredDocs = docs.filter(d => {
      const matchQuery = !query || d.title.toLowerCase().includes(query);
      const matchType = typeFilter === 'all' || d.type === typeFilter;
      return matchQuery && matchType;
    });

    document.getElementById('doc-count-badge').textContent = `${filteredDocs.length} เอกสาร`;
    documentsGrid.innerHTML = '';

    if (filteredDocs.length === 0) {
      documentsGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 40px 20px; color: #64748b; background: white; border-radius: 12px; border: 1px dashed #cbd5e1;">
          <i class="fa-regular fa-file-excel" style="font-size: 36px; margin-bottom: 10px; color: #94a3b8;"></i>
          <p style="font-size: 15px; font-weight: 600;">ยังไม่มีเอกสารในหมวดหมู่นี้</p>
          <button class="create-new-doc-btn" style="margin: 12px auto 0 auto;" id="btn-empty-create">
            <i class="fa-solid fa-plus"></i> สร้างเอกสารใหม่
          </button>
        </div>
      `;
      const btn = document.getElementById('btn-empty-create');
      if (btn) btn.addEventListener('click', openCreateDocModal);
      return;
    }

    filteredDocs.forEach(doc => {
      const card = createDocumentCard(doc, patient);
      documentsGrid.appendChild(card);
    });
  }

  function createDocumentCard(doc, patient) {
    const card = document.createElement('div');
    card.className = 'document-card';

    card.innerHTML = `
      <div>
        <h4 class="doc-card-title">${doc.title}</h4>
        <div class="doc-card-meta">
          <div>สร้างเมื่อ ${doc.createdAt}</div>
          <div>จำนวน ${doc.pages || 16} หน้า</div>
        </div>

        <div class="doc-thumbnail-wrap">
          <img src="${doc.thumbnail || 'images/doc-paper.jpg'}" alt="${doc.title}" class="doc-thumb-img" onerror="this.src='images/doc-paper.jpg'">
          <span class="doc-type-tag">${getTypeLabel(doc.type)}</span>
        </div>
      </div>

      <div class="doc-card-actions">
        <button class="btn-doc-view" data-open-doc="${doc.id}">
          <i class="fa-regular fa-eye"></i> ดูเอกสาร
        </button>
        <button class="btn-doc-icon edit-icon" data-edit-doc="${doc.id}" title="แก้ไขเอกสาร">
          <i class="fa-regular fa-pen-to-square"></i>
        </button>
        <button class="btn-doc-icon delete-icon" data-delete-doc="${doc.id}" title="ลบเอกสาร">
          <i class="fa-regular fa-trash-can"></i>
        </button>
      </div>
    `;

    // Event listeners
    card.querySelector('[data-open-doc]').addEventListener('click', () => openDocumentEditor(doc, 'preview'));
    card.querySelector('[data-edit-doc]').addEventListener('click', () => openDocumentEditor(doc, 'edit'));
    card.querySelector('[data-delete-doc]').addEventListener('click', () => {
      if (confirm(`คุณต้องการลบเอกสาร "${doc.title}" ใช่หรือไม่?`)) {
        DataService.deleteDocument(patient.id, doc.id);
        const updatedPatient = DataService.getPatientById(patient.id);
        currentPatient = updatedPatient;
        renderDocumentsList(updatedPatient);
        showToast('ลบเอกสารแล้ว', `ลบ "${doc.title}" สำเร็จ`);
      }
    });

    return card;
  }

  function getTypeLabel(type) {
    const map = {
      medical_certificate: 'ใบรับรองแพทย์',
      progress_note: 'Progress Note',
      doctor_order: 'ใบสั่งยา',
      lab_report: 'ผลแล็บ Lab',
      consent: 'Informed Consent',
      billing_sheet: 'ใบสรุปการรักษา'
    };
    return map[type] || 'เอกสารเวชระเบียน';
  }

  // ================= 4. VIEW 3: DOCUMENT VIEWER & EDITOR =================
  let currentViewerMode = 'preview'; // 'preview' or 'edit'
  let viewerOriginView = 'view-patient-docs';
  let defaultSheetItemsHTML = null;
  let defaultSheetNotesHTML = null;

  function populateSheetData(doc) {
    const itemsBody = document.getElementById('sheet-items-body');
    const notesVal = document.getElementById('sheet-notes-val');
    const badgeTh = document.getElementById('sheet-badge-th');
    const badgeEn = document.getElementById('sheet-badge-en');
    const badgeOrig = document.getElementById('sheet-badge-orig');
    const supplierVal = document.getElementById('sheet-supplier-val');
    const dateVal = document.getElementById('sheet-date-val');
    const contactVal = document.getElementById('sheet-contact-val');
    const paymentVal = document.getElementById('sheet-payment-val');
    const projectVal = document.getElementById('sheet-project-val');
    const doctorVal = document.getElementById('sheet-doctor-val');

    // Save initial static template on first call
    if (!defaultSheetItemsHTML && itemsBody) {
      defaultSheetItemsHTML = itemsBody.innerHTML;
    }
    if (!defaultSheetNotesHTML && notesVal) {
      defaultSheetNotesHTML = notesVal.innerHTML;
    }

    if (doc && doc.isPharmacyOrder) {
      // Pharmacy Prescription Order Format
      if (badgeTh) badgeTh.textContent = 'ใบสั่งยาและแผนการรักษา';
      if (badgeEn) badgeEn.textContent = "Doctor's Prescription Order";
      if (badgeOrig) badgeOrig.textContent = `แผนก: ${doc.department || 'OPD'}`;
      if (supplierVal) supplierVal.textContent = 'กลุ่มงานเภสัชกรรม ศูนย์การแพทย์เฉพาะทาง EMR TOP';
      if (dateVal) dateVal.textContent = doc.date || '10/10/2569';
      if (contactVal) contactVal.textContent = `${doc.patientName} (HN: ${doc.hn})`;
      if (paymentVal) paymentVal.textContent = 'สิทธิประกันสุขภาพถ้วนหน้า / สิทธิสวัสดิการข้าราชการ';
      if (projectVal) projectVal.textContent = `สูตรยา: ${doc.regimen || 'Regimen ยาเคมีบำบัด'}`;
      if (doctorVal) doctorVal.innerHTML = `${doc.doctor || 'นพ. ธนกฤต วิโรจน์กุล (ว.45892)'}<br>แพทย์ผู้สั่งใช้ยา`;

      if (notesVal) {
        notesVal.innerHTML = `<strong>คำแนะนำการบริหารยาและการจ่ายยา (Pharmacy Instruction):</strong><br>สูตรการให้ยา: ${doc.regimen} (แผนก: ${doc.department || 'OPD'})<br>จัดยาตามมาตรฐานความปลอดภัย ตรวจสอบชื่อ-สกุล HN และฉลากยาก่อนจ่ายยาให้ผู้ป่วย`;
      }

      if (itemsBody && doc.medicines && doc.medicines.length > 0) {
        itemsBody.innerHTML = doc.medicines.map((m, idx) => `
          <tr>
            <td class="text-center font-semibold">${idx + 1}</td>
            <td>
              <div style="font-weight: 600; color: #0f172a; font-size: 13.5px;">${m.name}</div>
              <div style="font-size: 12px; color: #64748b; margin-top: 2px;"><i class="fa-solid fa-circle-info text-teal" style="font-size: 10px;"></i> วิธีใช้: ${m.dose}</div>
            </td>
            <td class="text-center font-semibold text-primary">${m.qty}</td>
            <td class="text-right" style="color: #64748b;">-</td>
            <td class="text-right" style="color: #64748b;">-</td>
            <td class="text-right font-semibold text-teal">เบิกได้</td>
          </tr>
        `).join('') + `
          <tr class="empty-row"><td class="text-center">${doc.medicines.length + 1}</td><td></td><td></td><td></td><td></td><td></td></tr>
          <tr class="empty-row"><td class="text-center">${doc.medicines.length + 2}</td><td></td><td></td><td></td><td></td><td></td></tr>
        `;
      }
    } else {
      // General Patient Document Format (Restore Default)
      if (badgeTh) badgeTh.textContent = 'ใบสั่งซื้อ / รายการรักษา';
      if (badgeEn) badgeEn.textContent = 'Purchase Order / Treatment Summary';
      if (badgeOrig) badgeOrig.textContent = 'ต้นฉบับ / Original';
      if (supplierVal) supplierVal.textContent = 'โรงพยาบาลศูนย์การแพทย์เฉพาะทาง EMR TOP (OPD/IPD)';
      if (dateVal) dateVal.textContent = '09/10/2569';
      if (contactVal) contactVal.textContent = currentPatient ? `${currentPatient.name} (HN: ${currentPatient.hn})` : 'นายสมศักดิ์ คงกระพันธิ์ (บิดา) 081-234-5678';
      if (paymentVal) paymentVal.textContent = 'สิทธิประกันสุขภาพถ้วนหน้า / จ่ายตรง';
      if (projectVal) projectVal.textContent = (doc && doc.title) || 'การผ่าตัดส่องกล้องถุงน้ำดี (Laparoscopic Cholecystectomy)';
      if (doctorVal) doctorVal.innerHTML = 'นพ. ธนกฤต วิโรจน์กุล (ว.45892)<br>แพทย์เฉพาะทางศัลยศาสตร์ทั่วไป';

      if (defaultSheetItemsHTML && itemsBody) {
        itemsBody.innerHTML = defaultSheetItemsHTML;
      }
      if (defaultSheetNotesHTML && notesVal) {
        notesVal.innerHTML = defaultSheetNotesHTML;
      }
    }
  }

  function setViewerMode(mode) {
    currentViewerMode = mode;
    const previewControls = document.getElementById('viewer-preview-controls');
    const editControls = document.getElementById('viewer-edit-controls');
    const canvas = document.getElementById('annotation-canvas');

    if (mode === 'preview') {
      if (previewControls) previewControls.style.display = 'block';
      if (editControls) editControls.style.display = 'none';
      if (canvas) canvas.style.pointerEvents = 'none';

      // ซ่อนปุ่มแก้ไขเฉพาะเมื่อเปิดดูจากเมนูห้องยา
      const btnSwitchToEdit = document.getElementById('btn-switch-to-edit');
      if (btnSwitchToEdit) {
        if (viewerOriginView === 'view-pharmacy' || (activeDoc && activeDoc.isPharmacyOrder)) {
          btnSwitchToEdit.style.display = 'none';
        } else {
          btnSwitchToEdit.style.display = '';
        }
      }
    } else {
      if (previewControls) previewControls.style.display = 'none';
      if (editControls) editControls.style.display = 'block';
      if (canvas) canvas.style.pointerEvents = 'auto';
    }
  }

  function openDocumentEditor(doc, initialMode = 'preview', originView = 'view-patient-docs') {
    activeDoc = doc;
    viewerOriginView = originView;

    const titleText = doc.title || 'ใบรับรองแพทย์';
    const totalPages = doc.pages || '1';

    // Update titles and page counts in both bars
    const previewTitle = document.getElementById('preview-doc-title');
    const editTitle = document.getElementById('editor-doc-title');
    if (previewTitle) previewTitle.textContent = titleText;
    if (editTitle) editTitle.textContent = titleText;

    const previewPageNum = document.getElementById('preview-page-num');
    const previewTotalPages = document.getElementById('preview-total-pages');
    if (previewPageNum) previewPageNum.textContent = '1';
    if (previewTotalPages) previewTotalPages.textContent = totalPages;

    const curPageNum = document.getElementById('current-page-num');
    const curTotalPages = document.getElementById('total-page-num');
    if (curPageNum) curPageNum.textContent = '1';
    if (curTotalPages) curTotalPages.textContent = totalPages;

    populateSheetData(doc);
    setViewerMode(initialMode);

    // ซ่อนปุ่มแก้ไขเฉพาะเมื่อเปิดดูจากเมนูห้องยา
    const btnSwitchToEdit = document.getElementById('btn-switch-to-edit');
    if (btnSwitchToEdit) {
      if (originView === 'view-pharmacy' || (doc && doc.isPharmacyOrder)) {
        btnSwitchToEdit.style.display = 'none';
      } else {
        btnSwitchToEdit.style.display = '';
      }
    }

    switchView('view-doc-editor');
  }

  function initEditorCanvas() {
    const canvas = document.getElementById('annotation-canvas');
    const container = document.getElementById('sheet-page-1');
    if (!canvas || !container) return;

    if (!canvasEngine) {
      canvasEngine = new AnnotationCanvasEngine(canvas, container);
    } else {
      canvasEngine.resizeCanvas();
    }
  }

  function setupEditorToolbar() {
    // 1. Preview Mode Controls (User's Latest Screenshot)
    const btnSwitchToEdit = document.getElementById('btn-switch-to-edit');
    if (btnSwitchToEdit) {
      btnSwitchToEdit.addEventListener('click', () => {
        setViewerMode('edit');
      });
    }

    const btnPreviewBack = document.getElementById('btn-preview-back');
    if (btnPreviewBack) {
      btnPreviewBack.addEventListener('click', () => {
        switchView(viewerOriginView || 'view-patient-docs');
      });
    }

    // 2. Edit Mode Cancel and Save buttons
    const cancelBtn = document.getElementById('btn-cancel-doc-edit');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        setViewerMode('preview');
      });
    }

    const saveBtn = document.getElementById('btn-save-doc');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        showToast('บันทึกสำเร็จ', 'ข้อมูลและการตรวจรักษาถูกบันทึกลงเวชระเบียนเรียบร้อยแล้ว');
        setViewerMode('preview');
      });
    }

    // 2. Main Tool Pill Buttons (Pen, Eraser, Text, Image)
    const toolPillButtons = document.querySelectorAll('.tool-pill-btn');
    const subbars = {
      pen: document.getElementById('subbar-pen'),
      eraser: document.getElementById('subbar-eraser'),
      text: document.getElementById('subbar-text'),
      image: document.getElementById('subbar-image')
    };

    toolPillButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        toolPillButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const tool = btn.dataset.tool;

        // Hide all subbars, activate current
        Object.values(subbars).forEach(sb => {
          if (sb) sb.classList.remove('active-sub-bar');
        });
        if (subbars[tool]) {
          subbars[tool].classList.add('active-sub-bar');
        }

        if (canvasEngine) {
          canvasEngine.setTool(tool);
        }
      });
    });

    // 3. Sub-bar: Pen Properties
    const penSizeSlider = document.getElementById('pen-size-slider');
    const penSizeVal = document.getElementById('pen-size-val');
    if (penSizeSlider && penSizeVal) {
      penSizeSlider.addEventListener('input', (e) => {
        const val = e.target.value;
        penSizeVal.textContent = `${val}px`;
        if (canvasEngine) canvasEngine.setLineWidth(parseInt(val, 10));
      });
    }

    // Pen Swatches
    document.querySelectorAll('#subbar-pen .swatch').forEach(swatch => {
      swatch.addEventListener('click', () => {
        document.querySelectorAll('#subbar-pen .swatch').forEach(s => s.classList.remove('active'));
        swatch.classList.add('active');
        const color = swatch.dataset.color;
        if (canvasEngine) canvasEngine.setColor(color);
      });
    });

    // 4. Sub-bar: Eraser Properties (Screenshot 1)
    const eraserPills = document.querySelectorAll('.size-pill-btn');
    eraserPills.forEach(pill => {
      pill.addEventListener('click', () => {
        eraserPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const sizeName = pill.dataset.size;
        if (canvasEngine) canvasEngine.setEraserSize(sizeName);
      });
    });

    const eraserOpacity = document.getElementById('eraser-opacity-slider');
    if (eraserOpacity) {
      eraserOpacity.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10) / 100;
        if (canvasEngine) canvasEngine.setEraserOpacity(val);
      });
    }

    // 5. Sub-bar: Text Properties (Screenshot 2)
    let currentTextFont = 'Sarabun';
    let currentTextSize = 16;
    let currentTextColor = '#0f172a';

    const textFontSelect = document.getElementById('text-font-select');
    if (textFontSelect) {
      textFontSelect.addEventListener('change', (e) => {
        currentTextFont = e.target.value;
        if (canvasEngine) canvasEngine.setTextProperties(currentTextFont, currentTextSize, currentTextColor);
      });
    }

    const textSizeVal = document.getElementById('text-font-size-val');
    const btnFontDec = document.getElementById('btn-font-dec');
    const btnFontInc = document.getElementById('btn-font-inc');

    const updateTextSize = (newSize) => {
      currentTextSize = Math.max(10, Math.min(60, newSize));
      if (textSizeVal) textSizeVal.textContent = `${currentTextSize} PX`;
      if (canvasEngine) canvasEngine.setTextProperties(currentTextFont, currentTextSize, currentTextColor);
    };

    if (btnFontDec) {
      btnFontDec.addEventListener('click', () => updateTextSize(currentTextSize - 2));
    }
    if (btnFontInc) {
      btnFontInc.addEventListener('click', () => updateTextSize(currentTextSize + 2));
    }

    // Text Swatches
    document.querySelectorAll('#text-color-swatches .swatch').forEach(swatch => {
      swatch.addEventListener('click', () => {
        document.querySelectorAll('#text-color-swatches .swatch').forEach(s => s.classList.remove('active'));
        swatch.classList.add('active');
        currentTextColor = swatch.dataset.color;
        if (canvasEngine) canvasEngine.setTextProperties(currentTextFont, currentTextSize, currentTextColor);
      });
    });

    const btnCustomColor = document.getElementById('btn-add-custom-color');
    if (btnCustomColor) {
      btnCustomColor.addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'color';
        input.onchange = (e) => {
          currentTextColor = e.target.value;
          if (canvasEngine) canvasEngine.setTextProperties(currentTextFont, currentTextSize, currentTextColor);
        };
        input.click();
      });
    }

    // 6. Sub-bar: Image Upload & Recent Thumbnails (Screenshot 3)
    const btnUpload = document.getElementById('btn-trigger-upload');
    if (btnUpload) {
      btnUpload.addEventListener('click', () => promptUploadImage());
    }

    document.querySelectorAll('.recent-thumb-item').forEach(thumb => {
      thumb.addEventListener('click', () => {
        if (canvasEngine) {
          canvasEngine.insertDoctorSignature(thumb.src, 60, 60);
          showToast('แทรกรูปภาพ', 'วางรูปภาพลงในเอกสารเรียบร้อยแล้ว');
        }
      });
    });

    // 7. Undo / Redo
    const btnUndo = document.getElementById('btn-undo');
    if (btnUndo) {
      btnUndo.addEventListener('click', () => {
        if (canvasEngine) canvasEngine.undo();
      });
    }

    const btnRedo = document.getElementById('btn-redo');
    if (btnRedo) {
      btnRedo.addEventListener('click', () => {
        if (canvasEngine) canvasEngine.redo();
      });
    }

    // 8. Page navigation (Synchronized between Preview and Edit modes)
    let curPage = 1;
    const maxPage = 2;

    const setPage = (newPage) => {
      if (newPage >= 1 && newPage <= maxPage) {
        curPage = newPage;
        const curPageEl = document.getElementById('current-page-num');
        const prevPageEl = document.getElementById('preview-page-num');
        if (curPageEl) curPageEl.textContent = curPage;
        if (prevPageEl) prevPageEl.textContent = curPage;
        showToast('เปลี่ยนหน้า', `กำลังแสดงเอกสารหน้า ${curPage} จาก ${maxPage}`);
      }
    };

    ['btn-next-page-edit', 'btn-preview-next'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', () => setPage(curPage + 1));
    });

    ['btn-prev-page-edit', 'btn-preview-prev'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', () => setPage(curPage - 1));
    });

    // 9. Zoom Controls (Synchronized between Preview and Edit modes)
    let currentZoom = 100;
    const zoomText = document.getElementById('zoom-level-text');
    const previewZoomText = document.getElementById('preview-zoom-text');

    const updateZoom = () => {
      if (zoomText) zoomText.textContent = `${currentZoom}%`;
      if (previewZoomText) previewZoomText.textContent = `${currentZoom}%`;
      const pages = document.getElementById('doc-pages-container');
      if (pages) {
        pages.style.transform = `scale(${currentZoom / 100})`;
        pages.style.transformOrigin = 'top center';
      }
    };

    ['btn-zoom-in', 'btn-preview-zoom-in'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', () => {
          if (currentZoom < 160) {
            currentZoom += 10;
            updateZoom();
          }
        });
      }
    });

    ['btn-zoom-out', 'btn-preview-zoom-out'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', () => {
          if (currentZoom > 70) {
            currentZoom -= 10;
            updateZoom();
          }
        });
      }
    });
  }

  function promptUploadImage() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (re) => {
          if (canvasEngine) {
            canvasEngine.insertDoctorSignature(re.target.result, 50, 50);
            showToast('แนบรูปภาพ', 'แทรกภาพลงในเอกสารเรียบร้อย');
          }
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  }

  // ================= 5. MODALS & FORMS SETUP =================
  function setupModals() {
    // Close modal handlers
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => {
        const modalId = btn.dataset.closeModal;
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.remove('open');
      });
    });

    // Close when clicking backdrop
    document.querySelectorAll('.modal-backdrop').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('open');
      });
    });

    // Open Create Modal from button
    document.getElementById('btn-open-create-modal').addEventListener('click', openCreateDocModal);

    // Template selection
    const templateCards = document.querySelectorAll('.template-card');
    templateCards.forEach(tc => {
      tc.addEventListener('click', () => {
        templateCards.forEach(c => c.classList.remove('selected'));
        tc.classList.add('selected');
        const titleInput = document.getElementById('new-doc-title');
        const templateType = tc.dataset.template;
        if (templateType === 'medical_cert') titleInput.value = 'ใบรับรองแพทย์ - สุขภาพทั่วไป';
        else if (templateType === 'billing_sheet') titleInput.value = 'เอกสารสั่งการรักษา & ใบสรุปค่าใช้จ่าย';
        else if (templateType === 'progress_note') titleInput.value = 'บันทึกการรักษา (Progress Note ประจำวัน)';
        else if (templateType === 'lab_order') titleInput.value = 'ใบสั่งตรวจแล็บ CBC, LFT, Electrolytes';
        else if (templateType === 'consent_form') titleInput.value = 'หนังสือยินยอมรับการผ่าตัด (Informed Consent)';
      }
    )});

    // Submit Create Document
    document.getElementById('btn-submit-create-doc').addEventListener('click', () => {
      const title = document.getElementById('new-doc-title').value.trim() || 'เอกสารทางการแพทย์';
      const pages = parseInt(document.getElementById('new-doc-pages').value, 10) || 16;
      const selectedTemplate = document.querySelector('.template-card.selected');
      const docType = selectedTemplate ? selectedTemplate.dataset.template : 'medical_certificate';

      const now = new Date();
      const dateFormatted = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getFullYear()} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;

      const newDoc = {
        id: `d_${Date.now()}`,
        title: title,
        type: docType,
        createdAt: dateFormatted,
        pages: pages,
        thumbnail: SAMPLE_PAPER_THUMBNAIL,
        status: 'draft'
      };

      if (currentPatient) {
        DataService.addDocumentToPatient(currentPatient.id, newDoc);
        const updated = DataService.getPatientById(currentPatient.id);
        currentPatient = updated;
        renderDocumentsList(updated);
      }

      modalCreate.classList.remove('open');
      showToast('สร้างเอกสารสำเร็จ', `สร้าง "${title}" เรียบร้อยแล้ว`);
      openDocumentEditor(newDoc);
    });

    // Submit Forward Document
    document.getElementById('btn-submit-forward').addEventListener('click', () => {
      const doctorSelect = document.getElementById('forward-to-doctor');
      const doctorName = doctorSelect.options[doctorSelect.selectedIndex].text;
      const note = document.getElementById('forward-note').value.trim();

      modalForward.classList.remove('open');
      showToast('ส่งต่อเอกสารเรียบร้อย', `ส่งต่อเอกสารไปยัง "${doctorName}" แล้ว`);
      document.getElementById('forward-note').value = '';
    });
  }

  function openForwardModal(patient) {
    currentPatient = patient;
    const info = document.getElementById('forward-patient-info');
    info.innerHTML = `
      <div class="p-name">${patient.name} (HN: ${patient.hn})</div>
      <div class="p-ward">${patient.ward} • ${patient.bed}</div>
    `;

    // Populate checklist with patient's actual docs
    const list = document.getElementById('forward-doc-checklist');
    const docs = patient.documents || [];
    if (docs.length > 0) {
      list.innerHTML = docs.slice(0, 4).map((d, i) => `
        <label class="check-item"><input type="checkbox" ${i === 0 ? 'checked' : ''} value="${d.title}"> ${d.title} (${d.createdAt})</label>
      `).join('');
    }

    modalForward.classList.add('open');
  }

  function openCreateDocModal() {
    modalCreate.classList.add('open');
  }

  // ================= 6. DIGITAL SIGNATURE PAD SETUP =================
  function setupSignaturePad() {
    const padCanvas = document.getElementById('sig-pad-canvas');
    if (!padCanvas) return;

    sigPadCtx = padCanvas.getContext('2d');
    sigPadCtx.lineWidth = 2.5;
    sigPadCtx.lineCap = 'round';
    sigPadCtx.lineJoin = 'round';
    sigPadCtx.strokeStyle = sigColor;

    const startDraw = (e) => {
      sigPadDrawing = true;
      const rect = padCanvas.getBoundingClientRect();
      const x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
      const y = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;
      sigPadCtx.beginPath();
      sigPadCtx.moveTo(x, y);
    };

    const draw = (e) => {
      if (!sigPadDrawing) return;
      e.preventDefault();
      const rect = padCanvas.getBoundingClientRect();
      const x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
      const y = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;
      sigPadCtx.lineTo(x, y);
      sigPadCtx.stroke();
    };

    const stopDraw = () => {
      sigPadDrawing = false;
    };

    padCanvas.addEventListener('mousedown', startDraw);
    padCanvas.addEventListener('mousemove', draw);
    padCanvas.addEventListener('mouseup', stopDraw);
    padCanvas.addEventListener('mouseleave', stopDraw);

    padCanvas.addEventListener('touchstart', startDraw, { passive: false });
    padCanvas.addEventListener('touchmove', draw, { passive: false });
    padCanvas.addEventListener('touchend', stopDraw);

    // Clear Pad
    document.getElementById('btn-clear-sig').addEventListener('click', () => {
      sigPadCtx.clearRect(0, 0, padCanvas.width, padCanvas.height);
    });

    // Sig Color buttons
    document.querySelectorAll('.sig-color').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.sig-color').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        sigColor = btn.dataset.color;
        sigPadCtx.strokeStyle = sigColor;
      });
    });

    // Apply Signature
    document.getElementById('btn-apply-signature').addEventListener('click', () => {
      const dataUrl = padCanvas.toDataURL();
      modalSigPad.classList.remove('open');

      if (canvasEngine) {
        canvasEngine.insertDoctorSignature(dataUrl);
        showToast('ลงนามสำเร็จ', 'ประทับลายเซ็นแพทย์ลงในเอกสารเรียบร้อยแล้ว');
      }
    });
  }

  function openSignatureModal() {
    modalSigPad.classList.add('open');
    if (sigPadCtx) {
      const padCanvas = document.getElementById('sig-pad-canvas');
      sigPadCtx.clearRect(0, 0, padCanvas.width, padCanvas.height);
    }
  }

  // ================= 7. FILTERS & SEARCH =================
  function setupFilters() {
    patientSearchInput.addEventListener('input', () => renderPatientsList());
    filterLocation.addEventListener('change', () => renderPatientsList());

    docSearchInput.addEventListener('input', () => {
      if (currentPatient) renderDocumentsList(currentPatient);
    });

    filterDocType.addEventListener('change', () => {
      if (currentPatient) renderDocumentsList(currentPatient);
    });

    // Sort documents button
    let sortAsc = false;
    document.getElementById('btn-sort-docs').addEventListener('click', () => {
      if (currentPatient && currentPatient.documents) {
        sortAsc = !sortAsc;
        currentPatient.documents.sort((a, b) => {
          return sortAsc ? a.title.localeCompare(b.title) : b.title.localeCompare(a.title);
        });
        renderDocumentsList(currentPatient);
        showToast('จัดเรียงเอกสาร', `จัดเรียง${sortAsc ? 'ก-ฮ' : 'ล่าสุด'}`);
      }
    });
  }

  // ================= 8. TOAST NOTIFICATIONS =================
  function showToast(title, desc) {
    const toast = document.getElementById('toast-notify');
    document.getElementById('toast-title').textContent = title;
    document.getElementById('toast-desc').textContent = desc;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
  }

  // ================= 9. PHARMACY QUEUE (คิวเอกสารยา) =================
  let pharmacyTypeFilter = 'OPD';      // 'OPD' หรือ 'IPD'
  let pharmacyStatusFilter = 'all';    // 'all', 'pending', 'preparing', 'completed'
  let pharmacySearchTerm = '';
  let pharmacySortDateDesc = true;

  function setupPharmacyQueue() {
    // 1. OPD / IPD Pill Buttons
    const typePillBtns = document.querySelectorAll('#ph-type-pill-group .ph-pill-btn');
    typePillBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        typePillBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        pharmacyTypeFilter = btn.dataset.type;
        
        // Update header department badge
        const deptBadge = document.getElementById('pharmacy-dept-tag');
        if (deptBadge) {
          deptBadge.textContent = `แผนก: ${pharmacyTypeFilter}`;
        }
        
        renderPharmacyQueue();
      });
    });

    // 2. Status Pill Buttons (ทั้งหมด / รอดำเนินการ / กำลังเตรียม / เตรียมเสร็จแล้ว)
    const statusPillBtns = document.querySelectorAll('#ph-status-pill-group .ph-pill-btn');
    statusPillBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        statusPillBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        pharmacyStatusFilter = btn.dataset.status;
        renderPharmacyQueue();
      });
    });

    // 3. Search Input
    const phSearchInput = document.getElementById('pharmacy-search-input');
    if (phSearchInput) {
      phSearchInput.addEventListener('input', (e) => {
        pharmacySearchTerm = e.target.value.trim().toLowerCase();
        renderPharmacyQueue();
      });
    }

    // 4. Location Select
    const phLocSelect = document.getElementById('pharmacy-location-select');
    if (phLocSelect) {
      phLocSelect.addEventListener('change', () => {
        renderPharmacyQueue();
      });
    }

    // 5. Date Picker Input
    const phDatePicker = document.getElementById('pharmacy-date-picker');
    if (phDatePicker) {
      phDatePicker.addEventListener('change', () => {
        renderPharmacyQueue();
      });
    }

    // 6. Sort By Date Button
    const sortBtn = document.getElementById('btn-sort-pharmacy');
    if (sortBtn) {
      sortBtn.addEventListener('click', () => {
        pharmacySortDateDesc = !pharmacySortDateDesc;
        renderPharmacyQueue();
        showToast('คิวเอกสารยา', `จัดเรียงตามวันที่ ${pharmacySortDateDesc ? 'ล่าสุดก่อน' : 'เก่าไปใหม่'}`);
      });
    }

    // Initial render
    renderPharmacyQueue();
  }

  function renderPharmacyQueue() {
    const container = document.getElementById('pharmacy-cards-container');
    if (!container) return;

    let orders = DataService.getPharmacyOrders();

    // กรองตามประเภท OPD / IPD
    orders = orders.filter(o => o.type.toUpperCase() === pharmacyTypeFilter.toUpperCase());

    // กรองตามสถานะ
    if (pharmacyStatusFilter !== 'all') {
      orders = orders.filter(o => o.status === pharmacyStatusFilter);
    }

    // กรองตามคำค้นหา (ชื่อคนไข้, HN, Regimen)
    if (pharmacySearchTerm) {
      orders = orders.filter(o => 
        (o.patientName && o.patientName.toLowerCase().includes(pharmacySearchTerm)) ||
        (o.hn && o.hn.toLowerCase().includes(pharmacySearchTerm)) ||
        (o.regimen && o.regimen.toLowerCase().includes(pharmacySearchTerm))
      );
    }

    // กรองตามสถานที่ (หากไม่ใช่ 'all')
    const phLocSelect = document.getElementById('pharmacy-location-select');
    if (phLocSelect && phLocSelect.value !== 'all') {
      orders = orders.filter(o => o.location === phLocSelect.value);
    }

    // จัดเรียง
    orders.sort((a, b) => {
      return pharmacySortDateDesc ? b.id.localeCompare(a.id) : a.id.localeCompare(b.id);
    });

    // อัปเดตตัวนับเอกสาร
    const countBadge = document.getElementById('pharmacy-total-count');
    if (countBadge) {
      countBadge.textContent = `${orders.length} เอกสาร`;
    }

    // แสดงการ์ด
    container.innerHTML = '';

    if (orders.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 50px 20px; color: #64748b; background: white; border-radius: 12px; border: 1px dashed #cbd5e1;">
          <i class="fa-solid fa-prescription-bottle-medical" style="font-size: 40px; margin-bottom: 12px; color: #94a3b8;"></i>
          <p style="font-size: 15px; font-weight: 600; margin-bottom: 4px;">ไม่พบรายการคิวเอกสารยาในเงื่อนไขนี้</p>
          <span style="font-size: 13px; color: #94a3b8;">ลองเปลี่ยนสถานะหรือคำค้นหา</span>
        </div>
      `;
      return;
    }

    orders.forEach(order => {
      const card = createPharmacyCard(order);
      container.appendChild(card);
    });
  }

  function createPharmacyCard(order) {
    const card = document.createElement('div');
    card.className = 'pharmacy-doc-card';

    // 1. Badge สถานะ
    let badgeHtml = '';
    if (order.status === 'pending') {
      badgeHtml = `<span class="ph-badge pending">รอดำเนินการ</span>`;
    } else if (order.status === 'preparing') {
      badgeHtml = `<span class="ph-badge preparing">กำลังเตรียม</span>`;
    } else if (order.status === 'completed') {
      badgeHtml = `<span class="ph-badge completed">เตรียมเสร็จแล้ว</span>`;
    }

    // 2. Action buttons ด้านล่าง
    // สถานะ รอดำเนินการ -> [ปุ่มตา] + [ปุ่มสีน้ำเงิน: กำลังเตรียม]
    // สถานะ กำลังเตรียม -> [ปุ่มตา] + [ปุ่มสีเขียว: เตรียมเสร็จแล้ว]
    // สถานะ เตรียมเสร็จแล้ว -> [ปุ่มเดียวยาว 100%: ดูรายละเอียด]
    let actionsHtml = '';
    if (order.status === 'pending') {
      actionsHtml = `
        <button type="button" class="btn-ph-eye" onclick="window.viewPharmacyDetail('${order.id}')" title="ดูรายละเอียดเอกสาร">
          <i class="fa-regular fa-eye"></i>
        </button>
        <button type="button" class="btn-ph-action blue-action" onclick="window.advancePharmacyOrder('${order.id}')">
          <i class="fa-solid fa-check"></i> กำลังเตรียม
        </button>
      `;
    } else if (order.status === 'preparing') {
      actionsHtml = `
        <button type="button" class="btn-ph-eye" onclick="window.viewPharmacyDetail('${order.id}')" title="ดูรายละเอียดเอกสาร">
          <i class="fa-regular fa-eye"></i>
        </button>
        <button type="button" class="btn-ph-action green-action" onclick="window.advancePharmacyOrder('${order.id}')">
          <i class="fa-solid fa-check"></i> เตรียมเสร็จแล้ว
        </button>
      `;
    } else { // completed
      actionsHtml = `
        <button type="button" class="btn-ph-full-view" onclick="window.viewPharmacyDetail('${order.id}')">
          <i class="fa-regular fa-eye"></i> ดูรายละเอียด
        </button>
      `;
    }

    card.innerHTML = `
      <div class="ph-card-head">
        <h3 class="ph-card-patient-name">${order.patientName}</h3>
        ${badgeHtml}
      </div>
      <div class="ph-card-meta">
        <div class="ph-meta-text">HN: ${order.hn}</div>
        <div class="ph-meta-text">${order.regimen}</div>
        <div class="ph-meta-text">วันที่ ${order.date}</div>
      </div>
      <div class="ph-card-thumb-wrap" onclick="window.viewPharmacyDetail('${order.id}')" title="คลิกดูเอกสารใบสั่งยา">
        <img src="${order.thumbnail || 'images/doc-paper.jpg'}" alt="เอกสารใบสั่งยา ${order.patientName}">
      </div>
      <div class="ph-card-actions">
        ${actionsHtml}
      </div>
    `;

    return card;
  }

  // เลื่อนสถานะการ์ด: รอดำเนินการ -> กำลังเตรียม -> เตรียมเสร็จแล้ว
  window.advancePharmacyOrder = function(orderId) {
    const updated = DataService.advancePharmacyStatus(orderId);
    if (!updated) return;

    if (updated.status === 'preparing') {
      showToast('ห้องยา', `เปลี่ยนสถานะเป็น "กำลังเตรียม" สำหรับ ${updated.patientName}`);
    } else if (updated.status === 'completed') {
      showToast('ห้องยา', `เปลี่ยนสถานะเป็น "เตรียมเสร็จแล้ว" สำหรับ ${updated.patientName}`);
    }

    renderPharmacyQueue();
  };

  // ดูรายละเอียดใบสั่งยา / เอกสารยา (เปิดหน้า UI Document Viewer โหมด Preview แบบเดียวกับเมนูหน้าหลัก)
  window.viewPharmacyDetail = function(orderId) {
    const order = DataService.getPharmacyOrderById(orderId);
    if (!order) return;

    const pharmacyDoc = {
      id: order.id,
      title: `${order.regimen} - ${order.patientName}`,
      type: 'doctor_order',
      pages: '1',
      patientName: order.patientName,
      hn: order.hn,
      date: order.date,
      time: order.time,
      doctor: order.doctor || 'นพ. ธนกฤต วิโรจน์กุล (ว.45892)',
      regimen: order.regimen,
      department: order.type,
      medicines: order.medicines,
      thumbnail: order.thumbnail,
      isPharmacyOrder: true
    };

    // เปิดหน้า Document Viewer & Editor ในโหมด Preview เหมือนกับหน้าหลัก และส่ง originView เพื่อให้กดกลับมาที่หน้าห้องยาได้
    openDocumentEditor(pharmacyDoc, 'preview', 'view-pharmacy');
  };

  // ================= 10. ARCHIVE VIEW (ขอดูเอกสารย้อนหลัง) =================
  let currentArchivePatient = null;
  let archiveSortDateDesc = true;

  function setupArchiveView() {
    const searchInput = document.getElementById('archive-search-input');
    const searchBtn = document.getElementById('btn-archive-search-icon');
    const btnOpenCreate = document.getElementById('btn-open-create-request');
    const btnCancelCreate = document.getElementById('btn-cancel-new-request');
    const btnSubmitCreate = document.getElementById('btn-submit-new-request');
    const btnSort = document.getElementById('btn-archive-sort');

    // 1. ช่องค้นหา HN / ชื่อคนไข้
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        handleArchiveSearch(searchInput.value.trim());
      });
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          handleArchiveSearch(searchInput.value.trim());
        }
      });
    }

    if (searchBtn) {
      searchBtn.addEventListener('click', () => {
        if (searchInput) handleArchiveSearch(searchInput.value.trim());
      });
    }

    // 2. ปุ่มเปิดหน้าฟอร์มสร้างคำขอใหม่
    if (btnOpenCreate) {
      btnOpenCreate.addEventListener('click', () => {
        showArchiveCreateForm();
      });
    }

    // 3. ปุุ่มย้อนกลับจากฟอร์มสร้างคำขอ
    if (btnCancelCreate) {
      btnCancelCreate.addEventListener('click', () => {
        hideArchiveCreateForm();
      });
    }

    // 4. ปุ่มส่งคำขอใหม่
    if (btnSubmitCreate) {
      btnSubmitCreate.addEventListener('click', () => {
        submitNewArchiveRequest();
      });
    }

    // 5. ปุ่มจัดเรียงตามวันที่
    if (btnSort) {
      btnSort.addEventListener('click', () => {
        archiveSortDateDesc = !archiveSortDateDesc;
        renderArchiveRequestsList();
        showToast('เอกสารย้อนหลัง', `จัดเรียงตามวันที่ ${archiveSortDateDesc ? 'ล่าสุดก่อน' : 'เก่าไปใหม่'}`);
      });
    }
  }

  function onEnterArchiveView() {
    const searchCard = document.querySelector('.archive-search-card');
    const createCard = document.getElementById('archive-create-card');
    if (createCard && createCard.style.display === 'block') {
      if (searchCard) searchCard.style.display = 'none';
      return;
    }
    if (searchCard) searchCard.style.display = 'block';

    // ถ้ายังไม่มีการค้นหาคนไข้ ให้แสดงหน้า State ว่าง (ไม่มีข้อมูล) ตามรูปที่ 3
    const searchInput = document.getElementById('archive-search-input');
    if (!currentArchivePatient && searchInput && !searchInput.value.trim()) {
      const emptyContainer = document.getElementById('archive-empty-container');
      const resultsContainer = document.getElementById('archive-results-container');
      if (emptyContainer) emptyContainer.style.display = 'flex';
      if (resultsContainer) resultsContainer.style.display = 'none';
      if (createCard) createCard.style.display = 'none';
    }
  }

  function handleArchiveSearch(query) {
    const searchCard = document.querySelector('.archive-search-card');
    if (searchCard) searchCard.style.display = 'block';

    const emptyContainer = document.getElementById('archive-empty-container');
    const resultsContainer = document.getElementById('archive-results-container');
    const createCard = document.getElementById('archive-create-card');

    if (!query) {
      currentArchivePatient = null;
      if (emptyContainer) emptyContainer.style.display = 'flex';
      if (resultsContainer) resultsContainer.style.display = 'none';
      if (createCard) createCard.style.display = 'none';
      return;
    }

    // ค้นหาผู้ป่วยจาก Mock Database (ตาม HN หรือชื่อ)
    const patients = DataService.getPatients();
    const cleanQuery = query.toLowerCase();
    const found = patients.find(p => 
      p.hn.toLowerCase() === cleanQuery || 
      p.hn.toLowerCase().includes(cleanQuery) || 
      p.name.toLowerCase().includes(cleanQuery)
    );

    if (found) {
      currentArchivePatient = found;
      if (emptyContainer) emptyContainer.style.display = 'none';
      if (createCard) createCard.style.display = 'none';
      if (resultsContainer) resultsContainer.style.display = 'block';

      // อัปเดตข้อมูลบนการ์ดผู้ป่วย
      const avatarEl = document.getElementById('archive-patient-avatar');
      if (avatarEl) avatarEl.src = found.avatar || 'images/avatar-female.jpg';

      const nameEl = document.getElementById('archive-patient-name');
      if (nameEl) nameEl.textContent = found.name;
      
      const genderTag = document.getElementById('archive-gender-tag');
      if (genderTag) {
        genderTag.textContent = found.gender === 'female' ? '♀' : '♂';
        genderTag.className = `archive-gender-tag ${found.gender}`;
      }

      const ageEl = document.getElementById('archive-patient-age');
      if (ageEl) ageEl.textContent = found.age;

      const hnEl = document.getElementById('archive-patient-hn');
      if (hnEl) hnEl.textContent = found.hn;

      const wardEl = document.getElementById('archive-patient-ward');
      if (wardEl) wardEl.textContent = found.ward;

      renderArchiveRequestsList();
    } else {
      currentArchivePatient = null;
      if (emptyContainer) emptyContainer.style.display = 'flex';
      if (resultsContainer) resultsContainer.style.display = 'none';
      if (createCard) createCard.style.display = 'none';
    }
  }

  function renderArchiveRequestsList() {
    if (!currentArchivePatient) return;
    const listContainer = document.getElementById('archive-requests-list');
    const countBadge = document.getElementById('archive-requests-count');
    if (!listContainer) return;

    let requests = DataService.getArchiveRequests(currentArchivePatient.hn);

    // ถ้ายังไม่มีคำขอสำหรับ HN นี้ ให้เตรียม mock requests เริ่มต้นให้แสดง 3 รายการเหมือนในรูป
    if (requests.length === 0) {
      requests = [
        { id: "req-01", title: "IPD14000 - Medicaltion record", requestDate: "01/10/2026", approvedDate: "08/10/2026", status: "อนุมัติแล้ว (หมดอายุ)" },
        { id: "req-02", title: "IPD14000 - Medicaltion record", requestDate: "01/10/2026", approvedDate: "08/10/2026", status: "อนุมัติแล้ว (หมดอายุ)" },
        { id: "req-03", title: "IPD14000 - Medicaltion record", requestDate: "01/10/2026", approvedDate: "08/10/2026", status: "อนุมัติแล้ว (หมดอายุ)" }
      ];
      DataService.addArchiveRequest(currentArchivePatient.hn, requests[0]);
      DataService.addArchiveRequest(currentArchivePatient.hn, requests[1]);
      DataService.addArchiveRequest(currentArchivePatient.hn, requests[2]);
    }

    // จัดเรียง
    requests.sort((a, b) => {
      return archiveSortDateDesc ? b.id.localeCompare(a.id) : a.id.localeCompare(b.id);
    });

    if (countBadge) {
      countBadge.textContent = `${requests.length} รายการ`;
    }

    listContainer.innerHTML = '';

    requests.forEach(req => {
      const card = document.createElement('div');
      card.className = 'archive-request-card';
      card.innerHTML = `
        <div class="req-card-top">
          <h4 class="req-card-title">${req.title}</h4>
          <span class="req-status-badge expired">${req.status || 'อนุมัติแล้ว (หมดอายุ)'}</span>
        </div>
        <div class="req-card-dates">
          <span>ส่งคำขอเมื่อ ${req.requestDate || '01/10/2026'}</span>
          <span>อนุมัติเมื่อ ${req.approvedDate || '08/10/2026'}</span>
        </div>
      `;
      listContainer.appendChild(card);
    });
  }

  function showArchiveCreateForm() {
    const searchCard = document.querySelector('.archive-search-card');
    const resultsContainer = document.getElementById('archive-results-container');
    const emptyContainer = document.getElementById('archive-empty-container');
    const createCard = document.getElementById('archive-create-card');
    if (searchCard) searchCard.style.display = 'none';
    if (resultsContainer) resultsContainer.style.display = 'none';
    if (emptyContainer) emptyContainer.style.display = 'none';
    if (createCard) createCard.style.display = 'block';
  }

  function hideArchiveCreateForm() {
    const searchCard = document.querySelector('.archive-search-card');
    const resultsContainer = document.getElementById('archive-results-container');
    const emptyContainer = document.getElementById('archive-empty-container');
    const createCard = document.getElementById('archive-create-card');
    if (searchCard) searchCard.style.display = 'block';
    if (createCard) createCard.style.display = 'none';
    if (currentArchivePatient && resultsContainer) {
      resultsContainer.style.display = 'block';
      if (emptyContainer) emptyContainer.style.display = 'none';
    } else {
      if (resultsContainer) resultsContainer.style.display = 'none';
      if (emptyContainer) emptyContainer.style.display = 'flex';
    }
  }

  function submitNewArchiveRequest() {
    if (!currentArchivePatient) {
      showToast('ผิดพลาด', 'กรุณาค้นหาผู้ป่วยก่อนส่งคำขอ');
      return;
    }

    const itemSelect = document.getElementById('archive-form-item');
    const descTextarea = document.getElementById('archive-form-description');

    const selectedTitle = (itemSelect && itemSelect.value) ? itemSelect.value : 'IPD14000 - Medicaltion record';
    const notes = descTextarea ? descTextarea.value.trim() : '';

    const newReq = {
      id: 'req-' + Date.now(),
      title: selectedTitle,
      requestDate: '10/10/2026',
      approvedDate: '10/10/2026',
      status: 'อนุมัติแล้ว (หมดอายุ)',
      notes: notes
    };

    DataService.addArchiveRequest(currentArchivePatient.hn, newReq);
    showToast('ส่งคำขอสำเร็จ', `ส่งคำขอ "${selectedTitle}" เรียบร้อยแล้ว`);

    // รีเซ็ต textarea
    if (descTextarea) descTextarea.value = '';

    hideArchiveCreateForm();
    renderArchiveRequestsList();
  }

  // ================= VIEW 6: SETTINGS (TEMPLATE & FORM SET MANAGEMENT) =================
  let settingsCurrentDept = 'opd'; // 'opd' | 'ipd'
  let settingsCurrentType = 'single'; // 'single' | 'set'
  let settingsSearchQuery = '';

  function setupSettingsTemplates() {
    const btnDeptOpd = document.getElementById('btn-settings-dept-opd');
    const btnDeptIpd = document.getElementById('btn-settings-dept-ipd');
    const btnTypeSingle = document.getElementById('btn-settings-type-single');
    const btnTypeSet = document.getElementById('btn-settings-type-set');
    const searchInput = document.getElementById('settings-search-input');
    const btnCreate = document.getElementById('btn-settings-create');
    const btnSaveModal = document.getElementById('btn-save-template-modal');

    // 1. Department Selection (OPD / IPD)
    if (btnDeptOpd) {
      btnDeptOpd.addEventListener('click', () => {
        if (settingsCurrentDept !== 'opd') {
          settingsCurrentDept = 'opd';
          renderSettingsTemplates();
        }
      });
    }

    if (btnDeptIpd) {
      btnDeptIpd.addEventListener('click', () => {
        if (settingsCurrentDept !== 'ipd') {
          settingsCurrentDept = 'ipd';
          renderSettingsTemplates();
        }
      });
    }

    // 2. Type Selection (Template เดี่ยว / ชุดฟอร์ม)
    if (btnTypeSingle) {
      btnTypeSingle.addEventListener('click', () => {
        if (settingsCurrentType !== 'single') {
          settingsCurrentType = 'single';
          renderSettingsTemplates();
        }
      });
    }

    if (btnTypeSet) {
      btnTypeSet.addEventListener('click', () => {
        if (settingsCurrentType !== 'set') {
          settingsCurrentType = 'set';
          renderSettingsTemplates();
        }
      });
    }

    // 3. Search Box
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        settingsSearchQuery = e.target.value.trim().toLowerCase();
        renderSettingsTemplates();
      });
    }

    // 4. Create Button
    if (btnCreate) {
      btnCreate.addEventListener('click', () => {
        if (settingsCurrentType === 'single') {
          openCreateTemplateView();
        } else {
          openCreateSettingsItem();
        }
      });
    }

    // 5. Save Button in Modal
    if (btnSaveModal) {
      btnSaveModal.addEventListener('click', () => {
        saveSettingsModalItem();
      });
    }

    // 6. Formset Dropdown Events
    initFormsetDropdownEvents();

    // Initial Render
    renderSettingsTemplates();
  }

  function renderSettingsTemplates() {
    const btnDeptOpd = document.getElementById('btn-settings-dept-opd');
    const btnDeptIpd = document.getElementById('btn-settings-dept-ipd');
    const btnTypeSingle = document.getElementById('btn-settings-type-single');
    const btnTypeSet = document.getElementById('btn-settings-type-set');
    const badgeCountSingle = document.getElementById('badge-count-single');
    const listTitle = document.getElementById('settings-list-title');
    const countBadge = document.getElementById('settings-count-badge');
    const createLabel = document.getElementById('settings-create-label');
    const itemsList = document.getElementById('settings-items-list');

    // 1. Update Dept Buttons Active State
    if (btnDeptOpd) btnDeptOpd.classList.toggle('active', settingsCurrentDept === 'opd');
    if (btnDeptIpd) btnDeptIpd.classList.toggle('active', settingsCurrentDept === 'ipd');

    // 2. Update Type Buttons Active State
    if (btnTypeSingle) btnTypeSingle.classList.toggle('active', settingsCurrentType === 'single');
    if (btnTypeSet) btnTypeSet.classList.toggle('active', settingsCurrentType === 'set');

    // 3. Get Data from DataService
    const allTemplates = DataService.getSettingsTemplates();
    const deptData = allTemplates[settingsCurrentDept] || { single: [], set: [] };
    const rawItems = deptData[settingsCurrentType] || [];

    // Update single count badge in button (e.g. "(6)")
    if (badgeCountSingle) {
      const singleTotal = (deptData.single || []).length;
      badgeCountSingle.textContent = `(${singleTotal})`;
    }

    // 4. Filter items with search query
    const filteredItems = rawItems.filter(item => {
      if (!settingsSearchQuery) return true;
      const titleMatch = (item.title || '').toLowerCase().includes(settingsSearchQuery);
      const subMatch = (item.sub || '').toLowerCase().includes(settingsSearchQuery);
      const codeMatch = (item.code || '').toLowerCase().includes(settingsSearchQuery);
      return titleMatch || subMatch || codeMatch;
    });

    // 5. Update Header Title & Count Badge
    if (listTitle) {
      listTitle.textContent = settingsCurrentType === 'single' ? 'Template ทั้งหมด' : 'ชุดฟอร์ม ทั้งหมด';
    }

    if (countBadge) {
      countBadge.textContent = `${filteredItems.length} รายการ`;
    }

    if (createLabel) {
      createLabel.textContent = settingsCurrentType === 'single' ? 'สร้าง Template ใหม่' : 'สร้างชุดฟอร์มใหม่';
    }

    // 6. Render Items HTML
    if (!itemsList) return;
    itemsList.innerHTML = '';

    if (filteredItems.length === 0) {
      itemsList.innerHTML = `
        <div class="settings-empty-state">
          <div class="settings-empty-icon"><i class="fa-regular fa-folder-open"></i></div>
          <div class="settings-empty-text">ไม่พบรายการที่ค้นหาในหมวดหมู่นี้</div>
        </div>
      `;
      return;
    }

    filteredItems.forEach(item => {
      const card = document.createElement('div');
      card.className = 'settings-item-card';

      let infoHtml = '';
      if (settingsCurrentType === 'single') {
        infoHtml = `
          <div class="settings-item-info">
            <h4 class="settings-item-title">${escapeHtml(item.title)}</h4>
          </div>
        `;
      } else {
        // ชุดฟอร์ม (Form Set) - แสดงหัวข้อตัวหนา และ subtext ตัวเทา ตามรูปที่ 2
        infoHtml = `
          <div class="settings-item-info">
            <h4 class="settings-item-title">${escapeHtml(item.title)}</h4>
            <p class="settings-item-sub">${escapeHtml(item.sub || item.title)}</p>
          </div>
        `;
      }

      card.innerHTML = `
        ${infoHtml}
        <button type="button" class="settings-btn-edit" data-item-id="${item.id}">
          <i class="fa-regular fa-pen-to-square"></i> แก้ไข
        </button>
      `;

      // Bind Edit click
      const editBtn = card.querySelector('.settings-btn-edit');
      if (editBtn) {
        editBtn.addEventListener('click', () => {
          if (settingsCurrentType === 'single') {
            openEditTemplateView(item.id);
          } else {
            openEditSettingsItem(item.id);
          }
        });
      }

      itemsList.appendChild(card);
    });
  }

  // State variables for Form Set Modal (ชุดฟอร์ม)
  let formsetSelectedTemplates = [];
  let formsetDraggedIndex = null;
  let formsetDropdownInitialized = false;

  function initFormsetDropdownEvents() {
    if (formsetDropdownInitialized) return;
    formsetDropdownInitialized = true;

    const trigger = document.getElementById('formset-dropdown-trigger');
    const dropdown = document.getElementById('formset-checklist-dropdown');
    const searchInput = document.getElementById('formset-checklist-search');

    if (trigger && dropdown) {
      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = dropdown.style.display === 'block';
        if (isOpen) {
          dropdown.style.display = 'none';
          trigger.classList.remove('open');
        } else {
          dropdown.style.display = 'block';
          trigger.classList.add('open');
          if (searchInput) {
            searchInput.value = '';
            searchInput.focus();
            dropdown.querySelectorAll('.formset-checklist-item').forEach(it => it.style.display = 'flex');
          }
        }
      });

      // Prevent closing when clicking inside dropdown
      dropdown.addEventListener('click', (e) => {
        e.stopPropagation();
      });

      // Filter search inside dropdown
      if (searchInput) {
        searchInput.addEventListener('input', (e) => {
          const q = e.target.value.trim().toLowerCase();
          const items = dropdown.querySelectorAll('.formset-checklist-item');
          items.forEach(it => {
            const text = (it.dataset.title || '').toLowerCase();
            it.style.display = text.includes(q) ? 'flex' : 'none';
          });
        });
      }

      // Close dropdown when clicking outside
      document.addEventListener('click', () => {
        if (dropdown.style.display === 'block') {
          dropdown.style.display = 'none';
          trigger.classList.remove('open');
        }
      });
    }
  }

  function setupFormsetModalForEdit(item) {
    const sectionSet = document.getElementById('section-formset-editor');
    const sectionSingle = document.getElementById('section-single-editor');
    const titleInput = document.getElementById('formset-edit-title');
    const modalTitle = document.getElementById('template-editor-modal-title');
    const trigger = document.getElementById('formset-dropdown-trigger');
    const dropdown = document.getElementById('formset-checklist-dropdown');

    if (dropdown) dropdown.style.display = 'none';
    if (trigger) trigger.classList.remove('open');

    if (sectionSet) sectionSet.style.display = 'block';
    if (sectionSingle) sectionSingle.style.display = 'none';

    if (modalTitle) modalTitle.textContent = 'แก้ไขชุดฟอร์ม';
    if (titleInput) titleInput.value = item ? item.title : '';

    // Determine selected templates
    if (item && Array.isArray(item.templates) && item.templates.length > 0) {
      formsetSelectedTemplates = [...item.templates];
    } else if (item && item.sub && item.sub.includes(',')) {
      formsetSelectedTemplates = item.sub.split(',').map(s => s.trim()).filter(Boolean);
    } else {
      // Default to match screenshot "1. template 1, 2. template 2"
      formsetSelectedTemplates = ['template 1', 'template 2'];
    }

    renderFormsetDropdownOptions();
    renderFormsetSelectedList();
  }

  function setupFormsetModalForCreate() {
    const sectionSet = document.getElementById('section-formset-editor');
    const sectionSingle = document.getElementById('section-single-editor');
    const titleInput = document.getElementById('formset-edit-title');
    const modalTitle = document.getElementById('template-editor-modal-title');
    const trigger = document.getElementById('formset-dropdown-trigger');
    const dropdown = document.getElementById('formset-checklist-dropdown');

    if (dropdown) dropdown.style.display = 'none';
    if (trigger) trigger.classList.remove('open');

    if (sectionSet) sectionSet.style.display = 'block';
    if (sectionSingle) sectionSingle.style.display = 'none';

    if (modalTitle) modalTitle.textContent = 'สร้างชุดฟอร์มใหม่';
    if (titleInput) titleInput.value = '';

    formsetSelectedTemplates = [];

    renderFormsetDropdownOptions();
    renderFormsetSelectedList();
  }

  function renderFormsetDropdownOptions() {
    const optionsContainer = document.getElementById('formset-checklist-options');
    if (!optionsContainer) return;

    const allTemplates = DataService.getSettingsTemplates();
    const deptData = allTemplates[settingsCurrentDept] || { single: [], set: [] };
    const singles = deptData.single || [];

    const availableTitles = [];
    
    // Default template names matching screenshot
    ['template 1', 'template 2', 'template 3', 'template 4', 'template 5'].forEach(t => {
      if (!availableTitles.includes(t)) availableTitles.push(t);
    });

    singles.forEach(s => {
      const name = s.title || s.sub;
      if (name && !availableTitles.includes(name)) {
        availableTitles.push(name);
      }
    });

    // Also include any currently selected templates if not already present
    formsetSelectedTemplates.forEach(st => {
      if (!availableTitles.includes(st)) {
        availableTitles.push(st);
      }
    });

    optionsContainer.innerHTML = '';
    availableTitles.forEach(tName => {
      const isChecked = formsetSelectedTemplates.includes(tName);
      const label = document.createElement('label');
      label.className = 'formset-checklist-item';
      label.dataset.title = tName;

      label.innerHTML = `
        <input type="checkbox" class="formset-checkbox-opt" value="${escapeHtml(tName)}" ${isChecked ? 'checked' : ''}>
        <span class="formset-checklist-name">${escapeHtml(tName)}</span>
      `;

      const chk = label.querySelector('input');
      chk.addEventListener('change', (e) => {
        const val = e.target.value;
        if (e.target.checked) {
          if (!formsetSelectedTemplates.includes(val)) {
            formsetSelectedTemplates.push(val);
          }
        } else {
          formsetSelectedTemplates = formsetSelectedTemplates.filter(item => item !== val);
        }
        renderFormsetSelectedList();
      });

      optionsContainer.appendChild(label);
    });
  }

  function renderFormsetSelectedList() {
    const listContainer = document.getElementById('formset-selected-list');
    const countLabel = document.getElementById('formset-selected-label');

    if (countLabel) {
      countLabel.textContent = `รายการ template ที่เลือก (${formsetSelectedTemplates.length})`;
    }

    if (!listContainer) return;

    if (formsetSelectedTemplates.length === 0) {
      listContainer.innerHTML = `
        <div class="formset-empty-notice">
          ยังไม่ได้เลือก template (คลิกเลือก template จากช่องด้านบน)
        </div>
      `;
      return;
    }

    listContainer.innerHTML = '';
    formsetSelectedTemplates.forEach((tName, index) => {
      const itemRow = document.createElement('div');
      itemRow.className = 'formset-selected-item';
      itemRow.draggable = true;
      itemRow.dataset.index = index;

      itemRow.innerHTML = `
        <span class="formset-item-text">${index + 1}. ${escapeHtml(tName)}</span>
        <button type="button" class="formset-item-remove-btn" title="ลบรายการ" draggable="false">
          <i class="fa-solid fa-xmark"></i>
        </button>
      `;

      // Drag and Drop handlers
      itemRow.addEventListener('dragstart', (e) => {
        formsetDraggedIndex = index;
        itemRow.classList.add('is-dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', index);
      });

      itemRow.addEventListener('dragend', () => {
        itemRow.classList.remove('is-dragging');
        document.querySelectorAll('.formset-selected-item').forEach(el => el.classList.remove('drag-over'));
        formsetDraggedIndex = null;
      });

      itemRow.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (formsetDraggedIndex === null || formsetDraggedIndex === index) return;
        itemRow.classList.add('drag-over');
      });

      itemRow.addEventListener('dragleave', () => {
        itemRow.classList.remove('drag-over');
      });

      itemRow.addEventListener('drop', (e) => {
        e.preventDefault();
        itemRow.classList.remove('drag-over');
        if (formsetDraggedIndex === null || formsetDraggedIndex === index) return;

        const moved = formsetSelectedTemplates.splice(formsetDraggedIndex, 1)[0];
        formsetSelectedTemplates.splice(index, 0, moved);
        formsetDraggedIndex = null;

        renderFormsetSelectedList();
      });

      // Remove button handler
      const removeBtn = itemRow.querySelector('.formset-item-remove-btn');
      if (removeBtn) {
        removeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          formsetSelectedTemplates.splice(index, 1);
          // Sync with checkboxes in dropdown
          const allChks = document.querySelectorAll('.formset-checkbox-opt');
          allChks.forEach(chk => {
            if (chk.value === tName) chk.checked = false;
          });
          renderFormsetSelectedList();
        });
      }

      listContainer.appendChild(itemRow);
    });
  }

  function openEditSettingsItem(itemId) {
    if (settingsCurrentType === 'single') {
      openEditTemplateView(itemId);
      return;
    }

    const allTemplates = DataService.getSettingsTemplates();
    const deptData = allTemplates[settingsCurrentDept] || { single: [], set: [] };
    const rawItems = deptData[settingsCurrentType] || [];
    const item = rawItems.find(it => it.id === itemId);

    if (!item) return;

    initFormsetDropdownEvents();

    const modal = document.getElementById('modal-template-editor');
    const inputId = document.getElementById('tmpl-edit-id');
    const inputMode = document.getElementById('tmpl-edit-mode');

    if (inputId) inputId.value = item.id;
    if (inputMode) inputMode.value = 'edit';

    setupFormsetModalForEdit(item);

    if (modal) modal.classList.add('open');
  }

  function openCreateSettingsItem() {
    initFormsetDropdownEvents();

    const modal = document.getElementById('modal-template-editor');
    const modalTitle = document.getElementById('template-editor-modal-title');
    const inputId = document.getElementById('tmpl-edit-id');
    const inputMode = document.getElementById('tmpl-edit-mode');

    if (inputId) inputId.value = '';
    if (inputMode) inputMode.value = 'create';

    if (settingsCurrentType === 'set') {
      setupFormsetModalForCreate();
    } else {
      const sectionSet = document.getElementById('section-formset-editor');
      const sectionSingle = document.getElementById('section-single-editor');
      const inputCode = document.getElementById('tmpl-edit-code');
      const inputTitle = document.getElementById('tmpl-edit-title');
      const inputSub = document.getElementById('tmpl-edit-sub');

      if (sectionSet) sectionSet.style.display = 'none';
      if (sectionSingle) sectionSingle.style.display = 'block';

      if (modalTitle) modalTitle.textContent = 'สร้าง Template ใหม่';
      if (inputCode) inputCode.value = 'CERT01';
      if (inputTitle) inputTitle.value = '';
      if (inputSub) inputSub.value = '';
    }

    if (modal) modal.classList.add('open');
  }

  function saveSettingsModalItem() {
    const inputId = document.getElementById('tmpl-edit-id');
    const inputMode = document.getElementById('tmpl-edit-mode');
    const modal = document.getElementById('modal-template-editor');

    const mode = inputMode ? inputMode.value : 'create';
    const id = inputId ? inputId.value : '';

    if (settingsCurrentType === 'set') {
      const titleInput = document.getElementById('formset-edit-title');
      const title = (titleInput && titleInput.value.trim()) || '';

      if (!title) {
        showToast('แจ้งเตือน', 'กรุณากรอกชื่อชุดฟอร์ม');
        if (titleInput) titleInput.focus();
        return;
      }

      const templates = [...formsetSelectedTemplates];
      const sub = templates.join(', ') || title;

      if (mode === 'edit' && id) {
        DataService.updateSettingsTemplate(settingsCurrentDept, 'set', id, {
          title: title,
          sub: sub,
          templates: templates
        });
        showToast('บันทึกสำเร็จ', `อัปเดต "${title}" เรียบร้อยแล้ว`);
      } else {
        const newItem = {
          id: `set-${Date.now()}`,
          code: 'FORM-01',
          title: title,
          sub: sub,
          templates: templates
        };
        DataService.addSettingsTemplate(settingsCurrentDept, 'set', newItem);
        showToast('สร้างสำเร็จ', `สร้าง "${title}" เรียบร้อยแล้ว`);
      }
    } else {
      const inputCode = document.getElementById('tmpl-edit-code');
      const inputTitle = document.getElementById('tmpl-edit-title');
      const inputSub = document.getElementById('tmpl-edit-sub');

      const code = (inputCode && inputCode.value.trim()) || 'CERT01';
      const title = (inputTitle && inputTitle.value.trim()) || '';
      const sub = (inputSub && inputSub.value.trim()) || title;

      if (!title) {
        showToast('แจ้งเตือน', 'กรุณากรอกชื่อเอกสาร');
        if (inputTitle) inputTitle.focus();
        return;
      }

      if (mode === 'edit' && id) {
        DataService.updateSettingsTemplate(settingsCurrentDept, 'single', id, {
          code: code,
          title: title,
          sub: sub
        });
        showToast('บันทึกสำเร็จ', `อัปเดต "${title}" เรียบร้อยแล้ว`);
      } else {
        const newItem = {
          id: `single-${Date.now()}`,
          code: code,
          title: title,
          sub: sub
        };
        DataService.addSettingsTemplate(settingsCurrentDept, 'single', newItem);
        showToast('สร้างสำเร็จ', `สร้าง "${title}" เรียบร้อยแล้ว`);
      }
    }

    if (modal) modal.classList.remove('open');
    renderSettingsTemplates();
  }

  // ================= VIEW 7: CREATE TEMPLATE WORKFLOW & LOGIC =================
  let templateUploadedPages = [
    { id: 'page-1', title: 'หน้าที่ 1', src: 'images/doc-paper.jpg' },
    { id: 'page-2', title: 'หน้าที่ 2', src: 'images/doc-paper.jpg' },
    { id: 'page-3', title: 'หน้าที่ 3', src: 'images/doc-paper.jpg' },
    { id: 'page-4', title: 'หน้าที่ 4', src: 'images/doc-paper.jpg' },
    { id: 'page-5', title: 'หน้าที่ 5', src: 'images/doc-paper.jpg' }
  ];
  let currentTemplatePageIndex = 0;
  let placedTemplateFields = [
    { id: 'pl-1', name: 'ชื่อ - นามสกุล', size: 16, color: '#0f172a', x: 22, y: 16 },
    { id: 'pl-2', name: 'ชื่อ - นามสกุล', size: 12, color: '#0f172a', x: 48, y: 24 }
  ];
  let selectedPlacedFieldId = null;
  const FIELD_SAMPLE_VALUES = {
    'ชื่อ - นามสกุล': 'นาย ทดสอบ ตัวอย่าง',
    'HN': '1234567/69',
    'Hn': '1234567/69',
    'อายุ': '28 ปี',
    'วันที่': '12/10/2569',
    'วันที่เอกสาร': '12/10/2569'
  };
  let availableAutoFields = [
    { id: 'f-name', topic: 'Name', label: 'ชื่อ - นามสกุล', type: 'text' },
    { id: 'f-hn', topic: 'HN', label: 'HN', type: 'text' },
    { id: 'f-age', topic: 'Age', label: 'อายุ', type: 'text' },
    { id: 'f-date', topic: 'Date', label: 'วันที่', type: 'text' },
    { id: 'f-doc-date', topic: 'DocDate', label: 'วันที่เอกสาร', type: 'text' }
  ];

  let templateEditorMode = 'create'; // 'create' | 'edit'
  let currentEditingTemplateId = null;

  function openCreateTemplateView() {
    templateEditorMode = 'create';
    currentEditingTemplateId = null;

    switchView('view-create-template');
    
    // Reset/Initialize selection
    const docTypeSelect = document.getElementById('tmpl-doc-type-select');
    const pharmacyCheck = document.getElementById('tmpl-is-pharmacy-checkbox');
    if (docTypeSelect) docTypeSelect.value = '';
    if (pharmacyCheck) pharmacyCheck.checked = false;

    selectedPlacedFieldId = null; // Default to inactive state
    currentTemplatePageIndex = 0;
    renderTemplateThumbnails();
    renderPlacedFields();
    renderSidebarAutoFields();
  }

  function openEditTemplateView(itemId) {
    const allTemplates = DataService.getSettingsTemplates();
    const deptData = allTemplates[settingsCurrentDept] || { single: [], set: [] };
    const singles = deptData.single || [];
    const item = singles.find(it => it.id === itemId);

    if (!item) return;

    templateEditorMode = 'edit';
    currentEditingTemplateId = itemId;

    switchView('view-create-template');

    // Preload item details into controls
    const docTypeSelect = document.getElementById('tmpl-doc-type-select');
    const pharmacyCheck = document.getElementById('tmpl-is-pharmacy-checkbox');

    if (docTypeSelect) {
      let matched = false;
      const options = Array.from(docTypeSelect.options);
      for (const opt of options) {
        if (!opt.value) continue;
        if (
          (item.title && item.title.includes(opt.value)) || 
          (item.sub && item.sub.includes(opt.value))
        ) {
          docTypeSelect.value = opt.value;
          matched = true;
          break;
        }
      }
      if (!matched && options.length > 1) {
        docTypeSelect.value = options[1].value;
      }
    }

    if (pharmacyCheck) {
      pharmacyCheck.checked = !!(item.isPharmacyDoc || (item.code && (item.code.includes('RX') || item.code.includes('MED'))));
    }

    selectedPlacedFieldId = null;
    currentTemplatePageIndex = 0;
    renderTemplateThumbnails();
    renderPlacedFields();
    renderSidebarAutoFields();
  }

  function setupCreateTemplateView() {
    const btnCancel = document.getElementById('btn-tmpl-cancel');
    const btnSave = document.getElementById('btn-tmpl-save');
    const btnUpload = document.getElementById('btn-tmpl-trigger-upload');
    const fileInput = document.getElementById('tmpl-file-input');
    const btnToggleSidebar = document.getElementById('btn-toggle-tmpl-sidebar');
    const sidebar = document.getElementById('tmpl-editor-sidebar');
    const toggleIcon = document.getElementById('icon-toggle-tmpl-sidebar');
    const btnManageAuto = document.getElementById('btn-manage-auto-fields');

    // 1. Cancel Button -> Go back to settings
    if (btnCancel) {
      btnCancel.addEventListener('click', () => {
        templateEditorMode = 'create';
        currentEditingTemplateId = null;
        switchView('view-settings');
        renderSettingsTemplates();
      });
    }

    // 2. Save Button -> Save new template or update existing template in DataService
    if (btnSave) {
      btnSave.addEventListener('click', () => {
        const docTypeSelect = document.getElementById('tmpl-doc-type-select');
        const pharmacyCheck = document.getElementById('tmpl-is-pharmacy-checkbox');

        const selectedTypeName = docTypeSelect ? docTypeSelect.value : '';
        if (!selectedTypeName) {
          showToast('แจ้งเตือน', 'กรุณาเลือกประเภทเอกสาร');
          if (docTypeSelect) docTypeSelect.focus();
          return;
        }

        const isPharmacyDoc = pharmacyCheck ? pharmacyCheck.checked : false;
        const code = isPharmacyDoc ? 'MED-RX' : 'CERT01';
        const title = `${code} - ${selectedTypeName}`;
        const sub = isPharmacyDoc ? `${selectedTypeName} (ส่งเข้าคิวห้องยา)` : selectedTypeName;

        if (templateEditorMode === 'edit' && currentEditingTemplateId) {
          DataService.updateSettingsTemplate(settingsCurrentDept, 'single', currentEditingTemplateId, {
            code: code,
            title: title,
            sub: sub,
            isPharmacyDoc: isPharmacyDoc,
            pages: templateUploadedPages.length,
            fields: [...placedTemplateFields]
          });
          showToast('บันทึกสำเร็จ', `อัปเดต Template "${title}" เรียบร้อยแล้ว`);
        } else {
          const newTemplate = {
            id: `tmpl-user-${Date.now()}`,
            code: code,
            title: title,
            sub: sub,
            isPharmacyDoc: isPharmacyDoc,
            pages: templateUploadedPages.length,
            fields: [...placedTemplateFields]
          };

          DataService.addSettingsTemplate(settingsCurrentDept, 'single', newTemplate);
          showToast('บันทึกสำเร็จ', `สร้าง Template "${title}" เรียบร้อยแล้ว`);
        }

        templateEditorMode = 'create';
        currentEditingTemplateId = null;
        switchView('view-settings');
        renderSettingsTemplates();
      });
    }

    // 3. Collapsible Sidebar (เข้า-ออก เพื่อประหยัดพื้นที่)
    const btnRailExpand = document.getElementById('btn-rail-expand');
    const btnRailFields = document.getElementById('btn-rail-fields');

    const expandSidebar = () => {
      if (sidebar) sidebar.classList.remove('collapsed');
      if (toggleIcon) toggleIcon.className = 'fa-solid fa-chevron-left';
    };

    const collapseSidebar = () => {
      if (sidebar) sidebar.classList.add('collapsed');
      if (toggleIcon) toggleIcon.className = 'fa-solid fa-chevron-right';
    };

    if (btnToggleSidebar && sidebar) {
      btnToggleSidebar.addEventListener('click', () => {
        if (sidebar.classList.contains('collapsed')) {
          expandSidebar();
        } else {
          collapseSidebar();
        }
      });
    }

    if (btnRailExpand) {
      btnRailExpand.addEventListener('click', () => {
        expandSidebar();
      });
    }

    if (btnRailFields) {
      btnRailFields.addEventListener('click', () => {
        expandSidebar();
      });
    }

    // 4. File Upload (รูปภาพ / PDF)
    if (btnUpload && fileInput) {
      btnUpload.addEventListener('click', () => {
        fileInput.click();
      });

      fileInput.addEventListener('change', (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        files.forEach((file, idx) => {
          const pageNumber = templateUploadedPages.length + 1;
          const isPdf = file.type === 'application/pdf' || file.name.endsWith('.pdf');
          
          let previewUrl = 'images/doc-paper.jpg';
          if (!isPdf && file.type.startsWith('image/')) {
            previewUrl = URL.createObjectURL(file);
          }

          templateUploadedPages.push({
            id: `page-upload-${Date.now()}-${idx}`,
            title: `หน้าที่ ${pageNumber}`,
            src: previewUrl,
            fileName: file.name
          });
        });

        currentTemplatePageIndex = templateUploadedPages.length - 1;
        renderTemplateThumbnails();
        showToast('อัปโหลดไฟล์', `อัปโหลด ${files.length} รายการเรียบร้อยแล้ว`);
        fileInput.value = '';
      });
    }

    // 5. Auto Fields & Manage Modal Handlers
    renderSidebarAutoFields();

    // 6. Manage Auto Fields Modal Functions (Exposed globally for robust click handling)
    window.openManageAutoFieldsModal = function() {
      const modal = document.getElementById('modal-manage-auto-fields');
      if (modal) {
        const topicInput = document.getElementById('input-manage-field-topic');
        const labelInput = document.getElementById('input-manage-field-label');
        if (topicInput) topicInput.value = '';
        if (labelInput) labelInput.value = '';

        const textRadio = document.querySelector('input[name="auto-field-type"][value="text"]');
        if (textRadio) textRadio.checked = true;

        renderModalAutoFields();
        modal.classList.add('open');
        modal.style.display = 'flex';
        modal.style.zIndex = '99999';
        setTimeout(() => {
          if (topicInput) topicInput.focus();
        }, 100);
      }
    };

    window.closeManageAutoFieldsModal = function() {
      const modal = document.getElementById('modal-manage-auto-fields');
      if (modal) {
        modal.classList.remove('open');
        modal.style.display = 'none';
      }
    };

    if (btnManageAuto) {
      btnManageAuto.addEventListener('click', window.openManageAutoFieldsModal);
    }

    // Modal backdrop click close
    const manageFieldsModal = document.getElementById('modal-manage-auto-fields');
    if (manageFieldsModal) {
      manageFieldsModal.addEventListener('click', (e) => {
        if (e.target === manageFieldsModal) {
          window.closeManageAutoFieldsModal();
        }
      });
    }

    // Modal Submit Add Field
    const btnSubmitAddField = document.getElementById('btn-manage-submit-add');
    if (btnSubmitAddField) {
      btnSubmitAddField.addEventListener('click', handleAddNewCustomField);
    }

    // Enter key submits the field in topic or label input
    const topicInput = document.getElementById('input-manage-field-topic');
    const labelInput = document.getElementById('input-manage-field-label');
    [topicInput, labelInput].forEach(inp => {
      if (inp) {
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            handleAddNewCustomField();
          }
        });
      }
    });

    // Initial render
    renderTemplateThumbnails();
    renderPlacedFields();
  }

  window.addManualFieldToDocument = function(options) {
    const finalLabel = options.label || options.topic || 'Field manual';
    const isCheckbox = (options.type === 'checkbox');
    const placedName = isCheckbox ? `[✓] ${finalLabel}` : finalLabel;
    
    const newField = {
      id: `pl-${Date.now()}`,
      name: placedName,
      topic: options.topic || finalLabel,
      label: finalLabel,
      type: options.type || 'text',
      sample: isCheckbox ? `[✓] ${finalLabel}` : finalLabel,
      size: 14,
      color: '#0f172a',
      x: 25 + (placedTemplateFields.length * 5) % 40,
      y: 20 + (placedTemplateFields.length * 8) % 50
    };
    placedTemplateFields.push(newField);
    selectedPlacedFieldId = newField.id;
    window.placedTemplateFields = placedTemplateFields;
    window.selectedPlacedFieldId = newField.id;
    renderPlacedFields();

    // Also add to availableAutoFields list so user can reuse if desired
    const existingIdx = availableAutoFields.findIndex(f => f.label === finalLabel);
    if (existingIdx === -1) {
      availableAutoFields.push({
        id: `f-${Date.now()}`,
        topic: options.topic || finalLabel,
        label: finalLabel,
        type: options.type || 'text'
      });
      window.availableAutoFields = availableAutoFields;
      renderSidebarAutoFields();
    }

    showToast('เพิ่ม Field manual', `เพิ่ม "${finalLabel}" ลงในเอกสารเรียบร้อยแล้ว`);
  };

  function handleAddNewCustomField() {
    const topicInput = document.getElementById('input-manage-field-topic');
    const labelInput = document.getElementById('input-manage-field-label');
    const topicVal = topicInput ? topicInput.value.trim() : '';
    const labelVal = labelInput ? labelInput.value.trim() : '';

    if (!topicVal && !labelVal) {
      showToast('แจ้งเตือน', 'กรุณากรอกหัวข้อ หรือ ป้ายแสดงผล');
      if (topicInput) topicInput.focus();
      return;
    }

    const selectedTypeEl = document.querySelector('input[name="auto-field-type"]:checked');
    const typeVal = selectedTypeEl ? selectedTypeEl.value : 'checkbox';

    const finalLabel = labelVal || topicVal;
    const finalTopic = topicVal || labelVal;

    window.addManualFieldToDocument({
      topic: finalTopic,
      label: finalLabel,
      type: typeVal
    });

    if (topicInput) topicInput.value = '';
    if (labelInput) labelInput.value = '';
    if (typeof window.closeManageAutoFieldsModal === 'function') {
      window.closeManageAutoFieldsModal();
    }
  }

  function renderSidebarAutoFields() {
    const container = document.getElementById('tmpl-auto-fields-list');
    if (!container) return;

    container.innerHTML = '';
    if (availableAutoFields.length === 0) {
      container.innerHTML = '<div style="font-size:12.5px; color:#94a3b8; text-align:center; padding:10px 0;">ไม่มี Field auto</div>';
      return;
    }

    window.addAutoFieldToCanvas = function(field) {
      const newPlaced = {
        id: `pl-${Date.now()}`,
        name: field.type === 'checkbox' ? `[✓] ${field.label}` : field.label,
        type: field.type,
        size: 14,
        color: '#0f172a',
        x: 25 + (placedTemplateFields.length * 5) % 40,
        y: 20 + (placedTemplateFields.length * 8) % 50
      };
      placedTemplateFields.push(newPlaced);
      selectedPlacedFieldId = newPlaced.id;
      renderPlacedFields();
      showToast('เพิ่ม Field', `เพิ่ม "${field.label}" ลงในเอกสารแล้ว`);
    };

    availableAutoFields.forEach(field => {
      const item = document.createElement('div');
      item.className = 'tmpl-auto-field-item';
      item.innerHTML = `
        <span class="tmpl-auto-field-name">${escapeHtml(field.label)}</span>
        <button type="button" class="btn-add-auto-field" data-field-id="${field.id}" data-field-label="${escapeHtml(field.label)}" title="เพิ่ม Field">
          <i class="fa-solid fa-plus"></i>
        </button>
      `;

      const addBtn = item.querySelector('.btn-add-auto-field');
      if (addBtn) {
        addBtn.addEventListener('click', () => {
          window.addAutoFieldToCanvas(field);
        });
      }

      container.appendChild(item);
    });
  }

  function renderModalAutoFields() {
    const listContainer = document.getElementById('modal-manage-fields-list');
    if (!listContainer) return;

    listContainer.innerHTML = '';
    if (availableAutoFields.length === 0) {
      listContainer.innerHTML = '<div style="font-size:13px; color:#94a3b8; text-align:center; padding:14px 0;">ยังไม่มีรายการ Field</div>';
      return;
    }

    availableAutoFields.forEach(field => {
      const card = document.createElement('div');
      card.className = 'manage-fields-item-card';
      card.innerHTML = `
        <span class="manage-fields-item-name">${escapeHtml(field.label)}</span>
        <button type="button" class="btn-delete-manage-field" title="ลบ Field" data-field-id="${field.id}">
          <i class="fa-solid fa-xmark"></i>
        </button>
      `;

      const delBtn = card.querySelector('.btn-delete-manage-field');
      if (delBtn) {
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const removedLabel = field.label;
          availableAutoFields = availableAutoFields.filter(f => f.id !== field.id);
          renderModalAutoFields();
          renderSidebarAutoFields();
          showToast('ลบ Field', `ลบ "${removedLabel}" สำเร็จ`);
        });
      }

      listContainer.appendChild(card);
    });
  }

  function renderTemplateThumbnails() {
    const container = document.getElementById('tmpl-thumbnails-container');
    const previewImg = document.getElementById('tmpl-preview-page-img');
    const pageIndicator = document.getElementById('tmpl-current-page-indicator');
    if (!container) return;

    container.innerHTML = '';

    if (templateUploadedPages.length === 0) {
      container.innerHTML = `<div style="font-size:13px; color:#94a3b8; padding:8px 0;">ยังไม่มีไฟล์เอกสาร กรุณากด "อัปโหลดไฟล์"</div>`;
      if (previewImg) previewImg.src = 'images/doc-paper.jpg';
      if (pageIndicator) pageIndicator.textContent = 'หน้าที่ 1';
      return;
    }

    // Ensure valid index
    if (currentTemplatePageIndex >= templateUploadedPages.length) {
      currentTemplatePageIndex = templateUploadedPages.length - 1;
    }
    if (currentTemplatePageIndex < 0) currentTemplatePageIndex = 0;

    const currentPage = templateUploadedPages[currentTemplatePageIndex];
    if (previewImg && currentPage) {
      previewImg.src = currentPage.src;
    }
    if (pageIndicator && currentPage) {
      pageIndicator.textContent = currentPage.title;
    }

    templateUploadedPages.forEach((page, index) => {
      const card = document.createElement('div');
      card.className = `tmpl-thumb-card ${index === currentTemplatePageIndex ? 'active' : ''}`;

      card.innerHTML = `
        <div class="tmpl-thumb-preview-wrap">
          <img src="${page.src}" alt="${page.title}" class="tmpl-thumb-preview-img">
          <button type="button" class="tmpl-thumb-delete-btn" title="ลบหน้านี้" data-page-index="${index}">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <span class="tmpl-thumb-label">${page.title}</span>
      `;

      // Click card to switch current page
      card.addEventListener('click', (e) => {
        if (e.target.closest('.tmpl-thumb-delete-btn')) return;
        currentTemplatePageIndex = index;
        renderTemplateThumbnails();
      });

      // Delete page thumbnail
      const delBtn = card.querySelector('.tmpl-thumb-delete-btn');
      if (delBtn) {
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          templateUploadedPages.splice(index, 1);
          // Adjust current page index
          if (currentTemplatePageIndex >= templateUploadedPages.length) {
            currentTemplatePageIndex = Math.max(0, templateUploadedPages.length - 1);
          }
          // Re-label pages
          templateUploadedPages.forEach((p, i) => p.title = `หน้าที่ ${i + 1}`);
          renderTemplateThumbnails();
          showToast('ลบหน้า', 'ลบหน้าเอกสารเรียบร้อยแล้ว');
        });
      }

      container.appendChild(card);
    });
  }

  function renderPlacedFields() {
    window.placedTemplateFields = placedTemplateFields;
    window.renderPlacedFields = renderPlacedFields;
    const placedHeading = document.getElementById('tmpl-placed-heading');
    const container = document.getElementById('tmpl-placed-cards-container');
    if (placedHeading) {
      placedHeading.textContent = `Field ที่วางไว้ (${placedTemplateFields.length})`;
    }

    if (!container) return;
    container.innerHTML = '';

    if (placedTemplateFields.length === 0) {
      container.innerHTML = `<div style="font-size:12.5px; color:#94a3b8; text-align:center; padding:12px 0;">ยังไม่มี Field ที่วางไว้</div>`;
      renderPlacedOverlays();
      return;
    }

    placedTemplateFields.forEach((field, index) => {
      const isSelected = (field.id === selectedPlacedFieldId);
      const isPresetColor = ['#0f172a', '#0284c7', '#00b875'].includes(field.color);

      const card = document.createElement('div');
      card.className = `tmpl-placed-card ${isSelected ? 'selected-card' : ''}`;
      card.dataset.fieldId = field.id;

      card.innerHTML = `
        <h4 class="tmpl-placed-title">${escapeHtml(field.name)}</h4>
        
        <div class="tmpl-placed-row-size">
          <span>ขนาด:</span>
          <button type="button" class="btn-size-step btn-size-minus" title="ลดขนาด">
            <i class="fa-solid fa-minus"></i>
          </button>
          <span class="tmpl-size-badge">${field.size} PX</span>
          <button type="button" class="btn-size-step btn-size-plus" title="เพิ่มขนาด">
            <i class="fa-solid fa-plus"></i>
          </button>
        </div>

        <div class="tmpl-placed-row-color">
          <span>สี:</span>
          <div class="tmpl-colors-wrap">
            <span class="color-dot dot-black ${field.color === '#0f172a' ? 'active' : ''}" data-color="#0f172a" title="สีดำ"></span>
            <span class="color-dot dot-blue ${field.color === '#0284c7' ? 'active' : ''}" data-color="#0284c7" title="สีน้ำเงิน"></span>
            <span class="color-dot dot-green ${field.color === '#00b875' ? 'active' : ''}" data-color="#00b875" title="สีเขียว"></span>
            ${!isPresetColor ? `<span class="color-dot custom-dot active" style="background-color:${field.color};" data-color="${field.color}" title="สีที่กำหนดเอง"></span>` : ''}
            <button type="button" class="btn-add-color" title="เพิ่มสี/เลือกสี">
              <i class="fa-solid fa-plus"></i>
            </button>
            <input type="color" class="tmpl-hidden-color-input" value="${field.color || '#000000'}" style="position:fixed; opacity:0; pointer-events:none; left:-9999px;">
          </div>
        </div>

        <button type="button" class="btn-delete-placed" title="ลบ Field นี้">
          <i class="fa-regular fa-trash-can"></i> ลบ
        </button>
      `;

      // Click card to select field
      card.addEventListener('click', (e) => {
        if (e.target.closest('.btn-delete-placed') || e.target.closest('.btn-size-step') || e.target.closest('.color-dot') || e.target.closest('.btn-add-color')) return;
        if (selectedPlacedFieldId !== field.id) {
          selectedPlacedFieldId = field.id;
          renderPlacedFields();
        }
      });

      // Size buttons
      const btnMinus = card.querySelector('.btn-size-minus');
      const btnPlus = card.querySelector('.btn-size-plus');
      if (btnMinus) {
        btnMinus.addEventListener('click', (e) => {
          e.stopPropagation();
          if (field.size > 8) {
            field.size -= 1;
            selectedPlacedFieldId = field.id;
            renderPlacedFields();
          }
        });
      }
      if (btnPlus) {
        btnPlus.addEventListener('click', (e) => {
          e.stopPropagation();
          if (field.size < 48) {
            field.size += 1;
            selectedPlacedFieldId = field.id;
            renderPlacedFields();
          }
        });
      }

      // Color dots
      card.querySelectorAll('.color-dot').forEach(dot => {
        dot.addEventListener('click', (e) => {
          e.stopPropagation();
          field.color = dot.dataset.color || '#0f172a';
          selectedPlacedFieldId = field.id;
          renderPlacedFields();
        });
      });

      // Add custom color button
      const btnAddColor = card.querySelector('.btn-add-color');
      const hiddenColorInput = card.querySelector('.tmpl-hidden-color-input');
      if (btnAddColor && hiddenColorInput) {
        btnAddColor.addEventListener('click', (e) => {
          e.stopPropagation();
          hiddenColorInput.click();
        });
        hiddenColorInput.addEventListener('input', (e) => {
          field.color = e.target.value;
          selectedPlacedFieldId = field.id;
          renderPlacedFields();
        });
        hiddenColorInput.addEventListener('change', (e) => {
          field.color = e.target.value;
          selectedPlacedFieldId = field.id;
          renderPlacedFields();
        });
      }

      // Delete button
      const btnDel = card.querySelector('.btn-delete-placed');
      if (btnDel) {
        btnDel.addEventListener('click', (e) => {
          e.stopPropagation();
          placedTemplateFields.splice(index, 1);
          if (selectedPlacedFieldId === field.id) {
            selectedPlacedFieldId = null;
          }
          renderPlacedFields();
          showToast('ลบ Field', `ลบ "${field.name}" แล้ว`);
        });
      }

      container.appendChild(card);
    });

    renderPlacedOverlays();
  }

  function renderPlacedOverlays() {
    const overlayLayer = document.getElementById('tmpl-placed-overlay-layer');
    const paper = document.getElementById('tmpl-preview-paper');
    if (!overlayLayer) return;

    overlayLayer.innerHTML = '';

    // Click outside deselects all fields back to default state
    if (paper && !paper.dataset.deselectBound) {
      paper.dataset.deselectBound = 'true';
      paper.addEventListener('mousedown', (e) => {
        if (!e.target.closest('.placed-field-auto-box')) {
          if (selectedPlacedFieldId !== null) {
            selectedPlacedFieldId = null;
            renderPlacedOverlays();
            renderPlacedFields();
          }
        }
      });
    }

    placedTemplateFields.forEach((field, index) => {
      const isSelected = (field.id === selectedPlacedFieldId);
      const fontSize = field.size || 14;
      const sampleFontSize = Math.max(9, Math.round(fontSize * 0.88));
      const fieldColor = field.color || '#0f172a';

      // Determine text color based on selection state and field color:
      let textColor = fieldColor;
      if (isSelected) {
        // If default black/navy, keep white text for high contrast on #858585 as in user's mockup;
        // If custom/preset color (blue, green, etc.), show the vibrant chosen color!
        if (fieldColor === '#0f172a') {
          textColor = '#ffffff';
        } else {
          textColor = fieldColor;
        }
      } else {
        textColor = fieldColor;
      }

      const box = document.createElement('div');
      box.className = `placed-field-auto-box ${isSelected ? 'selected' : ''}`;
      box.style.left = `${field.x || 20}%`;
      box.style.top = `${field.y || 20}%`;
      box.dataset.fieldId = field.id;

      // Set CSS variables for font size and color
      box.style.setProperty('--field-font-size', `${fontSize}px`);
      box.style.setProperty('--field-sample-size', `${sampleFontSize}px`);
      box.style.setProperty('--field-color', textColor);

      // If selected and has non-black color, also tint border so it pops clearly
      if (isSelected && fieldColor !== '#0f172a') {
        box.style.border = `2px solid ${fieldColor}`;
      } else if (isSelected) {
        box.style.border = '2px solid transparent';
      } else {
        box.style.border = '1.5px solid transparent';
      }

      const sampleVal = field.sample || FIELD_SAMPLE_VALUES[field.name] || 'ตัวอย่างข้อมูล';

      box.innerHTML = `
        <!-- Delete Button (Top-Right Red Circle - Shown when selected) -->
        <button type="button" class="field-box-delete-btn" title="ลบ Field นี้">
          <i class="fa-solid fa-xmark"></i>
        </button>

        <!-- Move Handle (Bottom-Left Light Blue Circle - Shown when selected) -->
        <div class="field-box-move-handle" title="ลากเพื่อย้ายตำแหน่ง">
          <i class="fa-solid fa-up-down-left-right"></i>
        </div>

        <!-- Content (Field Title + Sample Text) -->
        <div class="field-box-content">
          <div class="field-box-title" style="font-size:${fontSize}px; color:${textColor};">${escapeHtml(field.name)}</div>
          <div class="field-box-sample" style="font-size:${sampleFontSize}px; color:${textColor};">${escapeHtml(sampleVal)}</div>
        </div>
      `;

      // 1. Click to Select (สลับจาก Default เป็น Selected)
      box.addEventListener('click', (e) => {
        if (e.target.closest('.field-box-delete-btn')) return;
        if (selectedPlacedFieldId !== field.id) {
          selectedPlacedFieldId = field.id;
          renderPlacedOverlays();
          renderPlacedFields();
        }
      });

      // 2. Delete Button (คลิกลบ)
      const delBtn = box.querySelector('.field-box-delete-btn');
      if (delBtn) {
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          placedTemplateFields.splice(index, 1);
          if (selectedPlacedFieldId === field.id) {
            selectedPlacedFieldId = null;
          }
          renderPlacedFields();
          showToast('ลบ Field', `ลบ "${field.name}" เรียบร้อยแล้ว`);
        });
      }

      // 3. Drag to Move (สามารถลากได้เมื่อ selected)
      let isDragging = false;
      let startX, startY;

      const onMouseDown = (e) => {
        if (e.target.closest('.field-box-delete-btn')) return;
        
        // Ensure selected on mousedown
        if (selectedPlacedFieldId !== field.id) {
          selectedPlacedFieldId = field.id;
          renderPlacedOverlays();
          renderPlacedFields();
          return;
        }

        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        e.stopPropagation();

        const onMouseMove = (moveEvt) => {
          if (!isDragging) return;
          const paperEl = document.getElementById('tmpl-preview-paper');
          if (!paperEl) return;
          const rect = paperEl.getBoundingClientRect();
          
          let newX = ((moveEvt.clientX - rect.left) / rect.width) * 100;
          let newY = ((moveEvt.clientY - rect.top) / rect.height) * 100;
          
          newX = Math.max(1, Math.min(78, newX));
          newY = Math.max(1, Math.min(92, newY));

          field.x = Math.round(newX);
          field.y = Math.round(newY);

          box.style.left = `${field.x}%`;
          box.style.top = `${field.y}%`;
        };

        const onMouseUp = () => {
          isDragging = false;
          window.removeEventListener('mousemove', onMouseMove);
          window.removeEventListener('mouseup', onMouseUp);
        };

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);
      };

      box.addEventListener('mousedown', onMouseDown);

      overlayLayer.appendChild(box);
    });
  }

  // Helper escape HTML
  function escapeHtml(text) {
    if (!text) return '';
    return text
      .toString()
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
});
