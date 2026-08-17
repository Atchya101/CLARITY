# Clarity

Clarity is a full-stack Next.js application that helps users understand their laboratory reports. It extracts structured lab values from uploaded PDFs or images, explains those values in plain language using AI, and provides rule-based educational diet guidance based on predefined nutrition facts.

## Features

- **Document Processing**: Upload lab reports (PDF/Image) for automated OCR extraction.
- **Plain-Language Explanations**: Understand what your markers mean without medical jargon.
- **Rule-Based Diet Guidance**: Evidence-based nutrition suggestions mapped to specific lab results.
- **Safety Guardrails**: Strict safety checks that block dietary guidance for high-risk conditions (e.g., kidney issues, diabetes) and recommend consulting a professional.
- **Premium Design System**: Medical, editorial, and trustworthy UI using Tailwind CSS and custom typography.
- **Secure & Private**: Row-level security powered by Supabase to ensure users can only access their own reports and data.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS, CSS Custom Properties
- **Database & Auth**: Supabase (PostgreSQL, Row-Level Security, Storage, Auth)
- **AI/LLM**: Anthropic API (Claude 3.5 Sonnet)
- **Validation**: Zod

## Getting Started

### Prerequisites
- Node.js 18+
- Supabase account & project
- Anthropic API key

### 1. Clone & Install

```bash
git clone <repository-url>
cd clarity-app
npm install
```

### 2. Environment Variables

Copy the `.env.example` file to `.env.local`:
```bash
cp .env.example .env.local
```

Fill in the required variables with your Supabase and Anthropic credentials.

### 3. Database Setup

Run the provided migration script in your Supabase project's SQL editor to set up the tables, Row-Level Security (RLS) policies, and storage buckets:
`supabase/migrations/001_initial_schema.sql`

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the application.

## Project Structure

- `app/` - Next.js App Router pages and API routes
- `components/` - React components organized by feature (auth, diet, layout, report, ui, upload)
- `lib/` - Core logic, AI prompts, Supabase clients, validation, and rules engine
- `data/` - Static data like `nutrition-rules.json`
- `types/` - TypeScript definitions and Zod schemas
- `supabase/migrations/` - Database schema setup

## Disclaimer

Clarity is a health education tool, not a medical device. It does not diagnose diseases, prescribe treatments, or replace professional medical advice. Always consult a doctor or registered dietitian for medical decisions.
