# NEW_ERP Workspace - Complete Services Integration Guide

**Version:** 3.0  
**Last Updated:** 2024  
**Workspace Location:** `C:\Users\Shehan\Desktop\new_erp`

---

## 📋 Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Complete System Architecture](#2-complete-system-architecture)
3. [All Services Inventory](#3-all-services-inventory)
4. [Integration Architecture](#4-integration-architecture)
5. [Authentication & Security](#5-authentication--security)
6. [Database Architecture](#6-database-architecture)
7. [Complete Setup Guide](#7-complete-setup-guide)
8. [API Documentation](#8-api-documentation)
9. [Frontend Integration](#9-frontend-integration)
10. [Super Admin Process & Management](#10-super-admin-process--management)
11. [Deployment Guide](#11-deployment-guide)
12. [Testing & Validation](#12-testing--validation)
13. [Troubleshooting](#13-troubleshooting)
14. [Maintenance & Operations](#14-maintenance--operations)

---

## 1. Executive Summary

### 1.1 Platform Overview

The **NEW_ERP Platform** is a comprehensive multi-tenant enterprise resource planning system consisting of **FOUR major applications** integrated through Single Sign-On (SSO) and REST APIs:

| Application | Type | Purpose | Status |
|-------------|------|---------|--------|
| **Main Dashboard** | Frontend Portal | Subscription management, SSO hub, unified dashboard | ✅ Production Ready |
| **Knoweb Inventory** | Microservices | Complete inventory, warehouse, order management system | ✅ Production Ready |
| **Ginuma ERP** | Monolithic | HR, Payroll, Accounting, CRM, Document Management | 🔧 Active Development |
| **Subscription Service** | Microservice | Multi-tenant subscriptions, company management, system access | ✅ Production Ready |

### 1.2 Key Features

- ✅ **Multi-Tenant Architecture** - Complete tenant isolation with shared infrastructure
- ✅ **Single Sign-On (SSO)** - JWT-based authentication across all systems
- ✅ **Microservices Architecture** - 15+ independent services with service discovery
- ✅ **RESTful APIs** - Comprehensive API-first design
- ✅ **Role-Based Access Control** - Granular permissions (currently bypassed for development)
- ✅ **Industry-Specific Features** - Manufacturing, Retail, Pest Control, and more
- ✅ **Real-time Notifications** - Event-driven notification system
- ✅ **Centralized API Gateway** - Single entry point for all microservices
- ✅ **Subscription Management** - Flexible subscription plans and payment integration

### 1.3 Technology Stack

```
Frontend:  React 18 + Vite + TailwindCSS + React Router
Backend:   Spring Boot 3.2.x + Spring Cloud + Netflix Eureka
Security:  Spring Security + JWT (HS512)
Database:  MySQL 8.0 (13 separate databases)
Gateway:   Spring Cloud Gateway
Discovery: Netflix Eureka Server
Build:     Maven 3.9+
Runtime:   Java 17
```

---

## 2. Complete System Architecture

### 2.1 High-Level Architecture Diagram

```
┌──────────────────────────────────────────────────────────────────────┐
│                           INTERNET / USERS                            │
└─────────────────────────────┬────────────────────────────────────────┘
                              │
                              ▼
        ┌────────────────────────────────────────────────┐
        │    Main Dashboard (knoweb main)                │
        │    Port: 5173                                  │
        │    - Company Registration                      │
        │    - SSO Authentication Hub                    │
        │    - Subscription Management                   │
        │    - Unified System Navigation                 │
        └────┬─────────────────────┬─────────────────────┘
             │                     │
             │                     │
    ┌────────┴─────────┬───────────┴──────────┐
    │                  │                      │
    ▼                  ▼                      ▼
┌────────────┐  ┌─────────────┐  ┌────────────────────┐
│ Ginuma ERP │  │Subscription │  │ Knoweb Inventory   │
│ (Monolith) │  │  Service    │  │  (Microservices)   │
│            │  │             │  │                    │
│ Frontend:  │  │ Backend:    │  │ API Gateway:       │
│   5176     │  │   8091      │  │   8080             │
│            │  │ Frontend:   │  │                    │
│ Backend:   │  │   5175      │  │ Frontend:          │
│   8081     │  │   (3000)    │  │   5174             │
│            │  │             │  │                    │
└─────┬──────┘  └──────┬──────┘  └────┬───────────────┘
      │                │              │
      │                │              │
      │                │              ▼
      │                │        ┌────────────────────────────────┐
      │                │        │  Service Discovery (Eureka)    │
      │                │        │  Port: 8761                    │
      │                │        └────┬───────────────────────────┘
      │                │             │
      │                │             │  Services Registration
      │                │             │
      │                │        ┌────┴────────────────────────────┐
      │                │        │                                 │
      │                │    ┌───▼────┐  ┌──────────┐  ┌─────────┐
      │                │    │Identity│  │ Product  │  │Inventory│
      │                │    │Service │  │ Service  │  │ Service │
      │                │    │  8088  │  │  8082    │  │  8086   │
      │                │    └────────┘  └──────────┘  └─────────┘
      │                │
      │                │    ┌─────────┐  ┌──────────┐  ┌────────┐
      │                │    │  Order  │  │Warehouse │  │  User  │
      │                │    │ Service │  │ Service  │  │Service │
      │                │    │  8083   │  │  8084    │  │  8085  │
      │                │    └─────────┘  └──────────┘  └────────┘
      │                │
      │                │    ┌─────────┐  ┌──────────┐  ┌────────┐
      │                │    │Supplier │  │ Catalog  │  │Notify  │
      │                │    │ Service │  │ Service  │  │Service │
      │                │    │  8087   │  │  8089    │  │  8090  │
      │                │    └─────────┘  └──────────┘  └────────┘
      │                │
      │                │    ┌──────────┐
      │                │    │Reporting │
      │                │    │ Service  │
      │                │    │  8092    │
      │                │    └──────────┘
      │                │
      ▼                ▼                ▼
┌────────────────────────────────────────────────────────────────┐
│                    MySQL Database Servers                       │
│                                                                  │
│  - ginum_apps (Ginuma)           - identity_db                 │
│  - subscription_db               - product_db                  │
│  - inventory_db                  - order_db                    │
│  - warehouse_db                  - user_db                     │
│  - supplier_db                   - catalog_db                  │
│  - notification_db               - reporting_db                │
│                                                                  │
│  Total: 13 Databases                                            │
└────────────────────────────────────────────────────────────────┘
```

### 2.2 Integration Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    User Authentication Flow                      │
└─────────────────────────────────────────────────────────────────┘

1. User → Main Dashboard (localhost:5173)
2. User Registers Company or Logs In
3. Subscription Service validates credentials
4. JWT Token issued with claims:
   - userId, orgId, tenantId, branchId
   - industryType, roles, email
5. Main Dashboard stores token in localStorage
6. User navigates to Ginuma or Inventory
7. SSO: Token passed via URL parameter (?token=...)
8. Target app decodes JWT, extracts user data
9. Subsequent API calls include token in Authorization header
10. Each service validates JWT signature using shared secret
```

---

## 3. All Services Inventory

### 3.1 Frontend Services

| Service | Port | Framework | Purpose | Entry Point | Status |
|---------|------|-----------|---------|-------------|--------|
| **Main Dashboard** | 5173 | React + Vite | SSO Hub, Subscription Portal | `knoweb main/src/main.jsx` | ✅ Production |
| **Ginuma Frontend** | 5176 | React + Vite | HR/Payroll/Accounting UI | `Ginuma_new_updates/ginum-frontend-main/` | 🔧 Development |
| **Inventory Frontend** | 5174 | React + Vite | Inventory Management UI | `Knoweb_inventory/inventory-frontend/` | ✅ Production |
| **Super Admin Portal** | 5175 | React + Vite | Super Admin Dashboard (Company & Payment Management) | `subscription-service/frontend/` | ✅ Production |

### 3.2 Backend Services

#### Core Services

| Service | Port | Database | Eureka Name | Purpose | Status |
|---------|------|----------|-------------|---------|--------|
| **Service Discovery** | 8761 | - | eureka-server | Netflix Eureka - Service Registry | ✅ Running |
| **API Gateway** | 8080 | - | api-gateway | Spring Cloud Gateway - Request Routing | ✅ Running |
| **Identity Service** | 8088 | identity_db + subscription_db | identity-service | Authentication & Authorization | ✅ Running |

#### Knoweb Inventory Microservices

| Service | Port | Database | Eureka Name | Purpose | Status |
|---------|------|----------|-------------|---------|--------|
| **Product Service** | 8082 | product_db | product-service | Product catalog, SKUs, pricing | ✅ Running |
| **Inventory Service** | 8086 | inventory_db | inventory-service | Stock levels, movements, valuation | ✅ Running |
| **Order Service** | 8083 | order_db | order-service | Sales orders, purchase orders | ✅ Running |
| **Warehouse Service** | 8084 | warehouse_db | warehouse-service | Warehouse locations, zones, bins | ✅ Running |
| **User Service** | 8085 | user_db | user-service | User management, profiles | ✅ Running |
| **Supplier Service** | 8087 | supplier_db | supplier-service | Supplier management, procurement | ✅ Running |
| **Catalog Service** | 8089 | catalog_db | catalog-service | Product categories, attributes | ✅ Running |
| **Notification Service** | 8090 | notification_db | notification-service | Email, SMS, in-app notifications | ✅ Running |
| **Reporting Service** | 8092 | reporting_db | reporting-service | Analytics, dashboards, reports | ✅ Running |

#### Business Application Services

| Service | Port | Database | Eureka Name | Purpose | Status |
|---------|------|----------|-------------|---------|--------|
| **Ginuma Service** | 8081 | ginum_apps | ginuma-service | HR, Payroll, Accounting, CRM | 🔧 Development |
| **Subscription Service** | 8091 | subscription_db | subscription-service | Company subscriptions, payments | ✅ Running |

**Total Services:** 15 backend services + 4 frontend applications = **19 services**

### 3.3 Service Dependencies

```
Main Dashboard (5173)
├── Subscription Service (8091) - Direct HTTP calls
│   └── MySQL: subscription_db
└── SSO Integration → All other apps

Ginuma ERP (8081/5176)
├── MySQL: ginum_apps
├── JWT Authentication (shared secret)
└── Standalone (no Eureka integration)

Knoweb Inventory
├── API Gateway (8080) → Routes all requests
│   ├── Identity Service (8088)
│   ├── Product Service (8082)
│   ├── Inventory Service (8086)
│   ├── Order Service (8083)
│   ├── Warehouse Service (8084)
│   ├── User Service (8085)
│   ├── Supplier Service (8087)
│   ├── Catalog Service (8089)
│   ├── Notification Service (8090)
│   └── Reporting Service (8092)
└── Service Discovery (8761) - All services register here

Subscription Service (8091)
├── MySQL: subscription_db
├── Eureka Registration: YES
└── External Payment Gateway Integration
```

---

## 4. Integration Architecture

### 4.1 Single Sign-On (SSO) Integration

#### JWT Token Structure

```json
{
  "header": {
    "alg": "HS512",
    "typ": "JWT"
  },
  "payload": {
    "userId": 123,
    "orgId": 456,
    "tenantId": "ORG-001",
    "branchId": 789,
    "industryType": "MANUFACTURING",
    "roles": ["ROLE_ADMIN", "ROLE_USER"],
    "email": "user@company.com",
    "sub": "user@company.com",
    "iat": 1234567890,
    "exp": 1234654290
  },
  "signature": "..."
}
```

#### JWT Secret (Shared Across All Services)

```
5367566B59703373367639792F423F4528482B4D6251655468576D5A7134743777217A25432A462D4A614E645267556B58703272357538782F413F4428472B4B
```

**⚠️ CRITICAL:** All services MUST use the exact same JWT secret for token validation to work.

#### SSO Flow Sequence

```
1. User Registration/Login:
   POST http://localhost:5173/login
   ├── Frontend: Main Dashboard
   ├── Backend: Subscription Service (8091)
   └── Response: JWT Token

2. Token Storage:
   localStorage.setItem('token', jwtToken)
   localStorage.setItem('user', JSON.stringify(userData))

3. Navigate to Ginuma ERP:
   http://localhost:5176/?token={jwtToken}
   ├── Ginuma decodes JWT
   ├── Extracts userId, tenantId, industryType
   └── Stores in local state/context

4. Navigate to Inventory:
   http://localhost:5174/?token={jwtToken}
   ├── Inventory decodes JWT using jwtHelper.js
   ├── Populates full user object
   └── All API calls include Authorization header

5. API Requests with JWT:
   GET http://localhost:8080/api/products
   Headers:
     Authorization: Bearer {jwtToken}
     X-Tenant-ID: ORG-001
```

### 4.2 Cross-Application Navigation

#### Navigation Button (Standardized)

All applications now have a standardized "Go to Main Dashboard" button:

```jsx
// Located in: CrossAppNavButton.jsx
<button 
  onClick={() => window.location.href = 'http://localhost:5173/dashboard'}
  className="flex items-center gap-2 px-4 py-2"
>
  <Home className="w-5 h-5" />
  Go to Main Dashboard
</button>
```

**Navigation URLs:**

- Main Dashboard → Ginuma: `http://localhost:5176/?token={token}`
- Main Dashboard → Inventory: `http://localhost:5174/?token={token}`
- Ginuma → Main Dashboard: `http://localhost:5173/dashboard`
- Inventory → Main Dashboard: `http://localhost:5173/dashboard`

### 4.3 API Communication Patterns

#### Pattern 1: Frontend → API Gateway → Microservice

```
Request Flow:
1. Frontend (5174) → API Gateway (8080)
   GET http://localhost:8080/api/products

2. API Gateway → Service Discovery (8761)
   Lookup: product-service

3. API Gateway → Product Service (8082)
   Forward request with JWT validation

4. Product Service → MySQL (product_db)
   Query data

5. Response: Product Service → API Gateway → Frontend
```

#### Pattern 2: Frontend → Monolithic Backend (Ginuma)

```
Request Flow:
1. Frontend (5176) → Ginuma Backend (8081)
   GET http://localhost:8081/api/employees

2. Ginuma Backend → MySQL (ginum_apps)
   Query data

3. Response: Ginuma Backend → Frontend
```

#### Pattern 3: Frontend → Subscription Service (Direct)

```
Request Flow:
1. Main Dashboard (5173) → Subscription Service (8091)
   POST http://localhost:8091/api/subscriptions/access/{orgId}

2. Subscription Service → MySQL (subscription_db)
   Query company and subscription data

3. Response: Subscription Service → Main Dashboard
```

### 4.4 Service-to-Service Communication

```java
// Example: Order Service calling Product Service

@Service
public class OrderService {
    
    @Autowired
    private RestTemplate restTemplate;
    
    public ProductDTO getProductDetails(Long productId) {
        String url = "http://product-service/api/products/" + productId;
        return restTemplate.getForObject(url, ProductDTO.class);
    }
}
```

**Service Discovery:** `product-service` is resolved by Eureka to `http://localhost:8082`

---

## 5. Authentication & Security

### 5.1 Security Configuration

#### Current State (Development)

**⚠️ Role-Based Authorization DISABLED** for development (empty roles issue):

```java
// SecurityConfig.java (Ginuma Backend)
http.authorizeHttpRequests(auth -> auth
    .requestMatchers("/api/auth/**").permitAll()
    .requestMatchers("/api/public/**").permitAll()
    .anyRequest().authenticated() // Was: .hasRole("USER")
);
```

**Impact:** Any authenticated user can access all endpoints.

**TODO:** Restore role checks after populating user roles in database:
```java
.requestMatchers("/api/admin/**").hasRole("ADMIN")
.requestMatchers("/api/manager/**").hasAnyRole("ADMIN", "MANAGER")
.anyRequest().authenticated()
```

#### JWT Authentication Filter

```java
// JwtAuthenticationFilter.java (All Services)
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    
    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException {
        
        String token = extractToken(request);
        
        if (token != null && jwtUtil.validateToken(token)) {
            String username = jwtUtil.extractUsername(token);
            
            UsernamePasswordAuthenticationToken authentication = 
                new UsernamePasswordAuthenticationToken(
                    username, null, Collections.emptyList()
                );
            
            SecurityContextHolder.getContext()
                .setAuthentication(authentication);
        }
        
        filterChain.doFilter(request, response);
    }
    
    private String extractToken(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return null;
    }
}
```

### 5.2 CORS Configuration

```yaml
# application.yml (Identity Service)
cors:
  allowed-origins: http://localhost:5173,http://localhost:5174,http://localhost:5176,http://localhost:3000
  allowed-methods: GET,POST,PUT,DELETE,OPTIONS
  allowed-headers: "*"
  exposed-headers: Authorization
  allow-credentials: true
```

### 5.3 Multi-Tenant Isolation

#### Tenant Identification

```
HTTP Headers:
- Authorization: Bearer {jwt}
- X-Tenant-ID: ORG-001  (extracted from JWT)

JWT Claims:
- tenantId: "ORG-001"
- orgId: 456
- branchId: 789
```

#### Database-Level Isolation

```sql
-- All tables include tenant/organization columns
CREATE TABLE products (
    id BIGINT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    tenant_id VARCHAR(50) NOT NULL,
    name VARCHAR(255),
    -- ... other columns
    INDEX idx_org_tenant (organization_id, tenant_id)
);

-- All queries filter by tenant
SELECT * FROM products 
WHERE organization_id = ? 
  AND tenant_id = ?;
```

---

## 6. Database Architecture

### 6.1 Database Inventory

| Database Name | Owner Service | Port | Tables | Purpose | Size Est. |
|---------------|---------------|------|--------|---------|-----------|
| **subscription_db** | Subscription Service | 3306 | 8 | Companies, subscriptions, payments | Small |
| **identity_db** | Identity Service | 3306 | 5 | Users, auth tokens, sessions | Medium |
| **ginum_apps** | Ginuma Service | 3306 | 45+ | HR, Payroll, Accounting, CRM data | Large |
| **product_db** | Product Service | 3306 | 12 | Products, SKUs, pricing | Medium |
| **inventory_db** | Inventory Service | 3306 | 10 | Stock levels, movements, valuation | Large |
| **order_db** | Order Service | 3306 | 15 | Sales/purchase orders, line items | Large |
| **warehouse_db** | Warehouse Service | 3306 | 8 | Warehouses, zones, bins, locations | Medium |
| **user_db** | User Service | 3306 | 6 | User profiles, permissions | Medium |
| **supplier_db** | Supplier Service | 3306 | 7 | Suppliers, contacts, contracts | Medium |
| **catalog_db** | Catalog Service | 3306 | 10 | Categories, attributes, tags | Medium |
| **notification_db** | Notification Service | 3306 | 5 | Notifications, templates, logs | Medium |
| **reporting_db** | Reporting Service | 3306 | 12 | Reports, dashboards, metrics | Medium |

**Total:** 13 MySQL databases

### 6.2 Database Connection Configuration

```properties
# Standard MySQL Connection (All Services)
spring.datasource.url=jdbc:mysql://localhost:3306/{database_name}?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=1234
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA Configuration
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect
spring.jpa.properties.hibernate.format_sql=true
```

### 6.3 Key Database Relationships

```
subscription_db
├── companies (parent)
│   ├── id, company_name, tenant_id
│   └── One-to-Many: subscriptions
└── subscriptions
    ├── subscription_plans (enum: BASIC, PROFESSIONAL, ENTERPRISE)
    └── subscribed_systems (JSON array: ["INVENTORY", "GINUMA"])

identity_db
├── users
│   ├── id, email, password_hash
│   ├── organization_id (FK → subscription_db.companies)
│   └── tenant_id
└── refresh_tokens
    └── user_id (FK → users)

ginum_apps (Monolithic)
├── employees (tenantId, orgId)
├── payroll_records (employeeId, orgId)
├── accounts (orgId, branchId)
├── invoices (customerId, orgId)
└── ... 40+ more tables

product_db
├── products (organization_id, tenant_id)
│   └── One-to-Many: product_variants
└── product_variants
    └── product_id (FK → products)

inventory_db
├── stock_movements (organization_id, tenant_id)
│   ├── product_id (External: product_db.products)
│   └── warehouse_id (External: warehouse_db.warehouses)
└── stock_levels
    └── product_id, warehouse_id

order_db
├── orders (organization_id, tenant_id)
│   ├── customer_id (External: user_db.users)
│   └── One-to-Many: order_items
└── order_items
    ├── order_id (FK → orders)
    └── product_id (External: product_db.products)
```

### 6.4 Database Initialization

```sql
-- Create databases (Auto-created by Spring Boot)
CREATE DATABASE IF NOT EXISTS subscription_db;
CREATE DATABASE IF NOT EXISTS identity_db;
CREATE DATABASE IF NOT EXISTS ginum_apps;
CREATE DATABASE IF NOT EXISTS product_db;
CREATE DATABASE IF NOT EXISTS inventory_db;
CREATE DATABASE IF NOT EXISTS order_db;
CREATE DATABASE IF NOT EXISTS warehouse_db;
CREATE DATABASE IF NOT EXISTS user_db;
CREATE DATABASE IF NOT EXISTS supplier_db;
CREATE DATABASE IF NOT EXISTS catalog_db;
CREATE DATABASE IF NOT EXISTS notification_db;
CREATE DATABASE IF NOT EXISTS reporting_db;

-- Create MySQL user (if needed)
CREATE USER 'erp_user'@'localhost' IDENTIFIED BY '1234';
GRANT ALL PRIVILEGES ON *.* TO 'erp_user'@'localhost';
FLUSH PRIVILEGES;
```

---

## 7. Complete Setup Guide

### 7.1 Prerequisites

```
Required Software:
✅ Java Development Kit (JDK) 17 or higher
✅ Node.js 18+ and npm 9+
✅ MySQL 8.0
✅ Maven 3.9+
✅ Git
✅ VS Code or IntelliJ IDEA (recommended)

System Requirements:
- RAM: 16 GB minimum (all services running)
- Disk: 10 GB free space
- OS: Windows 10/11, macOS, or Linux
```

### 7.2 Database Setup

```powershell
# Step 1: Start MySQL Server
# Windows: MySQL should start automatically as a service
# Check status:
Get-Service MySQL*

# Step 2: Connect to MySQL
mysql -u root -p
# Password: 1234 (default)

# Step 3: Verify databases (will be auto-created on first run)
SHOW DATABASES;

# Optional: Create databases manually
CREATE DATABASE subscription_db;
CREATE DATABASE identity_db;
CREATE DATABASE ginum_apps;
CREATE DATABASE product_db;
CREATE DATABASE inventory_db;
CREATE DATABASE order_db;
CREATE DATABASE warehouse_db;
CREATE DATABASE user_db;
CREATE DATABASE supplier_db;
CREATE DATABASE catalog_db;
CREATE DATABASE notification_db;
CREATE DATABASE reporting_db;
```

### 7.3 Backend Services Setup

#### Step 1: Start Service Discovery (FIRST)

```powershell
cd "c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\service-discovery"
mvn clean install
mvn spring-boot:run
```

**Verify:** Open `http://localhost:8761` - Should see Eureka dashboard

#### Step 2: Start API Gateway (SECOND)

```powershell
cd "c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\api-gateway"
mvn clean install
mvn spring-boot:run
```

**Verify:** Check Eureka dashboard - `api-gateway` should be registered

#### Step 3: Start Identity Service (THIRD)

```powershell
cd "c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\identity-service"
mvn clean install
mvn spring-boot:run
```

**Verify:** Check Eureka dashboard - `identity-service` registered

#### Step 4: Start All Knoweb Inventory Microservices

```powershell
# Open multiple PowerShell terminals or use the start script:

# Product Service
cd "c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\product-service"
mvn spring-boot:run

# Inventory Service
cd "c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\inventory-service"
mvn spring-boot:run

# Order Service
cd "c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\order-service"
mvn spring-boot:run

# Warehouse Service
cd "c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\warehouse-service"
mvn spring-boot:run

# User Service
cd "c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\user-service"
mvn spring-boot:run

# Supplier Service
cd "c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\supplier-service"
mvn spring-boot:run

# Catalog Service
cd "c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\catalog-service"
mvn spring-boot:run

# Notification Service
cd "c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\notification-service"
mvn spring-boot:run

# Reporting Service
cd "c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\reporting-service"
mvn spring-boot:run
```

**Verify:** All 10+ services should appear in Eureka dashboard

#### Step 5: Start Subscription Service

```powershell
cd "c:\Users\Shehan\Desktop\new_erp\subscription-service\backend"
mvn clean install
mvn spring-boot:run
```

**Verify:** `http://localhost:8091/actuator/health` returns `{"status":"UP"}`

#### Step 6: Start Ginuma Service

```powershell
cd "c:\Users\Shehan\Desktop\new_erp\Ginuma_new_updates\ginum-backend-main"
mvn clean install
mvn spring-boot:run
```

**Verify:** `http://localhost:8081/actuator/health` returns `{"status":"UP"}`

### 7.4 Frontend Applications Setup

#### Main Dashboard

```powershell
cd "c:\Users\Shehan\Desktop\new_erp\knoweb main"
npm install
npm run dev
```

**Verify:** Open `http://localhost:5173` - Should see login/registration page

#### Ginuma Frontend

```powershell
cd "c:\Users\Shehan\Desktop\new_erp\Ginuma_new_updates\ginum-frontend-main"
npm install
npm run dev
```

**Verify:** Open `http://localhost:5176` - Should see Ginuma login

#### Inventory Frontend

```powershell
cd "c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\inventory-frontend"
npm install
npm run dev
```

**Verify:** Open `http://localhost:5174` - Should see Inventory login

#### Subscription Frontend (Optional)

```powershell
cd "c:\Users\Shehan\Desktop\new_erp\subscription-service\frontend"
npm install
npm run dev
```

**Verify:** Open `http://localhost:5175` or `http://localhost:3000`

### 7.5 Automated Startup Script

Create `start-all-services.ps1` in workspace root:

```powershell
# NEW_ERP Workspace - Start All Services
Write-Host "Starting NEW_ERP Platform..." -ForegroundColor Green

# Start Service Discovery
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\service-discovery'; mvn spring-boot:run"
Start-Sleep -Seconds 30

# Start API Gateway
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\api-gateway'; mvn spring-boot:run"
Start-Sleep -Seconds 20

# Start Identity Service
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\identity-service'; mvn spring-boot:run"
Start-Sleep -Seconds 20

# Start all microservices
$services = @(
    "product-service",
    "inventory-service",
    "order-service",
    "warehouse-service",
    "user-service",
    "supplier-service",
    "catalog-service",
    "notification-service",
    "reporting-service"
)

foreach ($service in $services) {
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\$service'; mvn spring-boot:run"
    Start-Sleep -Seconds 10
}

# Start Subscription Service
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\Shehan\Desktop\new_erp\subscription-service\backend'; mvn spring-boot:run"
Start-Sleep -Seconds 15

# Start Ginuma Service
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\Shehan\Desktop\new_erp\Ginuma_new_updates\ginum-backend-main'; mvn spring-boot:run"
Start-Sleep -Seconds 15

# Start Frontends
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\Shehan\Desktop\new_erp\knoweb main'; npm run dev"
Start-Sleep -Seconds 5
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\Shehan\Desktop\new_erp\Ginuma_new_updates\ginum-frontend-main'; npm run dev"
Start-Sleep -Seconds 5
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\inventory-frontend'; npm run dev"

Write-Host "All services started!" -ForegroundColor Green
Write-Host "Main Dashboard: http://localhost:5173" -ForegroundColor Cyan
Write-Host "Eureka Dashboard: http://localhost:8761" -ForegroundColor Cyan
```

**Run:** `.\start-all-services.ps1`

---

## 8. API Documentation

### 8.1 Authentication APIs

#### Register Company

```http
POST http://localhost:8091/api/organizations/register
Content-Type: application/json

{
  "companyName": "Acme Corporation",
  "contactEmail": "admin@acme.com",
  "contactPhone": "+1234567890",
  "address": "123 Business St, City",
  "adminUsername": "admin",
  "adminPassword": "SecurePass123!",
  "subscriptionPlan": "PROFESSIONAL",
  "subscribedSystems": ["INVENTORY", "GINUMA"]
}

Response:
{
  "orgId": 1,
  "tenantId": "ORG-001",
  "companyName": "Acme Corporation",
  "status": "ACTIVE",
  "message": "Organization registered successfully"
}
```

#### Login

```http
POST http://localhost:8091/api/auth/login
Content-Type: application/json

{
  "email": "admin@acme.com",
  "password": "SecurePass123!"
}

Response:
{
  "token": "eyJhbGciOiJIUzUxMiJ9...",
  "refreshToken": "refresh_token_here",
  "user": {
    "id": 123,
    "email": "admin@acme.com",
    "orgId": 1,
    "tenantId": "ORG-001",
    "industryType": "MANUFACTURING",
    "roles": ["ROLE_ADMIN"]
  }
}
```

### 8.2 System Access APIs

#### Get Company Systems

```http
GET http://localhost:8091/api/subscriptions/access/{orgId}
Authorization: Bearer {token}

Response:
{
  "orgId": 1,
  "companyName": "Acme Corporation",
  "tenantId": "ORG-001",
  "status": "ACTIVE",
  "isActive": true,
  "isBlocked": false,
  "subscribedSystems": [
    {
      "systemName": "INVENTORY",
      "displayName": "Knoweb Inventory",
      "description": "Complete inventory management system",
      "accessUrl": "http://localhost:5174",
      "icon": "warehouse"
    },
    {
      "systemName": "GINUMA",
      "displayName": "Ginuma ERP",
      "description": "HR, Payroll, and Accounting",
      "accessUrl": "http://localhost:5176",
      "icon": "briefcase"
    }
  ],
  "systemCount": 2,
  "createdAt": "2024-01-15T10:30:00",
  "statusMessage": "All systems operational"
}
```

### 8.3 Inventory APIs (via API Gateway)

#### Get All Products

```http
GET http://localhost:8080/api/products
Authorization: Bearer {token}
X-Tenant-ID: ORG-001

Response:
[
  {
    "id": 1,
    "name": "Product A",
    "sku": "PROD-001",
    "price": 99.99,
    "organizationId": 1,
    "tenantId": "ORG-001"
  }
]
```

#### Create Product

```http
POST http://localhost:8080/api/products
Authorization: Bearer {token}
X-Tenant-ID: ORG-001
Content-Type: application/json

{
  "name": "New Product",
  "sku": "PROD-NEW-001",
  "description": "Product description",
  "price": 149.99,
  "category": "Electronics"
}

Response:
{
  "id": 123,
  "name": "New Product",
  "sku": "PROD-NEW-001",
  "price": 149.99,
  "createdAt": "2024-01-15T14:30:00"
}
```

#### Get Inventory Levels

```http
GET http://localhost:8080/api/inventory/stock/{productId}
Authorization: Bearer {token}
X-Tenant-ID: ORG-001

Response:
{
  "productId": 1,
  "totalStock": 500,
  "availableStock": 450,
  "reservedStock": 50,
  "warehouses": [
    {
      "warehouseId": 1,
      "warehouseName": "Main Warehouse",
      "quantity": 300
    },
    {
      "warehouseId": 2,
      "warehouseName": "Secondary Warehouse",
      "quantity": 200
    }
  ]
}
```

### 8.4 Ginuma APIs

#### Get Employees

```http
GET http://localhost:8081/api/employees
Authorization: Bearer {token}

Response:
[
  {
    "id": 1,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@acme.com",
    "department": "Engineering",
    "position": "Software Engineer",
    "salary": 80000
  }
]
```

#### Create Payroll

```http
POST http://localhost:8081/api/payroll
Authorization: Bearer {token}
Content-Type: application/json

{
  "employeeId": 1,
  "month": "2024-01",
  "basicSalary": 80000,
  "allowances": 10000,
  "deductions": 5000
}

Response:
{
  "id": 456,
  "employeeId": 1,
  "netSalary": 85000,
  "paymentDate": "2024-01-31",
  "status": "PROCESSED"
}
```

### 8.5 API Gateway Routes

```properties
# API Gateway automatically routes based on service names:

http://localhost:8080/api/products/*      → product-service (8082)
http://localhost:8080/api/inventory/*     → inventory-service (8086)
http://localhost:8080/api/orders/*        → order-service (8083)
http://localhost:8080/api/warehouses/*    → warehouse-service (8084)
http://localhost:8080/api/users/*         → user-service (8085)
http://localhost:8080/api/suppliers/*     → supplier-service (8087)
http://localhost:8080/api/catalog/*       → catalog-service (8089)
http://localhost:8080/api/notifications/* → notification-service (8090)
http://localhost:8080/api/reports/*       → reporting-service (8092)
http://localhost:8080/api/auth/*          → identity-service (8088)
```

---

## 9. Frontend Integration

### 9.1 JWT Helper Utility

**File:** `Knoweb_inventory/inventory-frontend/src/utils/jwtHelper.js`

```javascript
/**
 * Decode JWT token without external libraries
 */
export const decodeJWT = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
};

/**
 * Extract user object from JWT token
 */
export const getUserFromToken = (token) => {
  const decoded = decodeJWT(token);
  if (!decoded) return null;

  return {
    id: decoded.userId,
    email: decoded.sub || decoded.email,
    orgId: decoded.orgId,
    tenantId: decoded.tenantId,
    branchId: decoded.branchId,
    industryType: decoded.industryType,
    roles: decoded.roles || [],
  };
};

/**
 * Check if token is expired
 */
export const isTokenExpired = (token) => {
  const decoded = decodeJWT(token);
  if (!decoded || !decoded.exp) return true;
  return decoded.exp * 1000 < Date.now();
};
```

### 9.2 Authentication Context

**File:** `Knoweb_inventory/inventory-frontend/src/contexts/AuthContext.jsx`

```javascript
import React, { createContext, useState, useEffect } from 'react';
import { getUserFromToken, isTokenExpired } from '../utils/jwtHelper';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize auth state from localStorage
    const storedToken = localStorage.getItem('token');
    const storedUser = JSON.parse(localStorage.getItem('user') || 'null');

    if (storedToken && !isTokenExpired(storedToken)) {
      // Decode token to ensure all fields are populated
      const decodedUser = getUserFromToken(storedToken);
      
      // Merge decoded data with stored user data
      const completeUser = {
        ...storedUser,
        ...decodedUser
      };

      setToken(storedToken);
      setUser(completeUser);
      
      // Update localStorage with complete user data
      localStorage.setItem('user', JSON.stringify(completeUser));
    } else {
      // Token expired or missing
      logout();
    }

    setLoading(false);
  }, []);

  const login = (newToken, userData) => {
    // Decode token to get all claims
    const decodedUser = getUserFromToken(newToken);
    
    // Merge provided data with decoded data
    const completeUser = {
      ...userData,
      ...decodedUser
    };

    setToken(newToken);
    setUser(completeUser);
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(completeUser));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
```

### 9.3 API Client with JWT

**File:** `Knoweb_inventory/inventory-frontend/src/utils/apiClient.js`

```javascript
import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:8080/api',
  timeout: 10000,
});

// Request interceptor: Add JWT token and tenant ID
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (user.tenantId) {
      config.headers['X-Tenant-ID'] = user.tenantId;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor: Handle 401 errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired - redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = 'http://localhost:5173/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
```

### 9.4 SSO Login Flow

**File:** `Knoweb_inventory/inventory-frontend/src/pages/Login.jsx`

```javascript
import React, { useEffect, useContext } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { getUserFromToken, isTokenExpired } from '../utils/jwtHelper';

const Login = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  useEffect(() => {
    // Check for SSO token in URL
    const token = searchParams.get('token');

    if (token && !isTokenExpired(token)) {
      // Decode JWT to extract user data
      const userData = getUserFromToken(token);

      if (userData) {
        // Login with decoded user data
        login(token, userData);
        navigate('/dashboard');
      } else {
        console.error('Failed to decode token');
      }
    }
  }, [searchParams, login, navigate]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">Logging you in...</h1>
        <p>Please wait while we authenticate your session.</p>
      </div>
    </div>
  );
};

export default Login;
```

---

## 10. Super Admin Process & Management

### 10.1 Overview

The Subscription Service includes a **Super Admin Portal** for managing all companies and approving subscription payments. This administrative interface provides centralized control over multi-tenant operations.

**Super Admin Capabilities:**
- ✅ View all registered companies
- ✅ Block/Unblock companies (access control)
- ✅ Approve subscription payments
- ✅ Extend subscription validity (1 year per approval)
- ✅ Monitor company statistics
- ✅ View pending payment requests

### 10.2 Super Admin Portal Access

#### Frontend URL
```
http://localhost:5175  (or http://localhost:3000)
```

#### Backend API Base
```
http://localhost:8091/api/superadmin/subscriptions
```

### 10.3 Setting Up Super Admin User

#### Option 1: Quick Setup (SQL Script)

Create `create-superadmin.sql`:

```sql
USE identity_db;

-- Create super admin user
-- Password: Admin@123 (BCrypt hashed)
INSERT INTO users (email, password, org_id, branch_id, is_active, created_at, updated_at)
VALUES (
  'superadmin@erp.com',
  '$2a$10$N9qo8uLOickgx2ZrKJaR7.TrZJgKVdDgr1Z6x/XVFfPTnGVUP5dTW',
  NULL,  -- Super admins don't belong to any organization
  NULL,
  true,
  NOW(),
  NOW()
);

-- Get the user ID
SET @user_id = LAST_INSERT_ID();

-- Assign SUPER_ADMIN role (if roles table exists)
INSERT INTO user_roles (user_id, role_id)
SELECT @user_id, id FROM roles WHERE name = 'SUPER_ADMIN'
WHERE EXISTS (SELECT 1 FROM roles WHERE name = 'SUPER_ADMIN');

-- Verify creation
SELECT 'Super Admin user created successfully!' AS Result;
SELECT id, email, is_active FROM users WHERE email = 'superadmin@erp.com';
```

Execute the script:
```powershell
mysql -u root -p < create-superadmin.sql
```

#### Option 2: Manual Database Entry

```sql
USE identity_db;

-- Generate password hash first (use BCrypt online tool)
-- For password "Admin@123": $2a$10$N9qo8uLOickgx2ZrKJaR7.TrZJgKVdDgr1Z6x/XVFfPTnGVUP5dTW

INSERT INTO users (email, password, org_id, branch_id, is_active, created_at, updated_at)
VALUES (
  'superadmin@erp.com',
  '$2a$10$N9qo8uLOickgx2ZrKJaR7.TrZJgKVdDgr1Z6x/XVFfPTnGVUP5dTW',
  NULL,
  NULL,
  true,
  NOW(),
  NOW()
);
```

#### Generate BCrypt Password Hash

**Using BCrypt Online Tool:**
1. Visit: https://bcrypt-generator.com/
2. Enter password: `Admin@123`
3. Rounds: 10
4. Copy generated hash

**Using Node.js:**
```javascript
const bcrypt = require('bcrypt');
const password = 'Admin@123';
const hash = bcrypt.hashSync(password, 10);
console.log('Hash:', hash);
```

**Using Java:**
```java
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
String password = "Admin@123";
String hash = encoder.encode(password);
System.out.println("Hash: " + hash);
```

### 10.4 Super Admin Login Process

#### Step 1: Start Frontend

```powershell
cd c:\Users\Shehan\Desktop\new_erp\subscription-service\frontend
npm install
npm run dev
```

**Access:** http://localhost:5175 or http://localhost:3000

#### Step 2: Login

**Credentials:**
- **Email:** `superadmin@erp.com`
- **Password:** `Admin@123` (or your custom password)

**Login Flow:**
```
1. User enters credentials in login form
2. Frontend sends POST to: http://localhost:8088/api/auth/login
   Body: { "username": "superadmin@erp.com", "password": "Admin@123" }
3. Identity Service validates credentials
4. JWT Token generated with claims:
   - userId, email, roles (SUPER_ADMIN)
   - Expiry: 24 hours
5. Token stored in localStorage
6. Redirect to Super Admin Dashboard
```

**Login API Request:**
```bash
curl -X POST http://localhost:8088/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "superadmin@erp.com",
    "password": "Admin@123"
  }'
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzUxMiJ9...",
  "refreshToken": "550e8400-e29b-41d4-a716-446655440000",
  "tokenType": "Bearer",
  "expiresIn": 86400000,
  "user": {
    "id": 1,
    "username": "superadmin",
    "email": "superadmin@erp.com",
    "roles": ["SUPER_ADMIN"]
  }
}
```

### 10.5 Super Admin Dashboard Features

#### Feature 1: Company Management

**API Endpoint:**
```http
GET http://localhost:8091/api/superadmin/subscriptions/companies
Authorization: Bearer {jwt_token}
```

**Functionality:**
- View all registered companies
- Display statistics: Total, Active, Blocked
- Real-time status badges (Green=Active, Red=Blocked)
- Company details: OrgId, Name, Email, Status, Created Date

**Sample Response:**
```json
[
  {
    "id": 1,
    "orgId": 456,
    "tenantId": "ORG-001",
    "companyName": "Acme Corporation",
    "contactEmail": "admin@acme.com",
    "contactPhone": "+1234567890",
    "status": "ACTIVE",
    "subscribedSystems": ["INVENTORY", "GINUMA"],
    "createdAt": "2024-01-15T10:30:00",
    "isActive": true,
    "isBlocked": false
  }
]
```

#### Feature 2: Block Company

**Process:**
1. Super admin identifies company to block
2. Clicks "Block" button in Company Management tab
3. Confirms action in dialog
4. System blocks company access

**API Endpoint:**
```http
PUT http://localhost:8091/api/superadmin/subscriptions/companies/{orgId}/block
Authorization: Bearer {jwt_token}
```

**Backend Logic:**
```java
public CompanyTenant blockCompany(Long orgId) {
    CompanyTenant company = findByOrgId(orgId);
    company.setStatus(CompanyStatus.BLOCKED);
    company.setIsBlocked(true);
    return save(company);
}
```

**Impact:**
- Company status changes to "BLOCKED"
- Users from that organization cannot access any subscribed systems
- `getAllowedSystemsForCompany(orgId)` returns empty list
- Login attempts succeed but system access denied

**Example Request:**
```bash
curl -X PUT http://localhost:8091/api/superadmin/subscriptions/companies/456/block \
  -H "Authorization: Bearer {token}"
```

**Response:**
```json
{
  "orgId": 456,
  "companyName": "Acme Corporation",
  "status": "BLOCKED",
  "isBlocked": true,
  "message": "Company blocked successfully"
}
```

#### Feature 3: Unblock Company

**API Endpoint:**
```http
PUT http://localhost:8091/api/superadmin/subscriptions/companies/{orgId}/unblock
Authorization: Bearer {jwt_token}
```

**Backend Logic:**
```java
public CompanyTenant unblockCompany(Long orgId) {
    CompanyTenant company = findByOrgId(orgId);
    company.setStatus(CompanyStatus.ACTIVE);
    company.setIsBlocked(false);
    return save(company);
}
```

**Example Request:**
```bash
curl -X PUT http://localhost:8091/api/superadmin/subscriptions/companies/456/unblock \
  -H "Authorization: Bearer {token}"
```

#### Feature 4: Payment Approvals

**Get Pending Payments API:**
```http
GET http://localhost:8091/api/superadmin/subscriptions/payments/pending
Authorization: Bearer {jwt_token}
```

**Response:**
```json
[
  {
    "id": 789,
    "companyTenant": {
      "orgId": 456,
      "companyName": "Acme Corporation"
    },
    "systemName": "GINUMA",
    "amount": 499.99,
    "proofDocumentUrl": "https://example.com/payment-proof.pdf",
    "approvalStatus": "PENDING",
    "createdAt": "2024-03-10T14:30:00"
  }
]
```

**Display:**
- List of all pending payments
- Company name, System, Amount, Proof Document
- Statistics: Total pending count, Sum of amounts
- Clickable proof document link (opens in new tab)

#### Feature 5: Approve Payment

**Process:**
1. Super admin reviews payment request
2. Clicks "View Proof" to verify payment document
3. Clicks "Approve" button
4. Confirms approval in dialog
5. System extends subscription by 1 year

**API Endpoint:**
```http
POST http://localhost:8091/api/superadmin/subscriptions/payments/{paymentId}/approve
Authorization: Bearer {jwt_token}
```

**Backend Logic:**
```java
public PaymentRecord approvePayment(Long paymentId) {
    // 1. Find payment record
    PaymentRecord payment = findPaymentById(paymentId);
    
    // 2. Validate status is PENDING
    if (payment.getApprovalStatus() != PENDING) {
        throw new IllegalStateException("Payment not pending");
    }
    
    // 3. Update payment status
    payment.setApprovalStatus(APPROVED);
    save(payment);
    
    // 4. Find corresponding subscription
    SystemSubscription subscription = findSubscription(
        payment.getCompanyTenant(),
        payment.getSystemName()
    );
    
    // 5. Update subscription status
    subscription.setStatus(PAID);
    
    // 6. Extend validUntil by 1 year
    LocalDate currentValidUntil = subscription.getValidUntil();
    LocalDate today = LocalDate.now();
    LocalDate newValidUntil;
    
    if (currentValidUntil == null || currentValidUntil.isBefore(today)) {
        // Expired or null: start from today
        newValidUntil = today.plusYears(1);
    } else {
        // Still valid: extend from current date
        newValidUntil = currentValidUntil.plusYears(1);
    }
    
    subscription.setValidUntil(newValidUntil);
    save(subscription);
    
    return payment;
}
```

**Example Request:**
```bash
curl -X POST http://localhost:8091/api/superadmin/subscriptions/payments/789/approve \
  -H "Authorization: Bearer {token}"
```

**Response:**
```json
{
  "id": 789,
  "approvalStatus": "APPROVED",
  "companyTenant": {
    "orgId": 456,
    "companyName": "Acme Corporation"
  },
  "systemName": "GINUMA",
  "amount": 499.99,
  "approvedAt": "2024-03-12T15:45:00",
  "subscription": {
    "status": "PAID",
    "validUntil": "2025-03-12"
  }
}
```

### 10.6 Super Admin API Reference

#### Complete API Endpoints

| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| **GET** | `/api/superadmin/subscriptions/companies` | Get all companies | List of CompanyTenant |
| **PUT** | `/api/superadmin/subscriptions/companies/{orgId}/block` | Block a company | Updated CompanyTenant |
| **PUT** | `/api/superadmin/subscriptions/companies/{orgId}/unblock` | Unblock a company | Updated CompanyTenant |
| **GET** | `/api/superadmin/subscriptions/payments/pending` | Get pending payments | List of PaymentRecord |
| **POST** | `/api/superadmin/subscriptions/payments/{paymentId}/approve` | Approve payment | Updated PaymentRecord |

#### Authentication
All requests require JWT token in header:
```
Authorization: Bearer {jwt_token}
```

### 10.7 Frontend Components

#### SuperAdminLogin.jsx
- Login form with username/password fields
- JWT authentication
- Error handling (401, 403)
- Token storage in localStorage

#### SuperAdminDashboard.jsx
- Main container with top navigation
- Tab-based navigation (Company Management, Payment Approvals)
- Logout functionality
- Responsive layout

#### CompanyManagementTab.jsx
- Company list table with statistics
- Block/Unblock buttons
- Status badges (Active=Green, Blocked=Red)
- Refresh functionality
- Confirmation dialogs

#### PaymentApprovalsTab.jsx
- Pending payments table
- Payment statistics (Count, Total Amount)
- View Proof button (opens document in new tab)
- Approve button with confirmation
- Currency formatting (USD)

### 10.8 Database Schema

#### CompanyTenant Table
```sql
CREATE TABLE company_tenant (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    org_id BIGINT UNIQUE NOT NULL,
    tenant_id VARCHAR(50) UNIQUE NOT NULL,
    company_name VARCHAR(255) NOT NULL,
    contact_email VARCHAR(255),
    contact_phone VARCHAR(50),
    address TEXT,
    status VARCHAR(50) DEFAULT 'ACTIVE',  -- ACTIVE, BLOCKED, SUSPENDED
    is_active BOOLEAN DEFAULT true,
    is_blocked BOOLEAN DEFAULT false,
    subscribed_systems JSON,  -- ["INVENTORY", "GINUMA"]
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### PaymentRecord Table
```sql
CREATE TABLE payment_record (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    company_tenant_id BIGINT NOT NULL,
    system_name VARCHAR(50) NOT NULL,  -- GINUMA, INVENTORY
    amount DECIMAL(10, 2) NOT NULL,
    proof_document_url VARCHAR(500),
    approval_status VARCHAR(50) DEFAULT 'PENDING',  -- PENDING, APPROVED, REJECTED
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approved_at TIMESTAMP NULL,
    FOREIGN KEY (company_tenant_id) REFERENCES company_tenant(id)
);
```

#### SystemSubscription Table
```sql
CREATE TABLE system_subscription (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    company_tenant_id BIGINT NOT NULL,
    system_name VARCHAR(50) NOT NULL,  -- GINUMA, INVENTORY
    status VARCHAR(50) DEFAULT 'TRIAL',  -- TRIAL, PAID, EXPIRED
    trial_end_date DATE,
    valid_until DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_tenant_id) REFERENCES company_tenant(id)
);
```

### 10.9 Subscription Lifecycle

#### Phase 1: Registration (TRIAL)
```
1. Company registers via Main Dashboard
2. CompanyTenant created with status=ACTIVE
3. SystemSubscription created with:
   - status=TRIAL
   - trialEndDate=today+30days
   - validUntil=null
4. User can access systems until trial expires
```

#### Phase 2: Payment Submission
```
1. Trial period ending, user submits payment
2. PaymentRecord created with:
   - approvalStatus=PENDING
   - proofDocumentUrl (receipt/screenshot)
   - amount
3. User waits for super admin approval
4. System access continues if trial not expired
```

#### Phase 3: Super Admin Approval
```
1. Super admin reviews payment in dashboard
2. Verifies proof document
3. Approves payment
4. System updates:
   - PaymentRecord.approvalStatus = APPROVED
   - SystemSubscription.status = PAID
   - SystemSubscription.validUntil = today + 1 year
5. User access extended for 1 year
```

#### Phase 4: Subscription Renewal
```
1. Subscription nearing expiry (validUntil approaching)
2. User submits renewal payment
3. Super admin approves
4. validUntil extended by another year
5. Cycle repeats
```

#### Phase 5: Blocking (Emergency)
```
1. Super admin identifies policy violation or payment dispute
2. Blocks company via dashboard
3. CompanyTenant.status = BLOCKED
4. All user access revoked immediately
5. Users see "Account blocked" message
6. Can be unblocked when issue resolved
```

### 10.10 Access Control Logic

#### Company Access Check
```java
public List<String> getAllowedSystemsForCompany(Long orgId) {
    CompanyTenant company = findByOrgId(orgId);
    
    // Step 1: Check if company is blocked
    if (company.getStatus() == BLOCKED) {
        return emptyList();  // No access
    }
    
    // Step 2: Check each subscribed system
    List<String> allowedSystems = new ArrayList<>();
    List<SystemSubscription> subscriptions = findByCompany(company);
    LocalDate today = LocalDate.now();
    
    for (SystemSubscription sub : subscriptions) {
        if (sub.getStatus() == TRIAL) {
            // TRIAL: Check if trial period active
            if (sub.getTrialEndDate() != null && 
                today.isBefore(sub.getTrialEndDate())) {
                allowedSystems.add(sub.getSystemName());
            }
        } else if (sub.getStatus() == PAID) {
            // PAID: Check if subscription valid
            if (sub.getValidUntil() != null && 
                today.isBefore(sub.getValidUntil())) {
                allowedSystems.add(sub.getSystemName());
            }
        }
    }
    
    return allowedSystems;
}
```

**Usage in Dashboard:**
```javascript
// Main Dashboard checks system access
const response = await axios.get(
  `/api/subscriptions/access/${orgId}`,
  { headers: { Authorization: `Bearer ${token}` }}
);

// Response includes allowed systems
const { subscribedSystems } = response.data;

// Display only accessible systems as cards
subscribedSystems.forEach(system => {
  if (system.isAccessible) {
    renderSystemCard(system);
  }
});
```

### 10.11 Security Considerations

#### Super Admin Access Control

```
✅ JWT-based authentication required
✅ Separate login portal (not exposed to regular users)
✅ Strong password requirements (BCrypt hashed)
✅ Token expiration (24 hours)
✅ Refresh token rotation
✅ HTTPS required in production
✅ Audit logging for all super admin actions
```

#### Best Practices

```
1. Limit Super Admin Accounts:
   - Create only 2-3 super admin users
   - Use regular admin accounts for routine tasks

2. Strong Credentials:
   - Password: Min 12 chars, mixed case, numbers, symbols
   - Example: SuperAdmin@2026!Secure
   - Enable 2FA (future enhancement)

3. Action Logging:
   - Log all block/unblock actions
   - Log all payment approvals
   - Include timestamp, admin user, action

4. Regular Audits:
   - Review blocked companies weekly
   - Check pending payments daily
   - Validate proof documents before approval

5. Secure Proof Documents:
   - Store in secure S3 bucket or file storage
   - Set expiry on presigned URLs
   - Watermark documents
```

### 10.12 Running Super Admin Portal

#### Start All Required Services

```powershell
# Terminal 1: Identity Service (Authentication)
cd c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\identity-service
mvn spring-boot:run

# Terminal 2: Subscription Service (Backend)
cd c:\Users\Shehan\Desktop\new_erp\subscription-service\backend
mvn spring-boot:run

# Terminal 3: Super Admin Frontend
cd c:\Users\Shehan\Desktop\new_erp\subscription-service\frontend
npm install
npm run dev
```

#### Verify Services

```powershell
# Check Identity Service
curl http://localhost:8088/actuator/health

# Check Subscription Service
curl http://localhost:8091/actuator/health

# Open Super Admin Portal
start http://localhost:5175
```

### 10.13 Troubleshooting Super Admin

#### Issue 1: Cannot Login

**Problem:** "Invalid username or password"

**Solutions:**
```sql
-- Verify user exists
SELECT id, email, is_active FROM users WHERE email = 'superadmin@erp.com';

-- Check password hash
SELECT password FROM users WHERE email = 'superadmin@erp.com';

-- Reset password (BCrypt hash for "Admin@123")
UPDATE users 
SET password = '$2a$10$N9qo8uLOickgx2ZrKJaR7.TrZJgKVdDgr1Z6x/XVFfPTnGVUP5dTW'
WHERE email = 'superadmin@erp.com';

-- Ensure user is active
UPDATE users SET is_active = true WHERE email = 'superadmin@erp.com';
```

#### Issue 2: 403 Access Denied

**Problem:** "You do not have super admin privileges"

**Solution:**
```sql
-- Check user roles
SELECT u.email, r.name 
FROM users u
LEFT JOIN user_roles ur ON u.id = ur.user_id
LEFT JOIN roles r ON ur.role_id = r.id
WHERE u.email = 'superadmin@erp.com';

-- Add SUPER_ADMIN role if missing
SET @user_id = (SELECT id FROM users WHERE email = 'superadmin@erp.com');
SET @role_id = (SELECT id FROM roles WHERE name = 'SUPER_ADMIN');
INSERT INTO user_roles (user_id, role_id) VALUES (@user_id, @role_id);
```

#### Issue 3: Companies Not Loading

**Problem:** API returns empty array

**Check:**
```sql
-- Verify companies exist
SELECT * FROM company_tenant;

-- Check subscription service logs
# In PowerShell
Get-Content c:\Users\Shehan\Desktop\new_erp\subscription-service\backend\logs\app.log -Tail 50
```

#### Issue 4: Payment Approval Fails

**Problem:** "Payment not found" or "Already approved"

**Check:**
```sql
-- Verify payment exists and is PENDING
SELECT id, company_tenant_id, system_name, approval_status 
FROM payment_record 
WHERE id = 789;

-- Check subscription exists
SELECT * FROM system_subscription 
WHERE company_tenant_id = 456 AND system_name = 'GINUMA';
```

#### Issue 5: CORS Errors

**Problem:** Browser blocks API requests

**Solution:**
```java
// Add CORS configuration in SubscriptionService
@CrossOrigin(origins = {"http://localhost:5175", "http://localhost:3000"})
@RestController
@RequestMapping("/api/superadmin/subscriptions")
public class SuperAdminController { ... }
```

---

## 11. Deployment Guide

### 11.1 Development Environment

**Current Setup:** All services running on `localhost` with different ports.

```
✅ Pros:  Easy debugging, hot reload, fast iteration
❌ Cons:  Not scalable, no load balancing, single machine
```

### 10.2 Docker Deployment (Recommended for Production)

#### Dockerfile Example (Spring Boot Service)

```dockerfile
# File: Knoweb_inventory/product-service/Dockerfile
FROM openjdk:17-jdk-slim
WORKDIR /app
COPY target/product-service-1.0.0.jar app.jar
EXPOSE 8082
ENTRYPOINT ["java", "-jar", "app.jar"]
```

#### Docker Compose (All Services)

```yaml
# File: docker-compose.yml (workspace root)
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: 1234
      MYSQL_DATABASE: subscription_db
    ports:
      - "3306:3306"
    volumes:
      - mysql-data:/var/lib/mysql

  eureka-server:
    build: ./Knoweb_inventory/service-discovery
    ports:
      - "8761:8761"
    environment:
      - SPRING_PROFILES_ACTIVE=docker

  api-gateway:
    build: ./Knoweb_inventory/api-gateway
    ports:
      - "8080:8080"
    depends_on:
      - eureka-server
    environment:
      - EUREKA_SERVER_URL=http://eureka-server:8761/eureka

  identity-service:
    build: ./Knoweb_inventory/identity-service
    ports:
      - "8088:8088"
    depends_on:
      - mysql
      - eureka-server
    environment:
      - SPRING_DATASOURCE_URL=jdbc:mysql://mysql:3306/identity_db
      - EUREKA_SERVER_URL=http://eureka-server:8761/eureka

  product-service:
    build: ./Knoweb_inventory/product-service
    ports:
      - "8082:8082"
    depends_on:
      - mysql
      - eureka-server
    environment:
      - SPRING_DATASOURCE_URL=jdbc:mysql://mysql:3306/product_db
      - EUREKA_SERVER_URL=http://eureka-server:8761/eureka

  # ... Add all other services here

  main-dashboard:
    build: ./knoweb main
    ports:
      - "5173:80"
    environment:
      - REACT_APP_API_URL=http://localhost:8091

volumes:
  mysql-data:
```

#### Build and Run with Docker

```powershell
# Build all services
docker-compose build

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

### 10.3 Kubernetes Deployment (Advanced)

```yaml
# Example: product-service-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: product-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: product-service
  template:
    metadata:
      labels:
        app: product-service
    spec:
      containers:
      - name: product-service
        image: your-registry/product-service:1.0.0
        ports:
        - containerPort: 8082
        env:
        - name: SPRING_DATASOURCE_URL
          value: jdbc:mysql://mysql-service:3306/product_db
        - name: EUREKA_SERVER_URL
          value: http://eureka-service:8761/eureka
---
apiVersion: v1
kind: Service
metadata:
  name: product-service
spec:
  selector:
    app: product-service
  ports:
  - port: 8082
    targetPort: 8082
  type: ClusterIP
```

### 10.4 Production Checklist

```
✅ Environment Variables:
   - Database credentials (not hardcoded)
   - JWT secret (secure random string)
   - API keys for external services

✅ Database:
   - Production MySQL server (not localhost)
   - Database backups configured
   - Connection pooling optimized

✅ Security:
   - HTTPS/TLS certificates
   - CORS restricted to production domains
   - Rate limiting on API Gateway
   - Restore role-based authorization

✅ Monitoring:
   - Spring Boot Actuator endpoints
   - Logging (ELK stack, CloudWatch)
   - Performance metrics (Prometheus)
   - Error tracking (Sentry, Rollbar)

✅ Scalability:
   - Load balancer for API Gateway
   - Multiple instances of each service
   - Database read replicas
   - Caching (Redis)

✅ CI/CD:
   - Automated testing
   - Automated builds
   - Deployment pipelines (GitHub Actions, Jenkins)
```

---

## 12. Testing & Validation

### 12.1 Service Health Checks

```powershell
# Check all services are running
$services = @(
    @{Name="Eureka"; Port=8761; Path="/"},
    @{Name="API Gateway"; Port=8080; Path="/actuator/health"},
    @{Name="Identity Service"; Port=8088; Path="/actuator/health"},
    @{Name="Product Service"; Port=8082; Path="/actuator/health"},
    @{Name="Inventory Service"; Port=8086; Path="/actuator/health"},
    @{Name="Subscription Service"; Port=8091; Path="/actuator/health"},
    @{Name="Ginuma Service"; Port=8081; Path="/actuator/health"}
)

foreach ($service in $services) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:$($service.Port)$($service.Path)" -TimeoutSec 5
        Write-Host "✅ $($service.Name): UP" -ForegroundColor Green
    } catch {
        Write-Host "❌ $($service.Name): DOWN" -ForegroundColor Red
    }
}
```

### 12.2 End-to-End Testing

#### Test 1: User Registration and Login

```bash
# 1. Register company
curl -X POST http://localhost:8091/api/organizations/register \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Test Corp",
    "contactEmail": "test@testcorp.com",
    "contactPhone": "+1234567890",
    "adminUsername": "admin",
    "adminPassword": "Test123!",
    "subscriptionPlan": "PROFESSIONAL",
    "subscribedSystems": ["INVENTORY", "GINUMA"]
  }'

# 2. Login
curl -X POST http://localhost:8091/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@testcorp.com",
    "password": "Test123!"
  }'

# Expected: JWT token in response
```

#### Test 2: Access Inventory System

```bash
# 1. Get token from login
TOKEN="your_jwt_token_here"

# 2. Access product API via Gateway
curl http://localhost:8080/api/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Tenant-ID: ORG-001"

# Expected: List of products (may be empty)
```

#### Test 3: Cross-Service Communication

```bash
# Create product in Product Service
curl -X POST http://localhost:8080/api/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Product",
    "sku": "TEST-001",
    "price": 99.99
  }'

# Check inventory for that product
curl http://localhost:8080/api/inventory/stock/1 \
  -H "Authorization: Bearer $TOKEN"

# Expected: Stock information from Inventory Service
```

### 12.3 Frontend Testing

```javascript
// Test JWT decoding
import { getUserFromToken } from './utils/jwtHelper';

const token = 'your_jwt_token_here';
const user = getUserFromToken(token);

console.log('User ID:', user.id);           // Should not be null
console.log('Tenant ID:', user.tenantId);   // Should not be null
console.log('Industry:', user.industryType); // Should not be null
```

---

## 13. Troubleshooting

### 13.1 Common Issues

#### Issue 1: "403 Forbidden" with valid JWT

```
Problem: User authenticated but getting 403 errors
Cause: Role-based authorization enabled with empty roles
Solution: Already fixed - SecurityConfig now uses .authenticated() instead of .hasRole()

Temporary Fix (Current):
- All authenticated users can access all endpoints

Permanent Fix (TODO):
1. Assign roles to users in database
2. Update JWT to include roles claim
3. Restore role-based authorization in SecurityConfig
```

#### Issue 2: JWT user object has null fields

```
Problem: user.id, user.tenantId, user.industryType are null
Cause: Frontend reading URL params instead of decoding JWT
Solution: Already fixed - using jwtHelper.js to decode tokens

Files Updated:
- jwtHelper.js (NEW)
- Login.jsx (uses getUserFromToken)
- AuthContext.jsx (decodes JWT on initialization)
```

#### Issue 3: CORS errors

```
Problem: Browser blocks requests from frontend to backend
Error: "Access-Control-Allow-Origin" header missing

Solution 1: Check CORS configuration in backend
# application.yml or application.properties
cors:
  allowed-origins: http://localhost:5173,http://localhost:5174,http://localhost:5176

Solution 2: Verify API Gateway CORS filter
@Bean
public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration config = new CorsConfiguration();
    config.setAllowedOrigins(Arrays.asList("http://localhost:5173"));
    config.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE"));
    config.setAllowedHeaders(Arrays.asList("*"));
    config.setAllowCredentials(true);
    return source;
}
```

#### Issue 4: Service not registering with Eureka

```
Problem: Service doesn't appear in Eureka dashboard
Cause: Eureka client not configured or Eureka server not running

Checklist:
1. ✅ Eureka Server running on port 8761
2. ✅ Service has eureka.client.service-url.defaultZone in config
3. ✅ Service has @EnableEurekaClient or @EnableDiscoveryClient
4. ✅ Service successfully started (no errors in logs)

Fix:
# Check Eureka server
curl http://localhost:8761

# Check service application.properties
eureka.client.service-url.defaultZone=http://localhost:8761/eureka/
eureka.instance.prefer-ip-address=true
```

#### Issue 5: Database connection errors

```
Problem: "Unable to connect to MySQL database"
Error: java.sql.SQLException: Access denied for user 'root'@'localhost'

Checklist:
1. ✅ MySQL server running (Get-Service MySQL*)
2. ✅ Correct credentials (root / 1234)
3. ✅ Database created or createDatabaseIfNotExist=true
4. ✅ MySQL user has privileges

Fix:
# Test MySQL connection
mysql -u root -p
# Password: 1234

# Grant privileges
GRANT ALL PRIVILEGES ON *.* TO 'root'@'localhost';
FLUSH PRIVILEGES;
```

#### Issue 6: Port already in use

```
Problem: "Port 8080 is already in use"
Cause: Another service or process using the port

Fix (Windows):
# Find process using port
netstat -ano | findstr :8080

# Kill process (replace PID)
taskkill /PID <process_id> /F

# Or change port in application.properties
server.port=8081
```

### 13.2 Debugging Tips

#### Enable Debug Logging

```properties
# application.properties
logging.level.root=INFO
logging.level.com.inventory=DEBUG
logging.level.org.springframework.security=TRACE
logging.level.org.springframework.web=DEBUG
```

#### Check Eureka Dashboard

```
URL: http://localhost:8761

Verify:
- All services are registered
- Instance status is "UP"
- No red text (errors)
```

#### Test JWT Token

```javascript
// In browser console (on any frontend)
const token = localStorage.getItem('token');
console.log('Token:', token);

// Decode token (manual)
const base64Url = token.split('.')[1];
const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
const jsonPayload = decodeURIComponent(
  atob(base64).split('').map(c => {
    return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
  }).join('')
);
console.log('Decoded:', JSON.parse(jsonPayload));
```

#### Verify API Gateway Routing

```bash
# Check routes
curl http://localhost:8080/actuator/gateway/routes

# Expected: List of all route definitions
```

---

## 14. Maintenance & Operations

### 14.1 Regular Maintenance Tasks

```
Daily:
✅ Check all services are running
✅ Monitor error logs
✅ Review system health via Actuator endpoints

Weekly:
✅ Database backups
✅ Review and clear old logs
✅ Check disk space
✅ Update dependencies (if security patches)

Monthly:
✅ Performance review and optimization
✅ Database maintenance (OPTIMIZE TABLE)
✅ Review and update documentation
✅ Security audit
```

### 14.2 Backup Strategy

```sql
-- Backup all databases
mysqldump -u root -p --databases \
  subscription_db \
  identity_db \
  ginum_apps \
  product_db \
  inventory_db \
  order_db \
  warehouse_db \
  user_db \
  supplier_db \
  catalog_db \
  notification_db \
  reporting_db \
  > erp_backup_$(date +%Y%m%d).sql

-- Restore from backup
mysql -u root -p < erp_backup_20240115.sql
```

### 14.3 Monitoring Endpoints

```
Service Health:
http://localhost:8080/actuator/health
http://localhost:8081/actuator/health
http://localhost:8088/actuator/health
http://localhost:8091/actuator/health

Service Metrics:
http://localhost:8080/actuator/metrics
http://localhost:8080/actuator/prometheus

Service Info:
http://localhost:8080/actuator/info

Gateway Routes:
http://localhost:8080/actuator/gateway/routes
```

### 14.4 Log Locations

```
Windows:
- Console output (PowerShell windows)
- Spring Boot logs: target/logs/*.log

Production (Docker):
- docker-compose logs -f [service-name]
- /var/log/containers/

Production (K8s):
- kubectl logs [pod-name]
- kubectl logs -f [pod-name] --tail=100
```

---

## 15. Next Steps & Roadmap

### 15.1 Immediate TODOs

```
Priority 1 (Critical):
❗ Assign roles to users in database
❗ Restore role-based authorization in SecurityConfig
❗ Implement refresh token rotation
❗ Add HTTPS/TLS certificates

Priority 2 (High):
⚡ Implement comprehensive error handling
⚡ Add API rate limiting
⚡ Set up centralized logging (ELK/Splunk)
⚡ Implement database migrations (Flyway/Liquibase)

Priority 3 (Medium):
📊 Add performance monitoring (Prometheus + Grafana)
📊 Implement caching (Redis)
📊 Set up CI/CD pipelines
📊 Write unit and integration tests
```

### 15.2 Future Enhancements

```
Phase 1 (Q1 2024):
✨ Mobile app integration (React Native)
✨ Advanced reporting with BI tools
✨ Real-time notifications (WebSockets)
✨ Multi-language support

Phase 2 (Q2 2024):
✨ AI-powered inventory forecasting
✨ Blockchain integration for supply chain
✨ IoT device integration
✨ Advanced analytics dashboards

Phase 3 (Q3 2024):
✨ White-label customization
✨ Third-party integrations (QuickBooks, SAP)
✨ Advanced workflow automation
✨ Mobile payments integration
```

---

## 16. Support & Resources

### 16.1 Documentation References

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [Spring Cloud Documentation](https://spring.io/projects/spring-cloud)
- [Netflix Eureka Guide](https://cloud.spring.io/spring-cloud-netflix/reference/html/)
- [React Documentation](https://react.dev)
- [MySQL Documentation](https://dev.mysql.com/doc/)

### 16.2 Internal Documentation Files

```
c:\Users\Shehan\Desktop\new_erp\
├── COMPLETE_ERP_SYSTEMS_DOCUMENTATION.md
├── NEW_ERP_WORKSPACE_DOCUMENTATION.md
├── SSO_INTEGRATION_GUIDE.md
├── SUBSCRIPTION_INTEGRATION_GUIDE.md
├── STEP1_DATABASE_MIGRATION_GUIDE.md
├── STEP2_BACKEND_ORCHESTRATOR_GUIDE.md
├── STEP3_SYSTEM_ACCESS_API_GUIDE.md
├── STEP4_DASHBOARD_IMPLEMENTATION_GUIDE.md
├── FIX_EMPTY_ROLES_GUIDE.md
├── SUPER_ADMIN_LOGIN_GUIDE.md (subscription-service/frontend/)
└── FULL_SERVICES_INTEGRATION_GUIDE.md (THIS FILE)
```

### 16.3 Getting Help

```
For Issues:
1. Check this documentation
2. Review service logs
3. Check Eureka dashboard
4. Test with curl/Postman
5. Review existing GUIDE files
```

---

## 17. Appendix

### 17.1 Complete Port Reference

| Service | Port | URL |
|---------|------|-----|
| Main Dashboard | 5173 | http://localhost:5173 |
| Ginuma Frontend | 5176 | http://localhost:5176 |
| Inventory Frontend | 5174 | http://localhost:5174 |
| Super Admin Portal | 5175/3000 | http://localhost:5175 |
| Service Discovery | 8761 | http://localhost:8761 |
| API Gateway | 8080 | http://localhost:8080 |
| Ginuma Backend | 8081 | http://localhost:8081 |
| Product Service | 8082 | http://localhost:8082 |
| Order Service | 8083 | http://localhost:8083 |
| Warehouse Service | 8084 | http://localhost:8084 |
| User Service | 8085 | http://localhost:8085 |
| Inventory Service | 8086 | http://localhost:8086 |
| Supplier Service | 8087 | http://localhost:8087 |
| Identity Service | 8088 | http://localhost:8088 |
| Catalog Service | 8089 | http://localhost:8089 |
| Notification Service | 8090 | http://localhost:8090 |
| Subscription Service | 8091 | http://localhost:8091 |
| Reporting Service | 8092 | http://localhost:8092 |
| MySQL Server | 3306 | localhost:3306 |

### 17.2 Environment Variables Template

```properties
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=1234

# JWT
JWT_SECRET=5367566B59703373367639792F423F4528482B4D6251655468576D5A7134743777217A25432A462D4A614E645267556B58703272357538782F413F4428472B4B
JWT_EXPIRATION=86400000

# Eureka
EUREKA_SERVER_URL=http://localhost:8761/eureka/

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:5174,http://localhost:5176

# Email (Ginuma)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your_email@gmail.com
MAIL_PASSWORD=your_app_password
```

### 17.3 Git Repository

```bash
# Clone repository
git clone <repository-url>
cd new_erp

# Create feature branch
git checkout -b feature/new-feature

# Commit changes
git add .
git commit -m "Description of changes"

# Push to remote
git push origin feature/new-feature
```

---

## 📝 Document History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 1.0 | 2024-01-10 | Initial documentation | System Team |
| 2.0 | 2024-01-12 | Added SSO integration details | System Team |
| 3.0 | 2024-01-15 | Complete integration guide with all services | GitHub Copilot |
| 3.1 | 2024-03-12 | Added comprehensive Super Admin process documentation | GitHub Copilot |

---

**END OF DOCUMENT**

For questions or support, refer to section 16.3 or consult existing documentation files.
