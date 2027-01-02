$bytes = [System.IO.File]::ReadAllBytes('c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx')
Write-Host "Last 10 bytes:"
$bytes[-10..-1] | ForEach-Object { '{0:X2}' -f $_ }
Write-Host "File length: " $bytes.Length
$lines = Get-Content 'c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx'
Write-Host "Line count: " $lines.Count