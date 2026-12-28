// นากทะเลบนเดสก์ท็อป: เล่นเฟรมที่เรนเดอร์จากโมเดล 3D ในหน้าต่างโปร่งใส (WPF / .NET Framework ที่มากับ Windows)
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Interop;
using System.Windows.Media;
using System.Windows.Media.Animation;
using System.Windows.Media.Imaging;
using System.Windows.Threading;
using Microsoft.Win32;

[assembly: AssemblyTitle("Sea otter")]
[assembly: AssemblyVersion("1.0.0.0")]

class Clip {
    public string Name; public double Seconds; public int Count;
    public Clip(string n, int c, double s) { Name = n; Count = c; Seconds = s; }
}

class Layer {
    public Clip Clip; public Stopwatch Clock = Stopwatch.StartNew(); public int Shown = -1;
    public WriteableBitmap Bitmap = new WriteableBitmap(OtterWindow.FW, OtterWindow.FH, 96, 96, PixelFormats.Pbgra32, null);
    public Image View = new Image { Stretch = Stretch.Uniform };
    public Layer(Clip c) { Clip = c; View.Source = Bitmap; RenderOptions.SetBitmapScalingMode(View, BitmapScalingMode.HighQuality); }
}

class OtterWindow : Window {
    public const int FW = 660, FH = 480;
    const string RunKey = @"Software\Microsoft\Windows\CurrentVersion\Run", RunName = "SeaOtterDesktop";
    static readonly Dictionary<string, Clip> Clips = new Dictionary<string, Clip> {
        {"Idle", new Clip("Idle", 75, 6)}, {"Swim", new Clip("Swim", 30, 1.2)}, {"Juggle", new Clip("Juggle", 90, 3.6)},
        {"Wave", new Clip("Wave", 70, 2.8)}, {"RubFace", new Clip("RubFace", 90, 3.6)}, {"Roll", new Clip("Roll", 60, 2.4)} };
    static readonly string[][] Actions = { new[]{"Juggle","โยนหิน"}, new[]{"Wave","โบกมือ"}, new[]{"RubFace","ถูแก้ม"}, new[]{"Swim","ว่ายน้ำ"}, new[]{"Roll","กลิ้งตัว"} };

