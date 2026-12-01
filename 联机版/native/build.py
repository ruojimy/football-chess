"""Build the two installable clients from the published web game assets on Windows."""
import hashlib
import json
import os
from pathlib import Path
import secrets
import re
import shutil
import subprocess
import tempfile
import zipfile
from launcher_icons import make_launcher_icons

root=Path(__file__).resolve().parents[1]
src=root/"native"
out=root.parent/"安装包"/"联机版"
out.mkdir(parents=True,exist_ok=True)
build_temp=tempfile.TemporaryDirectory(prefix="football-native-")
tmp=Path(build_temp.name)
shutil.copytree(src,tmp/"source")
src=tmp/"source"
ico=tmp/"FootballChess.ico"
make_launcher_icons(root/"artwork/football-mark.png", src/"res", ico)
web=tmp/"assets/web"
web.mkdir(parents=True)
def run(*args,**kwargs):
    subprocess.run([str(a) for a in args],check=True,**kwargs)
java_info=subprocess.run(['java','-XshowSettings:properties','-version'],capture_output=True).stderr.decode(errors='replace')
java_home=re.search(r'^\s*java.home = (.+)$',java_info,re.M).group(1).strip()
os.environ['JAVA_HOME']=java_home
os.environ['PATH']=str(Path(java_home)/'bin')+os.pathsep+os.environ['PATH']
def copy(source,target):
    target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(source,target)
def zipped(source,dest):
    with zipfile.ZipFile(dest,"w",zipfile.ZIP_DEFLATED,compresslevel=5) as z:
        for p in sorted(source.rglob("*")):
            if p.is_file():z.write(p,p.relative_to(source).as_posix())

shutil.copytree(root/"web",web,dirs_exist_ok=True)
host=tmp/"windows/host"
host.mkdir(parents=True)
copy(root/"server.cjs",host/"server.cjs")
shutil.copytree(web,host/"web")

sdk=Path(os.environ.get("ANDROID_HOME",Path.home()/"android-sdk"))
bt=sdk/"build-tools/35.0.0"
jar=sdk/"platforms/android-35/android.jar"
classes=tmp/"classes"
dex=tmp/"dex"
classes.mkdir();dex.mkdir()
run(bt/"aapt2.exe","compile","--dir",src/"res","-o",tmp/"resources.zip")
run(bt/"aapt2.exe","link","-I",jar,"--manifest",src/"AndroidManifest.xml","-A",web.parent,"-o",tmp/"base.apk",tmp/"resources.zip")
run("javac","--release","8","-encoding","UTF-8","-classpath",jar,"-d",classes,src/"MainActivity.java")
zipped(classes,tmp/"classes.jar")
run(bt/"d8.bat","--min-api","26","--lib",jar,"--output",dex,tmp/"classes.jar")
with zipfile.ZipFile(tmp/"base.apk","a") as z:z.write(dex/"classes.dex","classes.dex")
run(bt/"zipalign.exe","-f","4",tmp/"base.apk",tmp/"aligned.apk")
private=Path.home()/".footballchess"
private.mkdir(exist_ok=True)
password=private/"android-signing.password"
keystore=private/"android-release.p12"
if not keystore.exists() and not password.exists():password.write_text(secrets.token_hex(32),encoding="ascii")
env={**os.environ,"FOOTBALL_ANDROID_SIGN_PASS":password.read_text(encoding="ascii").strip()}
if not keystore.exists():
    run("keytool","-genkeypair","-keystore",keystore,"-storepass:env","FOOTBALL_ANDROID_SIGN_PASS","-keypass:env","FOOTBALL_ANDROID_SIGN_PASS","-alias","footballchess","-keyalg","RSA","-keysize","3072","-validity","10000","-dname","CN=Football Chess Online",env=env)
apk=tmp/"release.apk"
run(bt/"apksigner.bat","sign","--ks",keystore,"--ks-pass","env:FOOTBALL_ANDROID_SIGN_PASS","--ks-key-alias","footballchess","--v4-signing-enabled","false","--out",apk,tmp/"aligned.apk",env=env)
run(bt/"apksigner.bat","verify","--verbose",apk)
apk=Path(shutil.copy2(apk,out/"FootballChess-Android.apk"))

windows=tmp/"windows"
copy(src/"FootballChess.exe.config",windows/"FootballChess.exe.config")
shutil.copytree(web,windows/"web")
copy(Path(shutil.which("node")),windows/"node.exe")
wv=Path(tempfile.gettempdir())/"hex-native-build/webview2"
if not wv.exists():
    from urllib.request import urlretrieve
    wv.mkdir(parents=True)
    pkg,_=urlretrieve("https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.3537.50/microsoft.web.webview2.1.0.3537.50.nupkg")
    with zipfile.ZipFile(pkg) as z:z.extractall(wv)
for f in ["Microsoft.Web.WebView2.Core.dll","Microsoft.Web.WebView2.WinForms.dll"]:copy(wv/"lib/net462"/f,windows/f)
copy(wv/"runtimes/win-x64/native/WebView2Loader.dll",windows/"WebView2Loader.dll")
for f in ["LICENSE.txt","LICENSE"]: 
    if (wv/f).exists():copy(wv/f,windows/"WebView2-LICENSE.txt")
nodeLicense=Path(shutil.which("node")).parent/"LICENSE"
if nodeLicense.exists():copy(nodeLicense,windows/"Node-LICENSE.txt")
csc=Path(os.environ["WINDIR"])/"Microsoft.NET/Framework64/v4.0.30319/csc.exe"
branding=["/win32icon:"+str(ico),"/win32manifest:"+str(src/"windows.manifest")]
run(csc,"/nologo","/target:winexe","/platform:x64","/utf8output",*branding,"/resource:"+str(ico)+",FootballChess.ico","/r:System.Windows.Forms.dll","/r:System.Drawing.dll","/r:System.Web.Extensions.dll","/r:System.Net.Http.dll","/r:"+str(windows/"Microsoft.Web.WebView2.Core.dll"),"/r:"+str(windows/"Microsoft.Web.WebView2.WinForms.dll"),"/out:"+str(windows/"FootballChess.exe"),src/"WindowsGame.cs")
payload=tmp/"payload.zip"
zipped(windows,payload)
key=hashlib.sha256(payload.read_bytes()).hexdigest()[:16]
(tmp/"BuildId.cs").write_text('class BuildId {public const string Value="'+key+'";}',encoding="utf-8")
exe=out/"FootballChess-Windows-x64.exe"
run(csc,"/nologo","/target:winexe","/platform:x64",*branding,"/r:System.Windows.Forms.dll","/r:System.IO.Compression.dll","/r:System.IO.Compression.FileSystem.dll","/resource:"+str(payload)+",payload.zip","/out:"+str(exe),src/"Launcher.cs",tmp/"BuildId.cs")
for p in (apk,exe):print(p.name,p.stat().st_size,hashlib.sha256(p.read_bytes()).hexdigest())

