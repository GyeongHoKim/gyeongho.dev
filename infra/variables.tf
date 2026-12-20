variable "site_domain" {
  description = "Apex domain managed in Cloudflare."
  type        = string
  default     = "gyeongho.dev"
}

variable "vercel_dns_target" {
  description = "Project-specific CNAME target Vercel gives for the apex and www. Cloudflare flattens the apex CNAME."
  type        = string
  default     = "c217b707796e4ccd.vercel-dns-017.com"
}
