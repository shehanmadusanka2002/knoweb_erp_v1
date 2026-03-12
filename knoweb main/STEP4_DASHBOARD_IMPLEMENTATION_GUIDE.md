# STEP 4: Dynamic Dashboard Implementation - Complete Guide

## ✅ Implementation Complete

**Frontend:** Knoweb Main Portal  
**Port:** 5173  
**Technology:** React 19 + TypeScript + Vite + Tailwind CSS  
**Purpose:** Dynamic SSO dashboard that displays subscribed systems and enables seamless navigation

---

## 📦 Files Created/Modified

### 1. **subscriptionApi.ts** (NEW)
**Location:** `knoweb main/src/services/subscriptionApi.ts`

**Purpose:** API service layer for subscription access endpoints

**Functions:**
- `getMySubscribedSystems(orgId)` - Fetch all subscribed systems
- `checkSystemAccess(orgId, systemCode)` - Check specific system access
- `getCompanyStatus(orgId)` - Get company status
- `checkSubscriptionServiceHealth()` - Health check

**TypeScript Interface:**
```typescript
export interface SystemAccessResponse {
  orgId: number;
  companyName: string;
  contactEmail: string;
  status: 'ACTIVE' | 'BLOCKED' | 'PENDING';
  subscribedSystems: string[];
  isActive: boolean;
  isBlocked: boolean;
  createdAt: string;
  statusMessage: string;
  systemCount: number;
}
```

---

### 2. **Dashboard.tsx** (NEW)
**Location:** `knoweb main/src/pages/Dashboard.tsx`

**Purpose:** Main dashboard component with dynamic system cards

**Key Features:**
✅ Extracts `orgId` and JWT token from localStorage  
✅ Calls subscription API on component mount  
✅ Conditionally renders Ginuma and Inventory cards  
✅ Handles blocked/pending accounts  
✅ Secure JWT token passing via URL parameter and sessionStorage  
✅ Beautiful gradient UI with Tailwind CSS  
✅ Loading and error states  
✅ Logout functionality  

**States Handled:**
1. **Loading** - Shows spinner while fetching data
2. **Error** - Displays error message with retry button
3. **No Systems** - Shows message when no systems are subscribed
4. **Active Dashboard** - Displays system cards based on subscriptions

**System Launch Flow:**
```typescript
handleSystemLaunch(systemCode, frontendUrl) {
  // 1. Get JWT token from localStorage
  // 2. Store in sessionStorage for target system
  // 3. Open system in new tab with token parameter
  // 4. Target system can pick up token from URL or sessionStorage
}
```

---

### 3. **vite.config.ts** (UPDATED)
**Location:** `knoweb main/vite.config.ts`

**Changes:**
- ✅ Updated port from 5174 to **5173**

```typescript
server: {
  port: 5173,  // ← Changed from 5174
  proxy: {
    '/api': {
      target: 'http://localhost:8082',
      changeOrigin: true,
    }
  }
}
```

---

### 4. **App.tsx** (UPDATED)
**Location:** `knoweb main/src/App.tsx`

**Changes:**
- ✅ Added Dashboard import
- ✅ Added `/dashboard` route

```typescript
import Dashboard from './pages/Dashboard';

<Routes>
  {/* Authentication Routes */}
  <Route path="/dashboard" element={<Dashboard />} />
  {/* ... other routes */}
</Routes>
```

---

## 🔧 Environment Variables

### Create `.env` file
**Location:** `knoweb main/.env`

```env
# Subscription Service API
VITE_SUBSCRIPTION_API_URL=http://localhost:8091/api/subscriptions

# System Frontend URLs
VITE_GINUMA_URL=http://localhost:5176
VITE_INVENTORY_URL=http://localhost:5174
```

**Usage in Code:**
```typescript
const API_BASE_URL = import.meta.env.VITE_SUBSCRIPTION_API_URL || 'http://localhost:8091/api/subscriptions';
```

---

## 🔐 Authentication Flow

### How Login Should Set Up localStorage

After successful login (in your Login component), store:

