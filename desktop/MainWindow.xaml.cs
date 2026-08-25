using System;
using System.IO;
using System.Runtime.InteropServices;
using System.Windows;
using System.Windows.Input;
using System.Windows.Interop;
using Microsoft.Web.WebView2.Core;

namespace FreeWord;

public partial class MainWindow : Window
{
    [DllImport("user32.dll")]
    private static extern bool ReleaseCapture();

    [DllImport("user32.dll")]
    private static extern int SendMessage(IntPtr hWnd, int Msg, int wParam, int lParam);

    [StructLayout(LayoutKind.Sequential)]
    private struct RECT
    {
        public int Left;
        public int Top;
        public int Right;
        public int Bottom;
    }

    [DllImport("user32.dll")]
    private static extern bool GetWindowRect(IntPtr hWnd, out RECT lpRect);

    private const int WM_NCLBUTTONDOWN = 0xA1;
    private const int HTCAPTION = 0x2;
    private const int WM_SYSCOMMAND = 0x0112;
    private const int SC_SIZE = 0xF000;

    private enum ResizeDirection
    {
        Left = 1,
        Right = 2,
        Top = 3,
        TopLeft = 4,
        TopRight = 5,
        Bottom = 6,
        BottomLeft = 7,
        BottomRight = 8
    }

    private string? _initialFilePath = null;

    public MainWindow()
    {
        InitializeComponent();
        WindowStartupLocation = WindowStartupLocation.Manual;

        var args = Environment.GetCommandLineArgs();
        if (args.Length > 1 && File.Exists(args[1]))
        {
            _initialFilePath = Path.GetFullPath(args[1]);
            _isReaderActive = true;

            // Direct launch into reader proportions
            StarterBrandTitle.Visibility = Visibility.Collapsed;
            ContentBorder.Padding = new Thickness(6, 0, 6, 6);
            ContentBorder.Cursor = Cursors.Arrow;

            double targetHeight = Math.Min(SystemParameters.WorkArea.Height - 50, 1020);
            double targetWidth = Math.Round(targetHeight / 1.28);

            Width = targetWidth;
            Height = targetHeight;
            Left = (SystemParameters.WorkArea.Width - Width) / 2;
            Top = (SystemParameters.WorkArea.Height - Height) / 2;
        }
        else
        {
            Left = (SystemParameters.WorkArea.Width - 280) / 2;
            Top = (SystemParameters.WorkArea.Height - 308) / 2;
            _starterLeft = Left;
            _starterTop = Top;
        }

        Loaded += MainWindow_Loaded;
    }

    private void CaptureStarterPosition()
    {
        try
        {
            var helper = new WindowInteropHelper(this);
            if (helper.Handle != IntPtr.Zero && GetWindowRect(helper.Handle, out RECT rect))
            {
                var source = PresentationSource.FromVisual(this);
                double dpiX = source?.CompositionTarget?.TransformToDevice.M11 ?? 1.0;
                double dpiY = source?.CompositionTarget?.TransformToDevice.M22 ?? 1.0;
                if (dpiX > 0 && dpiY > 0)
                {
                    _starterLeft = rect.Left / dpiX;
                    _starterTop = rect.Top / dpiY;
                    return;
                }
            }
        }
        catch { }

        _starterLeft = Left;
        _starterTop = Top;
    }

    private void ResizeWindow(ResizeDirection direction)
    {
        if (WindowState == WindowState.Normal)
        {
            var helper = new WindowInteropHelper(this);
            ReleaseCapture();
            SendMessage(helper.Handle, WM_SYSCOMMAND, (int)(SC_SIZE + direction), 0);
        }
    }

