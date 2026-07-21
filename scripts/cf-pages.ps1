<#
.SYNOPSIS
  Cloudflare Pages — list projects, trigger a deployment, inspect latest deployment.
.DESCRIPTION
  Reads CF_API_TOKEN / CF_ACCOUNT_ID from .env (located one level above this script).
  Usage:
    pwsh .\scripts\cf-pages.ps1 list
    pwsh .\scripts\cf-pages.ps1 deploy  -Project classic-nim
    pwsh .\scripts\cf-pages.ps1 status  -Project classic-nim
    pwsh .\scripts\cf-pages.ps1 create  -Project classic-nim -Repo changgengan-design/ClassicNim -Branch main -OutputDir outputs
#>

param(
  [Parameter(Mandatory=$true)][ValidateSet('list','deploy','status','create')]$Action,
  [string]$Project = 'classic-nim',
  [string]$Repo    = 'changgengan-design/ClassicNim',
  [string]$Branch  = 'main',
  [string]$OutputDir = 'outputs'
)

$ErrorActionPreference = 'Stop'

# Load .env from repo root (parent of scripts/)
$repoRoot = Split-Path -Parent $PSScriptRoot
$envFile  = Join-Path $repoRoot '.env'
if (-not (Test-Path $envFile)) { throw ".env not found at $envFile" }
Get-Content $envFile | ForEach-Object {
  if ($_ -match '^\s*#' -or $_ -match '^\s*$') { return }
  $k, $v = $_ -split '=', 2
  Set-Item -Path ("Env:$k") -Value $v.Trim()
}

$headers = @{ Authorization = "Bearer $env:CF_API_TOKEN"; 'Content-Type' = 'application/json' }
$base    = "https://api.cloudflare.com/client/v4/accounts/$env:CF_ACCOUNT_ID/pages/projects"

switch ($Action) {
  'list' {
    $r = Invoke-RestMethod "$base" -Headers $headers -Method GET
    $r.result | Format-Table name, subdomain, production_branch, source, latest_deployment | AutoSize
  }
  'deploy' {
    $r = Invoke-RestMethod "$base/$Project/deployments" -Headers $headers -Method POST
    $r.result | Format-List id, url, environment, created_on, latest_stage
  }
  'status' {
    $r = Invoke-RestMethod "$base/$Project/deployments?per_page=1" -Headers $headers -Method GET
    $r.result | Format-List id, url, environment, created_on, latest_stage
  }
  'create' {
    # Native GitHub integration project create.
    # REQUIRES: you have already completed Dashboard OAuth once for this GitHub user/repo.
    $body = @{
      name             = $Project
      production_branch = $Branch
      source = @{
        type = 'github'
        config = @{
          owner                         = ($Repo -split '/')[0]
          repo_name                     = ($Repo -split '/')[1]
          production_branch             = $Branch
          deployments_enabled           = $true
          production_deployment_enabled = $true
          preview_deployment_setting    = 'all'
        }
      }
      build_config = @{
        build_command   = ''
        build_output_dir = $OutputDir
        root_dir        = ''
      }
    } | ConvertTo-Json -Depth 6
    $r = Invoke-RestMethod "$base" -Headers $headers -Method POST -Body $body
    $r | ConvertTo-Json -Depth 6
  }
}
