# 🔧 JWT Role Extraction Debugging Guide

## ✅ What Was Fixed

### 1. **Ginuma Backend JwtAuthenticationFilter**
- ✅ Changed `logger.debug()` → `logger.info()` for role extraction
- ✅ Added detailed logging of ALL claims in token
- ✅ Enhanced `extractRoles()` to check 3 claim names:
  - `"roles"` (plural) - identity-service uses this
  - `"role"` (singular) - legacy/other systems
  - `"authorities"` - some OAuth systems
- ✅ Logs exact type of each claim (List, String, null)
- ✅ Shows count of extracted roles
- ✅ Logs final granted authorities

### 2. **Identity-Service JwtAuthenticationFilter**
- ✅ Added INFO-level logging for roles extracted from token
- ✅ Shows granted authorities count

### 3. **Database Schema**
- ✅ Added `ROLE_COMPANY` to RoleName enum
- ✅ Created SQL script to insert role and assign to users

---

## 🚀 Testing Steps

### **Step 1: Run SQL Script**
```bash
# Connect to MySQL:
mysql -u root -p

# Run the script:
USE identity_db;
SOURCE c:/Users/Shehan/Desktop/new_erp/Knoweb_inventory/identity-service/ADD_ROLE_COMPANY.sql

# IMPORTANT: Edit line 23 to set your email:
# SET @user_email = 'your-actual-email@example.com';

# Then uncomment line 29 to assign role:
# INSERT IGNORE INTO user_roles (user_id, role_id) VALUES (@user_id, @role_id);
```

### **Step 2: Start Services**
```powershell
# Terminal 1 - Identity Service
cd c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\identity-service
mvn spring-boot:run

# Terminal 2 - Ginuma Backend
cd c:\Users\Shehan\Desktop\new_erp\Ginuma_new_updates\ginum-backend-main
mvn spring-boot:run

# Terminal 3 - Ginuma Frontend
cd c:\Users\Shehan\Desktop\new_erp\Ginuma_new_updates\ginum-frontend-main
npm run dev
```

### **Step 3: Login via SSO**
1. Go to Dashboard: http://localhost:5173
2. Click "Launch Ginuma"
3. SSO redirects to Ginuma

### **Step 4: Check Logs**

#### **Expected Identity-Service Logs:**
```
🔐 Identity-Service JWT Filter - User: john@company.com | Roles from token: [ROLE_COMPANY]
✅ Granted Authorities: [ROLE_COMPANY] (count: 1)
✅ Authentication set for user: john@company.com with authorities: [ROLE_COMPANY]
```

#### **Expected Ginuma Backend Logs:**
```
✅ JWT validation successful!
📋 ALL CLAIMS: {username=john@company.com, email=john@company.com, userId=123, orgId=456, roles=[ROLE_COMPANY], ...}
📧 Extracted - username: john@company.com, userId: 123, orgId: 456
🎭 Extracted roles from JWT: [ROLE_COMPANY] (count: 1)
🏢 Set tenant context to orgId: 456
   ↳ Mapping role 'ROLE_COMPANY' → authority 'ROLE_COMPANY'
🔐 Final Granted Authorities (count: 1): [ROLE_COMPANY]
✅ Authentication set in SecurityContext: john@company.com with authorities: [ROLE_COMPANY]
```

### **Step 5: Test API Endpoint**
Open browser console and run:
```javascript
const response = await fetch('http://localhost:8081/api/companies/456', {
  headers: {
    'Authorization': 'Bearer ' + localStorage.getItem('auth_token')
  }
});
console.log('Status:', response.status);
console.log('Data:', await response.json());
```

**Expected:** Status 200 (not 403)

---

## 🔍 Troubleshooting

### **Issue: Logs show "NO ROLES FOUND IN TOKEN"**
**Cause:** User doesn't have roles assigned in database when login token was generated