    private void Resize_Left(object sender, MouseButtonEventArgs e)
    {
        if (e.LeftButton == MouseButtonState.Pressed) ResizeWindow(ResizeDirection.Left);
    }
    private void Resize_Right(object sender, MouseButtonEventArgs e)
    {
        if (e.LeftButton == MouseButtonState.Pressed) ResizeWindow(ResizeDirection.Right);
    }
    private void Resize_Top(object sender, MouseButtonEventArgs e)
    {
        if (e.LeftButton == MouseButtonState.Pressed) ResizeWindow(ResizeDirection.Top);
    }
    private void Resize_Bottom(object sender, MouseButtonEventArgs e)
    {
        if (e.LeftButton == MouseButtonState.Pressed) ResizeWindow(ResizeDirection.Bottom);
    }
    private void Resize_TopLeft(object sender, MouseButtonEventArgs e)
    {
        if (e.LeftButton == MouseButtonState.Pressed) ResizeWindow(ResizeDirection.TopLeft);
    }
    private void Resize_TopRight(object sender, MouseButtonEventArgs e)
    {
        if (e.LeftButton == MouseButtonState.Pressed) ResizeWindow(ResizeDirection.TopRight);
    }
    private void Resize_BottomLeft(object sender, MouseButtonEventArgs e)
    {
        if (e.LeftButton == MouseButtonState.Pressed) ResizeWindow(ResizeDirection.BottomLeft);
    }
    private void Resize_BottomRight(object sender, MouseButtonEventArgs e)
    {
        if (e.LeftButton == MouseButtonState.Pressed) ResizeWindow(ResizeDirection.BottomRight);
    }

    private void NativeDrag()
    {
        try
        {
            var helper = new WindowInteropHelper(this);
            ReleaseCapture();
            SendMessage(helper.Handle, WM_NCLBUTTONDOWN, HTCAPTION, 0);
            if (!_isReaderActive && WindowState == WindowState.Normal)
            {
                CaptureStarterPosition();
            }
        }
        catch { }
    }

    private async void MainWindow_Loaded(object sender, RoutedEventArgs e)
    {
        // Find dist folder across possible locations
        string baseDir = AppDomain.CurrentDomain.BaseDirectory;
        string[] possiblePaths = new[]
        {
            Path.Combine(baseDir, "dist"),
            Path.Combine(baseDir, "Free Word", "dist"),
            Path.Combine(baseDir, "..", "dist"),
            Path.Combine(baseDir, "..", "Free Word", "dist"),
            Path.Combine(baseDir, "..", "..", "..", "dist"),
            @"D:\Projects\Free Word\Free Word\dist",
            @"D:\Projects\Free Word\dist"
        };

        string distPath = "";
        foreach (var p in possiblePaths)
        {
            if (Directory.Exists(p) && File.Exists(Path.Combine(p, "index.html")))
            {
                distPath = Path.GetFullPath(p);
                break;
            }
        }

        string localAppData = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
        string userDataFolder = Path.Combine(localAppData, "FreeWord", "WebView2_Cache");
        var env = await CoreWebView2Environment.CreateAsync(null, userDataFolder);
        await WebView.EnsureCoreWebView2Async(env);

        WebView.CoreWebView2.Settings.IsStatusBarEnabled = false;
        WebView.CoreWebView2.Settings.AreDevToolsEnabled = false;
        WebView.CoreWebView2.Settings.AreDefaultContextMenusEnabled = false;
        WebView.CoreWebView2.Settings.IsZoomControlEnabled = true;
        WebView.ZoomFactor = 1.0;

        if (!string.IsNullOrEmpty(distPath))
        {
            WebView.CoreWebView2.SetVirtualHostNameToFolderMapping(
                "app.freeword.local",
                distPath,
                CoreWebView2HostResourceAccessKind.Allow
            );
            WebView.CoreWebView2.Navigate("https://app.freeword.local/index.html");
        }
        else
        {
            string htmlPath = @"D:\Projects\Free Word\Free Word\dist\index.html";
            if (File.Exists(htmlPath))
            {
                WebView.CoreWebView2.Navigate(new Uri(htmlPath).AbsoluteUri);
            }
            else
            {
                WebView.CoreWebView2.Navigate("http://localhost:3000");
            }
        }

        WebView.NavigationCompleted += async (s, e) =>
        {
            if (!string.IsNullOrEmpty(_initialFilePath) && File.Exists(_initialFilePath))
            {
                try
                {
                    byte[] fileBytes = await File.ReadAllBytesAsync(_initialFilePath);
                    string base64 = Convert.ToBase64String(fileBytes);
                    string fileName = Path.GetFileName(_initialFilePath).Replace("'", "\\'").Replace("\"", "\\\"");

                    WebView.ZoomFactor = 1.2;
                    string js = $"window.openFileDirect && window.openFileDirect('{base64}', '{fileName}');";
                    await WebView.CoreWebView2.ExecuteScriptAsync(js);
                }
                catch { }
            }
        };

        WebView.CoreWebView2.WebMessageReceived += CoreWebView2_WebMessageReceived;
    }

