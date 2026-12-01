Add-Type -AssemblyName System.Drawing
$src = @"
using System;
using System.Text;
using System.Collections.Generic;
using System.Runtime.InteropServices;
public class WinIconProbe {
  public delegate bool EnumProc(IntPtr hWnd, IntPtr lParam);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc cb, IntPtr lParam);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr hWnd, StringBuilder text, int max);
  [DllImport("user32.dll")] public static extern IntPtr SendMessageTimeout(IntPtr hWnd, uint msg, IntPtr wParam, IntPtr lParam, uint flags, uint timeout, out IntPtr result);
  [DllImport("user32.dll")] public static extern bool DestroyIcon(IntPtr h);
  public static List<string> Titles = new List<string>();
  public static IntPtr Found = IntPtr.Zero;
  public static string Match;
  public static bool Callback(IntPtr hWnd, IntPtr lParam) {
    var sb = new StringBuilder(512);
    GetWindowText(hWnd, sb, 512);
    var t = sb.ToString();
    if (t.Length > 0) Titles.Add(t);
    if (Match != null && t == Match) Found = hWnd;
    return true;
  }
}
"@
Add-Type -TypeDefinition $src
$title = $args[0]
$out = $args[1]
[WinIconProbe]::Match = $title
[void][WinIconProbe]::EnumWindows([WinIconProbe+EnumProc]{ param($h, $l) [WinIconProbe]::Callback($h, $l) }, [IntPtr]::Zero)
if ([WinIconProbe]::Found -eq [IntPtr]::Zero) {
  Write-Output "WINDOW NOT FOUND: $title"
  Write-Output ("TITLES: " + (($WinIconProbe::Titles | Where-Object { $_ -match 'StoryCreator|Electron' }) -join ' | '))
  exit 1
}
$hwnd = [WinIconProbe]::Found
Write-Output ("window=0x{0:x}" -f [int64]$hwnd)
foreach ($kind in @{ name = 'big'; value = 1 }, @{ name = 'small'; value = 0 }) {
  $h = [IntPtr]::Zero
  [void][WinIconProbe]::SendMessageTimeout($hwnd, 0x007F, [IntPtr]$kind.value, [IntPtr]::Zero, 2, 2000, [ref]$h)
  if ($h -eq [IntPtr]::Zero) { Write-Output "$($kind.name) : MISSING"; continue }
  $icon = [System.Drawing.Icon]::FromHandle($h)
  $bmp = $icon.ToBitmap()
  $path = Join-Path $out "window-icon-$($kind.name).png"
  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  Write-Output ("{0} : {1}x{2} -> {3}" -f $kind.name, $bmp.Width, $bmp.Height, $path)
  $bmp.Dispose(); $icon.Dispose()
}
