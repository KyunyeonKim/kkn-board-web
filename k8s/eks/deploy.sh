#!/usr/bin/env bash
# 프론트 이미지를 ECR에 올리고 EKS에 배포 (백엔드 deploy.sh 먼저 실행)
set -euo pipefail
REGION=${REGION:-ap-northeast-2}
REPO=kkn-board-web
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
REGISTRY="$ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com"
cd "$(dirname "$0")/../.."

aws ecr describe-repositories --repository-names "$REPO" --region "$REGION" >/dev/null 2>&1 \
  || aws ecr create-repository --repository-name "$REPO" --region "$REGION" >/dev/null
aws ecr get-login-password --region "$REGION" | docker login --username AWS --password-stdin "$REGISTRY"

docker buildx build --platform linux/amd64,linux/arm64 -t "$REGISTRY/$REPO:1.0" --push .

kubectl kustomize k8s/eks | sed "s#REGISTRY/#$REGISTRY/#g" | kubectl apply -f -
kubectl -n kkn-board rollout restart deployment/$REPO
kubectl -n kkn-board rollout status deployment/$REPO --timeout=300s

echo "접속 주소:"
echo "http://$(kubectl -n kkn-board get gateway kkn-board-gateway -o jsonpath='{.status.addresses[0].value}')"
