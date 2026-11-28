#!/usr/bin/env bash
# ==============================================================================
# Google Cloud Run Deployment Script for PillGuard AI
# For Google Cloud x Google DeepMind Hackathon Sprint
# ==============================================================================

set -euo pipefail

SERVICE_NAME="${1:-pillguard-ai}"
REGION="${2:-asia-south1}"
PROJECT_ID="pillguard-ai-gemini4"

echo "================================================================="
echo "Deploying PillGuard AI to Google Cloud Run ($REGION)..."
echo "Project: $PROJECT_ID"
echo "================================================================="

if ! command -v gcloud &> /dev/null; then
    echo "❌ Error: 'gcloud' CLI is not installed or not in PATH."
    exit 1
fi

gcloud config set project "$PROJECT_ID" --quiet

# Load GEMINI_API_KEY from .env if not already set in environment
if [ -z "${GEMINI_API_KEY:-}" ] && [ -f .env ]; then
    GEMINI_API_KEY=$(grep '^GEMINI_API_KEY=' .env | cut -d '=' -f2- | tr -d ' "\r\n')
fi

if [ -z "${GEMINI_API_KEY:-}" ]; then
    echo "⚠️ Warning: GEMINI_API_KEY is not set."
fi

echo "🚀 Building and deploying service '$SERVICE_NAME'..."

gcloud run deploy "$SERVICE_NAME" \
    --project "$PROJECT_ID" \
    --source . \
    --region "$REGION" \
    --platform managed \
    --allow-unauthenticated \
    --memory 1Gi \
    --cpu 1 \
    --set-env-vars="GEMINI_API_KEY=${GEMINI_API_KEY:-},PILLGUARD_ENV=production" \
    --quiet

echo "================================================================="
SERVICE_URL=$(gcloud run services describe "$SERVICE_NAME" --project "$PROJECT_ID" --region "$REGION" --format='value(status.url)')
echo "✅ DEPLOYMENT SUCCESSFUL!"
echo "🔗 Public Cloud Run URL for Hackathon Judges:"
echo "$SERVICE_URL"
echo "================================================================="
