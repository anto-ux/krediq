const express = require('express');
const mongoose = require('mongoose');
const Onboarding = require('../models/Onboarding');
const { STATUSES, canMove } = require('../transitions');
const { SECTIONS, STEP_KEYS, rejectBody } = require('../validation');
const { AppError } = require('../middleware/errors');

const router = express.Router();
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// "123456781234" -> "XXXXXXXX1234"
const mask = (n) => (n ? 'X'.repeat(Math.max(0, n.length - 4)) + n.slice(-4) : n);

// Shape sent to the client: id instead of _id, masked account number.
const present = (o) => {
  const { _id, __v, ...rest } = o;
  const submitted = [...(o.history || [])].reverse().find((h) => h.to === 'PENDING_APPROVAL');
  return {
    ...rest,
    id: String(_id),
    bank: o.bank ? { ...o.bank, accountNo: mask(o.bank.accountNo) } : undefined,
    submittedAt: submitted ? submitted.at : undefined,
  };
};

const find = async (id) => {
  const doc = mongoose.isValidObjectId(id) ? await Onboarding.findById(id).lean() : null;
  if (!doc) throw new AppError(404, 'Onboarding not found');
  return doc;
};

// Status change + history entry in ONE atomic update. The filter on the old status
// means that if two admins click at once, only the first one wins.
const move = async (id, to, by, { reason, set = {}, unset } = {}) => {
  const doc = await find(id);
  if (!canMove(doc.status, to)) {
    throw new AppError(409, `Cannot change status from ${doc.status} to ${to}`);
  }
  const update = {
    $set: { ...set, status: to },
    $push: { history: { from: doc.status, to, by, ...(reason && { reason }), at: new Date() } },
  };
  if (unset) update.$unset = unset;
  const out = await Onboarding.findOneAndUpdate({ _id: id, status: doc.status }, update, {
    new: true,
    lean: true,
  });
  if (!out) throw new AppError(409, 'The status changed while you were working. Reload and try again.');
  return out;
};

// POST /api/onboardings — step 1 data creates the DRAFT
router.post(
  '/',
  wrap(async (req, res) => {
    const company = SECTIONS.company.parse(req.body);
    const doc = await Onboarding.create({
      company,
      currentStep: 2,
      status: 'DRAFT',
      history: [{ to: 'DRAFT', by: 'supplier', at: new Date() }],
    });
    res.status(201).json(present(doc.toObject()));
  })
);

// GET /api/onboardings?status=&page=&limit=
router.get(
  '/',
  wrap(async (req, res) => {
    const { status } = req.query;
    if (status && !STATUSES.includes(status)) throw new AppError(400, 'Unknown status');
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const filter = status ? { status } : {};
    const [items, total] = await Promise.all([
      Onboarding.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Onboarding.countDocuments(filter),
    ]);
    res.json({ items: items.map(present), page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) });
  })
);

// GET /api/onboardings/:id
router.get('/:id', wrap(async (req, res) => res.json(present(await find(req.params.id)))));

// PATCH /api/onboardings/:id — body { step: 1|2|3, data: {...} }, DRAFT only
router.patch(
  '/:id',
  wrap(async (req, res) => {
    const step = Number(req.body.step);
    const key = STEP_KEYS[step];
    if (!key) throw new AppError(400, 'step must be 1, 2 or 3');

    const doc = await find(req.params.id);
    if (doc.status !== 'DRAFT') throw new AppError(409, `Only a DRAFT can be edited (status is ${doc.status})`);

    let input = req.body.data || {};
    // The form shows the masked account number; if it comes back unchanged, keep the stored one.
    if (key === 'bank' && doc.bank && input.accountNo === mask(doc.bank.accountNo)) {
      input = { ...input, accountNo: doc.bank.accountNo };
    }
    const clean = SECTIONS[key].parse(input);

    const out = await Onboarding.findOneAndUpdate(
      { _id: req.params.id, status: 'DRAFT' },
      { $set: { [key]: clean }, $max: { currentStep: step + 1 } },
      { new: true, lean: true }
    );
    if (!out) throw new AppError(409, 'The record was submitted while you were editing.');
    res.json(present(out));
  })
);

// POST /api/onboardings/:id/submit — every step must be complete
router.post(
  '/:id/submit',
  wrap(async (req, res) => {
    const doc = await find(req.params.id);
    if (doc.status === 'DRAFT') {
      for (const key of STEP_KEYS.slice(1)) {
        const result = SECTIONS[key].safeParse(doc[key] || {});
        if (!result.success) {
          const issue = result.error.issues[0];
          throw new AppError(400, `The ${key} step is incomplete: ${issue.message}`, `${key}.${issue.path.join('.')}`);
        }
      }
    }
    res.json(present(await move(req.params.id, 'PENDING_APPROVAL', 'supplier')));
  })
);

router.post('/:id/approve', wrap(async (req, res) => res.json(present(await move(req.params.id, 'APPROVED', 'admin')))));

router.post(
  '/:id/reject',
  wrap(async (req, res) => {
    const { reason } = rejectBody.parse({ reason: req.body && req.body.reason });
    res.json(present(await move(req.params.id, 'REJECTED', 'admin', { reason, set: { rejectReason: reason } })));
  })
);

router.post(
  '/:id/reopen',
  wrap(async (req, res) => res.json(present(await move(req.params.id, 'DRAFT', 'supplier', { unset: { rejectReason: '' } }))))
);

module.exports = router;
