import type { DocPage } from '../types';

export const rbac: DocPage = {
  slug: 'rbac',
  path: 'rbac',
  title: 'RBAC Guide',
  navLabel: 'RBAC Guide',
  lead: 'Role-based access control in four layers: one policy, a `can()` check, route and component guards in the UI, and middleware on the server. The server check is the one that protects data; the UI checks only hide what a user cannot use.',
  blocks: [
    { type: 'h2', id: 'the-model', text: 'The model' },
    {
      type: 'p',
      text: 'A **role** (owner, admin, member, viewer) is granted **actions** (create, read, update, delete) on **resources** (users, projects, billing, settings). Roles inherit from one parent, so `owner` gets everything `admin` has plus its own grants.',
    },
    {
      type: 'code',
      tabs: [
        {
          label: 'policy.ts',
          language: 'ts',
          code: "export const ROLE_INHERITANCE = { owner: 'admin', admin: 'member', member: 'viewer' } as const;\n\nexport const ROLE_PERMISSIONS = {\n  owner: { billing: ['create', 'update', 'delete'], settings: ['delete'] },\n  admin: { users: ['create', 'update', 'delete'], projects: ['delete'], billing: ['read'], settings: ['update'] },\n  member: { projects: ['create', 'update'] },\n  viewer: { users: ['read'], projects: ['read'], settings: ['read'] },\n};",
        },
      ],
    },
    { type: 'h2', id: 'build-a-policy', text: 'Build a policy' },
    {
      type: 'p',
      text: 'The [RBAC Studio](/studio/rbac) edits the matrix and inheritance visually, tests `can(role, action, resource)` with a trace of why it passed or failed, and exports the policy for your stack.',
    },
    { type: 'h2', id: 'layers', text: 'The four layers' },
    {
      type: 'table',
      head: ['Layer', 'Module', 'What it does'],
      rows: [
        ['Policy and check', '[RBAC Permission Engine](/modules/rbac-permission-engine)', '`can()`, `explain()` and `assertCan()` over the policy'],
        ['Database', '[RBAC Database Schema](/modules/rbac-database-schema)', 'Users, workspaces and memberships with a role per workspace'],
        ['Server', '[Backend RBAC Middleware](/modules/backend-rbac-middleware)', 'Express middleware, NestJS guard and Next.js route wrapper that return 401 or 403'],
        ['UI', '[Route & Component Guards](/modules/route-component-guards)', 'Redirect from routes and hide buttons the role cannot use'],
      ],
    },
    { type: 'h2', id: 'check-on-the-server', text: 'Check on the server' },
    {
      type: 'code',
      tabs: [
        {
          label: 'Express',
          language: 'ts',
          code: "router.delete(\n  '/projects/:id',\n  requirePermission('delete', 'projects'),\n  async (req, res) => {\n    await projects.remove(req.params.id);\n    res.status(204).end();\n  },\n);",
        },
        {
          label: 'Next.js',
          language: 'ts',
          code: "export const DELETE = guard<{ id: string }>('delete', 'projects', async (_req, { params }) => {\n  const { id } = await params;\n  await db.project.delete({ where: { id } });\n  return new NextResponse(null, { status: 204 });\n});",
        },
      ],
    },
    {
      type: 'callout',
      tone: 'warning',
      title: 'UI guards are not security',
      text: 'Anyone can call your API directly. Every write must pass a server-side check, even if the button is hidden.',
    },
    { type: 'h2', id: 'connect-sign-in', text: 'Connect sign-in' },
    {
      type: 'p',
      text: 'After [Google sign-in](/docs/google-oauth) creates a session, load the user’s membership for the current workspace and pass its role to the checks. Read the role from your database on each request rather than storing it in the session cookie, so role changes apply immediately.',
    },
    {
      type: 'checklist',
      items: [
        'Deny by default: unknown roles, resources and actions return false.',
        'Return 401 when there is no session and 403 when the role is not allowed.',
        'Log `explain()` output for denied requests to debug policies.',
        'Write tests for each role against each sensitive route.',
      ],
    },
  ],
};
