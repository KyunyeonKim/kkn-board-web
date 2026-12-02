#!/usr/bin/env bash
# React 빌드 → S3 업로드 → CloudFront 캐시 갱신
# 보통은 GitHub Actions(deploy.yml)가 main 푸시 때 자동 실행합니다. 수동 실행 시:
#   S3_BUCKET=... CLOUDFRONT_DISTRIBUTION_ID=... ./aws/deploy.sh
# (값은 백엔드 레포 infra/terraform 의 `terraform output github_variables`)
set -euo pipefail
: "${S3_BUCKET:?S3_BUCKET 이 필요해요}"
: "${CLOUDFRONT_DISTRIBUTION_ID:?CLOUDFRONT_DISTRIBUTION_ID 가 필요해요}"
cd "$(dirname "$0")/.."

echo "▶ 1/3 빌드"
npm ci
CI=false npm run build

echo "▶ 2/3 S3 업로드"
aws s3 sync build/static "s3://$S3_BUCKET/static" --delete --cache-control "public,max-age=31536000,immutable"
aws s3 sync build/ "s3://$S3_BUCKET" --delete --exclude "static/*" --cache-control "no-cache"

echo "▶ 3/3 CloudFront 캐시 갱신"
aws cloudfront create-invalidation --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" --paths "/*" >/dev/null
echo "✅ 배포 완료"
