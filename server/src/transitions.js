// The one map of allowed status changes. Anything else is a 409.
const STATUSES = ['DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED'];

const TRANSITIONS = {
  DRAFT: ['PENDING_APPROVAL'],
  PENDING_APPROVAL: ['APPROVED', 'REJECTED'],
  APPROVED: [],
  REJECTED: ['DRAFT'],
};

const canMove = (from, to) => (TRANSITIONS[from] || []).includes(to);

module.exports = { STATUSES, TRANSITIONS, canMove };
