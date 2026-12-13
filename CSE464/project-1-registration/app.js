/**
 * CSE464 Project 1: User Registration Controller
 * Connects Form UI with custom Validators class and interactive elements
 */

document.addEventListener('DOMContentLoaded', () => {
  // --------------------------------------------------------------------------
  // DOM Elements
  // --------------------------------------------------------------------------
  const form = document.getElementById('registrationForm');
  const autofillBtn = document.getElementById('autofillBtn');
  const resetBtn = document.getElementById('resetBtn');
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const toastContainer = document.getElementById('toastContainer');
  const successModal = document.getElementById('successModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const copyJsonBtn = document.getElementById('copyJsonBtn');
  const modalSummaryContent = document.getElementById('modalSummaryContent');

  // Input Fields
  const fullnameInput = document.getElementById('fullname');
  const emailInput = document.getElementById('email');
  const phoneInput = document.getElementById('phone');
  const nidInput = document.getElementById('nid');
  const dobInput = document.getElementById('dob');
  const ageInput = document.getElementById('age');
  const countryInput = document.getElementById('country');
  const passwordInput = document.getElementById('password');
  const confirmPasswordInput = document.getElementById('confirmPassword');
  const termsCheckbox = document.getElementById('termsAgree');

  // Country Dropdown Elements
  const countryContainer = document.getElementById('countrySelectContainer');
  const countryTrigger = document.getElementById('countryTrigger');
  const countryDropdown = document.getElementById('countryDropdown');
  const countrySearch = document.getElementById('countrySearch');
  const countryOptionsList = document.getElementById('countryOptionsList');
  const countrySelectedDisplay = document.getElementById('countrySelectedDisplay');

  // Password Elements
  const togglePasswordBtn = document.getElementById('togglePasswordBtn');
  const toggleConfirmBtn = document.getElementById('toggleConfirmBtn');
  const strengthFill = document.getElementById('strengthFill');
  const strengthBadge = document.getElementById('strengthBadge');
  const matchSuccessNotice = document.getElementById('matchSuccessNotice');

  const critLength = document.getElementById('crit-length');
  const critUppercase = document.getElementById('crit-uppercase');
  const critLowercase = document.getElementById('crit-lowercase');
  const critNumber = document.getElementById('crit-number');
  const critSymbol = document.getElementById('crit-symbol');

  // Interests Elements
  const selectAllInterestsBtn = document.getElementById('selectAllInterests');
  const clearAllInterestsBtn = document.getElementById('clearAllInterests');

  let submittedDataCache = null;

  // --------------------------------------------------------------------------
  // Set Max Date for Date of Birth (must be at least 18 years ago)
  // --------------------------------------------------------------------------
  const today = new Date();
  const maxDobDate = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
  dobInput.max = maxDobDate.toISOString().split('T')[0];

  // --------------------------------------------------------------------------
  // Theme Management
  // --------------------------------------------------------------------------
  const savedTheme = localStorage.getItem('cse464_theme') || 'dark';
  if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
  }

  themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    const isLight = document.body.classList.contains('light-theme');
    localStorage.setItem('cse464_theme', isLight ? 'light' : 'dark');
    showToast(isLight ? 'Switched to Light Theme' : 'Switched to Dark Theme', 'info');
  });

  // --------------------------------------------------------------------------
  // Toast Notification System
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
      iconSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#818cf8" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';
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
  // Validation Helpers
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
    if (group) {
      group.classList.remove('has-error', 'is-valid');
    }
    if (errorFeedback) {
      errorFeedback.textContent = '';
    }
  }

  // --------------------------------------------------------------------------
  // Individual Field Validators (Hooked to Validators Class)
  // --------------------------------------------------------------------------
  function validateFullName() {
    const res = Validators.name(fullnameInput.value, 'Full Name');
    setFieldState('fullname', res.isValid, res.message);
    return res.isValid;
  }

  function validateEmail() {
    const res = Validators.email(emailInput.value);
    setFieldState('email', res.isValid, res.message);
    return res.isValid;
  }

  function validatePhone() {
    const res = Validators.phone(phoneInput.value);
    setFieldState('phone', res.isValid, res.message);
    return res.isValid;
  }

  function validateNID() {
    const res = Validators.nid(nidInput.value);
    setFieldState('nid', res.isValid, res.message);
    return res.isValid;
  }

  function validateDOB() {
    const res = Validators.birthDate(dobInput.value, 18);
    setFieldState('dob', res.isValid, res.message);

    // Auto-calculate & sync age
    if (res.isValid && res.calculatedAge !== undefined) {
      ageInput.value = res.calculatedAge;
      validateAge();
    }
    return res.isValid;
  }

  function validateAge() {
    const res = Validators.age(ageInput.value, 18, 120);
    setFieldState('age', res.isValid, res.message);
    return res.isValid;
  }

  function validateCountry() {
    const res = Validators.country(countryInput.value);
    setFieldState('country', res.isValid, res.message);
    return res.isValid;
  }

  function validateGender() {
    const res = Validators.radioGroup('gender', form);
    setFieldState('gender', res.isValid, res.message);
    return res.isValid;
  }

  function validateInterests() {
    const res = Validators.checkboxMin('interests', 2, form, 'interests');
    setFieldState('interests', res.isValid, res.message);
    return res.isValid;
  }

  function validatePassword() {
    const pwd = passwordInput.value;
    const strength = Validators.checkPasswordStrength(pwd);

    // Update Criteria List Icons
    critLength.classList.toggle('met', strength.criteria.length);
    critUppercase.classList.toggle('met', strength.criteria.uppercase);
    critLowercase.classList.toggle('met', strength.criteria.lowercase);
    critNumber.classList.toggle('met', strength.criteria.number);
    critSymbol.classList.toggle('met', strength.criteria.symbol);

    // Update Strength Bar & Badge
    strengthFill.className = 'strength-fill';
    strengthBadge.className = 'strength-badge';

    if (strength.label === 'Empty') {
      strengthFill.style.width = '0%';
      strengthBadge.textContent = 'None';
    } else {
      strengthFill.style.width = `${strength.score}%`;
      strengthBadge.textContent = strength.label;
      const classSlug = strength.label.toLowerCase().replace(' ', '-');
      strengthFill.classList.add(`strength-${classSlug}`);
      strengthBadge.classList.add(classSlug);
    }

    // Must satisfy all criteria to be completely valid
    setFieldState('password', strength.isValid, strength.isValid ? '' : 'Password does not meet required security criteria.');

    // Also revalidate confirm password if it has value
    if (confirmPasswordInput.value.length > 0) {
      validateConfirmPassword();
    }

    return strength.isValid;
  }

  function validateConfirmPassword() {
    const res = Validators.passwordMatch(passwordInput.value, confirmPasswordInput.value);
    setFieldState('confirmPassword', res.isValid, res.message);

    if (res.isValid && confirmPasswordInput.value.length > 0) {
      matchSuccessNotice.style.display = 'flex';
    } else {
      matchSuccessNotice.style.display = 'none';
    }
    return res.isValid;
  }

  function validateTerms() {
    const res = Validators.terms(termsCheckbox.checked);
    setFieldState('terms', res.isValid, res.message);
    return res.isValid;
  }

  // --------------------------------------------------------------------------
  // Real-time Event Listeners
  // --------------------------------------------------------------------------
  fullnameInput.addEventListener('input', () => validateFullName());
  fullnameInput.addEventListener('blur', () => validateFullName());

  emailInput.addEventListener('input', () => validateEmail());
  emailInput.addEventListener('blur', () => validateEmail());

  phoneInput.addEventListener('input', () => validatePhone());
  phoneInput.addEventListener('blur', () => validatePhone());

  nidInput.addEventListener('input', () => validateNID());
  nidInput.addEventListener('blur', () => validateNID());

  dobInput.addEventListener('change', () => validateDOB());
  ageInput.addEventListener('input', () => validateAge());
  ageInput.addEventListener('blur', () => validateAge());

  passwordInput.addEventListener('input', () => validatePassword());
  confirmPasswordInput.addEventListener('input', () => validateConfirmPassword());

  form.querySelectorAll('input[name="gender"]').forEach(radio => {
    radio.addEventListener('change', () => validateGender());
  });

  form.querySelectorAll('input[name="interests"]').forEach(cb => {
    cb.addEventListener('change', () => validateInterests());
  });

  termsCheckbox.addEventListener('change', () => validateTerms());

  // Password Toggles
  function setupPasswordToggle(btn, input) {
    btn.addEventListener('click', () => {
      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      btn.innerHTML = isPassword
        ? `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`
        : `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
    });
  }
  setupPasswordToggle(togglePasswordBtn, passwordInput);
  setupPasswordToggle(toggleConfirmBtn, confirmPasswordInput);

  // --------------------------------------------------------------------------
  // Country Dropdown with Search & Keyboard Nav
  // --------------------------------------------------------------------------
  function renderCountryOptions(filterQuery = '') {
    countryOptionsList.innerHTML = '';
    const query = filterQuery.toLowerCase().trim();

    const filtered = (window.COUNTRIES || []).filter(c =>
      c.name.toLowerCase().includes(query) ||
      c.code.toLowerCase().includes(query) ||
      c.dial.includes(query)
    );

    if (filtered.length === 0) {
      const li = document.createElement('li');
      li.className = 'dropdown-option';
      li.style.color = 'var(--text-muted)';
      li.style.cursor = 'default';
      li.textContent = 'No matching countries found';
      countryOptionsList.appendChild(li);
      return;
    }

    filtered.forEach(country => {
      const li = document.createElement('li');
      li.className = 'dropdown-option';
      if (countryInput.value === country.name) {
        li.classList.add('selected');
      }
      li.setAttribute('role', 'option');
      li.dataset.value = country.name;
      li.dataset.code = country.code;
      li.dataset.dial = country.dial;
      li.dataset.flag = country.flag;

      li.innerHTML = `
        <div class="country-option-left">
          <span class="country-flag">${country.flag}</span>
          <span>${country.name}</span>
        </div>
        <span class="country-dial">${country.dial}</span>
      `;

      li.addEventListener('click', () => {
        selectCountry(country);
      });

      countryOptionsList.appendChild(li);
    });
  }

  function selectCountry(country) {
    countryInput.value = country.name;
    countrySelectedDisplay.innerHTML = `
      <div style="display: flex; align-items: center; gap: 8px;">
        <span style="font-size: 1.2rem;">${country.flag}</span>
        <span style="font-weight: 600; color: var(--text-primary);">${country.name}</span>
        <span style="font-family: var(--font-mono); font-size: 0.8rem; color: var(--text-muted);">(${country.dial})</span>
      </div>
    `;
    closeCountryDropdown();
    validateCountry();
  }

  function openCountryDropdown() {
    countryContainer.classList.add('is-open');
    countryTrigger.setAttribute('aria-expanded', 'true');
    countrySearch.value = '';
    renderCountryOptions();
    setTimeout(() => countrySearch.focus(), 50);
  }

  function closeCountryDropdown() {
    countryContainer.classList.remove('is-open');
    countryTrigger.setAttribute('aria-expanded', 'false');
  }

  countryTrigger.addEventListener('click', () => {
    if (countryContainer.classList.contains('is-open')) {
      closeCountryDropdown();
    } else {
      openCountryDropdown();
    }
  });

  countrySearch.addEventListener('input', (e) => {
    renderCountryOptions(e.target.value);
  });

  // Close dropdown when clicking outside
  document.addEventListener('click', (e) => {
    if (!countryContainer.contains(e.target)) {
      closeCountryDropdown();
    }
  });

  // --------------------------------------------------------------------------
  // Interests Select All / Clear All
  // --------------------------------------------------------------------------
  selectAllInterestsBtn.addEventListener('click', () => {
    form.querySelectorAll('input[name="interests"]').forEach(cb => {
      cb.checked = true;
    });
    validateInterests();
  });

  clearAllInterestsBtn.addEventListener('click', () => {
    form.querySelectorAll('input[name="interests"]').forEach(cb => {
      cb.checked = false;
    });
    validateInterests();
  });

  // --------------------------------------------------------------------------
  // Auto Fill Demo Button (Populates fully valid test profile)
  // --------------------------------------------------------------------------
  autofillBtn.addEventListener('click', () => {
    fullnameInput.value = 'Tanvir Ahmed';
    emailInput.value = 'tanvir.ahmed@aust.edu';
    phoneInput.value = '+8801712345678';
    nidInput.value = '19982691234567890';
    dobInput.value = '1999-04-15';
    ageInput.value = '25';

    // Select Bangladesh
    const bd = (window.COUNTRIES || []).find(c => c.name === 'Bangladesh');
    if (bd) selectCountry(bd);

    // Gender Male
    const maleRadio = form.querySelector('input[name="gender"][value="Male"]');
    if (maleRadio) maleRadio.checked = true;

    // Interests
    form.querySelectorAll('input[name="interests"]').forEach((cb, idx) => {
      cb.checked = (idx === 0 || idx === 1 || idx === 4);
    });

    // Password
    passwordInput.value = 'Alpha@2026Secure!';
    confirmPasswordInput.value = 'Alpha@2026Secure!';

    // Terms
    termsCheckbox.checked = true;

    // Validate all to reflect fresh green states
    validateAll();

    showToast('Demo data loaded successfully with valid parameters!', 'success');
  });

  // --------------------------------------------------------------------------
  // Reset Form
  // --------------------------------------------------------------------------
  resetBtn.addEventListener('click', () => {
    form.reset();
    ['fullname', 'email', 'phone', 'nid', 'dob', 'age', 'country', 'gender', 'interests', 'password', 'confirmPassword', 'terms'].forEach(clearFieldState);

    countryInput.value = '';
    countrySelectedDisplay.innerHTML = `<span style="color: var(--text-muted);">Select your country...</span>`;
    matchSuccessNotice.style.display = 'none';

    strengthFill.style.width = '0%';
    strengthBadge.textContent = 'None';
    strengthBadge.className = 'strength-badge';
    [critLength, critUppercase, critLowercase, critNumber, critSymbol].forEach(el => el.classList.remove('met'));

    showToast('Registration form has been cleared.', 'info');
  });

  // --------------------------------------------------------------------------
  // Validate Entire Form
  // --------------------------------------------------------------------------
  function validateAll() {
    const isNameValid = validateFullName();
    const isEmailValid = validateEmail();
    const isPhoneValid = validatePhone();
    const isNidValid = validateNID();
    const isDobValid = validateDOB();
    const isAgeValid = validateAge();
    const isCountryValid = validateCountry();
    const isGenderValid = validateGender();
    const isInterestsValid = validateInterests();
    const isPasswordValid = validatePassword();
    const isConfirmValid = validateConfirmPassword();
    const isTermsValid = validateTerms();

    const isFormValid =
      isNameValid &&
      isEmailValid &&
      isPhoneValid &&
      isNidValid &&
      isDobValid &&
      isAgeValid &&
      isCountryValid &&
      isGenderValid &&
      isInterestsValid &&
      isPasswordValid &&
      isConfirmValid &&
      isTermsValid;

    return {
      isFormValid,
      fields: {
        fullname: isNameValid,
        email: isEmailValid,
        phone: isPhoneValid,
        nid: isNidValid,
        dob: isDobValid,
        age: isAgeValid,
        country: isCountryValid,
        gender: isGenderValid,
        interests: isInterestsValid,
        password: isPasswordValid,
        confirmPassword: isConfirmValid,
        terms: isTermsValid
      }
    };
  }

  // --------------------------------------------------------------------------
  // Form Submission
  // --------------------------------------------------------------------------
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const { isFormValid, fields } = validateAll();

    if (!isFormValid) {
      // Trigger subtle shake animation
      const card = document.querySelector('.form-card');
      card.classList.remove('shake');
      void card.offsetWidth; // trigger reflow
      card.classList.add('shake');

      // Find first invalid field and focus/scroll to it
      for (const [key, valid] of Object.entries(fields)) {
        if (!valid) {
          const el = document.getElementById(key) || document.getElementById(`group-${key}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            if (typeof el.focus === 'function') el.focus();
          }
          break;
        }
      }

      showToast('Please resolve the highlighted validation errors before proceeding.', 'error');
      return;
    }

    // Collect validated payload
    const selectedInterests = Array.from(form.querySelectorAll('input[name="interests"]:checked')).map(cb => cb.value);
    const selectedGender = (form.querySelector('input[name="gender"]:checked') || {}).value;

    const payload = {
      fullName: fullnameInput.value.trim(),
      email: emailInput.value.trim(),
      phone: phoneInput.value.trim(),
      nationalId: nidInput.value.trim(),
      birthDate: dobInput.value,
      age: Number(ageInput.value),
      country: countryInput.value,
      gender: selectedGender,
      interests: selectedInterests,
      passwordLength: passwordInput.value.length,
      passwordStrength: strengthBadge.textContent,
      termsAccepted: termsCheckbox.checked,
      registeredAt: new Date().toISOString()
    };

    submittedDataCache = payload;

    // Render summary inside modal
    modalSummaryContent.innerHTML = `
      <div class="summary-row"><span class="summary-key">Full Name</span><span class="summary-val">${payload.fullName}</span></div>
      <div class="summary-row"><span class="summary-key">Email</span><span class="summary-val">${payload.email}</span></div>
      <div class="summary-row"><span class="summary-key">Phone</span><span class="summary-val">${payload.phone}</span></div>
      <div class="summary-row"><span class="summary-key">National ID</span><span class="summary-val">${payload.nationalId}</span></div>
      <div class="summary-row"><span class="summary-key">Date of Birth & Age</span><span class="summary-val">${payload.birthDate} (${payload.age} yrs)</span></div>
      <div class="summary-row"><span class="summary-key">Country</span><span class="summary-val">${payload.country}</span></div>
      <div class="summary-row"><span class="summary-key">Gender</span><span class="summary-val">${payload.gender}</span></div>
      <div class="summary-row"><span class="summary-key">Interests</span><span class="summary-val">${payload.interests.join(', ')}</span></div>
      <div class="summary-row"><span class="summary-key">Password Strength</span><span class="summary-val" style="color: var(--success); font-weight: 700;">${payload.passwordStrength} (Verified)</span></div>
    `;

    successModal.classList.add('is-active');
    showToast('Registration validated and submitted successfully!', 'success');
  });

  // Modal actions
  closeModalBtn.addEventListener('click', () => {
    successModal.classList.remove('is-active');
  });

  copyJsonBtn.addEventListener('click', () => {
    if (!submittedDataCache) return;
    navigator.clipboard.writeText(JSON.stringify(submittedDataCache, null, 2))
      .then(() => showToast('JSON payload copied to clipboard!', 'success'))
      .catch(() => showToast('Failed to copy to clipboard', 'error'));
  });

  // Close modal on outside click
  successModal.addEventListener('click', (e) => {
    if (e.target === successModal) {
      successModal.classList.remove('is-active');
    }
  });

  // Initialize initial countries list
  renderCountryOptions();
});
