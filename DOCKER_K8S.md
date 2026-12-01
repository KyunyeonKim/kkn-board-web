# Docker / Kubernetes (프론트)

## 구성
- `Dockerfile` : `npm run build` → nginx 이미지 (`kkn-board-web:1.0`)
- `nginx.conf.template` : 정적 파일 서빙 + `/api/*` 를 `BACKEND_URL`로 프록시
- `docker-compose.yml` : 프론트 단독 실행 (백엔드 compose의 `kkn-board-net` 네트워크에 붙음)
- `k8s/` : namespace `kkn-board` / 프론트 Deployment + NodePort Service(30080)

API 호출은 상대경로(`/api/...`)로 바뀌었습니다.
`npm start` 개발 서버에서는 package.json의 `proxy`가 `localhost:8080`으로 넘겨주므로 기존처럼 동작합니다.

## Docker Compose
```bash
# 백엔드(ReactCrud)에서 먼저: docker compose up -d --build
docker compose up -d --build
open http://localhost:3000
```

## Kubernetes
```bash
docker build -t kkn-board-web:1.0 .
# minikube: minikube image load kkn-board-web:1.0 / 원격 클러스터: push 후 image 수정

kubectl apply -k k8s/          # 백엔드 레포의 k8s/ 를 먼저 적용
kubectl -n kkn-board get pods
open http://localhost:30080    # Docker Desktop 기준, 그 외엔 노드IP:30080
```

## AWS EKS + Gateway API
백엔드 레포의 `aws/create-cluster.sh`와 `k8s/eks/deploy.sh`를 먼저 실행한 뒤:
```bash
./k8s/eks/deploy.sh          # 프론트 ECR 푸시 + 배포, 마지막에 접속 주소 출력
```
`/` 요청은 이 레포의 HTTPRoute가, `/api` 요청은 백엔드 레포의 HTTPRoute가 처리합니다.
