
resource "cloudflare_workers_domain" "foodie" {
  account_id = data.cloudflare_accounts.main.accounts[0].id
  hostname   = var.domain_name
  service    = var.worker_name
  zone_id    = data.cloudflare_zone.kye_dev.id
}