    private bool _isReaderActive = false;
    private double _starterLeft = double.NaN;
    private double _starterTop = double.NaN;

    protected override void OnLocationChanged(EventArgs e)
    {
        base.OnLocationChanged(e);
        if (!_isReaderActive && WindowState == WindowState.Normal)
        {
            CaptureStarterPosition();
        }
    }

    private void CoreWebView2_WebMessageReceived(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        try
        {
            string message = e.TryGetWebMessageAsString();
            if (message == "window-expand")
            {
                if (!_isReaderActive)
                {
                    CaptureStarterPosition();
                }
                _isReaderActive = true;

                // Set default larger zoom level (120%) for reader view
                WebView.ZoomFactor = 1.2;

                // Hide starter brand title and set edge padding for full 8-way dragging and resizing
                StarterBrandTitle.Visibility = Visibility.Collapsed;
                ContentBorder.Padding = new Thickness(6, 0, 6, 6);
                ContentBorder.Cursor = Cursors.Arrow;

                // Authentic portrait paper proportions (Letter/A4 ratio) with thin all-black top bar
                double targetHeight = Math.Min(SystemParameters.WorkArea.Height - 50, 1020);
                double targetWidth = Math.Round(targetHeight / 1.28);

                Width = targetWidth;
                Height = targetHeight;
                Left = (SystemParameters.WorkArea.Width - Width) / 2;
                Top = (SystemParameters.WorkArea.Height - Height) / 2;
            }
            else if (message == "window-collapse")
            {
                _isReaderActive = false;

                // Reset zoom factor strictly to 1.0 for the starter square
                WebView.ZoomFactor = 1.0;

                // Restore starter brand title and native black border drag frame
                StarterBrandTitle.Visibility = Visibility.Visible;
                ContentBorder.Padding = new Thickness(24);
                ContentBorder.Cursor = Cursors.SizeAll;

                // Return to square mode and restore exact user-dragged position on both X and Y axes
                Width = 280;
                Height = 308;
                if (!double.IsNaN(_starterLeft) && !double.IsNaN(_starterTop))
                {
                    Left = _starterLeft;
                    Top = _starterTop;
                }
                else
                {
                    Left = (SystemParameters.WorkArea.Width - Width) / 2;
                    Top = (SystemParameters.WorkArea.Height - Height) / 2;
                }
            }
            else if (message == "drag-move")
            {
                Dispatcher.Invoke(NativeDrag);
            }
            else if (message == "window-close")
            {
                Close();
            }
        }
        catch { }
    }

    private void BtnMinimize_Click(object sender, RoutedEventArgs e)
    {
        WindowState = WindowState.Minimized;
    }

    private void BtnMaximize_Click(object sender, RoutedEventArgs e)
    {
        WindowState = (WindowState == WindowState.Maximized) ? WindowState.Normal : WindowState.Maximized;
    }

    private void BtnClose_Click(object sender, RoutedEventArgs e)
    {
        if (_isReaderActive)
        {
            // Close open document and return to starter square
            WebView?.CoreWebView2?.ExecuteScriptAsync("window.closeDocument && window.closeDocument();");
        }
        else
        {
            // Only closing the starter square exits the application
            Close();
        }
    }

    private void TopBar_MouseLeftButtonDown(object sender, MouseButtonEventArgs e)
    {
        if (e.ClickCount == 2)
        {
            BtnMaximize_Click(sender, e);
        }
        else if (e.ButtonState == MouseButtonState.Pressed)
        {
            NativeDrag();
        }
    }

    private void Window_MouseLeftButtonDown(object sender, MouseButtonEventArgs e)
    {
        if (e.ButtonState == MouseButtonState.Pressed)
        {
            NativeDrag();
        }
    }
}
