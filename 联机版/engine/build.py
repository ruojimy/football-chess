"""Compile the existing Kotlin rules and software AI into a shared browser/Node UMD module."""
from pathlib import Path
import subprocess, hashlib, tempfile, urllib.request, shutil
root = Path(__file__).resolve().parents[1]
lib = Path.home()/".gradle/wrapper/dists/gradle-8.14.3-bin/gradle-8.14.3/lib"
stdlib = Path(tempfile.gettempdir())/"chessball-stdlib-test.klib"
if not stdlib.exists() or hashlib.sha256(stdlib.read_bytes()).hexdigest() != "3fa652b28334769aa06fdb994b2da6cc3851a307c1de66e40a1655eba736c14e":
    urllib.request.urlretrieve("https://repo.maven.apache.org/maven2/org/jetbrains/kotlin/kotlin-stdlib-js/2.0.21/kotlin-stdlib-js-2.0.21.klib",stdlib)
assert hashlib.sha256(stdlib.read_bytes()).hexdigest() == "3fa652b28334769aa06fdb994b2da6cc3851a307c1de66e40a1655eba736c14e"
core = root.parent/"安卓源码/android-chessball/core/src/main/kotlin/com/xiech/chessball/core"
with tempfile.TemporaryDirectory() as tmp:
    out = Path(tmp)/"out"
    src = [core/f for f in ["Model.kt","ChessballRules.kt","ChessballAi.kt"]]+[root/"engine/Bridge.kt"]
    compiler=["java","-Dfile.encoding=UTF-8","-cp",str(lib/"*"),"org.jetbrains.kotlin.cli.js.K2JSCompiler"]
    klib = Path(tmp)/"klib"
    common = ["-ir-output-name","football","-libraries",str(stdlib)]
    subprocess.run(compiler+common+["-Xir-produce-klib-file","-ir-output-dir",str(klib),*map(str,src)],check=True)
    subprocess.run(compiler+common+["-Xir-produce-js","-Xinclude="+str(klib/"football.klib"),"-ir-output-dir",str(out),"-module-kind","umd","-Xir-dce","-main","noCall"],check=True)
    shutil.copy2(out/"football.js",root/"web/football.js")
