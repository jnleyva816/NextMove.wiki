<div align="center">

![NextMove Logo](images/logo.png)

# 🚀 NextMove

**A modern full-stack job application tracking system**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Java](https://img.shields.io/badge/Java-17+-orange.svg)](https://openjdk.java.net/)
[![React](https://img.shields.io/badge/React-19.0-61DAFB.svg)](https://reactjs.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5.0-6DB33F.svg)](https://spring.io/projects/spring-boot)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-336791.svg)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Supported-2496ED.svg)](https://docker.com/)

*Transform your job search with intelligent tracking and analytics* ✨

</div>

---

## 📋 What is NextMove?

NextMove is a comprehensive **job application tracking system** designed to streamline your job search process. Built with modern technologies, it provides:

- 📊 **Smart Analytics** - Visualize your job search progress
- 🏢 **Company Management** - Track companies and contacts
- 📅 **Interview Scheduling** - Never miss an important interview
- 🔐 **Secure Authentication** - JWT-based security
- 📱 **Responsive Design** - Works on all devices

## 🏗️ System Architecture

```mermaid
graph TB
    subgraph "Frontend Layer"
        A[React 19 + TypeScript]
        B[Tailwind CSS]
        C[Vite Build Tool]
    end
    
    subgraph "Backend Layer"
        D[Spring Boot 3.5]
        E[JWT Authentication]
        F[REST API]
    end
    
    subgraph "Data Layer"
        G[PostgreSQL 15+]
        H[JPA/Hibernate]
    end
    
    subgraph "Infrastructure"
        I[Docker Containers]
        J[Docker Compose]
    end
    
    A --> D
    D --> G
    D --> H
    E --> F
    I --> A
    I --> D
    I --> G
```

## 📊 Technology Stack

<div align="center">

| Layer | Technology | Purpose | Version |
|-------|------------|---------|---------|
| 🎨 **Frontend** | React + TypeScript | User Interface | 19.0 |
| ⚡ **Build Tool** | Vite | Fast Development | Latest |
| 🎯 **Styling** | Tailwind CSS | Modern UI | Latest |
| 🚀 **Backend** | Spring Boot | API & Business Logic | 3.5.0 |
| 🗄️ **Database** | PostgreSQL | Data Persistence | 15+ |
| 🔒 **Auth** | JWT + Spring Security | Authentication | Latest |
| 🐳 **Container** | Docker | Deployment | Latest |

</div>

## 🚀 Quick Start

### 🐳 With Docker (Recommended)

```bash
# 1️⃣ Clone the repository
git clone https://github.com/jnleyva816/NextMove.git
cd NextMove

# 2️⃣ Start all services
docker-compose up -d

# 3️⃣ Access the application
# 🌐 Frontend: http://localhost:3000
# 🔌 Backend API: http://localhost:8080
# 🗄️ Database: localhost:5432
```

### 🛠️ Manual Development Setup

**Prerequisites:** Java 17+, Node.js 20+, PostgreSQL 15+

```bash
# Backend setup
cd backend
cp .env.example .env  # Configure your environment
./mvnw spring-boot:run

# Frontend setup (new terminal)
cd frontend
npm install
npm run dev
```

## 📈 Project Progress

```mermaid
gantt
    title NextMove Development Timeline
    dateFormat  YYYY-MM-DD
    section Backend 🚀
    API Development     :done,    api, 2024-01-01, 2024-02-15
    Database Schema     :done,    db, 2024-01-01, 2024-01-30
    Authentication      :done,    auth, 2024-01-15, 2024-02-01
    Testing Framework   :done,    test, 2024-02-01, 2024-02-15
    
    section Frontend 🎨
    Project Setup       :done,    setup, 2024-02-01, 2024-02-05
    UI Components       :active,  ui, 2024-02-05, 2024-03-01
    Integration         :         int, 2024-02-15, 2024-03-15
    
    section DevOps 🔧
    Containerization    :done,    docker, 2024-01-01, 2024-01-15
    CI/CD Pipeline      :done,    cicd, 2024-01-15, 2024-02-01
```

## 🌟 Key Features

<div align="center">

| Feature | Description | Status |
|---------|-------------|--------|
| 🔐 **Authentication** | JWT-based secure login | ✅ |
| 📊 **Job Tracking** | Track applications & status | ✅ |
| 🏢 **Company Management** | Manage companies & contacts | ✅ |
| 📅 **Interview Scheduling** | Schedule & track interviews | ✅ |
| 📈 **Analytics Dashboard** | Visual progress tracking | 🚧 |
| 📱 **Mobile Responsive** | Works on all devices | 🚧 |

</div>

## 🤝 How to Contribute

We welcome contributions! Here's how you can help:

### 🎯 Quick Contribution Steps

```bash
# 1️⃣ Fork & clone
git clone https://github.com/YOUR_USERNAME/NextMove.git

# 2️⃣ Create feature branch
git checkout -b feature/amazing-feature

# 3️⃣ Make changes & test
npm test  # Frontend tests
./mvnw test  # Backend tests

# 4️⃣ Commit & push
git commit -m "✨ Add amazing feature"
git push origin feature/amazing-feature

# 5️⃣ Create Pull Request
```

### 📚 Detailed Guidelines

For comprehensive contribution information, check out:

- 📖 **[Contributing Guide](CONTRIBUTING/)** - Detailed contribution process
- 📋 **[Code of Conduct](CONTRIBUTING/CODE-OF-CONDUCT.md)** - Community guidelines
- 🐛 **[Issue Templates](https://github.com/jnleyva816/NextMove/issues)** - Report bugs or request features

### 🎨 Areas We Need Help

- 🎨 **Frontend Development** - React components & UI/UX
- 📊 **Data Visualization** - Charts and analytics
- 🧪 **Testing** - Unit, integration, and E2E tests
- 📝 **Documentation** - API docs, tutorials, guides
- 🔒 **Security** - Security audits and improvements

## 📚 Documentation & Resources

<div align="center">

| Resource | Description | Link |
|----------|-------------|------|
| 📖 **Wiki** | Comprehensive documentation | [WIKI/](WIKI/) |
| 🚀 **Quick Setup** | Rapid development guide | [QUICK-SETUP.md](QUICK-SETUP.md) |
| 🎯 **Backend Docs** | Spring Boot API documentation | [backend/README.md](backend/README.md) |
| 🎨 **Frontend Docs** | React application guide | [frontend/README.md](frontend/README.md) |
| 🐳 **Deployment** | Production deployment guides | [deployment/](deployment/) |

</div>

## 🛠️ Development Tools

<div align="center">

### Backend Stack
`Spring Boot` • `PostgreSQL` • `JWT` • `JUnit` • `Maven`

### Frontend Stack  
`React 19` • `TypeScript` • `Vite` • `Tailwind` • `Vitest`

### DevOps Stack
`Docker` • `Docker Compose` • `GitHub Actions`

</div>

## 📞 Support & Community

- 🐛 **Bug Reports**: [GitHub Issues](https://github.com/jnleyva816/NextMove/issues)
- 💬 **Discussions**: [GitHub Discussions](https://github.com/jnleyva816/NextMove/discussions)
- 📧 **Contact**: Create an issue for any questions

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Built with ❤️ for the developer community**

⭐ **Star us on GitHub** if this project helped you!

</div>
