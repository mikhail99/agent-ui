# DeepCode Dashboard - Quick Start Guide

## 🚀 Getting Started in 5 Minutes

### Prerequisites
- Node.js 18+ installed
- npm or yarn
- Terminal access

---

## ⚡ Fast Track (Already Running!)

Your DeepCode Dashboard is **already running**! 

### Access the Application
- **Frontend**: [http://localhost:3001](http://localhost:3001)
- **Backend API**: [http://localhost:3002](http://localhost:3002)

Just open your browser and navigate to `http://localhost:3001`!

---

## 🎮 How to Use

### 1. Choose Your Input Method

Click one of three options:

**📁 Upload File**
- Click the upload area or drag & drop
- Supports: PDF, DOCX, TXT, MD files
- Max size: 200MB

**🌐 Enter URL**
- Paste a research paper URL
- Works with: arXiv, IEEE, ACM, etc.
- Example: `https://arxiv.org/abs/2301.12345`

**💬 Chat Input**
- Describe what you want to build
- Minimum 20 characters
- Be specific about requirements

### 2. Configure Settings (Sidebar)

**Processing Options:**
- ✅ **Analyze References** - Extract cited papers
- ✅ **Enable Code Indexing** - Build searchable database

**Timeout:**
- Adjust slider: 1-10 minutes
- Default: 5 minutes

**Quick Presets:**
- 🚀 **Full Analysis** - All features enabled
- ⚡ **Quick Mode** - Fast processing, fewer features

### 3. Start Processing

Click **"🚀 Start Processing"**

Watch the workflow progress through stages:
1. 🚀 Initialize
2. 📊 Analyze
3. 📥 Download
4. 📋 Plan
5. 🔍 References
6. 📦 Repos
7. 🗂️ Index
8. ⚙️ Implement

### 4. View Results

When complete, explore tabs:
- **📊 Analysis** - Paper analysis results
- **📥 Download** - Download information
- **📦 Repositories** - Referenced repos
- **📄 Generated Files** - List of created files

**Download:** Click "💾 Download All Files"

### 5. Start New

Click **"🔄 Start New"** to process another paper

---

## 🛠️ If Servers Aren't Running

### Start Backend Server
```bash
cd /Users/mikhail/Documents/Papers/EVSSimultor/agent-ui/examples/deepcode-dashboard
node server.js
```

You should see: `🚀 Mock Backend Server running on http://localhost:3002`

### Start Frontend (New Terminal)
```bash
cd /Users/mikhail/Documents/Papers/EVSSimultor/agent-ui/examples/deepcode-dashboard
npm run dev
```

You should see: `VITE v5.x.x ready in XXX ms`

---

## 🎨 Features

### Theme Switching
Click the **☀️/🌙** button in the top-right to toggle between light and dark modes.

### Real-Time Progress
- Live progress bar
- Stage-by-stage visualization
- Time metrics (elapsed, remaining)
- Animated indicators

### Error Handling
- Clear error messages
- Full traceback available
- Retry functionality

### Responsive Design
- Works on desktop, tablet, mobile
- Adapts to screen size
- Touch-friendly on mobile

---

## 📱 Try These Examples

### Example 1: File Upload
1. Select "📁 Upload File"
2. Upload a PDF paper
3. Enable "Analyze References"
4. Click "Start Processing"

### Example 2: URL Input
1. Select "🌐 Enter URL"
2. Paste: `https://arxiv.org/abs/2106.09685`
3. Enable "Code Indexing"
4. Click "Start Processing"

### Example 3: Chat Mode
1. Select "💬 Chat Input"
2. Type: "I want to build a sentiment analysis system that processes social media posts in real-time using transformers"
3. Use "Quick Mode" preset
4. Click "Start Processing"

---

## 🔍 Exploring the UI

### Header
- **Logo & Title**: "🧬 DeepCode Dashboard"
- **Theme Toggle**: Switch between dark/light
- **Subtitle**: Shows purpose

### Sidebar (Left)
- **Settings Panel**: Configure options
- **Features List**: Capabilities overview
- **Status Info**: Current mode and status

### Main Content
- **Welcome Screen**: When no processing
- **Processing View**: During workflow
- **Results View**: When complete

### Footer
- Credits and library info

---

## 💡 Tips & Tricks

### Best Practices
- Use "Full Analysis" for research papers
- Use "Quick Mode" for simple code generation
- Enable indexing for large codebases
- Increase timeout for complex papers

### Performance
- Chat mode is fastest (5 stages vs 8)
- Disabling references speeds up processing
- Smaller files process faster

### Troubleshooting
- **"Failed to fetch"**: Backend server not running
- **Progress stuck**: Check browser console
- **Upload fails**: Check file size (<200MB)
- **Blank results**: Wait for processing to complete

---

## 🔗 Next Steps

### Connect to Real Backend
Replace the mock server with your actual DeepCode backend:

```tsx
// In your app
const { workflow, result, startWorkflow } = useWorkflow({
  apiEndpoint: 'https://your-backend.com/api/workflow',
});
```

### Customize Components
```tsx
import { PaperInput } from '@agent-ui/deepworkflow-ui';

<PaperInput
  onSubmit={handleSubmit}
  disabled={isProcessing}
  className="my-custom-class"
/>
```

### Add More Features
- File download functionality
- Result export (JSON, CSV)
- Workflow history
- User authentication
- Collaborative editing

---

## 📚 Additional Resources

- **Full Guide**: `DEEPCODE_UI_GUIDE.md`
- **Implementation Details**: `DEEPCODE_IMPLEMENTATION_SUMMARY.md`
- **Component API**: `packages/deepworkflow-ui/README.md`
- **Architecture**: `ARCHITECTURE.md`

---

## 🆘 Getting Help

### Check Console
Open browser DevTools (F12) → Console tab for error messages

### Check Network
DevTools → Network tab to see API calls

### Check Servers
Ensure both servers are running:
- Backend: `curl http://localhost:3002/api/workflow/test`
- Frontend: `curl http://localhost:3001`

### Common Issues

**Port Already in Use**
```bash
# Find and kill process
lsof -ti:3001 | xargs kill -9  # Frontend
lsof -ti:3002 | xargs kill -9  # Backend
```

**Dependencies Missing**
```bash
cd /Users/mikhail/Documents/Papers/EVSSimultor/agent-ui
npm install
```

**Build Errors**
```bash
cd packages/deepworkflow-ui
npm run build
```

---

## 🎉 You're Ready!

The DeepCode Dashboard is now running and ready to transform research papers into production code!

**Open [http://localhost:3001](http://localhost:3001) and start building!** 🚀

