import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=f=>readFileSync(f,'utf8').replaceAll('\r','');
const identity=JSON.parse(read('narrative/case-identities.json'));
const files={'0246':'04','0247':'05','0248':'06','0261':'07'};
const expected={'0246':4,'0247':4,'0248':7,'0261':7};
let total=0;
for(const [ref,num] of Object.entries(files)){
 const sections=read(`narrative/NAR-${num}.md`).split(/^## /m).slice(2);
 assert.equal(sections.length,expected[ref],ref);assert.equal(identity[ref].pages.length,expected[ref]);total+=sections.length;
 const birth=new Date(identity[ref].dob);
 for(const [date,author] of identity[ref].pages){if(!date)continue;const at=new Date(date);let age=at.getUTCFullYear()-birth.getUTCFullYear();if(at.getUTCMonth()<birth.getUTCMonth()||(at.getUTCMonth()===birth.getUTCMonth()&&at.getUTCDate()<birth.getUTCDate()))age--;assert.equal(age,identity[ref].age,`${ref}: ${date}`);assert.ok(author);}
}
assert.equal(total,22);
const c=read('narrative/NAR-06.md');assert.ok(c.includes("Psychologist: Can you show me what you mean?\n\nChild: ..."));assert.ok(!c.includes('THAT IS NOT MUM'));
assert.ok(read('narrative/NAR-07.md').includes('Child: She cut her hand when she was little.'));
const s=read('records.js');const messages=Function(s.slice(s.indexOf('const messages ='),s.indexOf('let selectedMail ='))+'\nreturn messages;')();
assert.equal(messages.length,9);assert.equal(messages.reduce((n,m)=>n+(m.thread?.length||1),0),12);
for(const subject of ['Returning case folders','Friday','Older records'])assert.ok(messages.some(m=>m.subject===subject),subject);
assert.ok(!messages.some(m=>m.to==='Michael Bennett'));
assert.ok(!messages.some(m=>m.subject==='Office printer'||m.subject==='Coffee')); 
for(const phrase of ['The folders for your assigned reviews are stored in the cabinet marked B / Ledgers.', 'Assigned case folders can be retrieved from the cabinet marked B / Ledgers using the four-digit case reference.', 'Approval confirms that the electronic record accurately reflects the supporting documentation; it does not constitute approval of any clinical treatment or decision.'])assert.ok(s.includes(phrase));
assert.ok(read('main.js').includes("What does the arrow on the child's drawing mean?"));
assert.ok(read('inspection.js').includes('["F", "UV torch"]'));
assert.ok(read('main.js').includes('Click to collect UV torch'));
console.log('Narrative page counts, chronology, identities, email totals and approved guidance passed.');
