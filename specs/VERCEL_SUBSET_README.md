# Vercel API Subset for openapi-mcp-bridge

## Overview

This is a filtered subset of the Vercel REST API OpenAPI specification, optimized for use with openapi-mcp-bridge.

**Generated:** 2026-03-23  
**Source:** https://openapi.vercel.sh/  
**File:** `vercel-subset.json`

## Statistics

- **Paths:** 24
- **Total Operations:** 29 HTTP endpoints
- **Components:** 7 reusable schemas
- **File Size:** 2,211,621 bytes (2.16 MB)
- **OpenAPI Version:** 3.0.3

## API Coverage

### 📦 Deployments (6 paths)

Manage Vercel deployments - create, list, get, delete, cancel, and view logs.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/v6/deployments` | GET | List all deployments |
| `/v13/deployments` | POST | Create a new deployment |
| `/v13/deployments/{idOrUrl}` | GET | Get deployment details |
| `/v13/deployments/{id}` | DELETE | Delete a deployment |
| `/v12/deployments/{id}/cancel` | PATCH | Cancel a running deployment |
| `/v3/deployments/{idOrUrl}/events` | GET | Get deployment logs and events |

### 🏗️ Projects (5 paths)

Manage Vercel projects and their domain associations.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/v10/projects` | GET | List all projects |
| `/v11/projects` | POST | Create a new project |
| `/v9/projects/{idOrName}` | GET, PATCH, DELETE | Get, update, or delete a project |
| `/v9/projects/{idOrName}/domains` | GET | List project domains |
| `/v10/projects/{idOrName}/domains` | POST | Add a domain to project |

### 🌐 Domains (7 paths)

Manage custom domains for your Vercel projects.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/v5/domains` | GET | List all domains |
| `/v7/domains` | POST | Add a new domain |
| `/v5/domains/{domain}` | GET | Get domain details |
| `/v3/domains/{domain}` | PATCH | Update a domain |
| `/v6/domains/{domain}` | DELETE | Remove a domain |

### 🔧 Environment Variables (4 paths)

Manage environment variables for your projects.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/v10/projects/{idOrName}/env` | GET, POST | List or create environment variables |
| `/v1/projects/{idOrName}/env/{id}` | GET | Get a specific env var |
| `/v9/projects/{idOrName}/env/{id}` | PATCH, DELETE | Update or delete an env var |

### 👥 Teams (4 paths)

Manage Vercel teams and team membership.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/v2/teams` | GET | List all teams |
| `/v1/teams` | POST | Create a new team |
| `/v2/teams/{teamId}` | GET, PATCH | Get or update team details |
| `/v1/teams/{teamId}` | DELETE | Delete a team |

## Authentication

The API uses Bearer token authentication:

```json
{
  "securitySchemes": {
    "bearerToken": {
      "type": "http",
      "scheme": "bearer"
    }
  }
}
```

You'll need a Vercel API token from your account settings: https://vercel.com/account/tokens

## Usage with openapi-mcp-bridge

### 1. Install openapi-mcp-bridge

```bash
cd /Users/minamorl/repos/openapi-mcp-bridge
npm install
npm run build
```

### 2. Configure MCP settings

Add to your MCP settings (e.g., Claude Desktop config):

```json
{
  "mcpServers": {
    "vercel": {
      "command": "node",
      "args": [
        "/Users/minamorl/repos/openapi-mcp-bridge/dist/index.js",
        "--spec",
        "/Users/minamorl/repos/openapi-mcp-bridge/specs/vercel-subset.json"
      ],
      "env": {
        "VERCEL_API_TOKEN": "your_token_here"
      }
    }
  }
}
```

### 3. Available MCP Tools (Examples)

The bridge will generate ~29 MCP tools like:

- `vercel_getDeployments` - List deployments
- `vercel_createDeployment` - Create a new deployment
- `vercel_getDeployment` - Get deployment by ID
- `vercel_deleteDeployment` - Delete a deployment
- `vercel_getDeploymentEvents` - Get logs/events
- `vercel_getProjects` - List projects
- `vercel_createProject` - Create a project
- `vercel_updateProject` - Update project settings
- `vercel_getDomains` - List domains
- `vercel_createDomain` - Add a domain
- `vercel_getProjectEnv` - List environment variables
- `vercel_createProjectEnv` - Create an env var
- `vercel_getTeams` - List teams

## Optimizations Applied

To reduce file size while maintaining usability:

1. **Removed examples** - All `example` and `examples` fields removed
2. **Removed x-speakeasy extensions** - Vendor-specific metadata stripped
3. **Truncated long descriptions** - Descriptions limited to 300 characters
4. **Preserved structure** - All schemas, parameters, and response types intact
5. **Kept authentication** - Security schemes fully preserved

## Original vs Filtered

| Metric | Original | Filtered | Reduction |
|--------|----------|----------|-----------|
| Paths | 208 | 24 | 88.5% |
| Coverage | Full API | Core features | Focused |
| Size | ~15 MB (estimated) | 2.16 MB | ~85% |

## Notes

- All API versions preserved (v1-v13) to match Vercel's actual endpoints
- Component references fully resolved - no broken $refs
- Ready for production use with openapi-mcp-bridge
- Validated JSON structure and OpenAPI 3.0.3 compliance

## Testing

You can test the spec is valid:

```bash
# Install OpenAPI validator
npm install -g @apidevtools/swagger-cli

# Validate the spec
swagger-cli validate specs/vercel-subset.json
```

## Further Customization

To add more endpoints, edit the path patterns in the filtering script:

```python
path_patterns = [
    r'^/v\d+/deployments$',
    r'^/v\d+/your-new-endpoint$',  # Add your pattern
    # ...
]
```

## Related Links

- [Vercel API Documentation](https://vercel.com/docs/rest-api)
- [Full OpenAPI Spec](https://openapi.vercel.sh/)
- [openapi-mcp-bridge GitHub](https://github.com/minamorl/openapi-mcp-bridge)
- [Model Context Protocol](https://modelcontextprotocol.io/)
