/* Copyright (c) 2026 geniuskey and Book Series contributors. MIT.
   RandomBook 공용 확률·신호 도구 — 전역 RP. 화면(MB)과 무관한 순수 계산만 둔다. Node에서도 require로 검사한다.
   약속: PSD는 모두 양쪽(two-sided) 밀도, 이산 신호의 표본화 주파수는 fs, 이차 통계는 평균을 뺀 값이 아니라면 이름에 밝힌다. */
(function (root) {
  "use strict";
  const RP = {};

  /* ---------------------------------------------------------------- 난수 */
  /** 시드 난수원. r.u() 균등(0,1), r.n(m,s) 정규, r.exp(rate) 지수(평균 1/rate), r.pois(λ), r.sign() ±1, r.int(k) 0..k−1,
      r.lap(b) 라플라스(분산 2b²), r.gamma(shape, scale), r.white(n, s) 백색 가우시안 Float64Array */
  RP.rng = function (seed = 1) {
    let a = (seed >>> 0) || 1, spare = null;
    const r = {};
    r.u = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (((t ^ (t >>> 14)) >>> 0) + 0.5) / 4294967296; };
    r.n = (m = 0, s = 1) => {
      if (spare !== null) { const z = spare; spare = null; return m + s * z; }
      const R = Math.sqrt(-2 * Math.log(r.u())), th = 2 * Math.PI * r.u();
      spare = R * Math.sin(th); return m + s * R * Math.cos(th);
    };
    r.exp = (rate = 1) => -Math.log(r.u()) / rate;
    r.sign = () => (r.u() < 0.5 ? -1 : 1);
    r.int = (k) => Math.floor(r.u() * k);
    r.lap = (b = 1) => { const u = r.u() - 0.5; return -b * Math.sign(u) * Math.log(1 - 2 * Math.abs(u)); };
    r.pois = (lam) => {
      let k = 0;
      while (lam > 30) { const m = Math.floor(lam * 7 / 8), g = r.gamma(m, 1); if (g > lam) { let c = 0; for (let i = 0; i < m - 1; i++) if (r.u() < lam / g) c++; return k + c; } k += m; lam -= g; }
      const L = Math.exp(-lam); let p = r.u(), c = 0; while (p > L) { c++; p *= r.u(); } return k + c;
    };
    r.gamma = (shape, scale = 1) => {
      if (shape < 1) return r.gamma(shape + 1, scale) * Math.pow(r.u(), 1 / shape);
      const d = shape - 1 / 3, c = 1 / Math.sqrt(9 * d);
      for (;;) { const x = r.n(), v = Math.pow(1 + c * x, 3); if (v > 0 && Math.log(r.u()) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v * scale; }
    };
    r.white = (n, s = 1) => { const x = new Float64Array(n); for (let i = 0; i < n; i++) x[i] = r.n(0, s); return x; };
    return r;
  };

  /* ------------------------------------------------------------ 분포 함수 */
  const lgamma = (x) => {
    const c = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
    x -= 1; let a = 0.99999999999980993; const t = x + 7.5; c.forEach((g, i) => { a += g / (x + i + 1); });
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  };
  RP.lgamma = lgamma;
  /** erfc: 상대 오차 약 1e-7 이하(먼 꼬리 포함) */
  const erfc = (x) => {
    const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  };
  RP.erfc = erfc;
  /** 표준 정규의 오른쪽 꼬리 Q(x) = P(Z > x) */
  RP.Q = (x) => 0.5 * erfc(x / Math.SQRT2);
  RP.normPdf = (x, m = 0, s = 1) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
  RP.normCdf = (x, m = 0, s = 1) => RP.Q(-(x - m) / s);
  /** 표준 정규의 분위수 Φ⁻¹(p) (이분법, 절대 오차 1e-9) */
  RP.normInv = (p) => { if (p <= 0) return -Infinity; if (p >= 1) return Infinity; let a = -9, b = 9; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (RP.normCdf(m) < p) a = m; else b = m; } return (a + b) / 2; };
  RP.expPdf = (x, rate) => (x < 0 ? 0 : rate * Math.exp(-rate * x));
  RP.poisPmf = (k, lam) => (lam <= 0 ? (k === 0 ? 1 : 0) : Math.exp(k * Math.log(lam) - lam - lgamma(k + 1)));
  RP.gammaPdf = (x, shape, scale = 1) => (x <= 0 ? 0 : Math.exp((shape - 1) * Math.log(x / scale) - x / scale - lgamma(shape)) / scale);
  /** sinc(x) = sin(πx)/(πx) */
  RP.sinc = (x) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));

  /* ---------------------------------------------------------------- 통계 */
  RP.mean = (x) => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i]; return s / x.length; };
  /** 분산(n으로 나눔) */
  RP.variance = (x) => { const m = RP.mean(x); let s = 0; for (let i = 0; i < x.length; i++) s += (x[i] - m) ** 2; return s / x.length; };
  /** 표준화 3·4차 적률: {skew, kurt} — kurt는 초과 첨도(정규 = 0) */
  RP.shape = (x) => { const m = RP.mean(x); let a = 0, b = 0, c = 0; for (let i = 0; i < x.length; i++) { const d = x[i] - m, q = d * d; a += q; b += q * d; c += q * q; } const n = x.length, v = a / n; return { skew: b / n / Math.pow(v, 1.5), kurt: c / n / (v * v) - 3 }; };
  /** 밀도 히스토그램 → [[중심, 밀도], ...] */
  RP.density = (x, bins, lo, hi) => { const c = new Array(bins).fill(0), w = (hi - lo) / bins; for (let i = 0; i < x.length; i++) { const k = Math.floor((x[i] - lo) / w); if (k >= 0 && k < bins) c[k]++; } return c.map((v, k) => [lo + (k + 0.5) * w, v / (x.length * w)]); };

  /* ------------------------------------------------------------ 상관·필터 */
  /** 표본 자기상관 R̂[k] = (1/N) Σ x[n+k]x[n], k = 0..maxLag. {demean: 평균 제거, unbiased: N−k로 나눔} */
  RP.acf = (x, maxLag, o = {}) => RP.xcorr(x, x, maxLag, o).slice(maxLag);
  /** 표본 교차상관 R̂_xy[k] = (1/N) Σ x[n+k]y[n], k = −maxLag..maxLag (색인 maxLag이 k = 0) */
  RP.xcorr = (x, y, maxLag, o = {}) => {
    const N = Math.min(x.length, y.length), mx = o.demean ? RP.mean(x) : 0, my = o.demean ? RP.mean(y) : 0, out = new Float64Array(2 * maxLag + 1);
    for (let k = -maxLag; k <= maxLag; k++) { let s = 0; const a = Math.max(0, -k), b = Math.min(N, N - k); for (let n = a; n < b; n++) s += (x[n + k] - mx) * (y[n] - my); out[k + maxLag] = s / (o.unbiased ? Math.max(1, N - Math.abs(k)) : N); }
    return out;
  };
  /** 차분 방정식 필터 a[0]y[n] = Σ b[i]x[n−i] − Σ_{i≥1} a[i]y[n−i]. FIR은 a = [1] */
  RP.filter = (b, a, x) => {
    const y = new Float64Array(x.length), a0 = a[0];
    for (let n = 0; n < x.length; n++) { let s = 0; for (let i = 0; i < b.length && i <= n; i++) s += b[i] * x[n - i]; for (let i = 1; i < a.length && i <= n; i++) s -= a[i] * y[n - i]; y[n] = s / a0; }
    return y;
  };
  /** 디지털 필터의 주파수 응답 H(ν) → [re, im], ν = f/fs (주기/표본) */
  RP.freqz = (b, a, nu) => {
    const ev = (c) => { let re = 0, im = 0; c.forEach((v, i) => { re += v * Math.cos(2 * Math.PI * nu * i); im -= v * Math.sin(2 * Math.PI * nu * i); }); return [re, im]; };
    const [p, q] = ev(b), [r, s] = ev(a), d = r * r + s * s; return [(p * r + q * s) / d, (q * r - p * s) / d];
  };
  RP.gain2 = (b, a, nu) => { const h = RP.freqz(b, a, nu); return h[0] * h[0] + h[1] * h[1]; };
  /** 2차 바이쿼드 설계(RBJ): type "lp"|"hp"|"bp", 차단·중심 ν0 = f0/fs, Q → {b, a}. bp의 최대 이득은 1 */
  RP.biquad = (type, nu0, Q = Math.SQRT1_2) => {
    const w = 2 * Math.PI * nu0, c = Math.cos(w), al = Math.sin(w) / (2 * Q), a = [1 + al, -2 * c, 1 - al];
    const b = type === "lp" ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : type === "hp" ? [(1 + c) / 2, -(1 + c), (1 + c) / 2] : [al, 0, -al];
    return { b: b.map((v) => v / a[0]), a: a.map((v) => v / a[0]) };
  };

  /* ------------------------------------------------------------ 스펙트럼 */
  /** 제자리 radix-2 FFT (길이는 2의 거듭제곱) */
  RP.fft = (re, im, inv) => {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let L = 2; L <= n; L <<= 1) {
      const h = L >> 1, th = ((inv ? 2 : -2) * Math.PI) / L;
      for (let k = 0; k < h; k++) { const c = Math.cos(th * k), s = Math.sin(th * k); for (let i = k; i < n; i += L) { const j = i + h, a = re[j] * c - im[j] * s, b = re[j] * s + im[j] * c; re[j] = re[i] - a; im[j] = im[i] - b; re[i] += a; im[i] += b; } }
    }
    if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
  };
  RP.window = (name, n) => { const w = new Float64Array(n); for (let i = 0; i < n; i++) w[i] = name === "hann" ? 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n) : name === "hamming" ? 0.54 - 0.46 * Math.cos((2 * Math.PI * i) / n) : name === "blackman" ? 0.42 - 0.5 * Math.cos((2 * Math.PI * i) / n) + 0.08 * Math.cos((4 * Math.PI * i) / n) : 1; return w; };
  /** 양쪽 PSD 추정을 f = 0..fs/2에서 돌려준다 → {f, S}. 웰치: 길이 nper(2의 거듭제곱) 구간, 겹침 비율 overlap, 창 win.
      ∫_{−fs/2}^{fs/2} S df ≈ 평균 전력. 구간 하나·사각창이면 주기도표 (1/(N fs))|X|². demean이면 구간 평균을 뺀다. */
  RP.welch = (x, fs = 1, o = {}) => {
    const n = o.nper || x.length, w = RP.window(o.win || "hann", n), hop = Math.max(1, Math.round(n * (1 - (o.overlap == null ? 0.5 : o.overlap))));
    let U = 0; for (let i = 0; i < n; i++) U += w[i] * w[i];
    const m = n / 2 + 1, S = new Float64Array(m), f = new Float64Array(m); let K = 0;
    for (let s = 0; s + n <= x.length; s += hop) {
      const re = new Float64Array(n), im = new Float64Array(n); let mu = 0;
      if (o.demean) { for (let i = 0; i < n; i++) mu += x[s + i]; mu /= n; }
      for (let i = 0; i < n; i++) re[i] = (x[s + i] - mu) * w[i];
      RP.fft(re, im); for (let i = 0; i < m; i++) S[i] += re[i] * re[i] + im[i] * im[i]; K++;
    }
    for (let i = 0; i < m; i++) { S[i] /= Math.max(1, K) * U * fs; f[i] = (i * fs) / n; }
    return { f, S, segments: K };
  };
  RP.periodogram = (x, fs = 1) => RP.welch(x, fs, { nper: x.length, win: "rect", overlap: 0 });
  /** 단시간 푸리에: frames[t][k] = |STFT|²/(U fs) (양쪽 밀도), 시각 t(초)·주파수 f(Hz) 축 포함 */
  RP.stft = (x, fs = 1, o = {}) => {
    const n = o.nwin || 256, nfft = o.nfft || n, hop = o.hop || n >> 2, w = RP.window(o.win || "hann", n); let U = 0; w.forEach((v) => (U += v * v));
    const frames = [], t = [];
    for (let s = 0; s + n <= x.length; s += hop) { const re = new Float64Array(nfft), im = new Float64Array(nfft); for (let i = 0; i < n; i++) re[i] = x[s + i] * w[i]; RP.fft(re, im); const P = new Float64Array(nfft / 2 + 1); for (let i = 0; i < P.length; i++) P[i] = (re[i] * re[i] + im[i] * im[i]) / (U * fs); frames.push(P); t.push((s + n / 2) / fs); }
    return { frames, t, f: Array.from({ length: nfft / 2 + 1 }, (_, i) => (i * fs) / nfft) };
  };

  /* ------------------------------------------------------ 과정과 벡터 표본 */
  /** 촐레스키 A = LLᵀ (아래 삼각). 거의 특이한 공분산에는 jitter를 준다 */
  RP.chol = (A, jitter = 0) => { const n = A.length, L = A.map(() => new Float64Array(n)); for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = A[i][j] + (i === j ? jitter : 0); for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k]; if (i === j) L[i][i] = Math.sqrt(Math.max(s, 0)); else L[i][j] = L[j][j] > 0 ? s / L[j][j] : 0; } return L; };
  /** N(mu, LLᵀ) 표본 하나 */
  RP.mvn = (r, mu, L) => { const n = L.length, z = r.white(n), x = new Float64Array(n); for (let i = 0; i < n; i++) { let s = mu ? mu[i] : 0; for (let k = 0; k <= i; k++) s += L[i][k] * z[k]; x[i] = s; } return x; };
  /** 정상 상태에서 시작하는 AR(1) X[n] = φX[n−1] + W[n], 분산 var */
  RP.ar1 = (r, n, phi, variance = 1) => { const x = new Float64Array(n), s = Math.sqrt(variance * (1 - phi * phi)); x[0] = r.n(0, Math.sqrt(variance)); for (let i = 1; i < n; i++) x[i] = phi * x[i - 1] + s * r.n(); return x; };
  /** 브라운 운동 μt + σB(t)를 [0, T]의 n+1개 격자에서 */
  RP.brown = (r, n, T = 1, sigma = 1, mu = 0) => { const x = new Float64Array(n + 1), dt = T / n, s = sigma * Math.sqrt(dt); for (let i = 1; i <= n; i++) x[i] = x[i - 1] + mu * dt + s * r.n(); return x; };
  /** 포아송 과정의 [0, T] 도착 시각 배열 */
  RP.arrivals = (r, rate, T) => { const out = []; let t = r.exp(rate); while (t <= T) { out.push(t); t += r.exp(rate); } return out; };
  /** 단일 서버 FIFO 대기: 도착 간격 A[]·서비스 S[] → 대기 시간 W_q[] (린들리 점화식 W[n+1] = max(0, W[n] + S[n] − A[n+1])) */
  RP.lindley = (A, S) => { const W = new Float64Array(S.length); for (let n = 1; n < S.length; n++) W[n] = Math.max(0, W[n - 1] + S[n - 1] - A[n]); return W; };

  /** 배열 → 차트용 [[x0 + i·dx, y_i], ...]. maxPts보다 길면 구간마다 최솟값·최댓값을 남겨 줄인다 */
  RP.xy = (y, x0 = 0, dx = 1, maxPts = 1600) => {
    const n = y.length, out = [];
    if (n <= maxPts) { for (let i = 0; i < n; i++) out.push([x0 + i * dx, y[i]]); return out; }
    const step = Math.ceil((2 * n) / maxPts);
    for (let i = 0; i < n; i += step) { let a = i, b = i; for (let j = i; j < Math.min(n, i + step); j++) { if (y[j] < y[a]) a = j; if (y[j] > y[b]) b = j; } const [p, q] = a < b ? [a, b] : [b, a]; out.push([x0 + p * dx, y[p]]); if (q !== p) out.push([x0 + q * dx, y[q]]); }
    return out;
  };

  root.RP = RP;
  if (typeof module !== "undefined" && module.exports) module.exports = RP;
})(typeof window !== "undefined" ? window : globalThis);
