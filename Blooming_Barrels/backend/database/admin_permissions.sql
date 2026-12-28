-- The admin runs the whole shop, so both admin roles hold every permission there is,
-- and the garden expert and team roles hold none of the guide and team permissions.
-- Safe to run more than once: nothing is added twice.
SET NAMES utf8mb4;

INSERT INTO permissions (name, description, category)
SELECT n.name, n.description, n.category
FROM (
  SELECT 'manage_products' AS name, 'Add, edit, take off sale and delete products' AS description, 'shop' AS category
  UNION ALL SELECT 'manage_orders', 'See every order and change its status', 'shop'
  UNION ALL SELECT 'manage_layouts', 'Add, edit and delete garden layouts', 'shop'
  UNION ALL SELECT 'delete_articles', 'Delete gardening articles and guides', 'content'
  UNION ALL SELECT 'moderate_comments', 'Hide and delete reader comments', 'content'
) AS n
WHERE NOT EXISTS (SELECT 1 FROM permissions p WHERE p.name = n.name);

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r CROSS JOIN permissions p
WHERE LOWER(r.name) IN ('admin', 'administrator')
  AND NOT EXISTS (SELECT 1 FROM role_permissions rp WHERE rp.role_id = r.id AND rp.permission_id = p.id);

DELETE rp FROM role_permissions rp
JOIN roles r ON r.id = rp.role_id
JOIN permissions p ON p.id = rp.permission_id
WHERE r.name IN ('garden_expert', 'gardening_team_member', 'gardening_team_manager')
  AND p.name IN (
    'create_articles', 'edit_articles', 'publish_articles', 'delete_articles', 'respond_comments', 'moderate_comments',
    'view_content_analytics', 'view_tasks', 'accept_tasks', 'update_task_status', 'log_task_notes',
    'manage_team_members', 'assign_tasks', 'set_schedules', 'monitor_progress', 'generate_payroll'
  );
