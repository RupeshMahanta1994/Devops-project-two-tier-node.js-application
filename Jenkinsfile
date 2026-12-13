pipeline {
    agent any
    stages {
        stage('Clone Code') {
            steps {
                git branch: 'main', url: 'https://github.com/RupeshMahanta1994/Devops-project-two-tier-node.js-application.git'
            }
        }
        stage('Build Docker Image') {
            steps {
                sh 'docker build -t node-crud-app:latest .'
            }
        }
        stage('Deploy with Docker Compose') {
            steps {
                // Stop existing containers if they are running
                sh 'docker compose down || true'
                // Start the application, rebuilding the Node.js image
                sh 'docker compose up -d --build'
            }
        }
    }
}
