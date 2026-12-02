#!/usr/bin/env bash
# S3 + CloudFront 삭제 (버킷 비우기 → 스택 삭제)
set -euo pipefail
REGION=${REGION:-ap-northeast-2}
STACK=kkn-board-web
BUCKET=$(aws cloudformation describe-stacks --region "$REGION" --stack-name "$STACK" \
  --query "Stacks[0].Outputs[?OutputKey=='BucketName'].OutputValue" --output text)

echo "▶ 1/2 S3 버킷 비우기 ($BUCKET)"
aws s3 rm "s3://$BUCKET" --recursive
echo "▶ 2/2 스택 삭제 (CloudFront 삭제는 10분 이상 걸릴 수 있어요)"
aws cloudformation delete-stack --region "$REGION" --stack-name "$STACK"
aws cloudformation wait stack-delete-complete --region "$REGION" --stack-name "$STACK"
echo "✅ 삭제 완료"