```typescript
// Login.tsx - After successful authentication
const loginSuccess = (response) => {
  // Store user details
  const userDetails = {
    orgId: response.orgId,           // From backend
    companyName: response.companyName,
    email: response.email,
    role: response.role
  };
  localStorage.setItem('userDetails', JSON.stringify(userDetails));
  
  // Store JWT token
  localStorage.setItem('token', response.jwtToken);
  
  // Redirect to dashboard
  navigate('/dashboard');
};
```

### Example Login Component Structure

```typescript
// src/pages/Login.tsx (Create if not exists)
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({ email: '', password: '' });

  const handleLogin = async (e) => {
    e.preventDefault();
    
    try {
      // Call your authentication service (identity-service port 8088)
      const response = await fetch('http://localhost:8088/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });

      if (!response.ok) throw new Error('Login failed');

      const data = await response.json();
      
      // Store in localStorage
      localStorage.setItem('userDetails', JSON.stringify({
        orgId: data.orgId,
        companyName: data.companyName,
        email: data.email,
        role: data.role
      }));
      localStorage.setItem('token', data.jwtToken);
      
      // Redirect to dashboard
      navigate('/dashboard');
    } catch (error) {
      console.error('Login error:', error);
      alert('Login failed. Please check your credentials.');
    }
  };

  return (
    // ... login form UI
  );
};

export default Login;
```

---

## 🚀 How It Works - Complete Flow

### 1. User Login
```
User enters credentials
  ↓
POST /api/auth/login (identity-service:8088)
  ↓
Backend validates & returns JWT + orgId
  ↓
Frontend stores in localStorage:
  - userDetails: { orgId, companyName, email, role }
  - token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  ↓
Redirect to /dashboard
```

### 2. Dashboard Loads
```
Dashboard.tsx mounts
  ↓
useEffect runs
  ↓
Read orgId from localStorage.getItem('userDetails')
  ↓
Call getMySubscribedSystems(orgId)
  ↓
GET http://localhost:8091/api/subscriptions/my-systems/{orgId}
  ↓
Receive SystemAccessResponse:
{
  "orgId": 100,
  "companyName": "Acme Corp",
  "subscribedSystems": ["GINUMA", "INVENTORY"],
  "isActive": true,
  "systemCount": 2
}
  ↓
Render system cards based on subscribedSystems array
```

### 3. User Clicks System Card
```
User clicks "Launch Ginuma ERP"
  ↓
handleSystemLaunch('GINUMA', 'http://localhost:5176')
  ↓
Get JWT token from localStorage
  ↓
Store in sessionStorage:
  - sso_token: "eyJhbG..."
  - sso_orgId: "100"
  ↓
Open new tab: http://localhost:5176?token=eyJhbG...
  ↓
Target system picks up token from:
  - URL parameter: new URLSearchParams(window.location.search).get('token')
  - OR sessionStorage: sessionStorage.getItem('sso_token')
  ↓
Target system validates token
  ↓
User is logged into target system (SSO complete!)
```

---

## 🎨 Dashboard UI Features

### Visual Elements
- ✅ **Gradient Background** - Animated purple/blue gradients
- ✅ **Glass Morphism** - Backdrop blur effects
- ✅ **Company Header** - Shows company name, email, status badge
- ✅ **System Cards** - Conditionally rendered based on subscriptions
- ✅ **Icons** - Lucide React icons (Briefcase, Package, etc.)
- ✅ **Hover Effects** - Scale transform and shadow transitions
- ✅ **Loading State** - Animated spinner
- ✅ **Error State** - User-friendly error messages
- ✅ **Responsive** - Mobile and desktop layouts

### Status Badges
- 🟢 **ACTIVE** - Green badge - "Your account is active and all systems are accessible"
- 🔴 **BLOCKED** - Red badge - "Your account has been blocked. Please contact support"
- 🟡 **PENDING** - Yellow badge - "Your account is pending approval"

---

## 🧪 Testing Guide

### Prerequisites
1. ✅ Subscription service running (port 8091)
2. ✅ Test data in subscription_db (org_id 100-500 from Step 3)
3. ✅ Knoweb main frontend running (port 5173)

### Test Scenario 1: GINUMA-Only User

