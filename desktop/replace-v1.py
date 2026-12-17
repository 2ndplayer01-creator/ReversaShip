"""Troca exclusiva do executor já registrado. Nenhuma ação de entrega é executada aqui."""
from pathlib import Path
import fcntl, hashlib, io, json, os, stat, sys, tempfile, zipfile

import re
CMD = Path('/usr/local/bin/reversaship-ops')
SEAL = '__REQUEST_SHA256__'


def need(ok):
    if not ok:
        raise ValueError()


def sha(data):
    return hashlib.sha256(data).hexdigest()


def trusted(p, mode=None, directory=False):
    s=p.lstat()
    need(p.resolve(strict=True)==p and s.st_uid==0 and not s.st_mode & 0o022)
    need(stat.S_ISDIR(s.st_mode) if directory else stat.S_ISREG(s.st_mode) and s.st_nlink==1)
    if mode is not None:
        need(stat.S_IMODE(s.st_mode)==mode)
    return p


def body(p,mode=0o600):
    trusted(p,mode)
    need(p.stat().st_size<=131072)
    return p.read_bytes()


def modules(folder):
    trusted(folder,0o700,True)
    hashes={p.name:sha(body(p)) for p in folder.iterdir()}
    return sha(json.dumps(hashes,sort_keys=True,separators=(',',':')).encode())


def baseline():
    need(modules(BASE/MODULES)==OLD_PLAY)
    need(set(f.name for f in BOX.iterdir())=={'lock',PLAN+'.json'})
    prior=json.loads(body(BOX/(PLAN+'.json')))
    need(set(prior)=={'commit','play','test','mode','preflight'} and prior['mode']==params['mode'])
    need(prior['play']==OLD_PLAY and prior['commit']==params['commit'])
    need(prior['test']==params['test'])
    check=prior['preflight']
    need(check['state']=='done' and check['previous']==params['previous'])
    need(check['proof']==params['preflight'])
    old=trusted(BASE/(params['archivePrefix']+'-'+PLAN),0o700,True)
    need(not os.path.lexists(old/params['sealFile']))


def valid(folder, active=False):
    trusted(folder,0o700,True)
    need(modules(folder/MODULES)==PLAY)
    need(sha(body(folder/'anterior',0o700))==PREVIOUS)
    box=trusted(folder/STATE,0o700,True)
    if not active:need(set(box.iterdir())<={box/'lock'})
    names={MODULES,STATE,'anterior'}
    archive_name=params['archivePrefix']+'-'+PLAN
    if active and os.path.lexists(folder/archive_name):
        trusted(folder/archive_name,0o700,True)
        names.add(archive_name)
    need(set(p.name for p in folder.iterdir())==names)


def sync(folder):
    fd=os.open(folder,os.O_DIRECTORY|os.O_NOFOLLOW)
    try:os.fsync(fd)
    finally:os.close(fd)


def put(file,data,mode=0o600):
    with file.open('xb') as f:
        os.fchmod(f.fileno(),mode)
        f.write(data)
        f.flush()
        os.fsync(f.fileno())
    need(body(file,mode)==data)


def replace(raw):
    before=body(CMD,0o700)
    if raw==b'!':
        need(sha(before)==ENTRY)
        valid(NEXT,True)
        return 'ready' 
    if sha(before)==ENTRY:
        valid(NEXT)
        return 'ready'
    need(sha(before)==PREVIOUS)
    baseline()
    if raw==b'?':
        return 'refused' if not os.path.lexists(NEXT) else 'conflict'
    need(len(raw)==SIZE and sha(raw)==PIN)
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        names=z.namelist()
        need(len(set(names))==len(names) and 2<len(names)<=100 and sum(f.file_size for f in z.infolist())<=2097152)
        need(all(f.compress_type==zipfile.ZIP_STORED and f.file_size<=131072 and
                 (f.filename in ('reversaship-ops','SHA256SUMS') or re.fullmatch(r'perfil/[a-zA-Z0-9_]+\.py', f.filename)) for f in z.infolist()))
        need(z.testzip() is None)
        entry=z.read('reversaship-ops')
        need(sha(entry)==ENTRY)
        if not os.path.lexists(NEXT):
            with tempfile.TemporaryDirectory(dir=NEXT.parent) as tmp:
                stage=Path(tmp)/'geracao'
                stage.mkdir(mode=0o700)
                conf=stage/MODULES
                conf.mkdir(mode=0o700)
                (stage/STATE).mkdir(mode=0o700)
                put(stage/'anterior',before,0o700)
                for k in z.namelist():
                    if k.startswith('perfil/'):
                        need(k=='perfil/'+Path(k).name and k.endswith('.py'))
                        put(conf/Path(k).name,z.read(k))
                valid(stage)
                sync(conf)
                sync(stage)
                stage.rename(NEXT)
                sync(NEXT.parent)
    valid(NEXT)
    with tempfile.TemporaryDirectory(dir=CMD.parent) as tmp:
        entryfile=Path(tmp)/'entrada'
        put(entryfile,entry,0o700)
        baseline()
        need(body(CMD,0o700)==before)
        os.replace(entryfile,CMD)
        sync(CMD.parent)
    need(sha(body(CMD,0o700))==ENTRY)
    return 'ready'


def receive():
    need(sys.flags.isolated and os.getuid()==os.geteuid()==0 and os.uname().machine=='x86_64')
    global params,BASE,BOX,NEXT,PLAN,PREVIOUS,OLD_PLAY,PIN,ENTRY,PLAY,SIZE,MODULES,STATE
    os.umask(0o077)
    data=sys.stdin.buffer.read(540001)
    need(0<len(data)<=540000 and sha(data)==SEAL)
    header,raw=data.split(b'\n',1)
    need(len(header)<4096)
    params=json.loads(header)
    name=lambda s: re.fullmatch('[a-z][a-z0-9-]{0,47}',s)
    need(all(name(params[k]) for k in ('root','generation','state','modules')))
    need(name(params['archivePrefix']) and re.fullmatch(r'[a-z][a-z0-9_-]{0,47}\.json',params['sealFile']))
    need(params['root'].startswith('reversaship-') and (not params['current'] or name(params['current'])))
    root=Path('/var/lib')/params['root']
    BASE=root/params['current']
    MODULES,STATE=params['modules'],params['state']
    BOX=BASE/STATE
    NEXT=root/params['generation']
    need(NEXT not in (BASE,BOX,BASE/MODULES) and MODULES!=STATE)
    PLAN,PREVIOUS,OLD_PLAY,PIN,ENTRY,PLAY,SIZE=(params[k] for k in ('plan','priorEntry','priorPlay','hash','entry','play','size'))
    need(re.fullmatch('[0-9a-f]{64}',PLAN) and params['action']=='replace')
    trusted(root,0o700,True)
    for p in (*CMD.parents,*BASE.parents):
        trusted(p,directory=True)
    trusted(BASE,0o700,True)
    trusted(BOX,0o700,True)
    need(raw in (b'?',b'!') or (len(raw)==SIZE and sha(raw)==PIN))
    fd=os.open(root,os.O_DIRECTORY|os.O_NOFOLLOW)
    try:
        fcntl.flock(fd,fcntl.LOCK_EX|fcntl.LOCK_NB)
        with trusted(BOX/'lock',0o600).open('rb') as lock:
            fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
            return replace(raw)
    finally:os.close(fd)


if __name__=='__main__':
    try:print(receive())
    except Exception:print('conflict')
