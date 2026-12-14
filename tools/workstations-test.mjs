import { strict as assert } from 'node:assert';
import { workstationNumber } from '../workstations.js';
const desks = [[-5.47,-0.65],[-2.06,-0.65],[2.04,-0.65],[4.49,-0.65],[-5.47,2.24],[-2.06,2.24],[2.04,2.24],[4.49,2.24],[4.96,-5.23],[7.23,-5.23],[9.5,-5.23],[11.76,-5.23],[7.03,-2.35],[9.5,-2.35],[11.76,-2.35],[7.03,2.24]];
const numbers = desks.map(([x,z])=>workstationNumber(x,z)); assert.equal(workstationNumber(0,0,true), null);
assert.equal(new Set(numbers).size,16);
assert.equal(workstationNumber(7.03,-2.35),'05');
assert.equal(workstationNumber(11.76,-5.23),'04');
console.log('Workstation numbers verified.');
