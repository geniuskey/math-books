# RandomBook 챕터 작성 가이드

RandomBook은 [MathBook(foundations)](../foundations/CONTRIBUTING.md), [NumericalBook](../numerical/CONTRIBUTING.md) 등과 같은 엔진(`MB`)으로 쓰는 **랜덤 프로세스(확률 과정)** 교과서다. **이 문서에 없는 규칙과 `MB` API 전체는 `../foundations/CONTRIBUTING.md`를 따른다.** 문체·구성·그림·시뮬레이터 수준의 본보기는 `../ode/chapters/transfer.html`과 `../numerical/chapters/fft.html`이다.

이 책은 독자의 요청에서 시작했다. 요청한 독자는 전자·통신 전공 과목 "랜덤 프로세스"를 배우며 **랜덤 신호의 LTI 시스템 통과(8장), 브라운 운동(11장), 대기행렬(14장)**을 특히 어려워했다. 이 세 장은 가장 천천히, 그림과 시뮬레이터를 가장 많이 써서 쓴다.

## 기여물의 라이선스

코드는 MIT, 교재 콘텐츠는 CC BY 4.0. 다른 교재의 문장·그림·연습문제를 옮겨 오지 않는다. 역사·수치는 확인된 사실만 쓴다(확실하지 않으면 쓰지 않는다).

## 구조

빌드 없이 열리는 정적 페이지다. `index.html` + `chapters/<slug>.html` + `css/style.css`(청록 `#0b7285`·호박 `#b35c00`) + `js/common.js`(전역 `MB`, 장 목록 `CHAPTERS`) + `js/random.js`(전역 `RP`, 확률·신호 계산). classic script만 쓴다(ES module 금지).

- `js/common.js`와 `js/random.js`는 장을 쓰면서 고치지 않는다. `js/random.js`를 고치면 `npm test`(`tools/random.test.mjs`)로 확인한다.
- 용어는 `js/glossary-data.js`에 둔다(`ko`, `en`, `abbr`, `def`, `chapters`). 본문에서 처음 나오는 용어는 `<span class="term">…</span>`.

### `RP` 요약 (자세한 약속은 `js/random.js`의 주석)

- 난수: `const r = RP.rng(seed)` → `r.u() r.n(m,s) r.exp(rate) r.pois(λ) r.sign() r.int(k) r.lap(b) r.gamma(shape,scale) r.white(n,s)`. **시뮬레이터는 시드를 쓰고 "다시 뽑기" 버튼에서 시드를 바꾼다.** 슬라이더를 움직일 때마다 난수가 바뀌면 무엇이 달라졌는지 볼 수 없으므로, 매개변수를 바꿀 때는 같은 시드(공통 난수)로 다시 계산한다.
- 분포: `RP.Q erfc normPdf normCdf normInv expPdf poisPmf gammaPdf lgamma sinc`
- 통계: `RP.mean variance shape(→{skew,kurt 초과첨도}) density(x,bins,lo,hi)`
- 상관·필터: `RP.acf(x,K,{demean,unbiased}) RP.xcorr(x,y,K)`(색인 K가 지연 0) `RP.filter(b,a,x) RP.freqz(b,a,ν) RP.gain2(b,a,ν) RP.biquad(type,ν0,Q)`
- 스펙트럼: `RP.fft RP.window RP.welch(x,fs,{nper,win,overlap,demean})→{f,S}(양쪽 밀도) RP.periodogram RP.stft`
- 표본: `RP.chol(A,jitter) RP.mvn(r,mu,L) RP.ar1(r,n,φ,var) RP.brown(r,n,T,σ,μ) RP.arrivals(r,λ,T) RP.lindley(A,S)`, 차트용 `RP.xy(y,x0,dx)`

## 표기 약속 (모든 장 공통, 바꾸지 않는다)

| 대상 | 표기 |
|---|---|
| 확률·기댓값 | \(P(A)\), \(E[X]\), \(\operatorname{Var}(X)\), \(\operatorname{Cov}(X,Y)\), 상관 계수 \(\rho\), 정규 꼬리 \(Q(x)=P(Z>x)\) |
| 랜덤 벡터 | \(\mathbf X\), 평균 \(\boldsymbol\mu\), 공분산 행렬 \(\boldsymbol\Sigma\), 상관 행렬 \(\mathbf R = E[\mathbf X\mathbf X^{\mathsf T}]\) |
| 랜덤 프로세스 | 연속 \(X(t)\), 이산 \(X[n]\), 표본 함수 \(x(t)\). 책은 실수 과정을 다룬다 |
| 평균·상관 | \(m_X(t)\), \(R_X(t_1,t_2)=E[X(t_1)X(t_2)]\), \(C_X\)는 자기공분산. WSS면 \(R_X(\tau)=E[X(t+\tau)X(t)]\), \(R_X[k]\) |
| 교차상관 | \(R_{XY}(\tau)=E[X(t+\tau)Y(t)]\) (앞의 것이 +τ) |
| 푸리에 | \(X(f)=\int x(t)e^{-j2\pi ft}dt\), 주파수는 \(f\)(Hz), 허수 단위 \(j\). 이산은 \(\nu\)(주기/표본, \(\lvert\nu\rvert\le 1/2\)). \(\omega\)는 되도록 쓰지 않는다 |
| PSD | \(S_X(f)\), **양쪽(two-sided)**, 단위 V²/Hz 또는 W/Hz. \(S_X(f)=\mathcal F\{R_X(\tau)\}\), 전력 \(=R_X(0)=\int S_X(f)df\) |
| 백색잡음 | \(S_N(f)=N_0/2\), \(R_N(\tau)=\tfrac{N_0}{2}\delta(\tau)\). 이산은 분산 \(\sigma^2\), \(S(\nu)=\sigma^2\) |
| LTI | 임펄스 응답 \(h(t)\), 주파수 응답 \(H(f)\). \(S_Y=\lvert H\rvert^2S_X\), \(R_{YX}=h*R_X\), \(S_{YX}=H\,S_X\), \(S_{XY}=H^*S_X\) |
| sinc | \(\operatorname{sinc}(x)=\sin(\pi x)/(\pi x)\) |
| 브라운 운동 | 표준 \(B(t)\), 드리프트·크기 \(\mu t+\sigma B(t)\) |
| 포아송·재생 | \(N(t)\), 도착률 \(\lambda\), 간격 \(T_i\), n번째 시각 \(A_n=T_1+\dots+T_n\), 재생 함수 \(m(t)=E[N(t)]\). 지수분포는 \(\text{Exp}(\lambda)\), 평균 \(1/\lambda\) |
| 대기행렬 | 도착률 \(\lambda\), 서비스율 \(\mu\), 서버 \(c\), 이용률 \(\rho=\lambda/(c\mu)\), \(L, L_q, W, W_q\), 정상 분포 \(\pi_n\) |
| 마팅게일 | \(M_n\), 정보 \(\mathcal F_n\), 정지 시간 \(\tau\) |
| 칼만 | \(\mathbf x_k=\mathbf A\mathbf x_{k-1}+\mathbf w_k\), \(\mathbf y_k=\mathbf C\mathbf x_k+\mathbf v_k\), 잡음 공분산 \(\mathbf Q,\mathbf R\), 이득 \(\mathbf K_k\) |

