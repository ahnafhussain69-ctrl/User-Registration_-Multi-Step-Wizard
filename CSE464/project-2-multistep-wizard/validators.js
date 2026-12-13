/**
 * ============================================================================
 * CSE464: Advanced Form Engineering
 * Class: Validators (Multi-Step Wizard Engine)
 * Description: Production-ready modular validation engine for multi-step flows.
 * ============================================================================
 */

class Validators {
  static isEmpty(value) {
    if (value === null || value === undefined) return true;
    if (typeof value === 'string') return value.trim().length === 0;
    if (Array.isArray(value)) return value.length === 0;
    if (typeof value === 'object') return Object.keys(value).length === 0;
    return false;
  }

  static required(value, fieldLabel = 'This field') {
    if (Validators.isEmpty(value)) {
      return { isValid: false, message: `${fieldLabel} is required.` };
    }
    return { isValid: true, message: '' };
  }

  static minLength(value, min, fieldLabel = 'This field') {
    const val = typeof value === 'string' ? value.trim() : '';
    if (val.length < min) {
      return { isValid: false, message: `${fieldLabel} must have at least ${min} characters.` };
    }
    return { isValid: true, message: '' };
  }

  static name(value, fieldLabel = 'Name') {
    const req = Validators.required(value, fieldLabel);
    if (!req.isValid) return req;

    const val = value.trim();
    if (val.length < 2) {
      return { isValid: false, message: `${fieldLabel} must have at least 2 characters.` };
    }
    const nameRegex = /^[A-Za-z]+(?:[\s'-][A-Za-z]+)*$/;
    if (!nameRegex.test(val)) {
      return { isValid: false, message: `${fieldLabel} must contain letters only.` };
    }
    return { isValid: true, message: '' };
  }

  static email(value) {
    const req = Validators.required(value, 'Email');
    if (!req.isValid) return req;

    const val = value.trim();
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
    if (!emailRegex.test(val)) {
      return { isValid: false, message: 'Please enter a valid email address (e.g. name@domain.com).' };
    }
    return { isValid: true, message: '' };
  }

  static phone(value) {
    const req = Validators.required(value, 'Phone number');
    if (!req.isValid) return req;

    const val = value.trim();
    const digitsOnly = val.replace(/[\s()-]/g, '');
    const phoneRegex = /^(\+?[0-9]{1,4})?[0-9]{7,14}$/;

    if (!phoneRegex.test(digitsOnly)) {
      return { isValid: false, message: 'Please enter a valid phone number (10-15 digits).' };
    }
    return { isValid: true, message: '' };
  }

  static birthDate(value, minAge = 18) {
    const req = Validators.required(value, 'Date of birth');
    if (!req.isValid) return req;

    const birthDate = new Date(value);
    if (isNaN(birthDate.getTime())) {
      return { isValid: false, message: 'Please enter a valid date.' };
    }

    const today = new Date();
    if (birthDate > today) {
      return { isValid: false, message: 'Birth date cannot be in the future.' };
    }

    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    if (age < minAge) {
      return { isValid: false, message: `Applicant must be at least ${minAge} years old (current: ${age}).` };
    }

    return { isValid: true, message: '', age };
  }

  static radioGroup(name, container = document, label = 'Option') {
    const selected = container.querySelector(`input[name="${name}"]:checked`);
    if (!selected) {
      return { isValid: false, message: `Please select a ${label}.` };
    }
    return { isValid: true, value: selected.value, message: '' };
  }

  static checkboxMin(name, minRequired = 1, container = document, label = 'items') {
    const checked = container.querySelectorAll(`input[name="${name}"]:checked`);
    if (checked.length < minRequired) {
      return {
        isValid: false,
        count: checked.length,
        message: `Please select at least ${minRequired} ${label}.`
      };
    }
    const values = Array.from(checked).map(cb => cb.value);
    return { isValid: true, count: checked.length, values, message: '' };
  }

  static terms(isChecked) {
    if (!isChecked) {
      return { isValid: false, message: 'You must confirm and accept the application terms to proceed.' };
    }
    return { isValid: true, message: '' };
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Validators;
} else if (typeof window !== 'undefined') {
  window.Validators = Validators;
}
