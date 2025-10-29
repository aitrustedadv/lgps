#!/bin/bash
set -e

# === CONFIGURATION ===
BUCKET_NAME="lifetime-gps"
STACK_NAME="LifetimeGPSFrontend"
BUILD_DIR="dist"  # Change to "build" if using Create React App
REGION="ap-southeast-2"

echo "🚀 Starting LifetimeGPS Frontend Deployment..."

# === 1. Build the frontend ===
if [ -f "package.json" ]; then
  echo "📦 Building frontend..."
  npm install
  npm run build
else
  echo "❌ No package.json found. Please run this script from your React project root."
  exit 1
fi

# === 2. Verify build output ===
if [ ! -d "$BUILD_DIR" ]; then
  echo "❌ Build folder '$BUILD_DIR' not found. Check your project structure."
  exit 1
fi

# === 3. Sync build to S3 ===
echo "☁️ Uploading files to S3 bucket: $BUCKET_NAME ..."
aws s3 sync "./$BUILD_DIR" "s3://$BUCKET_NAME" --delete --region "$REGION"

# === 4. Retrieve CloudFront distribution ID ===
echo "🔍 Fetching CloudFront Distribution ID..."
DISTRIBUTION_ID=$(aws cloudformation describe-stacks \
  --stack-name "$STACK_NAME" \
  --query "Stacks[0].Outputs[?OutputKey=='CloudFrontDistributionId'].OutputValue" \
  --output text 2>/dev/null)

if [ "$DISTRIBUTION_ID" == "None" ] || [ -z "$DISTRIBUTION_ID" ]; then
  echo "⚠️  No CloudFront distribution ID found in stack outputs — skipping cache invalidation."
else
  echo "🧹 Invalidating CloudFront cache for distribution: $DISTRIBUTION_ID ..."
  aws cloudfront create-invalidation \
    --distribution-id "$DISTRIBUTION_ID" \
    --paths "/*"
fi

# === 5. Get CloudFront URL ===
echo "🌎 Fetching CloudFront URL..."
CF_URL=$(aws cloudformation describe-stacks \
  --stack-name "$STACK_NAME" \
  --query "Stacks[0].Outputs[?OutputKey=='WebsiteURL'].OutputValue" \
  --output text)

echo ""
echo "✅ Deployment complete!"
echo "🌐 Your site is live at: $CF_URL"
echo ""
