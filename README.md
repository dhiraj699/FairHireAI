# FairHire AI - Professional Recruitment Platform

Bias-free recruitment platform with AI-powered resume analysis and anonymization.

## Features

✅ **Recruiter Authentication** - Secure login/signup with Firebase  
✅ **Job Management** - Create and manage job listings  
✅ **Resume Upload** - Drag-drop PDF upload interface  
✅ **AI Analysis** - Google Gemini-powered resume evaluation  
✅ **Anonymization** - Automatic PII removal (names, age, location, etc)  
✅ **Candidate Scoring** - Merit-based scoring (0-100)  
✅ **Responsive Design** - Mobile-friendly interface  

## Prerequisites

- Node.js 18+ (or npm/yarn)
- Firebase Account (https://firebase.google.com)
- Google AI API Key (https://makersuite.google.com/app/apikey)

## Setup Instructions

### 1. Clone & Install Dependencies

```bash
# Install dependencies
npm install
# or
yarn install
```

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project
3. Enable Authentication:
   - Go to Authentication > Sign-in method
   - Enable Email/Password
4. Enable Firestore:
   - Go to Firestore Database
   - Create database in production mode
   - Set security rules (see below)
5. Copy your Firebase config:
   - Go to Project Settings > General
   - Copy the config values

### 3. Google Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click "Create API Key"
3. Copy the key

### 4. Environment Variables

Create `.env.local` in project root:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

GOOGLE_GEMINI_API_KEY=your_gemini_api_key
```

### 5. Firestore Security Rules

Go to Firestore > Rules and paste:

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read/write their own data
    match /recruiters/{uid} {
      allow read, write: if request.auth.uid == uid;
    }

    match /jobs/{jobId} {
      allow read, write: if request.auth != null;
    }

    match /candidates/{candidateId} {
      allow read, write: if request.auth != null;
    }

    match /resumes/{resumeId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Running Locally

```bash
# Start development server
npm run dev

# Open in browser
http://localhost:3000
```

## Project Structure

```
app/
├── page.tsx                 # Home/Login page
├── dashboard/
│   ├── page.tsx            # Jobs dashboard
│   ├── candidates/         # All candidates view
│   └── jobs/[id]/          # Job detail page
└── api/
    └── analyze-resume/     # Resume analysis API

components/
├── login-form.tsx          # Auth form
├── dashboard-nav.tsx       # Navigation
├── job-form.tsx            # Create job form
├── job-list.tsx            # Job listings
├── resume-uploader.tsx     # File upload
└── candidates-list.tsx     # Candidate cards

lib/
├── firebase.ts             # Firebase config
├── auth-context.tsx        # Auth provider
├── pdf-parser.ts           # PDF text extraction
├── anonymization.ts        # PII removal
```

## How It Works

1. **Login**: Recruiters authenticate via Firebase
2. **Create Job**: Add position with description
3. **View Applications**: See submitted resumes
4. **Upload Resume**: Candidates drag-drop PDF
5. **Analysis**: 
   - PDF text extracted
   - PII automatically removed
   - Gemini AI analyzes merit
   - Scoring & insights generated
6. **Review**: Recruiters see anonymous candidate profiles

## Database Schema

### recruiters collection
```
{
  uid: string,
  email: string,
  companyName: string,
  createdAt: timestamp
}
```

### jobs collection
```
{
  id: string,
  recruiterId: string,
  title: string,
  description: string,
  experience: string,
  createdAt: timestamp
}
```

### candidates collection
```
{
  id: string,
  jobId: string,
  anonymizedName: string,
  score: number,
  analysis: {
    relevantSkills: string[],
    strengths: string[],
    concerns: string[],
    reasoning: string
  },
  resumeText: string,
  status: string,
  createdAt: timestamp
}
```

## Customization

You can modify:
- Colors: Update `app/globals.css` CSS variables
- Anonymization rules: Edit `lib/anonymization.ts`
- Scoring logic: Modify `app/api/analyze-resume/route.ts`
- Form fields: Update component files

## Deployment

Build the project:
```bash
npm run build
npm start
```

## Troubleshooting

**"Firebase config not found"**
- Check `.env.local` has all Firebase variables
- Make sure no typos in key names

**"PDF upload fails"**
- Ensure PDF.js worker is loaded
- Check browser console for errors

**"Analysis returns empty"**
- Verify Gemini API key is valid
- Check Google AI Studio quota

**"Can't login"**
- Verify Firebase Auth is enabled
- Check security rules allow auth

## Support

For issues, check:
1. Console for error messages
2. Firebase console for auth logs
3. Browser DevTools for network errors
4. Firestore rules for permission issues

---

Built with Next.js, Firebase, and Google Gemini AI.
