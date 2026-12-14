// Both the depth baker and the live renderer use this array in the same order.
// x, z, luminous intensity, lamp tint. The four shadowed spots are separate.
export const panels = [
  [2, -1.5, 2.52, 0xc0fff5],
  [2, -4.5, 2.42, 0xffedc4],
  [6, -4.5, 2.45, 0xffecce],
  [10, -4.5, 2.35, 0xc5ebfa],
  [10, 4.5, 2.12, 0xffdda2],
  [10, -1.5, 1.97, 0xc9f6ec],
  [14, 1.5, 1.6, 0xffefcd],
  [18, -4.5, 1.94, 0xe4f6df],
  [18, 1.5, 2.32, 0xc2edf4],
  [18, 4.5, 2.55, 0xdaf8ef],
  [12, 0, 1.14, 0xe6eac9],
  [16.9, 0, 1.39, 0xd7e9da],
  [14, -1.5, 1.44, 0xd4e7e6],
  [6, 1.5, 1.61, 0xffe6a9],
  [-6, 4.5, 1.18, 0xb7f0ff],
  [-2, 4.5, 1.37, 0xe4ffcd],
  [-6, -1.5, 1.62, 0xc4e4ee],
  [-2, -4.5, 1.22, 0xe0efc9],
  [6, -1.5, 1.62, 0xffecc9],
  [6, 4.5, 1.4, 0xffdfad],
  [10, 1.5, 1.35, 0xffe2b9],
  [18, -1.5, 1.42, 0xdeedf4],
];
export const depthResolution = 896,
  depthSlope = 2.65,
  sourceHeight = 2.813;
