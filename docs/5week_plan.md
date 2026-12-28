# 5-Week Project Plan

Source: `5week (1).pdf` (2 pages)

## Week 1 — Planning, GitHub, Architecture and Project Setup

### Planned Activities
- Form a four-member team and create a shared GitHub repository. Configure `main`, `develop`, and feature branches, Pull Requests, and code reviews.
- Practice essential Linux commands, file permissions, process management, SSH, networking, and basic Docker commands locally. Production server setup is deferred to Week 5.
- Prepare UI wireframes for the homepage, club directory, club profiles, authentication pages, student dashboard, manager dashboard, and admin dashboard.
- Design the three-tier architecture: React frontend, Django REST API, and PostgreSQL database. Prepare the database ER diagram and initial API specification.
- Initialize React with Vite, Tailwind CSS, and React Router. Initialize Django REST Framework with `accounts`, `clubs`, and `memberships` applications.
- Implement a custom Django User model with email authentication and `STUDENT`, `CLUB MANAGER`, and `ADMIN` roles before the first database migration.

### Expected Deliverables
- Four-member team and GitHub repository.
- Branching strategy and initial project documentation.
- UI wireframes, system architecture, and database ER diagram.
- Initialized React and Django projects with a custom User model.

---

## Week 2 — Database, Docker Compose, Backend Architecture and Club CRUD

### Planned Activities
- Configure local Docker Compose with PostgreSQL, Django backend, and React frontend. Configure environment variables, persistent database volumes, and health checks.
- Implement `User`, `Club`, and `Membership` models. Define club managers, membership statuses (`PENDING`, `APPROVED`, `REJECTED`), and a unique student-club constraint.
- Create database migrations and a deterministic seed command for sample users, managers, students, and clubs.
- Organize the Django backend using Models, Serializers, ViewSets/APIViews, Permissions, and URLs, documenting its relationship to MVC architecture.
- Implement club CRUD endpoints: list clubs, retrieve club details by slug, create clubs, update clubs, and delete clubs. Include search and category filtering.
- Build the React homepage, public club directory, club cards, and individual club profile pages.
- Create a Postman collection to test CRUD endpoints and document sample requests and responses.

### Expected Deliverables
- Working local Docker Compose environment.
- Database schema, migrations, and sample seed data.
- Functional club CRUD REST APIs.
- Homepage, directory, and individual club profiles.
- Postman collection and API documentation.

---

## Week 3 — JWT Authentication, Role-Based Access Control and Club Membership

### Planned Activities
- Implement student registration with input validation, duplicate email checking, and secure password hashing. Prevent users from assigning themselves privileged roles.
- Implement login, JWT access and refresh tokens, token verification, and authenticated user profile endpoints using Django REST Framework Simple JWT.
- Implement role-based permissions for `STUDENT`, `CLUB MANAGER`, and `ADMIN`. Enforce club ownership so managers can only manage their assigned clubs.
- Implement membership APIs: apply to join a club, view personal applications, withdraw pending applications, leave approved clubs, and view approved club members.
- Allow assigned club managers and administrators to view, approve, or reject membership applications. Prevent duplicate applications and support reapplication after rejection.
- Develop registration, login, student dashboard, manager dashboard, and admin dashboard in React. Implement the Join Club button with application status updates.
- Test authentication, invalid tokens, role restrictions, club ownership, and membership operations using Postman.

### Expected Deliverables
- Registration, login, JWT authentication, and refresh functionality.
- Role-based permissions and club ownership restrictions.
- Complete student membership application and manager approval workflow.
- Student, manager, and admin dashboards.
- Authentication and authorization test collection.

---

## Week 4 — Automated API Testing, CI Pipeline, Load Testing and Security

### Planned Activities
- Write Postman JavaScript test scripts to validate response status codes, response structures, required fields, and response times.
- Install Newman and execute Postman collections through the CLI. Generate HTML test reports.
- Configure GitHub Actions to build and start the local Docker Compose environment, run Django tests and database migrations, seed test data, build the frontend, execute Newman tests, and store test reports as artifacts.
- Configure Apache JMeter test plans for 10, 25, and 50 concurrent users. Test public club browsing, club profiles, authentication, and authenticated membership endpoints.
- Document performance metrics, including average response time, median, 90th and 95th percentile latency, throughput, and error percentage.
- Implement authentication rate limiting using DRF throttling, security headers using Django SecurityMiddleware and CSP, input validation and sanitization, secure ORM operations, and restricted CORS origins.
- Validate uploaded club images, URL inputs, and request data. Test security measures and document the results with screenshots and evidence.

### Expected Deliverables
- Automated Postman test scripts and Newman HTML reports.
- GitHub Actions CI pipeline with automated API testing.
- JMeter test plans and performance report.
- Rate limiting, security headers, input validation, sanitization, and restricted CORS.
- Security testing documentation.

---

## Week 5 — Linux Server, Domain Configuration, HTTPS and Production Deployment

### Planned Activities
- Provision and configure a Linux server. Create a non-root deployment user, configure SSH key authentication, firewall rules, and install Docker and Docker Compose.
- Prepare production Docker Compose configuration with PostgreSQL, Django running through Gunicorn, React frontend, and Nginx reverse proxy. Configure persistent database, static, and media volumes.
- Configure the domain name and DNS records to point to the server’s public IP address. Configure Nginx to serve the React application and route API requests to Django.
- Configure HTTPS using Let’s Encrypt and Certbot. Redirect HTTP traffic to HTTPS and verify automatic certificate renewal.
- Complete the GitHub Actions CD pipeline: build production Docker images, publish them to GitHub Container Registry, connect to the server through SSH, pull images, run migrations, restart services, and perform health checks.
- Perform end-to-end production testing of the directory, authentication, club membership workflow, role permissions, security measures, and deployment pipeline.
- Prepare final documentation, including architecture, ER diagram, API documentation, Postman/Newman results, JMeter report, security report, deployment configuration, and live screenshots.

### Expected Deliverables
- Configured Linux production server.
- Production Docker Compose deployment.
- Working domain with HTTPS and HTTP-to-HTTPS redirection.
- Automated GitHub Actions CI/CD pipeline.
- Fully deployed and tested university club directory.
- Final project documentation and demonstration.
