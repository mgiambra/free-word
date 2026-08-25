using System;
using System.IO;
using System.Windows;
using System.Windows.Input;
using Microsoft.Web.WebView2.Core;

namespace FreeWord;

public partial class MainWindow : Window
{
    public MainWindow()
    {
        InitializeComponent();
        Loaded += MainWindow_Loaded;
    }

    private async void MainWindow_Loaded(object sender, RoutedEventArgs e)
    {
        // Find dist folder
        string baseDir = AppDomain.CurrentDomain.BaseDirectory;
        string distPath = Path.Combine(baseDir, "dist");
        
        if (!Directory.Exists(distPath))
        {
            // Search in parent directories if running in dev
            string parentDist = Path.GetFullPath(Path.Combine(baseDir, "..", "..", "..", "dist"));
            if (Directory.Exists(parentDist))
            {
                distPath = parentDist;
            }
        }

        var env = await CoreWebView2Environment.CreateAsync();
        await WebView.EnsureCoreWebView2Async(env);

        WebView.CoreWebView2.Settings.IsStatusBarEnabled = false;
        WebView.CoreWebView2.Settings.AreDevToolsEnabled = false;
        WebView.CoreWebView2.Settings.AreDefaultContextMenusEnabled = false;

        if (Directory.Exists(distPath))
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
            WebView.CoreWebView2.Navigate("http://localhost:3000");
        }

        WebView.CoreWebView2.WebMessageReceived += CoreWebView2_WebMessageReceived;
    }

    private void CoreWebView2_WebMessageReceived(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        try
        {
            string message = e.TryGetWebMessageAsString();
            if (message == "window-expand")
            {
                Width = 920;
                Height = 850;
                Left = (SystemParameters.PrimaryScreenWidth - Width) / 2;
                Top = (SystemParameters.PrimaryScreenHeight - Height) / 2;
            }
            else if (message == "window-collapse")
            {
                Width = 380;
                Height = 380;
                Left = (SystemParameters.PrimaryScreenWidth - Width) / 2;
                Top = (SystemParameters.PrimaryScreenHeight - Height) / 2;
            }
            else if (message == "window-close")
            {
                Close();
            }
        }
        catch { }
    }

    private void Window_MouseLeftButtonDown(object sender, MouseButtonEventArgs e)
    {
        if (e.ButtonState == MouseButtonState.Pressed)
        {
            DragMove();
        }
    }
}
