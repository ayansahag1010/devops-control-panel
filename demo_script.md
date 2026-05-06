# 🎬 DevOps Control Panel Dashboard - Demo Script

This script is designed to help you showcase the **DevOps Control Panel Dashboard** effectively. It covers the core features, from local execution to container management, Kubernetes control, and Infrastructure as Code deployment.

---

## 🕒 Pre-Demo Setup (Do this before presenting)
1. **Prerequisites**: Ensure Node.js, Docker, `kubectl`, and Terraform are installed.
2. **Local Environment**: Have a terminal open in the `project/` directory.
3. **Docker Engine**: Ensure Docker Desktop or Docker daemon is running.
4. **Kubernetes Cluster**: Have a local cluster running (e.g., Minikube, Docker Desktop K8s, or kind).
5. **Browser**: Have a fresh browser window open, ready to navigate to `localhost:3000`.

---

## 🎬 Section 1: Introduction (1 minute)

**Speaker Notes:**
> "Hello everyone! Today I’m going to demonstrate the **DevOps Control Panel Dashboard**. It's a lightweight, production-quality web interface I built to manage Docker containers and Kubernetes resources seamlessly from one place. Let's dive right into how it works."

---

## 🚀 Section 2: Local Server Start (2 minutes)

**Action:**
1. Open your terminal in the `project/backend/` directory.
2. Run `npm install` (if not already done).
3. Run `npm start`.

**Speaker Notes:**
> "First, we’ll start the application locally. The backend is built with Node.js and Express, ensuring a tiny memory footprint of under 50MB. As you can see, the server is now running on port 3000."

**Action:**
- Switch to the browser and open `http://localhost:3000`.
- Briefly scroll through the dashboard to show the clean, metallic blue UI.

**Speaker Notes:**
> "Here is our dashboard. We focused heavily on a clean, professional UI inspired by AWS and GitHub. It's responsive, visually distinct, and most importantly, functional."

---

## 🐳 Section 3: Docker Container Management (3 minutes)

**Action:**
- Click on the **Docker Containers** section on the dashboard.
- Show the list of running and stopped containers.
- Start a stopped container by clicking the "Start" button.
- Wait for the status indicator to turn green.

**Speaker Notes:**
> "Let's look at Docker management. The dashboard talks directly to the Docker socket. We can see all our containers and their live stats. I'll go ahead and start this container. Notice how the status instantly updates with visual feedback."

**Action:**
- Click on "View Logs" for a running container.

**Speaker Notes:**
> "A critical feature for any DevOps tool is log visibility. With one click, we can stream real-time logs from any container directly into the browser, making troubleshooting incredibly fast."

---

## ☸️ Section 4: Kubernetes Control (3 minutes)

**Action:**
- Switch to the **Kubernetes Resources** view on the dashboard.
- Show the active Deployments and Pods.
- Demonstrate scaling a deployment: change the replica count and hit "Scale".

**Speaker Notes:**
> "Moving over to Kubernetes—the dashboard uses `kubectl` under the hood. Here we can see our live deployments and pods. Let's say we need to handle a traffic spike. I can seamlessly scale up our deployment replicas right from this interface."

**Action:**
- Show the pods list updating to reflect the new replicas.
- (Optional) Demonstrate restarting or deleting a pod and watch K8s recreate it.

**Speaker Notes:**
> "As you can see, the new pods are spinning up immediately. We can also restart or delete individual pods, making day-to-day cluster management much simpler without needing to type long CLI commands."

---

## ☁️ Section 5: Infrastructure as Code & CI/CD (2 minutes)

**Action:**
- Open your code editor and show the `terraform/main.tf` file.
- Open the `Jenkinsfile` and `Dockerfile`.

**Speaker Notes:**
> "Behind the scenes, this project is built for production. 
> 
> We use **Terraform** to provision the AWS EC2 infrastructure automatically. With a simple `terraform apply`, our entire environment is spun up securely.
> 
> For CI/CD, we have a complete **Jenkins pipeline** configured that builds our optimized Alpine-based Docker image and handles the deployment directly to our Kubernetes cluster."

---

## 🏁 Section 6: Wrap-Up & Q&A (1 minute)

**Speaker Notes:**
> "To summarize, this dashboard provides a unified, highly performant control plane for both Docker and Kubernetes, backed by robust IaC and CI/CD pipelines. It's lightweight, visually polished, and ready for deployment.
> 
> Thank you for your time. Are there any questions?"

---

## 💡 Pro-Tips for a Smooth Demo:
* **Test it first**: Always do a dry run of the commands to ensure Docker and K8s are responding correctly.
* **Have a dummy container ready**: Create a simple Nginx container beforehand so you have something to start/stop/check logs for.
* **Zoom in**: Ensure your terminal and browser are zoomed in enough so the audience can read the text clearly.
