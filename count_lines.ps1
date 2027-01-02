$bytes = [System.IO.File]::ReadAllBytes('c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx')
$crlfCount = 0
for ($i = 0; $i -lt $bytes.Length - 1; $i++) {
    if ($bytes[$i] -eq 0x0D -and $bytes[$i+1] -eq 0x0A) {
        $crlfCount++
        $i++
    }
}
Write-Host "CRLF count: $crlfCount"
Write-Host "File bytes: $($bytes.Length)"
# Check if file ends with CRLF
$last = $bytes[$bytes.Length - 1]
$secondLast = $bytes[$bytes.Length - 2]
Write-Host "Last byte: 0x{0:X2}" -f $last
Write-Host "Second to last: 0x{0:X2}" -f $secondLast