**Setup:**
```typescript
// In browser console or Login component
localStorage.setItem('userDetails', JSON.stringify({
  orgId: 100,
  companyName: 'Test Ginuma Corp',
  email: 'test@ginuma.com',
  role: 'ADMIN'
}));
localStorage.setItem('token', 'test_jwt_token_12345');
```

**Navigate:** `http://localhost:5173/dashboard`

**Expected Result:**
- ✅ Dashboard loads successfully
- ✅ Only **Ginuma ERP** card is displayed
- ✅ Inventory card is NOT shown
- ✅ Company name shows "Test Ginuma Corp"
- ✅ Status badge shows "ACTIVE" (green)
- ✅ System count shows "1"

**Test Launch:**
- Click "Launch Ginuma ERP" button
- New tab opens: `http://localhost:5176?token=test_jwt_token_12345`

---

### Test Scenario 2: Multi-System User

**Setup:**
```typescript
localStorage.setItem('userDetails', JSON.stringify({
  orgId: 300,
  companyName: 'Test Multi Corp',
  email: 'test@multi.com',
  role: 'ADMIN'
}));
localStorage.setItem('token', 'test_jwt_token_67890');
```

**Navigate:** `http://localhost:5173/dashboard`

**Expected Result:**
- ✅ Both **Ginuma ERP** and **Inventory System** cards displayed
- ✅ System count shows "2"
- ✅ Both launch buttons functional

---

### Test Scenario 3: Blocked Account

**Setup:**
```typescript
localStorage.setItem('userDetails', JSON.stringify({
  orgId: 400,
  companyName: 'Blocked Corp',
  email: 'blocked@test.com',
  role: 'ADMIN'
}));
localStorage.setItem('token', 'test_jwt_token_blocked');
```

**Navigate:** `http://localhost:5173/dashboard`

**Expected Result:**
- ✅ Dashboard loads but shows error
- ✅ Red error message: "Your account has been blocked. Please contact support"
- ✅ Status badge shows "BLOCKED" (red)
- ✅ Systems may still be visible but with warning

---

### Test Scenario 4: No Session (Not Logged In)

**Setup:**
```typescript
localStorage.clear();
```

**Navigate:** `http://localhost:5173/dashboard`

**Expected Result:**
- ✅ Error message: "No user session found. Please log in."
- ✅ Automatically redirects to `/login` after 2 seconds

---

### Test Scenario 5: Invalid Org ID

**Setup:**
```typescript
localStorage.setItem('userDetails', JSON.stringify({
  orgId: 99999,  // Non-existent org
  companyName: 'Invalid Corp',
  email: 'invalid@test.com',
  role: 'ADMIN'
}));
localStorage.setItem('token', 'test_jwt_token_invalid');
```

**Navigate:** `http://localhost:5173/dashboard`

**Expected Result:**
- ✅ Error message: "Organization not found. Please contact support."
- ✅ Retry button available

---

## 🔌 Target System Integration

### How Ginuma/Inventory Frontends Should Handle SSO

**Option 1: URL Parameter (Recommended)**

```typescript
// src/App.tsx or main entry point
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function App() {
  const navigate = useNavigate();

  useEffect(() => {
    // Check for SSO token in URL
    const params = new URLSearchParams(window.location.search);
    const ssoToken = params.get('token');

    if (ssoToken) {
      // Validate token with backend
      validateSSOToken(ssoToken).then(isValid => {
        if (isValid) {
          // Store token locally
          localStorage.setItem('token', ssoToken);
          
          // Remove token from URL for security
          window.history.replaceState({}, document.title, window.location.pathname);
          
          // Navigate to dashboard
          navigate('/dashboard');
        } else {
          alert('Invalid SSO token');
          navigate('/login');
        }
      });
    }
  }, [navigate]);

  return (
    // ... app routes
  );
}
```

**Option 2: SessionStorage**

```typescript
// Check sessionStorage for SSO token
const ssoToken = sessionStorage.getItem('sso_token');
const ssoOrgId = sessionStorage.getItem('sso_orgId');

if (ssoToken) {
  // Validate and use token
  localStorage.setItem('token', ssoToken);
  sessionStorage.clear(); // Clear after use
}
```

