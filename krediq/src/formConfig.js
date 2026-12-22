// Field rules and messages. They mirror the server (the server's message wins).
export const COUNTRIES = ['India', 'UAE', 'Singapore', 'United Kingdom', 'United States'];
export const STATUSES = ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED'];

const len = (min, max) => (v) => v.length >= min && v.length <= max;
const re = (r) => (v) => r.test(v);

export const STEPS = [
  {
    key: 'company', title: 'Company', slug: 'company',
    fields: [
      { name: 'name', label: 'Company name', ok: len(2, 100), msg: 'Enter the company name' },
      { name: 'registrationNo', label: 'Registration no.', ok: re(/^[A-Za-z0-9]{1,30}$/), msg: 'Enter a valid registration number' },
      { name: 'country', label: 'Country', options: COUNTRIES, ok: (v) => COUNTRIES.includes(v), msg: 'Choose a country' },
      { name: 'address', label: 'Address', ok: len(1, 250), msg: 'Enter the address', multiline: true },
    ],
  },
  {
    key: 'contact', title: 'Contact', slug: 'contact',
    fields: [
      { name: 'name', label: 'Contact name', ok: len(1, 100), msg: 'Enter the contact name' },
      { name: 'email', label: 'Email', type: 'email', ok: re(/^[^\s@]+@[^\s@]+\.[^\s@]+$/), msg: 'Enter a valid email' },
      { name: 'phone', label: 'Phone', type: 'tel', ok: re(/^\d{8,15}$/), msg: 'Enter a valid phone number' },
    ],
  },
  {
    key: 'bank', title: 'Bank account', slug: 'bank',
    fields: [
      { name: 'accountName', label: 'Account name', ok: len(1, 100), msg: 'Enter the account name' },
      { name: 'accountNo', label: 'Account no.', ok: re(/^\d{6,18}$/), msg: 'Account number must be 6–18 digits' },
      { name: 'bankName', label: 'Bank name', ok: len(1, 1000), msg: 'Enter the bank name' },
      { name: 'ifscOrSwift', label: 'IFSC / SWIFT', ok: re(/^[A-Za-z0-9]{8,11}$/), msg: 'Enter a valid IFSC or SWIFT code' },
    ],
  },
];

// URL piece for step 1-4 (4 = review)
export const PATHS = ['company', 'contact', 'bank', 'review'];

// Where to open a record: the saved step while DRAFT, otherwise the status page.
export const resumePath = (r) =>
  r.status === 'DRAFT'
    ? `/onboarding/${r.id}/${PATHS[Math.min(r.currentStep, 4) - 1]}`
    : `/onboarding/${r.id}/status`;

// Returns an error message, or '' when valid.
// The saved account number comes back masked (XXXX1234); leaving it untouched is fine.
export function checkField(field, value, saved) {
  const v = String(value ?? '').trim();
  if (field.name === 'accountNo' && value === saved && /^X+\d{4}$/.test(value || '')) return '';
  return field.ok(v) ? '' : field.msg;
}

export const reasonError = (v) =>
  v.trim().length < 10 ? 'Give a reason of at least 10 characters' : v.trim().length > 300 ? 'Keep the reason under 300 characters' : '';
