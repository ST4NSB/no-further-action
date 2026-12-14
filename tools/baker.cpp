// Offline diffuse transport for the static office. Units inside the tracer are
// 1/16 metre. Sample a Lambertian surface at every exposed voxel face.
#include <algorithm>
#include <array>
#include <cmath>
#include <fstream>
#include <iostream>
#include <vector>
using namespace std;
constexpr int X = 448, Y = 48, Z = 192, countCells = X * Y * Z;

struct V {
  float x, y, z;
  V operator+(V a) const { return {x + a.x, y + a.y, z + a.z}; }
  V operator-(V a) const { return {x - a.x, y - a.y, z - a.z}; }
  V operator*(float f) const { return {x * f, y * f, z * f}; }
  V operator*(V a) const { return {x * a.x, y * a.y, z * a.z}; }
  float dot(V a) const { return x * a.x + y * a.y + z * a.z; }
  float length() const { return sqrtf(dot(*this)); }
};
// Exterior, five room circuits, and the CRT. Accumulate independently
// through both bounces. Channel indices come from the JS fixture list.
constexpr int channels = 7;
struct Light {
  V rgb[channels];
  Light operator+(const Light &a) const {
    Light out;
    for (int i=0;i<channels;i++) out.rgb[i]=rgb[i]+a.rgb[i];
    return out;
  }
  template<class T> Light operator*(T f) const {
    Light out;
    for (int i=0;i<channels;i++) out.rgb[i]=rgb[i]*f;
    return out;
  }
};
V grid(V a) { return (a + V{8, 0, 6}) * 16; }
const V axes[] = {{1, 0, 0},  {-1, 0, 0}, {0, 1, 0},
                  {0, -1, 0}, {0, 0, 1},  {0, 0, -1}};
