const { z } = require('zod');

const COUNTRIES = ['India', 'UAE', 'Singapore', 'United Kingdom', 'United States'];

const str = (msg) => z.string({ required_error: msg, invalid_type_error: msg }).trim();
const len = (msg, min, max) => str(msg).min(min, msg).max(max, msg);
const matches = (msg, re) => str(msg).regex(re, msg);

const company = z.object({
  name: len('Enter the company name', 2, 100),
  registrationNo: matches('Enter a valid registration number', /^[A-Za-z0-9]{1,30}$/),
  country: z.enum(COUNTRIES, {
    errorMap: () => ({ message: 'Choose a country' }),
  }),
  address: len('Enter the address', 1, 250),
});

const contact = z.object({
  name: len('Enter the contact name', 1, 100),
  email: str('Enter a valid email').email('Enter a valid email'),
  phone: matches('Enter a valid phone number', /^\d{8,15}$/),
});

const bank = z.object({
  accountName: len('Enter the account name', 1, 100),
  accountNo: matches('Account number must be 6–18 digits', /^\d{6,18}$/),
  bankName: str('Enter the bank name').min(1, 'Enter the bank name'),
  ifscOrSwift: matches('Enter a valid IFSC or SWIFT code', /^[A-Za-z0-9]{8,11}$/),
});

const rejectBody = z.object({
  reason: str('Give a reason of at least 10 characters')
    .min(10, 'Give a reason of at least 10 characters')
    .max(300, 'Keep the reason under 300 characters'),
});

const SECTIONS = { company, contact, bank };
const STEP_KEYS = [null, 'company', 'contact', 'bank']; // step number -> section

module.exports = { COUNTRIES, SECTIONS, STEP_KEYS, rejectBody };
