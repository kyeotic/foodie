
terraform {
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 4.0"
    }
  }
  required_version = ">= 1.0.0"
}

provider "cloudflare" {
  # Reads CLOUDFLARE_API_TOKEN from environment
}

data "cloudflare_accounts" "main" {
  name = var.cloudflare_account_name
}

data "cloudflare_zone" "kye_dev" {
  account_id = data.cloudflare_accounts.main.accounts[0].id
  name       = var.zone_name
}
