package cn.yaoanban.offline;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.webkit.WebView;

import org.json.JSONObject;

import java.util.ArrayList;

/** One user-initiated utterance via the system's dedicated on-device service only. */
final class LocalVoice {
    private static final int REQUEST_MIC = 701;
    private static final String MIC = Manifest.permission.RECORD_AUDIO;
    private static final String MISSING = "本机未提供离线中文语音识别，请用键盘搜索。";
    private final Activity activity;
    private final WebView page;
    private SpeechRecognizer recognizer;
    private boolean requesting;
    private final Runnable timeout = () -> finish("", "本次语音已超时，请重试或手动输入。");

    LocalVoice(Activity activity, WebView page) {
        this.activity = activity;
        this.page = page;
    }

    void start() {
        if (requesting || recognizer != null) return;
        try {
            if (Build.VERSION.SDK_INT < 31 || !SpeechRecognizer.isOnDeviceRecognitionAvailable(activity)) {
                finish("", MISSING);
                return;
            }
            if (activity.checkSelfPermission(MIC) != PackageManager.PERMISSION_GRANTED) {
                requesting = true;
                activity.requestPermissions(new String[]{MIC}, REQUEST_MIC);
                return;
            }
            SpeechRecognizer current = SpeechRecognizer.createOnDeviceSpeechRecognizer(activity);
            recognizer = current;
            current.setRecognitionListener(new RecognitionListener() {
                @Override public void onResults(Bundle data) {
                    if (recognizer != current) return;
                    ArrayList<String> words = data.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    if (words == null || words.isEmpty() || words.get(0) == null) {
                        finish("", "未听清药名，请重试或手动输入。");
                    } else {
                        finish(words.get(0), "");
                    }
                }
                @Override public void onError(int code) {
                    if (recognizer != current) return;
                    if (code == SpeechRecognizer.ERROR_NO_MATCH
                            || code == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) {
                        finish("", "未听清药名，请重试或手动输入。");
                    } else {
                        finish("", MISSING);
                    }
                }
                @Override public void onBeginningOfSpeech() {}
                @Override public void onBufferReceived(byte[] bytes) {}
                @Override public void onEndOfSpeech() {}
                @Override public void onEvent(int code, Bundle data) {}
                @Override public void onPartialResults(Bundle data) {}
                @Override public void onReadyForSpeech(Bundle data) {
                    if (recognizer == current) page.evaluateJavascript(
                        "window.onNativeVoiceReady && window.onNativeVoiceReady()", null);
                }
                @Override public void onRmsChanged(float volume) {}
            });
            Intent action = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                    .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                    .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "zh-CN")
                    .putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true)
                    .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
            page.postDelayed(timeout, 18000);
            current.startListening(action);
        } catch (RuntimeException e) {
            finish("", MISSING);
        }
    }

    void permission(int code, int[] grants) {
        if (code != REQUEST_MIC || !requesting) return;
        requesting = false;
        if (grants.length > 0 && grants[0] == PackageManager.PERMISSION_GRANTED) start();
        else finish("", "未获麦克风权限，可继续用键盘搜索。");
    }

    void interrupt() {
        if (recognizer != null || requesting) finish("", "语音已停止。");
    }

    void stop() {
        requesting = false;
        page.removeCallbacks(timeout);
        if (recognizer != null) {
            SpeechRecognizer old = recognizer;
            recognizer = null;
            old.destroy();
        }
    }

    private void finish(String text, String error) {
        stop();
        page.evaluateJavascript("window.onNativeVoice && window.onNativeVoice("
                + JSONObject.quote(text) + "," + JSONObject.quote(error) + ")", null);
    }
}
