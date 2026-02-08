# Installation Troubleshooting Guide

## Issue: NPM Dependency Conflict

You encountered an `ERESOLVE` error due to conflicting TypeScript ESLint versions.

## Solution Options (Choose ONE)

### Option 1: Use Legacy Peer Deps (RECOMMENDED - Fastest)

```bash
npm install --legacy-peer-deps
```

This tells npm to ignore peer dependency conflicts and install anyway. It works fine for development.

### Option 2: Use --force Flag

```bash
npm install --force
```

Forces npm to resolve conflicts automatically.

### Option 3: Clean Install with Updated package.json

I've updated the package.json with compatible versions. Try:

```bash
# Clear npm cache
npm cache clean --force

# Delete existing node_modules if present
rm -rf node_modules
rm package-lock.json  # On Windows: del package-lock.json

# Install with the updated package.json
npm install --legacy-peer-deps
```

### Option 4: Minimal Installation (Skip Dev Dependencies)

If you just want to run the app without linting/testing tools:

```bash
# Install only production dependencies
npm install --production --legacy-peer-deps

# Then install the few essential dev dependencies manually
npm install --save-dev @nestjs/cli typescript ts-node @types/node --legacy-peer-deps
```

## After Successful Installation

Once npm install completes, continue with:

```bash
# Start PostgreSQL
docker-compose up -d postgres

# Start the application
npm run start:dev
```

## If You Still Have Issues

### Quick Fix - Use Yarn Instead

```bash
# Install Yarn if you don't have it
npm install -g yarn

# Use Yarn to install dependencies
yarn install
```

Yarn handles peer dependencies better and often resolves these conflicts automatically.

## Verification

After installation succeeds, verify with:

```bash
# Check if TypeScript is working
npx tsc --version

# Check if NestJS CLI is working
npx nest --version

# Try to build the project
npm run build
```

If these commands work, you're ready to go! 🎉

## Why This Happened

The original package.json specified `@typescript-eslint/eslint-plugin@^6.0.0`, but npm tried to install a newer version (8.x) that has different peer dependencies. This is common in rapidly evolving TypeScript tooling.

The updated package.json now uses `^7.0.0` which is more stable.

## Recommended Approach for This Assignment

**Just use `--legacy-peer-deps`** - it's the quickest way:

```bash
npm install --legacy-peer-deps
```

The linting tools (ESLint, Prettier) are for code quality but aren't required to run the application. Your assignment works perfectly without them.