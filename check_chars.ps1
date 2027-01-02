$bytes = [System.IO.File]::ReadAllBytes('c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/components/submenus/HabitationMenu.tsx')
$text = [System.Text.Encoding]::UTF8.GetString($bytes)
$lines = $text.Split("`n")
$line39 = $lines[38]
Write-Host "LINE 39: [$line39]"
Write-Host "LENGTH: $($line39.Length)"
for ($i=0; $i -lt $line39.Length; $i++) {
    $c = $line39[$i]
    $b = [int][char]$c
    if ($b -eq 96) { Write-Host "BACKTICK at pos $i" }
    if ($b -lt 32 -or $b -gt 126) { Write-Host "UNUSUAL at pos $i: byte=$b" }
}