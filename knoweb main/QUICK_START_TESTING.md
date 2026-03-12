# 🚀 STEP 4 - Quick Start Guide

## Test the Dashboard in 5 Minutes!

### Prerequisites
✅ Subscription service running on port 8091  
✅ Test data in subscription_db (from Step 3)

---

## Option 1: Quick Test (No Login Required)

### 1. Start the Frontend
```powershell
cd "knoweb main"
npm install  # If not already installed
npm run dev
```

### 2. Open Browser
Navigate to: `http://localhost:5173/dashboard`

### 3. Set Up Test Session (Browser Console)

**Press F12** to open browser console, then paste:

#### Test GINUMA-Only User (org_id: 100)
```javascript
localStorage.setItem('userDetails', JSON.stringify({
  orgId: 100,
  companyName: 'Test Ginuma Corp',
  email: 'test@ginuma.com',
  role: 'ADMIN'
}));
localStorage.setItem('token', 'test_jwt_token_ginuma_12345');
window.location.reload();
```

**Expected Result:**
- ✅ Dashboard loads with company header
- ✅ Only **Ginuma ERP** card visible
- ✅ Status badge shows "ACTIVE" (green)
- ✅ System count shows "1"

---

#### Test Multi-System User (org_id: 300)
```javascript
localStorage.setItem('userDetails', JSON.stringify({
  orgId: 300,
  companyName: 'Test Multi Corp',
  email: 'test@multi.com',
  role: 'ADMIN'
}));
localStorage.setItem('token', 'test_jwt_token_multi_67890');
window.location.reload();
```

**Expected Result:**
- ✅ Both **Ginuma ERP** and **Inventory System** cards visible
- ✅ System count shows "2"
- ✅ Both launch buttons functional

---

#### Test Blocked User (org_id: 400)
```javascript
localStorage.setItem('userDetails', JSON.stringify({
  orgId: 400,
  companyName: 'Blocked Corp',
  email: 'blocked@test.com',
  role: 'ADMIN'
}));
localStorage.setItem('token', 'test_jwt_token_blocked');
window.location.reload();
```

**Expected Result:**
- ✅ Error message: "Your account has been blocked"
- ✅ Status badge shows "BLOCKED" (red)

---

## Option 2: Test with Login Page

### 1. Navigate to Login
Open: `http://localhost:5173/login`

### 2. Mock Authentication
Since identity-service might not be fully set up yet, you can:

**Temporary Solution:** Modify `Login.tsx` for testing:

```typescript
// In Login.tsx, replace the API call with:
const handleSubmit = async (e: FormEvent) => {
  e.preventDefault();
  
  // Mock successful login for testing
  const mockData = {
    jwtToken: 'mock_jwt_token_12345',
    orgId: 100,
    companyName: 'Test Ginuma Corp',
    email: formData.email,
    role: 'ADMIN'
  };
  
  localStorage.setItem('userDetails', JSON.stringify({
    orgId: mockData.orgId,
    companyName: mockData.companyName,
    email: mockData.email,
    role: mockData.role
  }));
  localStorage.setItem('token', mockData.jwtToken);
  navigate('/dashboard');
};
```

---

## Verify System Launch

### Test Ginuma Launch

1. Click **"Launch Ginuma ERP"** button
2. New tab should open: `http://localhost:5176?token=test_jwt_token_ginuma_12345`
3. Check browser console for sessionStorage:
   ```javascript
   sessionStorage.getItem('sso_token');  // Should contain token
   sessionStorage.getItem('sso_orgId');  // Should contain orgId
   ```

### Test Inventory Launch

1. Click **"Launch Inventory System"** button
2. New tab should open: `http://localhost:5174?token=...`
3. Same token passing mechanism

---

## API Response Verification

### Check if Subscription Service is Working

```powershell
# Test health endpoint
curl http://localhost:8091/api/subscriptions/health

# Expected: {"status":"UP","service":"Subscription Access Service"}
```

```powershell
# Test data fetch
curl http://localhost:8091/api/subscriptions/my-systems/100

# Expected: JSON with subscribedSystems array
```

---

## Troubleshooting

### Dashboard Shows "Loading..." Forever

**Cause:** Subscription service not running

**Solution:**
```powershell
cd subscription-service/backend
mvn spring-boot:run
```

---

### CORS Error in Browser Console

**Error:** `Access to fetch at 'http://localhost:8091/api/subscriptions/my-systems/100' from origin 'http://localhost:5173' has been blocked by CORS policy`

**Solution:** Add port 5173 to subscription service CORS:

```java
// SubscriptionAccessController.java
@CrossOrigin(origins = {
    "http://localhost:5173",  // ← Make sure this is present
    "http://localhost:3000",
    "http://localhost:5176",
    "http://localhost:5174"
})
```

Restart subscription service after change.

---

### "Organization not found" Error

**Cause:** Test data not in database

**Solution:**
```sql
-- Run this in MySQL
USE subscription_db;

INSERT INTO company_tenant (org_id, company_name, contact_email, status, subscribed_systems, created_at)
VALUES (100, 'Test Ginuma Corp', 'test@ginuma.com', 'ACTIVE', '["GINUMA"]', NOW());
```

---

### Port 5173 Already in Use

**Error:** `Port 5173 is in use, trying another one...`

**Solution 1:** Kill existing process
```powershell
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

**Solution 2:** Change port in `vite.config.ts`
```typescript
server: { port: 5175 }
```

---

## Test Checklist

After setup, verify:

- [ ] Frontend runs on http://localhost:5173
- [ ] Login page accessible at /login
- [ ] Dashboard accessible at /dashboard
- [ ] Setting localStorage manually works
- [ ] Dashboard fetches data from API
- [ ] Ginuma card shows for org_id 100
- [ ] Inventory card shows for org_id 200
- [ ] Both cards show for org_id 300
- [ ] Launch buttons open new tabs
- [ ] JWT token passed to target systems
- [ ] Logout button clears localStorage
- [ ] Error states display correctly
- [ ] Loading spinner shows while fetching

---

## Quick Debug Commands

```javascript
// In browser console (F12)

// Check what's in localStorage
console.log(localStorage.getItem('userDetails'));
console.log(localStorage.getItem('token'));

// Clear session and test again
localStorage.clear();

// Test API directly
fetch('http://localhost:8091/api/subscriptions/my-systems/100')
  .then(r => r.json())
  .then(console.log);
```

---

## Next Steps After Testing

1. **Implement Real Authentication**
   - Set up identity-service (port 8088)
   - Update Login.tsx to call real API
   - Handle JWT validation

2. **Configure Target Systems**
   - Update Ginuma frontend (5176) to accept SSO tokens
   - Update Inventory frontend (5174) to accept SSO tokens
   - Implement token validation on both

3. **Add Registration Flow**
   - Create Register.tsx component
   - Call unified registration API from Step 2
   - Handle system selection during registration

4. **Security Enhancements**
   - Use HTTPS in production
   - Implement refresh tokens
   - Add token expiration handling
   - Use httpOnly cookies instead of localStorage

---

## 🎉 Success Indicators

When everything is working:
- ✅ Login redirects to dashboard
- ✅ Dashboard shows correct systems for user
- ✅ Clicking system card opens new tab
- ✅ Target system auto-logs in user
- ✅ No CORS errors in console
- ✅ No 404 errors for API calls

**Ready to test!** 🚀
