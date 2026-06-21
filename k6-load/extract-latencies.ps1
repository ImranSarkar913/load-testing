param(
  [string]$Input  = 'results.json',
  [string]$Output = 'latencies.json'
)

if (-not (Test-Path $Input)) {
  Write-Error "Input file '$Input' not found. Run: k6 run --out json=$Input load-test.js"
  exit 1
}

$samples = @{
  http_req_duration = [System.Collections.Generic.List[double]]::new()
  list_latency      = [System.Collections.Generic.List[double]]::new()
  detail_latency    = [System.Collections.Generic.List[double]]::new()
}

Get-Content $Input -ReadCount 1000 | ForEach-Object {
  foreach ($line in $_) {
    if ([string]::IsNullOrWhiteSpace($line)) { continue }
    try { $obj = $line | ConvertFrom-Json } catch { continue }
    if ($obj.type -ne 'Point') { continue }
    if ($samples.ContainsKey($obj.metric)) {
      $samples[$obj.metric].Add([double]$obj.data.value)
    }
  }
}

$result = [ordered]@{}
foreach ($metric in $samples.Keys) {
  $values = $samples[$metric]
  if ($values.Count -eq 0) {
    $result[$metric] = @{ count = 0; values = @() }
    continue
  }
  $sorted = $values | Sort-Object
  $result[$metric] = [ordered]@{
    count  = $values.Count
    min    = [math]::Round($sorted[0], 2)
    max    = [math]::Round($sorted[-1], 2)
    avg    = [math]::Round(($values | Measure-Object -Average).Average, 2)
    p95    = [math]::Round($sorted[[math]::Floor($sorted.Count * 0.95)], 2)
    p99    = [math]::Round($sorted[[math]::Floor($sorted.Count * 0.99)], 2)
    values = $values
  }
}

$result | ConvertTo-Json -Depth 5 | Out-File -FilePath $Output -Encoding utf8

Write-Output "Wrote $Output"
foreach ($metric in $result.Keys) {
  $m = $result[$metric]
  if ($m.count -gt 0) {
    Write-Output ("  {0,-18} n={1,-6} min={2,-7} avg={3,-7} p95={4,-7} p99={5,-7} max={6}" -f $metric, $m.count, $m.min, $m.avg, $m.p95, $m.p99, $m.max)
  }
}