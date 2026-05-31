# Quick Start Guide

Get up and running with ATS Resume Checker in minutes!

## 🚀 Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 🎯 First Steps

### 1. View the Landing Page
- Open your browser to the dev server URL (typically `http://localhost:5173`)
- Explore the landing page with all sections

### 2. Try Authentication
- Click "Get Started" or "Sign Up"
- Create an account (uses mock authentication)
- You'll be automatically redirected to the dashboard

### 3. Upload a Resume
- On the dashboard, drag and drop a PDF or DOCX file
- Or click to browse and select a file
- Wait 2 seconds for mock processing
- You'll be automatically redirected to results

### 4. View Results
- See your overall ATS score
- Check individual category scores
- Review keyword analysis
- Read AI-powered suggestions
- Check weak bullet points

## 📱 Test Responsive Design

### Desktop View (> 1024px)
- Sidebar navigation
- Multi-column layouts
- Hover effects

### Tablet View (768px - 1024px)
- Two-column grids
- Adaptive layouts

### Mobile View (< 768px)
- Single column
- Bottom navigation bar
- Touch-optimized

**How to Test**:
1. Open browser DevTools (F12)
2. Click device toolbar icon
3. Select different device sizes

## 🔐 Authentication Flow

### Login
```
Email: any@email.com
Password: any (min 6 characters)
```

### Mock Users
The app uses mock authentication. Any email/password combination will work!

### Protected Routes
Try accessing `/dashboard` without logging in - you'll be redirected to `/login`.

## 🎨 Customization Quick Tips

### Change Brand Colors
Edit `tailwind.config.js` or search for "blue-600" and "indigo-600" in components.

### Modify Logo
Update the logo in `src/components/common/Navbar.tsx` (line ~22).

### Update Pricing
Edit `src/components/landing/Pricing.tsx` to modify plans and prices.

### Add Real API
1. Update `VITE_API_URL` in `.env`
2. Modify `src/services/api.ts` for your endpoints
3. Update `src/contexts/AuthContext.tsx` for real auth
4. Replace mock data in `src/services/resume.ts`

## 🧪 Testing the Features

### File Upload
1. Go to Dashboard
2. Drag a PDF/DOCX file to the upload area
3. Or click to browse
4. File should be validated (< 5MB, PDF/DOCX only)

### Resume History
1. Upload multiple resumes
2. View them in the history section
3. Click the eye icon to view results
4. Click the trash icon to delete

### Navigation
1. Use the sidebar (desktop) or bottom nav (mobile)
2. Try all menu items:
   - Dashboard
   - My Resumes
   - Analytics (shows dashboard for now)
   - Settings

### Settings Page
1. Click Settings in sidebar
2. Update profile info
3. View subscription details
4. Change password section

## 📊 Understanding the Mock Data

### Resume Analysis
Mock data shows realistic ATS scores:
- Overall: 78%
- Keyword Match: 72%
- Formatting: 85%
- Skills: 80%
- Experience: 75%
- Education: 70%

### Keywords
- **Found**: JavaScript, React, TypeScript, Node.js, API, Git
- **Missing**: Docker, Kubernetes, AWS, CI/CD, Microservices

### Suggestions
5 priority-based suggestions across different categories.

### Weak Bullet Points
3 example bullet points that need improvement.

## 🎬 Demo Flow

Perfect walkthrough for showing the app:

1. **Start at Landing Page**
   - Scroll through hero, features, pricing
   - Show testimonials and FAQ

2. **Sign Up**
   - Click "Get Started"
   - Fill out signup form
   - Show validation

3. **Dashboard**
   - View statistics
   - Upload a resume
   - Show file validation

4. **Results Page**
   - Explain overall score
   - Show score breakdown
   - Review keyword analysis
   - Read through suggestions

5. **Mobile View**
   - Switch to mobile DevTools
   - Show bottom navigation
   - Demonstrate responsive layout

## 🔧 Common Tasks

### Add a New Page
1. Create component in `src/pages/`
2. Add route in `src/App.tsx`
3. Add navigation link if needed

### Create a New Component
1. Add file in appropriate `src/components/` folder
2. Follow existing naming conventions
3. Import and use in your page

### Modify Colors
Search and replace these gradient combinations:
- `from-blue-600 to-indigo-600`
- `from-green-600 to-emerald-600`
- `from-yellow-600 to-orange-600`
- `from-red-600 to-rose-600`

### Update Mock Data
Edit `src/services/resume.ts`:
- `mockResumeAnalysis()` function
- Modify scores, keywords, suggestions

## 🐛 Troubleshooting

### Build Errors
```bash
# Clear cache and rebuild
rm -rf node_modules dist
npm install
npm run build
```

### Port Already in Use
```bash
# Vite will automatically use next available port
# Or specify port in vite.config.ts
```

### TypeScript Errors
```bash
# Check for type errors
npm run build
```

## 📚 Learn More

- **README.md** - Full project overview
- **IMPLEMENTATION_SUMMARY.md** - Detailed feature list
- **COMPONENT_GUIDE.md** - Component documentation

## 🎯 Next Steps

### For Development
1. Connect to real backend API
2. Implement actual resume parsing
3. Add payment processing (Stripe)
4. Set up email notifications
5. Add analytics tracking

### For Production
1. Set up environment variables
2. Configure API endpoints
3. Set up error tracking (Sentry)
4. Add monitoring
5. Configure CDN
6. Set up CI/CD pipeline

## 💡 Pro Tips

1. **Hot Module Replacement**: Changes auto-reload in dev mode
2. **Type Safety**: TypeScript catches errors before runtime
3. **Component Reuse**: Use Button, Card components consistently
4. **Mock Data**: Easy to replace with real API calls
5. **Responsive First**: Test on mobile during development

---

**Need Help?** Check the documentation files or explore the well-commented code!

Happy coding! 🚀