용어: 랜덤 프로세스(확률 과정), 앙상블, 표본 함수(표본 경로), 광의 정상(WSS), 협의 정상(SSS), 에르고딕성, 자기상관 함수, 전력스펙트럼밀도(PSD), 위너–힌친 정리, 임펄스 응답, 컨볼루션, 백색잡음, 열잡음, 산탄 잡음, 브라운 운동(위너 과정), 포아송, 재생과정, 대기행렬, 리틀의 법칙, 폴라체크–힌친 공식, 마팅게일, 정지 시간, 선택 정지 정리, 정합 필터, 비가우시안, 비정상. **비정상(nonstationary)과 비가우시안(non-Gaussian)은 다른 말이다.** "비정규"라고 쓰지 않는다.

## 원칙: 한 번의 기록 → 수백 개의 경로 → 통계 → 식

대상은 공대 3–4학년과 대학원 초년생, 그리고 신호·통신·품질·운영 분야의 엔지니어다. 기초 확률과 미적분, 푸리에 변환을 한 번 배웠다고 가정하되, 기억이 흐릿한 독자를 위해 필요한 순간에 한두 문장으로 되살린다. **측도론은 쓰지 않는다.** 건너뛴 조건은 "엄밀하게는 …가 필요하다"로 정직하게 밝힌다.

책의 줄기는 "랜덤 프로세스는 **파형 하나가 아니라 파형을 뽑는 상자**"라는 관점이다. 각 절은 한 번의 기록을 보여 주고(무작위처럼 보인다), 같은 상자에서 수백 개를 뽑아 겹쳐 보고(질서가 나타난다), 그 질서를 통계(평균·상관·PSD)로 재고, 식으로 쓴다. **시뮬레이터에는 표본에서 잰 값과 이론값을 늘 나란히 보인다.**

- 한국어, 영어 원어는 `<span class="en">(ergodicity)</span>`처럼 병기.
- 장 첫머리: `<p class="definition"><dfn>…</dfn><span class="en">(…)</span>란 …입니다.</p>`(한 문단 정의, 수식 없이) → `.lead` → `.objectives`(5–6개) → `.origin`("이 수식이 없었다면").
- 흐름: 문제(`.problem`) → 막힘 → 그림(SVG) → **조작하는 시뮬레이터** → 정의·정리(KaTeX) → **손으로 푸는 예제** → 쓰이는 곳(`.uses`) → 핵심 정리 → 확인 퀴즈(6–8문항).
- 정의와 정리는 `<div class="callout deep"><strong>정리 8.2 (출력의 PSD)</strong> …</div>`처럼 **장 번호.순번**(정의·정리·보조정리가 한 줄기 번호), 예제는 `<div class="callout"><strong>예제 8.1 (…)</strong>`, 그림은 `그림 8-1.`. 증명은 짧으면 본문에, 길면 핵심 아이디어를 쓰고 생략한 곳을 밝힌다. **예제의 숫자는 반드시 node 등으로 계산해 확인한 뒤 쓴다.**
- 장마다 시뮬레이터 6–8개. 숫자를 바꾸거나 점을 끌면 그림이 바로 반응해야 한다.
- **조밀하게.** 스크롤을 줄인다. 데스크톱(1280×900)에서 시뮬레이터 하나가 한 화면에 들어와야 한다: `.sim-body.side`로 컨트롤을 옆에 두고 `.split`으로 그래프를 나란히 놓으며, 캔버스는 `maxHeight` 200–340 정도로 둔다. 같은 말을 되풀이하지 않는다. 절은 8–11개, 파일은 70–110KB.
- 다른 장은 번호와 링크로 가리킨다: `<a href="psd.html#wiener-khinchin">6장</a>`. **다른 장의 정리 번호는 쓰지 않는다**(동시에 쓰므로 바뀔 수 있다). 아래 설계의 절 `id`는 약속이므로 그대로 쓴다. 다른 장을 `#id`로 가리킬 때는 이 표에 있는 id만 쓴다.
- 다른 책 링크는 파일이 실제로 있는지 `ls`로 확인한다. 같은 저장소는 상대 경로(`../../probability/chapters/stochastic.html`), 다른 서가는 전체 주소(`https://semi.euiyun.com/analog/chapters/noise.html`, 로컬 확인은 `../semi-books/analog/chapters/`).
- 색은 CSS 변수와 `MB.palette()`만. 라이트/다크 모두 읽혀야 한다. 폭 360px에서 가로 스크롤 금지. SVG는 `viewBox`만 준다. SVG 글자는 요소끼리 겹치지 않게 놓고 화면으로 확인한다.
- 시뮬레이터 `id`는 `sim-<접두사>-<이름>`, 캔버스·입력 id와 장 전용 CSS 클래스도 접두사를 붙인다(`lr-cv-psd`, `.lr-msg`).
- 계산이 큰 시뮬레이터는 한 번의 입력에 50ms를 넘기지 않게 표본 수를 정하고 `MB.throttle`을 쓴다. 애니메이션은 `MB.loop`(화면에 보일 때만 돈다)로 하고 재생 버튼을 둔다.
- `sim-note`에는 "해볼 것"(구체적 조작 2–3개와 무엇이 보이는지)과 "모델"(가정·근사, 표본 수)을 적는다. **적어 둔 관찰은 실제로 그 조작에서 보이는지 확인한다.**

