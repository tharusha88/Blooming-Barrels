# Blooming Barrel Backend

A modern PHP backend with OOP architecture for the Blooming Barrel application.

## Features

- **Object-Oriented Architecture**: Clean MVC pattern with proper separation of concerns
- **Database Layer**: PDO-based database connection with prepared statements
- **Authentication System**: Session-based authentication with password hashing
- **Input Validation**: Comprehensive validation utilities
- **CORS Support**: Configurable CORS headers for frontend integration
- **Error Handling**: Centralized error logging and handling
- **Rate Limiting**: Basic rate limiting implementation
- **RESTful API**: Clean API endpoints following REST conventions

## Project Structure

```
backend/
├── api/
│   ├── Controllers/BookingController.php
│   └── Models/ServiceRequest.php
├── config/
│   ├── Database.php      # PDO connection, shared by every model
│   └── constants.php     # Configuration constants
├── controllers/          # One per feature: reads the request, sends the reply
├── database/
│   ├── missing_tables.sql           # Tables the main dump does not have
│   ├── sample_design_templates.sql  # Nine garden designs
│   ├── cactus_products.sql          # Ten cacti for the shop, with sample prices and stock
│   └── admin_permissions.sql        # Gives admins every permission, and takes the guide and team ones from other staff
├── middleware/
│   └── AuthMiddleware.php # Finds the signed-in user and their role
├── models/               # SQL lives here
├── public/
│   ├── index.php         # Router and entry point
│   └── uploads/          # Images people upload
├── routes/               # Which address calls which controller, and who may use it
├── utils/                # Replies, validation, tokens and helpers
├── logs/                 # Error log and rate limit files
├── create_admin_user.php # Command line only
└── README.md
```

## Database Configuration

Update the database constants in `config/constants.php`:

```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'blooming_barrels');
define('DB_USER', 'root');
define('DB_PASS', '');
```

## API Endpoints

Send JSON with `Content-Type: application/json`, except for the photo upload, which is a form.
Sign-in uses the session cookie. A request without a session can send `Authorization: Bearer <token>` instead.

Every error looks like this, with a matching status code (400, 401, 403, 404, 405, 409, 413, 422, 429 or 500):

```json
{ "success": false, "error": "A plain sentence." }
```

### Accounts

| Address | Who | What it does |
| --- | --- | --- |
| `POST /auth/register` | Anyone | `first_name`, `last_name`, `email`, `password`, and optional `phone`, `address`, `date_of_birth`. Always makes a customer account. Returns `user` and `token`. |
| `POST /auth/login` | Anyone | `email`, `password`. Returns `user` and `token`. |
| `POST /auth/logout` | Anyone | Ends the session. |
| `GET /auth/me`, `GET /api/user` | Signed in | Returns `user`. |
| `PUT /api/user`, `PUT /api/user/profile` | Signed in | Changes `first_name`, `last_name`, `phone`, `address`, `date_of_birth`. Other fields are ignored. |
| `PUT /api/user/password` | Signed in | `old_password`, `new_password`. |

### Shop

| Address | Who | What it does |
| --- | --- | --- |
| `GET /api/products?page=1` | Anyone | Ten products on sale, with `totalProducts` and `totalPages`. |
| `GET /api/products/{id}` | Anyone | Returns `product`. |
| `GET /api/cart` | Signed in | Returns `items`. |
| `POST /api/cart` | Signed in | `product_id`, `quantity`. Adds to what is already there. Returns `items`. |
| `PUT /api/cart` | Signed in | `product_id`, `quantity`. Sets the quantity. Returns `items`. |
| `DELETE /api/cart/{product_id}` | Signed in | Returns `items`. |
| `GET /api/wishlist` | Signed in | Returns `items`. |
| `POST /api/wishlist` | Signed in | `product_id`. Returns `items`. |
| `DELETE /api/wishlist/{product_id}` | Signed in | Returns `items`. |
| `POST /api/checkout` | Signed in | `items` of `product_id` and `quantity`, plus `name`, `email`, `phone` and `address`, which are saved in `order_delivery`. The price comes from the database. Returns `order_id` and `total`. |
| `GET /api/users/{id}/orders` | That user | Returns `orders`, each with its `items`. |

