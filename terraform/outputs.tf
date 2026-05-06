output "instance_public_ip" {
  description = "Public IP of the DevOps Panel EC2 instance"
  value       = aws_instance.devops_panel.public_ip
}

output "instance_id" {
  description = "Instance ID"
  value       = aws_instance.devops_panel.id
}

output "panel_url" {
  description = "URL to access the DevOps Control Panel"
  value       = "http://${aws_instance.devops_panel.public_ip}:3000"
}
