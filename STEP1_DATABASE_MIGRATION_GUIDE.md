# STEP 1: DATABASE MIGRATION GUIDE
## Unified SSO Registration Flow - Database Changes

**Date:** March 10, 2026  
**Target Database:** `subscription_db`  
**Purpose:** Track which systems (GINUMA, INVENTORY) each organization has access to

---

## Migration Overview

This migration adds three key components to the `subscription_db`:

1. **subscribed_systems JSON column** - Quick array storage in company_tenant table
2. **system_subscription table** - Normalized tracking of individual system subscriptions
3. **system_catalog table** - Master list of available systems with metadata
4. **v_company_system_access view** - Simplified query interface

---

## Migration Files

### File 1: `V1__add_subscribed_systems_column.sql`
- Adds `subscribed_systems` JSON column to `company_tenant` table
- Stores array of system codes: `["GINUMA", "INVENTORY"]`
- Provides backward compatibility and quick lookups

### File 2: `V2__add_system_subscription_table.sql`
- Creates `system_subscription` table for granular tracking
- Tracks per-system subscription dates, billing, and trial status
- Enables per-system billing and expiry management

### File 3: `V3__add_system_access_enum.sql`
- Creates `system_catalog` table with available systems
- Inserts GINUMA and INVENTORY system definitions
- Creates `v_company_system_access` view for easy querying

---

## Execution Order

### Option A: Using Flyway/Liquibase (Recommended for Production)

1. Place migration files in: `subscription-service/backend/src/main/resources/db/migration/`
2. Files will auto-execute in order when Spring Boot starts
3. Flyway naming convention: `V{version}__{description}.sql`

**Add Flyway dependency to pom.xml:**
```xml
<dependency>
    <groupId>org.flywaydb</groupId>
    <artifactId>flyway-core</artifactId>
</dependency>
<dependency>
    <groupId>org.flywaydb</groupId>
    <artifactId>flyway-mysql</artifactId>
</dependency>
```

**Configure in application.properties:**
```properties
spring.flyway.enabled=true
spring.flyway.locations=classpath:db/migration
spring.flyway.baseline-on-migrate=true
```

### Option B: Manual Execution

```bash
# Connect to MySQL
mysql -u root -p

# Select database
USE subscription_db;

# Execute migrations in order
SOURCE C:/Users/Shehan/Desktop/new_erp/subscription-service/backend/src/main/resources/db/migration/V1__add_subscribed_systems_column.sql;

SOURCE C:/Users/Shehan/Desktop/new_erp/subscription-service/backend/src/main/resources/db/migration/V2__add_system_subscription_table.sql;

SOURCE C:/Users/Shehan/Desktop/new_erp/subscription-service/backend/src/main/resources/db/migration/V3__add_system_access_enum.sql;

# Verify tables created
SHOW TABLES;
DESCRIBE company_tenant;
DESCRIBE system_subscription;
DESCRIBE system_catalog;

# Check view created
SHOW CREATE VIEW v_company_system_access;
```

---

## Database Schema After Migration

### Updated: `company_tenant` Table
```sql
company_tenant (
    id BIGINT PRIMARY KEY,
    org_id BIGINT UNIQUE,
    company_name VARCHAR(255),
    contact_email VARCHAR(255),
    status VARCHAR(50),
    subscription_start_date DATE,
    subscription_end_date DATE,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    subscribed_systems JSON  -- NEW: Array of system codes
)
```

### New: `system_subscription` Table
```sql
system_subscription (
    id BIGINT PRIMARY KEY,
    company_tenant_id BIGINT,  -- FK to company_tenant
    system_name VARCHAR(50),   -- 'GINUMA' or 'INVENTORY'
    subscription_start_date DATETIME,
    subscription_end_date DATETIME,
    is_active BOOLEAN,
    is_trial BOOLEAN,
    trial_days_remaining INT,
    auto_renew BOOLEAN,
    billing_cycle VARCHAR(20),
    price_per_cycle DECIMAL(10,2),
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    UNIQUE(company_tenant_id, system_name)
)
```

### New: `system_catalog` Table
```sql
system_catalog (
    id BIGINT PRIMARY KEY,
    system_code VARCHAR(50) UNIQUE,    -- 'GINUMA', 'INVENTORY'
    system_name VARCHAR(100),          -- 'Ginuma ERP'
    description TEXT,
    frontend_url VARCHAR(255),         -- 'http://localhost:5176'
    backend_url VARCHAR(255),          -- 'http://localhost:8081'
    backend_port INT,
    icon_url VARCHAR(255),
    is_enabled BOOLEAN,
    display_order INT,
    base_price DECIMAL(10,2),
    trial_days INT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
)
```

### New: `v_company_system_access` View
```sql
-- Joins company_tenant + system_subscription + system_catalog
-- Returns flattened data for easy dashboard queries
SELECT 
    org_id, 
    company_name, 
    system_code, 
    system_display_name, 
    frontend_url, 
    subscription_status, 
    days_until_expiry
FROM v_company_system_access
WHERE org_id = ?;
```

---

## Sample Data After Migration

### Example 1: Company subscribed to GINUMA only
```sql
-- company_tenant table
org_id: 53
company_name: 'Cinec Solutions'
subscribed_systems: ["GINUMA"]

-- system_subscription table
company_tenant_id: 1, system_name: 'GINUMA', is_active: TRUE
```

