# STEP 2: Backend Orchestrator Logic - Implementation Guide

## Overview
Complete backend implementation for Unified SSO Registration Flow with strict database isolation.

---

## Files Created

### 1. DTOs (Data Transfer Objects)
Location: `identity-service/src/main/java/com/inventory/identity/dto/`

- **UnifiedRegistrationRequest.java** - Main registration request from frontend
- **UnifiedRegistrationResponse.java** - Registration response to frontend
- **GinumaTenantSetupRequest.java** - DTO for Ginuma system setup
- **InventoryOrgSetupRequest.java** - DTO for Inventory system setup
- **SystemSetupResponse.java** - Generic response from system setup

### 2. Entities
Location: `identity-service/src/main/java/com/inventory/identity/model/`

- **CompanyTenant.java** - Updated with `subscribed_systems` JSON column

### 3. Repositories
Location: `identity-service/src/main/java/com/inventory/identity/repository/`

- **CompanyTenantRepository.java** - Data access for company_tenant table

### 4. Utilities
Location: `identity-service/src/main/java/com/inventory/identity/util/`

- **JsonListConverter.java** - JPA converter for JSON array column

### 5. Configuration
Location: `identity-service/src/main/java/com/inventory/identity/config/`

- **RestClientConfig.java** - RestTemplate and WebClient beans

### 6. Service Layer
Location: `identity-service/src/main/java/com/inventory/identity/service/`

- **RegistrationOrchestratorService.java** - Main orchestration logic

### 7. Controller
Location: `identity-service/src/main/java/com/inventory/identity/controller/`

- **RegistrationOrchestratorController.java** - REST API endpoint

---

## Architecture Flow

```
Frontend
   │
   ├─→ POST /api/auth/register/unified
   │   {
   │     email, password, companyName,
   │     selectedSystem: "GINUMA" or "INVENTORY"
   │   }
   │
   ▼
RegistrationOrchestratorController
   │
   ▼
RegistrationOrchestratorService
   │
   ├─→ Step 1: Validate (email uniqueness, etc.)
   │
   ├─→ Step 2: Generate unique org_id
   │
   ├─→ Step 3: Save to identity_db.users
   │   │   (SSO credentials)
   │   │
   │   └─→ UserRepository.save()
   │
   ├─→ Step 4: Save to subscription_db.company_tenant
   │   │   (org info + subscribed_systems JSON)
   │   │
   │   └─→ CompanyTenantRepository.save()
   │
   └─→ Step 5: Route to System Setup
       │
       ├─→ IF selectedSystem == "GINUMA"
       │   │
       │   └─→ RestTemplate.POST → http://localhost:8081/api/tenant/setup
       │       │   (saves to ginuma_db)
       │       │
       │       └─→ GinumaTenantSetupRequest
       │
       └─→ IF selectedSystem == "INVENTORY"
           │
           └─→ RestTemplate.POST → http://localhost:8086/api/users/org/setup
               │   (saves to user_db)
               │
               └─→ InventoryOrgSetupRequest
```

---

## Database Isolation Strategy

### identity_db.users
```sql
-- Stores SSO credentials for ALL users
INSERT INTO users (email, password, org_id, is_active)
VALUES ('admin@acme.com', '$2a$10$encrypted...', 100, true);
```

### subscription_db.company_tenant
```sql
-- Stores company info + subscribed systems
INSERT INTO company_tenant (org_id, company_name, contact_email, subscribed_systems, status)
VALUES (100, 'Acme Corp', 'admin@acme.com', '["GINUMA"]', 'ACTIVE');
```

### ginuma_db (IF system = GINUMA)
```sql
-- Ginuma-specific company/tenant data
-- Handled by Ginuma backend at POST /api/tenant/setup
```

### user_db (IF system = INVENTORY)
```sql
-- Inventory-specific organization data
-- Handled by User Service at POST /api/users/org/setup
```

**KEY POINT:** Each system manages its own database. The orchestrator only routes the request.

---

## Configuration Required

