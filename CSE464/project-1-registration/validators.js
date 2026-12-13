/**
 * ============================================================================
 * CSE464: Advanced Form Engineering
 * Class: Validators
 * Author: Antigravity Engineering
 * Description: Robust, extensible, production-ready form validation engine.
 * ============================================================================
 */

class Validators {
  constructor() {
    this.errors = {};
  }

  // --------------------------------------------------------------------------
  // Core Utility Methods
  // --------------------------------------------------------------------------

  static isEmpty(value) {
    if (value === null || value === undefined) return true;
    if (typeof value === 'string') return value.trim().length === 0;
    if (Array.isArray(value)) return value.length === 0;
    if (typeof value === 'object') return Object.keys(value).length === 0;
    return false;
  }

  static sanitize(value) {
    if (typeof value !== 'string') return value;
    return value.trim();
  }

  // --------------------------------------------------------------------------
  // Field-Specific Validators
  // --------------------------------------------------------------------------

  /**
   * Validates required presence
   */
  static required(value, fieldLabel = 'This field') {
    if (Validators.isEmpty(value)) {
      return { isValid: false, message: `${fieldLabel} is required.` };
    }
    return { isValid: true, message: '' };
  }

  /**
   * Validates minimum character length
   */
  static minLength(value, min, fieldLabel = 'This field') {
    const val = typeof value === 'string' ? value.trim() : '';
    if (val.length < min) {
      return { isValid: false, message: `${fieldLabel} must be at least ${min} characters.` };
    }
    return { isValid: true, message: '' };
  }

  /**
   * Validates maximum character length
   */
  static maxLength(value, max, fieldLabel = 'This field') {
    const val = typeof value === 'string' ? value.trim() : '';
    if (val.length > max) {
      return { isValid: false, message: `${fieldLabel} cannot exceed ${max} characters.` };
    }
    return { isValid: true, message: '' };
  }

