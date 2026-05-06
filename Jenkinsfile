pipeline {
    agent any

    environment {
        IMAGE_NAME = 'devops-panel'
        IMAGE_TAG  = "${BUILD_NUMBER}"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build Docker Image') {
            steps {
                script {
                    sh "docker build -t ${IMAGE_NAME}:${IMAGE_TAG} ."
                    sh "docker tag ${IMAGE_NAME}:${IMAGE_TAG} ${IMAGE_NAME}:latest"
                }
            }
        }

        stage('Run Container') {
            steps {
                script {
                    // Stop existing container if running
                    sh "docker stop ${IMAGE_NAME} || true"
                    sh "docker rm ${IMAGE_NAME} || true"
                    // Run new container
                    sh """
                        docker run -d \
                            --name ${IMAGE_NAME} \
                            -p 3000:3000 \
                            -v /var/run/docker.sock:/var/run/docker.sock \
                            --restart unless-stopped \
                            ${IMAGE_NAME}:latest
                    """
                }
            }
        }

        stage('Deploy to Kubernetes') {
            when {
                expression { return fileExists('k8s/deployment.yaml') }
            }
            steps {
                script {
                    sh "kubectl apply -f k8s/deployment.yaml"
                    sh "kubectl apply -f k8s/service.yaml"
                    sh "kubectl rollout status deployment/devops-panel --timeout=60s"
                }
            }
        }
    }

    post {
        success {
            echo '✅ DevOps Panel deployed successfully!'
        }
        failure {
            echo '❌ Deployment failed.'
        }
    }
}
