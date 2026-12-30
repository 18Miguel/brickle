param([string]$Match)
Add-Type @"
using System; using System.Text; using System.Collections.Generic; using System.Runtime.InteropServices;
public class W { delegate bool P(IntPtr h, IntPtr l);
[DllImport("user32.dll")] static extern bool EnumWindows(P p, IntPtr l);
[DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
[DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
[DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
[DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
[DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
[DllImport("user32.dll")] public static extern uint GetClipboardSequenceNumber();
public static List<IntPtr> Dialogs(){ var r=new List<IntPtr>(); EnumWindows((h,l)=>{ var s=new StringBuilder(99); GetClassName(h,s,99); if(s.ToString()=="#32770"&&IsWindowVisible(h)) r.Add(h); return true; }, IntPtr.Zero); return r; }
public static string Title(IntPtr h){ var s=new StringBuilder(200); GetWindowText(h,s,200); return s.ToString(); } }
"@
if ($Match -eq 'clipboard') { [W]::GetClipboardSequenceNumber(); exit }
$end = (Get-Date).AddSeconds(12)
while ((Get-Date) -lt $end) {
  foreach ($h in [W]::Dialogs()) {
    [uint32]$id = 0; [void][W]::GetWindowThreadProcessId($h, [ref]$id)
    $path = (Get-Process -Id $id -ErrorAction SilentlyContinue).Path
    if ($path -and $path.Contains('file-field-prototype') -and $path.Contains($Match)) {
      Start-Sleep -Milliseconds 600
      $t = [W]::Title($h); [void][W]::PostMessage($h, 0x111, [IntPtr]2, [IntPtr]0); "closed '$t'"; exit
    }
  }
  Start-Sleep -Milliseconds 150
}
'no dialog found'
