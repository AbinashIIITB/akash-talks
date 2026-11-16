# Attio CRM Setup Guide for Akash Talks

Attio is a modern, AI-powered CRM with a generous **Free Tier** (up to 3 users and 50,000 records). It replaces spreadsheets with a real-time admissions pipeline and activity feed.

---

## Step 1: Create Your Free Attio Account

1. Go to [https://attio.com](https://attio.com) and click **Sign Up** (Free).
2. Create your workspace (e.g., **Akash Talks Admissions**).

---

## Step 2: Generate Your API Key

1. In the bottom-left or top-left of Attio, click your **Workspace Name** → **Workspace Settings**.
2. In the left navigation menu, scroll down to the **Developers** section and click **API Keys** (or **Access Tokens**).
3. Click **+ New API Key** (or **+ New Access Token**).
4. Name the token: `Akash Talks Website`.
5. Under **Permissions / Scopes**, select:
   - `record_permission:read-write` (allows creating and updating student contacts)
   - `object_configuration:read` (allows inspecting fields)
6. Click **Generate** and **Copy** the token (it looks like `attio_...` or a bearer key).

---

## Step 3: Add to Environment Variables

### Local Development:
Open `.env.local` in the project root and add:
```env
ATTIO_API_KEY=your_copied_api_key_here
```

### Vercel (Production):
1. Go to your [Vercel Dashboard](https://vercel.com).
2. Select your `akash-talks` project → **Settings** → **Environment Variables**.
3. Add:
   - **Key:** `ATTIO_API_KEY`
   - **Value:** `your_copied_api_key_here`
4. Click **Save** and trigger a redeployment.

---

## How It Works Automatically

Every time a student submits a lead (via the `/admissions` page, guide popup, or counselling forms):
1. **Student Contact Creation / Upsert**:
   - Matches by phone number (`+91XXXXXXXXXX`) so duplicate calls from the same student update their history rather than creating duplicates.
   - Populates **Full Name**, **Phone Number**, and **Email**.
   - Populates **Description** with their campus, course, and exam rank.
2. **Admission Enquiry Note**:
   - Automatically attaches a formatted Markdown note under the student's timeline with the exact message, target college, and timestamp.
3. **Counsellor Actions**:
   - Your counsellors can log in, view incoming leads, assign follow-up tasks, and drag cards across the admission pipeline.