### Articles

| Address | Who | What it does |
| --- | --- | --- |
| `GET /api/articles` | Anyone | Published articles, newest first. `?all=1` adds drafts for admins. |
| `GET /api/articles/{id}` | Anyone | One article with its `content`. Admins can open drafts. Anyone else adds one view for each visit. |
| `POST /api/articles`, `PUT` and `DELETE /api/articles/{id}`, `PUT /api/articles/{id}/publish` | Admin | Writes, changes, deletes and publishes articles. |
| `GET /api/article_categories` | Anyone | List of `id` and `name`. |
| `GET /api/article/{id}/comments` | Anyone | List of comments. |
| `POST /api/article/{id}/comments` | Signed in | `content`, and `parent_id` for a reply. |

### Garden designs and bookings

| Address | Who | What it does |
| --- | --- | --- |
| `GET /api/design-templates` | Anyone | Returns `templates`. |
| `POST /api/design-ai/upload` | Anyone | Form field `image` (JPG, PNG, GIF or WebP, up to 5 MB) and optional `notes`. Returns `upload`. |
| `GET /api/design-ai/suggest?notes=&upload_id=` | Anyone | Up to three `templates`: those stored in `design_suggestions` for the upload, or the shop's own designs when there are none. |
| `POST /api/booking` | Signed in | `title`, and optional `template_id`, `description`, `location`, `preferred_date`, `priority`, `attachments`. Returns `request_id`. |

### Gardening team

For admins only. The garden expert, team manager and team member roles have no access of their own.

| Address | What it does |
| --- | --- |
| `GET /api/team-members` | Team members and whether they are free. |
| `POST /api/team-members` | `first_name`, `last_name`, `email`, `password`. |
| `GET /api/service-requests?id=` | Every booking, or one. |
| `POST /api/service-requests/assign` | `id`, `assigned_to`, `schedule`. Sets who and when, without making a task. |
| `POST /api/assign-task` | `service_request_id`, `team_member_id`, and optional `payment_amount`. Makes a task. |
| `GET /api/tasks?service_request_id=` | Tasks, for one booking if given. |
| `POST /api/tasks/approve` | `task_id`. Also frees the team member. |
| `GET /api/payroll-report?team_member_id=` | Approved tasks and what they add up to. |

### Admin

For the `admin` and `administrator` roles, which count as the same.

| Address | What it does |
| --- | --- |
| `GET /admin/stats`, `GET /admin/activity` | Totals and recent events. |
| `GET /admin/users?page=1&limit=10&search=` | Open accounts, newest first. |
| `POST /admin/users`, `PUT` and `DELETE /admin/user/{id}` | Field names can be `first_name` or `firstName` style. Deleting closes the account and keeps the row. |
| `GET` and `POST /admin/roles`, `GET`, `PUT` and `DELETE /admin/roles/{id}` | `name`, `description`, `permissions` (a list of ids). |
| `PUT /admin/roles/{id}/permissions`, `GET /admin/permissions` | Permissions on their own. The two admin roles always hold every permission. |
| `GET /admin/products`, `POST /admin/products` | Every product, on sale or not. `name`, `price`, `stock_quantity`, and optional `description`, `sku`, `category_id` or `new_category`, `image_url`, `specifications` (`light`, `water`, `handling`, `pot`), `is_active`. |
| `PUT` and `DELETE /admin/products/{id}` | Fields that are not sent stay as they are. A product that was ever ordered cannot be deleted, only taken off sale with `is_active`. |
| `GET /admin/categories` | Product categories. |
| `GET /admin/orders?page=1&limit=10&status=&search=` | Every order with its items and delivery details, and `counts` for each status. |
| `PUT /admin/orders/{id}` | `status`: pending, confirmed, shipped, completed or cancelled. Cancelling puts the items back in stock and cannot be undone. |
| `GET /admin/sales` | Sales for each of the last 12 months, and the best sellers. |
| `POST /admin/layouts`, `PUT` and `DELETE /admin/layouts/{id}` | `title`, `description`, `style`, `sunlight`, `size_label`, `budget_label`, `cover_image`. |
| `GET /admin/comments`, `PUT` and `DELETE /admin/comments/{id}` | Every comment. `status` is visible or hidden. Deleting takes the replies too. |
| `PUT /admin/requests/{id}` | `priority`, `schedule`, and `status`: cancelled, or queued to open a cancelled request again. |
| `PUT /admin/tasks/{id}` | `percent`, `report`, `payment_amount`, until the work is approved. |
| `POST /admin/upload` | Form field `image` (JPG, PNG, GIF or WebP, up to 5 MB). Saved in `public/uploads/shop`. Returns its address. |
| `GET /admin/backup` | The whole database as an SQL file. |

