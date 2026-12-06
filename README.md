# Mining Machine Manager

A full-stack application for managing cryptocurrency mining machines, built with **Laravel 13**, **React 19**, and **TypeScript**.

The application provides secure user authentication, miner management, pool URL updates, audit logging, and secure profile image uploads.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Features](#2-features)
3. [Technology Stack](#3-technology-stack)
4. [Project Structure](#4-project-structure)
5. [Requirements](#5-requirements)
6. [Local Development Setup](#6-local-development-setup)
7. [Environment Configuration](#7-environment-configuration)
8. [Database Setup](#8-database-setup)
9. [API Documentation](#9-api-documentation)
10. [Authentication and Security](#10-authentication-and-security)
11. [Two-Factor Authentication Design](#11-two-factor-authentication-design)
12. [Miner Ownership and Audit Logging](#12-miner-ownership-and-audit-logging)
13. [Secure Profile Image Upload](#13-secure-profile-image-upload)
14. [Rate Limiting](#14-rate-limiting)
15. [Automated Testing](#15-automated-testing)
16. [Security Code Review](#16-security-code-review)
17. [Production Deployment on Ubuntu](#17-production-deployment-on-ubuntu)
18. [SSL and Firewall Configuration](#18-ssl-and-firewall-configuration)
19. [Secure Backup and Recovery Strategy](#19-secure-backup-and-recovery-strategy)
20. [AI-Assisted Development Workflow](#20-ai-assisted-development-workflow)

---

## 1. Project Overview

Mining Machine Manager is a full-stack application that allows authenticated users to manage their own cryptocurrency mining machines.

Users can:

- Register and log in securely.
- View and manage their mining machines.
- Configure mining pool URLs.
- Upload profile pictures.
- View their own miner records.

The backend exposes a REST API, while the frontend provides a responsive single-page application.

Each miner belongs to an individual user. All miner queries and updates are scoped to the authenticated user to prevent unauthorized access to another user's resources.

## 2. Features

### Authentication
- User registration and login.
- Laravel Sanctum stateful session authentication.
- HTTP-only session cookies.
- CSRF protection.
- Session regeneration after successful login.
- Protected API endpoints.
- Login and registration rate limiting.

### Miner Management
- Create mining machine records.
- List the authenticated user's miners.
- Update mining pool URLs.
- Validate mining pool protocols.
- Enforce ownership authorization.

### Security
- User-specific resource access.
- Server-side request validation.
- Pool URL update audit logs.
- API rate limiting.
- Secure profile image processing.
- Private file storage.

### Testing
- Authentication feature tests.
- Miner ownership tests.
- Pool URL validation tests.
- Audit logging tests.
- Rate limiting tests.
- Secure avatar upload tests.

## 3. Technology Stack

### Backend
- PHP
- Laravel 13
- Laravel Sanctum
- MySQL / SQLite
- PHPUnit
- GD extension

### Frontend
- React 19
- TypeScript
- Vite
- Axios
- TanStack Query
- Zustand
- Tailwind CSS
- shadcn/ui

## 4. Project Structure

The repository is organized into backend and frontend applications.

```text
mining-machine-manager/
│
├── server/
│   ├── app/
│   │   ├── Http/
│   │   │   └── Controllers/
│   │   │       └── Api/
│   │   │           ├── AuthController.php
│   │   │           ├── MinerController.php
│   │   │           └── AvatarController.php
│   │   └── Models/
│   │
│   ├── bootstrap/
│   ├── config/
│   ├── database/
│   │   └── migrations/
│   ├── public/
│   ├── routes/
│   │   └── api.php
│   ├── storage/
│   ├── tests/
│   │   └── Feature/
│   ├── .env.example
│   ├── artisan
│   └── composer.json
│
└── client/
    ├── src/
    ├── public/
    ├── package.json
    └── vite.config.ts
```

## 5. Requirements

Make sure the following tools are installed:

- PHP version supported by the project's Composer requirements.
- Composer.
- Node.js and npm.
- MySQL or SQLite.
- PHP GD extension.
- Git.

The PHP GD extension is required for decoding and re-encoding uploaded images.

## 6. Local Development Setup

### 6.1 Backend Setup

Navigate to the backend directory:

```bash
cd server
```

Install PHP dependencies:

```bash
composer install
```

Create the environment configuration:

```bash
cp .env.example .env
```

Generate the application key:

```bash
php artisan key:generate
```

Configure the database and other environment variables in `.env`.

Run database migrations:

```bash
php artisan migrate
```

Start the Laravel development server:

```bash
php artisan serve
```

The backend will be available at:

```text
http://localhost:8000
```

### 6.2 Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd client
```

Install dependencies:

```bash
npm install
```

Create the frontend environment file:

```bash
cp .env.example .env
```

Configure the backend URLs:

```env
VITE_BACKEND_URL=http://localhost:8000/api
VITE_BACKEND_ROOT_URL=http://localhost:8000
```

Start the Vite development server:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

### 6.3 Development Notes

The frontend and backend use different local origins.

For Sanctum stateful authentication to work correctly:

- Configure the frontend origin in the backend CORS configuration.
- Include the frontend host and port in `SANCTUM_STATEFUL_DOMAINS`.
- Configure Axios to send credentials.
- Request the CSRF cookie before login or other state-changing requests.
- Keep the hostname consistent. For example, use `localhost` for both frontend and backend instead of mixing `localhost` and `127.0.0.1`.

## 7. Environment Configuration

### Backend Environment

Configure the following variables in `server/.env` according to the selected environment:

```env
APP_NAME="Mining Machine Manager"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000

FRONTEND_URL=http://localhost:5173

SANCTUM_STATEFUL_DOMAINS=localhost:5173,localhost:8000

SESSION_DRIVER=database
SESSION_SECURE_COOKIE=false
```

Configure the database connection using the appropriate driver.

Example MySQL configuration:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=mining_machine_manager
DB_USERNAME=root
DB_PASSWORD=
```

For production, use secure credentials, HTTPS, and:

```env
APP_ENV=production
APP_DEBUG=false
SESSION_SECURE_COOKIE=true
```

Never commit the actual `.env` file or production credentials to version control.

## 8. Database Setup

Run migrations:

```bash
php artisan migrate
```

For a fresh local database where existing data can be discarded:

```bash
php artisan migrate:fresh
```

The application uses database relationships to associate miners with their owners.

Important data relationships include:

- A user can own multiple miners.
- Each miner belongs to one user.
- Pool URL audit records reference the user and miner involved in the update.

The database stores audit information such as:

- User ID.
- Miner ID.
- Previous pool URL.
- New pool URL.
- Request IP address.
- Creation and update timestamps.

## 9. API Documentation

All endpoints are prefixed with:

```text
/api
```

### Authentication Endpoints

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/register` | Register a new account | Public |
| POST | `/api/login` | Authenticate a user | Public |
| POST | `/api/logout` | Log out the current user | Required |
| GET | `/api/login-user` | Get the authenticated user | Required |

### Miner Endpoints

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/api/miners` | List the user's miners | Required |
| POST | `/api/miners` | Create a miner | Required |
| PATCH | `/api/miners/{id}` | Update a miner's pool URL | Required |

### Profile Endpoint

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/profile/avatar` | Upload a profile picture | Required |

### Pool URL Validation

The application accepts pool URLs using these protocols:

```text
stratum+tcp://
stratum+ssl://
```

Other protocols, including `http://` and `https://`, are rejected.

### Example Pool URL Update

Request:

```http
PATCH /api/miners/1
Content-Type: application/json
```

```json
{
    "pool_url": "stratum+tcp://pool.example.com:3333"
}
```

Successful response:

```json
{
    "message": "Miner pool URL updated successfully.",
    "miner": {
        "id": 1,
        "pool_url": "stratum+tcp://pool.example.com:3333"
    }
}
```

The actual miner response may contain additional model fields.

## 10. Authentication and Security

The application uses Laravel Sanctum with stateful session-based authentication.

Instead of storing authentication tokens in browser local storage, the application uses session cookies.

Security measures include:

1. Passwords are hashed using Laravel's password hashing functionality.
2. Authentication cookies are HTTP-only.
3. CSRF protection is enabled for state-changing requests.
4. Sessions are regenerated after successful login.
5. Protected endpoints use `auth:sanctum`.
6. Miner records are accessed through the authenticated user's relationship.
7. Login and registration endpoints are rate-limited.

This approach reduces exposure to token theft through browser JavaScript and provides Laravel's standard session security mechanisms.

## 11. Two-Factor Authentication Design

**Status: Not implemented. This section describes the proposed production design.**

For an additional layer of account protection, I would implement Time-Based One-Time Password (TOTP) authentication.

### Proposed Packages

- `pragmarx/google2fa-laravel` for TOTP generation and verification.
- `bacon/bacon-qr-code` for QR code generation.

### Proposed Database Fields

Add the following nullable fields to the users table:

| Field | Purpose |
|---|---|
| `two_factor_secret` | Encrypted TOTP secret |
| `two_factor_recovery_codes` | Protected single-use recovery codes |
| `two_factor_confirmed_at` | Indicates successful 2FA enrollment |

The TOTP secret should be encrypted at rest using Laravel's encrypted cast. Recovery codes should be stored securely, preferably as hashes, because they only need to be verified rather than recovered as plaintext.

### Enrollment Flow

1. The authenticated user requests 2FA enrollment.
2. The server generates a TOTP secret.
3. The server provides an `otpauth://` provisioning URI or QR code.
4. The user scans the QR code using an authenticator application.
5. The user submits a valid six-digit code.
6. The server verifies the code and confirms enrollment.
7. Recovery codes are generated and displayed once.

### Login Challenge Flow

For accounts with confirmed 2FA:

1. Validate the user's email and password.
2. Do not create an authenticated session yet.
3. Create a short-lived pending 2FA challenge.
4. Require a valid TOTP code or unused recovery code.
5. Reject expired or previously used challenges.
6. Complete authentication only after successful verification.
7. Regenerate the session after successful authentication.

TOTP verification should allow only a small clock-skew window. Replay protection should prevent reuse of the same time-based code.

## 12. Miner Ownership and Audit Logging

### Ownership Isolation

Every miner query is scoped to the authenticated user.

Example:

```php
$miner = $request->user()
    ->miners()
    ->findOrFail($minerId);
```

This ensures that a user cannot update another user's miner by guessing its database ID.

If a miner does not belong to the authenticated user, the API returns `404 Not Found`.

### Audit Logging

Pool URL changes are recorded as security-relevant events.

The miner update and audit record creation are executed inside a database transaction.

Example audit information:

```text
User ID: 1
Miner ID: 5
Old Pool URL: stratum+tcp://old-pool.example.com:3333
New Pool URL: stratum+ssl://new-pool.example.com:443
IP Address: 192.0.2.10
Timestamp: Recorded by the database
```

The IP address represents the client IP as resolved by Laravel. In production, trusted proxy configuration must be restricted to known proxies to avoid trusting spoofed forwarded headers.

## 13. Secure Profile Image Upload

Profile image uploads are handled by `AvatarController`.

The implementation uses multiple security layers.

### Validation

Uploaded files must satisfy:

- Required file field.
- Valid image content.
- Allowed image formats: JPG, JPEG, PNG, and WEBP.
- Maximum file size of 2 MB.
- Maximum image dimensions of 5000 × 5000 pixels.

### Image Processing

The application does not trust the original filename or extension.

Instead:

1. Read the uploaded file bytes.
2. Decode the image using PHP GD's `imagecreatefromstring()`.
3. Reject files that cannot be decoded as images.
4. Re-encode the decoded pixels as JPEG using `imagejpeg()`.
5. Generate a random UUID filename.
6. Store the resulting JPEG on Laravel's private local disk.
7. Remove the previous avatar file after successfully updating the user's avatar reference.

The application stores the newly generated image data rather than the original uploaded bytes. This prevents appended PHP payloads from being preserved in the stored output.

### Storage Location

Avatar files are stored on the private `local` disk, outside the public web root.

The original uploaded filename is never used as the storage filename.

This prevents uploaded files from being directly executed by the web server through a public upload directory.

## 14. Rate Limiting

Rate limiting helps protect sensitive endpoints from automated abuse.

The following routes use Laravel's throttle middleware:

| Endpoint | Rate Limit |
|---|---|
| `POST /api/register` | 5 requests per minute |
| `POST /api/login` | 5 requests per minute |
| `PATCH /api/miners/{id}` | 5 requests per minute |
| `POST /api/profile/avatar` | 5 requests per minute |

When the limit is exceeded, the API returns HTTP `429 Too Many Requests`.

The application also formats API exceptions as JSON responses.

## 15. Automated Testing

The project includes PHPUnit feature tests covering the main application security requirements.

Run all tests:

```bash
php artisan test
```

### Test Coverage

#### Authentication Tests

`tests/Feature/AuthTest.php`

Covers:

- Successful registration.
- Duplicate email rejection.
- Successful login.
- Invalid credentials.
- Guest access restrictions.
- Authenticated user retrieval.
- Logout.
- Password confirmation validation.

#### Miner Tests

`tests/Feature/MinerPoolUrlTest.php`

Covers:

- Updating the authenticated user's own miner.
- Preventing updates to another user's miner.
- Rejecting invalid pool URL protocols.
- Recording audit information.
- Returning HTTP 429 when the rate limit is exceeded.

#### Avatar Tests

`tests/Feature/AvatarUploadTest.php`

Covers:

- Successful valid image upload.
- Rejecting a PHP file renamed with a `.jpg` extension.
- Removing appended PHP code through image re-encoding.
- Rejecting unauthenticated upload requests.

### Test Results

The current local test run reports:

```text
19 tests
65 assertions
All tests passing
```

Run `php artisan test` again after making changes to verify the current result.

## 16. Security Code Review

This section describes the security issues identified in the original code and the corresponding fixes.

### 16.1 Original `updatePool()` Issues

The original implementation used an unrestricted miner lookup.

```php
$miner = Miner::find($minerId);
```

This creates several security risks:

**1. Broken Access Control / IDOR**

The query does not verify miner ownership. An authenticated user could potentially update another user's miner by guessing its ID.

**2. Null Dereference**

If the miner does not exist, `find()` returns `null`. Accessing properties on that value can cause a server error.

**3. Missing Validation**

The original implementation did not validate the pool URL or restrict its protocol.

**4. Excessive Field Mutation**

Allowing changes to unrelated fields such as `worker` in a pool URL endpoint violates the principle of least privilege.

**5. Missing Audit Logging**

Sensitive pool URL changes were not recorded.

**6. Missing Transaction and Rate Limiting**

There was no transaction ensuring that the miner update and audit record succeeded together, and no endpoint-specific rate limiting.

### 16.2 Improved `updatePool()` Implementation

The improved implementation scopes the miner query to the authenticated user, validates the pool URL, and records changes transactionally.

```php
public function updatePool(Request $request, int $minerId)
{
    $miner = $request->user()
        ->miners()
        ->findOrFail($minerId);

    $validated = $request->validate([
        'pool_url' => [
            'required',
            'string',
            'max:255',
            'regex:/^stratum\+(tcp|ssl):\/\/.+$/i',
        ],
    ]);

    $oldPoolUrl = $miner->pool_url;
    $newPoolUrl = $validated['pool_url'];

    if ($oldPoolUrl === $newPoolUrl) {
        return response()->json([
            'message' => 'Pool URL is unchanged.',
            'miner' => $miner,
        ]);
    }

    DB::transaction(function () use (
        $request,
        $miner,
        $oldPoolUrl,
        $newPoolUrl
    ) {
        $miner->update([
            'pool_url' => $newPoolUrl,
        ]);

        MinerPoolUrlAudit::create([
            'user_id' => $request->user()->id,
            'miner_id' => $miner->id,
            'old_pool_url' => $oldPoolUrl,
            'new_pool_url' => $newPoolUrl,
            'ip_address' => $request->ip(),
        ]);
    });

    return response()->json([
        'message' => 'Miner pool URL updated successfully.',
        'miner' => $miner->fresh(),
    ]);
}
```

### 16.3 Original `avatar()` Issues

The original implementation used:

```php
$file->move(
    public_path('uploads'),
    $file->getClientOriginalName()
);
```

This approach introduces several risks:

- Uploading files directly into the public web root.
- Potential PHP execution if the web server executes uploaded PHP files.
- Trusting attacker-controlled filenames.
- Potential filename collisions and overwrites.
- Missing upload validation.
- No file size or dimension limits.
- No image re-encoding.
- No authenticated user association.
- No cleanup of previous files.

### 16.4 Improved Avatar Upload Approach

The improved implementation:

1. Validates the uploaded image.
2. Reads the raw file contents.
3. Decodes the image into pixel data using GD.
4. Re-encodes the image as a new JPEG.
5. Generates a UUID filename.
6. Stores the new image on private storage.
7. Updates the authenticated user's avatar reference.
8. Deletes the previous avatar file.

This approach avoids trusting client-provided filenames and prevents the original uploaded bytes from being stored directly.

## 17. Production Deployment on Ubuntu

The following is a proposed deployment procedure for a fresh Ubuntu 24.04 LTS server.

### 17.1 Update the Server

```bash
sudo apt update
sudo apt upgrade -y
```

Create a dedicated non-root deployment user and use SSH key authentication.

Disable SSH password authentication only after confirming that key-based access works.

### 17.2 Install Nginx

```bash
sudo apt install nginx -y
```

Enable Nginx:

```bash
sudo systemctl enable nginx
sudo systemctl start nginx
```

### 17.3 Install PHP and Required Extensions

Install the PHP version supported by the project's Composer requirements.

Example for PHP 8.3:

```bash
sudo apt install php8.3-fpm php8.3-cli \
php8.3-mbstring php8.3-xml php8.3-curl \
php8.3-zip php8.3-gd php8.3-mysql \
php8.3-sqlite3 -y
```

Install Composer and the Node.js version required by the frontend.

### 17.4 Deploy the Application

Deploy the backend and frontend into separate directories.

Example:

```text
/var/www/mining-app/
├── server/
│   ├── app/
│   ├── bootstrap/
│   ├── public/
│   └── storage/
│
└── client/
    ├── src/
    ├── public/
    └── dist/
```

Install backend dependencies:

```bash
cd /var/www/mining-app/server
composer install --no-dev --optimize-autoloader
```

Build the frontend:

```bash
cd /var/www/mining-app/client
npm ci
npm run build
```

Configure production environment variables and run migrations:

```bash
cd /var/www/mining-app/server

php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

Ensure that only the required Laravel directories are writable by the web server:

```bash
sudo chown -R deploy:www-data /var/www/mining-app/server

sudo chmod -R 775 \
/var/www/mining-app/server/storage \
/var/www/mining-app/server/bootstrap/cache
```

Do not make the entire application directory writable by the web server.

### 17.5 Nginx Application Separation

A recommended production arrangement is:

| Hostname | Document Root |
|---|---|
| `app.example.com` | `/var/www/mining-app/client/dist` |
| `api.example.com` | `/var/www/mining-app/server/public` |

The React application should use SPA fallback routing to `index.html`.

The Laravel API should use the Laravel `public` directory as its document root.

Only requests intended for Laravel's front controller should reach PHP-FPM. Static files and uploaded files must never be executed as PHP.

Private storage must remain outside the public web root.

## 18. SSL and Firewall Configuration

### 18.1 Configure UFW

Allow only required inbound traffic:

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing

sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'

sudo ufw enable
sudo ufw status
```

Do not expose the database port publicly.

Restrict SSH access to trusted IP addresses where practical.

### 18.2 Configure SSL

Install Certbot:

```bash
sudo apt install certbot python3-certbot-nginx -y
```

Request certificates:

```bash
sudo certbot --nginx \
-d app.example.com \
-d api.example.com
```

Configure HTTPS redirects and verify automatic certificate renewal:

```bash
sudo certbot renew --dry-run
```

### 18.3 Production Security Settings

Set:

```env
APP_ENV=production
APP_DEBUG=false
SESSION_SECURE_COOKIE=true
```

Use HTTPS for both frontend and API.

Configure CORS and Sanctum stateful domains for the actual production hostnames.

Enable security updates and consider Fail2Ban for SSH protection.

## 19. Secure Backup and Recovery Strategy

Backups must remain protected even if an attacker gains control of the application server.

Keeping backup archives and unrestricted backup credentials on the same server is insufficient because an attacker could read or delete them.

### 19.1 Encrypted Offsite Backups

The backup process should include:

- Database backups.
- Private uploaded files.
- Application configuration required for recovery, excluding unnecessary secrets.

Before uploading backups:

1. Generate a database dump.
2. Collect the required private application files.
3. Encrypt the backup archive locally.
4. Upload the encrypted archive to a separate offsite storage provider.

The encryption private key must not be stored on the application server. Only the required encryption capability should be available to the backup process.

### 19.2 Immutable Object Storage

Use a separate object storage account with immutable retention, such as Amazon S3 with Object Lock enabled.

Recommended controls:

- Enable bucket versioning.
- Configure Object Lock retention.
- Use Compliance Mode when the required retention policy justifies it.
- Use unique object names for every backup.
- Restrict the application server's credentials.
- Deny permissions to read, list, delete, and overwrite existing backups.
- Keep recovery and decryption credentials outside the application server.

For an upload-only design, use a process that creates uniquely named encrypted backup objects and does not require repository read/list access.

The web server should not possess credentials capable of deleting or modifying existing retained backups.

### 19.3 Separate Backup Server

An additional option is a dedicated backup server.

The backup server initiates scheduled connections to retrieve application data using a restricted read-only account.

The application server should have no credentials or network access that allow it to administer or delete backups on the backup server.

### 19.4 Recovery Testing

Backups are useful only if they can be restored.

A recovery plan should include:

- Regular integrity checks.
- Periodic test restoration.
- Documented recovery procedures.
- Protected offline copies of decryption keys.
- Defined recovery time and recovery point objectives.

## 20. AI-Assisted Development Workflow

### Tool Used

ChatGPT was used as an AI development assistant during:

- Reviewing the application requirements.
- Planning the API architecture.
- Implementing security controls.
- Reviewing Laravel code.
- Designing feature tests.
- Investigating test failures.
- Preparing deployment and security documentation.

The AI-generated suggestions were reviewed and tested before being accepted into the application.

### Example of an AI Mistake

During avatar upload implementation, an initial AI suggestion was to validate the uploaded file and store it directly using Laravel's public storage disk.

Example of the initial approach:

```php
$request->file('avatar')->store('avatars', 'public');
```

This approach was insufficient for the security requirement.

Although Laravel's image and MIME validation rules help reject invalid files, they do not guarantee that a valid image contains no appended non-image payload.

A valid JPEG could contain additional PHP code after its image data. Directly storing the original uploaded bytes would preserve that appended content.

### How I Identified and Fixed It

While writing the avatar feature tests, I created a valid JPEG and appended a PHP payload:

```php
<?php echo "Hacked"; ?>
```

I then tested whether the stored image still contained the PHP code.

The test demonstrated why storing the original uploaded bytes was not sufficient.

I changed the implementation to:

1. Read the uploaded image bytes.
2. Decode the image using `imagecreatefromstring()`.
3. Re-encode the decoded pixels using `imagejpeg()`.
4. Store the newly generated JPEG on private storage.
5. Use a generated UUID filename.

The feature test now verifies that the appended PHP payload is not present in the stored output.

This example reinforced an important development principle: AI-generated code should be treated as a suggestion, not as a security guarantee. Security-sensitive behavior must be verified through code review and automated tests.

---

## Final Notes

This project demonstrates practical experience with:

- Laravel REST API development.
- React and TypeScript frontend development.
- Stateful authentication using Laravel Sanctum.
- Resource ownership and authorization.
- Server-side validation.
- Transactional audit logging.
- API rate limiting.
- Secure image upload processing.
- Automated feature testing.
- Production deployment planning.
- Backup security and recovery planning.

**Important:** TOTP two-factor authentication and the production deployment/backup procedures described above are design and operational documentation, not features that are currently implemented or deployed by this application.