terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = ">= 4.15.0"
    }
  }
}

provider "google" {
  project = var.gcp_project_id
  region  = var.gcp_region
}

variable "gcp_project_id" {
  description = "The Google Cloud project ID."
}

variable "gcp_region" {
  description = "The Google Cloud region for deployment."
  default     = "us-west1"
}

resource "google_secret_manager_secret" "db_password" {
  secret_id = "db-password"
  replication {
    automatic = true
  }
}

resource "google_secret_manager_secret_version" "db_password_version" {
  secret      = google_secret_manager_secret.db_password.id
  secret_data = "a-very-secure-password-placeholder"
}

resource "google_cloud_run_service" "linkz_core_service" {
  name     = "linkz-core-service"
  location = var.gcp_region

  template {
    spec {
      containers {
        image = "us-west1-docker.pkg.dev/${var.gcp_project_id}/linkz-registry/linkz-core-service:latest"
        ports {
          container_port = 8000
        }
        env {
          name  = "DB_PASSWORD_SECRET_NAME"
          value = google_secret_manager_secret_version.db_password_version.id
        }
      }
      service_account_name = google_service_account.app_identity.email
    }
    metadata {
      annotations = {
        "autoscaling.knative.dev/minScale" = "0"
        "autoscaling.knative.dev/maxScale" = "5"
      }
    }
  }
}

resource "google_sql_database_instance" "linkz_postgresql_db" {
  name             = "linkz-postgresql-db"
  database_version = "POSTGRES_14"
  region           = var.gcp_region
  settings {
    tier              = "db-g1-small"
    availability_type = "REGIONAL"
  }
  deletion_protection = false
}

resource "google_storage_bucket" "linkz_multimodal_data_bucket" {
  name     = "linkz-multimodal-data-bucket-${var.gcp_project_id}"
  location = "US"
}

resource "google_pubsub_topic" "linkz_event_bus" {
  name = "linkz-event-bus"
}

resource "google_service_account" "app_identity" {
  account_id   = "linkz-core-service-identity"
  display_name = "LinkZ Core Service Identity"
}

resource "google_secret_manager_secret_iam_member" "secret_accessor" {
  project   = google_secret_manager_secret.db_password.project
  secret_id = google_secret_manager_secret.db_password.secret_id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.app_identity.email}"
}
