/**
 * CSE464 Project 2: Multi-Step Form Wizard Controller
 * Orchestrates step transitions, validation per step, draft autosave/restore, and submission
 */

document.addEventListener('DOMContentLoaded', () => {
  // --------------------------------------------------------------------------
  // State
  // --------------------------------------------------------------------------
  let currentStep = 1;
  const totalSteps = 4;
  const visitedSteps = new Set([1]);
  let submittedPayloadCache = null;

  // --------------------------------------------------------------------------
  // DOM Elements
  // --------------------------------------------------------------------------
  const form = document.getElementById('wizardForm');
  const progressBarFill = document.getElementById('progressBarFill');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const submitBtn = document.getElementById('submitBtn');
  const saveDraftBtn = document.getElementById('saveDraftBtn');
  const clearDraftBtn = document.getElementById('clearDraftBtn');
  const autofillWizardBtn = document.getElementById('autofillWizardBtn');
  const draftStatusText = document.getElementById('draftStatusText');
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const toastContainer = document.getElementById('toastContainer');

  // Modal elements
  const wizardSuccessModal = document.getElementById('wizardSuccessModal');
  const closeWizardModalBtn = document.getElementById('closeWizardModalBtn');
  const downloadJsonBtn = document.getElementById('downloadJsonBtn');
  const modalAvatarDisplay = document.getElementById('modalAvatarDisplay');
  const modalNameDisplay = document.getElementById('modalNameDisplay');
  const modalRoleDisplay = document.getElementById('modalRoleDisplay');
  const modalIdBadge = document.getElementById('modalIdBadge');
  const modalDetailsSummary = document.getElementById('modalDetailsSummary');

  // Step Panels & Nodes
  const stepPanels = {
    1: document.getElementById('stepPanel-1'),
    2: document.getElementById('stepPanel-2'),
    3: document.getElementById('stepPanel-3'),
    4: document.getElementById('stepPanel-4')
  };

  const stepNodes = {
    1: document.getElementById('stepNode-1'),
    2: document.getElementById('stepNode-2'),
    3: document.getElementById('stepNode-3'),
    4: document.getElementById('stepNode-4')
  };

  // Step 1 Inputs
  const firstNameInput = document.getElementById('firstName');
  const lastNameInput = document.getElementById('lastName');
  const birthDateInput = document.getElementById('birthDate');
  const occupationInput = document.getElementById('occupation');

  // Step 2 Inputs
  const emailInput = document.getElementById('email');
  const phoneInput = document.getElementById('phone');
  const countrySelect = document.getElementById('country');
  const cityInput = document.getElementById('city');
  const addressInput = document.getElementById('address');

  // Step 3 Inputs
  const languageSelect = document.getElementById('language');
  const themeSelect = document.getElementById('themePref');

  // Step 4 Inputs
  const declarationAgree = document.getElementById('declarationAgree');

  // Set DOB max date (18 years ago)
  const today = new Date();
  const maxDobDate = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
  birthDateInput.max = maxDobDate.toISOString().split('T')[0];

  // --------------------------------------------------------------------------
  // Theme Manager
  // --------------------------------------------------------------------------
  const savedTheme = localStorage.getItem('cse464_wizard_theme') || 'dark';
  if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
  }

  themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    const isLight = document.body.classList.contains('light-theme');
    localStorage.setItem('cse464_wizard_theme', isLight ? 'light' : 'dark');
    showToast(isLight ? 'Switched to Light Mode' : 'Switched to Dark Mode', 'info');
  });

  // --------------------------------------------------------------------------
  // Toast Notifications
  // --------------------------------------------------------------------------
  function showToast(message, type = 'info', duration = 3500) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let iconSvg = '';
    if (type === 'success') {
      iconSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>';
    } else if (type === 'error') {
      iconSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';
    } else {
      iconSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';
    }

    toast.innerHTML = `
      ${iconSvg}
      <div style="flex: 1; font-size: 0.86rem; font-weight: 500;">${message}</div>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px) scale(0.9)';
      setTimeout(() => toast.remove(), 250);
    }, duration);
  }

  // --------------------------------------------------------------------------
  // Error Feedback Helper
  // --------------------------------------------------------------------------
  function setFieldState(fieldId, isValid, errorMessage = '') {
    const group = document.getElementById(`group-${fieldId}`);
    const errorFeedback = document.getElementById(`error-${fieldId}`);
    if (!group) return;

    if (isValid) {
      group.classList.remove('has-error');
      group.classList.add('is-valid');
      if (errorFeedback) errorFeedback.textContent = '';
    } else {
      group.classList.remove('is-valid');
      group.classList.add('has-error');
      if (errorFeedback) errorFeedback.textContent = errorMessage;
    }
  }

  function clearFieldState(fieldId) {
    const group = document.getElementById(`group-${fieldId}`);
    const errorFeedback = document.getElementById(`error-${fieldId}`);
    if (group) group.classList.remove('has-error', 'is-valid');
    if (errorFeedback) errorFeedback.textContent = '';
  }

  // --------------------------------------------------------------------------
  // Step Validators
  // --------------------------------------------------------------------------
  function validateStep1() {
    const resFirstName = Validators.name(firstNameInput.value, 'First Name');
    setFieldState('firstName', resFirstName.isValid, resFirstName.message);

    const resLastName = Validators.name(lastNameInput.value, 'Last Name');
    setFieldState('lastName', resLastName.isValid, resLastName.message);

    const resDob = Validators.birthDate(birthDateInput.value, 18);
    setFieldState('birthDate', resDob.isValid, resDob.message);

    const resOccupation = Validators.required(occupationInput.value, 'Role / Occupation');
    setFieldState('occupation', resOccupation.isValid, resOccupation.message);

    const resGender = Validators.radioGroup('gender', form, 'Gender');
    setFieldState('gender', resGender.isValid, resGender.message);

    return resFirstName.isValid && resLastName.isValid && resDob.isValid && resOccupation.isValid && resGender.isValid;
  }

  function validateStep2() {
    const resEmail = Validators.email(emailInput.value);
    setFieldState('email', resEmail.isValid, resEmail.message);

    const resPhone = Validators.phone(phoneInput.value);
    setFieldState('phone', resPhone.isValid, resPhone.message);

    const resCountry = Validators.required(countrySelect.value, 'Country');
    setFieldState('country', resCountry.isValid, resCountry.message);

    const resCity = Validators.required(cityInput.value, 'City / State');
    setFieldState('city', resCity.isValid, resCity.message);

    const resAddress = Validators.required(addressInput.value, 'Street Address');
    setFieldState('address', resAddress.isValid, resAddress.message);

    return resEmail.isValid && resPhone.isValid && resCountry.isValid && resCity.isValid && resAddress.isValid;
  }

  function validateStep3() {
    const resNotifications = Validators.checkboxMin('notifications', 1, form, 'notification channels');
    setFieldState('notifications', resNotifications.isValid, resNotifications.message);

    const resLanguage = Validators.required(languageSelect.value, 'Primary Language');
    setFieldState('language', resLanguage.isValid, resLanguage.message);

    const resTheme = Validators.required(themeSelect.value, 'Theme Preference');
    setFieldState('themePref', resTheme.isValid, resTheme.message);

    return resNotifications.isValid && resLanguage.isValid && resTheme.isValid;
  }

  function validateStep4() {
    const resDeclaration = Validators.terms(declarationAgree.checked);
    setFieldState('declaration', resDeclaration.isValid, resDeclaration.message);
    return resDeclaration.isValid;
  }

  function validateCurrentStep() {
    if (currentStep === 1) return validateStep1();
    if (currentStep === 2) return validateStep2();
    if (currentStep === 3) return validateStep3();
    if (currentStep === 4) return validateStep4();
    return true;
  }

  // --------------------------------------------------------------------------
  // Step Navigation Logic
  // --------------------------------------------------------------------------
  function goToStep(targetStep) {
    if (targetStep < 1 || targetStep > totalSteps) return;

    // Moving forward requires passing current step validation
    if (targetStep > currentStep) {
      const isValid = validateCurrentStep();
      if (!isValid) {
        showToast(`Please complete required fields in Step ${currentStep} first.`, 'error');
        // Find first error and focus
        const panel = stepPanels[currentStep];
        const errorInput = panel.querySelector('.has-error input, .has-error select');
        if (errorInput) errorInput.focus();
        return;
      }
      visitedSteps.add(currentStep);
    }

    // Hide old step
    stepPanels[currentStep].classList.remove('is-active');
    stepNodes[currentStep].classList.remove('active');
    if (targetStep > currentStep) {
      stepNodes[currentStep].classList.add('completed');
    }

    // Show target step
    currentStep = targetStep;
    visitedSteps.add(currentStep);
    stepPanels[currentStep].classList.add('is-active');
    stepNodes[currentStep].classList.add('active');

    // Update progress bar
    const percentage = ((currentStep) / totalSteps) * 100;
    progressBarFill.style.width = `${percentage}%`;

    // Update Action Buttons
    prevBtn.disabled = (currentStep === 1);

    if (currentStep === totalSteps) {
      nextBtn.style.display = 'none';
      submitBtn.style.display = 'inline-flex';
      populateReviewSummary();
    } else {
      nextBtn.style.display = 'inline-flex';
      submitBtn.style.display = 'none';
    }

    // Scroll card into view gently
    document.querySelector('.wizard-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Next & Back Click Handlers
  nextBtn.addEventListener('click', () => {
    goToStep(currentStep + 1);
  });

  prevBtn.addEventListener('click', () => {
    goToStep(currentStep - 1);
  });

  // Direct Stepper Node Clicks
  Object.keys(stepNodes).forEach(stepStr => {
    const stepNum = Number(stepStr);
    const node = stepNodes[stepNum];

    node.addEventListener('click', () => {
      // Allowed if step has been visited or is previous
      if (stepNum < currentStep || visitedSteps.has(stepNum)) {
        goToStep(stepNum);
      } else if (stepNum === currentStep + 1) {
        goToStep(stepNum);
      } else {
        showToast('Please proceed through previous steps sequentially.', 'info');
      }
    });
  });

  // Edit Step buttons inside Step 4 Review
  document.querySelectorAll('.edit-step-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = Number(btn.dataset.jumpTo);
      goToStep(target);
    });
  });

  // --------------------------------------------------------------------------
  // Review Summary Compiler (Step 4)
  // --------------------------------------------------------------------------
  function populateReviewSummary() {
    const avatarVal = (form.querySelector('input[name="avatar"]:checked') || {}).value || '👨‍💻';
    const genderVal = (form.querySelector('input[name="gender"]:checked') || {}).value || '—';
    const methodVal = (form.querySelector('input[name="contactMethod"]:checked') || {}).value || '—';
    const privacyVal = (form.querySelector('input[name="privacyLevel"]:checked') || {}).value || 'Public';

    const notifications = Array.from(form.querySelectorAll('input[name="notifications"]:checked')).map(cb => cb.value);

    // Step 1
    document.getElementById('reviewAvatarDisplay').textContent = avatarVal;
    document.getElementById('rev-name').textContent = `${firstNameInput.value.trim()} ${lastNameInput.value.trim()}`;
    document.getElementById('rev-occupation').textContent = occupationInput.value.trim() || '—';
    document.getElementById('rev-dob').textContent = birthDateInput.value ? `${birthDateInput.value} (${Validators.birthDate(birthDateInput.value).age || '18+'} yrs)` : '—';
    document.getElementById('rev-gender').textContent = genderVal;

    // Step 2
    document.getElementById('rev-email').textContent = emailInput.value.trim() || '—';
    document.getElementById('rev-phone').textContent = phoneInput.value.trim() || '—';
    document.getElementById('rev-location').textContent = `${cityInput.value.trim() ? cityInput.value.trim() + ', ' : ''}${countrySelect.value || '—'}`;
    document.getElementById('rev-channel').textContent = methodVal;

    // Step 3
    document.getElementById('rev-privacy').textContent = privacyVal === 'Public' ? 'Public Showcase' : 'Private / Restricted';
    document.getElementById('rev-notifications').textContent = notifications.length > 0 ? notifications.join(', ') : 'None';
    document.getElementById('rev-language').textContent = languageSelect.value;
    document.getElementById('rev-theme').textContent = themeSelect.value;
  }

  // --------------------------------------------------------------------------
  // Save & Load Draft (localStorage)
  // --------------------------------------------------------------------------
  function getFormDataObject() {
    const avatarVal = (form.querySelector('input[name="avatar"]:checked') || {}).value || '👨‍💻';
    const genderVal = (form.querySelector('input[name="gender"]:checked') || {}).value || '';
    const contactMethodVal = (form.querySelector('input[name="contactMethod"]:checked') || {}).value || 'Email';
    const privacyVal = (form.querySelector('input[name="privacyLevel"]:checked') || {}).value || 'Public';
    const notifications = Array.from(form.querySelectorAll('input[name="notifications"]:checked')).map(cb => cb.value);

    return {
      step: currentStep,
      firstName: firstNameInput.value,
      lastName: lastNameInput.value,
      birthDate: birthDateInput.value,
      occupation: occupationInput.value,
      gender: genderVal,
      avatar: avatarVal,
      email: emailInput.value,
      phone: phoneInput.value,
      country: countrySelect.value,
      city: cityInput.value,
      address: addressInput.value,
      contactMethod: contactMethodVal,
      privacyLevel: privacyVal,
      notifications: notifications,
      language: languageSelect.value,
      themePref: themeSelect.value,
      savedAt: new Date().toLocaleTimeString()
    };
  }

  function saveDraft(silent = false) {
    const data = getFormDataObject();
    localStorage.setItem('cse464_wizard_draft', JSON.stringify(data));
    draftStatusText.textContent = `Draft saved at ${data.savedAt}`;
    if (!silent) {
      showToast(`Draft successfully saved at ${data.savedAt}`, 'success');
    }
  }

  function loadDraft() {
    const raw = localStorage.getItem('cse464_wizard_draft');
    if (!raw) return;

    try {
      const data = JSON.parse(raw);
      if (data.firstName) firstNameInput.value = data.firstName;
      if (data.lastName) lastNameInput.value = data.lastName;
      if (data.birthDate) birthDateInput.value = data.birthDate;
      if (data.occupation) occupationInput.value = data.occupation;

      if (data.gender) {
        const rad = form.querySelector(`input[name="gender"][value="${data.gender}"]`);
        if (rad) rad.checked = true;
      }

      if (data.avatar) {
        const rad = form.querySelector(`input[name="avatar"][value="${data.avatar}"]`);
        if (rad) rad.checked = true;
      }

      if (data.email) emailInput.value = data.email;
      if (data.phone) phoneInput.value = data.phone;
      if (data.country) countrySelect.value = data.country;
      if (data.city) cityInput.value = data.city;
      if (data.address) addressInput.value = data.address;

      if (data.contactMethod) {
        const rad = form.querySelector(`input[name="contactMethod"][value="${data.contactMethod}"]`);
        if (rad) rad.checked = true;
      }

      if (data.privacyLevel) {
        const rad = form.querySelector(`input[name="privacyLevel"][value="${data.privacyLevel}"]`);
        if (rad) rad.checked = true;
      }

      if (Array.isArray(data.notifications)) {
        form.querySelectorAll('input[name="notifications"]').forEach(cb => {
          cb.checked = data.notifications.includes(cb.value);
        });
      }

      if (data.language) languageSelect.value = data.language;
      if (data.themePref) themeSelect.value = data.themePref;

      draftStatusText.textContent = `Draft restored (${data.savedAt || 'saved'})`;
      showToast('Found saved draft! Form inputs have been restored.', 'info');
    } catch (e) {
      console.warn('Could not restore draft:', e);
    }
  }

  saveDraftBtn.addEventListener('click', () => saveDraft(false));

  clearDraftBtn.addEventListener('click', () => {
    localStorage.removeItem('cse464_wizard_draft');
    form.reset();
    ['firstName', 'lastName', 'birthDate', 'occupation', 'gender', 'email', 'phone', 'country', 'city', 'address', 'notifications', 'language', 'themePref', 'declaration'].forEach(clearFieldState);
    goToStep(1);
    draftStatusText.textContent = 'Auto-save enabled';
    showToast('Draft and inputs have been cleared.', 'info');
  });

  // Debounced auto-save on input changes
  let autoSaveTimer = null;
  form.addEventListener('input', () => {
    clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(() => saveDraft(true), 800);
  });
  form.addEventListener('change', () => {
    clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(() => saveDraft(true), 800);
  });

  // --------------------------------------------------------------------------
  // Auto-fill Test Data Button
  // --------------------------------------------------------------------------
  autofillWizardBtn.addEventListener('click', () => {
    firstNameInput.value = 'Tanvir';
    lastNameInput.value = 'Ahmed';
    birthDateInput.value = '1999-06-20';
    occupationInput.value = 'Senior Cloud Solutions Engineer';

    const maleRadio = form.querySelector('input[name="gender"][value="Male"]');
    if (maleRadio) maleRadio.checked = true;

    const rocketAvatar = form.querySelector('input[name="avatar"][value="🚀"]');
    if (rocketAvatar) rocketAvatar.checked = true;

    emailInput.value = 'tanvir.ahmed@aust.edu';
    phoneInput.value = '+8801712345678';
    countrySelect.value = 'Bangladesh';
    cityInput.value = 'Dhaka';
    addressInput.value = 'House 14, Road 8, Dhanmondi';

    const waMethod = form.querySelector('input[name="contactMethod"][value="WhatsApp"]');
    if (waMethod) waMethod.checked = true;

    const publicPrivacy = form.querySelector('input[name="privacyLevel"][value="Public"]');
    if (publicPrivacy) publicPrivacy.checked = true;

    form.querySelectorAll('input[name="notifications"]').forEach((cb, idx) => {
      cb.checked = (idx === 0 || idx === 1);
    });

    languageSelect.value = 'English';
    themeSelect.value = 'Obsidian Dark';

    declarationAgree.checked = true;

    // Validate step 1 to clear states
    validateStep1();
    saveDraft(true);

    showToast('Wizard populated with comprehensive valid application data!', 'success');
  });

  // --------------------------------------------------------------------------
  // Form Submission (Step 4)
  // --------------------------------------------------------------------------
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!validateStep4()) {
      showToast('Please check the declaration box to submit your application.', 'error');
      return;
    }

    const payload = getFormDataObject();
    payload.applicationId = `CSE464-APP-${Math.floor(100000 + Math.random() * 900000)}`;
    payload.submittedAt = new Date().toISOString();

    submittedPayloadCache = payload;

    // Display inside modal
    modalAvatarDisplay.textContent = payload.avatar;
    modalNameDisplay.textContent = `${payload.firstName} ${payload.lastName}`;
    modalRoleDisplay.textContent = payload.occupation;
    modalIdBadge.textContent = `ID: ${payload.applicationId}`;

    modalDetailsSummary.innerHTML = `
      <div><strong>Email:</strong> ${payload.email}</div>
      <div><strong>Phone:</strong> ${payload.phone}</div>
      <div><strong>Location:</strong> ${payload.city}, ${payload.country}</div>
      <div><strong>Notifications:</strong> ${payload.notifications.join(', ')}</div>
      <div><strong>Submission Date:</strong> ${new Date(payload.submittedAt).toLocaleString()}</div>
    `;

    wizardSuccessModal.classList.add('is-active');
    showToast('Application successfully compiled and submitted!', 'success');

    // Remove draft after submission
    localStorage.removeItem('cse464_wizard_draft');
    draftStatusText.textContent = 'Application completed';
  });

  // Modal actions
  closeWizardModalBtn.addEventListener('click', () => {
    wizardSuccessModal.classList.remove('is-active');
  });

  downloadJsonBtn.addEventListener('click', () => {
    if (!submittedPayloadCache) return;
    const blob = new Blob([JSON.stringify(submittedPayloadCache, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${submittedPayloadCache.applicationId}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Application JSON downloaded!', 'success');
  });

  wizardSuccessModal.addEventListener('click', (e) => {
    if (e.target === wizardSuccessModal) {
      wizardSuccessModal.classList.remove('is-active');
    }
  });

  // Check for saved draft on load
  loadDraft();
});
