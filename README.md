
# Inventory Management System

A full-stack, multi-warehouse inventory management system built with Java, Spring Boot, React, TypeScript, and MySQL.

The application provides an integrated platform for managing products, categories, warehouses, stock levels, inventory transactions, warehouse transfers, and user permissions.

The project focuses on practical business workflows, relational database design, RESTful API development, data consistency, automated testing, and containerized deployment.

![Java](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-4.2.0-6DB33F)
![React](https://img.shields.io/badge/React-19-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6)
![MySQL](https://img.shields.io/badge/MySQL-8.4-4479A1)
![Docker](https://img.shields.io/badge/Docker-2496ED)
![Nginx](https://img.shields.io/badge/Nginx-009639)

---

## 1. Application Preview

### Dashboard

A centralized dashboard providing inventory statistics, stock alerts, warehouse distribution, recent transactions, and warehouse transfer activity.

![Dashboard](docs/screenshots/dashboard01.png)

### Inventory Analytics

![Inventory Analytics](docs/screenshots/dashboard02.png)

### Recent Activity

![Recent Activity](docs/screenshots/dashboard03.png)

### Product Management

![Product Management](docs/screenshots/products.png)

### Inventory Management & Stock Levels
Monitor current stock quantities, warehouse distribution,
low-stock alerts, and out-of-stock records.
![Inventory Management](docs/screenshots/inventory.png)

### Warehouse Transfers

![Warehouse Transfers](docs/screenshots/transfers.png)

### Additional Screenshots

- [Category Management](docs/screenshots/categories.png)
- [Warehouse Management](docs/screenshots/warehouse.png)
- [Stock In / Out & Transaction History](docs/screenshots/transactions.png)
- [User Management](docs/screenshots/users.png)
---

## 2. Key Features

### Dashboard and Analytics

- Real-time inventory overview based on API data
- Product, category, and warehouse statistics
- Total inventory quantity and estimated inventory value
- Seven-day stock movement visualization
- Low-stock and out-of-stock alerts
- Inventory distribution across warehouses
- Recent stock transactions and warehouse transfers
- Keyboard-accessible page navigation

### Product Management

- Create, read, update, and delete products
- SKU-based product identification
- Product categorization
- Product price and description management
- Search by product name, SKU, or category
- Validation and error handling

### Category Management

- Create and manage product categories
- Associate products with categories
- Prevent deletion of categories referenced by products
- Maintain referential integrity

### Warehouse Management

- Support multiple warehouse locations
- Create, update, and delete warehouse records
- Prevent deletion of referenced warehouses
- View inventory distribution across locations

### Inventory Management

- Track stock quantities by product and warehouse
- Query inventory using product and warehouse filters
- Identify normal, low-stock, and out-of-stock records
- Maintain inventory records using composite primary keys
- Monitor stock availability across multiple locations

### Stock Transactions

- Record stock-in and stock-out operations
- Validate transaction quantities
- Prevent stock-out operations when inventory is insufficient
- Automatically update inventory quantities
- Maintain inventory transaction history
- Filter and review historical stock movements

### Warehouse Transfers

- Transfer products between different warehouses
- Validate source and destination warehouses
- Check stock availability before transfers
- Preview inventory changes before submitting transfers
- Update source and destination inventory quantities
- Generate corresponding stock-in and stock-out records
- Maintain warehouse transfer history

### Authentication and User Management

- User registration and login
- JWT-based authentication
- BCrypt password hashing
- Role-based access control (RBAC)
- Protected frontend routes
- Backend authorization through Spring Security
- Administrator-only user management
- User account and role information

### User Interface

- Modern, Linear-inspired visual design
- Responsive application layout
- Consistent navigation, forms, and data tables
- Reusable React components
- Loading, empty, and error states
- Quick navigation using Ctrl + K
- Role-aware interface controls

---

## 3. Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite |
| Frontend Routing | React Router |
| UI and Styling | CSS, SVG Icons |
| Backend | Java 21, Spring Boot 4.2.0 |
| Web Framework | Spring MVC, RESTful APIs |
| Persistence | Spring Data JPA, Hibernate |
| Database | MySQL 8.4 |
| Authentication | Spring Security, JWT, BCrypt |
| Testing | JUnit, Mockito, Java HttpClient |
| Build Tools | Maven, npm |
| Deployment | Docker, Docker Compose, Nginx |
| Version Control | Git, GitHub |

---

## 4. Engineering Highlights

### Layered Architecture

The backend follows a layered architecture that separates HTTP request handling, business logic, and database access.

- **Controller:** Handles HTTP requests, responses, and API endpoints.
- **Service:** Implements business rules, validation, and inventory operations.
- **Repository:** Provides database access through Spring Data JPA.
- **Model:** Represents persistent database entities.
- **DTO:** Defines structured request and response data.

This separation improves maintainability, readability, and testability.

### Relational Database Design

The database uses primary keys, foreign keys, and composite primary keys to maintain relationships between products, categories, warehouses, and inventory records.

The inventory table uses a composite primary key consisting of `product_id` and `warehouse_id`.

This ensures that each product has at most one inventory record per warehouse.

### Transaction Management

Stock movements and warehouse transfers involve multiple related database operations.

Spring transaction management is used to coordinate these operations and maintain data consistency.

Warehouse transfers update both source and destination stock quantities while generating corresponding inventory transaction records.

### Role-Based Access Control

The application implements three roles:

- ADMIN
- MANAGER
- STAFF

Access control is enforced by Spring Security on the backend. The frontend also adjusts available operations according to the authenticated user's role.

### Automated Testing

The project includes 27 automated test cases covering service logic, REST API integration, inventory operations, warehouse transfers, and access control.

### Containerized Deployment

The application is deployed using three independent Docker containers:

- React frontend served by Nginx
- Spring Boot backend
- MySQL database

Docker Compose manages service configuration, networking, startup dependencies, and persistent database storage.

---

## 5. System Architecture

![System Architecture](docs/architecture.png)

### Deployment Architecture

```mermaid
flowchart LR
    U["Browser / User"]

    subgraph Docker["Docker Compose"]
        N["Frontend<br/>Nginx + React"]
        B["Backend<br/>Spring Boot"]
        D[("MySQL 8.4")]
        V[("Persistent Volume")]

        N <-->|"REST API / JSON"| B
        B <-->|"JPA / JDBC"| D
        D --- V
    end

    U <-->|"HTTP :18080"| N
```

### Backend Request Flow

```text
HTTP Request
     |
     v
Spring Security / JWT
     |
     v
Controller
     |
     v
Service
     |
     v
Repository
     |
     v
MySQL
```

Nginx serves the compiled React application and forwards `/api/` requests to the Spring Boot backend through the internal Docker network.

Spring Security authenticates requests and enforces role-based permissions before protected operations are executed.

---

## 6. Database Design

### Entity Relationship Diagram

![ER Diagram](docs/er-diagram.png)

### Database Tables

The relational database consists of seven core tables.

| Table | Description |
| --- | --- |
| `users` | User accounts, password hashes, and roles |
| `categories` | Product categories |
| `products` | Product information and category relationships |
| `warehouses` | Warehouse information |
| `inventory` | Current stock quantities by product and warehouse |
| `inventory_transactions` | Stock-in and stock-out history |
| `warehouse_transfers` | Cross-warehouse transfer records |

### Main Relationships

- One category can contain multiple products.
- One product can be stored in multiple warehouses.
- One warehouse can contain multiple products.
- Products and warehouses are associated through the inventory table.
- Inventory transactions reference products and warehouses.
- Warehouse transfers reference a product, a source warehouse, and a destination warehouse.

### Inventory Composite Key

```sql
PRIMARY KEY (product_id, warehouse_id)
```

The composite key uniquely identifies the inventory record of a particular product at a particular warehouse.

---

## 7. Business Demo Dataset

The project includes a synthetic business dataset representing a fictional electronics distribution company named **Nexus Electronics**.

The company operates multiple regional warehouses and manages electronic products, computer accessories, networking equipment, and office devices.

### Dataset Overview

| Data Type | Records |
| --- | ---: |
| Product Categories | 8 |
| Products | 96 |
| Warehouses | 5 |
| Inventory Records | 480 |
| Inventory Transactions | 1,554 |
| Warehouse Transfers | 90 |
| Total Stock Units | 30,846 |
| Low-Stock Records | 40 |
| Out-of-Stock Records | 21 |

### Regional Warehouses

- Tokyo Distribution Center
- Osaka Fulfillment Center
- Yokohama Logistics Hub
- Nagoya Regional Warehouse
- Fukuoka Regional Warehouse

### Business Scenarios

The dataset supports demonstrations of:

- Supplier replenishment
- Customer order fulfillment
- Warehouse stock redistribution
- Low-stock monitoring
- Out-of-stock identification
- Inventory valuation
- Transaction history analysis
- Multi-warehouse inventory management

The demo data is generated for demonstration and testing purposes. It does not contain real company records or customer information.

---

## 8. Getting Started

### Prerequisites

Install the following tools before building the application:

- Java Development Kit 21
- Node.js 22 (22.12 or later recommended)
- npm
- Docker
- Docker Compose
- Git

The project includes Maven Wrapper, so a separate Maven installation is not required.

On Windows, Docker Desktop with the WSL 2 backend can be used.

### Step 1: Obtain the Source Code

Clone or download this repository and open the project root directory.

### Step 2: Configure Environment Variables

Create a local `.env` file using the provided template.

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

On Linux or macOS:

```bash
cp .env.example .env
```

Configure the following values in `.env`:

```dotenv
MYSQL_DATABASE=inventory_management
MYSQL_USER=inventory_app
DB_PASSWORD=your_database_password
MYSQL_ROOT_PASSWORD=your_root_password
JWT_SECRET=your_generated_jwt_secret
```

Use strong passwords and a randomly generated JWT secret.

Never commit the actual `.env` file to version control.

To generate a 256-bit random JWT secret in PowerShell:

```powershell
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
[Convert]::ToBase64String($bytes)
$rng.Dispose()
```

Copy the generated value into `JWT_SECRET`.

---

## 9. Build and Docker Deployment

The current deployment workflow builds the backend and frontend locally before packaging their compiled artifacts into Docker images.

### Step 1: Build the Backend

From the project root:

Windows:

```powershell
.\mvnw clean package -DskipTests
```

Linux or macOS:

```bash
./mvnw clean package -DskipTests
```

The generated Spring Boot JAR is located in:

```text
target/inventory-management-0.0.1-SNAPSHOT.jar
```

### Step 2: Build the Frontend

```bash
cd frontend
npm ci
npm run build
cd ..
```

The compiled frontend files are generated in:

```text
frontend/dist/
```

### Step 3: Validate Docker Compose Configuration

```bash
docker compose config --quiet
```

### Step 4: Build Docker Images

```bash
docker compose build
```

### Step 5: Start the Application

```bash
docker compose up -d
```

### Step 6: Check Container Status

```bash
docker compose ps
```

The application consists of the following services:

| Service | Container | Port |
| --- | --- | --- |
| Frontend | inventory-frontend | 18080 |
| Backend | inventory-backend | 8080 (internal) |
| Database | inventory-mysql | 3307 (host) / 3306 (internal) |

Open the application in your browser:

**http://localhost:18080**

The MySQL schema is initialized from the SQL file located in:

```text
docker/mysql/init/
```

Database initialization scripts are automatically executed when a new MySQL data volume is initialized.

---

## 10. First-Time User Setup

New users are registered with the STAFF role by default.

To configure a local administrator account:

1. Open the application.
2. Register a new account.
3. Connect to the MySQL container.

```bash
docker compose exec db mysql -u root -p inventory_management
```

Enter the MySQL root password configured in `.env`.

Promote the registered account to ADMIN:

```sql
UPDATE users
SET role = 'ADMIN'
WHERE username = 'your_username';
```

Verify the role:

```sql
SELECT username, role
FROM users;
```

Exit MySQL and log in to the application again.

This administrator setup is intended for local development and demonstration.

---

## 11. Importing Demo Data

The repository includes a SQL script containing a complete synthetic business dataset.

```text
inventory-demo-data.sql
```

With the Docker services running, copy the SQL script into the MySQL container:

```bash
docker compose cp inventory-demo-data.sql db:/tmp/inventory-demo-data.sql
```

Connect to MySQL:

```bash
docker compose exec db mysql -u root -p inventory_management
```

Execute the script:

```sql
SOURCE /tmp/inventory-demo-data.sql;
```

After the import finishes, exit MySQL:

```sql
exit;
```

Refresh the application to view the populated dashboard, inventory records, transaction history, and warehouse transfer history.

The script is designed to preserve existing records and reject duplicate demo imports or conflicting master-data names.

For the best demonstration experience, use a fresh business database with an existing administrator account.

---

## 12. REST API Reference

All API endpoints use the `/api` prefix.

### Authentication

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate and obtain a JWT |
| GET | `/api/users/me` | Get current user information |

### Products

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/products` | List products |
| GET | `/api/products/{id}` | Get product details |
| POST | `/api/products` | Create a product |
| PUT | `/api/products/{id}` | Update a product |
| DELETE | `/api/products/{id}` | Delete a product |

### Categories

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/categories` | List categories |
| GET | `/api/categories/{id}` | Get category details |
| POST | `/api/categories` | Create a category |
| PUT | `/api/categories/{id}` | Update a category |
| DELETE | `/api/categories/{id}` | Delete a category |

### Warehouses

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/warehouses` | List warehouses |
| GET | `/api/warehouses/{id}` | Get warehouse details |
| POST | `/api/warehouses` | Create a warehouse |
| PUT | `/api/warehouses/{id}` | Update a warehouse |
| DELETE | `/api/warehouses/{id}` | Delete a warehouse |

### Inventory

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/inventory` | List inventory records |
| GET | `/api/inventory/{productId}/{warehouseId}` | Get a specific inventory record |
| GET | `/api/inventory/product/{productId}` | Find inventory by product |
| GET | `/api/inventory/warehouse/{warehouseId}` | Find inventory by warehouse |

### Stock Transactions

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/inventory-transactions/in` | Record stock-in |
| POST | `/api/inventory-transactions/out` | Record stock-out |
| GET | `/api/inventory-transactions` | List transaction history |
| GET | `/api/inventory-transactions/{productId}/{warehouseId}` | Get transaction history by product and warehouse |

### Warehouse Transfers

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/transfers` | Create a warehouse transfer |
| GET | `/api/transfers` | List warehouse transfers |
| GET | `/api/transfers/{id}` | Get transfer details |

### User Management

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/users` | List users |
| GET | `/api/users/{id}` | Get user details |
| POST | `/api/users` | Create a user |

Protected API requests require an authorization header:

```http
Authorization: Bearer <JWT_TOKEN>
```

### Example: Stock-In Request

```http
POST /api/inventory-transactions/in
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>
```

```json
{
  "productId": 1,
  "warehouseId": 1,
  "quantity": 100,
  "note": "Supplier replenishment"
}
```

### Example: Warehouse Transfer Request

```http
POST /api/transfers
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>
```

```json
{
  "productId": 1,
  "sourceWarehouseId": 1,
  "targetWarehouseId": 2,
  "quantity": 30,
  "note": "Regional stock redistribution"
}
```

The example IDs must be replaced with existing product and warehouse IDs.

---

## 13. Authentication and Authorization

The application uses JWT-based stateless authentication.

Passwords are hashed using BCrypt before being stored in the database.

### Permission Matrix

| Operation | ADMIN | MANAGER | STAFF |
| --- | :---: | :---: | :---: |
| View dashboard | Yes | Yes | Yes |
| View products | Yes | Yes | Yes |
| Manage products | Yes | Yes | No |
| Manage categories | Yes | Yes | No |
| View warehouses | Yes | Yes | Yes |
| Manage warehouses | Yes | Yes | No |
| View inventory | Yes | Yes | Yes |
| Perform stock-in / stock-out | Yes | Yes | Yes |
| View transaction history | Yes | Yes | Yes |
| View warehouse transfers | Yes | Yes | Yes |
| Create warehouse transfers | Yes | Yes | No |
| Manage users | Yes | No | No |

Authorization is enforced on the backend independently of frontend visibility.

Requests without valid authentication are rejected, and authenticated users without the required permissions cannot execute protected operations.

---

## 14. Automated Testing

The project includes service-level unit tests and HTTP-based API integration tests.

### Test Coverage Overview

| Test Suite | Test Cases |
| --- | ---: |
| ProductServiceTest | 8 |
| InventoryApiTest | 19 |
| Total | 27 |

### Unit Testing

JUnit and Mockito are used to test product service logic without connecting to a real database.

Covered scenarios include:

- Product retrieval
- Product creation
- Product updates
- Product deletion
- Non-existent product handling
- Repository interaction verification

Run the unit tests:

```powershell
.\mvnw -Dtest=ProductServiceTest test
```

### API Integration Testing

The integration tests use Java HttpClient to execute real HTTP requests against a running Spring Boot instance connected to a separate test database.

Covered scenarios include:

- Category and warehouse CRUD
- Foreign-key reference protection
- Composite-key inventory queries
- Stock-in and stock-out operations
- Invalid quantity validation
- Insufficient stock handling
- Warehouse transfer consistency
- User registration and creation
- Duplicate username validation
- JWT authentication
- Role-based authorization

### Running Integration Tests

Prepare an independent MySQL database named:

```text
inventory_management_test
```

Import the database schema into the test database.

Start a separate Spring Boot instance on port `8081`, configured to use this test database and a valid JWT secret.

Register a test user and assign the ADMIN role in the test database.

In a separate PowerShell terminal, configure:

```powershell
$env:INVENTORY_API_TEST = "true"
$env:TEST_ADMIN_USERNAME = "your_test_admin"
$env:TEST_ADMIN_PASSWORD = "your_test_password"
```

Run both test suites:

```powershell
.\mvnw "-Dtest=ProductServiceTest,InventoryApiTest" test
```

Expected successful result:

```text
Tests run: 27
Failures: 0
Errors: 0
Skipped: 0

BUILD SUCCESS
```

Integration tests create real database records. They must not be executed against production or important business data.

---

## 15. Container Management

### View Container Status

```bash
docker compose ps
```

### View Backend Logs

```bash
docker compose logs -f backend
```

### View Database Logs

```bash
docker compose logs db
```

### Stop the Application

```bash
docker compose down
```

The database volume is preserved when the containers are stopped using this command.

### Restart the Application

```bash
docker compose up -d
```

### Rebuild the Frontend

After modifying React source files:

```bash
cd frontend
npm run build
cd ..

docker compose build frontend
docker compose up -d frontend
```

### Rebuild the Backend

After modifying Java source files:

```powershell
.\mvnw clean package -DskipTests

docker compose build backend
docker compose up -d backend
```

### Database Persistence

MySQL data is stored in a Docker named volume.

Do not execute the following command unless you intentionally want to delete the database volume:

```bash
docker compose down -v
```

---

## 16. Project Structure

```text
inventory-management/
|
|-- src/
|   |-- main/
|   |   |-- java/
|   |   |   `-- com/inventory/management/
|   |   |       |-- controller/
|   |   |       |-- service/
|   |   |       |-- repository/
|   |   |       |-- model/
|   |   |       `-- ...
|   |   `-- resources/
|   |
|   `-- test/
|       `-- java/
|           `-- com/inventory/management/
|               |-- service/
|               `-- integration/
|
|-- frontend/
|   |-- src/
|   |   |-- api/
|   |   |-- auth/
|   |   |-- components/
|   |   |-- pages/
|   |   |-- App.tsx
|   |   `-- index.css
|   |-- Dockerfile
|   |-- nginx.conf
|   |-- package.json
|   `-- package-lock.json
|
|-- docker/
|   `-- mysql/
|       `-- init/
|           `-- 01-schema.sql
|
|-- docs/
|   |-- screenshots/
|   |-- architecture.png
|   `-- er-diagram.png
|
|-- inventory-demo-data.sql
|-- Dockerfile
|-- docker-compose.yml
|-- .dockerignore
|-- .env.example
|-- .gitignore
|-- mvnw
|-- mvnw.cmd
|-- pom.xml
`-- README.md
```

---

## 17. Known Limitations

The application is designed as a functional inventory management portfolio project and local demonstration system.

Current limitations include:

- Dashboard statistics are calculated from API data on the frontend.
- Large-scale database pagination and performance optimization have not been implemented.
- The current Docker workflow requires local compilation before image packaging.
- Dedicated concurrent stock-update and fault-injection rollback tests have not been completed.
- JWT tokens are stored in browser local storage.
- User registration is available in the local demonstration environment.
- Production HTTPS configuration, centralized monitoring, and automated deployment pipelines are not included.

These limitations represent potential areas for future improvement rather than the requirements of the current project.

---

## 18. Development Objectives

This project was developed to gain practical experience in full-stack software development and software engineering, including:

- Object-oriented programming with Java
- Spring Boot application development
- RESTful API design
- Relational database modeling
- SQL and data persistence
- Business logic implementation
- Authentication and authorization
- React and TypeScript development
- Automated software testing
- Containerized application deployment
- Git-based version control

The project integrates these concepts into a complete application with practical inventory management workflows.

---

## Author

**cxthewinner**

Personal full-stack software engineering portfolio project.

Developed as a practical study of Java, Spring Boot, React, relational databases, software testing, and containerized deployment.
