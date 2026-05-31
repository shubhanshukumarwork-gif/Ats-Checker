# Component Guide

A quick reference guide to all components in the ATS Resume Checker application.

## 🔐 Authentication Components (`src/components/auth/`)

### LoginForm.tsx
**Purpose**: User login interface
**Features**:
- Email and password validation
- Remember me checkbox
- Form error handling
- Loading state
- Link to signup and forgot password

**Usage**:
```tsx
import LoginForm from './components/auth/LoginForm';
<LoginForm />
```

### SignupForm.tsx
**Purpose**: User registration interface
**Features**:
- Name, email, password fields
- Password confirmation
- Terms agreement checkbox
- Form validation
- Error handling

### ForgotPasswordForm.tsx
**Purpose**: Password recovery interface
**Features**:
- Email input
- Success confirmation screen
- Link back to login

---

## 🧩 Common Components (`src/components/common/`)

### Navbar.tsx
**Purpose**: Main navigation bar
**Features**:
- Logo and branding
- Desktop menu
- Mobile hamburger menu
- Authentication state awareness
- Smooth animations

**Props**: None (uses AuthContext)

### Button.tsx
**Purpose**: Reusable button component
**Props**:
- `variant`: 'primary' | 'secondary' | 'outline' | 'ghost'
- `size`: 'sm' | 'md' | 'lg'
- `fullWidth`: boolean
- `disabled`: boolean
- `isLoading`: boolean
- `onClick`: function
- `type`: 'button' | 'submit' | 'reset'

**Usage**:
```tsx
<Button variant="primary" size="lg" onClick={handleClick}>
  Click Me
</Button>
```

### Card.tsx
**Purpose**: Container component with consistent styling
**Props**:
- `children`: ReactNode
- `className`: string
- `hover`: boolean (adds hover effect)
- `padding`: 'sm' | 'md' | 'lg'

**Usage**:
```tsx
<Card hover padding="lg">
  <h3>Card Content</h3>
</Card>
```

### FileUploader.tsx
**Purpose**: Drag-and-drop file upload
**Features**:
- Drag and drop
- Click to browse
- File validation
- Upload progress
- Error messages

**Props**:
- `onFileSelect`: (file: File) => void
- `accept`: Record<string, string[]>
- `maxSize`: number
- `isUploading`: boolean

---

## 📊 Dashboard Components (`src/components/dashboard/`)

### DashboardLayout.tsx
**Purpose**: Layout wrapper for dashboard pages
**Features**:
- Top navigation bar
- Sidebar navigation (desktop)
- Bottom navigation (mobile)
- User profile display
- Logout functionality

**Props**:
- `children`: ReactNode

**Usage**:
```tsx
<DashboardLayout>
  <YourContent />
</DashboardLayout>
```

### ResumeHistory.tsx
**Purpose**: Display list of uploaded resumes
**Features**:
- Resume cards with details
- Status badges
- Score display
- View results button
- Delete functionality

**Props**:
- `resumes`: Resume[]
- `onDelete?`: (id: string) => void

---

## 🏠 Landing Page Components (`src/components/landing/`)

### Hero.tsx
**Purpose**: Landing page hero section
**Features**:
- Animated headline
- CTA buttons
- Feature highlights
- Live ATS score preview
- Gradient background

### Features.tsx
**Purpose**: Features showcase section
**Features**:
- Grid of 6 features
- Icon for each feature
- Hover animations
- Scroll-triggered animations

### Pricing.tsx
**Purpose**: Pricing tiers display
**Features**:
- 3 pricing tiers
- Feature lists
- Popular badge
- CTA buttons
- Responsive grid

### Testimonials.tsx
**Purpose**: User testimonials section
**Features**:
- 6 testimonial cards
- User avatars (emojis)
- Star ratings
- Company names
- Responsive grid

### FAQ.tsx
**Purpose**: Frequently asked questions
**Features**:
- 8 Q&A pairs
- Collapsible answers
- Smooth animations
- Search-friendly content

### Footer.tsx
**Purpose**: Site footer
**Features**:
- Brand information
- Navigation links
- Social media links
- Copyright notice
- 4-column layout

---

## 📈 Results Components (`src/components/results/`)

### ScoreCard.tsx
**Purpose**: Individual score display card
**Features**:
- Large score number
- Progress bar
- Color-coded (red/yellow/green)
- Icon support
- Animation

**Props**:
- `label`: string
- `score`: number
- `icon?`: ReactNode
- `delay?`: number

**Usage**:
```tsx
<ScoreCard 
  label="Keyword Match" 
  score={72} 
  icon={<Icon />}
  delay={0.1}
/>
```

### ScoreChart.tsx
**Purpose**: Overall ATS score visualization
**Features**:
- Radial bar chart
- Large score display
- Score category label
- Color-coded
- Recharts integration

**Props**:
- `score`: number

### KeywordAnalysis.tsx
**Purpose**: Keyword matching analysis
**Features**:
- Found keywords (green)
- Missing keywords (red)
- Match percentage bar
- Helpful tips

