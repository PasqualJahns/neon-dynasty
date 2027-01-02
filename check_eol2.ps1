$bytes = [System.IO.File]::ReadAllBytes('c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx')
$unusual = New-Object System.Collections.Generic.List[string]
for ($i = 0; $i -lt $bytes.Length; $i++) {
    $b = $bytes[$i]
    # Check for control characters that aren't \r (0x0D) or \n (0x0A)
    if ($b -lt 0x20 -and $b -ne 0x0D -and $b -ne 0x0A -and $b -ne 0x09) {
        # Count line number
        $lineNum = 1
        for ($j = 0; $j -lt $i; $j++) {
            if ($bytes[$j] -eq 0x0A) { $lineNum++ }
        }
        $unusual.Add("Byte $i (Line $lineNum): 0x{0:X2}" -f $b)
    }
}
if ($unusual.Count -eq 0) {
    Write-Host "No unusual control characters found"
} else {
    Write-Host "Found $($unusual.Count) unusual characters:"
    $unusual | ForEach-Object { Write-Host $_ }
}