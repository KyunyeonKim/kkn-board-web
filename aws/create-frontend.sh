#!/usr/bin/env bash
# S3 + CloudFront 생성 (약 5~15분). 백엔드 레포의 aws/create-cluster.sh 와 k8s/eks/deploy.sh 를 먼저 실행하세요.
set -euo pipefail
cd "$(dirname "$0")"
REGION=${REGION:-ap-northeast-2}
STACK=kkn-board-web

# 백엔드 Gateway(ALB) 주소 자동 조회 (직접 지정하려면 API_ORIGIN=xxx.elb.amazonaws.com)
API_ORIGIN=${API_ORIGIN:-$(kubectl -n kkn-board get gateway kkn-board-gateway -o jsonpath='{.status.addresses[0].value}' 2>/dev/null || true)}
if [ -z "$API_ORIGIN" ]; then
  echo "❌ 백엔드 ALB 주소를 찾지 못했어요. 백엔드 레포에서 aws/create-cluster.sh 를 먼저 실행하세요."
  exit 1
fi

echo "▶ CloudFront + S3 생성 (/api → $API_ORIGIN)"
aws cloudformation deploy --region "$REGION" --stack-name "$STACK" \
  --template-file cloudfront.yaml --parameter-overrides ApiOriginDomain="$API_ORIGIN"

aws cloudformation describe-stacks --region "$REGION" --stack-name "$STACK" \
  --query "Stacks[0].Outputs" --output table
echo "✅ 완료. 다음: ./aws/deploy.sh 로 화면 파일 업로드"