**Fix:**
```sql
-- Check user's current roles:
SELECT u.email, GROUP_CONCAT(r.name) as roles
FROM users u
LEFT JOIN user_roles ur ON u.id = ur.user_id
LEFT JOIN roles r ON ur.role_id = r.id
WHERE u.email = 'your-email@example.com'
GROUP BY u.email;

-- Assign ROLE_COMPANY:
INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u, roles r
WHERE u.email = 'your-email@example.com'
AND r.name = 'ROLE_COMPANY';

-- Re-login to get new token with roles
```

### **Issue: Logs show "roles claim: null"**
**Cause:** Token was generated before ROLE_COMPANY was assigned

**Fix:**
1. Clear localStorage: `localStorage.clear()`
2. Re-login to get fresh token

### **Issue: Logs show "roles claim: [] (type: ArrayList)"**
**Cause:** User has empty roles list in database

**Fix:** Same as first issue - assign ROLE_COMPANY and re-login

### **Issue: Still getting 403 Forbidden**
**Possible causes:**
1. ❌ Token doesn't have roles → Check "NO ROLES FOUND" error in logs
2. ❌ Wrong endpoint URL → Check SecurityConfig for path pattern
3. ❌ JWT secret mismatch → Verify both services use same secret
4. ❌ Token expired → Check token expiration time (86400000 ms = 24 hours)

**Debug:**
```javascript
// Decode JWT token to see what's inside:
const token = localStorage.getItem('auth_token');
const payload = JSON.parse(atob(token.split('.')[1]));
console.log('Token payload:', payload);
console.log('Roles in token:', payload.roles || payload.role);
```

---

## 📊 Log Analysis

### **Good Log Pattern:**
```
🎭 Extracted roles from JWT: [ROLE_COMPANY] (count: 1)
   ↳ Mapping role 'ROLE_COMPANY' → authority 'ROLE_COMPANY'
🔐 Final Granted Authorities (count: 1): [ROLE_COMPANY]
✅ Authentication set
```
→ **Everything correct!**

### **Bad Log Pattern #1:**
```
🔍 Attempting to extract roles from claims...
   'roles' claim: null (type: null)
   'role' claim: null (type: null)
   'authorities' claim: null (type: null)
❌ NO ROLES FOUND IN TOKEN!
🔐 Final Granted Authorities (count: 0): []
```
→ **User has no roles in database. Assign ROLE_COMPANY.**

### **Bad Log Pattern #2:**
```
🎭 Extracted roles from JWT: [ROLE_COMPANY] (count: 1)
   ↳ Mapping role 'ROLE_COMPANY' → authority 'ROLE_COMPANY'
🔐 Final Granted Authorities (count: 1): [ROLE_COMPANY]
❌ Access is denied (403 Forbidden)
```
→ **SecurityConfig expects different role. Check hasRole() in SecurityConfig.**

---

## 🎯 Quick Verification Checklist

- [ ] `ROLE_COMPANY` exists in `roles` table
- [ ] User has `ROLE_COMPANY` in `user_roles` table
- [ ] JWT secret matches in both services (line 14 of both configs)
- [ ] Token contains `"roles": ["ROLE_COMPANY"]` (decode JWT)
- [ ] Ginuma logs show "Extracted roles: [ROLE_COMPANY]"
- [ ] Ginuma logs show "Granted Authorities: [ROLE_COMPANY]"
- [ ] No 403 errors in browser console

---

## 📝 Summary

**Root Cause:** Your JWT filter wasn't logging at INFO level, making it hard to debug why roles weren't being extracted.

**Solution:** Added comprehensive INFO-level logging that shows:
1. ✅ Raw token claims
2. ✅ Role extraction attempts for all claim names
3. ✅ Type of each claim (List/String/null)
4. ✅ Role-to-authority mapping
5. ✅ Final granted authorities count

Now you can see **exactly** what's in the token and whether roles are being extracted properly!
