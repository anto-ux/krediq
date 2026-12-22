const { Schema, model } = require('mongoose');
const { STATUSES } = require('../transitions');

const history = new Schema(
  {
    from: String,
    to: { type: String, required: true },
    by: { type: String, required: true },
    reason: String,
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const onboardingSchema = new Schema(
  {
    company: { name: String, registrationNo: String, country: String, address: String },
    contact: { name: String, email: String, phone: String },
    bank: { accountName: String, accountNo: String, bankName: String, ifscOrSwift: String },
    currentStep: { type: Number, min: 1, max: 4, default: 1 }, // 1-4, so the user can resume
    status: { type: String, enum: STATUSES, default: 'DRAFT' },
    rejectReason: String,
    history: [history],
  },
  { timestamps: true }
);

module.exports = model('Onboarding', onboardingSchema);