| 장 | slug | 접두사 | | 장 | slug | 접두사 |
|---|---|---|---|---|---|---|
| 01 확률 복습과 랜덤 벡터 | random-vectors | `rv` | | 10 가우시안 과정 | gaussian-process | `gp` |
| 02 다변량 가우시안 | gaussian-vectors | `gv` | | 11 브라운 운동 | brownian | `bm` |
| 03 랜덤 프로세스와 앙상블 | ensemble | `en` | | 12 포아송 과정 | poisson | `pp` |
| 04 정상성과 에르고딕성 | stationarity | `st` | | 13 재생과정 | renewal | `rn` |
| 05 자기상관과 교차상관 | autocorrelation | `ac` | | 14 마르코프 연쇄와 대기행렬 | queueing | `qu` |
| 06 전력스펙트럼밀도 | psd | `ps` | | 15 마팅게일 | martingale | `mg` |
| 07 LTI 시스템 복습 | lti | `lt` | | 16 정합·위너·칼만 필터 | filters | `ft` |
| 08 랜덤 신호의 LTI 통과 | lti-response | `lr` | | 17 비가우시안 신호 | non-gaussian | `ng` |
| 09 백색·유색·협대역 잡음 | noise | `ns` | | 18 비정상 신호와 시간–주파수 분석 | nonstationary | `nt` |
| | | | | 19 용어집 & 종합 퀴즈 | glossary | `gl` |

## 장별 설계

괄호 안 코드는 절 `id`(약속)다. 절을 더 두어도 되지만 적힌 id는 모두 있어야 한다. 모든 장은 `uses`, `summary`, `quiz`로 끝난다. 시뮬레이터는 최소 목록이다.

