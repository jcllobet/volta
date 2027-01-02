export const PARALLAX_RAY = `
  vec2 parallaxRay(vec3 toEye, vec2 gx, vec2 gy, float fine, float wet, float seam) {
    float distanceToEye = length(toEye), pixel = max(length(gx), length(gy));
    if (fine < .5 || distanceToEye >= 9. || pixel >= .018 || toEye.y <= 0.) return vec2(0.);
    float amount = (1. - smoothstep(3., 9., distanceToEye)) * (1. - smoothstep(.004, .018, pixel));
    amount *= smoothstep(.007, .055, seam) * (1. - .75 * wet);
    amount *= smoothstep(.045, .15, toEye.y / distanceToEye);
    return -toEye.xz * (amount / max(toEye.y, .20 * distanceToEye));
  }`;

export function parallaxGLSL(name, height) {
  return `
  float ${name}Height(vec2 p, vec2 dx, vec2 dy, float layer) {
    return ${height};
  }
  vec2 ${name}(vec2 uv, vec2 ray, vec2 dx, vec2 dy, float layer, vec2 bounds) {
    float depth = bounds.y - bounds.x;
    vec2 travel = ray * depth;
    float pixel = max(max(length(dx), length(dy)), 1e-8);
    travel *= smoothstep(.10, .50, length(travel) / pixel);
    if (dot(travel, travel) == 0.) return uv;
    float steps = depth < .004 ? 4. : depth < .012 ? 8. : 12.;
    float lo = 0., hi = 1., above = bounds.y - ${name}Height(uv, dx, dy, layer), below = 0.;
    if (above <= 0.) return uv;
    for (int i = 1; i <= 12; i++) {
      hi = float(i) / steps;
      below = bounds.y - hi * depth - ${name}Height(uv + hi * travel, dx, dy, layer);
      if (below <= 0. || float(i) >= steps) break;
      lo = hi; above = below;
    }
    float mid = .5 * (lo + hi);
    float gap = bounds.y - mid * depth - ${name}Height(uv + mid * travel, dx, dy, layer);
    if (gap > 0.) { lo = mid; above = gap; }
    else { hi = mid; below = gap; }
    float hit = mix(lo, hi, above / max(above - min(0., below), 1e-8));
    return uv + hit * travel;
  }`;
}
