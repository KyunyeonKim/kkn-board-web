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

## 동작 방식
```
브라우저 → nginx (kkn-board-web)
             ├─ /        → React 빌드 결과 (새로고침 시 index.html로 대체)
             └─ /api/*   → BACKEND_URL (기본 http://kkn-board-api:8080)
```
- API는 상대경로(`/api/board`)로 호출합니다. 환경마다 코드를 바꿀 필요가 없습니다.
  - `npm start` 개발 서버: `package.json`의 `proxy`가 `localhost:8080`으로 전달
  - Docker / 로컬 K8s: nginx가 `BACKEND_URL`로 전달
  - AWS EKS: ALB(Gateway)가 `/api`를 백엔드로 직접 라우팅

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