**01 확률 복습과 랜덤 벡터** — 물건: 여러 안테나(또는 센서 배열)의 동시 측정. 확률 변수·기댓값·분산을 "상자에서 뽑기"로 되살리기(`review`) / 결합 분포와 주변·조건부(`joint`) / 공분산과 상관 계수, 무상관과 독립의 차이(`covariance`) / 랜덤 벡터, 평균 벡터·공분산 행렬, 대칭·양의 준정부호(`random-vector`) / 선형 변환 Y = AX + b와 AΣAᵀ(`linear-transform`) / 고유벡터로 상관 제거(KLT/PCA)와 백색화(`whitening`) / 원하는 공분산 만들기: 촐레스키(`cholesky`) / 최소 평균제곱 선형 추정과 직교 원리(16장의 씨앗)(`lmmse`). 시뮬: 표본 구름과 공분산 타원 끌기, 무상관이지만 종속인 예(원 위의 점, X와 X²) 고르기, 행렬 A 끌기 ↔ 타원, 백색화 단계(회전 → 축척), 촐레스키로 색 입히기, 추정 직선 끌어 MSE 최소화. 링크: `../../probability/chapters/joint.html`, `../../linear/chapters/symmetric.html`, `../../linear/chapters/pca.html`.
**02 다변량 가우시안** — 물건: GPS 위치 오차 타원. 다변량 정규 밀도와 지수의 이차형식(`density`) / 등고선 타원과 마할라노비스 거리, 2차원에서 k-시그마 타원 안의 확률은 1 − e^{−k²/2}(1σ 39.3%, 2σ 86.5%, 3σ 98.9%)(`ellipse`) / 특성 함수와 선형 변환에 닫힘(`closure`) / 결합 가우시안이면 무상관 ⇔ 독립. 주변이 각각 가우시안인 것만으로는 부족한 반례 Y = ±X(`independence`) / 조건부 분포: 평균은 선형, 분산은 관측값과 무관(슈어 보수)(`conditional`) / 센서 융합: 두 측정의 정밀도 가중 평균(`fusion`) / 가우시안의 4차 적률(이세를리스/위크 공식) E[X₁X₂X₃X₄](`moments`) / 왜 가우시안이 자주 나오나: 중심극한정리(`clt`). 시뮬: ρ·σ 슬라이더와 밀도 히트맵, 확률 타원 안 점 세기, 반례 Y = SX의 산점도와 X + Y 히스토그램(0에 원자가 생겨 가우시안이 아님), 조건부 단면 끌기, 두 센서 융합, 합의 분포가 종 모양으로.
**03 랜덤 프로세스와 앙상블** — 물건: 오실로스코프에 찍힌 잡음은 매번 다르다. 결과 하나가 함수 하나: 상자 비유(`idea`) / 두 방향의 눈: 가로(한 경로의 시간 흐름)와 세로(한 시각의 앙상블)(`two-views`) / 분류: 이산·연속 시간 × 이산·연속 값(`types`) / 유한 차원 분포(`finite-dim`) / 평균 함수, 자기상관·자기공분산 함수 R(t₁,t₂) (`mean-autocorr`) / 랜덤 위상 사인파 전 과정 계산: m = 0, R = (A²/2)cos(2πf₀τ)(`random-phase`) / 랜덤 진폭·랜덤 직류, 랜덤 이진 신호(랜덤 전신 신호 e^{−2λ|τ|}) (`examples`) / 랜덤 워크: 평균 0, 분산이 n에 비례, R[m,n] = min(m,n)(`random-walk`) / 독립 증분과 정상 증분(11·12장의 씨앗)(`increments`). 시뮬: 상자에서 경로 뽑기 + 세로 단면 히스토그램(시각 끌기), 과정 종류 갤러리, t₁·t₂ 끌기 산점도 ↔ R(t₁,t₂), 랜덤 위상 사인 앙상블 평균, R(t₁,t₂) 히트맵 비교(정상 vs 랜덤 워크), 랜덤 워크 부채꼴.
**04 정상성과 에르고딕성** — 물건: 배터리·센서 잡음 규격서는 한 번의 긴 측정으로 만든다. 왜 그래도 되는가. 협의 정상(`strict`) / 광의 정상과 판정법(`wide`) / 협의 → 광의(2차 적률 유한), 반대는 아님, 가우시안이면 동치(`relation`) / 정상이 아닌 예: 추세, 분산 변화, 랜덤 워크, 진폭 변조. 랜덤 위상을 주면 정상이 되는 까닭(`nonstationary-examples`) / 주기 정상(`cyclo`) / 시간 평균과 에르고딕성, 두 평균이 같아지는 조건(`ergodic`) / 평균 에르고딕 정리: 시간 평균의 분산 = (1/T)∫_{−T}^{T}(1−|τ|/T)C(τ)dτ → 0, 상관 시간과 유효 표본 수(`mean-ergodic`) / 정상이지만 에르고딕이 아닌 예: 랜덤 직류 X(t) = A(`counterexample`) / 실무: 정상성 의심하기, 구간 나눠 비교(`practice`). 시뮬: 시간 이동 창으로 통계 비교, WSS 판정 놀이(과정 6종), 시간 평균 vs 앙상블 평균 수렴, 랜덤 직류에서 시간 평균이 경로마다 다름, 상관 시간과 유효 표본 수, 주기 정상 신호의 분산 물결.
**05 자기상관과 교차상관** — 물건: 레이더 거리 측정/GPS. "밀어서 곱하고 평균하기"(`idea`) / 성질: 짝함수, |R(τ)| ≤ R(0)(코시–슈바르츠), 양의 준정부호, 주기 성분은 주기로 남음, R(∞) = m²(혼합하는 경우)(`properties`) / 모양 읽기: 상관 시간(`correlation-time`) / 모형들: 지수 상관, 랜덤 이진파(비트 동기 랜덤일 때 삼각), AR(1), 이동 평균(`models`) / 표본 자기상관: 편향·비편향 추정, 지연이 클수록 부정확, 백색이면 ±1.96/√N 띠(`estimation`) / 교차상관의 정의와 성질(R_XY(τ) = R_YX(−τ))(`cross`) / 지연 추정: 레이더·초음파·음원 방향(`delay`) / 잡음에 묻힌 주기 찾기(`hidden-period`). 시뮬: 밀어서 곱하기 애니메이션, R(τ) 후보 중 불가능한 것 고르기, 상관 시간 ↔ 파형 거칠기, 표본 ACF의 N과 신뢰 띠, 레이더 지연 추정(SNR 슬라이더), 묻힌 사인 찾기.
**06 전력스펙트럼밀도** — 물건: 스펙트럼 분석기. 왜 랜덤 신호는 그냥 푸리에 변환하면 안 되나(에너지 무한, 매번 다른 결과)(`why`) / 유한 구간 정의 S(f) = lim E|X_T(f)|²/T(`definition`) / 위너–힌친 정리와 증명 스케치(`wiener-khinchin`) / 성질: 비음, 짝함수, 넓이 = 전력, 밴드 전력, 주기 성분은 델타(`properties`) / 변환 쌍 표: 백색, 지수 ↔ 로런츠 2a/(a²+(2πf)²), 삼각 ↔ sinc², 대역 제한 ↔ sinc, 사인파 ↔ 델타 두 개(`pairs`) / 이산 시간 PSD와 접힘(`discrete`) / 주기도표: 평균은 맞지만(점근 불편) 분산이 줄지 않음(표준편차 ≈ S)(`periodogram`) / 평균하기: 바틀렛·웰치, 창 함수, 누설, 분해능–분산 맞바꿈(`welch`) / 단위와 dB, 한쪽·양쪽 PSD의 2배(`units`). 시뮬: 대역 통과 필터 하나로 PSD를 재는 분석기, R(τ) ↔ S(f) 쌍 끌기, 주기도표에 N을 늘려도 거친 모습, 웰치 구간 길이 슬라이더, 창과 누설(가까운 두 음), 밴드 전력 적분 띠 끌기.
**07 LTI 시스템 복습** — 물건: 이퀄라이저/노이즈 캔슬링 이어폰의 필터. **결정적 신호만** 다루고 랜덤은 8장으로 넘긴다. 선형성·시불변성 판정(`definition`) / 임펄스 응답: 입력을 임펄스로 쪼개기(`impulse`) / 컨볼루션 그림으로 계산하기(`convolution`) / 복소 지수는 고유함수, 주파수 응답 H(f)(`frequency-response`) / 컨볼루션 정리(`convolution-theorem`) / 이상적 필터와 1차 RC 저역 통과 |H|² = 1/(1+(f/f_c)²), dB·−3 dB 대역(`filters`) / 이산 시간: 이동 평균(FIR), 1차 재귀(IIR), 차분 방정식(`discrete`) / 인과성·BIBO 안정(`stability`) / 파세발과 에너지 스펙트럼, |H|²가 다음 장의 주인공인 까닭(`energy`). 시뮬: LTI인가 아닌가 판정 상자, 임펄스 응답 겹쳐 쌓기, 컨볼루션 슬라이딩, 사인 넣어 크기·위상 재기, RC 보드 선도, 이동 평균 길이와 영점, 필터 극점 끌기. 링크: `../../ode/chapters/transfer.html`, `../../foundations/chapters/fourier.html`, `../../numerical/chapters/fft.html`.
**08 랜덤 신호의 LTI 통과** — 물건: 라디오 수신기. 파형이 아니라 통계를 통과시킨다는 발상(`idea`) / 출력 평균 m_Y = m_X H(0)(`mean`) / 출력 자기상관 두 단계 유도 R_YX = h*R_X, R_Y = R_YX * h(−τ)(`autocorrelation`) / WSS 입력 → WSS 출력, 결합 WSS(`wss-output`) / 출력 PSD S_Y = |H|²S_X와 전력(`psd`) / 백색잡음 통과, RC 필터: S_Y = (N₀/2)/(1+(2πfRC)²), R_Y = N₀/(4RC)e^{−|τ|/RC}, 전력 N₀/(4RC)(`white-rc`) / 잡음 등가 대역폭 B_N = ∫₀^∞|H|²df/|H|²max, RC는 1/(4RC) = (π/2)f_3dB(`noise-bandwidth`) / 이산 시간: 이동 평균과 AR(1)(`discrete`) / 교차 스펙트럼으로 시스템 알아내기 H = S_YX/S_X, 코히런스(`identification`) / 거꾸로 설계: 색 입히기와 백색화(`shaping`) / 가우시안은 가우시안으로, 과도 구간 주의(`gaussian-transient`). 시뮬: 필터 끌기 ↔ 파형·R·PSD 동기, 두 단계 컨볼루션, RC 이론 vs 측정, 등가 직사각형, 신호+잡음에 대역폭 고르기(SNR 최적), 시스템 식별, 색 입히기.
**09 백색·유색·협대역 잡음** — 물건: 휴대전화 수신 감도의 바닥 −174 dBm/Hz(T = 290 K의 kT). 백색잡음의 정의, 전력이 무한이라 이상화임(`white`) / 표본화한 백색잡음: 대역 제한 후 분산 N₀W, 간격 1/(2W)이면 무상관(`sampled`) / 열잡음 4kTR(한쪽 전압 PSD), 가용 전력 kTB, 산탄 잡음 2qI(한쪽)(`thermal`) / 유색 잡음: 1/f, 갈색, 분홍의 기울기 −10·−20 dB/dec(`colored`) / 대역 통과 잡음의 I·Q 표현 N(t) = N_I cos − N_Q sin, S_I = S_Q = S(f−f_c)+S(f+f_c) (|f|≤B/2)(`narrowband`) / 포락선은 레일리, 위상은 균등, 신호가 있으면 라이스(`envelope`) / SNR, 잡음 지수, 프리스 공식(`snr`) / 양자화 잡음 Δ²/12와 6.02b+1.76 dB(`quantization`) / 오경보와 문턱(레일리 꼬리 e^{−γ²/2σ²})(`threshold`). 시뮬: 백색잡음 대역폭과 상관, 온도·저항·대역 열잡음 계산기, 색깔별 소리와 PSD(클릭으로 재생), I/Q 평면 궤적 + 포락선, 레일리↔라이스 K 슬라이더, 수신기 잡음 사슬, 문턱과 오경보. 링크: `https://semi.euiyun.com/analog/chapters/noise.html`.
**10 가우시안 과정** — 물건: 일부만 측정하고 나머지를 오차 막대와 함께 그리는 지도(크리깅). 정의: 모든 유한 묶음이 가우시안(`definition`) / 평균 함수와 공분산 함수가 전부를 정한다(`specification`) / 공분산 함수와 매끄러움: 지수(거침), 제곱 지수(매끄러움), 마테른, 주기(`kernels`) / 표본 경로 만들기: 촐레스키(`sampling`) / 선형 연산에 닫힘, WSS면 협의 정상(`linear`) / 미분과 매끄러움: R″(0)(`derivative`) / 준위 통과율: 라이스 공식 ν₀⁺ = (1/2π)√(−R″(0)/R(0))(`level-crossing`) / 조건부 과정: 관측을 지나는 경로와 불확실성 띠(`regression`) / OU 과정(가우시안·정상·마르코프)(`ornstein-uhlenbeck`) / 주변만 가우시안인 과정은 가우시안 과정이 아님(`caution`). 시뮬: 커널·길이 척도와 경로, 공분산 행렬 히트맵 ↔ 경로, 점 찍어 회귀(끌기·추가), 준위 통과 세기 vs 라이스 공식, OU 평균 회귀, 가우시안 과정이 아닌 예. 링크: 2장, 8장, 11장.
**11 브라운 운동** — 물건: 물 위의 꽃가루 입자(1827년 로버트 브라운 관찰, 1905년 아인슈타인, 1923년 위너의 수학적 구성). **독자가 어려워한 장.** 랜덤 워크를 잘게 쪼개기: 걸음 Δt, 크기 √Δt여야 하는 까닭(`limit`) / 정의 네 가지: B(0)=0, 독립 증분, 정상 가우시안 증분, 연속 경로(`definition`) / 분포와 공분산 min(s,t) 계산(`covariance`) / √t 법칙과 부채꼴(`sqrt-t`) / 자기 닮음: 확대해도 거칠다(`scaling`) / 미분 불가능: ΔB/Δt의 표준편차 1/√Δt(`nowhere-differentiable`) / 이차 변동: 제곱합 → t(`quadratic-variation`) / 마르코프와 강한 마르코프(아이디어), 반사 원리 P(max ≥ a) = 2P(B(t) ≥ a)(`reflection`) / 최초 도달 시간: 언젠가는 확률 1로 닿지만 기댓값은 무한(`hitting-time`) / 드리프트와 확산, 확산 방정식 ∂p/∂t = (σ²/2)∂²p/∂x²(`diffusion`) / 기하 브라운 운동과 이토 보정 −σ²/2(아이디어)(`geometric`) / 형식적 미분은 백색잡음, 적분 잡음은 1/f²(`white-noise`) / 브라운 다리(`bridge`). 시뮬: 걸음 쪼개기(n 늘리기, √Δt vs Δt 크기 비교), 부채꼴 + 세로 단면, 확대경(자기 닮음), 이차 변동 수렴 vs 매끄러운 함수, 반사 원리 뒤집기 애니메이션, 도달 시간 분포와 두꺼운 꼬리, 기하 브라운 운동 평균 vs 중앙값, 2차원 입자. 링크: `../../probability/chapters/stochastic.html`, `../../ode/chapters/pde.html`, `https://science.euiyun.com/thermal-physics/`(로컬 `../science-books/thermal-physics/`에서 실제 경로 확인).
**12 포아송 과정** — 물건: 광센서의 광자 세기/콜센터. 베르누이를 잘게 쪼개기(`limit`) / 세 가지 동등한 정의(`definition`) / 도착 간격 지수분포와 무기억성(`interarrival`) / n번째 도착 시각: 얼랑 분포(`erlang`) / 합치기와 솎아 내기(독립!)(`merge-split`) / N(t) = n일 때 도착 시각은 균등 표본의 순서 통계량(`conditional`) / 평균·공분산 λmin(s,t), 정상 증분이지만 N(t) 자체는 비정상(`covariance`) / 비균질 포아송(`nonhomogeneous`) / 복합 포아송(평균 λtE[Y], 분산 λtE[Y²])(`compound`) / 산탄 잡음: 캠벨 정리(평균 λ∫h, 분산 λ∫h²)(`shot-noise`) / 포아송이 아닌 신호: 군집·규칙성, 분산/평균 비(`diagnostics`). 시뮬: 도착 비 + 계수 히스토그램, 간격 히스토그램 vs 지수, 무기억성 실험(이미 s만큼 기다렸다), 합치기·솎아 내기, 조건부 균등, 비균질(λ(t) 끌기), 산탄 잡음 파형, 분산/평균 비 진단.
**13 재생과정** — 물건: 부품이 고장 날 때마다 교체하는 장비. 정의: 간격이 iid면 무엇이든(포아송의 일반화)(`definition`) / A_n과 N(t)의 관계 {N(t) ≥ n} = {A_n ≤ t}(`counting`) / 재생 함수와 재생 방정식(`renewal-function`) / 강한 대수의 법칙 N(t)/t → 1/μ, 기본 재생 정리(`elementary`) / N(t)의 중심극한정리(분산 σ²t/μ³)(`clt`) / 블랙웰 정리(비격자)(`blackwell`) / 재생 보상 정리와 정비 주기 최적화(`reward`) / 나이·잔여 수명과 검사 역설: 평균 잔여 E[T²]/(2E[T]), 골라잡힌 간격의 평균 E[T²]/E[T](`inspection`) / 교대 재생과 가동률(`alternating`) / 지연 재생, 정상 재생(`delayed`) / 재생 구조로 대기행렬 보기(14장 연결)(`regenerative`). 표기: 간격 평균 μ = E[T](이 장 한정, 14장의 서비스율 μ와 다름을 밝힌다). 시뮬: 간격 분포(지수·균등·감마·결정적) 바꾸며 계단 경로, m(t) 추정 vs t/μ, 블랙웰 재생 밀도가 1/μ로, 예방 교체 주기 비용 곡선(와이블), 검사 역설 버스 정류장, 가동률 교대 재생. 링크: `../../probability/chapters/reliability-yield.html`.
**14 마르코프 연쇄와 대기행렬** — 물건: 1909년 얼랑의 전화 교환국. **독자가 어려워한 장.** 마르코프 연쇄는 줄 세우기에 필요한 만큼만: 전이 행렬, 정상 분포(`markov`) / 연속 시간 연쇄와 생성–소멸 과정, 균형 방정식(흐름 들어옴 = 나감)(`birth-death`) / 줄의 이름 켄들 표기 A/S/c(`kendall`) / 리틀의 법칙 L = λW, 그림 증명(넓이 두 번 세기)(`little`) / M/M/1: π_n = (1−ρ)ρⁿ, L = ρ/(1−ρ), W = 1/(μ−λ), W_q = ρ/(μ−λ)(`mm1`) / 왜 이용률 1 근처에서 폭발하나(`utilization`) / PASTA(`pasta`) / M/M/c와 줄 합치기, 얼랑 C(`mmc`) / 유한 용량 M/M/1/K, 얼랑 B(손실)(`finite`) / M/G/1과 폴라체크–힌친: W_q = λE[S²]/(2(1−ρ)), 잔여 서비스 시간으로 유도(13장 검사 역설)(`mg1`) / G/G/1 킹먼 근사 W_q ≈ (ρ/(1−ρ))((c_a²+c_s²)/2)E[S](`kingman`) / 버크 정리와 대기망 맛보기(`networks`). 시뮬: 줄 애니메이션(손님이 오고 나감) + L(t) 계단, 생성–소멸 흐름 균형, 리틀의 법칙 넓이, ρ 슬라이더 폭발 곡선 + 시뮬, 창구 하나의 빠른 서버 vs 여러 서버 vs 줄 따로, M/G/1 변동 계수 비교(결정적·지수·초지수), 얼랑 B/C 계산기, 킹먼. 링크: `../../probability/chapters/stochastic.html`, `https://computing.euiyun.com/`의 OSBook(로컬 `../computing-books/os/chapters/perf.html`에서 주소 확인).
**15 마팅게일** — 물건: 임상시험을 도중에 멈춰도 되는가/공정한 도박. 측도론 없이. 조건부 기댓값 E[Y|X]는 확률 변수이고 최선의 예측(`conditional-expectation`) / 정보 𝓕_n = 지금까지 본 것(`information`) / 정의와 예: 랜덤 워크, S_n² − n, 곱 마팅게일, 폴리아 항아리, 우도비(`definition`,`examples`) / 우마팅게일·열마팅게일(`sub-super`) / 배팅 전략은 공정함을 못 바꾼다(마팅게일 변환)(`strategy`) / 정지 시간: 미래를 보지 않는 멈춤 규칙(`stopping-time`) / 선택 정지 정리와 조건(유계 시간, 또는 유계 증분+E[τ]<∞ 등)(`optional-stopping`) / 도박꾼의 파산: 확률 a/(a+b), 기대 시간 ab(`ruin`) / 두 배 걸기의 함정: 조건이 깨질 때(`doubling`) / 치우친 랜덤 워크와 지수 마팅게일(`exponential`) / 왈드 등식과 순차 확률비 검정(`sprt`) / 둡 부등식과 수렴 정리(폴리아 항아리)(`convergence`) / 브라운 운동의 마팅게일(B, B²−t, exp(σB−σ²t/2))(`brownian`). 시뮬: 조건부 기댓값 = 나무의 평균, 베팅 전략 만들기 vs 평균 0, 정지 규칙 고르기(합법/반칙), 파산 확률·시간 vs 이론, 두 배 걸기 자본 한도, 폴리아 항아리 극한이 매번 다름, SPRT 경계.
**16 정합·위너·칼만 필터** — 물건: 소행성·레이더 메아리와 아폴로 항법. 세 필터의 질문 비교: 있나? 어떤 모양이었나? 지금 어디인가?(`overview`) / 정합 필터 유도(코시–슈바르츠), h(t) = s(T−t), 최대 SNR 2E/N₀(`matched`) / 상관기와 펄스 압축(`correlator`) / 비트 오류율: 대척 신호 Q(√(2E_b/N₀)), 직교 Q(√(E_b/N₀))(`ber`) / 평균제곱 오차와 직교 원리(`orthogonality`) / 비인과 위너 필터 H = S_s/(S_s+S_n)(신호와 잡음 무상관)(`wiener`) / FIR 위너–호프 방정식(`wiener-hopf`) / 적응: LMS 한 단계 맛보기(`lms`) / 칼만 필터: 1차원에서 예측–수정, 이득의 뜻(정밀도 가중 = 2장 융합)(`kalman-scalar`) / 벡터 칼만: 위치–속도 추적(`kalman`) / 정상 상태에서 칼만 = 인과 위너, 모형이 틀리면(`compare`). 시뮬: 펄스 찾기(SNR), 필터 모양 바꿔 출력 SNR 비교, BER 곡선 + 몬테카를로, 위너 이득 곡선과 복원, 위너–호프 차수, 칼만 1D(Q·R 슬라이더), 2D 추적(마우스로 경로), 비교.
**17 비가우시안 신호** — 물건: 전력선·수중 음향의 딱딱거리는 임펄스 잡음, 또는 기계 베어링 고장 진단. **비가우시안과 비정상은 다르다**를 첫머리에서 분명히. 가우시안이 아닌 신호의 모습(`what`) / 분포로 판정: 히스토그램, Q–Q 그림, 왜도·첨도(라플라스 3, 균등 −1.2, 사인파 −1.5, 정규 0)(`moments`) / 백색이라고 독립은 아니다: 무상관 비가우시안(`white-not-independent`) / 두꺼운 꼬리: 라플라스, 스튜던트 t, 알파 안정(코시는 평균 없음), 미들턴/가우시안 혼합 모형(`heavy-tails`) / 고차 통계: 큐뮬런트, 가우시안은 3차 이상 0(`cumulants`) / PSD가 못 보는 것: 바이스펙트럼과 위상 결합(`bispectrum`) / 비선형 통과: 제곱기, 리미터가 만드는 비가우시안, 선형 필터를 지나면 가우시안에 가까워짐(`nonlinear`) / 강인한 처리: 중앙값 필터, 클리핑, 라플라스 잡음의 최적 검출기(`robust`) / 독립 성분 분석: 가우시안이면 불가능한 까닭(`ica`). 시뮬: 분포 고르기 + 파형·히스토그램·Q–Q, 첨도 추정의 불안정, 임펄스 잡음 BER(선형 vs 클리핑), 중앙값 vs 이동 평균, 같은 PSD 다른 신호(위상 무작위화), 바이스펙트럼 위상 결합, ICA 회전 끌기.
**18 비정상 신호와 시간–주파수 분석** — 물건: 말소리·심전도·지진. 비정상의 종류: 평균, 분산, 스펙트럼, 주기 정상(`kinds`) / 추세와 단위근: 차분·추세 제거, 랜덤 워크의 가짜 상관(`trend`) / 국소 정상과 창(`local`) / 단시간 푸리에 변환과 스펙트로그램(`stft`) / 시간–주파수 불확정성 Δt·Δf ≥ 1/(4π)(표준편차 기준)(`uncertainty`) / 처프와 순간 주파수(`chirp`) / 웨이블릿 맛보기: 주파수마다 다른 창(`wavelet`) / 진화 스펙트럼·분산 변화 모형(변조 백색)(`evolutionary`) / 변화점 검출 CUSUM(`changepoint`) / 적응 추적: 지수 가중 평균·칼만(16장)(`tracking`) / 비정상 vs 비가우시안 구별표(17장)(`versus`). 시뮬: 종류 갤러리 + 이동 통계, 전체 PSD가 숨기는 것(순서 바꾼 두 음), 스펙트로그램 창 길이, 불확정성 상자, 웨이블릿 vs STFT, 가짜 상관(독립 랜덤 워크 두 개), CUSUM 문턱, 추적 망각 계수. 링크: `https://computing.euiyun.com/stat/chapters/timeseries.html`(주소 확인).
**19 용어집 & 종합 퀴즈** — 과정 한눈표(정상·독립 증분·가우시안·마르코프·마팅게일 여부), 과정 고르기 도우미, R ↔ S 변환 쌍표, LTI 공식표, 대기행렬 공식 계산표, 용어 검색, 전 범위 종합 퀴즈(장마다 2문항).

