package cn.yaoanban.offline;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Collections;

/** Offline shell. No URL, path, HTML or script is accepted from the launch intent. */
public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/index.html";
    private static final int CAMERA = 120, PICK = 121;
    private static final int GRANT = Intent.FLAG_GRANT_WRITE_URI_PERMISSION
                                   | Intent.FLAG_GRANT_READ_URI_PERMISSION;
    private WebView page;
    private LocalVoice voiceInput;
    private ValueCallback<Uri[]> chooser;
    private Uri shot;

    @Override @SuppressLint("SetJavaScriptEnabled")
    protected void onCreate(Bundle savedState) {
        super.onCreate(savedState);
        FrameLayout root = new FrameLayout(this);
        page = new WebView(this);
        voiceInput = new LocalVoice(this, page);
        root.addView(page, -1, -1);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((view, insets) -> {
                Insets area = insets.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(area.left, area.top, area.right, area.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 35) {
            int darkIcons = WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS
                          | WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS;
            getWindow().getInsetsController().setSystemBarsAppearance(darkIcons, darkIcons);
        }
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        }

        WebSettings s = page.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setBlockNetworkLoads(true);
        s.setGeolocationEnabled(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        page.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView view, String url) {
                if (!HOME.equals(url)) return;
                view.evaluateJavascript("typeof window.handleNativeBack === 'function'", loaded -> {
                    if (!"true".equals(loaded) && !isFinishing() && !isDestroyed()) {
                        new AlertDialog.Builder(MainActivity.this)
                            .setTitle("暂时无法打开本机页面")
                            .setMessage("请检查 Android 系统 WebView 版本。更新后重试，或使用电脑演示版。")
                            .setPositiveButton("退出", (dialog, button) -> finish()).show();
                    }
                });
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                return !HOME.equals(req.getUrl().toString());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                return localFile(req);
            }
        });
        page.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> result,
                                                        FileChooserParams params) {
                if (chooser != null) return false;
                clearShot();
                chooser = result;
                if (params.isCaptureEnabled()) camera();
                else pick();
                return true;
            }
        });
        page.addJavascriptInterface(new Actions(), "MedNative");
        page.loadUrl(HOME);
    }

    private WebResourceResponse localFile(WebResourceRequest request) {
        Uri u = request.getUrl();
        String path = u.getPath();
        if ("https".equals(u.getScheme()) && HOST.equals(u.getAuthority())
                && "GET".equals(request.getMethod()) && path != null
                && path.startsWith("/") && !path.contains("..") && !path.contains("\\")
                && !path.contains("\0")) {
            try {
                InputStream data = getAssets().open(path.substring(1));
                String mime = mimeType(path);
                String encoding = mime.startsWith("text/") ? "UTF-8" : null;
                return new WebResourceResponse(mime, encoding, 200, "OK",
                        Collections.singletonMap("Cache-Control", "no-store"), data);
            } catch (IOException ignored) { }
        }
        // Never return null. There is no network fallback for unknown resources.
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }

    private static String mimeType(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".js") || path.endsWith(".mjs")) return "text/javascript";
        if (path.endsWith(".json")) return "application/json";
        if (path.endsWith(".webmanifest")) return "application/manifest+json";
        if (path.endsWith(".wasm")) return "application/wasm";
        if (path.endsWith(".svg")) return "image/svg+xml";
        if (path.endsWith(".png")) return "image/png";
        if (path.endsWith(".jpg") || path.endsWith(".jpeg")) return "image/jpeg";
        if (path.endsWith(".webp")) return "image/webp";
        if (path.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }

    private void camera() {
        try {
            shot = PhotoProvider.create(this);
            Intent camera = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
            camera.putExtra(MediaStore.EXTRA_OUTPUT, shot);
            camera.setClipData(ClipData.newRawUri("camera", shot));
            camera.addFlags(GRANT);
            startActivityForResult(camera, CAMERA);
        } catch (IOException | RuntimeException e) {
            clearShot();
            toast("无法打开系统相机，请选择本机照片");
            pick();
        }
    }

    private void pick() {
        Intent picker = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE)
                .putExtra(Intent.EXTRA_LOCAL_ONLY, true)
                .setType("image/*");
        try {
            startActivityForResult(picker, PICK);
        } catch (RuntimeException e) {
            toast("无法打开本机文件，请手动添加药品");
            finishPick(null);
        }
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        if ((code != PICK && code != CAMERA) || chooser == null) return;
        Uri selected = null;
        if (result == RESULT_OK) {
            try {
                if (code == CAMERA && shot != null) {
                    revokeUriPermission(shot, GRANT);
                    if (PhotoProvider.file(this, shot).length() > 0) selected = shot;
                } else if (code == PICK && data != null && data.getData() != null) {
                    Uri uri = data.getData();
                    // Accept an explicit document-picker grant, never a file path or our own provider.
                    if ("content".equals(uri.getScheme()) && !PhotoProvider.HOST.equals(uri.getAuthority())
                            && (data.getFlags() & Intent.FLAG_GRANT_READ_URI_PERMISSION) != 0) {
                        String mime = getContentResolver().getType(uri);
                        if (mime != null && mime.startsWith("image/")) selected = uri;
                    }
                }
            } catch (IOException | RuntimeException ignored) { }
            if (selected == null) toast("未获取到有效图片，请重新选择");
        }
        if (selected == null) clearShot();
        finishPick(selected);
    }

    private void finishPick(Uri uri) {
        ValueCallback<Uri[]> result = chooser;
        chooser = null;
        if (result != null) result.onReceiveValue(uri == null ? null : new Uri[]{uri});
    }

    private void clearShot() {
        if (shot == null) return;
        revokeUriPermission(shot, GRANT);
        try { PhotoProvider.file(this, shot).delete(); }
        catch (IOException ignored) { }
        shot = null;
    }

    public final class Actions {
        @JavascriptInterface public void voice() {
            runOnUiThread(() -> {
                if (!isFinishing() && !isDestroyed()) voiceInput.start();
            });
        }
        @JavascriptInterface public void stopVoice() {
            runOnUiThread(voiceInput::interrupt);
        }
        @JavascriptInterface public void clearPhoto() {
            runOnUiThread(() -> { if (chooser == null) clearShot(); });
        }
        @JavascriptInterface public void print() {
            runOnUiThread(() -> {
                if (isFinishing() || isDestroyed() || page == null) return;
                try {
                    String name = "药安伴-当前用药清单";
                    PrintManager pm = (PrintManager) getSystemService(PRINT_SERVICE);
                    pm.print(name, page.createPrintDocumentAdapter(name),
                            new PrintAttributes.Builder().build());
                } catch (RuntimeException e) {
                    toast("此设备暂无打印服务，可直接向医生展示当前页面");
                }
            });
        }
    }

    private void toast(String msg) { Toast.makeText(this, msg, Toast.LENGTH_SHORT).show(); }

    private void back() {
        page.evaluateJavascript("!!(window.handleNativeBack && window.handleNativeBack())",
                consumed -> { if (!"true".equals(consumed)) finish(); });
    }
    @Override public void onBackPressed() { back(); }

    @Override public void onRequestPermissionsResult(int code, String[] permissions, int[] grants) {
        super.onRequestPermissionsResult(code, permissions, grants);
        voiceInput.permission(code, grants);
    }

    @Override protected void onStop() {
        voiceInput.interrupt();
        super.onStop();
    }

    @Override protected void onDestroy() {
        finishPick(null);
        clearShot();
        if (page != null) {
            ((ViewGroup) page.getParent()).removeView(page);
            page.removeJavascriptInterface("MedNative");
            page.destroy();
            page = null;
        }
        super.onDestroy();
    }
}