---

## 📋 Integration Checklist

### Backend Requirements (Step 2 & 3)
- [ ] Subscription service running on port 8091
- [ ] Database migrations executed (Step 1)
- [ ] Test data inserted in subscription_db
- [ ] Endpoints responding:
  - `GET /api/subscriptions/my-systems/{orgId}`
  - `GET /api/subscriptions/health`

### Frontend Requirements (Step 4)
- [ ] Node.js and npm installed
- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file created with API URLs
- [ ] Dashboard component created
- [ ] API service created
- [ ] Routes configured in App.tsx
- [ ] Port set to 5173 in vite.config.ts

### Testing Requirements
- [ ] Can manually set localStorage (browser console)
- [ ] Can access http://localhost:5173/dashboard
- [ ] Cards render based on subscribed systems
- [ ] Launch buttons open correct URLs
- [ ] JWT token passed to target systems
- [ ] Error states display correctly
- [ ] Loading states work properly

---

## 🚀 Running the Dashboard

### 1. Install Dependencies
```bash
cd "knoweb main"
npm install
```

### 2. Create Environment File
```bash
# Create .env file
echo VITE_SUBSCRIPTION_API_URL=http://localhost:8091/api/subscriptions > .env
```

### 3. Start Development Server
```bash
npm run dev
```

**Output:**
```
  VITE v7.2.4  ready in 324 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### 4. Set Up Test Session

**Open Browser Console** (F12) and run:
```javascript
// Set up test user
localStorage.setItem('userDetails', JSON.stringify({
  orgId: 100,
  companyName: 'Test Ginuma Corp',
  email: 'test@ginuma.com',
  role: 'ADMIN'
}));
localStorage.setItem('token', 'test_jwt_token_12345');

// Navigate to dashboard
window.location.href = '/dashboard';
```

### 5. Verify Dashboard Loads
- ✅ Company header displays "Test Ginuma Corp"
- ✅ Ginuma ERP card visible
- ✅ Status badge shows "ACTIVE"
- ✅ Launch button functional

---

## 🎯 Production Deployment Considerations

### Security Enhancements

1. **HTTPS Only** - Use HTTPS in production
```typescript
const API_BASE_URL = 'https://api.yourdomain.com/api/subscriptions';
```

2. **Secure Token Storage** - Consider using httpOnly cookies instead of localStorage
```typescript
// Instead of localStorage
document.cookie = `token=${jwtToken}; Secure; HttpOnly; SameSite=Strict`;
```

3. **Token Validation** - Always validate JWT on backend
```typescript
// Before rendering dashboard
await fetch('/api/auth/validate-token', {
  headers: { 'Authorization': `Bearer ${token}` }
});
```

4. **CORS Configuration** - Restrict origins in production
```typescript
// Backend CORS config
@CrossOrigin(origins = {"https://yourdomain.com"})
```

### Performance Optimizations

1. **Lazy Loading** - Load dashboard components on demand
```typescript
const Dashboard = lazy(() => import('./pages/Dashboard'));
```

2. **Caching** - Cache API responses
```typescript
const cachedResponse = sessionStorage.getItem('systemsCache');
if (cachedResponse && !isStale) {
  setSystemData(JSON.parse(cachedResponse));
}
```

3. **Error Boundaries** - Wrap dashboard in error boundary
```typescript
<ErrorBoundary fallback={<ErrorPage />}>
  <Dashboard />
</ErrorBoundary>
```

---

## 🐛 Troubleshooting

### Issue 1: "Cannot read property 'orgId' of null"

**Cause:** No userDetails in localStorage

**Solution:**
```typescript
// Check if user is logged in
const userDetailsStr = localStorage.getItem('userDetails');
if (!userDetailsStr) {
  navigate('/login');
  return;
}
```

---

### Issue 2: CORS Error

**Cause:** Subscription service not configured for port 5173

**Solution:** Update subscription service CORS:
```java
@CrossOrigin(origins = {
    "http://localhost:5173",  // Add this
    "http://localhost:3000",
    "http://localhost:5176",
    "http://localhost:5174"
})
```

---

### Issue 3: 404 Not Found for API

**Cause:** Subscription service not running

**Solution:**
```bash
cd subscription-service/backend
mvn spring-boot:run
```

**Verify:** `curl http://localhost:8091/api/subscriptions/health`