struct Surface {
  V p, n, rho;
  Light direct, total;
};
struct Cell {
  V reflectance;
  int face[6];
  bool occupied;
};
vector<Cell> cells(countCells);
vector<Surface> surfaces(1);
int indexOf(int x, int y, int z) { return x + X * (y + Y * z); }
bool inside(int x, int y, int z) {
  return unsigned(x) < X && unsigned(y) < Y && unsigned(z) < Z;
}
void triangle(V a, V b, V c, V rho) {
  a = grid(a);
  b = grid(b) - a;
  c = grid(c) - a;
  int n = int(ceilf(max({b.length(), c.length(), (b - c).length()}) * 2.15f));
  if (!n)
    return;
  for (int j = 0; j <= n; j++)
    for (int k = 0; k <= n - j; k++) {
      V p = a + (b * float(j) + c * float(k)) * (1.f / n);
      int x = int(floorf(p.x)), y = int(floorf(p.y)), z = int(floorf(p.z));
      if (!inside(x, y, z))
        continue;
      auto &cell = cells[indexOf(x, y, z)];
      cell.occupied = true;
      cell.reflectance = rho * .84f;
    }
}
// Step to the next grid boundary. Return the face actually seen by the ray.
int trace(V p, V d, float limit = 500) {
  int x = int(p.x), y = int(p.y), z = int(p.z);
  if (!inside(x, y, z))
    return 0;
  int i = indexOf(x, y, z);
  int sx = d.x < 0 ? -1 : 1, sy = d.y < 0 ? -1 : 1, sz = d.z < 0 ? -1 : 1;
  float dx = 1.f / max(abs(d.x), 1e-8f), dy = 1.f / max(abs(d.y), 1e-8f),
        dz = 1.f / max(abs(d.z), 1e-8f);
  float tx = dx * (sx > 0 ? x + 1 - p.x : p.x - x),
        ty = dy * (sy > 0 ? y + 1 - p.y : p.y - y),
        tz = dz * (sz > 0 ? z + 1 - p.z : p.z - z);
  for (;;) {
    int face;
    if (tx < ty && tx < tz) {
      if (tx >= limit || unsigned(x += sx) >= X)
        return 0;
      tx += dx;
      i += sx;
      face = sx > 0;
    } else if (ty < tz) {
      if (ty >= limit || unsigned(y += sy) >= Y)
        return 0;
      ty += dy;
      i += sy * X;
      face = 2 + (sy > 0);
    } else {
      if (tz >= limit || unsigned(z += sz) >= Z)
        return 0;
      tz += dz;
      i += sz * X * Y;
      face = 4 + (sz > 0);
    }
    if (cells[i].occupied)
      return cells[i].face[face];
  }
}
struct Lamp {
  V pos, rgb;
  int channel;
  bool panel;
};
vector<Lamp> sources;
Light lit(const Surface &s) {
  Light out{};
  for (auto &l : sources) {
    V d = l.pos - s.p;
    float distance = d.length(), meters = distance / 16;
    if (meters > 6 || distance < .1f)
      continue;
    V wi = d * (1 / distance);
    float cosTheta = wi.dot(s.n);
    if (cosTheta <= 0)
      continue;
    float falloff = l.panel ? max(0.f, wi.y) : 1.f;
    if (falloff == 0 || trace(s.p, wi, distance - .4f))
      continue;
    V color =
        l.rgb * (cosTheta * falloff / (3.141593f * (.12f + meters * meters)));
    V &sum = out.rgb[l.channel];
    sum = sum + color;
  }
  return out * s.rho;
}
V sphere(int i, int n, float phase) {
  float y = 1 - 2 * (i + .5f) / n, r = sqrtf(1 - y * y),
        a = 2.39996323f * i + phase;
  return {cosf(a) * r, y, sinf(a) * r};
}
#include "depth.h"
int main(int argc, char **argv) {
  DepthBaker depth;
  if (argc != 6)
    return 1;
  ifstream in(argv[1], ios::binary);
  array<V, 4> tri;
  int triangles = 0;
  while (in.read(reinterpret_cast<char *>(tri.data()), sizeof(tri))) {
    triangle(tri[0], tri[1], tri[2], tri[3]);
    depth.triangles.push_back({{tri[0], tri[1], tri[2]}});
    triangles++;
  }
  if (!triangles)
    return 2;
  for (int z = 0; z < Z; z++)
    for (int y = 0; y < Y; y++)
      for (int x = 0; x < X; x++) {
        auto &cell = cells[indexOf(x, y, z)];
        if (!cell.occupied)
          continue;
        V center{x + .5f, y + .5f, z + .5f};
        for (int j = 0; j < 6; j++) {
          V n = axes[j], p = center + n * .525f;
          if (!inside(int(floorf(p.x)), int(floorf(p.y)), int(floorf(p.z))) ||
              cells[indexOf(int(p.x), int(p.y), int(p.z))].occupied)
            continue;
          cell.face[j] = int(surfaces.size());
          surfaces.push_back({p, n, cell.reflectance, {}, {}});
        }
      }
  if (!depth.save(argv[3], argv[4]))
    return 3;
  cerr << surfaces.size() << " exposed surfaces\n";
  ifstream lamps(argv[5]);
  V p, rgb;
  int channel, panel;
  while (lamps >> p.x >> p.y >> p.z >> rgb.x >> rgb.y >> rgb.z >> channel >> panel) {
    if(channel<0 || channel>=channels) return 4;
    sources.push_back({grid(p),rgb,channel,bool(panel)});
  }
  if (sources.empty() || !lamps.eof()) return 4;
  int num = int(surfaces.size());
#pragma omp parallel for schedule(dynamic, 256)
  for (int i = 1; i < num; i++)
    surfaces[i].direct = lit(surfaces[i]);
// A second reflection adds colour from the first bounce to shaded surfaces.
#pragma omp parallel for schedule(dynamic, 128)
  for (int i = 1; i < num; i++) {
    auto &s = surfaces[i];
    Light gathered{};
    for (int j = 0; j < 128; j++) {
      V d = sphere(j, 128, i % 89 * .617f);
      float w = d.dot(s.n);
      if (w > 0)
        gathered = gathered + surfaces[trace(s.p, d)].direct * (w * .03125f);
    }
    s.total = s.direct + gathered * s.rho;
  }
  constexpr int W = X / 2, H = Y / 2, D = Z / 2;
  vector<unsigned char> data(W * H * D * 6 * channels * 3);
  constexpr int rays = 320;
#pragma omp parallel for schedule(dynamic, 1)
  for (int z = 0; z < D; z++)
    for (int y = 0; y < H; y++)
      for (int x = 0; x < W; x++) {
        Light lobes[6]{};
        V p{2 * x + 1.f, 2 * y + 1.f, 2 * z + 1.f};
        for (int j = 0; j < rays; j++) {
          V d = sphere(j, rays, (x * 31 + y * 11 + z * 13) % 7 * .387f);
          V origin = p + d * .01f;
          if (cells[indexOf(int(origin.x), int(origin.y), int(origin.z))]
                  .occupied)
            continue;
          auto L = surfaces[trace(origin, d)].total;
          for (int a = 0; a < 6; a++) {
            float w = d.dot(axes[a]);
            if (w > 0)
              lobes[a] = lobes[a] + L * (w * (4.f / rays));
          }
        }
        // Low frequency direct area term. Shadowed real-time lights provide
        // the remaining high frequency highlights and local contact detail.
        for (const Lamp &light : sources) {
          if (!light.panel)
            continue;
          V delta = light.pos - p;
          float len = delta.length();
          if (len > 78 || len < .2f)
            continue;
          V wi = delta * (1 / len);
          if (wi.y <= 0 || trace(p, wi, len - .6f))
            continue;
          float range = len / 16;
          V radiance =
              light.rgb * (.43f * wi.y / (3.141593f * (.65f + range * range)));
          for (int a = 0; a < 6; a++)
            lobes[a].rgb[light.channel] =
                lobes[a].rgb[light.channel] + radiance * max(0.f, wi.dot(axes[a]));
        }
        for (int a = 0; a < 6; a++)
          for (int k = 0; k < channels; k++) {
            V v = lobes[a].rgb[k];
            int offset = 3 * (x + W * (y + H * a + H * 6 * (z + D * k)));
            for (float value : {v.x, v.y, v.z})
              data[offset++] =
                  (unsigned char)min(255.f, .5f + 255 * sqrtf(value * 4));
          }
      }
  ofstream out(argv[2], ios::binary);
  out.write(reinterpret_cast<char *>(data.data()), data.size());
  return out ? 0 : 3;
}
