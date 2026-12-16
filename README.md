# Job Portal API

Backend for a job portal built with Node.js, Express and MongoDB. There are three types of users: job seekers who apply for jobs, employers who post jobs and go through applications, and an admin who manages the platform.

Backend only, there is no frontend. Everything was tested with Postman (collection is in the `postman` folder).

## Tech used

- Node.js + Express
- MongoDB with Mongoose
- JWT for auth, stored in an httpOnly cookie
- bcryptjs for hashing passwords
- express-validator for request validation
- dotenv for config

## Setup

You need Node 18+ and MongoDB running locally (or a MongoDB Atlas connection string).

```bash
git clone https://github.com/p-yarlagadda07/job-portal-api.git
cd job-portal-api
npm install
```

Copy `.env.example` to `.env` and fill in the values:

```
PORT=5001
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/job_portal
JWT_SECRET=some_long_random_string
JWT_EXPIRES_IN=1d
COOKIE_MAX_AGE_DAYS=1

ADMIN_NAME=Admin
ADMIN_EMAIL=admin@jobportal.com
ADMIN_PASSWORD=Admin@123
```

Admins can't sign up through the register route (anyone could make themselves admin otherwise), so create one with:

```bash
npm run create-admin
```

Then start the server:

```bash
npm run dev
```

or `npm start` without nodemon. The API runs on `http://localhost:5001`.

## Folder structure

```
src/
  config/        db connection
  controllers/   route logic
  middleware/    auth, role check, validation, error handling
  models/        User, Job, Application
  routes/
  utils/         token helpers, error class, async wrapper
  validators/    express-validator rules
  app.js
  server.js
scripts/
  createAdmin.js
postman/
  job-portal-api.postman_collection.json
```

## Roles

| Role | What they can do |
|------|------------------|
| seeker | register, login, update profile, browse jobs, apply, track their applications |
| employer | register, login, create/update/delete their own jobs, see applicants for their jobs, change application status |
| admin | see and manage all users and jobs, suspend or delete users, remove jobs, view stats |

## API endpoints

### Auth

| Method | Route | Access |
|--------|-------|--------|
| POST | /api/auth/register | public |
| POST | /api/auth/login | public |
| POST | /api/auth/logout | public |
| GET | /api/auth/me | logged in |

Register body:

```json
{
  "name": "Ravi Kumar",
  "email": "ravi@test.com",
  "password": "seeker123",
  "role": "seeker"
}
```

For employers send `"role": "employer"` along with `companyName`. If role is left out it defaults to seeker.

### Profile

| Method | Route | Access |
|--------|-------|--------|
| GET | /api/users/me | logged in |
| PATCH | /api/users/me | logged in |

Seekers can update skills, experience and education. Employers can update company name and website. Everyone can update name, phone, location and bio. Email, role and password can't be changed from here.

### Jobs

| Method | Route | Access |
|--------|-------|--------|
| GET | /api/jobs | public |
| GET | /api/jobs/:id | public |
| POST | /api/jobs | employer |
| GET | /api/jobs/mine | employer |
| GET | /api/jobs/mine/:id | employer (own job) |
| PATCH | /api/jobs/:id | employer (own job) |
| DELETE | /api/jobs/:id | employer (own job) |

`GET /api/jobs` only returns open jobs whose deadline hasn't passed. Supported query params: `search`, `location`, `type`, `skill`, `minSalary`, `page`, `limit`.

Example: `/api/jobs?search=backend&type=internship&location=hyderabad`

Deleting a job also deletes the applications for it.

### Applications

| Method | Route | Access |
|--------|-------|--------|
| POST | /api/jobs/:jobId/apply | seeker |
| GET | /api/applications/mine | seeker |
| GET | /api/applications/:id/status | seeker (own application) |
| GET | /api/applications/:id | the applicant or the employer who owns the job |
| GET | /api/jobs/:jobId/applications | employer (own job) |
| PATCH | /api/applications/:id/status | employer (own job) |

Status values: `applied`, `reviewing`, `shortlisted`, `rejected`, `hired`. Every status change gets added to `statusHistory` so the seeker can see when it moved.

A seeker can apply to a job only once. This is checked in the controller and there's also a unique index on `{ job, applicant }` in case two requests come in at the same time.

### Admin

All admin routes need an admin login.

| Method | Route |
|--------|-------|
| GET | /api/admin/stats |
| GET | /api/admin/users |
| GET | /api/admin/users/:id |
| PATCH | /api/admin/users/:id/status |
| DELETE | /api/admin/users/:id |
| GET | /api/admin/jobs |
| GET | /api/admin/jobs/:id |
| DELETE | /api/admin/jobs/:id |

Suspended users can't login, and if they already have a token it stops working on the next request. Deleting an employer removes their jobs and the applications on those jobs. Deleting a seeker removes their applications.

## Database design

There are three collections: `users`, `jobs` and `applications`.

**References**
- Job -> User (`postedBy`, the employer)
- Application -> Job
- Application -> User (`applicant`, the seeker)

Applications are a separate collection and not an array inside Job or User. One job can get a lot of applications, both the seeker and the employer need to query them, and each application has its own status that keeps changing. Putting them inside a job document would make it keep growing and make "show me all my applications" painful for the seeker.

**Embedded**
- `skills`, `experience` and `education` are embedded in the user. They belong to that one person, they're always shown along with the profile and they don't exist without the user, so there's no point in a separate collection.
- `salary` and `experience` (min/max) are embedded objects in the job since they're just part of the job details.
- `statusHistory` is embedded in the application. It's only ever read with that application and it stays small.

## Security

- Passwords are hashed with bcrypt before saving
- Password field has `select: false` and is also removed in `toJSON`, so it never shows up in responses
- JWT is sent as an httpOnly cookie (sameSite strict, secure in production)
- `protect` middleware checks the token and loads the user, `allowRoles` checks the role
- Ownership is checked in the controllers, so an employer can't touch another employer's jobs or applicants
- All input goes through express-validator before it reaches the database, plus Mongoose schema validation
- Secrets live in `.env`, which is gitignored

## Testing with Postman

Import `postman/job-portal-api.postman_collection.json`. The base URL and test accounts are collection variables.

The folders are meant to be run in order (or just use the Collection Runner) because later requests use ids saved by earlier ones, like `jobId` and `applicationId`. Postman keeps the cookie after login, so each folder logs in as the right role first and logs out at the end.

What's covered:
- register and login
- requests with no token, an invalid token and an expired token
- seeker, employer and admin protected routes
- trying to hit routes meant for another role
- CRUD on jobs and applications
- validation errors
- trying to edit or view another employer's jobs and applications
- logout and cookie clearing

Run `npm run create-admin` before the admin folder. If you want to run the whole collection again, drop the `job_portal` database first, otherwise the register requests will fail because the emails already exist.

## Response format

Success:

```json
{ "success": true, "job": { } }
```

Error:

```json
{ "success": false, "message": "You can only manage your own job postings" }
```

Validation errors also include an `errors` array with the field name and message for each problem.

## Test results

![Postman results](screenshots/postman-results.png)
