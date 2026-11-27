$ErrorActionPreference = 'Stop'
$skillRoot = Split-Path $PSScriptRoot
$runtime = if ($env:HANREAD_RUNTIME_DIR) { $env:HANREAD_RUNTIME_DIR } else { Join-Path (Split-Path $skillRoot) 'runtime' }
try { $null = Invoke-RestMethod 'http://127.0.0.1:11436/health' -TimeoutSec 2; Write-Host 'Local model ready.'; exit 0 } catch { if ($_.Exception.Response.StatusCode.value__ -eq 503) { Write-Host 'Local model loading.'; exit 0 } }
$config = Get-Content (Join-Path $runtime 'model-config.json') -Raw | ConvertFrom-Json
$model = Join-Path $runtime $config.file
$engine = Join-Path $runtime 'ollama/lib/ollama/llama-server.exe'
$template = Join-Path (Split-Path $runtime) 'reading-chat.jinja'
foreach ($item in @($model,$engine,$template)) { if (-not (Test-Path -LiteralPath $item)) { throw "Missing: $item" } }
$state = Join-Path $skillRoot '.runtime'
New-Item -ItemType Directory -Path $state -Force | Out-Null
$previousKey = $env:LLAMA_API_KEY
try {
  $env:LLAMA_API_KEY = (Get-Content (Join-Path $runtime 'model-api-key.txt') -Raw).Trim()
  $arguments = @('-m',('"'+$model+'"'),'--host','127.0.0.1','--port','11436','--alias',$config.name,'--ctx-size','8192','--parallel','1','--threads','4','--threads-batch','8','--gpu-layers','0','--chat-template-file',('"'+$template+'"'),'--reasoning','off','--no-webui')
  $process = Start-Process -FilePath $engine -ArgumentList $arguments -WorkingDirectory (Split-Path $engine) -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $state 'model-out.log') -RedirectStandardError (Join-Path $state 'model-error.log')
  @{id=$process.Id;name=$process.ProcessName;started=$process.StartTime.ToUniversalTime().Ticks.ToString()} | ConvertTo-Json | Set-Content (Join-Path $state 'model.pid')
} finally { $env:LLAMA_API_KEY = $previousKey }
for ($attempt=0; $attempt -lt 40; $attempt++) {
  Start-Sleep -Milliseconds 500
  try { $null = Invoke-RestMethod 'http://127.0.0.1:11436/health' -TimeoutSec 1; Write-Host 'Local model ready.'; exit 0 } catch {}
}
throw 'Model not ready yet. Check .runtime/model-error.log.'