**Props**:
- `keywords`: KeywordAnalysisType

### Suggestions.tsx
**Purpose**: AI-powered improvement suggestions
**Features**:
- Priority-based sorting
- Category badges
- Icon indicators
- Weak bullet points section
- Actionable recommendations

**Props**:
- `suggestions`: Suggestion[]
- `weakBulletPoints?`: string[]

---

## 📄 Pages (`src/pages/`)

### LandingPage.tsx
**Purpose**: Main landing page
**Components Used**:
- Navbar
- Hero
- Features
- Pricing
- Testimonials
- FAQ
- Footer

### Dashboard.tsx
**Purpose**: Main dashboard page
**Features**:
- Statistics cards
- File uploader
- Resume history
- Mock data integration

### ResumeResults.tsx
**Purpose**: ATS analysis results page
**Features**:
- Overall score chart
- Score breakdown cards
- Keyword analysis
- Suggestions
- Navigation controls

### Login.tsx
**Purpose**: Login page wrapper
**Components**: LoginForm

### Signup.tsx
**Purpose**: Signup page wrapper
**Components**: SignupForm

### ForgotPassword.tsx
**Purpose**: Password recovery page wrapper
**Components**: ForgotPasswordForm

### Settings.tsx
**Purpose**: User settings page
**Features**:
- Profile information
- Subscription details
- Password change
- Form inputs

---

## 🔄 Context & State

### AuthContext.tsx
**Purpose**: Global authentication state
**Exports**:
- `AuthProvider`: Wrap app with this
- `useAuth()`: Hook to access auth state

**State**:
- `user`: User | null
- `isAuthenticated`: boolean
- `isLoading`: boolean

**Methods**:
- `login(email, password)`: Promise<void>
- `signup(name, email, password)`: Promise<void>
- `logout()`: void

---

## 🛠 Services

### api.ts
**Purpose**: Axios instance configuration
**Features**:
- Base URL configuration
- Request interceptor (auth token)
- Response interceptor (error handling)

### resume.ts
**Purpose**: Resume-related API calls
**Methods**:
- `uploadResume(file)`: Upload resume
- `getResumes()`: Fetch resume list
- `getResumeAnalysis(id)`: Get analysis
- `deleteResume(id)`: Delete resume
- `mockResumeAnalysis(id)`: Mock data generator

---

## 📝 TypeScript Types (`src/types/index.ts`)

### User
```typescript
{
  id: string;
  name: string;
  email: string;
  plan: 'free' | 'pro' | 'enterprise';
}
```

### Resume
```typescript
{
  id: string;
  fileName: string;
  uploadDate: string;
  atsScore: number;
  status: 'processing' | 'completed' | 'failed';
  fileUrl?: string;
}
```

### ATSScore
```typescript
{
  overall: number;
  keywordMatch: number;
  formatting: number;
  skills: number;
  experience: number;
  education: number;
}
```

### Suggestion
```typescript
{
  id: string;
  type: 'missing_keyword' | 'weak_bullet' | 'improvement';
  category: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
}
```

### KeywordAnalysis
```typescript
{
  found: string[];
  missing: string[];
  matchPercentage: number;
}
```

### ResumeAnalysis
```typescript
{
  id: string;
  resumeId: string;
  scores: ATSScore;
  keywords: KeywordAnalysis;
  suggestions: Suggestion[];
  weakBulletPoints: string[];
  createdAt: string;
}
```

---

## 🎨 Styling Conventions

### Colors
- Primary: Blue-600 to Indigo-600 gradient
- Success: Green-500/600
- Warning: Yellow-500/600
- Error: Red-500/600
- Neutral: Gray scale

### Spacing
- Small: 4px (p-1, m-1)
- Medium: 16px (p-4, m-4)
- Large: 32px (p-8, m-8)

### Animations
- Duration: 0.3s - 0.6s
- Easing: ease-in-out
- Delays: Staggered 0.1s increments

---

## 🔗 Routing

### Public Routes
- `/` - Landing page
- `/login` - Login page
- `/signup` - Signup page
- `/forgot-password` - Password recovery

### Protected Routes
- `/dashboard` - Main dashboard
- `/dashboard/resumes` - Resume list
- `/dashboard/analytics` - Analytics view
- `/dashboard/settings` - User settings
- `/results/:id` - Resume analysis results

---

## 💡 Usage Tips

### Importing Components
```typescript
// Named imports
import { Button, Card } from './components/common';

// Default imports
import LoginForm from './components/auth/LoginForm';
```

### Using Context
```typescript
import { useAuth } from './contexts/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, logout } = useAuth();
  // Use auth state
}
```

### Form Validation
```typescript
import { useForm } from 'react-hook-form';

const { register, handleSubmit, formState: { errors } } = useForm();
```

### Animations
```typescript
import { motion } from 'framer-motion';

<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5 }}
>
  Content
</motion.div>
```

---

This guide provides a quick reference to all components and their usage in the ATS Resume Checker application.
