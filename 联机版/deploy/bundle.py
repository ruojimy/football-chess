"""Build a deployment archive containing only runtime assets and the public credential digest."""
import hashlib, pathlib, subprocess, tarfile, tempfile, shutil
here=pathlib.Path(__file__).resolve().parent
root=here.parent
out=root.parent/'安装包'/'联机版'
dest=out/'footballchess-deploy.tgz'
with tempfile.TemporaryDirectory() as tmp:
    stage=pathlib.Path(tmp)/'release'
    stage.mkdir()
    shutil.copytree(root/'web',stage/'web')
    shutil.copy2(root/'server.cjs',stage/'server.cjs')
    (stage/'download').mkdir()
    for name in ['FootballChess-Windows-x64.exe','FootballChess-Android.apk']:
        shutil.copy2(out/name,stage/'download'/name)
    for name in ['install.sh','footballchess.service','footballchess-location.inc','footballchess-download.conf']:
        (stage/name).write_bytes((here/name).read_bytes().replace(b'\r\n',b'\n'))
    digest=subprocess.check_output(['node',root/'owner.cjs','init']).decode().strip()
    assert len(digest)==64
    (stage/'footballchess.env').write_bytes(('FOOTBALL_OWNER_SHA256='+digest+'\n').encode())
    sums=''.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+p.relative_to(stage).as_posix()+'\n' for p in sorted(stage.rglob('*')) if p.is_file())
    (stage/'SHA256SUMS').write_bytes(sums.encode())
    with tarfile.open(dest,'w:gz',compresslevel=4) as tar:
        tar.add(stage,arcname='footballchess-release')
print(hashlib.sha256(dest.read_bytes()).hexdigest(),dest)
