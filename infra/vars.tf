#-------------------------------------------
# Required variables (do not add defaults here!)
#-------------------------------------------

#-------------------------------------------
# Configurable variables
#-------------------------------------------
variable "cloudflare_account_name" {
  default = "tim@kye.dev"
}

variable "zone_name" {
  default = "kye.dev"
}

variable "domain_name" {
  default = "foodie.kye.dev"
}

variable "worker_name" {
  default = "foodie"
}
