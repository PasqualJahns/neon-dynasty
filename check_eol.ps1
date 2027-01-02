$bytes = [System.IO.File]::ReadAllBytes('c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx')
$crlf = 0; $lf = 0; $cr = 0
for ($i = 0; $i -lt $bytes.Length - 1; $i++) {
    if ($bytes[$i] -eq 0x0D -and $bytes[$i+1] -eq 0x0A) { $crlf++; $i++ }
    elseif ($bytes[$i] -eq 0x0A) { $lf++ }
    elseif ($bytes[$i] -eq 0x0D) { $cr++ }
}
Write-Host "CRLF: $crlf, LF: $lf, CR: $cr"