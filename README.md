<div align="center">

# 🖥️ kkn-board-web

**kkn-board 게시판의 프론트엔드** · React 화면을 nginx로 서빙하고 `/api`는 백엔드로 전달

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![React Router](https://img.shields.io/badge/React_Router-6-CA4245?logo=reactrouter&logoColor=white)
![nginx](https://img.shields.io/badge/nginx-1.27-009639?logo=nginx&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![Kubernetes](https://img.shields.io/badge/Kubernetes-kustomize-326CE5?logo=kubernetes&logoColor=white)
![AWS](https://img.shields.io/badge/AWS-EKS_+_Gateway_API-FF9900?logo=amazonwebservices&logoColor=white)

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

```mermaid
flowchart LR
    U(["🌐 브라우저"]) --> NG["⚛️ kkn-board-web<br/>nginx"]
    NG -- "/ 화면" --> U
    NG -- "/api/*" --> API["🍃 kkn-board-api<br/>Spring Boot"]
    API --> DB[("🐬 MySQL")]

    classDef web fill:#E6F1FB,stroke:#185FA5,color:#0C447C
    classDef api fill:#E1F5EE,stroke:#0F6E56,color:#085041
    classDef db fill:#FAEEDA,stroke:#854F0B,color:#633806
    class NG web
    class API api
    class DB db
```

React는 API를 **상대경로** `/api/board` 로 부릅니다. 누가 백엔드로 넘겨주는지만 환경마다 다릅니다.

| 실행 환경 | `/api` 전달 | 상태 |
|---|---|---|
| 💻 `npm start` | `package.json` proxy → `localhost:8080` | ⚙️ 설정 완료 |
| 🐳 Docker Compose | nginx `BACKEND_URL` → `kkn-board-api:8080` | ✅ **동작 확인** |
| ☸️ 로컬 Kubernetes | nginx `BACKEND_URL` | 📝 파일만 작성 |
| ☁️ AWS EKS | ALB(Gateway API)가 직접 라우팅 | 📝 파일만 작성 |

---

## 🏗️ 환경별 구조

### 🐳 로컬 Docker Compose ✅

```mermaid
flowchart LR
    U(["💻 localhost:3000"]) --> WEB["⚛️ kkn-board-web<br/>이 레포 compose"]
    WEB -- "공유 네트워크 kkn-board-net" --> API["🍃 kkn-board-api<br/>백엔드 레포 compose"]
    API --> DB[("🐬 kkn-board-db")]

    classDef web fill:#E6F1FB,stroke:#185FA5,color:#0C447C
    classDef api fill:#E1F5EE,stroke:#0F6E56,color:#085041
    classDef db fill:#FAEEDA,stroke:#854F0B,color:#633806
    class WEB web
    class API api
    class DB db
```

> 백엔드 compose를 **먼저** 띄워야 `kkn-board-net` 네트워크와 `kkn-board-api`가 생깁니다.

### ☁️ AWS EKS 라우팅 📝

```mermaid
flowchart LR
    NET(["🌐 인터넷"]) --> ALB["🚪 ALB<br/>Gateway: kkn-board-gateway"]
    ALB -- "HTTPRoute /<br/>이 레포" --> WEB["⚛️ kkn-board-web<br/>Pod ×2"]
    ALB -- "HTTPRoute /api<br/>백엔드 레포" --> API["🍃 kkn-board-api<br/>Pod ×2"]

    classDef web fill:#E6F1FB,stroke:#185FA5,color:#0C447C
    classDef api fill:#E1F5EE,stroke:#0F6E56,color:#085041
    classDef aws fill:#F1EFE8,stroke:#5F5E5A,color:#2C2C2A
    class WEB web
    class API api
    class ALB,NET aws
```

`/` 라우트는 이 레포가, `/api` 라우트와 Gateway(ALB)는 백엔드 레포가 관리합니다.

---

## 📂 파일별 책임

화살표 = **"이 파일이 저 파일을 불러서 쓴다"**

```mermaid
flowchart LR
    subgraph APP["① 앱 · 로컬 Docker"]
        DC["docker-compose.yml"] --> DF["Dockerfile"]
        DF --> SRC["src/ · package.json"]
        DF --> NG["nginx.conf.template"]
        SRC --> BS["service/BoardService.js<br/>/api 호출"]
    end

    subgraph K8S["② 쿠버네티스"]
        DEP["eks/deploy.sh"] --> EKZ["eks/kustomization.yaml"]
        EKZ --> KZ["kustomization.yaml"]
        EKZ --> HR["eks/httproute.yaml"]
        KZ --> WY["30-kkn-board-web.yaml"]
    end

    DEP --> DF
    HR -. "parentRef" .-> GW["백엔드 레포<br/>30-gateway.yaml"]
    NG -. "BACKEND_URL" .-> API["백엔드 Service<br/>kkn-board-api:8080"]

    classDef web fill:#E6F1FB,stroke:#185FA5,color:#0C447C
    classDef ext fill:#F1EFE8,stroke:#5F5E5A,color:#2C2C2A
    class DC,DF,SRC,NG,BS,DEP,EKZ,KZ,HR,WY web
    class GW,API ext
```

<details>
<summary><b>📋 파일별 상세 표 펼치기</b></summary>

| 파일 | 책임 | 언제 |
|---|---|---|
| `Dockerfile` | `npm run build` 결과를 nginx 이미지 `kkn-board-web`으로 | Compose · K8s · EKS |
| `nginx.conf.template` | 정적 서빙 · 새로고침 대응 · `/api` → `BACKEND_URL` | Compose · 로컬 K8s |
| `src/service/BoardService.js` | 게시판 API를 상대경로 `/api/...`로 호출 | 항상 |
| `package.json` (`proxy`) | `npm start` 때 `/api` → `localhost:8080` | 개발 |
| `docker-compose.yml` | 프론트 컨테이너(3000→80), `kkn-board-net` 연결 | 로컬 Docker |
| `k8s/30-kkn-board-web.yaml` | Deployment ×2 · Service(NodePort 30080) | K8s · EKS |
| `k8s/eks/kustomization.yaml` | ECR 이미지 · ClusterIP 변경 · 라우트 추가 | EKS |
| `k8s/eks/httproute.yaml` | `/` → 프론트 Service | EKS |
| `k8s/eks/deploy.sh` | 빌드 → ECR 푸시 → EKS 적용 · 접속 주소 출력 | EKS |
| `.vscode/` | `npm start` · Chrome 디버그 · 태스크 버튼 | 개발 |

</details>

---

## 🚀 빠른 시작

```bash
# 백엔드(kkn-board-api)에서 먼저: docker compose up -d --build
docker compose up -d --build
open http://localhost:3000
```

개발 서버: `npm install` → `npm start` (백엔드가 8080에서 실행 중이어야 함)

---

## 🗺️ 세팅 계획

- [x] Docker + nginx 이미지, 로컬 Compose 실행
- [ ] 로컬 Kubernetes 배포 검증
- [ ] 화면 버그 수정 (게시판 타입 기본값 · 생성일 표시)
- [ ] GitHub Actions로 이미지 빌드 → ECR 푸시
- [ ] AWS EKS + Gateway API 배포 *(파일 작성 완료)*
- [ ] 정적 파일을 S3 + CloudFront로 서빙하는 구성 검토

전체 아키텍처 · 상세 로드맵은 [백엔드 README](https://github.com/KyunyeonKim/kkn-board-api)를 참고하세요.