---

### Issue 4: Cards Not Rendering

**Cause:** subscribedSystems array empty or wrong format

**Solution:** Check database:
```sql
SELECT org_id, subscribed_systems 
FROM company_tenant 
WHERE org_id = 100;

-- Should return: ["GINUMA"] or ["INVENTORY"] or ["GINUMA", "INVENTORY"]
```

---

### Issue 5: Port 5173 Already in Use

**Cause:** Another app using port 5173

**Solution:**
```bash
# Kill process on port 5173 (Windows)
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Or change port in vite.config.ts
server: { port: 5175 }
```

---

## 📊 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     User Browser                            │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │  Knoweb Main Portal (localhost:5173)                    │ │
│ │  ┌──────────────┐                                       │ │
│ │  │ Login Page   │ ──► localStorage: {orgId, token}     │ │
│ │  └──────────────┘                                       │ │
│ │         │                                                │ │
│ │         ▼                                                │ │
│ │  ┌──────────────┐                                       │ │
│ │  │  Dashboard   │                                       │ │
│ │  │  Component   │                                       │ │
│ │  └──────┬───────┘                                       │ │
│ │         │                                                │ │
│ │         │ GET /api/subscriptions/my-systems/100         │ │
│ │         ▼                                                │ │
│ └─────────┼─────────────────────────────────────────────────┘│
│           │                                                  │
└───────────┼──────────────────────────────────────────────────┘
            │
            ▼
┌───────────────────────────────────────────────┐
│  Subscription Service (localhost:8091)        │
│  ┌──────────────────────────────────────────┐ │
│  │ SubscriptionAccessController             │ │
│  └──────────┬───────────────────────────────┘ │
│             ▼                                  │
│  ┌──────────────────────────────────────────┐ │
│  │ SubscriptionAccessService                │ │
│  └──────────┬───────────────────────────────┘ │
│             ▼                                  │
│  ┌──────────────────────────────────────────┐ │
│  │ CompanyTenantRepository                  │ │
│  └──────────┬───────────────────────────────┘ │
│             │                                  │
└─────────────┼────────────────────────────────┘
              ▼
     ┌────────────────────┐
     │  MySQL Database    │
     │  subscription_db   │
     │  ─────────────────│
     │  company_tenant    │
     │  - org_id          │
     │  - subscribed_     │
     │    systems (JSON)  │
     └────────────────────┘
              │
              │ Response: subscribedSystems: ["GINUMA"]
              ▼
     ┌────────────────────┐
     │  Dashboard Shows:  │
     │  ┌──────────────┐  │
     │  │ Ginuma Card  │  │
     │  │ [Launch] ────┼──► http://localhost:5176?token=...
     │  └──────────────┘  │
     └────────────────────┘
```

---

## ✅ Step 4 Complete!

You now have a fully functional dynamic dashboard that:
- ✅ Reads user session from localStorage
- ✅ Fetches subscribed systems from subscription service
- ✅ Conditionally renders system cards
- ✅ Passes JWT tokens for SSO
- ✅ Handles all error states gracefully
- ✅ Provides beautiful UI/UX with Tailwind CSS

---

## 🎉 Next Steps

### Complete SSO Flow Implementation
1. **Create Login Component** (if not exists)
   - Authenticate with identity-service (port 8088)
   - Store orgId and JWT in localStorage
   - Redirect to `/dashboard`

2. **Update Ginuma Frontend** (port 5176)
   - Read token from URL parameter
   - Validate with backend
   - Auto-login user

3. **Update Inventory Frontend** (port 5174)
   - Read token from URL parameter
   - Validate with backend
   - Auto-login user

4. **Test Complete Flow**
   - Login → Dashboard → Launch Ginuma → Auto-login ✅
   - Login → Dashboard → Launch Inventory → Auto-login ✅

---

**Implementation Complete!** 🚀  
**Ready for full end-to-end testing!** ✨
