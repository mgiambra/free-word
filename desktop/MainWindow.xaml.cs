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

    private const int WM_NCLBUTTONDOWN = 0xA1;
    private const int HTCAPTION = 0x2;

    public MainWindow()
    {
        InitializeComponent();
        Loaded += MainWindow_Loaded;
    }

    private void NativeDrag()
    {
        try
        {
            var helper = new WindowInteropHelper(this);
            ReleaseCapture();
            SendMessage(helper.Handle, WM_NCLBUTTONDOWN, HTCAPTION, 0);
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

        var env = await CoreWebView2Environment.CreateAsync();
        await WebView.EnsureCoreWebView2Async(env);

        WebView.CoreWebView2.Settings.IsStatusBarEnabled = false;
        WebView.CoreWebView2.Settings.AreDevToolsEnabled = false;
        WebView.CoreWebView2.Settings.AreDefaultContextMenusEnabled = false;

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

        WebView.CoreWebView2.WebMessageReceived += CoreWebView2_WebMessageReceived;
    }

    private bool _isReaderActive = false;

    private void CoreWebView2_WebMessageReceived(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        try
        {
            string message = e.TryGetWebMessageAsString();
            if (message == "window-expand")
            {
                _isReaderActive = true;

                // Hide starter brand title and remove border padding in reader mode
                StarterBrandTitle.Visibility = Visibility.Collapsed;
                ContentBorder.Padding = new Thickness(0);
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

                // Restore starter brand title and native black border drag frame
                StarterBrandTitle.Visibility = Visibility.Visible;
                ContentBorder.Padding = new Thickness(24);
                ContentBorder.Cursor = Cursors.SizeAll;

                // Return to square mode with generous black border frame
                Width = 280;
                Height = 308;
                Left = (SystemParameters.WorkArea.Width - Width) / 2;
                Top = (SystemParameters.WorkArea.Height - Height) / 2;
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