  /**
   * Validates Full Name: Letters, spaces, apostrophes, hyphens, min 3 chars
   */
  static name(value, fieldLabel = 'Full Name') {
    const req = Validators.required(value, fieldLabel);
    if (!req.isValid) return req;

    const val = value.trim();
    if (val.length < 3) {
      return { isValid: false, message: `${fieldLabel} must be at least 3 characters.` };
    }

    const nameRegex = /^[A-Za-z]+(?:[\s'-][A-Za-z]+)+$/;
    if (!nameRegex.test(val)) {
      return {
        isValid: false,
        message: `${fieldLabel} must contain first & last name using letters only.`
      };
    }
    return { isValid: true, message: '' };
  }

  /**
   * Validates standard Email RFC 5322 compliant pattern
   */
  static email(value) {
    const req = Validators.required(value, 'Email address');
    if (!req.isValid) return req;

    const val = value.trim();
    // Modern robust email regex
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
    if (!emailRegex.test(val)) {
      return { isValid: false, message: 'Please enter a valid email address (e.g., name@domain.com).' };
    }
    return { isValid: true, message: '' };
  }

  /**
   * Validates Phone Number (allows international formats: +8801..., 01..., 10 to 15 digits)
   */
  static phone(value) {
    const req = Validators.required(value, 'Phone number');
    if (!req.isValid) return req;

    const val = value.trim();
    // Supports formats: +8801712345678, 01712345678, +1-555-0199, (555) 123-4567
    const digitsOnly = val.replace(/[\s()-]/g, '');
    const phoneRegex = /^(\+?[0-9]{1,4})?[0-9]{7,14}$/;

    if (!phoneRegex.test(digitsOnly)) {
      return { isValid: false, message: 'Please enter a valid phone number (10-15 digits with optional country code).' };
    }
    return { isValid: true, message: '' };
  }

  /**
   * Validates National ID (NID): Supports 10-digit smart NID, 13-digit, or 17-digit legacy NID
   */
  static nid(value) {
    const req = Validators.required(value, 'National ID (NID)');
    if (!req.isValid) return req;

    const val = value.trim();
    const nidRegex = /^[0-9]{10}$|^[0-9]{13}$|^[0-9]{17}$/;
    if (!nidRegex.test(val)) {
      return {
        isValid: false,
        message: 'NID must be a valid 10-digit Smart NID or 13/17-digit numeric code.'
      };
    }
    return { isValid: true, message: '' };
  }

  /**
   * Validates Age (numeric, between minAge and maxAge)
   */
  static age(value, minAge = 18, maxAge = 120) {
    const req = Validators.required(value, 'Age');
    if (!req.isValid) return req;

    const num = Number(value);
    if (isNaN(num) || !Number.isInteger(num)) {
      return { isValid: false, message: 'Age must be a whole positive number.' };
    }

    if (num < minAge) {
      return { isValid: false, message: `You must be at least ${minAge} years old to register.` };
    }

    if (num > maxAge) {
      return { isValid: false, message: `Age cannot exceed ${maxAge} years.` };
    }

    return { isValid: true, message: '' };
  }

  /**
   * Validates Birth Date & verifies age >= minAge
   */
  static birthDate(value, minAge = 18) {
    const req = Validators.required(value, 'Birth date');
    if (!req.isValid) return req;

    const birthDate = new Date(value);
    if (isNaN(birthDate.getTime())) {
      return { isValid: false, message: 'Please enter a valid calendar date.' };
    }

    const today = new Date();
    if (birthDate > today) {
      return { isValid: false, message: 'Birth date cannot be in the future.' };
    }

    // Calculate exact age in years
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    if (age < minAge) {
      return {
        isValid: false,
        message: `Applicant must be at least ${minAge} years old (calculated age: ${age}).`,
        calculatedAge: age
      };
    }

    return { isValid: true, message: '', calculatedAge: age };
  }

  /**
   * Calculates age helper
   */
  static calculateAge(birthDateString) {
    if (!birthDateString) return null;
    const birthDate = new Date(birthDateString);
    if (isNaN(birthDate.getTime())) return null;

    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age >= 0 ? age : null;
  }

  /**
   * Password Strength Analysis
   * Returns: { isValid, score, label, criteria: { length, uppercase, lowercase, number, symbol } }
   */
  static checkPasswordStrength(password) {
    const val = password || '';
    const criteria = {
      length: val.length >= 8,
      uppercase: /[A-Z]/.test(val),
      lowercase: /[a-z]/.test(val),
      number: /[0-9]/.test(val),
      symbol: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(val)
    };

    let passedCount = 0;
    if (criteria.length) passedCount++;
    if (criteria.uppercase) passedCount++;
    if (criteria.lowercase) passedCount++;
    if (criteria.number) passedCount++;
    if (criteria.symbol) passedCount++;

    let score = (passedCount / 5) * 100;
    let label = 'Very Weak';
    let colorClass = 'strength-very-weak';

    if (passedCount === 0 || val.length === 0) {
      label = 'Empty';
      score = 0;
      colorClass = '';
    } else if (passedCount <= 2) {
      label = 'Weak';
      colorClass = 'strength-weak';
    } else if (passedCount === 3) {
      label = 'Medium';
      colorClass = 'strength-medium';
    } else if (passedCount === 4) {
      label = 'Strong';
      colorClass = 'strength-strong';
    } else {
      label = 'Very Strong';
      colorClass = 'strength-very-strong';
    }

    const isValid = criteria.length && criteria.uppercase && criteria.lowercase && criteria.number && criteria.symbol;

    return {
      isValid,
      score,
      passedCount,
      label,
      colorClass,
      criteria,
      message: isValid ? 'Password meets all security criteria.' : 'Password does not meet all required security rules.'
    };
  }

  /**
   * Password Confirmation Match
   */
  static passwordMatch(password, confirmPassword) {
    if (!confirmPassword) {
      return { isValid: false, message: 'Please confirm your password.' };
    }
    if (password !== confirmPassword) {
      return { isValid: false, message: 'Passwords do not match.' };
    }
    return { isValid: true, message: 'Passwords match successfully.' };
  }

  /**
   * Validates Selected Country
   */
  static country(value) {
    const req = Validators.required(value, 'Country');
    if (!req.isValid) return req;
    if (value === '' || value === 'placeholder') {
      return { isValid: false, message: 'Please select your country of residence.' };
    }
    return { isValid: true, message: '' };
  }

  /**
   * Validates Radio selection
   */
  static radioGroup(name, container = document) {
    const selected = container.querySelector(`input[name="${name}"]:checked`);
    if (!selected) {
      return { isValid: false, message: 'Please select an option.' };
    }
    return { isValid: true, value: selected.value, message: '' };
  }

  /**
   * Validates Minimum Checkbox selection (e.g. Interests)
   */
  static checkboxMin(name, minRequired = 1, container = document, label = 'interests') {
    const checked = container.querySelectorAll(`input[name="${name}"]:checked`);
    if (checked.length < minRequired) {
      return {
        isValid: false,
        count: checked.length,
        message: `Please select at least ${minRequired} ${label} (currently selected: ${checked.length}).`
      };
    }
    const values = Array.from(checked).map(cb => cb.value);
    return { isValid: true, count: checked.length, values, message: '' };
  }

  /**
   * Validates URL pattern (optional field or required)
   */
  static url(value, required = false) {
    if (!required && Validators.isEmpty(value)) {
      return { isValid: true, message: '' };
    }
    const req = Validators.required(value, 'URL');
    if (!req.isValid) return req;

    try {
      new URL(value);
      return { isValid: true, message: '' };
    } catch {
      return { isValid: false, message: 'Please enter a valid URL (e.g. https://example.com).' };
    }
  }

  /**
   * Validates Terms & Conditions checkbox
   */
  static terms(isChecked) {
    if (!isChecked) {
      return { isValid: false, message: 'You must agree to the Terms of Service and Privacy Policy to proceed.' };
    }
    return { isValid: true, message: '' };
  }
}

// Export for module systems or attach to window
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Validators;
} else if (typeof window !== 'undefined') {
  window.Validators = Validators;
}
