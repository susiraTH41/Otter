# สร้าง Otter.exe ด้วยคอมไพเลอร์ที่มากับ Windows
$fw = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319"; $here = $PSScriptRoot
$o = @('/nologo','/target:winexe','/optimize+','/codepage:65001',"/out:`"$(Split-Path $here)\Otter.exe`"","/lib:`"$fw`",`"$fw\WPF`"",'/r:PresentationCore.dll,PresentationFramework.dll,WindowsBase.dll,System.Xaml.dll,System.dll,System.Core.dll')
$o += Get-ChildItem "$here\frames\*.jpg" | ForEach-Object { "/resource:`"$($_.FullName)`",$($_.Name)" }
$o += "`"$here\Otter.cs`""
$rsp = Join-Path $here 'build.rsp'; [IO.File]::WriteAllLines($rsp, $o)
& "$fw\csc.exe" /noconfig "@$rsp"; $code = $LASTEXITCODE; Remove-Item $rsp; exit $code
