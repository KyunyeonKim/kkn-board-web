# kkn-board-web

kkn-board 게시판의 **프론트엔드**입니다. React로 만든 게시판 화면을 nginx로 서빙하고,
`/api` 요청은 백엔드(kkn-board-api)로 전달합니다.

- 백엔드 레포 (아키텍처·로드맵 전체): [kkn-board-api (ReactCrud)](https://github.com/KyunyeonKim/kkn-board-api)
- 작업 기록: [WORK_LOG.md](WORK_LOG.md)

## 기술 스택
| 구분 | 사용 기술 |
|---|---|
| 프론트 | React 18, React Router 6, axios, Bootstrap 5 |
| 서빙 | nginx 1.27 (정적 파일 + `/api` 프록시) |
| 컨테이너 | Docker (Node 20으로 빌드 → nginx 이미지) |
| 배포 | Kubernetes (kustomize), AWS EKS + Gateway API HTTPRoute |

## 동작 방식 (구조도)

### 요청 흐름

```mermaid
flowchart LR
    B["브라우저"] --> W["kkn-board-web<br/>React 빌드 + nginx"]
    W -- "/ 화면" --> B
    W -- "/api/*" --> A["kkn-board-api<br/>Spring Boot :8080"]
    A --> D[("kkn-board-db<br/>MySQL 8")]
```

| 환경 | `/api` 를 백엔드로 넘기는 주체 |
|---|---|
| VS Code (`npm start`) | `package.json` 의 `proxy` → `localhost:8080` |
| Docker Compose / 로컬 K8s | nginx `BACKEND_URL` → `http://kkn-board-api:8080` |
| AWS EKS | ALB(Gateway API)의 HTTPRoute가 직접 라우팅 |


### 로컬 Docker Compose ✅

두 레포가 각자 compose를 갖고, 공유 네트워크 `kkn-board-net`으로 연결됩니다.

```mermaid
flowchart TB
    U["내 맥 브라우저"]

    subgraph WEB_C["compose: kkn-board-web (프론트 레포)"]
        WEB["kkn-board-web 컨테이너<br/>nginx :80"]
    end

    subgraph API_C["compose: kkn-board-api (백엔드 레포)"]
        API["kkn-board-api 컨테이너<br/>Spring :8080"]
        DB[("kkn-board-db 컨테이너<br/>MySQL :3306")]
        VOL[["볼륨 mysql-data"]]
    end

    ENVF[".env 파일<br/>(Git 제외)"]

    U -- "localhost:3000" --> WEB
    U -. "localhost:8080 직접 호출" .-> API
    U -. "localhost:3307 DB 접속" .-> DB
    WEB -- "kkn-board-net<br/>http://kkn-board-api:8080" --> API
    API -- "jdbc:mysql://kkn-board-db:3306/boarddb" --> DB
    DB --- VOL
    ENVF -. "비밀번호 주입" .-> API
    ENVF -. "비밀번호 주입" .-> DB
```

| 컨테이너 | 이미지 | 맥에서 접속 |
|---|---|---|
| kkn-board-web | `kkn-board-web:1.0` (Node 20 빌드 → nginx 1.27) | http://localhost:3000 |
| kkn-board-api | `kkn-board-api:1.0` (Maven 빌드 → JRE 11) | http://localhost:8080 |
| kkn-board-db | `mysql:8.0` | localhost:3307 |

실행 순서는 백엔드 compose를 먼저 띄워야 합니다. 그래야 네트워크와 `kkn-board-api`가 생깁니다.


### AWS EKS에서의 라우팅 📝
```mermaid
flowchart LR
    NET["인터넷"] --> ALB["ALB<br/>Gateway kkn-board-gateway"]
    ALB -- "PathPrefix /" --> WEB["kkn-board-web Pod ×2<br/>이 레포의 HTTPRoute"]
    ALB -- "PathPrefix /api" --> API["kkn-board-api Pod ×2<br/>백엔드 레포의 HTTPRoute"]
```
`/` 라우트(`k8s/eks/httproute.yaml`)는 이 레포가, `/api` 라우트와 Gateway는 백엔드 레포가 관리합니다.

### 파일별 책임 — 어떤 파일이 무엇을 담당하나

화살표는 **"이 파일이 저 파일을 불러서 쓴다"**는 뜻입니다.

```mermaid
flowchart LR
    subgraph APPW["앱 + 로컬 Docker"]
        DCW["docker-compose.yml<br/>프론트 컨테이너"] --> DFW["Dockerfile<br/>Node 빌드 → nginx"]
        DFW --> SRCW["src/ + package.json<br/>React 코드"]
        DFW --> NG["nginx.conf.template<br/>화면 서빙 + /api 프록시"]
        SRCW --> BS["src/service/BoardService.js<br/>/api 상대경로 호출"]
        SRCW --> PKG["package.json proxy<br/>npm start 때 /api → 8080"]
    end

    subgraph K8SW["k8s/ — 쿠버네티스"]
        KZW["kustomization.yaml<br/>로컬 K8s 진입점"] --> NSW["00-namespace.yaml"]
        KZW --> WEBY["30-kkn-board-web.yaml<br/>Deployment + Service"]
        EKZW["eks/kustomization.yaml<br/>EKS 진입점"] --> KZW
        EKZW --> HRW["eks/httproute.yaml<br/>/ 라우트"]
        EKZW --> TGCW["eks/targetgroupconfig.yaml<br/>ALB 헬스체크"]
        DEPW["eks/deploy.sh"] --> DFW
        DEPW --> EKZW
    end

    GW["백엔드 레포<br/>aws/platform/30-gateway.yaml"]
    APIS["백엔드 Service<br/>kkn-board-api:8080"]

    HRW -. "parentRef로 붙음" .-> GW
    NG -. "BACKEND_URL" .-> APIS
```

| 파일 | 책임 | 언제 쓰나 |
|---|---|---|
| `Dockerfile` | `npm run build` 결과를 nginx 이미지 `kkn-board-web`으로 | Compose, K8s, EKS |
| `nginx.conf.template` | 정적 파일 서빙, 새로고침 대응, `/api` → `BACKEND_URL` 프록시 | Compose, 로컬 K8s |
| `src/service/BoardService.js` | 게시판 API를 상대경로 `/api/...`로 호출 | 항상 |
| `package.json` (`proxy`) | `npm start` 개발 서버에서 `/api` → `localhost:8080` | VS Code 개발 |
| `docker-compose.yml` | 프론트 컨테이너(3000→80), 백엔드의 `kkn-board-net`에 연결 | 로컬 Docker |
| `k8s/30-kkn-board-web.yaml` | Deployment(×2), Service(NodePort 30080) | 로컬 K8s, EKS |
| `k8s/eks/kustomization.yaml` | ECR 이미지, Service를 ClusterIP로 변경, 라우트 추가 | EKS |
| `k8s/eks/httproute.yaml` | Gateway로 들어온 `/` → 프론트 Service | EKS |
| `k8s/eks/deploy.sh` | 이미지 빌드 → ECR 푸시 → EKS 적용, 접속 주소 출력 | EKS |
| `.vscode/` | `npm start`, Chrome 디버그, 태스크 버튼 | 개발 |

전체 구조도(Kubernetes 리소스, 비밀값 흐름 포함)는 [백엔드 README](https://github.com/KyunyeonKim/kkn-board-api#아키텍처-구조도)에 있습니다.

## 레포 구조
```
.
├── src/                    React 소스 (components/, service/BoardService.js)
├── public/
├── Dockerfile              npm run build → nginx 이미지
├── nginx.conf.template     정적 서빙 + /api 프록시 (BACKEND_URL 치환)
├── docker-compose.yml      로컬 실행 (백엔드 compose의 kkn-board-net 네트워크에 연결)
├── k8s/                    Kubernetes 매니페스트 (kustomize base)
│   ├── 30-kkn-board-web.yaml   Deployment + Service(NodePort 30080)
│   └── eks/                    EKS 오버레이: ECR 이미지, / HTTPRoute, 배포 스크립트
├── .vscode/                npm start, Chrome 디버그, 태스크
├── DOCKER_K8S.md           실행 상세
└── WORK_LOG.md             작업 현황·트러블슈팅·TODO
```

## 빠른 시작
```bash
# 백엔드(kkn-board-api) 레포에서 먼저: docker compose up -d --build
docker compose up -d --build
open http://localhost:3000
```
개발 서버로 실행: `npm install` → `npm start` (백엔드가 8080에서 실행 중이어야 함)

## 세팅 계획 (요약)
| 단계 | 내용 | 상태 |
|---|---|---|
| 1 | Docker + nginx 이미지, 로컬 Compose 실행 | ✅ 완료 |
| 2 | 로컬 Kubernetes 배포 검증 | ⬜ 예정 |
| 3 | 화면 버그 수정 (게시판 타입 기본값, 생성일 표시) | ⬜ 예정 |
| 4 | GitHub Actions로 이미지 빌드 → ECR 푸시 | ⬜ 예정 |
| 5 | AWS EKS + Gateway API 배포 (작성 완료, 미실행) | ⬜ 예정 |
| 6 | 정적 파일을 S3 + CloudFront로 서빙하는 구성 검토 | ⬜ 검토 |

전체 아키텍처와 상세 로드맵은 백엔드 레포 README를 참고하세요.