### Example 2: Company subscribed to both systems
```sql
-- company_tenant table
org_id: 54
company_name: 'Multi System Corp'
subscribed_systems: ["GINUMA", "INVENTORY"]

-- system_subscription table
company_tenant_id: 2, system_name: 'GINUMA', is_active: TRUE
company_tenant_id: 2, system_name: 'INVENTORY', is_active: TRUE
```

---

## Verification Queries

### 1. Check migration success
```sql
-- Verify column added
SHOW COLUMNS FROM company_tenant LIKE 'subscribed_systems';

-- Verify tables created
SELECT COUNT(*) FROM information_schema.tables 
WHERE table_schema = 'subscription_db' 
AND table_name IN ('system_subscription', 'system_catalog');

-- Verify view created
SELECT COUNT(*) FROM information_schema.views 
WHERE table_schema = 'subscription_db' 
AND table_name = 'v_company_system_access';
```

### 2. Test JSON column functionality
```sql
-- Insert test company with GINUMA
INSERT INTO company_tenant (org_id, company_name, contact_email, subscribed_systems, status)
VALUES (999, 'Test Company', 'test@example.com', JSON_ARRAY('GINUMA'), 'ACTIVE');

-- Query companies subscribed to GINUMA
SELECT org_id, company_name, subscribed_systems
FROM company_tenant
WHERE JSON_CONTAINS(subscribed_systems, '"GINUMA"');

-- Clean up test data
DELETE FROM company_tenant WHERE org_id = 999;
```

### 3. Test system_subscription table
```sql
-- Get all systems for company
SELECT ss.system_name, ss.is_active, ss.subscription_end_date
FROM system_subscription ss
JOIN company_tenant ct ON ss.company_tenant_id = ct.id
WHERE ct.org_id = 53;

-- Check if company has access to specific system
SELECT EXISTS(
    SELECT 1 FROM system_subscription ss
    JOIN company_tenant ct ON ss.company_tenant_id = ct.id
    WHERE ct.org_id = 53 
    AND ss.system_name = 'GINUMA'
    AND ss.is_active = TRUE
    AND (ss.subscription_end_date IS NULL OR ss.subscription_end_date > NOW())
) AS has_ginuma_access;
```

### 4. Test view
```sql
-- Get dashboard data for user
SELECT 
    system_code,
    system_display_name,
    frontend_url,
    subscription_status,
    days_until_expiry
FROM v_company_system_access
WHERE org_id = 53
ORDER BY display_order;
```

---

## Rollback Plan

If you need to rollback these migrations:

```sql
-- Rollback V3
DROP VIEW IF EXISTS v_company_system_access;
DROP TABLE IF EXISTS system_catalog;
ALTER TABLE system_subscription DROP CONSTRAINT IF EXISTS chk_system_name_valid;
ALTER TABLE system_subscription 
ADD CONSTRAINT chk_system_name CHECK (system_name IN ('GINUMA', 'INVENTORY'));

-- Rollback V2
DROP TABLE IF EXISTS system_subscription;

-- Rollback V1
ALTER TABLE company_tenant DROP COLUMN IF EXISTS subscribed_systems;
```

---

## Performance Considerations

### Indexes Created
- `idx_subscribed_systems` - JSON column index on company_tenant
- `idx_company_tenant_id` - Foreign key optimization
- `idx_system_name` - System filtering
- `idx_company_system_active` - Composite index for common queries

### Query Optimization Tips
```sql
-- GOOD: Use JSON_CONTAINS for array searches
SELECT * FROM company_tenant 
WHERE JSON_CONTAINS(subscribed_systems, '"GINUMA"');

-- GOOD: Use view for dashboard queries
SELECT * FROM v_company_system_access WHERE org_id = 53;

-- GOOD: Use EXISTS for access checks
SELECT EXISTS(SELECT 1 FROM system_subscription WHERE ...) AS has_access;

-- AVOID: Full table scans
SELECT * FROM company_tenant WHERE subscribed_systems LIKE '%GINUMA%';
```

---

## Integration with Application

### Java Entity Updates (Preview for Step 2)
```java
@Entity
@Table(name = "company_tenant")
public class CompanyTenant {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long orgId;
    private String companyName;
    
    // NEW: JSON column mapped to List
    @Convert(converter = JsonListConverter.class)
    @Column(name = "subscribed_systems", columnDefinition = "JSON")
    private List<String> subscribedSystems;
    
    // NEW: One-to-many relationship
    @OneToMany(mappedBy = "companyTenant", cascade = CascadeType.ALL)
    private List<SystemSubscription> systemSubscriptions;
}
```

---

## Next Steps

After completing database migration:

✅ **STEP 1 COMPLETE** - Database schema ready  
⏭️ **STEP 2** - Update Backend Java entities and DTOs  
⏭️ **STEP 3** - Implement Registration API with system selection  
⏭️ **STEP 4** - Build Dynamic Dashboard frontend

---

## Support

**Database Migration Files Location:**
```
subscription-service/backend/src/main/resources/db/migration/
├── V1__add_subscribed_systems_column.sql
├── V2__add_system_subscription_table.sql
└── V3__add_system_access_enum.sql
```

**Questions or Issues?**
Refer to the main documentation: `NEW_ERP_WORKSPACE_DOCUMENTATION.md`
