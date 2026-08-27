
================================================================================
SUPABASE MANAGEMENT API - FILTERED SUBSET FOR OPENAPI-MCP-BRIDGE
================================================================================

✅ TASK COMPLETED SUCCESSFULLY

File Location: /Users/minamorl/repos/openapi-mcp-bridge/specs/supabase-subset.json
Source: https://api.supabase.com/api/v1-json
Date: 2026-03-14

================================================================================
STATISTICS
================================================================================

📦 File Size: 241.6 KB (247,402 bytes)
📊 Total Paths: 27 endpoints
🔧 Total Operations: 54 HTTP methods
📚 Total Schemas: 51 component schemas
🔐 Security: Bearer token authentication

Comparison to full spec:
- Original: 272.6 KB, 105 paths, 138 schemas
- Filtered: 241.6 KB, 27 paths, 51 schemas
- Reduction: ~75% fewer paths, ~63% fewer schemas, ~11% smaller file

================================================================================
INCLUDED ENDPOINTS BY CATEGORY
================================================================================

1. PROJECTS MANAGEMENT (5 endpoints, 9 operations)
   ✓ List all projects (GET /v1/projects)
   ✓ Create project (POST /v1/projects)
   ✓ Get project details (GET /v1/projects/{ref})
   ✓ Update project (PATCH /v1/projects/{ref})
   ✓ Delete project (DELETE /v1/projects/{ref})
   ✓ Pause project (POST /v1/projects/{ref}/pause)
   ✓ List restore versions (GET /v1/projects/{ref}/restore)
   ✓ Restore project (POST /v1/projects/{ref}/restore)
   ✓ List available regions (GET /v1/projects/available-regions)

2. DATABASE OPERATIONS (7 endpoints, 12 operations)
   ✓ Run SQL query (POST /v1/projects/{ref}/database/query)
   ✓ List backups (GET /v1/projects/{ref}/database/backups)
   ✓ List migrations (GET /v1/projects/{ref}/database/migrations)
   ✓ Apply migration (POST /v1/projects/{ref}/database/migrations)
   ✓ Upsert migration (PUT /v1/projects/{ref}/database/migrations)
   ✓ Rollback migrations (DELETE /v1/projects/{ref}/database/migrations)
   ✓ Get migration (GET /v1/projects/{ref}/database/migrations/{version})
   ✓ Patch migration (PATCH /v1/projects/{ref}/database/migrations/{version})
   ✓ Get Postgres config (GET /v1/projects/{ref}/config/database/postgres)
   ✓ Update Postgres config (PUT /v1/projects/{ref}/config/database/postgres)
   ✓ Change DB password (PATCH /v1/projects/{ref}/database/password)
   ✓ Get database OpenAPI spec (GET /v1/projects/{ref}/database/openapi)

3. AUTH CONFIGURATION (5 endpoints, 11 operations)
   ✓ Get auth settings (GET /v1/projects/{ref}/config/auth)
   ✓ Update auth settings (PATCH /v1/projects/{ref}/config/auth)
   ✓ List SSO providers (GET /v1/projects/{ref}/config/auth/sso/providers)
   ✓ Create SSO provider (POST /v1/projects/{ref}/config/auth/sso/providers)
   ✓ Get SSO provider (GET /v1/projects/{ref}/config/auth/sso/providers/{provider_id})
   ✓ Update SSO provider (PUT /v1/projects/{ref}/config/auth/sso/providers/{provider_id})
   ✓ Delete SSO provider (DELETE /v1/projects/{ref}/config/auth/sso/providers/{provider_id})
   ✓ List OAuth providers (GET /v1/projects/{ref}/config/auth/third-party-auth)
   ✓ Create OAuth provider (POST /v1/projects/{ref}/config/auth/third-party-auth)
   ✓ Get OAuth provider (GET /v1/projects/{ref}/config/auth/third-party-auth/{tpa_id})
   ✓ Delete OAuth provider (DELETE /v1/projects/{ref}/config/auth/third-party-auth/{tpa_id})

