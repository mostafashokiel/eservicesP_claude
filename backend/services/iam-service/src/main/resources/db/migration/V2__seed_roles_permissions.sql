-- Seed roles
INSERT INTO schema_iam.role (id, name, description, mfa_required) VALUES
    ('a0000000-0000-0000-0000-000000000001', 'CITIZEN', 'Public citizen accessing eServices portal', false),
    ('a0000000-0000-0000-0000-000000000002', 'OFFICER', 'Government officer processing cases', false),
    ('a0000000-0000-0000-0000-000000000003', 'SUPERVISOR', 'Supervises officers and approves cases', false),
    ('a0000000-0000-0000-0000-000000000004', 'ADMIN', 'System administrator managing users and configuration', true),
    ('a0000000-0000-0000-0000-000000000005', 'SUPER_ADMIN', 'Super administrator with full system access', true);

-- CITIZEN permissions
INSERT INTO schema_iam.permission (role_id, resource, action) VALUES
    ('a0000000-0000-0000-0000-000000000001', 'cases', 'create'),
    ('a0000000-0000-0000-0000-000000000001', 'cases', 'read_own'),
    ('a0000000-0000-0000-0000-000000000001', 'payments', 'create'),
    ('a0000000-0000-0000-0000-000000000001', 'payments', 'read_own'),
    ('a0000000-0000-0000-0000-000000000001', 'notifications', 'read_own');

-- OFFICER permissions
INSERT INTO schema_iam.permission (role_id, resource, action) VALUES
    ('a0000000-0000-0000-0000-000000000002', 'cases', 'read'),
    ('a0000000-0000-0000-0000-000000000002', 'cases', 'review'),
    ('a0000000-0000-0000-0000-000000000002', 'cases', 'assign'),
    ('a0000000-0000-0000-0000-000000000002', 'cases', 'add_note'),
    ('a0000000-0000-0000-0000-000000000002', 'documents', 'read');

-- SUPERVISOR permissions
INSERT INTO schema_iam.permission (role_id, resource, action) VALUES
    ('a0000000-0000-0000-0000-000000000003', 'cases', 'read_all'),
    ('a0000000-0000-0000-0000-000000000003', 'cases', 'approve'),
    ('a0000000-0000-0000-0000-000000000003', 'cases', 'reject'),
    ('a0000000-0000-0000-0000-000000000003', 'cases', 'return'),
    ('a0000000-0000-0000-0000-000000000003', 'reports', 'read');

-- ADMIN permissions
INSERT INTO schema_iam.permission (role_id, resource, action) VALUES
    ('a0000000-0000-0000-0000-000000000004', 'users', 'read'),
    ('a0000000-0000-0000-0000-000000000004', 'users', 'create'),
    ('a0000000-0000-0000-0000-000000000004', 'roles', 'read'),
    ('a0000000-0000-0000-0000-000000000004', 'audit', 'read'),
    ('a0000000-0000-0000-0000-000000000004', 'audit', 'export'),
    ('a0000000-0000-0000-0000-000000000004', 'metadata', 'read'),
    ('a0000000-0000-0000-0000-000000000004', 'metadata', 'write');

-- SUPER_ADMIN permissions
INSERT INTO schema_iam.permission (role_id, resource, action) VALUES
    ('a0000000-0000-0000-0000-000000000005', 'users', 'manage'),
    ('a0000000-0000-0000-0000-000000000005', 'roles', 'manage'),
    ('a0000000-0000-0000-0000-000000000005', 'permissions', 'manage'),
    ('a0000000-0000-0000-0000-000000000005', 'system', 'configure'),
    ('a0000000-0000-0000-0000-000000000005', 'audit', 'verify');
