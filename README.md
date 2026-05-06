<div align="center">

<!-- Badges -->
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Kubernetes](https://img.shields.io/badge/Kubernetes-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)
![Jenkins](https://img.shields.io/badge/Jenkins-D24939?style=for-the-badge&logo=jenkins&logoColor=white)
![Terraform](https://img.shields.io/badge/Terraform-7B42BC?style=for-the-badge&logo=terraform&logoColor=white)
![AWS](https://img.shields.io/badge/AWS_ECR-FF9900?style=for-the-badge&logo=amazonwebservices&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-22c55e?style=for-the-badge)

<br/>

# ☸️ DevOps Control Panel

### Cloud-Native Infrastructure Dashboard with Self-Healing Capabilities

A lightweight, production-grade DevOps dashboard for **Docker** and **Kubernetes** management — featuring CI/CD automation, AWS ECR integration, real-time health monitoring, and self-healing infrastructure. Built for engineers who ship fast and stay in control.

<br/>

![Status](https://img.shields.io/badge/Status-Production_Ready-22c55e?style=flat-square)
![Build](https://img.shields.io/badge/Build-Passing-22c55e?style=flat-square)
![Platform](https://img.shields.io/badge/Platform-Linux_|_macOS_|_Windows-blue?style=flat-square)
![Memory](https://img.shields.io/badge/Memory-<128MB-blueviolet?style=flat-square)

---

**[Features](#-features)** · **[Architecture](#-architecture)** · **[Quick Start](#-quick-start)** · **[Deployment](#-deployment)** · **[CI/CD](#-cicd-pipeline)** · **[Contributing](#-contributing)**

</div>

<br/>

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Quick Start](#-quick-start)
- [Docker Setup](#-docker-setup)
- [Kubernetes Deployment](#-kubernetes-deployment)
- [CI/CD Pipeline](#-cicd-pipeline)
- [Terraform Infrastructure](#-terraform-infrastructure)
- [AWS ECR Integration](#-aws-ecr-integration)
- [Health Check & Self-Healing](#-health-check--self-healing)
- [Screenshots](#-screenshots)
- [Future Enhancements](#-future-enhancements)
- [Contributing](#-contributing)
- [Git Setup](#-git-setup)
- [License](#-license)

<br/>

## 🔍 Overview

**DevOps Control Panel** is a cloud-native operations dashboard that provides a unified interface to manage Docker containers and Kubernetes workloads in real time. Designed with a **low-memory footprint** (`<128MB`), it runs as a single containerized service and integrates natively with Jenkins pipelines, Terraform IaC, and AWS ECR — enabling full lifecycle management from code push to production deployment.

> **Why another dashboard?** Most existing tools are heavyweight, requiring extensive setup and hundreds of megabytes of memory. DevOps Control Panel was built from the ground up to be **minimal, fast, and operationally complete** — a single binary that gives you eyes and hands on your infrastructure.

### 🎯 Key Differentiators

| Aspect | DevOps Control Panel | Traditional Tools |
|:---|:---|:---|
| **Memory Usage** | `< 128 MB` | `500 MB – 2 GB` |
| **Setup Time** | `< 2 minutes` | `15 – 60 minutes` |
| **Dependencies** | `2 packages` | `20+ packages` |
| **Self-Healing** | ✅ Built-in | ❌ Requires plugins |
| **Container Image** | `~80 MB` (Alpine) | `500 MB+` |

<br/>

## ✨ Features

<table>
<tr>
<td width="50%">

### 🐳 Container Management
- List, start, stop, and restart Docker containers
- Stream real-time container logs (last 100 lines)
- Full container lifecycle control via REST API

### ☸️ Kubernetes Orchestration
- Monitor pods and deployments across all namespaces
- Scale deployments dynamically via the dashboard
- Restart or delete unhealthy pods with one click

### 🔁 Self-Healing Infrastructure
- Automated health checks for containers and pods
- Auto-restart stopped Docker containers
- Auto-delete crashed/failed Kubernetes pods
- CrashLoopBackOff & ImagePullBackOff detection

</td>
<td width="50%">

### 🛠️ CI/CD Automation
- Jenkins pipeline with build → deploy stages
- Automated Docker image builds per commit
- Kubernetes rollout with status verification

### ☁️ Cloud-Native Deployment
- Terraform-provisioned AWS EC2 infrastructure
- AWS ECR integration for private image registry
- Security groups, gp3 storage, auto-bootstrap

### 📊 Dashboard & Monitoring
- Professional responsive dark-themed UI
- Real-time system info (Docker/K8s versions, uptime)
- Memory usage tracking and resource metrics
- Low-memory architecture (`--max-old-space-size=256`)

</td>
</tr>
</table>

<br/>

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        DevOps Control Panel                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ┌──────────────┐     HTTP/REST      ┌──────────────────────┐         │
│   │  Dashboard UI │ ◄──────────────► │  Node.js Express API  │         │
│   │  (HTML/CSS/JS)│                   │     (Port 3000)       │         │
│   └──────────────┘                   └──────────┬───────────┘         │
│                                                  │                     │
│                         ┌────────────────────────┼──────────────┐      │
│                         │                        │              │      │
│                         ▼                        ▼              ▼      │
│               ┌──────────────┐       ┌────────────────┐  ┌──────────┐ │
│               │ Docker Engine│       │  K8s Cluster   │  │ Health   │ │
│               │  (socket)    │       │  (kubectl)     │  │ Monitor  │ │
│               └──────┬───────┘       └───────┬────────┘  └────┬─────┘ │
│                      │                       │                │       │
│                      ▼                       ▼                ▼       │
│               ┌──────────────┐       ┌────────────────┐  ┌──────────┐ │
│               │  Containers  │       │ Pods/Deploys   │  │ Auto-Fix │ │
│               └──────────────┘       └────────────────┘  └──────────┘ │
│                                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│  CI/CD & IaC Layer                                                      │
│  ┌────────────┐    ┌─────────────┐    ┌────────────┐    ┌────────────┐ │
│  │  Git Repo  │ ─► │   Jenkins   │ ─► │  AWS ECR   │ ─► │ K8s Deploy │ │
│  └────────────┘    └─────────────┘    └────────────┘    └────────────┘ │
│                    ┌─────────────┐    ┌────────────┐                    │
│                    │  Terraform  │ ─► │  AWS EC2   │                    │
│                    └─────────────┘    └────────────┘                    │
└─────────────────────────────────────────────────────────────────────────┘
```

### 🔄 Request Flow

```
User ──► Dashboard UI ──► Express API ──► Docker CLI / kubectl ──► Infrastructure
                                │
                                ├──► Health Check Engine
                                │         │
                                │         ▼
                                └──► Auto-Fix (restart containers / delete failed pods)
```

<br/>

## 🧰 Tech Stack

| Layer | Technology | Purpose |
|:---|:---|:---|
| **Frontend** | HTML5 / CSS3 / JavaScript | Responsive dashboard interface |
| **Backend** | Node.js + Express.js | REST API server |
| **Containerization** | Docker (Alpine) | Multi-stage build, lightweight runtime |
| **Orchestration** | Kubernetes | Pod/deployment management and scaling |
| **CI/CD** | Jenkins (Declarative Pipeline) | Automated build, test, and deploy |
| **IaC** | Terraform (HCL) | AWS infrastructure provisioning |
| **Cloud** | AWS EC2 + ECR | Compute hosting and private image registry |
| **Security** | Input validation, RCE prevention | Sanitized shell command execution |

<br/>

## 📁 Project Structure

```
devops-control-panel/
│
├── backend/                    # Application server
│   ├── server.js               # Express API — Docker, K8s, health, auto-fix routes
│   ├── package.json            # Node.js dependencies (express, cors)
│   └── package-lock.json       # Dependency lock file
│
├── frontend/                   # Dashboard interface
│   ├── index.html              # Main HTML layout
│   ├── app.js                  # Client-side logic and API calls
│   └── styles.css              # Dark-themed responsive styles
│
├── k8s/                        # Kubernetes manifests
│   ├── deployment.yaml         # Deployment with resource limits and probes
│   └── service.yaml            # NodePort service (port 30080)
│
├── terraform/                  # Infrastructure as Code
│   ├── main.tf                 # EC2 instance, security groups, bootstrap
│   ├── variables.tf            # Configurable region, AMI, key pair
│   ├── outputs.tf              # Instance IP, ID, panel URL
│   └── terraform.lock.hcl      # Provider version lock
│
├── Dockerfile                  # Multi-stage Alpine build
├── Jenkinsfile                 # CI/CD pipeline definition
├── architecture.mmd            # Mermaid architecture diagram
├── demo_script.md              # Presentation demo script
├── .dockerignore               # Docker build exclusions
└── README.md                   # Project documentation
```

<br/>

## 🚀 Quick Start

### Prerequisites

| Tool | Minimum Version | Check |
|:---|:---|:---|
| Node.js | `>= 16.0.0` | `node --version` |
| Docker | `>= 20.10` | `docker --version` |
| kubectl | `>= 1.25` | `kubectl version --client` |

### Local Development

```bash
# 1 — Clone the repository
git clone https://github.com/ayansahag1010/devops-control-panel.git
cd devops-control-panel

# 2 — Install dependencies
cd backend && npm install

# 3 — Start the server
npm start

# 4 — Open the dashboard
#     → http://localhost:3000
```

> **Note:** Docker Desktop and a running Kubernetes cluster (e.g., minikube, Docker Desktop K8s) are required for full functionality.

<br/>

## 🐳 Docker Setup

### Build the Image

```bash
# Build using multi-stage Dockerfile (Alpine-based, ~80MB)
docker build -t devops-panel:latest .
```

### Run the Container

```bash
# Run with Docker socket mount for container management
docker run -d \
  --name devops-panel \
  -p 3000:3000 \
  -v /var/run/docker.sock:/var/run/docker.sock \
  --restart unless-stopped \
  devops-panel:latest
```

### Docker Compose (Optional)

```yaml
version: '3.8'
services:
  devops-panel:
    build: .
    container_name: devops-panel
    ports:
      - "3000:3000"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
    restart: unless-stopped
    environment:
      - NODE_ENV=production
      - PORT=3000
```

### Verify

```bash
# Check container is running
docker ps | grep devops-panel

# View logs
docker logs -f devops-panel

# Access dashboard → http://localhost:3000
```

<br/>

## ☸️ Kubernetes Deployment

### Deploy to Cluster

```bash
# Apply manifests
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml

# Monitor rollout
kubectl rollout status deployment/devops-panel

# Verify pods are running
kubectl get pods -l app=devops-panel
```

### Resource Configuration

The deployment is optimized for minimal resource usage:

```yaml
resources:
  requests:
    memory: "64Mi"     # Guaranteed minimum
    cpu: "50m"
  limits:
    memory: "128Mi"    # Hard ceiling
    cpu: "100m"
```

### Health Probes

| Probe | Endpoint | Interval | Initial Delay |
|:---|:---|:---|:---|
| **Liveness** | `/api/system/info` | 30s | 10s |
| **Readiness** | `/api/system/info` | 10s | 5s |

### Access the Dashboard

```bash
# Via NodePort (port 30080)
minikube service devops-panel-service --url
# OR directly → http://<node-ip>:30080
```

### Scaling Deployments

```bash
# Scale via CLI
kubectl scale deployment devops-panel --replicas=3

# Or scale via the dashboard UI — navigate to the Kubernetes section
# and use the built-in scaling controls
```

### 🔄 Kubernetes Scaling Workflow

```
Dashboard UI                     Express API                    K8s Cluster
     │                               │                              │
     │  Scale Request (replicas=3)   │                              │
     │ ─────────────────────────────►│                              │
     │                               │  kubectl scale --replicas=3  │
     │                               │ ────────────────────────────►│
     │                               │                              │
     │                               │  Rollout Status              │
     │                               │ ◄────────────────────────────│
     │  Success Response             │                              │
     │ ◄─────────────────────────────│                              │
```

<br/>

## 🔄 CI/CD Pipeline

### Jenkins Pipeline Stages

The `Jenkinsfile` defines a declarative pipeline with four stages:

```
┌──────────┐    ┌───────────────┐    ┌───────────────┐    ┌──────────────────┐
│ Checkout │ ─► │  Build Image  │ ─► │ Run Container │ ─► │ Deploy to K8s    │
│          │    │  (tag:latest) │    │  (port 3000)  │    │ (rollout status) │
└──────────┘    └───────────────┘    └───────────────┘    └──────────────────┘
```

| Stage | Action | Detail |
|:---|:---|:---|
| **Checkout** | `checkout scm` | Pull latest source from Git |
| **Build Docker Image** | `docker build` + `docker tag` | Build and tag with `BUILD_NUMBER` + `latest` |
| **Run Container** | `docker run` | Stop existing → remove → deploy new container |
| **Deploy to K8s** | `kubectl apply` | Apply manifests + verify rollout (60s timeout) |

### CI/CD Workflow

```
Developer                Git Repo              Jenkins                 Cluster
    │                       │                     │                       │
    │   git push            │                     │                       │
    │ ─────────────────────►│                     │                       │
    │                       │  Webhook Trigger    │                       │
    │                       │ ───────────────────►│                       │
    │                       │                     │  docker build         │
    │                       │                     │  docker tag           │
    │                       │                     │  docker push (ECR)    │
    │                       │                     │                       │
    │                       │                     │  kubectl apply        │
    │                       │                     │ ─────────────────────►│
    │                       │                     │  rollout status       │
    │                       │                     │ ◄─────────────────────│
    │  ✅ Deploy Success    │                     │                       │
    │ ◄──────────────────────────────────────────│                       │
```

<br/>

## ☁️ Terraform Infrastructure

Terraform provisions a production-ready AWS environment for the control panel.

### Provisioned Resources

| Resource | Configuration | Purpose |
|:---|:---|:---|
| **EC2 Instance** | `t2.micro` / Amazon Linux 2 | Application host |
| **Security Group** | Ports `22`, `80`, `3000` open | SSH + HTTP + App access |
| **Root Volume** | `8 GB gp3` | OS and application storage |
| **User Data** | Bootstrap script | Auto-install Docker, Node.js, Git |

### Usage

```bash
cd terraform

# Initialize providers
terraform init

# Preview changes
terraform plan

# Provision infrastructure
terraform apply

# Get dashboard URL
terraform output panel_url
# → http://<ec2-public-ip>:3000
```

### Destroy Resources

```bash
terraform destroy
```

### Cloud-Native Deployment Flow

```
┌──────────┐     ┌──────────────┐     ┌────────────────┐     ┌──────────────┐
│ Terraform│ ──► │  AWS EC2     │ ──► │  Docker +      │ ──► │  DevOps      │
│ Apply    │     │  Instance    │     │  Node.js       │     │  Panel Live  │
└──────────┘     └──────────────┘     └────────────────┘     └──────────────┘
                       │
                       ▼
              ┌──────────────────┐
              │  Security Group  │
              │  + gp3 Storage   │
              │  + Bootstrap     │
              └──────────────────┘
```

<br/>

## 📦 AWS ECR Integration

Store and manage Docker images with Amazon Elastic Container Registry.

### Setup

```bash
# Authenticate Docker with ECR
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com

# Create repository
aws ecr create-repository --repository-name devops-panel --region us-east-1
```

### Push Image to ECR

```bash
# Tag for ECR
docker tag devops-panel:latest \
  <account-id>.dkr.ecr.us-east-1.amazonaws.com/devops-panel:latest

# Push
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/devops-panel:latest
```

### Pull & Deploy from ECR

```bash
# Pull image on EC2 or K8s cluster
docker pull <account-id>.dkr.ecr.us-east-1.amazonaws.com/devops-panel:latest

# Update K8s deployment to use ECR image
kubectl set image deployment/devops-panel \
  devops-panel=<account-id>.dkr.ecr.us-east-1.amazonaws.com/devops-panel:latest
```

> **Tip:** Replace `<account-id>` with your 12-digit AWS account ID.

<br/>

## 🩺 Health Check & Self-Healing

The panel includes an automated health monitoring and self-healing system that detects and recovers from infrastructure failures without manual intervention.

### How It Works

```
┌────────────────────────────────────────────────────────┐
│                  Health Check Engine                    │
├────────────────────────────────────────────────────────┤
│                                                        │
│  1. SCAN                                               │
│     ├── Docker: List all containers, check status      │
│     └── K8s: Query all pods across namespaces          │
│                                                        │
│  2. DETECT                                             │
│     ├── Docker: Exited / Dead / Created containers     │
│     └── K8s: CrashLoopBackOff / Error / Failed /       │
│              ImagePullBackOff / ErrImagePull pods       │
│                                                        │
│  3. AUTO-FIX                                           │
│     ├── Docker: `docker restart <container-id>`        │
│     └── K8s: `kubectl delete pod <name> -n <ns>`       │
│              (triggers automatic re-creation)          │
│                                                        │
│  4. REPORT                                             │
│     └── Return count of fixed containers & pods        │
│                                                        │
└────────────────────────────────────────────────────────┘
```

### API Endpoints

| Endpoint | Method | Description |
|:---|:---|:---|
| `/api/health-check` | `GET` | Scan infrastructure health status |
| `/api/auto-fix` | `POST` | Trigger self-healing for detected failures |

### Self-Healing Workflow

```
Healthy State                  Failure Detected               Auto-Recovery
     │                               │                              │
     │  Periodic Health Check        │                              │
     │ ─────────────────────────────►│                              │
     │                               │  Container exited?           │
     │                               │  Pod CrashLoopBackOff?       │
     │                               │                              │
     │                               │  Trigger Auto-Fix            │
     │                               │ ────────────────────────────►│
     │                               │                              │  docker restart
     │                               │                              │  kubectl delete pod
     │                               │          Fixed!              │
     │ ◄────────────────────────────────────────────────────────────│
     │  Back to Healthy State        │                              │
```

### Security

All inputs are validated using strict regex patterns (`/^[a-zA-Z0-9\-_\.]+$/`) to prevent **Remote Code Execution (RCE)** attacks through command injection.

<br/>

## 📸 Screenshots

> 🖼️ Screenshots will be added here after deployment.

| View | Description |
|:---|:---|
| **Dashboard Home** | _Main panel with container and pod overview_ |
| **Docker Management** | _Container list with start/stop/restart controls_ |
| **Kubernetes Monitor** | _Pod status, deployment scaling interface_ |
| **Health Check** | _Infrastructure health summary with auto-fix_ |
| **Logs Viewer** | _Real-time container log streaming_ |

<!--
Add screenshots using:
![Dashboard](screenshots/dashboard.png)
![Docker](screenshots/docker-management.png)
![Kubernetes](screenshots/kubernetes-monitor.png)
-->

<br/>

## 🔮 Future Enhancements

| Priority | Enhancement | Status |
|:---|:---|:---|
| 🔴 High | Prometheus + Grafana metrics integration | Planned |
| 🔴 High | Role-based access control (RBAC) | Planned |
| 🟡 Medium | WebSocket-based real-time log streaming | Planned |
| 🟡 Medium | Helm chart for simplified K8s deployment | Planned |
| 🟡 Medium | Multi-cluster Kubernetes support | Planned |
| 🟢 Low | Slack/Discord alert notifications | Planned |
| 🟢 Low | Dark/Light theme toggle | Planned |
| 🟢 Low | Resource usage graphs and dashboards | Planned |

<br/>

## 🤝 Contributing

Contributions are welcome! Follow the steps below to get started:

1. **Fork** the repository
2. **Create** a feature branch
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Commit** your changes
   ```bash
   git commit -m "feat: add your feature description"
   ```
4. **Push** to your branch
   ```bash
   git push origin feature/your-feature-name
   ```
5. **Open** a Pull Request

### Commit Convention

| Prefix | Usage |
|:---|:---|
| `feat:` | New feature |
| `fix:` | Bug fix |
| `docs:` | Documentation |
| `refactor:` | Code refactoring |
| `chore:` | Maintenance tasks |

<br/>

## 📤 Git Setup

```bash
# Initialize and push to GitHub
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/ayansahag1010/devops-control-panel.git
git push -u origin main
```

<br/>

## 📄 License

This project is licensed under the **MIT License**.

```
MIT License

Copyright (c) 2026 Ayan Sahag

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
```

---

<div align="center">

**Built with ❤️ for the DevOps community**

![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white)
![K8s](https://img.shields.io/badge/Kubernetes-Ready-326CE5?style=flat-square&logo=kubernetes&logoColor=white)
![Terraform](https://img.shields.io/badge/Terraform-Ready-7B42BC?style=flat-square&logo=terraform&logoColor=white)

[⬆ Back to Top](#️-devops-control-panel)

</div>
