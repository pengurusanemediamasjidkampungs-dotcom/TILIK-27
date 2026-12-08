#requires -version 5.1
<#
  TILIK 27 - pengurus pelayan setempat
  - Hanya 127.0.0.1:8080 (lalai)
  - Hanya mengurus proses milik folder projek ini
  - Guna Python standard library (http.server); tiada pakej luar
  - Untuk diagnostik: -Port lain dan -NoBrowser (run.bat sentiasa 8080)
#>
[CmdletBinding()]
param(
  [ValidateSet('start', 'stop', 'status')]
  [string]$Action = 'status',
  [int]$Port = 8080,
  [switch]$NoBrowser
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$Bind   = '127.0.0.1'
$Root   = Split-Path -Parent $PSScriptRoot
$Url    = 'http://{0}:{1}/' -f $Bind, $Port
$Marker = 'http.server'

function Get-PortOwner {
  # Gabung dua sumber: Get-NetTCPConnection kadangkala hanya melaporkan
  # satu pendengar apabila beberapa proses berkongsi port yang sama.
  $owners = New-Object 'System.Collections.Generic.List[int]'
  try {
    $conns = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction Stop
    foreach ($c in $conns) {
      if ($null -ne $c.OwningProcess -and $c.OwningProcess -gt 0) {
        $owners.Add([int]$c.OwningProcess)
      }
    }
  }
  catch {
    # cmdlet tiada pada sistem lama; netstat di bawah masih digunakan
  }
  $rows = @(& netstat -ano | Select-String -Pattern (':' + $Port + '\s'))
  foreach ($row in $rows) {
    $line = $row.ToString().Trim()
    if ($line -match 'LISTENING') {
      $parts = $line -split '\s+'
      $last = $parts[$parts.Length - 1]
      if ($last -match '^\d+$') { $owners.Add([int]$last) }
    }
  }
  return ($owners | Sort-Object -Unique)
}

function Get-ProcessRecord([int]$ProcessId) {
  try {
    return Get-CimInstance Win32_Process -Filter ('ProcessId=' + $ProcessId) -ErrorAction Stop
  }
  catch {
    return $null
  }
}

function Test-Owned($record) {
  if ($null -eq $record) { return $false }
  if ([string]::IsNullOrWhiteSpace($record.CommandLine)) { return $false }
  return ($record.CommandLine.Contains($Root) -and $record.CommandLine.Contains($Marker))
}

function Get-OwnedServer {
  $list = @()
  $all = @(Get-CimInstance Win32_Process -Filter "Name='python.exe' OR Name='pythonw.exe'" -ErrorAction SilentlyContinue)
  foreach ($p in $all) {
    if (Test-Owned $p) { $list += $p }
  }
  return $list
}

function Format-Record($record) {
  if ($null -eq $record) { return 'proses tidak diketahui' }
  if ([string]::IsNullOrWhiteSpace($record.CommandLine)) { return $record.Name }
  return ($record.Name + ': ' + $record.CommandLine)
}

function Find-Python {
  $options = @(
    @{ File = 'py';     Prefix = @('-3') },
    @{ File = 'python'; Prefix = @() }
  )
  foreach ($opt in $options) {
    if (-not (Get-Command $opt.File -ErrorAction SilentlyContinue)) { continue }
    $callArgs = @()
    $callArgs += $opt.Prefix
    $callArgs += @('-c', 'import sys;print(sys.version_info[0]*100+sys.version_info[1])')
    try {
      $out = & $opt.File @callArgs 2>$null
      if ($LASTEXITCODE -eq 0 -and $out) {
        $ver = 0
        [void][int]::TryParse(([string]($out | Select-Object -First 1)).Trim(), [ref]$ver)
        if ($ver -ge 309) { return $opt }
      }
    }
    catch {
      continue
    }
  }
  return $null
}

function Start-Server {
  $owners = @(Get-PortOwner)
  if ($owners.Count -gt 0) {
    $foreign = @()
    foreach ($procId in $owners) {
      if (-not (Test-Owned (Get-ProcessRecord $procId))) { $foreign += $procId }
    }
    if ($foreign.Count -gt 0) {
      Write-Host ('[RALAT] Port ' + $Port + ' sedang digunakan oleh aplikasi lain:') -ForegroundColor Red
      foreach ($procId in $foreign) {
        Write-Host ('  PID ' + $procId + '  ' + (Format-Record (Get-ProcessRecord $procId)))
      }
      Write-Host 'Tutup aplikasi itu, kemudian jalankan run.bat semula.'
      Write-Host 'Proses itu TIDAK dihentikan secara automatik.'
      return 2
    }
    Write-Host ('Pelayan TILIK 27 sudah berjalan: ' + $Url)
    if (-not $NoBrowser) { Start-Process $Url | Out-Null }
    return 0
  }

  $py = Find-Python
  if ($null -eq $py) {
    Write-Host '[RALAT] Python 3.9 atau lebih baharu tidak dijumpai.' -ForegroundColor Red
    Write-Host 'Pasang Python, kemudian jalankan run.bat semula.'
    return 1
  }

  $launchArgs = @()
  $launchArgs += $py.Prefix
  $launchArgs += @('-m', $Marker, [string]$Port, '--bind', $Bind, '--directory', ('"' + $Root + '"'))
  Write-Host ('Memulakan pelayan pada ' + $Url + ' ...')
  $proc = Start-Process -FilePath $py.File -ArgumentList $launchArgs -WorkingDirectory $Root -WindowStyle Minimized -PassThru

  $ready = $false
  $until = (Get-Date).AddSeconds(15)
  while ((Get-Date) -lt $until) {
    if ($proc.HasExited) { break }
    try {
      $client = New-Object Net.Sockets.TcpClient
      $client.Connect($Bind, $Port)
      $client.Close()
      $ready = $true
      break
    }
    catch {
      Start-Sleep -Milliseconds 300
    }
  }

  if (-not $ready) {
    Write-Host '[RALAT] Pelayan tidak sedia dalam 15 saat.' -ForegroundColor Red
    Write-Host 'Semak sama ada Python berfungsi: py -3 --version'
    return 1
  }

  $owned = $false
  foreach ($procId in @(Get-PortOwner)) {
    if (Test-Owned (Get-ProcessRecord $procId)) { $owned = $true }
  }
  if (-not $owned) {
    Write-Host '[RALAT] Port didengar oleh proses lain, bukan TILIK 27.' -ForegroundColor Red
    return 2
  }

  Write-Host ('Pelayan sedia: ' + $Url)
  if (-not $NoBrowser) { Start-Process $Url | Out-Null }
  return 0
}

function Stop-Server {
  $servers = @(Get-OwnedServer)
  if ($servers.Count -eq 0) {
    Write-Host 'Tiada pelayan TILIK 27 yang berjalan.'
  }
  else {
    foreach ($s in $servers) {
      try {
        Stop-Process -Id $s.ProcessId -Force -ErrorAction Stop
        Write-Host ('Dihentikan PID ' + $s.ProcessId)
      }
      catch {
        Write-Host ('[RALAT] Gagal menghentikan PID ' + $s.ProcessId + ': ' + $_.Exception.Message) -ForegroundColor Red
        return 1
      }
    }
    Start-Sleep -Milliseconds 700
  }

  $left = @(Get-PortOwner)
  if ($left.Count -eq 0) {
    Write-Host ('Port ' + $Port + ' kini bebas.')
    return 0
  }
  Write-Host ('Port ' + $Port + ' masih digunakan (bukan TILIK 27, tidak dihentikan):')
  foreach ($procId in $left) {
    Write-Host ('  PID ' + $procId + '  ' + (Format-Record (Get-ProcessRecord $procId)))
  }
  return 0
}

function Show-Status {
  $owners = @(Get-PortOwner)
  if ($owners.Count -eq 0) {
    Write-Host ('Port ' + $Port + ' bebas. Pelayan TILIK 27 tidak berjalan.')
    return 0
  }
  foreach ($procId in $owners) {
    $rec = Get-ProcessRecord $procId
    $tag = 'proses lain'
    if (Test-Owned $rec) { $tag = 'TILIK 27' }
    Write-Host ('PID ' + $procId + ' [' + $tag + '] ' + (Format-Record $rec))
  }
  return 0
}

switch ($Action) {
  'start'  { exit (Start-Server) }
  'stop'   { exit (Stop-Server) }
  'status' { exit (Show-Status) }
}
