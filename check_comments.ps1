$content = [System.IO.File]::ReadAllText('c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx')
$openComment = ($content -split '/\*').Count - 1
$closeComment = ($content -split '\*/').Count - 1
Write-Host "Block comment open: $openComment, close: $closeComment, diff: $($openComment - $closeComment)"
$lineComment = ($content -split '//').Count - 1
Write-Host "Line comment markers: $lineComment"