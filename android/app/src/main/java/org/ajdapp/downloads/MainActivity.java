package org.ajdapp.downloads;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.WindowInsets;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Shows the live site, so page updates arrive over the air without a new APK. */
public class MainActivity extends Activity {
  private static final String HOME = "https://download.ajdapp.org/";
  private WebView web;
  private int top, bottom;

  @Override public void onCreate(Bundle state) {
    super.onCreate(state);
    web = new WebView(this);
    web.setBackgroundColor(Color.rgb(0x25, 0x3d, 0x8c));
    web.getSettings().setJavaScriptEnabled(true);
    web.getSettings().setDomStorageEnabled(true);
    web.setWebChromeClient(new WebChromeClient());
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        if (!r.isForMainFrame()) return false;
        Uri u = r.getUrl();
        if ("https".equalsIgnoreCase(u.getScheme()) && "download.ajdapp.org".equalsIgnoreCase(u.getHost())) return false;
        open(u);
        return true;
      }
      @Override public void onPageFinished(WebView v, String url) { sendInsets(); }
    });
    web.setDownloadListener((url, agent, disposition, mime, length) -> open(Uri.parse(url)));
    if (Build.VERSION.SDK_INT >= 30) {
      web.setOnApplyWindowInsetsListener((v, insets) -> {
        Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
        float density = getResources().getDisplayMetrics().density;
        // Before Android 15 the system already keeps the page clear of its bars.
        top = Build.VERSION.SDK_INT >= 35 ? Math.round(bars.top / density) : 0;
        bottom = Build.VERSION.SDK_INT >= 35 ? Math.round(bars.bottom / density) : 0;
        sendInsets();
        return v.onApplyWindowInsets(insets);
      });
    }
    setContentView(web);
    if (state == null || web.restoreState(state) == null) web.loadUrl(HOME);
  }

  /** Tells the page how much room the status and navigation bars (or the DeX title bar) take. */
  private void sendInsets() {
    web.evaluateJavascript("document.documentElement.style.setProperty('--app-top','" + top + "px');"
        + "document.documentElement.style.setProperty('--app-bottom','" + bottom + "px')", null);
  }

  private void open(Uri u) {
    if (!"https".equalsIgnoreCase(u.getScheme())) return;
    try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
  }

  /** Keyboard shortcuts for DeX: F5 or Ctrl+R reloads, Alt+Left goes back. */
  @Override public boolean dispatchKeyEvent(KeyEvent e) {
    if (e.getAction() == KeyEvent.ACTION_DOWN && e.getRepeatCount() == 0) {
      if (e.getKeyCode() == KeyEvent.KEYCODE_F5 || (e.isCtrlPressed() && e.getKeyCode() == KeyEvent.KEYCODE_R)) { web.reload(); return true; }
      if (e.isAltPressed() && e.getKeyCode() == KeyEvent.KEYCODE_DPAD_LEFT) { if (web.canGoBack()) web.goBack(); return true; }
    }
    return super.dispatchKeyEvent(e);
  }

  @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }
  @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
