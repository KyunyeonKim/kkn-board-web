<div align="center">

# 🖥️ kkn-board-web

**kkn-board 게시판의 프론트엔드** · React 정적 화면 · 서버 없이 S3 + CloudFront로 배포

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![React Router](https://img.shields.io/badge/React_Router-6-CA4245?logo=reactrouter&logoColor=white)
![Amazon S3](https://img.shields.io/badge/Amazon_S3-정적_호스팅-569A31?logo=amazons3&logoColor=white)
![CloudFront](https://img.shields.io/badge/CloudFront-CDN_·_WAF-8C4FFF?logo=amazonwebservices&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-OIDC_배포-2088FF?logo=githubactions&logoColor=white)

[백엔드 레포 kkn-board-api (전체 아키텍처)](https://github.com/KyunyeonKim/kkn-board-api) · [작업 기록 WORK_LOG](WORK_LOG.md) · [📚 공부 자료](https://github.com/KyunyeonKim/kkn-board-api/blob/main/docs/STUDY.md)

</div>

---

## 📑 목차
1. [동작 방식](#-동작-방식)
2. [환경별 구조](#-환경별-구조)
3. [파일별 책임](#-파일별-책임)
4. [빠른 시작](#-빠른-시작)
5. [세팅 계획](#-세팅-계획)

---

## 👀 동작 방식

React는 `npm run build`로 만든 **정적 파일(HTML·JS·CSS)**일 뿐이라 별도 웹서버(nginx)를 두지 않습니다.
API는 **상대경로** `/api/board` 로 부르고, 누가 Spring으로 넘겨주는지만 환경마다 다릅니다.

| 실행 환경 | 화면 파일 | `/api` 전달 | 상태 |
|---|---|---|---|
| 💻 로컬 개발 | `npm start` 개발 서버 | `package.json` proxy → `localhost:8080` | ✅ |
| ☁️ 운영 AWS | **S3** | **CloudFront** `/api/*` → 내부 ALB(Gateway) → Spring | 📝 파일만 작성 |

---

## 🏗️ 환경별 구조

### 💻 로컬 개발 ✅

```mermaid
flowchart LR
    U(["💻 localhost:3000"]) --> DEV["⚛️ npm start<br/>React 개발 서버"]
    DEV -- "proxy /api" --> API["🍃 kkn-board-api<br/>localhost:8080<br/>백엔드 레포 docker compose"]
    API --> DB[("🐬 MySQL")]

    classDef web fill:#E6F1FB,stroke:#185FA5,color:#0C447C
    classDef api fill:#E1F5EE,stroke:#0F6E56,color:#085041
    classDef db fill:#FAEEDA,stroke:#854F0B,color:#633806
    classDef aws fill:#F1EFE8,stroke:#5F5E5A,color:#2C2C2A
    class DEV web
    class API api
    class DB db
    class U aws
```

> 백엔드 레포에서 `docker compose up -d --build` 로 Spring + DB를 먼저 띄우세요.

### ☁️ 운영 AWS — S3 + CloudFront 📝

```mermaid
flowchart LR
    NET(["🌐 인터넷"]) --> CF["🌍 CloudFront + WAF<br/>도메인 · HTTPS"]
    CF -- "/* 화면" --> S3[("🪣 S3 비공개 버킷<br/>React 빌드 파일")]
    CF -- "/api/* · VPC origin" --> ALB["🚪 내부 ALB<br/>백엔드 Gateway"]
    ALB --> API["🍃 kkn-board-api<br/>EKS Pod ×2"]
    FN["⚙️ CloudFront Function<br/>/read-board/1 → index.html"] -.-> CF

    classDef web fill:#E6F1FB,stroke:#185FA5,color:#0C447C
    classDef api fill:#E1F5EE,stroke:#0F6E56,color:#085041
    classDef aws fill:#F1EFE8,stroke:#5F5E5A,color:#2C2C2A
    class S3,FN web
    class API api
    class CF,ALB,NET aws
```

| 경로 | 보내는 곳 | 캐시 |
|---|---|---|
| `/*` | S3 (OAC로 CloudFront만 접근) | O · `static/`은 1년, `index.html`은 매번 확인 |
| `/api/*` | 백엔드 **내부** ALB (Kubernetes Gateway, VPC origin) | X · 모든 메서드 전달 |
| `/read-board/1` 같은 화면 경로 | CloudFront Function이 `/index.html`로 바꿔서 S3 | 새로고침해도 404 안 남 |

---

## 📂 파일별 책임

화살표 = **"이 파일이 저 파일을 불러서 쓴다"**

```mermaid
flowchart LR
    subgraph APP["① 앱 · 로컬 개발"]
        PKG["package.json<br/>scripts · proxy"] --> SRC["src/"]
        SRC --> BS["service/BoardService.js<br/>/api 상대경로 호출"]
    end

    subgraph AWSF["② 배포"]
        GA["deploy.yml<br/>GitHub Actions · OIDC"] --> DP["aws/deploy.sh"]
        DP --> BUILD["npm run build"]
        DP --> S3X["S3 업로드 · 캐시 갱신"]
        CIW["ci.yml<br/>PR 빌드 확인"]
    end

    BUILD --> PKG
    S3X -. "S3 · CloudFront는" .-> TF["백엔드 레포<br/>infra/terraform/frontend.tf"]

    classDef web fill:#E6F1FB,stroke:#185FA5,color:#0C447C
    classDef ext fill:#F1EFE8,stroke:#5F5E5A,color:#2C2C2A
    class PKG,SRC,BS,GA,DP,BUILD,S3X,CIW web
    class TF ext
```

<details>
<summary><b>📋 파일별 상세 표 펼치기</b></summary>

| 파일 | 책임 | 언제 |
|---|---|---|
| `src/service/BoardService.js` | 게시판 API를 상대경로 `/api/...`로 호출 | 항상 |
| `package.json` (`proxy`) | `npm start` 때 `/api` → `localhost:8080` | 로컬 개발 |
| `aws/deploy.sh` | 빌드 → S3 업로드 → CloudFront 캐시 갱신 (값은 환경변수) | GitHub Actions · 수동 |
| `.github/workflows/deploy.yml` | `main` 푸시 시 OIDC로 AWS 접속해 `aws/deploy.sh` 실행 | main 푸시 |
| `.github/workflows/ci.yml` | PR마다 빌드 확인 | PR |
| `.vscode/` | `npm start` · Chrome 디버그 · 수동 배포 태스크 | 개발 |
| (백엔드 레포) `infra/terraform/frontend.tf` · `waf.tf` | S3 · CloudFront · VPC origin · WAF · 도메인 | 운영 구축 |

</details>

---

## 🚀 빠른 시작

```bash
# 로컬: 백엔드(kkn-board-api)에서 먼저 docker compose up -d --build
npm install
npm start          # → http://localhost:3000
```

**운영 배포는 자동입니다.** `main`에 화면 코드가 머지되면 GitHub Actions(`deploy.yml`)가 빌드 → S3 업로드 → CloudFront 캐시 갱신까지 합니다.
- AWS 인증: **OIDC** (GitHub에 AWS 키 저장 안 함)
- 필요한 레포 Variables: `AWS_ROLE_ARN`, `S3_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID` — 백엔드 레포 `infra/terraform`의 `terraform output github_variables` 값
- S3 · CloudFront · WAF 자체는 백엔드 레포 `infra/terraform`이 만듭니다.

---

## 🗺️ 세팅 계획

- [x] 로컬 개발 서버 + 백엔드 연결 (`/api` 상대경로 + proxy)
- [x] nginx 제거 → AWS는 S3 + CloudFront로 정적 배포
- [x] GitHub Actions(OIDC) 자동 배포 · CloudFront WAF · 내부 ALB 연결 *(파일 작성, 미실행)*
- [ ] 화면 버그 수정 (게시판 타입 기본값 · 생성일 표시)
- [ ] 실제 구축 후 레포 Variables 등록 → 첫 자동 배포

전체 아키텍처 · 상세 로드맵은 [백엔드 README](https://github.com/KyunyeonKim/kkn-board-api)를 참고하세요.