4. STORAGE MANAGEMENT (2 endpoints, 3 operations)
   ✓ Get storage settings (GET /v1/projects/{ref}/config/storage)
   ✓ Update storage settings (PATCH /v1/projects/{ref}/config/storage)
   ✓ List buckets (GET /v1/projects/{ref}/storage/buckets)

5. EDGE FUNCTIONS (4 endpoints, 8 operations)
   ✓ List functions (GET /v1/projects/{ref}/functions)
   ✓ Create function (POST /v1/projects/{ref}/functions)
   ✓ Bulk update functions (PUT /v1/projects/{ref}/functions)
   ✓ Get function (GET /v1/projects/{ref}/functions/{function_slug})
   ✓ Update function (PATCH /v1/projects/{ref}/functions/{function_slug})
   ✓ Delete function (DELETE /v1/projects/{ref}/functions/{function_slug})
   ✓ Get function code (GET /v1/projects/{ref}/functions/{function_slug}/body)
   ✓ Deploy function (POST /v1/projects/{ref}/functions/deploy)

6. SECRETS MANAGEMENT (1 endpoint, 3 operations)
   ✓ List secrets (GET /v1/projects/{ref}/secrets)
   ✓ Create secret (POST /v1/projects/{ref}/secrets)
   ✓ Delete secrets (DELETE /v1/projects/{ref}/secrets)

7. BRANCH MANAGEMENT (2 endpoints, 6 operations)
   ✓ List branches (GET /v1/projects/{ref}/branches)
   ✓ Create branch (POST /v1/projects/{ref}/branches)
   ✓ Delete branches (DELETE /v1/projects/{ref}/branches)
   ✓ Get branch (GET /v1/branches/{branch_id_or_ref})
   ✓ Update branch (PATCH /v1/branches/{branch_id_or_ref})
   ✓ Delete branch (DELETE /v1/branches/{branch_id_or_ref})

8. API KEYS (1 endpoint, 2 operations)
   ✓ List API keys (GET /v1/projects/{ref}/api-keys)
   ✓ Create API key (POST /v1/projects/{ref}/api-keys)

================================================================================
KEY FEATURES
================================================================================

✅ Comprehensive project lifecycle management
✅ Direct SQL execution via /database/query endpoint
✅ Database migration management (apply, rollback, track)
✅ Auth configuration (SSO, OAuth providers)
✅ Edge Functions deployment and management
✅ Environment secrets management
✅ Preview branches (database branching)
✅ Backup management
✅ Postgres configuration

================================================================================
AUTHENTICATION
================================================================================

All endpoints require Bearer token authentication:
  Authorization: Bearer <YOUR_SUPABASE_ACCESS_TOKEN>

OAuth Scopes:
  - projects:read, projects:write
  - database:read, database:write
  - organizations:read

Get your access token from:
  https://supabase.com/dashboard/account/tokens

================================================================================
NEXT STEPS FOR INTEGRATION
================================================================================

1. Add authentication configuration to openapi-mcp-bridge:
   {
     "supabase": {
       "spec": "./specs/supabase-subset.json",
       "auth": {
         "type": "bearer",
         "token": "${SUPABASE_ACCESS_TOKEN}"
       },
       "servers": [
         {"url": "https://api.supabase.com"}
       ]
     }
   }

2. Set environment variable:
   export SUPABASE_ACCESS_TOKEN="your_token_here"

3. Test with safe read-only operations first:
   - v1-list-all-projects
   - v1-get-project
   - v1-list-all-backups
   - v1-get-available-regions

4. Then test write operations:
   - v1-run-a-query (with SELECT queries)
   - v1-list-migration-history
   - v1-get-project-function-body

================================================================================
NOTES
================================================================================

- Some endpoints are marked [Beta] - may change in future API versions
- Migration endpoints are only available to selected partner OAuth apps
- The /database/openapi endpoint returns the PostgREST spec for your database
- Branch management is useful for preview environments and testing
- Secrets are encrypted environment variables for Edge Functions

================================================================================