### 1. Add to `application.properties`
```properties
# Subscription Database Configuration (for CompanyTenant entity)
subscription.datasource.url=jdbc:mysql://localhost:3306/subscription_db
subscription.datasource.username=root
subscription.datasource.password=1234
subscription.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# System Endpoints
system.ginuma.setup.url=http://localhost:8081/api/tenant/setup
system.inventory.setup.url=http://localhost:8086/api/users/org/setup

# RestTemplate Timeouts
rest.template.connect.timeout=10000
rest.template.read.timeout=30000
```

### 2. Add Dependency to `pom.xml`
```xml
<!-- For RestTemplate -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
</dependency>

<!-- For JSON processing -->
<dependency>
    <groupId>com.fasterxml.jackson.core</groupId>
    <artifactId>jackson-databind</artifactId>
</dependency>

<!-- For validation -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-validation</artifactId>
</dependency>
```

### 3. Update `EntityManagerFactory` for Multiple Databases

Since you're accessing both `identity_db` and `subscription_db`, configure:

**IdentityDbConfig.java:**
```java
@Configuration
@EnableJpaRepositories(
    basePackages = "com.inventory.identity.repository",
    excludeFilters = @ComponentScan.Filter(type = FilterType.ASSIGNABLE_TYPE, value = CompanyTenantRepository.class),
    entityManagerFactoryRef = "identityEntityManagerFactory",
    transactionManagerRef = "identityTransactionManager"
)
public class IdentityDbConfig {
    // Configure identity_db datasource
}
```

**SubscriptionDbConfig.java:**
```java
@Configuration
@EnableJpaRepositories(
    basePackages = "com.inventory.identity.repository",
    includeFilters = @ComponentScan.Filter(type = FilterType.ASSIGNABLE_TYPE, value = CompanyTenantRepository.class),
    entityManagerFactoryRef = "subscriptionEntityManagerFactory",
    transactionManagerRef = "subscriptionTransactionManager"
)
public class SubscriptionDbConfig {
    // Configure subscription_db datasource
}
```

---

## API Endpoints

### 1. Unified Registration
```
POST http://localhost:8088/api/auth/register/unified
Content-Type: application/json

{
  "companyName": "Acme Corporation",
  "email": "admin@acme.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890",
  "selectedSystem": "GINUMA",
  "address": "123 Main St",
  "city": "New York",
  "country": "USA",
  "industry": "Technology"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Registration completed successfully",
  "userId": 1,
  "email": "admin@acme.com",
  "fullName": "John Doe",
  "orgId": 100,
  "orgName": "Acme Corporation",
  "tenantId": 1,
  "branchId": null,
  "subscribedSystems": ["GINUMA"],
  "registeredSystem": "GINUMA",
  "accountStatus": "ACTIVE",
  "isTrialAccount": true,
  "trialDaysRemaining": 14,
  "subscriptionStartDate": "2026-03-10T00:00:00",
  "subscriptionEndDate": "2026-03-24T00:00:00",
  "redirectUrl": "http://localhost:5176/login",
  "nextAction": "LOGIN",
  "identityServiceUserId": 1,
  "subscriptionServiceCompanyId": 1,
  "systemSpecificOrgId": 100,
  "registeredAt": "2026-03-10T14:30:00"
}
```

**Response (Failure):**
```json
{
  "success": false,
  "message": "Email already registered: admin@acme.com",
  "registeredAt": "2026-03-10T14:30:00"
}
```

### 2. Health Check
```
GET http://localhost:8088/api/auth/register/health
```

### 3. Get Available Systems
```
GET http://localhost:8088/api/auth/register/systems
```

---

## System-Specific Endpoints (To Be Implemented)

### Ginuma ERP System
**Endpoint:** `http://localhost:8081/api/tenant/setup`  
**Method:** POST  
**Request Body:** GinumaTenantSetupRequest  
**Database:** ginuma_db

**Expected Response:**
```json
{
  "success": true,
  "message": "Ginuma tenant setup completed",
  "orgId": 100,
  "companyId": 1,
  "userId": 1,
  "databaseName": "ginuma_db"
}
```

