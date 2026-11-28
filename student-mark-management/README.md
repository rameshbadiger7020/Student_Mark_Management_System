# 🎓 EduMark Pro — Student Mark Management System

A commercial-grade, full-stack Student Mark Management System built with **React (Vite)**, **Spring Boot 3**, **Spring Data JPA / Hibernate**, and **MySQL 8.4**.

---

## 🚀 Live Services & Architecture

| Service | Technology | Port / URL | Status |
| :--- | :--- | :--- | :--- |
| **Frontend UI** | React 18, Vite, Recharts, Lucide | `http://localhost:5173` | **Running** |
| **Backend REST API**| Spring Boot 3.3.5, Java 17/27 | `http://localhost:8080` | **Running** |
| **Database** | MySQL Server 8.4 (`studentdb`) | `localhost:3306` (or `3307`) | **Connected** |
| **TCP Proxy** | Node.js transparent forwarder | `3306 -> 3307` | **Active** |

---

## 📁 Project Structure

```
student-mark-management/
├── backend/
│   ├── src/main/java/com/example/studentmarks/
│   │   ├── config/            # CORS & Web security configuration
│   │   ├── controller/        # REST Controller (MarkController)
│   │   ├── dto/               # StudentMarkDTO with validation & grade logic
│   │   ├── entity/            # JPA StudentMark entity
│   │   ├── exception/         # ResourceNotFound & GlobalExceptionHandler
│   │   ├── repository/        # MarkRepository (JPA queries, pageable top scorers)
│   │   ├── service/           # MarkService interface & MarkServiceImpl
│   │   └── StudentMarkApplication.java
│   ├── src/main/resources/
│   │   └── application.properties # MySQL connection & Hibernate config
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/        # Sidebar, TopNavbar, MetricCards, StudentTable,
│   │   │                      # StudentFormModal, DetailsModal, ReportsView, Toast
│   │   ├── services/          # Axios API service (getAll, getById, create, update, delete, reports)
│   │   ├── styles/            # Commercial SaaS styling (#14213D navy, #2563EB blue)
│   │   ├── App.jsx            # Main app coordinator
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── mysql-proxy.js             # Transparent localhost:3306 -> 3307 TCP bridge
└── README.md
```

---

## 🗄️ Database Configuration & Schema

### Connection Parameters
- **Host:** `localhost`
- **Port:** `3306` (and `3307`)
- **Database:** `studentdb`
- **Username:** `root`
- **Password:** `1234`

### SQL Schema
```sql
CREATE DATABASE IF NOT EXISTS studentdb;

CREATE TABLE IF NOT EXISTS StudentMarks (
    StudentID INT PRIMARY KEY AUTO_INCREMENT,
    StudentName VARCHAR(100) NOT NULL,
    Subject VARCHAR(50) NOT NULL,
    Marks INT NOT NULL,
    ExamDate DATE NOT NULL
);
```

---

## 📡 REST API Reference

Base URL: `http://localhost:8080/api/v1/marks`

| Method | Endpoint | Description | Status Code |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/marks` | Create a new student mark record | `201 Created` |
| `GET` | `/api/v1/marks` | Fetch all student mark records | `200 OK` |
| `GET` | `/api/v1/marks/{studentId}` | Fetch single student record by ID | `200 OK` / `404` |
| `PUT` | `/api/v1/marks/{studentId}` | Update student record by ID | `200 OK` / `404` |
| `DELETE` | `/api/v1/marks/{studentId}` | Delete student record | `200 OK` / `404` |
| `GET` | `/api/v1/marks/reports/threshold?minMarks=75` | Filter students scoring $\ge$ threshold | `200 OK` |
| `GET` | `/api/v1/marks/reports/subject?subject=Java` | Filter students by subject name | `200 OK` |
| `GET` | `/api/v1/marks/reports/top?limit=5` | Top N scorers ranked descending | `200 OK` |

---

## 🎯 Grading Logic & Criteria

- **Grade A:** $90 - 100$
- **Grade B:** $80 - 89$
- **Grade C:** $70 - 79$
- **Grade D:** $60 - 69$
- **Grade E:** $50 - 59$
- **Grade F:** $< 50$
- **Passing Status:** $\ge 35$ Marks is `Pass`, $< 35$ Marks is `Fail`.

---

## 💻 Manual Commands (If Restarting in Future)

### Start MySQL Proxy (if needed)
```bash
node student-mark-management/mysql-proxy.js
```

### Start Spring Boot Backend
```bash
cd student-mark-management/backend
mvn spring-boot:run
# or
java -jar target/studentmarks-1.0.0.jar
```

### Start React Frontend
```bash
cd student-mark-management/frontend
npm run dev
```
Website opens at: **`http://localhost:5173`**
