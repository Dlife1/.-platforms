# Gresham Protocol

This repository contains the foundational code for the LinkZ IAED platform, also known as the Gresham Protocol.

## Directory Structure

- **.github/workflows/**: Contains the automated CI/CD pipeline using GitHub Actions.
- **backend/**: The core backend service, built with Python and FastAPI.
- **frontend/**: The Next.js placeholder application for the future artist dashboard.
- **infra/**: The Infrastructure as Code (IaC) using Terraform to provision all Google Cloud resources.

This project is automatically built, tested, and deployed via the CI/CD pipeline.

## Service Endpoint

The backend service is deployed to Google Cloud Run. You can access it at the following URL (replace with your actual service URL from the Cloud Console):

`https://linkz-core-service-xxxxxxxxxx-uw.a.run.app`
