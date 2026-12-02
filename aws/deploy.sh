#!/usr/bin/env bash
# React 빌드 → S3 업로드 → CloudFront 캐시 갱신
set -euo pipefail
REGION=${REGION:-ap-northeast-2}
STACK=kkn-board-web
cd "$(dirname "$0")/.."

out() {
  aws cloudformation describe-stacks --region "$REGION" --stack-name "$STACK" \
    --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue" --output text
}
BUCKET=$(out BucketName)
DIST=$(out DistributionId)
URL=$(out SiteUrl)

echo "▶ 1/3 빌드"
npm ci
npm run build

echo "▶ 2/3 S3 업로드"
# 해시가 붙은 static/ 은 오래 캐시, 나머지(index.html 등)는 매번 확인
aws s3 sync build/static "s3://$BUCKET/static" --delete --cache-control "public,max-age=31536000,immutable"
aws s3 sync build/ "s3://$BUCKET" --delete --exclude "static/*" --cache-control "no-cache"

echo "▶ 3/3 CloudFront 캐시 갱신"
aws cloudfront create-invalidation --distribution-id "$DIST" --paths "/*" >/dev/null

echo "✅ 접속: $URL"
