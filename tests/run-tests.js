const assert = require('node:assert/strict');
const { validateEvent } = require('../server');

const valid = {
  title: 'Testing workshop', description: 'Learn testing', event_date: '2030-05-10',
  event_time: '10:00', venue: 'Lab 1', registration_deadline: '2030-05-08', capacity: 20, fee: 0
};
const cases = [
  ['accepts a complete valid event', () => assert.equal(validateEvent(valid), null)],
  ['rejects missing event fields', () => assert.match(validateEvent({ ...valid, venue: '' }), /required/)],
  ['rejects non-positive capacity', () => assert.match(validateEvent({ ...valid, capacity: 0 }), /positive/)],
  ['rejects a deadline after the event date', () => assert.match(validateEvent({ ...valid, registration_deadline: '2030-05-11' }), /deadline/)],
  ['rejects a negative fee', () => assert.match(validateEvent({ ...valid, fee: -1 }), /negative/)]
];
for (const [name, run] of cases) { run(); console.log(`PASS ${name}`); }
console.log(`${cases.length} tests passed.`);
