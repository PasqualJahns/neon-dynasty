$content = [System.IO.File]::ReadAllText('c:/Users/pasqu/OneDrive/Dokumente/neon-dynasty/src/App.jsx')
$openBrace = ($content -split '{').Count - 1
$closeBrace = ($content -split '}').Count - 1
$openParen = ($content -split '\(').Count - 1
$closeParen = ($content -split '\)').Count - 1
$openBracket = ($content -split '\[').Count - 1
$closeBracket = ($content -split '\]').Count - 1
Write-Host "Braces: open=$openBrace close=$closeBrace diff=$($openBrace - $closeBrace)"
Write-Host "Parens: open=$openParen close=$closeParen diff=$($openParen - $closeParen)"
Write-Host "Brackets: open=$openBracket close=$closeBracket diff=$($openBracket - $closeBracket)"