## head 템플릿

```html
<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="../favicon.svg" type="image/svg+xml">
<title>검색어처럼 쓴 제목: 핵심어·핵심어·핵심어 · RandomBook</title>
<meta name="description" content="한 문장 설명(120자 안팎)">
<link rel="stylesheet" href="../css/style.css">
<script src="../js/common.js"></script>
<script src="../js/random.js"></script>
<style> /* 이 장 전용 스타일(최소한, 접두사 붙이기) */ </style>
<!-- Cloudflare Web Analytics -->
<!-- End Cloudflare Web Analytics -->
<link rel="stylesheet" href="../../shared/css/book-shell.css">
<script defer src="../../shared/js/book-shell.js" data-book="random"></script>
</head>
<body data-chapter="lti-response">
<main class="chapter">
  <header class="chapter-hero">
    <div class="eyebrow">Chapter 08</div>
    <h1 data-no-glossary>랜덤 신호의 LTI 통과</h1>
    <p class="definition"><dfn>…</dfn><span class="en">(…)</span>란 …</p>
    <p class="lead">…</p>
    <ul class="objectives"><li>…</li></ul>
    <div class="origin"><div class="o-head"><small>이 수식이 없었다면</small><b>…</b></div><div class="o-body"><p>…</p><div class="o-chain"><span>…</span><i>→</i><span class="tool">…</span><i>→</i><span>…</span></div></div></div>
  </header>
  <section id="…"><h2>…</h2> … </section>
  <section id="uses"><h2>이 도구가 쓰이는 곳</h2><div class="uses">…</div></section>
  <section class="keypoints" id="summary"><h2>핵심 정리</h2><ol><li>…</li></ol></section>
  <section class="quiz-sec" id="quiz"><h2>확인 퀴즈</h2><div class="quiz"> … </div></section>
</main>
<script> /* 시뮬레이터마다 (function(){ ... })(); */ </script>
</body>
</html>
```

