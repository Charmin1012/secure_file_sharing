#!/bin/bash

# Ensure we're in project root
cd "$(dirname "$0")"

# Create directories
mkdir -p src/app/share/[id]
mkdir -p src/app/dashboard
mkdir -p src/app/api/upload
mkdir -p src/app/api/download/[id]
mkdir -p src/app/api/files/[id]
mkdir -p src/lib

# Create files
touch src/app/layout.tsx
touch src/app/page.tsx
touch src/app/share/[id]/page.tsx
touch src/app/dashboard/page.tsx
touch src/app/api/upload/route.ts
touch src/app/api/download/[id]/route.ts
touch src/app/api/files/[id]/route.ts
touch src/lib/azure.ts
touch src/lib/crypto.ts

echo "✅ App Router project structure created successfully."