## Setup Instructions

You need PHP 7.4 or later with the `pdo_mysql`, `fileinfo` and `mbstring` extensions, and MySQL 8.

1. **Main database**: create it and import the dump that sits next to the `backend` folder:
   ```bash
   mysql -u root -e "CREATE DATABASE IF NOT EXISTS blooming_barrels"
   mysql -u root blooming_barrels < "../blooming_barrels (8).sql"
   ```
2. **Missing tables, starter designs, cactus products and admin permissions**: all four files can be run again safely.
   ```bash
   mysql -u root blooming_barrels < database/missing_tables.sql
   mysql -u root blooming_barrels < database/sample_design_templates.sql
   mysql -u root blooming_barrels < database/cactus_products.sql
   mysql -u root blooming_barrels < database/admin_permissions.sql
   ```
   In Windows PowerShell, `<` does not work. Use `cmd /c "mysql -u root blooming_barrels < database\missing_tables.sql"`.
3. **Configuration**: check the database name, user and password in `config/constants.php`.
4. **Permissions**: PHP must be able to write to `logs/`, `config/` and `public/uploads/`.
5. **Admin account**, if you need one:
   ```bash
   php create_admin_user.php you@example.com "a long password"
   ```

## Security Features

- Passwords are hashed with PHP's `password_hash()`
- Prepared statements for every value that comes from a request
- The role is read from the database on every request, never from the token or the form
- Tokens are signed with the `JWT_SECRET` environment variable, or with a random secret kept in `config/.jwt_secret`. Do not share or commit that file.
- Uploads are checked by content, renamed, and limited to 5 MB
- Rate limiting
- The log holds error messages only: no passwords, cookies, tokens or request bodies

## Development

From the `backend` folder:

```bash
php -d upload_max_filesize=6M -d post_max_size=8M -S localhost:8000 -t public public/index.php
```

The API is then at `http://localhost:8000/`. The two `-d` settings are needed because PHP only takes 2 MB uploads by default.
If PHP says it could not find the driver, turn on `extension=pdo_mysql` and `extension=fileinfo` in `php.ini`.

While `APP_DEBUG` is `true` in `config/constants.php`, a page on any `localhost` port may call the API. Set it to `false` on a real server and list the site's address in `CORS_ALLOWED_ORIGINS`.

## Frontend Integration

The frontend calls `http://localhost:8000` unless `VITE_API_URL` is set. Requests need `credentials: 'include'` so the session cookie is sent.

Paths such as `/uploads/a.jpeg` in products and designs are files in the frontend's `public/uploads`. Only `/uploads/ai/...` (photos people upload) is served by this backend.

## Extending the API

1. Create a controller in `controllers/` and a model in `models/`
2. Add a handler in `routes/` and call it from `public/index.php`
3. Start the handler with `requireAuth()`, `requireRole([...])` or `requireAdmin()` if it is not for everyone
4. Reply with `Response::json(...)` or `Response::error('A plain sentence.', 422)`

## Production Considerations

- Use environment variables for sensitive configuration
- Implement proper logging and monitoring
- Use a reverse proxy (nginx/Apache) instead of PHP built-in server
- Implement more sophisticated rate limiting (Redis-based)
- Add API documentation (OpenAPI/Swagger)
- Implement proper session storage for load balancing
