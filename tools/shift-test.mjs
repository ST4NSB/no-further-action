import { strict as assert } from 'node:assert';
import { createShift, RETURN_REASONS, SHIFT_TIMES, ASSIGNED_REFERENCES } from '../shift.js';
for (let mask = 0; mask < 8; mask++) {
  const shift = createShift(), events = [];
  shift.subscribe(event => events.push(event));
  assert.equal(shift.time, SHIFT_TIMES[0]);
  assert.equal(shift.submit('0261', 'approve'), false);
  assert.equal(shift.submit('MED-0187', 'approve'), false);
  assert.equal(shift.submit('0247', 'approve'), false);
  assert.equal(shift.submit('0248', 'return', RETURN_REASONS[0]), false);
  assert.equal(shift.submit('0246', 'return', 'invented reason'), false);
  assert.equal(events.length, 0);
  ASSIGNED_REFERENCES.forEach((ref, i) => {
    assert.equal(shift.isAvailable(ref), true);
    if (i < 2) assert.equal(shift.isAvailable(ASSIGNED_REFERENCES[i + 1]), false);
    assert.equal(shift.submit(ref, 'approve'), false);
    shift.inspect(ref);
    const returned = mask & (1 << i);
    assert.equal(shift.submit(ref, returned ? 'return' : 'approve', returned ? RETURN_REASONS[i] : ''), true);
    assert.equal(shift.time, SHIFT_TIMES[i + 1]);
    assert.equal(shift.getReview(ref).timestamp, SHIFT_TIMES[i + 1]);
    assert.equal(shift.submit(ref, 'approve'), false);
    assert.equal(events.length, i + 1);
    assert.equal(shift.canLeave, i === 2);
  });
  assert.equal(shift.completed, 3);
}
for (const reason of RETURN_REASONS) { const shift = createShift(); shift.inspect('0246'); assert.equal(shift.submit('0246', 'return', reason), true); }
console.log('Shift state checks passed.');
for (const order of [['letter','drawing'],['drawing','letter']]) {
  const shift = createShift();
  assert.equal(shift.secretCount,0);
  assert.equal(shift.discover('0261'),false);
  assert.equal(shift.discover('MED-0187'),false);
  assert.equal(shift.discover(order[0]),true);
  assert.equal(shift.discover(order[0]),false);
  assert.equal(shift.secretCount,1);
  assert.equal(shift.canLeave,false);
  for(const reference of ASSIGNED_REFERENCES) { shift.inspect(reference); assert.ok(shift.submit(reference,'approve')); }
  assert.equal(shift.canLeave,true);
  assert.equal(shift.discover(order[1]),true);
  assert.equal(shift.discover(order[1]),false);
  assert.equal(shift.secretCount,2);
  assert.equal(shift.canLeave,true);
}
console.log('Independent secret and exit checks passed.');
