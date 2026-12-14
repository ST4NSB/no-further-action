// Shadow layers for the fixed fluorescent panels. Rasterize the actual
// triangles, independently of the diffuse voxel grid. Depth along the light
// axis in 0.1 mm.
struct Triangle {
  V p[3];
};
struct DepthBaker {
  int size;
  float slope;
  vector<V> lights;
  vector<Triangle> triangles;
  void raster(V a, V b, V c, unsigned short *image) const {
    const float half = .5f * size;
    auto project = [&](V p) {
      float r = 1.f / p.y;
      return V{half + half / slope * p.x * r - .5f,
               half + half / slope * p.z * r - .5f, r};
    };
    a = project(a);
    b = project(b);
    c = project(c);
    int x0 = max(0, int(ceilf(min({a.x, b.x, c.x})))),
        x1 = min(size - 1, int(floorf(max({a.x, b.x, c.x}))));
    int y0 = max(0, int(ceilf(min({a.y, b.y, c.y})))),
        y1 = min(size - 1, int(floorf(max({a.y, b.y, c.y}))));
    if (x0 > x1 || y0 > y1)
      return;
    b = b - a;
    c = c - a;
    float area = b.x * c.y - c.x * b.y;
    if (abs(area) < 1e-8f)
      return;
    float inv = 1.f / area;
    for (int y = y0; y <= y1; y++)
      for (int x = x0; x <= x1; x++) {
        float u = ((x - a.x) * c.y - (y - a.y) * c.x) * inv;
        float v = ((y - a.y) * b.x - (x - a.x) * b.y) * inv;
        if (u < 0 || v < 0 || u + v > 1)
          continue;
        float z = 10000.f / (a.z + b.z * u + c.z * v);
        auto &sample = image[x + size * y];
        if (z < sample)
          sample = static_cast<unsigned short>(z + .5f);
      }
  }
  void layer(V light, unsigned short *image) const {
    constexpr float nearPlane = .055f;
    for (auto &tri : triangles) {
      if (min({tri.p[0].y, tri.p[1].y, tri.p[2].y}) >= light.y - nearPlane)
        continue;
      V p[4];
      int n = 0;
      for (int j = 0; j < 3; j++) {
        V a = tri.p[j] - light, b = tri.p[(j + 1) % 3] - light;
        a.y = -a.y;
        b.y = -b.y;
        if (a.y >= nearPlane)
          p[n++] = a;
        if ((a.y >= nearPlane) != (b.y >= nearPlane))
          p[n++] = a + (b - a) * ((nearPlane - a.y) / (b.y - a.y));
      }
      for (int j = 2; j < n; j++)
        raster(p[0], p[j - 1], p[j], image);
    }
  }
  bool save(const char *setup, const char *path) {
    ifstream in(setup);
    if (!(in >> size >> slope) || size < 1 || size > 4096 || slope <= 0)
      return false;
    V pos;
    while (in >> pos.x >> pos.y >> pos.z)
      lights.push_back(pos);
    if (lights.empty())
      return false;
    vector<unsigned short> data(size * size * lights.size(), 65535);
#pragma omp parallel for schedule(dynamic, 1)
    for (int i = 0; i < int(lights.size()); i++)
      layer(lights[i], data.data() + size * size * i);
    cerr << lights.size() << " shadow layers at " << size << " px\n";
    ofstream out(path, ios::binary);
    out.write(reinterpret_cast<const char *>(data.data()),
              data.size() * sizeof(unsigned short));
    return bool(out);
  }
};
