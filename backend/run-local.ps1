$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

$randomBytes = New-Object byte[] 32
$randomGenerator = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$randomGenerator.GetBytes($randomBytes)
$randomGenerator.Dispose()
$env:JWT_SECRET_KEY = [Convert]::ToBase64String($randomBytes)
if (-not $env:JWT_TOKEN_EXPIRATION_MS) {
    $env:JWT_TOKEN_EXPIRATION_MS = "36000000"
}

$maven = Get-Command mvn.cmd -ErrorAction SilentlyContinue
if ($maven) {
    & $maven.Source spring-boot:run
} else {
    & .\mvnw.cmd spring-boot:run
}
