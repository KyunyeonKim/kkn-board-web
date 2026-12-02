<div align="center">

# 🖥️ kkn-board-web

**kkn-board 게시판의 프론트엔드** · React 정적 화면 · 서버 없이 S3 + CloudFront로 배포

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![React Router](https://img.shields.io/badge/React_Router-6-CA4245?logo=reactrouter&logoColor=white)
![Amazon S3](https://img.shields.io/badge/Amazon_S3-정적_호스팅-569A31?logo=amazons3&logoColor=white)
![CloudFront](https://img.shields.io/badge/CloudFront-CDN_+_/api_라우팅-8C4FFF?logo=amazonwebservices&logoColor=white)

[백엔드 레포 kkn-board-api (전체 아키텍처)](https://github.com/KyunyeonKim/kkn-board-api) · [작업 기록 WORK_LOG](WORK_LOG.md)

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
| ☁️ AWS | **S3** | **CloudFront** `/api/*` → ALB(Gateway) → Spring | 📝 파일만 작성 |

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

### ☁️ AWS — S3 + CloudFront 📝

```mermaid
flowchart LR
    NET(["🌐 인터넷"]) --> CF["🌍 CloudFront<br/>https://xxxx.cloudfront.net"]
    CF -- "/* 화면" --> S3[("🪣 S3 비공개 버킷<br/>React 빌드 파일")]
    CF -- "/api/*" --> ALB["🚪 ALB<br/>백엔드 Gateway"]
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
| `/api/*` | 백엔드 ALB (Kubernetes Gateway) | X · 모든 메서드 전달 |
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

    subgraph AWSF["② AWS 배포"]
        CR["aws/create-frontend.sh"] --> CFY["aws/cloudfront.yaml<br/>S3 · CloudFront · Function"]
        DP["aws/deploy.sh"] --> BUILD["npm run build"]
        DP --> CFY
        DEL["aws/delete-frontend.sh"]
    end

    BUILD --> PKG
    CR -. "ALB 주소 조회" .-> GW["백엔드 레포<br/>Gateway kkn-board-gateway"]
    CFY -. "/api/* origin" .-> GW

    classDef web fill:#E6F1FB,stroke:#185FA5,color:#0C447C
    classDef ext fill:#F1EFE8,stroke:#5F5E5A,color:#2C2C2A
    class PKG,SRC,BS,CR,CFY,DP,BUILD,DEL web
    class GW ext
```

<details>
<summary><b>📋 파일별 상세 표 펼치기</b></summary>

| 파일 | 책임 | 언제 |
|---|---|---|
| `src/service/BoardService.js` | 게시판 API를 상대경로 `/api/...`로 호출 | 항상 |
| `package.json` (`proxy`) | `npm start` 때 `/api` → `localhost:8080` | 로컬 개발 |
| `aws/cloudfront.yaml` | S3 비공개 버킷, CloudFront(`/*`→S3, `/api/*`→ALB), SPA 경로 Function | AWS |
| `aws/create-frontend.sh` | 백엔드 Gateway 주소를 찾아 위 템플릿으로 스택 생성 | AWS 최초 1회 |
| `aws/deploy.sh` | 빌드 → S3 업로드 → CloudFront 캐시 갱신, 접속 주소 출력 | 화면 바뀔 때마다 |
| `aws/delete-frontend.sh` | 버킷 비우고 스택 삭제 | 다 쓰고 나서 |
| `.vscode/` | `npm start` · Chrome 디버그 · AWS 배포 태스크 버튼 | 개발 |

</details>

---

## 🚀 빠른 시작

```bash
# 로컬: 백엔드(kkn-board-api)에서 먼저 docker compose up -d --build
npm install
npm start          # → http://localhost:3000
```

```bash
# AWS: 백엔드의 aws/create-cluster.sh, k8s/eks/deploy.sh 를 먼저 실행한 뒤
./aws/create-frontend.sh   # S3 + CloudFront 생성 (최초 1회, 5~15분)
./aws/deploy.sh            # 빌드 → 업로드 → 접속 주소 출력
./aws/delete-frontend.sh   # 다 쓰면 삭제
```

---

## 🗺️ 세팅 계획

- [x] 로컬 개발 서버 + 백엔드 연결 (`/api` 상대경로 + proxy)
- [x] nginx 제거 → AWS는 S3 + CloudFront로 정적 배포 *(파일 작성 완료)*
- [ ] 화면 버그 수정 (게시판 타입 기본값 · 생성일 표시)
- [ ] GitHub Actions로 `main` 푸시 시 자동 `aws/deploy.sh`
- [ ] 도메인 + ACM 인증서 연결

전체 아키텍처 · 상세 로드맵은 [백엔드 README](https://github.com/KyunyeonKim/kkn-board-api)를 참고하세요.