소스에는 `<title>`과 `<meta name="description">`(한 줄)만 쓴다. canonical·Open Graph 태그와 수식 렌더링은 `tools/build.mjs`가 맡는다. 다음을 어기면 `npm test`나 빌드가 실패한다.

- canonical·`og:` 태그, KaTeX `<link>`/`<script>`를 소스에 넣지 않는다.
- **스크립트가 수식을 DOM에 넣지 않는다.** 인라인 `<script>` 안에 `\(`·`\[`·`$$`가 있으면 실패한다. 시뮬레이터의 식 출력은 HTML(`<sup>`, `<sub>`, `·`, `−`, `√`, `∫`)로 만든다. `MB.tex`는 쓰지 않는다. `sim-note`와 컨트롤 라벨도 HTML 문자로 쓴다.
- 수식 안에서 `<` 바로 뒤에 글자가 오면 브라우저가 태그로 읽는다. `a<b` 대신 `a \lt b`.
- 수식 안의 HTML 엔티티는 `&amp; &lt; &gt; &nbsp; &middot; &times; &minus;`와 숫자 엔티티만 쓴다. 정렬 `&`는 `&amp;`로 쓴다.

## 검사

```bash
npm test                                  # 메타데이터·링크·수식(KaTeX 문법)·RP 계산 검사
npm run build                             # .book-dist/ 생성(수식 미리 렌더링)
node tools/browser-check.cjs random       # (Playwright) 콘솔 오류·가로 넘침 검사
```