### Inventory System
**Endpoint:** `http://localhost:8086/api/users/org/setup`  
**Method:** POST  
**Request Body:** InventoryOrgSetupRequest  
**Database:** user_db

**Expected Response:**
```json
{
  "success": true,
  "message": "Organization setup completed",
  "orgId": 100,
  "branchId": 1,
  "userId": 1,
  "databaseName": "user_db"
}
```

---

## Testing Guide

### 1. Test Registration with Ginuma
```bash
curl -X POST http://localhost:8088/api/auth/register/unified \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Test Ginuma Corp",
    "email": "ginuma@test.com",
    "password": "Test123!",
    "firstName": "Test",
    "lastName": "User",
    "selectedSystem": "GINUMA",
    "phoneNumber": "+1234567890"
  }'
```

### 2. Test Registration with Inventory
```bash
curl -X POST http://localhost:8088/api/auth/register/unified \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Test Inventory Corp",
    "email": "inventory@test.com",
    "password": "Test123!",
    "firstName": "Test",
    "lastName": "User",
    "selectedSystem": "INVENTORY",
    "branchName": "Main Warehouse",
    "branchCode": "WH01"
  }'
```

### 3. Verify Database Entries

**identity_db.users:**
```sql
SELECT id, email, org_id, is_active, created_at 
FROM users 
WHERE email IN ('ginuma@test.com', 'inventory@test.com');
```

**subscription_db.company_tenant:**
```sql
SELECT org_id, company_name, contact_email, subscribed_systems, status
FROM company_tenant
WHERE contact_email IN ('ginuma@test.com', 'inventory@test.com');
```

---

## Error Handling

The orchestrator handles these error scenarios:

1. **Duplicate Email:** Returns 400 Bad Request
2. **Invalid System Selection:** Returns 400 Bad Request
3. **Ginuma Setup Failure:** Continues with partial registration, logs error
4. **Inventory Setup Failure:** Continues with partial registration, logs error
5. **Database Connection Error:** Returns 500 Internal Server Error

**Note:** Even if system-specific setup fails, the user and company tenant are created. The user can retry system setup later via admin panel.

---

## Next Steps

After implementing Step 2:

✅ **STEP 1 COMPLETE** - Database migrations executed  
✅ **STEP 2 COMPLETE** - Backend orchestrator implemented  
⏭️ **STEP 3** - Implement system-specific setup endpoints:
   - Ginuma: `POST /api/tenant/setup`
   - Inventory: `POST /api/users/org/setup`
⏭️ **STEP 4** - Build frontend registration form with system selection

---

## Production Considerations

1. **Transaction Management:**
   - Use `@Transactional` with proper rollback strategy
   - Consider Saga pattern for distributed transactions

2. **Async Processing:**
   - Consider making system setup calls async with `@Async`
   - Use message queue (RabbitMQ/Kafka) for better reliability

3. **Security:**
   - Add rate limiting on registration endpoint
   - Implement CAPTCHA for bot protection
   - Add email verification step

4. **Monitoring:**
   - Log all registration attempts
   - Track success/failure rates per system
   - Alert on high failure rates

5. **Retry Logic:**
   - Implement retry mechanism for system setup failures
   - Use exponential backoff
   - Store failed attempts for manual review

---

**Files Location:**
```
Knoweb_inventory/identity-service/src/main/java/com/inventory/identity/
├── controller/
│   └── RegistrationOrchestratorController.java
├── service/
│   └── RegistrationOrchestratorService.java
├── dto/
│   ├── UnifiedRegistrationRequest.java
│   ├── UnifiedRegistrationResponse.java
│   ├── GinumaTenantSetupRequest.java
│   ├── InventoryOrgSetupRequest.java
│   └── SystemSetupResponse.java
├── model/
│   └── CompanyTenant.java (updated)
├── repository/
│   └── CompanyTenantRepository.java
├── config/
│   └── RestClientConfig.java
└── util/
    └── JsonListConverter.java
```

Ready for STEP 3 implementation!
