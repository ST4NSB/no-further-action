export const JOHAN_DESK = Object.freeze({ x: 7.03, z: -2.35, number: '05' });
export const MICHAEL_DESK = Object.freeze({ x: 11.76, z: -5.23, number: '04' });
// Number the desks row by row from the north side, left to right.
const numbers = new Map([
  ['4.96,-5.23', 1], ['7.23,-5.23', 2], ['9.5,-5.23', 3], ['11.76,-5.23', 4],
  ['7.03,-2.35', 5], ['9.5,-2.35', 6], ['11.76,-2.35', 7],
  ['-5.47,-0.65', 8], ['-2.06,-0.65', 9], ['2.04,-0.65', 10], ['4.49,-0.65', 11],
  ['-5.47,2.24', 12], ['-2.06,2.24', 13], ['2.04,2.24', 14], ['4.49,2.24', 15], ['7.03,2.24', 16],
]);
export function workstationNumber(x, z, privateRoom = false) {
  if (privateRoom) return null;
  const number = numbers.get(`${x},${z}`);
  if (!number) throw new Error(`Unnumbered workstation at ${x}, ${z}`);
  return String(number).padStart(2, '0');
}