    readonly Grid root = new Grid();
    readonly byte[] src = new byte[FW * FH * 2 * 4], dst = new byte[FW * FH * 4];
    readonly Random dice = new Random();
    readonly string ini = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "otter.ini");
    Layer now; bool swim, onTop = true, auto = true, dragged; int size = 360; DateTime nextAuto;
    DateTime swimEnd = DateTime.MaxValue; bool twice; DispatcherTimer single;
    Point grab; bool down; double startLeft, startTop;

    [StructLayout(LayoutKind.Sequential)] struct POINT { public int X, Y; }
    [DllImport("user32.dll")] static extern bool GetCursorPos(out POINT p);
    [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr h, int i);
    [DllImport("user32.dll")] static extern int SetWindowLong(IntPtr h, int i, int v);

    OtterWindow() {
        Title = "นากทะเล"; WindowStyle = WindowStyle.None; AllowsTransparency = true; Background = Brushes.Transparent;
        ShowInTaskbar = false; ShowActivated = false; ResizeMode = ResizeMode.NoResize; Content = root; Cursor = Cursors.Hand;
        double x = double.NaN, y = double.NaN;
        try { foreach (string l in File.ReadAllLines(ini)) { string[] k = l.Split('='); if (k.Length != 2) continue; double v; if (!double.TryParse(k[1], NumberStyles.Float, CultureInfo.InvariantCulture, out v)) continue;
            if (k[0] == "x") x = v; else if (k[0] == "y") y = v; else if (k[0] == "size") size = Math.Max(200, Math.Min(700, (int)v)); else if (k[0] == "top") onTop = v != 0; else if (k[0] == "auto") auto = v != 0; } } catch (IOException) { } catch (UnauthorizedAccessException) { }
        Topmost = onTop; Resize(size);
        Rect area = SystemParameters.WorkArea;
        Left = double.IsNaN(x) ? area.Right - Width - 24 : x; Top = double.IsNaN(y) ? area.Bottom - Height - 12 : y; KeepOnScreen();
        Show(Clips["Idle"], false); Later();
        DispatcherTimer timer = new DispatcherTimer(DispatcherPriority.Render) { Interval = TimeSpan.FromMilliseconds(20) };
        timer.Tick += delegate { Tick(); }; timer.Start();
        single = new DispatcherTimer { Interval = TimeSpan.FromMilliseconds(280) }; // รอดูก่อนว่าเป็นดับเบิลคลิกไหม
        single.Tick += delegate { single.Stop(); Play("Juggle"); };
        ContextMenuOpening += delegate { ContextMenu = Menu(); }; ContextMenu = Menu();
        SourceInitialized += delegate { IntPtr h = new WindowInteropHelper(this).Handle; SetWindowLong(h, -20, GetWindowLong(h, -20) | 0x80); }; // ไม่โผล่ใน Alt+Tab
        SystemEvents.DisplaySettingsChanged += delegate { Dispatcher.BeginInvoke(new Action(KeepOnScreen)); };
        Closed += delegate { Save(); };
    }

    void Resize(int w) { size = w; Width = w; Height = w * (double)FH / FW; }
    void KeepOnScreen() {
        Left = Math.Max(SystemParameters.VirtualScreenLeft - Width / 2, Math.Min(Left, SystemParameters.VirtualScreenLeft + SystemParameters.VirtualScreenWidth - Width / 2));
        Top = Math.Max(SystemParameters.VirtualScreenTop - Height / 2, Math.Min(Top, SystemParameters.VirtualScreenTop + SystemParameters.VirtualScreenHeight - Height / 2));
    }
    void Save() {
        try { File.WriteAllText(ini, string.Format(CultureInfo.InvariantCulture, "x={0}\r\ny={1}\r\nsize={2}\r\ntop={3}\r\nauto={4}\r\n", Left, Top, size, onTop ? 1 : 0, auto ? 1 : 0)); } catch (IOException) { } catch (UnauthorizedAccessException) { }
    }
    void Later() { nextAuto = DateTime.Now.AddSeconds(dice.Next(45, 120)); }

    // ---------- ภาพเคลื่อนไหว ----------
    void Show(Clip c, bool fade) {
        Layer next = new Layer(c), old = now; now = next; Draw(next); root.Children.Add(next.View);
        while (root.Children.Count > 2) root.Children.RemoveAt(0);
        if (!fade || old == null) return;
        next.View.BeginAnimation(OpacityProperty, new DoubleAnimation(0, 1, TimeSpan.FromMilliseconds(180)));
        DoubleAnimation bye = new DoubleAnimation(1, 0, TimeSpan.FromMilliseconds(140)) { BeginTime = TimeSpan.FromMilliseconds(110) };
        bye.Completed += delegate { root.Children.Remove(old.View); }; old.View.BeginAnimation(OpacityProperty, bye);
    }
    void Draw(Layer l) {
        int i = (int)(l.Clock.Elapsed.TotalSeconds / l.Clip.Seconds * l.Clip.Count) % l.Clip.Count; if (i == l.Shown) return; l.Shown = i;
        BitmapSource b;
        using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream(l.Clip.Name + "_" + i.ToString("000") + ".jpg"))
            b = BitmapFrame.Create(s, BitmapCreateOptions.IgnoreColorProfile, BitmapCacheOption.OnLoad);
        if (b.Format != PixelFormats.Bgr32) b = new FormatConvertedBitmap(b, PixelFormats.Bgr32, null, 0);
        b.CopyPixels(src, FW * 4, 0);
        for (int p = 0, q = FW * FH * 4; p < dst.Length; p += 4, q += 4) {
            byte a = src[q]; if (a < 5) a = 0; else if (a > 250) a = 255;
            dst[p] = Math.Min(src[p], a); dst[p + 1] = Math.Min(src[p + 1], a); dst[p + 2] = Math.Min(src[p + 2], a); dst[p + 3] = a;
        }
        l.Bitmap.WritePixels(new Int32Rect(0, 0, FW, FH), dst, FW * 4, 0);
    }
    void Tick() {
        if (swim && DateTime.Now > swimEnd) { swim = false; if (now.Clip.Name == "Swim") { Show(Clips["Idle"], true); return; } }
        bool loop = now.Clip.Name == "Idle" || now.Clip.Name == "Swim";
        if (!loop && now.Clock.Elapsed.TotalSeconds >= now.Clip.Seconds - .04) { Show(Clips[swim ? "Swim" : "Idle"], true); return; }
        if (auto && loop && !down && DateTime.Now > nextAuto) { Later(); string[] pool = { "Juggle", "Wave", "RubFace", "Roll" }; Show(Clips[pool[dice.Next(pool.Length)]], true); return; }
        Draw(now);
    }
    void Play(string n) {
        Later();
        if (n == "Swim") { swim = !swim; swimEnd = DateTime.MaxValue; Show(Clips[swim ? "Swim" : "Idle"], true); }
        else if (now.Clip.Name != n) Show(Clips[n], true);
    }

    // ดับเบิลคลิก: สุ่มท่าที่ไม่ใช่ท่าที่ทำอยู่ (ถ้าได้ว่ายน้ำ จะว่าย 6 วินาที)
    void PlayRandom() {
        List<string> pool = new List<string> { "Wave", "RubFace", "Roll" }; if (!swim) pool.Add("Swim"); pool.Remove(now.Clip.Name);
        string n = pool[dice.Next(pool.Count)]; Play(n); if (n == "Swim") swimEnd = DateTime.Now.AddSeconds(6);
    }

    // ---------- เมาส์ ----------
    Point CursorDip() { POINT p; GetCursorPos(out p); return PresentationSource.FromVisual(this).CompositionTarget.TransformFromDevice.Transform(new Point(p.X, p.Y)); }
    protected override void OnMouseLeftButtonDown(MouseButtonEventArgs e) { single.Stop(); twice = e.ClickCount == 2; down = true; dragged = false; grab = CursorDip(); startLeft = Left; startTop = Top; CaptureMouse(); }
    protected override void OnMouseMove(MouseEventArgs e) {
        if (!down) return; Vector v = CursorDip() - grab; if (!dragged && v.Length < 5) return;
        dragged = true; Left = startLeft + v.X; Top = startTop + v.Y;
    }
    protected override void OnLostMouseCapture(MouseEventArgs e) { down = false; }
    protected override void OnMouseLeftButtonUp(MouseButtonEventArgs e) {
        if (!down) return; bool click = !dragged; down = false; ReleaseMouseCapture();
        if (!click) { KeepOnScreen(); Save(); return; }
        if (twice) PlayRandom(); else single.Start();
    }

    // ---------- เมนูคลิกขวา ----------
    static MenuItem Item(string text, bool on, Action act) { MenuItem m = new MenuItem { Header = text, IsChecked = on }; m.Click += delegate { act(); }; return m; }
    ContextMenu Menu() {
        ContextMenu m = new ContextMenu();
        foreach (string[] a in Actions) { string n = a[0]; m.Items.Add(Item(a[1], n == "Swim" && swim, delegate { Play(n); })); }
        m.Items.Add(new Separator());
        MenuItem sizes = new MenuItem { Header = "ขนาด" }; string[] names = { "เล็ก", "กลาง", "ใหญ่" }; int[] ws = { 240, 360, 520 };
        for (int i = 0; i < 3; i++) { int w = ws[i]; sizes.Items.Add(Item(names[i], size == w, delegate { double r = Left + Width, b = Top + Height; Resize(w); Left = r - Width; Top = b - Height; KeepOnScreen(); Save(); })); }
        m.Items.Add(sizes);
        m.Items.Add(Item("อยู่เหนือหน้าต่างอื่น", onTop, delegate { onTop = !onTop; Topmost = onTop; Save(); }));
        m.Items.Add(Item("ขยับเองเป็นระยะ", auto, delegate { auto = !auto; Later(); Save(); }));
        m.Items.Add(Item("เปิดพร้อม Windows", StartsWithWindows(), ToggleStartup));
        m.Items.Add(new Separator()); m.Items.Add(Item("ปิด", false, Close));
        return m;
    }
    static string Command() { return "\"" + Assembly.GetExecutingAssembly().Location + "\""; }
    static bool StartsWithWindows() { using (RegistryKey k = Registry.CurrentUser.OpenSubKey(RunKey)) return k != null && Command().Equals(k.GetValue(RunName) as string, StringComparison.OrdinalIgnoreCase); }
    static void ToggleStartup() {
        bool on = StartsWithWindows();
        using (RegistryKey k = Registry.CurrentUser.CreateSubKey(RunKey)) { if (on) k.DeleteValue(RunName, false); else k.SetValue(RunName, Command()); }
    }

    [STAThread] static void Main() {
        bool first; using (Mutex one = new Mutex(true, "SeaOtterDesktop.One", out first)) { if (!first) return; new Application().Run(new OtterWindow()); }
    }
}
