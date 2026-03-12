# NEW_ERP Workspace - Complete Documentation

**Last Updated:** March 10, 2026  
**Workspace Location:** `C:\Users\Shehan\Desktop\new_erp`  
**Author:** System Architecture Team  
**Version:** 2.0

---

## 📑 Table of Contents

1. [Workspace Overview](#1-workspace-overview)
2. [System Architecture](#2-system-architecture)
3. [Project Details](#3-project-details)
4. [Technology Stack](#4-technology-stack)
5. [Port Mappings](#5-port-mappings)
6. [Database Architecture](#6-database-architecture)
7. [Authentication & Security](#7-authentication--security)
8. [Setup & Installation](#8-setup--installation)
9. [Running the Systems](#9-running-the-systems)
10. [API Documentation](#10-api-documentation)
11. [Integration Patterns](#11-integration-patterns)
12. [Troubleshooting](#12-troubleshooting)

---

## 1. Workspace Overview

The `new_erp` workspace contains **FOUR major systems** working together as a comprehensive multi-tenant ERP platform:

```
new_erp/
├── Knoweb_inventory/           # Main Inventory Management (Microservices)
├── Ginuma_new_updates/         # HR/Payroll/Accounting System
├── subscription-service/       # Subscription & Payment Management
├── knoweb main/                # Unified Frontend Portal (SSO)
└── COMPLETE_ERP_SYSTEMS_DOCUMENTATION.md
```

### System Comparison Matrix

| System | Architecture | Purpose | Services | Status | Deployment |
|--------|--------------|---------|----------|--------|------------|
| **Knoweb Inventory** | Microservices | Inventory, Orders, Warehouse, Products | 12 services | ✅ Production Ready | Docker/K8s |
| **Ginuma ERP** | Monolithic | HR, Payroll, Accounting, CRM | 1 service | 🔧 Active Development | Standalone |
| **Subscription Service** | Microservice | Multi-tenant subscriptions, Payments | 1 service | ✅ Complete | Docker/Eureka |
| **Knoweb Main** | Frontend Portal | SSO, Unified Dashboard | Frontend Only | ✅ Complete | Static Hosting |

---

## 2. System Architecture

### 2.1 High-Level Architecture

```
┌────────────────────────────────────────────────────────────────────┐
│                        INTERNET / USERS                              │
└──────────────────────────────┬─────────────────────────────────────┘
                               │
                               ▼
┌────────────────────────────────────────────────────────────────────┐
│                     Knoweb Main Portal (Port 5173)                  │
│  - Organization Registration & Login                                │
│  - SSO Authentication Hub                                           │
│  - Unified Dashboard with System Navigation                         │
└──────┬───────────────────────┬───────────────────────┬─────────────┘
       │                       │                       │
       ▼                       ▼                       ▼
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│ Knoweb Inventory │  │  Ginuma ERP      │  │ Subscription     │
│  (Microservices) │  │  (Monolithic)    │  │  Service         │
│                  │  │                  │  │                  │
│  API Gateway     │  │  Backend: 8081   │  │  Backend: 8091   │
│  Port: 8080      │  │  Frontend: 5176  │  │  Frontend: 3000  │
│                  │  │                  │  │                  │
│  12 Services:    │  │  Features:       │  │  Features:       │
│  - Identity      │  │  - HR Management │  │  - Subscriptions │
│  - Products      │  │  - Payroll       │  │  - Payments      │
│  - Inventory     │  │  - Accounting    │  │  - Company Mgmt  │
│  - Orders        │  │  - CRM           │  │  - Super Admin   │
│  - Warehouses    │  │  - Documents     │  │                  │
│  - Suppliers     │  │                  │  │                  │
│  - Users         │  │                  │  │                  │
│  - Catalog       │  │                  │  │                  │
│  - Notifications │  │                  │  │                  │
│  - Reporting     │  │                  │  │                  │
└─────┬────────────┘  └──────┬───────────┘  └─────┬────────────┘
      │                      │                     │
      │                      │                     │
      ▼                      ▼                     ▼
┌────────────────────────────────────────────────────────────────────┐
│                          MySQL Database Servers                     │
│  - 10 Inventory DBs + 1 Ginuma DB + 1 Subscription DB              │
└────────────────────────────────────────────────────────────────────┘
```

### 2.2 Multi-Tenant Design

The platform supports **multi-tenancy** at the organization level:

- Each organization (tenant) has a unique `org_id`
- Single database with row-level tenant isolation
- JWT tokens contain `orgId` and `tenantId` for access control
- Subscriptions control access per organization
- Super Admin can manage all organizations

```
Organization Hierarchy:
┌─────────────────────┐
│   Organization      │  (org_id: 53)
│   (Company/Tenant)  │
└──────────┬──────────┘
           │
           ├── Branch 1 (branch_id: 101)
           │   └── Users → Products → Orders → Inventory
           │
           ├── Branch 2 (branch_id: 102)
           │   └── Users → Products → Orders → Inventory
           │
           └── Branch N
```

---

## 3. Project Details

### 3.1 Knoweb Inventory Management System

**Location:** `Knoweb_inventory/`  
**Type:** Microservices Architecture  
**Language:** Java 17 + Spring Boot 3.2.0  
**Frontend:** React 18 + Vite  
**Status:** ✅ Production Ready

#### Microservices List

| # | Service | Port | Database | Purpose |
|---|---------|------|----------|---------|
| 1 | **api-gateway** | 8080 | - | Single entry point, routing, load balancing |
| 2 | **service-discovery** | 8761 | - | Eureka Server for service registration |
| 3 | **identity-service** | 8088 | `identity_db` | Authentication, JWT, Users, Roles |
| 4 | **user-service** | 8086 | `user_db` | User management, Organizations, Branches |
| 5 | **product-service** | 8081 | `product_db` | Products, Categories, Brands, SKUs |
| 6 | **inventory-service** | 8082 | `inventory_db` | Stock levels, Movements, Adjustments |
| 7 | **order-service** | 8083 | `order_db` | Purchase Orders, Sales Orders, Fulfillment |
| 8 | **warehouse-service** | 8084 | `warehouse_db` | Warehouses, Zones, Locations, Transfers |
| 9 | **supplier-service** | 8085 | `supplier_db` | Supplier management, Contracts, Contacts |
| 10 | **catalog-service** | 8089 | `catalog_db` | Dynamic catalogs, Custom fields |
| 11 | **notification-service** | 8087 | `notification_db` | Email, SMS, Push notifications |
| 12 | **reporting-service** | 8090 | `reporting_db` | Reports, Analytics, Audit logs |

#### Key Features
- **Industry-Specific Modules:** Manufacturing, Retail, Food & Beverage, Healthcare, Hospitality
- **Stock Valuation:** FIFO, LIFO, Weighted Average methods
- **Manufacturing:** Bill of Materials (BOM), Work Orders, Production
- **Advanced Features:** Batch tracking, Serial numbers, Expiry management
- **Real-time Updates:** WebSocket notifications for stock changes
- **Role-Based Access:** Permissions per module and organization

#### Frontend Structure
```
inventory-frontend/src/
├── components/
│   ├── Auth/               # Login, Registration
│   ├── Dashboard/          # Main dashboard
│   ├── Products/           # Product management
│   ├── Inventory/          # Stock management
│   ├── Orders/             # Order processing
│   ├── Warehouses/         # Warehouse operations
│   ├── Manufacturing/      # Production management
│   └── Reports/            # Analytics & reports
├── services/
│   ├── api.js              # Axios instance with JWT
│   ├── authService.js      # Authentication logic
│   └── [service]Api.js     # API calls per service
└── utils/
    ├── permissions.js      # RBAC utilities
    └── validation.js       # Form validation
```

---

### 3.2 Ginuma ERP System

**Location:** `Ginuma_new_updates/`  
**Type:** Monolithic Architecture  
**Language:** Java + Spring Boot (Backend), React (Frontend)  
**Status:** 🔧 Active Development

#### Structure
```
Ginuma_new_updates/
├── ginum-backend-main/         # Spring Boot Backend (Port 8081)
│   ├── src/main/java/com/ginuma/
│   │   ├── controller/         # REST Controllers
│   │   ├── service/            # Business Logic
│   │   ├── model/              # JPA Entities
│   │   ├── repository/         # Data Access
│   │   └── config/             # Security, CORS, etc.
│   └── pom.xml
│
├── ginum-frontend-main/        # React Frontend (Port 5176)
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
│
├── EUREKA_INTEGRATION_GUIDE.md
├── IMPLEMENTATION_GUIDE.md
└── create-company-16.sql       # Database initialization
```

#### Key Modules
- **HR Management:** Employees, Departments, Positions, Attendance
- **Payroll:** Salary processing, Deductions, Taxes, Payslips
- **Accounting:** General Ledger, Chart of Accounts, Journal Entries
- **CRM:** Customers, Leads, Opportunities, Sales pipeline
- **Document Management:** File uploads, Document tracking
- **Company Management:** Multi-company setup, Branches

#### Database
- **Single Database:** `ginuma_db` (or organization-specific)
- **Schema:** Contains all modules (HR, Payroll, Accounting, CRM)
- **Multi-tenant:** Via `company_id` or `org_id` columns

---

### 3.3 Subscription Service (NEWLY ADDED)

**Location:** `subscription-service/`  
**Type:** Microservice  
**Language:** Java 17 + Spring Boot 3.2.0  
**Status:** ✅ Complete with Super Admin Dashboard

#### Structure
```
subscription-service/
├── backend/                        # Spring Boot Backend (Port 8091)
│   ├── src/main/java/com/inventory/subscription/
│   │   ├── controller/
│   │   │   ├── SuperAdminController.java      # Admin endpoints
│   │   │   ├── SubscriptionController.java    # Company endpoints
│   │   │   └── InternalController.java        # Service-to-service
│   │   ├── service/
│   │   │   └── SubscriptionService.java       # Business logic
│   │   ├── model/
│   │   │   ├── CompanyTenant.java             # Company/Org entity
│   │   │   ├── PaymentRecord.java             # Payment tracking
│   │   │   └── SubscriptionPlan.java          # Plans (if applicable)
│   │   ├── repository/
│   │   ├── enums/
│   │   │   ├── CompanyStatus.java             # ACTIVE, BLOCKED
│   │   │   └── ApprovalStatus.java            # PENDING, APPROVED
│   │   └── exception/
│   └── application.properties
│
└── frontend/                       # React 18 Frontend (Port 3000)
    ├── src/
    │   ├── components/
    │   │   ├── SuperAdminLogin.jsx            # Email/password login
    │   │   ├── SuperAdminDashboard.jsx        # Main dashboard
    │   │   ├── CompanyManagementTab.jsx       # Company list & block/unblock
    │   │   └── PaymentApprovalsTab.jsx        # Payment approval interface
    │   ├── services/
    │   │   └── subscriptionApi.js             # Axios API calls
    │   └── App.jsx
    ├── package.json
    └── vite.config.js
```

#### Key Features
- **Company Management:** Create, Block, Unblock organizations
- **Subscription Control:** Manage subscription plans and expiry dates
- **Payment Approval:** Super Admin approves manual payments
- **Access Control:** Block companies to prevent login
- **Internal API:** Check if organization is blocked or subscription expired
- **Super Admin Dashboard:** Full React UI for admin operations

#### Super Admin Endpoints
```
POST   /api/auth/login                                     # Super Admin login
GET    /api/superadmin/subscriptions/companies             # All companies
PUT    /api/superadmin/subscriptions/companies/{id}/block  # Block company
PUT    /api/superadmin/subscriptions/companies/{id}/unblock # Unblock company
GET    /api/superadmin/subscriptions/payments/pending      # Pending payments
POST   /api/superadmin/subscriptions/payments/{id}/approve # Approve payment
```

#### Database: `subscription_db`
- **company_tenant:** Organizations with status, subscription dates
- **payment_records:** Payment history with proof documents
- **subscription_plans:** (Optional) Plan definitions

---

### 3.4 Knoweb Main (Unified Portal)

**Location:** `knoweb main/`  
**Type:** Frontend Single-Page Application  
**Technology:** React + Vite  
**Port:** 5173  
**Status:** ✅ Complete

#### Purpose
- **Single Sign-On (SSO):** Unified login for all systems
- **Organization Registration:** New companies sign up here
- **Dashboard Portal:** Navigate to Inventory or Ginuma systems
- **User-Friendly:** Simple interface for system access

#### Structure
```
knoweb main/
├── src/
│   ├── components/
│   │   ├── Login.jsx           # SSO Login form
│   │   ├── Register.jsx        # Organization registration
│   │   ├── Dashboard.jsx       # System selection dashboard
│   │   └── Navigation.jsx      # Header/menu
│   ├── services/
│   │   └── authService.js      # Authentication API calls
│   └── App.jsx
└── package.json
```

#### Flow
1. User visits Knoweb Main portal (Port 5173)
2. Login or Register new organization
3. After authentication, choose system:
   - **Inventory System** → Redirects to inventory-frontend
   - **Ginuma ERP** → Redirects to ginum-frontend
4. JWT token shared across systems

---

## 4. Technology Stack

### 4.1 Backend Technologies

| Technology | Version | Usage | Projects |
|------------|---------|-------|----------|
| **Java** | 17 | Backend language | Knoweb Inventory, Ginuma, Subscription |
| **Spring Boot** | 3.2.0 | Framework | All backend services |
| **Spring Cloud** | 2023.0.0 | Microservices (Gateway, Eureka) | Knoweb Inventory |
| **Spring Security** | 6.2.0 | Authentication, Authorization | All services |
| **Spring Data JPA** | 3.2.0 | ORM, Database access | All services |
| **Hibernate** | 6.3.x | JPA implementation | All services |
| **MySQL Connector** | 8.x | Database driver | All services |
| **JWT (jjwt)** | 0.11.5 | Token-based auth | Identity service |
| **Lombok** | 1.18.x | Reduce boilerplate | All services |
| **Maven** | 3.8+ | Build tool | All backend projects |

### 4.2 Frontend Technologies

| Technology | Version | Usage | Projects |
|------------|---------|-------|----------|
| **React** | 18.3.1 | UI library | All frontends |
| **Vite** | 5.4.0 | Build tool, Dev server | All frontends |
| **Tailwind CSS** | 3.4.0 | Styling | Subscription, Inventory |
| **Axios** | 1.7.0 | HTTP client | All frontends |
| **React Router** | 6.x | Client-side routing | All frontends |
| **Lucide React** | 0.460.0 | Icons | Subscription frontend |
| **Node.js** | 18+ | Runtime | All frontends |
| **npm** | 9+ | Package manager | All frontends |

### 4.3 Infrastructure & Tools

| Tool | Purpose | Usage |
|------|---------|-------|
| **MySQL** | Relational database | All data storage |
| **Eureka Server** | Service discovery | Knoweb Inventory microservices |
| **Spring Cloud Gateway** | API Gateway | Routing, Load balancing, CORS |
| **Docker** | Containerization | Deployment (optional) |
| **Docker Compose** | Multi-container orchestration | Local development |
| **Git** | Version control | Source code management |
| **Postman** | API testing | Development & testing |

---

## 5. Port Mappings

### 5.1 Complete Port Table

| Port | Service | System | Type | Status |
|------|---------|--------|------|--------|
| **3000** | subscription-frontend | Subscription Service | Frontend | Dev |
| **5173** | knoweb-main | Knoweb Portal | Frontend | Active |
| **5173** | inventory-frontend | Inventory | Frontend | Active |
| **5176** | ginum-frontend | Ginuma ERP | Frontend | Active |
| **8080** | api-gateway | Inventory | Gateway | Active |
| **8081** | ginum-backend | Ginuma ERP | Backend | Active |
| **8081** | product-service | Inventory | Backend | Active |
| **8082** | inventory-service | Inventory | Backend | Active |
| **8083** | order-service | Inventory | Backend | Active |
| **8084** | warehouse-service | Inventory | Backend | Active |
| **8085** | supplier-service | Inventory | Backend | Active |
| **8086** | user-service | Inventory | Backend | Active |
| **8087** | notification-service | Inventory | Backend | Active |
| **8088** | identity-service | Inventory | Backend | Active |
| **8089** | catalog-service | Inventory | Backend | Active |
| **8090** | reporting-service | Inventory | Backend | Active |
| **8091** | subscription-backend | Subscription Service | Backend | Active |
| **8761** | service-discovery | Inventory | Eureka | Active |

### 5.2 Port Conflicts Warning ⚠️

**Port 8081 is used by BOTH:**
- Ginuma Backend
- Product Service (Inventory)

**Solution:** Run only one at a time, or change one service's port.

**Port 5173 is used by BOTH:**
- Knoweb Main Portal
- Inventory Frontend

**Solution:** Run on different ports using `vite --port 5174` for one.

---

## 6. Database Architecture

### 6.1 Database List

| # | Database | System | Tables | Purpose |
|---|----------|--------|--------|---------|
| 1 | `identity_db` | Inventory | users, roles, permissions, refresh_tokens | Authentication & Authorization |
| 2 | `user_db` | Inventory | organizations, branches, user_profiles | User & Org Management |
| 3 | `product_db` | Inventory | products, categories, brands, units | Product Catalog |
| 4 | `inventory_db` | Inventory | inventory_items, stock_movements, adjustments | Stock Management |
| 5 | `order_db` | Inventory | purchase_orders, sales_orders, order_items | Order Processing |
| 6 | `warehouse_db` | Inventory | warehouses, zones, locations, transfers | Warehouse Operations |
| 7 | `supplier_db` | Inventory | suppliers, supplier_contacts, contracts | Supplier Management |
| 8 | `catalog_db` | Inventory | custom_fields, field_mappings, catalogs | Dynamic Catalogs |
| 9 | `notification_db` | Inventory | notifications, email_logs, sms_logs | Notifications |
| 10 | `reporting_db` | Inventory | reports, audit_logs, analytics | Reporting & Analytics |
| 11 | `ginuma_db` | Ginuma ERP | employees, payroll, accounts, customers | HR, Payroll, Accounting, CRM |
| 12 | `subscription_db` | Subscription | company_tenant, payment_records, plans | Subscriptions & Payments |

### 6.2 Database Setup SQL

```sql
-- Create all databases
CREATE DATABASE identity_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE user_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE product_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE inventory_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE order_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE warehouse_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE supplier_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE catalog_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE notification_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE reporting_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE ginuma_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE subscription_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create database user (optional)
CREATE USER 'erp_user'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON *.* TO 'erp_user'@'localhost';
FLUSH PRIVILEGES;
```

### 6.3 Key Database Tables

#### identity_db.users
```sql
CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    org_id BIGINT,
    branch_id BIGINT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);
```

#### subscription_db.company_tenant
```sql
CREATE TABLE company_tenant (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    org_id BIGINT UNIQUE NOT NULL,
    company_name VARCHAR(255) NOT NULL,
    contact_email VARCHAR(255),
    status VARCHAR(50) DEFAULT 'ACTIVE',  -- ACTIVE, BLOCKED
    subscription_start_date DATE,
    subscription_end_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### subscription_db.payment_records
```sql
CREATE TABLE payment_record (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    company_tenant_id BIGINT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_proof_url VARCHAR(500),
    system_name VARCHAR(50),  -- GINUMA, INVENTORY
    approval_status VARCHAR(50) DEFAULT 'PENDING',  -- PENDING, APPROVED, REJECTED
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approved_at TIMESTAMP,
    FOREIGN KEY (company_tenant_id) REFERENCES company_tenant(id)
);
```

---

## 7. Authentication & Security

### 7.1 Authentication Flow

```
1. User Login (Any Frontend)
   │
   ▼
2. POST /api/auth/login
   │
   ▼
3. Identity Service (Port 8088)
   - Validate credentials (email + password)
   - Check BCrypt password hash
   - Verify organization is ACTIVE in subscription service
   │
   ▼
4. Generate JWT Token
   - userId, email, username, roles
   - orgId, tenantId, branchId
   - Token expiry: 1 hour (configurable)
   - Refresh token: 7 days
   │
   ▼
5. Return JWT Response
   {
     "token": "eyJhbGc...",
     "refreshToken": "abc123...",
     "userId": 1,
     "email": "user@example.com",
     "orgId": 53,
     "roles": ["ROLE_ADMIN", "ROLE_USER"]
   }
   │
   ▼
6. Frontend stores token in localStorage
   │
   ▼
7. All subsequent requests include:
   Authorization: Bearer {token}
   │
   ▼
8. API Gateway validates JWT
   - Verify signature
   - Check expiry
   - Extract orgId
   │
   ▼
9. Route to appropriate microservice
   │
   ▼
10. Service filters data by orgId (Multi-tenancy)
```

### 7.2 Super Admin Authentication

**Super Admin Login:** `superadmin@erp.com` / `Admin@123`

```sql
-- Insert Super Admin User
INSERT INTO users (email, password, org_id, branch_id, is_active, created_at, updated_at)
VALUES ('superadmin@erp.com', '$2a$10$GUs9YbeOhdcXW6apyFW5LuwpEwjGzQk769/EAN5Pj6AfkfHkjQrCi', NULL, NULL, true, NOW(), NOW());

-- Assign Super Admin Role
INSERT INTO user_roles (user_id, role_id)
VALUES ((SELECT id FROM users WHERE email = 'superadmin@erp.com'), (SELECT id FROM roles WHERE name = 'SUPER_ADMIN'));
```

### 7.3 JWT Token Structure

**Header:**
```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```

**Payload:**
```json
{
  "sub": "user@example.com",
  "userId": 1,
  "email": "user@example.com",
  "username": "user@example.com",
  "orgId": 53,
  "tenantId": "ORG-53",
  "branchId": 101,
  "roles": ["ROLE_ADMIN", "ROLE_USER"],
  "iat": 1678450000,
  "exp": 1678453600
}
```

**Signature:**
```
HMACSHA256(
  base64UrlEncode(header) + "." + base64UrlEncode(payload),
  secret_key
)
```

### 7.4 Role-Based Access Control (RBAC)

**Roles Hierarchy:**
```
SUPER_ADMIN
  └── Full access to all systems, all organizations

ORG_ADMIN
  └── Full access to all modules within their organization

BRANCH_ADMIN
  └── Full access to all modules within their branch

MODULE_ADMIN (e.g., INVENTORY_ADMIN)
  └── Full access to specific module

USER
  └── Limited access based on assigned permissions
```

**Permission Format:** `{MODULE}_{ACTION}`
- Examples: `PRODUCT_VIEW`, `PRODUCT_CREATE`, `ORDER_APPROVE`, `REPORT_EXPORT`

---

## 8. Setup & Installation

### 8.1 Prerequisites

**Required Software:**
- Java 17 or higher ([Download](https://www.oracle.com/java/technologies/downloads/#java17))
- Node.js 18+ and npm ([Download](https://nodejs.org/))
- MySQL 8.0+ ([Download](https://dev.mysql.com/downloads/installer/))
- Maven 3.8+ ([Download](https://maven.apache.org/download.cgi))
- Git ([Download](https://git-scm.com/downloads))

**Recommended Tools:**
- IntelliJ IDEA or VS Code
- MySQL Workbench
- Postman
- Docker Desktop (optional)

### 8.2 Database Setup

**Step 1: Install MySQL**
```bash
# Windows (using Chocolatey)
choco install mysql

# Or download installer from MySQL website
```

**Step 2: Create Databases**
```bash
# Login to MySQL
mysql -u root -p

# Run database creation script
SOURCE C:/Users/Shehan/Desktop/new_erp/Knoweb_inventory/init-db.sql
```

Or manually:
```sql
CREATE DATABASE identity_db;
CREATE DATABASE user_db;
CREATE DATABASE product_db;
CREATE DATABASE inventory_db;
CREATE DATABASE order_db;
CREATE DATABASE warehouse_db;
CREATE DATABASE supplier_db;
CREATE DATABASE catalog_db;
CREATE DATABASE notification_db;
CREATE DATABASE reporting_db;
CREATE DATABASE ginuma_db;
CREATE DATABASE subscription_db;
```

**Step 3: Configure Database Credentials**

Update `application.properties` in each service:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/{database_name}
spring.datasource.username=root
spring.datasource.password=1234
```

### 8.3 Backend Setup (Knoweb Inventory)

**Step 1: Start Service Discovery**
```bash
cd c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\service-discovery
mvn clean install
mvn spring-boot:run
```

**Wait for Eureka to start** → Visit http://localhost:8761

**Step 2: Start API Gateway**
```bash
cd c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\api-gateway
mvn clean install
mvn spring-boot:run
```

**Step 3: Start Identity Service**
```bash
cd c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\identity-service
mvn clean install
mvn spring-boot:run
```

**Step 4: Start Other Services** (in any order)
```bash
# Product Service
cd product-service && mvn spring-boot:run

# Inventory Service
cd inventory-service && mvn spring-boot:run

# Order Service
cd order-service && mvn spring-boot:run

# Warehouse Service
cd warehouse-service && mvn spring-boot:run

# Supplier Service
cd supplier-service && mvn spring-boot:run

# User Service
cd user-service && mvn spring-boot:run

# Notification Service
cd notification-service && mvn spring-boot:run

# Catalog Service
cd catalog-service && mvn spring-boot:run

# Reporting Service
cd reporting-service && mvn spring-boot:run
```

**Tip:** Use `start-all.ps1` script if available:
```powershell
cd c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory
.\start-all.ps1
```

### 8.4 Frontend Setup (Inventory)

```bash
cd c:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\inventory-frontend
npm install
npm run dev
```

Access at: http://localhost:5173

### 8.5 Subscription Service Setup

**Backend:**
```bash
cd c:\Users\Shehan\Desktop\new_erp\subscription-service\backend
mvn clean install
mvn spring-boot:run
```

**Frontend:**
```bash
cd c:\Users\Shehan\Desktop\new_erp\subscription-service\frontend
npm install
npm run dev
```

Access Super Admin at: http://localhost:3000

### 8.6 Ginuma ERP Setup

**Backend:**
```bash
cd c:\Users\Shehan\Desktop\new_erp\Ginuma_new_updates\ginum-backend-main
mvn clean install
mvn spring-boot:run
```

**Frontend:**
```bash
cd c:\Users\Shehan\Desktop\new_erp\Ginuma_new_updates\ginum-frontend-main
npm install
npm run dev
```

Access at: http://localhost:5176

### 8.7 Knoweb Main Portal Setup

```bash
cd c:\Users\Shehan\Desktop\new_erp\knoweb main
npm install
npm run dev
```

Access at: http://localhost:5173

---

## 9. Running the Systems

### 9.1 Recommended Startup Order

**For Full System:**
```
1. MySQL Database
2. Service Discovery (Eureka) - Port 8761
3. API Gateway - Port 8080
4. Identity Service - Port 8088
5. Subscription Service - Port 8091
6. All other microservices (parallel)
7. Ginuma Backend - Port 8081
8. All frontends (parallel)
```

### 9.2 Quick Start Scripts

**PowerShell Script (Windows):**

Create `start-all-systems.ps1`:
```powershell
# Start Inventory Backend Services
Write-Host "Starting Knoweb Inventory Services..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'C:\Users\Shehan\Desktop\new_erp\Knoweb_inventory'; .\start-all.ps1"

# Wait for services to initialize
Start-Sleep -Seconds 30

# Start Subscription Service
Write-Host "Starting Subscription Service..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'C:\Users\Shehan\Desktop\new_erp\subscription-service\backend'; mvn spring-boot:run"

# Start Ginuma Backend
Write-Host "Starting Ginuma Backend..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'C:\Users\Shehan\Desktop\new_erp\Ginuma_new_updates\ginum-backend-main'; mvn spring-boot:run"

# Wait for backends to start
Start-Sleep -Seconds 20

# Start Frontends
Write-Host "Starting All Frontends..." -ForegroundColor Green

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'C:\Users\Shehan\Desktop\new_erp\Knoweb_inventory\inventory-frontend'; npm run dev"

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'C:\Users\Shehan\Desktop\new_erp\subscription-service\frontend'; npm run dev -- --port 3000"

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'C:\Users\Shehan\Desktop\new_erp\Ginuma_new_updates\ginum-frontend-main'; npm run dev -- --port 5176"

Write-Host "All systems started!" -ForegroundColor Green
Write-Host "Inventory Frontend: http://localhost:5173" -ForegroundColor Cyan
Write-Host "Subscription Admin: http://localhost:3000" -ForegroundColor Cyan
Write-Host "Ginuma Frontend: http://localhost:5176" -ForegroundColor Cyan
Write-Host "API Gateway: http://localhost:8080" -ForegroundColor Cyan
Write-Host "Eureka Dashboard: http://localhost:8761" -ForegroundColor Cyan
```

### 9.3 Health Check Endpoints

**Check Service Status:**
```bash
# Eureka Dashboard
http://localhost:8761

# API Gateway Health
http://localhost:8080/actuator/health

# Identity Service Health
http://localhost:8088/actuator/health

# Subscription Service Health
http://localhost:8091/actuator/health
```

### 9.4 Stop All Services

**PowerShell:**
```powershell
# Stop all Java processes
Get-Process -Name "java" | Stop-Process -Force

# Stop all Node processes
Get-Process -Name "node" | Stop-Process -Force
```

**Bash:**
```bash
# Stop all Java processes
pkill -f "java"

# Stop all Node processes
pkill -f "node"
```

---

## 10. API Documentation

### 10.1 API Gateway Routes

All requests go through: `http://localhost:8080`

| Path Pattern | Target Service | Port | Purpose |
|--------------|----------------|------|---------|
| `/api/auth/**` | identity-service | 8088 | Authentication & Authorization |
| `/api/users/**` | user-service | 8086 | User Management |
| `/api/products/**` | product-service | 8081 | Product Operations |
| `/api/inventory/**` | inventory-service | 8082 | Inventory Management |
| `/api/orders/**` | order-service | 8083 | Order Processing |
| `/api/warehouses/**` | warehouse-service | 8084 | Warehouse Operations |
| `/api/suppliers/**` | supplier-service | 8085 | Supplier Management |
| `/api/catalogs/**` | catalog-service | 8089 | Catalog Management |
| `/api/notifications/**` | notification-service | 8087 | Notifications |
| `/api/reports/**` | reporting-service | 8090 | Reporting & Analytics |

### 10.2 Authentication Endpoints

**Base URL:** `http://localhost:8080/api/auth`

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| POST | `/login` | User login | `{username, password}` | JWT token + user details |
| POST | `/register` | New user registration | `{email, password, orgId, ...}` | User created |
| POST | `/refresh` | Refresh access token | `{refreshToken}` | New JWT token |
| POST | `/logout` | Logout user | - | Success message |
| GET | `/me` | Get current user | - | User details |

**Login Example:**
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "superadmin@erp.com",
    "password": "Admin@123"
  }'
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "abc123-refresh-token",
  "userId": 1,
  "email": "superadmin@erp.com",
  "username": "superadmin@erp.com",
  "orgId": null,
  "tenantId": null,
  "branchId": null,
  "roles": ["SUPER_ADMIN"],
  "type": "Bearer"
}
```

### 10.3 Subscription Service Endpoints

**Base URL:** `http://localhost:8091/api/superadmin/subscriptions`

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/companies` | Get all companies | ✅ Super Admin |
| PUT | `/companies/{orgId}/block` | Block a company | ✅ Super Admin |
| PUT | `/companies/{orgId}/unblock` | Unblock a company | ✅ Super Admin |
| GET | `/payments/pending` | Get pending payments | ✅ Super Admin |
| POST | `/payments/{id}/approve` | Approve payment | ✅ Super Admin |

**Block Company Example:**
```bash
curl -X PUT http://localhost:8091/api/superadmin/subscriptions/companies/53/block \
  -H "Authorization: Bearer {JWT_TOKEN}"
```

### 10.4 Product Service Endpoints

**Base URL:** `http://localhost:8080/api/products`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Get all products (filtered by orgId) |
| GET | `/{id}` | Get product by ID |
| POST | `/` | Create new product |
| PUT | `/{id}` | Update product |
| DELETE | `/{id}` | Delete product |
| GET | `/search?q={query}` | Search products |
| GET | `/category/{categoryId}` | Products by category |

---

## 11. Integration Patterns

### 11.1 Service-to-Service Communication

**Pattern: REST over HTTP**

Services communicate via REST APIs using:
- **Synchronous:** HTTP calls via RestTemplate or WebClient
- **Service Discovery:** Eureka resolves service locations dynamically
- **Load Balancing:** Spring Cloud LoadBalancer

**Example:** Order Service calling Inventory Service
```java
@Service
public class OrderService {
    
    @Autowired
    private RestTemplate restTemplate;
    
    public boolean checkStock(Long productId, Integer quantity) {
        String url = "http://INVENTORY-SERVICE/api/inventory/check";
        InventoryCheckRequest request = new InventoryCheckRequest(productId, quantity);
        
        ResponseEntity<Boolean> response = restTemplate.postForEntity(url, request, Boolean.class);
        return response.getBody();
    }
}
```

### 11.2 Subscription Check Integration

**Internal Endpoint for Access Control:**

Before allowing any operation, services check:

```java
@GetMapping("/internal/check-access/{orgId}")
public AccessResponse checkAccess(@PathVariable Long orgId) {
    boolean isBlocked = subscriptionService.isCompanyBlocked(orgId);
    boolean isExpired = subscriptionService.isSubscriptionExpired(orgId);
    
    return new AccessResponse(
        !isBlocked && !isExpired,
        isBlocked ? "Company is blocked" : (isExpired ? "Subscription expired" : "Access granted")
    );
}
```

**Called by API Gateway or Services:**
```java
// In API Gateway Filter
@Component
public class SubscriptionCheckFilter implements GlobalFilter {
    
    @Autowired
    private RestTemplate restTemplate;
    
    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String orgId = extractOrgIdFromJWT(exchange);
        
        // Check subscription status
        String url = "http://localhost:8091/api/internal/check-access/" + orgId;
        AccessResponse response = restTemplate.getForObject(url, AccessResponse.class);
        
        if (!response.hasAccess()) {
            exchange.getResponse().setStatusCode(HttpStatus.FORBIDDEN);
            return exchange.getResponse().setComplete();
        }
        
        return chain.filter(exchange);
    }
}
```

### 11.3 Frontend Integration (SSO)

**Shared Authentication Token:**

1. User logs in via Knoweb Main portal
2. JWT token stored in `localStorage`
3. When navigating to Inventory or Ginuma:
   - Token passed via URL parameter OR
   - Token read from localStorage (same domain)
4. Each frontend includes token in all API calls

**Example (React):**
```javascript
// In Inventory Frontend
useEffect(() => {
  // Check if token exists
  const token = localStorage.getItem('accessToken');
  
  if (!token) {
    // Redirect to SSO portal
    window.location.href = 'http://localhost:5173/login';
  }
}, []);

// Axios interceptor
axios.interceptors.request.use(config => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### 11.4 Event-Driven Architecture (Future)

**Recommended for Production:**

Use message brokers for asynchronous communication:
- **RabbitMQ** or **Apache Kafka**
- **Events:** `ProductCreated`, `OrderPlaced`, `StockUpdated`, `PaymentApproved`
- **Benefits:** Loose coupling, scalability, fault tolerance

**Example Event Flow:**
```
1. Order Service publishes "OrderPlaced" event
2. Inventory Service listens and decrements stock
3. Notification Service listens and sends email
4. Reporting Service listens and updates analytics
```

---

## 12. Troubleshooting

### 12.1 Common Issues & Solutions

#### Issue 1: Port Already in Use
**Error:** `Port 8080 is already in use`

**Solution:**
```powershell
# Find process using port
netstat -ano | findstr :8080

# Kill process
taskkill /PID <PID> /F

# Or change port in application.properties
server.port=8081
```

#### Issue 2: Service Not Registering with Eureka
**Error:** Service not visible at http://localhost:8761

**Solution:**
1. Check `application.properties`:
```properties
eureka.client.service-url.defaultZone=http://localhost:8761/eureka/
eureka.client.register-with-eureka=true
eureka.client.fetch-registry=true
```

2. Ensure Eureka is running first
3. Check firewall settings

#### Issue 3: Database Connection Failed
**Error:** `Could not connect to MySQL`

**Solution:**
1. Verify MySQL is running:
```powershell
Get-Service -Name "MySQL*"
```

2. Check credentials in `application.properties`:
```properties
spring.datasource.username=root
spring.datasource.password=1234
```

3. Verify database exists:
```sql
SHOW DATABASES;
```

#### Issue 4: JWT Token Expired
**Error:** `401 Unauthorized`

**Solution:**
1. Check token expiry in JWT payload
2. Use refresh token to get new access token:
```javascript
const refreshToken = localStorage.getItem('refreshToken');
const response = await axios.post('/api/auth/refresh', { refreshToken });
localStorage.setItem('accessToken', response.data.token);
```

3. Increase token expiry time (application.properties):
```properties
jwt.expiration=3600000  # 1 hour in milliseconds
```

#### Issue 5: CORS Error in Frontend
**Error:** `Access-Control-Allow-Origin header is missing`

**Solution:**
Add CORS configuration in API Gateway:
```java
@Configuration
public class CorsConfig {
    @Bean
    public CorsWebFilter corsWebFilter() {
        CorsConfiguration config = new CorsConfiguration();
        config.addAllowedOrigin("http://localhost:5173");
        config.addAllowedOrigin("http://localhost:3000");
        config.addAllowedOrigin("http://localhost:5176");
        config.addAllowedMethod("*");
        config.addAllowedHeader("*");
        config.setAllowCredentials(true);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        
        return new CorsWebFilter(source);
    }
}
```

#### Issue 6: 403 Forbidden on Subscription Endpoints
**Error:** `403 Forbidden` when calling subscription API

**Solution:**
1. **Check if subscription-service is running** on port 8091
2. **Bypass API Gateway** by calling service directly:
   - Change frontend proxy to point to port 8091
   - Or update Vite config:
```javascript
// vite.config.js
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8091',  // Direct to subscription service
        changeOrigin: true,
      }
    }
  }
})
```

3. **Check API Gateway routing** if using gateway

#### Issue 7: Frontend Not Updating After Code Changes
**Error:** Old code still running

**Solution:**
1. **Hard refresh browser:** Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
2. **Clear localStorage:**
```javascript
localStorage.clear();
```
3. **Restart Vite dev server:**
```bash
Ctrl+C
npm run dev
```

#### Issue 8: Maven Build Failed
**Error:** `Failed to resolve dependencies`

**Solution:**
```bash
# Clear Maven cache
rm -rf ~/.m2/repository

# Or on Windows
Remove-Item -Recurse -Force $HOME\.m2\repository

# Rebuild
mvn clean install -U
```

#### Issue 9: React Component Not Rendering
**Error:** Blank screen or component not showing

**Solution:**
1. Check browser console for errors (F12)
2. Verify import statements are correct
3. Check component export:
```javascript
// Use default export
export default ComponentName;

// Or named export
export { ComponentName };
```

4. Ensure parent component is rendering child

#### Issue 10: Password Hash Mismatch
**Error:** `Bad credentials` or `Password does not match`

**Solution:**
Generate correct BCrypt hash using PasswordHashGenerator:
```bash
cd subscription-service/backend
mvn compile exec:java "-Dexec.mainClass=com.inventory.identity.util.PasswordHashGenerator"
```

Then update database:
```sql
UPDATE users 
SET password = '$2a$10$GUs9YbeOhdcXW6apyFW5LuwpEwjGzQk769/EAN5Pj6AfkfHkjQrCi' 
WHERE email = 'superadmin@erp.com';
```

### 12.2 Logging & Debugging

**Enable Debug Logging:**

Add to `application.properties`:
```properties
# Spring Boot logging
logging.level.root=INFO
logging.level.com.inventory=DEBUG
logging.level.org.springframework.web=DEBUG
logging.level.org.springframework.security=DEBUG
logging.level.org.hibernate.SQL=DEBUG
logging.level.org.hibernate.type.descriptor.sql.BasicBinder=TRACE

# Log to file
logging.file.name=logs/application.log
logging.file.max-size=10MB
logging.file.max-history=30
```

**Check Logs Location:**
- Windows: `C:\Users\Shehan\Desktop\new_erp\{service}\logs\`
- Linux/Mac: `/home/user/new_erp/{service}/logs/`

### 12.3 Performance Optimization

**Slow Application Startup:**
```properties
# Lazy initialization
spring.main.lazy-initialization=true

# Reduce connection pool
spring.datasource.hikari.maximum-pool-size=5

# Disable unnecessary actuator endpoints
management.endpoints.enabled-by-default=false
```

**Database Query Optimization:**
```properties
# Enable second-level cache
spring.jpa.properties.hibernate.cache.use_second_level_cache=true
spring.jpa.properties.hibernate.cache.region.factory_class=org.hibernate.cache.jcache.JCacheRegionFactory

# Batch operations
spring.jpa.properties.hibernate.jdbc.batch_size=20
spring.jpa.properties.hibernate.order_inserts=true
spring.jpa.properties.hibernate.order_updates=true
```

---

## 13. Best Practices

### 13.1 Development Guidelines

1. **Always start Eureka first** before other services
2. **Use consistent port numbers** across environments
3. **Never commit sensitive data** (passwords, API keys)
4. **Use environment variables** for configuration
5. **Write unit tests** for business logic
6. **Document API changes** in Swagger/OpenAPI
7. **Use Git branches** for features (feature/*, bugfix/*)
8. **Code reviews** before merging to main

### 13.2 Security Best Practices

1. **Change default passwords** in production
2. **Use HTTPS** for all external communication
3. **Implement rate limiting** on API endpoints
4. **Validate all inputs** to prevent injection attacks
5. **Use prepared statements** for SQL queries
6. **Rotate JWT secrets** periodically
7. **Implement audit logging** for sensitive operations
8. **Use environment-specific configurations**

### 13.3 Production Deployment Checklist

- [ ] All databases created with proper indexes
- [ ] Environment variables configured
- [ ] HTTPS certificates installed
- [ ] CORS properly configured for production domains
- [ ] Database backups automated
- [ ] Monitoring and alerting set up
- [ ] Load balancers configured
- [ ] Firewall rules applied
- [ ] Log aggregation enabled (ELK Stack)
- [ ] CI/CD pipeline configured
- [ ] Docker images built and pushed to registry
- [ ] Kubernetes manifests prepared (if using K8s)

---

## 14. Future Enhancements

### Planned Features

1. **Message Queue Integration**
   - RabbitMQ or Kafka for async communication
   - Event-driven architecture

2. **Advanced Reporting**
   - Real-time dashboards
   - Custom report builder
   - Data export (Excel, PDF, CSV)

3. **Mobile Applications**
   - React Native apps for iOS/Android
   - Inventory scanning via mobile camera

4. **AI/ML Integration**
   - Demand forecasting
   - Inventory optimization
   - Anomaly detection

5. **Multi-Currency Support**
   - Currency conversion
   - Multi-currency reporting

6. **Advanced Subscription Features**
   - Multiple subscription tiers
   - Usage-based billing
   - Automated payment processing via Stripe/PayPal

7. **Microservices Monitoring**
   - Spring Boot Admin Dashboard
   - Prometheus + Grafana metrics
   - Distributed tracing with Zipkin

8. **API Rate Limiting**
   - Redis-based rate limiter
   - Per-tenant quotas

---

## 15. Contact & Support

### Development Team
- **Lead Developer:** [Your Name]
- **Email:** [your.email@example.com]
- **GitHub:** [Repository URL]

### Documentation Updates
This documentation is maintained at:
`C:\Users\Shehan\Desktop\new_erp\NEW_ERP_WORKSPACE_DOCUMENTATION.md`

Last updated: **March 10, 2026**

---

## 16. Appendix

### A. Useful Commands Cheat Sheet

**Maven:**
```bash
mvn clean install          # Build all modules
mvn spring-boot:run        # Run Spring Boot app
mvn clean package          # Build JAR file
mvn dependency:tree        # View dependencies
mvn test                   # Run tests
```

**npm:**
```bash
npm install                # Install dependencies
npm run dev                # Start dev server
npm run build              # Production build
npm run preview            # Preview production build
npm audit fix              # Fix security vulnerabilities
```

**Git:**
```bash
git status                 # Check status
git add .                  # Stage all changes
git commit -m "message"    # Commit changes
git push origin main       # Push to remote
git pull origin main       # Pull latest changes
git checkout -b feature/x  # Create new branch
```

**MySQL:**
```sql
SHOW DATABASES;                     -- List databases
USE database_name;                  -- Select database
SHOW TABLES;                        -- List tables
DESCRIBE table_name;                -- Show table structure
SELECT * FROM table_name LIMIT 10;  -- Query data
```

### B. Environment Variables Template

Create `.env` file in each service:

```properties
# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=identity_db
DB_USERNAME=root
DB_PASSWORD=1234

# JWT
JWT_SECRET=your-256-bit-secret-key-here
JWT_EXPIRATION=3600000
JWT_REFRESH_EXPIRATION=604800000

# Service Discovery
EUREKA_URL=http://localhost:8761/eureka/

# Server
SERVER_PORT=8088

# CORS
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000,http://localhost:5176
```

### C. Docker Compose Example

Create `docker-compose.yml` in workspace root:

```yaml
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: root_password
      MYSQL_DATABASE: identity_db
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql

  eureka:
    build: ./Knoweb_inventory/service-discovery
    ports:
      - "8761:8761"

  gateway:
    build: ./Knoweb_inventory/api-gateway
    ports:
      - "8080:8080"
    depends_on:
      - eureka
    environment:
      EUREKA_URL: http://eureka:8761/eureka/

  identity-service:
    build: ./Knoweb_inventory/identity-service
    ports:
      - "8088:8088"
    depends_on:
      - mysql
      - eureka
    environment:
      DB_HOST: mysql
      EUREKA_URL: http://eureka:8761/eureka/

  subscription-service:
    build: ./subscription-service/backend
    ports:
      - "8091:8091"
    depends_on:
      - mysql
      - eureka

volumes:
  mysql_data:
```

**Run with Docker Compose:**
```bash
docker-compose up -d
docker-compose logs -f
docker-compose down
```

---

**END OF DOCUMENTATION**

For questions or updates, please refer to the GitHub repository or contact the development team.
