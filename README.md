# Project Setup Guide

This guide will walk you through setting up and running the application (backend + frontend) locally using Docker and run the backend without using Docker.

---

---
# 🚀 Full Application (backend + frontend) Setup Guide (Using Docker)

This guide explains how to run the Full Application (backend + frontend) using Docker.

---

## Prerequisites
Before starting, make sure you have the following installed:
- [Git](https://git-scm.com/)
- [Docker](https://www.docker.com/) & [Docker Compose](https://docs.docker.com/compose/)

---

## 1. Clone the Repository

```bash
git clone https://github.com/Zekariyas-Teshager/NaturalContraceptionMethod.git
cd NaturalContraceptionMethod
```

---
## 2. Environment Variables

1. Download the `.env` file from **Telegram**.
2. Paste the `.env` file into the **backend** directory.

---

## 3. Build and Run the Application

From the root project directory, run:

```bash
docker compose build
docker compose up
```

This will:

* Build the backend and frontend services.
* Start all required containers (API server, database, etc.).

---

## 4. Access the Application

Once the containers are up and running:

* **Swagger API Documentation:** [http://localhost:3000/api-docs#/](http://localhost:3000/api-docs#/)
* **Backend Base URL:** [http://localhost:3000/](http://localhost:3000/)

---

## 5. Stopping the Application

To stop all running containers:

```bash
docker compose down
```

---

## Notes

* If you make changes to the backend code, you may need to rebuild:

```bash
docker compose build backend
docker compose up
```

* If you encounter port conflicts, update the ports in `docker-compose.yml`.

---
---

# 🚀 Backend Setup Guide (Without Docker)

This guide explains how to run the backend locally **without using Docker**.

---

## 🛠️ Prerequisites

Make sure you have the following installed on your system:
- [Node.js](https://nodejs.org/) (v16 or higher recommended)
- [npm](https://www.npmjs.com/)
- A **relational database** (e.g., PostgreSQL, MySQL, etc.)

---

## ⚙️ Steps to Run the Backend

---

## 1. Clone the Repository

```bash
git clone https://github.com/Zekariyas-Teshager/NaturalContraceptionMethod.git
cd NaturalContraceptionMethod
```

---

## 2. **Navigate to the backend directory**

   ```bash
   cd backend
  ```

---

## 3. **Install dependencies**

   ```bash
   npm install
   ```
---

## 4. **Configure environment variables**
   * Download the `.env` file from **Telegram**.
   * Paste the `.env` file into the **backend** directory.
   * Update the `DATABASE_URL` variable with your database connection string.

     Example for PostgreSQL:

     ```env
     DATABASE_URL="postgresql://username:password@localhost:5432/databasename"
     ```

     Example for MySQL:

     ```env
     DATABASE_URL="mysql://username:password@localhost:3306/databasename"
     ```
---

## 5. **Apply database migrations**

   ```bash
   npx prisma migrate deploy
   ```
---

## 6. **Generate prisma client**
   ```bash
   npx prisma generate
   ```
---

## 7. **Populate (Seed) Initial Data**

   To populate the database with initial data, run the following command:

   ```bash
   npm run seed
   ```
---

## 8. **Start the backend server**

   ```bash
   npm run start
   ```

---

## 9. Access the Application

Once the containers are up and running:

* **Swagger API Documentation:** [http://localhost:3000/api-docs#/](http://localhost:3000/api-docs#/)
* **Backend Base URL:** [http://localhost:3000/](http://localhost:3000/)

---

## 10. **Stop the backend server**

   To stop the running server, press the following keys in your terminal:

   ```bash
   Ctrl + C
  ```

---

## ✅ Notes

* Ensure your database is running before starting the server.

---
