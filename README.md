# ATSChecker - AI-Powered Resume Optimizer

A production-grade, full-featured ATS (Applicant Tracking System) Resume Checker built with React, TypeScript, and Tailwind CSS. This application helps job seekers optimize their resumes to pass through ATS systems and increase their chances of landing interviews.

## 🚀 Features

### Landing Page
- **Hero Section** - Eye-catching gradient design with animated ATS score preview
- **Features Section** - Comprehensive overview of platform capabilities
- **Pricing Section** - Three-tier pricing structure (Free, Pro, Enterprise)
- **Testimonials** - Social proof from successful users
- **FAQ Section** - Common questions with collapsible answers
- **Footer** - Complete navigation and legal links

### Dashboard
- **Resume Upload** - Drag-and-drop file uploader supporting PDF and DOCX
- **Resume History** - View all previously analyzed resumes
- **Statistics Dashboard** - Quick overview of total resumes, average score, and recent activity
- **File Validation** - Client-side validation for file type and size

### ATS Results Page
- **Overall ATS Score** - Visual radial chart showing comprehensive score
- **Score Breakdown**:
  - Keyword Match %
  - Formatting Score
  - Skills Score
  - Experience Score
  - Education Score
- **Keyword Analysis** - Shows found vs. missing keywords with visual indicators
- **AI-Powered Suggestions** - Categorized recommendations by priority
- **Weak Bullet Points** - Identifies and highlights areas for improvement

### Authentication
- **Login Page** - Secure authentication with form validation
- **Signup Page** - User registration with password confirmation
- **Forgot Password** - Password recovery flow with email confirmation
- **Protected Routes** - Automatic redirection based on authentication status

## 🛠 Tech Stack

- **React 18** - Modern React with hooks
- **TypeScript** - Type-safe code
- **Vite** - Lightning-fast build tool
- **Tailwind CSS** - Utility-first styling
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **React Hook Form** - Form validation and management
- **Framer Motion** - Smooth animations and transitions
- **Recharts** - Data visualization
- **React Dropzone** - File upload functionality
- **Heroicons** - Beautiful icon set
- **Clsx** - Conditional className utility

## 📁 Project Structure

```
src/
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   ├── SignupForm.tsx
│   │   └── ForgotPasswordForm.tsx
│   ├── common/
│   │   ├── Navbar.tsx
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   └── FileUploader.tsx
│   ├── dashboard/
│   │   ├── DashboardLayout.tsx
│   │   └── ResumeHistory.tsx
│   ├── landing/
│   │   ├── Hero.tsx
│   │   ├── Features.tsx
│   │   ├── Pricing.tsx
│   │   ├── Testimonials.tsx
│   │   ├── FAQ.tsx
│   │   └── Footer.tsx
│   └── results/
│       ├── ScoreCard.tsx
│       ├── ScoreChart.tsx
│       ├── KeywordAnalysis.tsx
│       └── Suggestions.tsx
├── pages/
│   ├── LandingPage.tsx
│   ├── Dashboard.tsx
│   ├── ResumeResults.tsx
│   ├── Login.tsx
│   ├── Signup.tsx
│   └── ForgotPassword.tsx
├── contexts/
│   └── AuthContext.tsx
├── services/
│   ├── api.ts
│   └── resume.ts
├── types/
│   └── index.ts
├── App.tsx
└── main.tsx
```

## 🎨 Design Highlights

- **Modern SaaS UI** - Professional gradient designs and card-based layouts
- **Responsive Design** - Fully optimized for mobile, tablet, and desktop
- **Smooth Animations** - Framer Motion animations for enhanced UX
- **Consistent Color Scheme** - Blue/Indigo gradient theme throughout
- **Accessible** - Semantic HTML and ARIA labels
- **Loading States** - Skeleton screens and spinners for better UX
- **Form Validation** - Real-time validation with helpful error messages

## 🚦 Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Development Server**
   ```bash
   npm run dev
   ```

3. **Build for Production**
   ```bash
   npm run build
   ```

## 🔐 Authentication

The application includes a complete authentication flow:

- **Mock Authentication** - Currently uses localStorage (replace with real API)
- **Protected Routes** - Dashboard and results pages require authentication
- **Public Routes** - Redirect authenticated users away from login/signup
- **Persistent Sessions** - User data stored in localStorage

## 📊 Mock Data

The application includes comprehensive mock data for demonstration:

- Sample resume analyses with realistic ATS scores
- Keyword analysis (found vs. missing keywords)
- AI-powered suggestions with priority levels
- Weak bullet points identification
- Resume history with various statuses

## 🎯 Key Features Implementation

### File Upload
- Drag-and-drop interface
- File type validation (PDF, DOCX)
- File size limits (5MB)
- Visual feedback during upload
- Error handling with user-friendly messages

### Score Visualization
- Radial bar charts for overall score
- Progress bars for individual metrics
- Color-coded scoring (green/yellow/red)
- Animated score reveals

### Suggestions System
- Priority-based categorization (High/Medium/Low)
- Icon-coded suggestions by type
- Actionable recommendations
- Weak bullet point highlighting

## 🔄 State Management

- **React Context** - Global authentication state
- **Local State** - Component-level state with useState
- **Form State** - React Hook Form for complex forms

## 🎭 Animations

All animations are built with Framer Motion:
- Page transitions
- Card hover effects
- Score reveals
- List animations with stagger
- Modal animations
- Loading states

## 📱 Responsive Breakpoints

- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

## 🔮 Future Enhancements

- Real backend API integration
- PDF parsing and text extraction
- Job description comparison
- Resume templates
- Export to PDF functionality
- Team collaboration features
- Analytics dashboard
- Payment integration
- Email notifications

## 📝 Notes

- Currently uses mock data for demonstration
- Replace API calls in `services/` with real endpoints
- Update environment variables for production
- Add proper error boundaries
- Implement comprehensive testing
- Add analytics tracking

## 🤝 Contributing

This is a production-ready template. To integrate with a real backend:

1. Update API endpoints in `src/services/api.ts`
2. Implement real authentication in `src/contexts/AuthContext.tsx`
3. Connect resume upload to your backend
4. Replace mock data with real API calls

## 📄 License

MIT License - feel free to use this project for your own purposes.

---

Built with ❤️ using React, TypeScript, and Tailwind CSS
