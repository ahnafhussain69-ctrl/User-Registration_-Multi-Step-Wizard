# CSE464: Advanced Form Engineering Showcase

This repository contains full implementations of **Project 1: User Registration Form** and **Project 2: Multi-Step Form Wizard**, developed adhering to modern web application engineering guidelines (HTML5 semantic structure, modern Vanilla CSS with custom property design tokens, and modular Vanilla ES6+ JavaScript with custom OOP `Validators`).

---

## 📁 Repository Structure

```
CSE464/
├── index.html                           # Central Showcase Hub & Portfolio Portal
├── README.md                            # Complete Project Documentation
├── project-1-registration/              # Project 1: User Registration Form
│   ├── index.html                       # Semantic HTML5 Registration Form
│   ├── style.css                        # Aurora Modern Glassmorphic CSS System
│   ├── validators.js                    # Custom OOP Validators Class
│   ├── countries.js                     # 50+ Countries dataset with flags & dial codes
│   └── app.js                           # Form controller & interactive logic
└── project-2-multistep-wizard/          # Project 2: Multi-Step Form Wizard
    ├── index.html                       # 4-Stage Guided Multi-Step HTML5 Structure
    ├── style.css                        # Stepper, animations, & cyan/emerald theme
    ├── validators.js                    # Wizard Validation Rules & Engine
    └── wizard.js                        # Multi-step state machine, drafts & review
```

---

## 🚀 How to Run the Projects

No build steps or npm packages are required! Everything is pure, high-performance vanilla web technology.

1. **Option A (Direct File Opening):**
   - Open [`index.html`](file:///c:/Users/Windows%2011/Downloads/CSE464/index.html) in any modern web browser (Chrome, Edge, Firefox, Brave, Safari) to access the central portfolio hub.
   - Or open [`project-1-registration/index.html`](file:///c:/Users/Windows%2011/Downloads/CSE464/project-1-registration/index.html) directly for Project 1.
   - Or open [`project-2-multistep-wizard/index.html`](file:///c:/Users/Windows%2011/Downloads/CSE464/project-2-multistep-wizard/index.html) directly for Project 2.

2. **Option B (Local Dev Server, e.g. VS Code Live Server or Python):**
   ```bash
   python -m http.server 8080
   ```
   Then navigate to `http://localhost:8080` in your browser.

---

## 📋 Project 1: User Registration Form Features

| Requirement | Implementation Details |
|---|---|
| **Personal Info Fields** | Full Name, Email, Phone Number, Age, and National ID (NID). |
| **Password Strength** | 5-level real-time password strength meter (Empty, Weak, Medium, Strong, Very Strong) with animated percentage bar and 5 security criteria checklist (Length, Uppercase, Lowercase, Number, Symbol). |
| **Confirm Password** | Real-time matching verification with immediate visual indicator. |
| **Searchable Country Dropdown** | Custom select component featuring live filter search, national flags, dial codes, keyboard navigation (up/down/enter), and click-outside dismissal. |
| **Gender Radio Buttons** | Custom-styled interactive cards with icon badges and active focus states. |
| **Interests Checkboxes** | Modern selection chips with minimum-2 validation rule, plus "Select All" and "Clear All" convenience actions. |
| **Date Picker for Birth Date** | Automatically calculates and synchronizes age upon selection; validates age >= 18 and prevents future dates. |
| **Custom `Validators` Class** | Extensible OOP class with static validation methods (`required`, `name`, `email`, `phone`, `nid`, `age`, `birthDate`, `checkPasswordStrength`, `passwordMatch`, `country`, `checkboxMin`, `terms`). |
| **UI Aesthetics & Feedback** | Glassmorphism, smooth error slide-downs, shake animations on invalid submit, green valid state indicators, toast notifications, and dark/light mode toggle. |
| **Quick Testing Helpers** | "Auto-fill Demo" button to quickly load a valid applicant profile, plus "Reset" button. |

---

## 🧙‍♂️ Project 2: Multi-Step Form Wizard Features

| Requirement | Implementation Details |
|---|---|
| **Step 1: Personal Info** | First Name, Last Name, Birth Date (18+ validation), Occupation, Gender, and interactive Profile Avatar picker. |
| **Step 2: Contact Details** | Email Address, Phone Number, Country dropdown, City / State, Street Address, and Preferred Contact Channel (Email, Phone, WhatsApp). |
| **Step 3: Preferences & Settings** | Account Privacy Level (Public / Private tiles), Notification Channels (at least 1 required), Language selector, and Theme Preference. |
| **Step 4: Review & Submit** | Consolidated review deck with structured cards and "Edit Step" jump buttons; Terms & Academic Declaration agreement. |
| **Step Navigation with Validation** | Users cannot skip forward or click "Next" if the current step has errors. Fields with validation issues are highlighted and focused. |
| **Progress Indicator** | 4-step stepper bar with numerical badges, completed checkmark transitions, and a dynamic percentage progress bar (25% → 50% → 75% → 100%). |
| **Save Draft Functionality** | Manual "Save Draft" button with timestamp ("Draft saved at 5:45 PM"), automatic debounced saving to `localStorage`, and "Clear Draft" reset action. |
| **Back/Next Navigation** | Disabled "Back" button on Step 1, animated step transitions, dynamic Next vs Submit button switching on Step 4. |
| **Application Submission** | Generates a unique Application Reference ID (e.g., `CSE464-APP-382910`), renders a profile card modal, and enables full JSON payload download. |

---

## 🎨 Theme Customization
Both applications include built-in **Dark / Light mode switching** with preference persistence in `localStorage`.
