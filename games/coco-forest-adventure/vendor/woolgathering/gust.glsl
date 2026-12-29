float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash12(i), b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0)), d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Gust strength 0..1. Sharp fronts travel downwind across the meadow,
// modulated across their width, with finer ripples riding on top.
float gustAt(vec2 p, float t) {
  vec2 w = uWindDir;
  vec2 s = vec2(-w.y, w.x);
  float along = dot(p, w);
  float across = dot(p, s);
  float warp = vnoise(vec2(across * 0.035, t * 0.04)) * 9.0;
  float ph = (along - t * 3.6 + warp) / 21.0;
  float f = fract(ph);
  float dist = min(f, 1.0 - f) * 21.0;
  float front = 1.0 - smoothstep(0.6, 5.5, dist);
  float region = 0.3 + 0.7 * smoothstep(0.2, 0.75, vnoise(vec2(across * 0.03 + 7.0, along * 0.012 - t * 0.07)));
  float ph2 = (dot(p, normalize(w + s * 0.45)) - t * 2.7) / 13.0;
  float f2 = fract(ph2 + 0.37);
  float front2 = (1.0 - smoothstep(0.4, 3.5, min(f2, 1.0 - f2) * 13.0)) * 0.45;
  float ripple = vnoise(vec2(along * 0.22 - t * 2.4, across * 0.09));
  return clamp(front * region + front2 * region + ripple * 0.18, 0.0, 1.0);
}


