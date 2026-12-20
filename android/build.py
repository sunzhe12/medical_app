"""Package the static web/ tree with the Android SDK. No Gradle or network."""
import argparse
from contextlib import contextmanager
import hashlib
from html.parser import HTMLParser
import os
from pathlib import Path
import secrets
import shutil
import subprocess
import tempfile
import zipfile

HERE = Path(__file__).resolve().parent
WEB = HERE.parent / "web"
CACHE = Path(tempfile.gettempdir()) / "yaoanban-35-zulu17-78865bdb"
JAVA = Path(os.environ.get("JAVA_HOME", CACHE / "zulu17.70.201-ca-jdk17.0.21.1-win_x64"))
SDK = os.environ.get("ANDROID_HOME") or os.environ.get("ANDROID_SDK_ROOT")
TOOLS = Path(SDK) / "build-tools/35.0.0" if SDK else CACHE / "android-15"
ANDROID = Path(SDK) / "platforms/android-35/android.jar" if SDK else CACHE / "android-35/android.jar"
JDK = JAVA / "bin"
SIGN = CACHE / "demo.p12"
OUTPUT = HERE.parent / "release" / "药安伴.apk"


def run(*args, capture=False):
    result = subprocess.run([str(v) for v in args], check=True, stdout=subprocess.PIPE if capture else None)
    if capture:
        return result.stdout.decode("utf-8", errors="replace")


@contextmanager
def work_dir():
    # Inherit the local workspace ACLs. Python 3.13's mkdtemp restricts this on Windows.
    root = CACHE.resolve()
    wd = root / ("apk-" + secrets.token_hex(12))
    wd.mkdir()
    try:
        yield wd
    finally:
        if wd.resolve() == wd and wd.parent == root and wd.name.startswith("apk-"):
            shutil.rmtree(wd)


class PageFiles(HTMLParser):
    def handle_starttag(self, tag, attrs):
        items = dict(attrs)
        key = "href" if tag == "link" else "src"
        if key in items:
            needed = WEB / items[key]
            if not needed.is_file():
                raise RuntimeError(f"Missing local asset: {needed}")


def build(test):
    if not ANDROID.is_file() or not (JDK / "javac.exe").is_file() or not (TOOLS / "aapt2.exe").is_file():
        raise SystemExit("JDK 17 and Android SDK 35 with Build Tools 35.0.0 are required. See docs/ANDROID.md.")
    if not test:
        PageFiles().feed((WEB / "index.html").read_text(encoding="utf-8"))
    assets = {f"assets/{f.relative_to(WEB).as_posix()}": f for f in WEB.rglob("*") if f.is_file()}
    CACHE.mkdir(exist_ok=True)
    with work_dir() as wd:
        res, classes, dex = wd / "res", wd / "classes", wd / "dex"
        raw, aligned, signed = wd / "raw.apk", wd / "aligned.apk", wd / "demo.apk"
        classes.mkdir()
        dex.mkdir()
        shutil.copytree(HERE / "res", res)
        (res / "drawable-xxxhdpi").mkdir()
        shutil.copyfile(WEB / "icons/icon-192.png", res / "drawable-xxxhdpi/launcher.png")
        run(TOOLS / "aapt2.exe", "compile", "--dir", res, "-o", wd / "res.zip")
        run(TOOLS / "aapt2.exe", "link", "-I", ANDROID, "--manifest", HERE / "AndroidManifest.xml",
            "-A", WEB, "-o", wd / "resources.apk", wd / "res.zip")
        boot = os.pathsep.join(map(str, (ANDROID, TOOLS / "core-lambda-stubs.jar")))
        run(JDK / "javac.exe", "-encoding", "UTF-8", "-source", "8", "-target", "8",
            "-bootclasspath", boot, "-d", classes, *sorted((HERE / "src").glob("*.java")))
        run(JDK / "java.exe", "-cp", TOOLS / "lib/d8.jar", "com.android.tools.r8.D8",
            "--min-api", "26", "--release", "--lib", ANDROID, "--output", dex, *classes.rglob("*.class"))
        with zipfile.ZipFile(wd / "resources.apk") as res_apk, zipfile.ZipFile(raw, "w") as apk:
            for info in res_apk.infolist():
                apk.writestr(info.filename, res_apk.read(info), compress_type=info.compress_type)
            apk.write(dex / "classes.dex", "classes.dex", compress_type=zipfile.ZIP_DEFLATED)
        run(TOOLS / "zipalign.exe", "4", raw, aligned)

        # A local, throwaway demo key. Do not use this for release distribution.
        if not SIGN.exists():
            run(JDK / "keytool.exe", "-genkeypair", "-keystore", SIGN, "-storetype", "PKCS12",
                "-storepass", "android", "-alias", "demo", "-keyalg", "RSA", "-keysize", "2048",
                "-validity", "3650", "-dname", "CN=YaoAnBan Demo")
        signer = [JDK / "java.exe", "-jar", TOOLS / "lib/apksigner.jar"]
        run(*signer, "sign", "--ks", SIGN, "--ks-key-alias", "demo", "--ks-pass", "pass:android",
            "--v4-signing-enabled", "false", "--out", signed, aligned)
        run(*signer, "verify", "--verbose", "--print-certs", signed)
        run(TOOLS / "zipalign.exe", "-c", "4", signed)
        perms = run(TOOLS / "aapt.exe", "dump", "permissions", signed, capture=True)
        requested = [row for row in perms.splitlines() if row.startswith("uses-permission")]
        if len(requested) != 1 or "'android.permission.RECORD_AUDIO'" not in requested[0]:
            raise RuntimeError(f"Unexpected permission: {perms}")
        info = run(TOOLS / "aapt.exe", "dump", "badging", signed, capture=True)
        for field in ("cn.yaoanban.offline.MainActivity", "sdkVersion:'26'", "targetSdkVersion:'35'"):
            if field not in info:
                raise RuntimeError(f"Missing manifest entry: {field}")
        with zipfile.ZipFile(signed) as apk:
            for name, f in assets.items():
                if apk.read(name) != f.read_bytes():
                    raise RuntimeError(f"Stale asset in APK: {name}")
        print(f"Verified {len(assets)} web assets. Only RECORD_AUDIO declared. No INTERNET.")
        if test:
            print("Build smoke test succeeded. APK not published.")
        else:
            OUTPUT.parent.mkdir(exist_ok=True)
            shutil.copyfile(signed, OUTPUT)
            print(OUTPUT, OUTPUT.stat().st_size, "bytes")
            print("SHA256", hashlib.sha256(OUTPUT.read_bytes()).hexdigest())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--smoke", action="store_true", help="Test Android compilation without publishing")
    build(parser.parse_args().smoke)
