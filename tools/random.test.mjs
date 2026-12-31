// RandomBook 공용 계산(random/js/random.js)의 회귀 검사: 이론값과 표본값을 비교한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const box = {};
new Function('window', readFileSync(new URL('../random/js/random.js', import.meta.url), 'utf8'))(box);
const { RP } = box;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} ≠ ${b} (±${tol})`);

test('난수의 적률', () => {
  const r = RP.rng(3), N = 200000, draw = (f) => Float64Array.from({ length: N }, f);
  const z = draw(() => r.n()); near(RP.mean(z), 0, 0.01, '정규 평균'); near(RP.variance(z), 1, 0.015, '정규 분산'); near(RP.shape(z).kurt, 0, 0.06, '정규 첨도');
  const e = draw(() => r.exp(2)); near(RP.mean(e), 0.5, 0.006, '지수 평균'); near(RP.variance(e), 0.25, 0.008, '지수 분산');
  const l = draw(() => r.lap(1)); near(RP.variance(l), 2, 0.05, '라플라스 분산'); near(RP.shape(l).kurt, 3, 0.4, '라플라스 첨도');
  for (const lam of [3, 80]) { const p = draw(() => r.pois(lam)); near(RP.mean(p), lam, lam * 0.01, '포아송 평균'); near(RP.variance(p), lam, lam * 0.03, '포아송 분산'); }
  const g = draw(() => r.gamma(2.5, 2)); near(RP.mean(g), 5, 0.05, '감마 평균'); near(RP.variance(g), 10, 0.3, '감마 분산');
});
test('정규 꼬리와 분위수', () => {
  near(RP.Q(1), 0.158655254, 1e-7, 'Q(1)'); near(RP.Q(5) / 2.866515719e-7, 1, 1e-5, 'Q(5)'); near(RP.normInv(0.975), 1.959963985, 1e-5, '분위수');
});
test('PSD: 백색잡음의 높이와 AR(1)의 모양', () => {
  const r = RP.rng(11), fs = 100, w = r.white(1 << 17, 2), P = RP.welch(w, fs, { nper: 512 });
  near(RP.mean(P.S.slice(2, -2)), 4 / fs, 0.0008, '백색 높이 σ²/fs');
  const phi = 0.8, x = RP.ar1(r, 1 << 17, phi, 1), S = RP.welch(x, 1, { nper: 512 });
  for (const k of [16, 64, 200]) { const th = (1 - phi * phi) * RP.gain2([1], [1, -phi], S.f[k]), a = RP.mean(S.S.slice(k - 6, k + 7)), b = RP.mean(Float64Array.from({ length: 13 }, (_, i) => (1 - phi * phi) * RP.gain2([1], [1, -phi], S.f[k - 6 + i]))); near(a / b, 1, 0.06, `AR(1) PSD ν=${S.f[k]} (${th})`); }
  const R = RP.acf(x, 3); near(R[1] / R[0], phi, 0.01, 'AR(1) 상관');
  let area = 0; const q = RP.periodogram(x.slice(0, 1024), 1); q.S.forEach((v, i) => { area += (i === 0 || i === 512 ? 1 : 2) * v / 1024; }); near(area, RP.mean(x.slice(0, 1024).map((v) => v * v)), 1e-9, '파세발');
});
test('교차상관의 부호: y가 d만큼 늦으면 R_yx의 봉우리는 +d', () => {
  const r = RP.rng(5), x = r.white(5000), y = Float64Array.from(x, (_, n) => (n >= 7 ? x[n - 7] : 0)), c = RP.xcorr(y, x, 20);
  assert.equal(c.indexOf(Math.max(...c)) - 20, 7);
});
test('바이쿼드 이득, 브라운 운동, 촐레스키, M/M/1 대기', () => {
  const lp = RP.biquad('lp', 0.1), bp = RP.biquad('bp', 0.1, 5); near(RP.gain2(lp.b, lp.a, 0), 1, 1e-9, 'LP 직류'); near(RP.gain2(lp.b, lp.a, 0.1), 0.5, 1e-9, 'LP 차단'); near(RP.gain2(bp.b, bp.a, 0.1), 1, 1e-9, 'BP 중심');
  const r = RP.rng(8), end = Float64Array.from({ length: 20000 }, () => RP.brown(r, 16, 2)[16]); near(RP.variance(end), 2, 0.07, 'Var B(2)');
  const L = RP.chol([[4, 2], [2, 3]]); near(L[1][0], 1, 1e-12, 'L21'); near(L[1][1], Math.SQRT2, 1e-12, 'L22');
  const N = 600000, A = Float64Array.from({ length: N }, () => r.exp(0.7)), S = Float64Array.from({ length: N }, () => r.exp(1)); near(RP.mean(RP.lindley(A, S)), 0.7 / 0.3, 0.12, 'W_q = ρ/(μ−λ)');
});
