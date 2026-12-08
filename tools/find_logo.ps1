$dir = "C:\Users\user\AppData\Roaming\Kiro\User\globalStorage\kiro.kiroagent\640a5d9a408c0345b65d3739dedda5b8\414d1636299d2b9e4ce7e17fb11f63e9"
$files = Get-ChildItem $dir | Where-Object { $_.LastWriteTime -gt (Get-Date).AddHours(-3) } | Sort-Object Length -Descending

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
    if ($content -match 'data:image|base64.*jpeg|base64.*png|imageUrl|image_url') {
        Write-Host "FOUND in: $($file.Name) ($($file.Length) bytes)"
        break
    }
}
Write-Host "Done checking $($files.Count) files"
