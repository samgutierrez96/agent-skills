"""Offline, review-gated release management for the Experience AI Toolkit."""
import argparse
import hashlib
import io
import json
import os
import posixpath
import re
import tempfile
import zipfile
from pathlib import Path

SETUP, NOTES = "xa-assistant-setup", "xa-notes-practice"
GUIDE, DEMO, ALL = "ChatGPT Work practice", "Connected Notes preview", "Experience AI Toolkit"
REF = "OpsHub and skills.txt"
P1, P2 = "Prompts/1 Setup.txt", "Prompts/2 Notes.txt"
START = "START HERE.html"
PILOT = "adapters/experience-pilot/"
NAMES = "xa-notes xa-quick-slack zendesk-record-retrieval kb-answer-for-callers agent-verification xa-admin-account-merge zendesk-ticket-merge opshub-context browser-navigation".split()
ACTIONS = "OpsHub reference and connected demo: verify create, edit, delete, confirmation and permissions"
APP = "App guide and ChatGPT Work steps 1-6: review setup, file and menu instructions"
CALL = "Practice calls and steps 7-9: review shorthand, fields and correction example"
FILES = {
    SETUP: [SETUP+"/SKILL.md", SETUP+"/references/workflow-boundaries.md"],
    NOTES: [NOTES+"/SKILL.md"],
    GUIDE: [START, P2, REF, "Lesson/Transcript.txt", "ChatGPT Work setup.mp4",
            *["Lesson/%s.mp4" % i for i in range(1, 10)]],
    DEMO: [START, REF, "Posting.mp4"],
    ALL: [START, "App guide.html", "START HERE.txt", "Practice calls.txt",
          "My profile template.txt", REF, P1, P2, "Training/Lesson.html",
          "Training/Transcript.txt", "Training/First practice note.mp4",
          *["Training/Lesson/%s.png" % i for i in range(1, 8)]]
}
OPTION = "Optional uploads/"
UNSAFE = re.compile(r"/Users/|~/|gumloop|mcp__|sk-[\w-]{16,}|-----BEGIN .*PRIVATE KEY|"
                    r"[\w.+-]+@[\w.-]+\.\w+|https?://[^/\s]*opendoor|"
                    r"\b\d{3}[-. ]?\d{3}[-. ]?\d{4}\b|(?:api_key|password|secret)\s*[:=]\s*\S+", re.I)


def require(ok, msg):
    if not ok:
        raise ValueError(msg)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def encode(obj):
    return (json.dumps(obj, sort_keys=True, indent=2, ensure_ascii=False)+"\n").encode()


def read(root, rel):
    path = root / rel
    require(not Path(rel).is_absolute() and ".." not in Path(rel).parts and
            path.resolve() == path and path.is_file(), "Missing or unsafe: "+rel)
    return path.read_bytes()


def scoped(path):
    return path.startswith(PILOT) or any(path.startswith(base+n+"/")
        for n in NAMES for base in ("skills/", "adapters/codex/"))


def sources(repo, home):
    rows = json.loads(read(repo, "shared/source-inventory.json"))["files"]
    hashes, errors = {}, []
    for row in rows:
        d = row["destination"]
        if not scoped(d):
            continue
        require(d not in hashes, "Duplicate inventory entry: "+d)
        try:
            data = read(repo, d)
            hashes[d] = sha(data)
            if hashes[d] != row["sha256"]:
                errors.append("Inventory mismatch: "+d)
            if row.get("editable") is False and d == "skills/kb-answer-for-callers/references/claude-original.md":
                continue  # Archived provenance is not an installed authority.
            src = row["source"]
            require(src.startswith((".codex/skills/", "Documents/ChatGPT Work/", "Documents/XA AI Toolkit/")), "Unknown owner")
            original = read(home, src)
            if d == "skills/zendesk-record-retrieval/ENTRY.md":
                original = original.replace(b"../../AGENTS.md", b"../../adapters/codex/zendesk-record-retrieval/AGENTS.md")
            if data != original:
                errors.append("Active and canonical copies disagree: "+d)
        except (ValueError, OSError):
            errors.append("Check owner and canonical file: "+d)
    for n in NAMES:
        if "skills/"+n+"/SKILL.md" not in hashes:
            errors.append("Missing registered skill: "+n)
    for d in hashes:
        if d.startswith(PILOT) and d[len(PILOT):] not in FILES[SETUP]+FILES[NOTES]:
            errors.append("Review new practice adapter before adding it to the shipping list: "+d)
    for x in FILES[SETUP]+FILES[NOTES]:
        if PILOT+x not in hashes:
            errors.append("Missing registered adapter: "+x)
    return hashes, errors


def validate(pkg, parts):
    for f, b in parts.items():
        require(b, "Empty file: "+f)
        if f.endswith((".txt", ".md", ".html")):
            s = b.decode()
            require(not UNSAFE.search(s), "Review sensitive content in "+f)
            if f.endswith(".html"):
                for rel in re.findall(r'(?:src|href)="([^"]+)"',s.split("<script>")[0]):
                    rel = rel.split("#")[0]
                    if rel and not rel.startswith("https://"):
                        link = posixpath.normpath(posixpath.join(posixpath.dirname(f),rel))
                        targets = set(parts)
                        if pkg == ALL:
                            targets.update(g+"/"+n for g in (GUIDE,DEMO) for n in FILES[g])
                        require(link in targets,"Broken local link: "+f+" to "+link)
    if pkg in (ALL, GUIDE):
        prompt = parts[P2].decode().strip()
        embedded = "App guide.html" if pkg == ALL else START
        require(json.dumps(prompt,ensure_ascii=False) in parts[embedded].decode(), "Stale Notes copy button: "+pkg)
    if pkg == ALL:
        require(json.dumps(parts[P1].decode().strip(),ensure_ascii=False) in parts[START].decode(),"Stale interview button")
    if pkg == DEMO:
        sections = re.findall(r"^\d\. (.+)\n(.+)$",parts[REF].decode(),re.M)
        require(len(sections)==len(NAMES) and all(x in parts[START].decode() for pair in sections for x in pair),
                "Connected demo needs the current nine workflow explanations")


def inputs(root, repo):
    bundle = root / ALL
    files = {}
    for pkg, names in FILES.items():
        if pkg in (SETUP, NOTES):
            parts = {n:read(repo,PILOT+n) for n in names}
        else:
            parts = {n:read(root,pkg+"/"+n) for n in names}
        if pkg in (GUIDE, DEMO):
            for n, b in parts.items():
                require(read(bundle,pkg+"/"+n)==b,"Reconcile standalone and team copies: "+pkg+"/"+n)
        validate(pkg,parts)
        files[pkg]=parts
    for pkg, prompt in [(SETUP,P1),(NOTES,P2)]:
        body=files[pkg][pkg+"/SKILL.md"].decode().split("---\n\n",1)[1].rstrip()
        if pkg == SETUP:
            body+="\n\nBegin with the two sample sentences and wait for my choice."
        require(files[ALL][prompt].decode().rstrip()==body,"Regenerate "+prompt+" and its copy buttons")
    require(files[ALL][P2]==files[GUIDE][P2],"Practice instructions diverged")
    ref=re.sub(rb"^#+ ",b"",files[SETUP][FILES[SETUP][1]],flags=re.M)
    for pkg in (ALL,GUIDE,DEMO):
        require(ref==files[pkg][REF],"Refresh workflow reference: "+pkg)
    return files


def contents(pkg, files, archives):
    if pkg in (SETUP, NOTES):
        return files[pkg]
    result = {pkg+"/"+key:value for key,value in files[pkg].items()}
    if pkg == ALL:
        for name in (GUIDE,DEMO):
            result.update({ALL+"/"+k:v for k,v in contents(name,files,archives).items()})
        for name in (SETUP,NOTES):
            result.update({ALL+"/Skills/"+k:v for k,v in files[name].items()})
            result[ALL+"/"+OPTION+name+".zip"]=archives[name]
    return result


def archive(entries):
    buf=io.BytesIO()
    with zipfile.ZipFile(buf,"w") as z:
        for name,data in sorted(entries.items()):
            z.writestr(zipfile.ZipInfo(name),data,compress_type=zipfile.ZIP_DEFLATED)
    return buf.getvalue()


def verify(data, entries):
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        require(sorted(z.namelist())==sorted(entries),"Unexpected ZIP contents")
        for k,v in entries.items():
            require(z.getinfo(k).file_size==len(v) and z.read(k)==v,"ZIP mismatch: "+k)


def compare(before,after):
    return sorted(k for k in before.keys() | after.keys() if before.get(k)!=after.get(k))


def impacts(delta, dirty):
    review=set()
    pkgs=set(dirty)
    for f in delta:
        if f.startswith(PILOT) and f[len(PILOT):] not in FILES[SETUP]+FILES[NOTES]:
            review.add("Unregistered practice asset: "+f)
        n = f.split("/")[2 if f.startswith("adapters/") else 1]
        if n in (SETUP,NOTES):
            pkgs.add(n)
        if n==SETUP and not f.endswith("workflow-boundaries.md"):
            review.add(APP)
        elif n==NOTES:
            review.update([CALL,"ChatGPT Work steps 4-6: compare copied instructions and ending"])
            pkgs.add(GUIDE)
        else:
            review.add("Workflow reference: "+n)
            if n in ("xa-notes","opshub-context","browser-navigation",SETUP):
                review.add(ACTIONS)
            if n=="xa-notes":
                review.add(CALL)
            if n==SETUP:
                pkgs.update([GUIDE,DEMO])
    if GUIDE in dirty: review.add("Check practice lesson, transcript and video against changed files")
    if DEMO in dirty: review.add(ACTIONS)
    if ALL in dirty: review.add("Check affected setup text, exercises, app guide or slides")
    if pkgs: pkgs.add(ALL)
    return sorted(pkgs),sorted(review)

def version(s):
    require(re.fullmatch(r"(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:\.(?:0|[1-9]\d*))?",s),"Use a numeric release version")
    return tuple(map(int,s.split(".")))


def scan(home, baseline=None):
    repo=home/"Documents/agent-skills"
    root=home/"Documents/XA AI Toolkit"
    sources_now,errors=sources(repo,home)
    state={"sources":sources_now,"inputs":{},"archives":{}}
    report={"blockers":errors,"source_count":len(sources_now)}
    if baseline is None:
        prev={"sources":json.loads(read(root,"Checks/ops-0.3/reviewed-sources.json"))}
    else:
        prev=baseline
    delta=compare(prev["sources"], sources_now)
    report["source_changes"]=delta
    files={}
    for pkg, names in FILES.items():
        for f in names:
            key=pkg+"/"+f
            try:
                data=read(repo,PILOT+f) if pkg in (SETUP,NOTES) else read(root,key)
                state["inputs"][key]=sha(data)
            except (OSError,ValueError):
                errors.append("Missing or unsafe input: "+key)
    changes=compare(prev.get("inputs",state["inputs"]),state["inputs"])
    changed={key.split("/",1)[0] for key in changes}
    report["training_changes"]=changes
    try:
        files=inputs(root,repo)
    except (OSError,ValueError,IndexError) as e:
        errors.append("Package validation: "+str(e))
    archives={}
    for pkg in FILES:
        if baseline is None:
            path={SETUP:ALL+"/"+OPTION+SETUP,NOTES:ALL+"/"+OPTION+NOTES,ALL:ALL+" 0.3"}.get(pkg,pkg)+".zip"
        else:
            path=prev["archives"][pkg]["path"]
        try:
            data=read(root,path)
            if baseline is not None:
                require(sha(data)==prev["archives"][pkg]["sha256"],"Approved archive differs")
            if files and (baseline is None or not changes):
                verify(data,contents(pkg,files,archives))
            archives[pkg]=data
            state["archives"][pkg]={"path":path,"sha256":sha(data)}
        except (OSError,ValueError,KeyError,zipfile.BadZipFile):
            errors.append("Missing or inconsistent approved archive: "+pkg)
    pkgs,review=impacts(delta,changed)
    report.update(packages=pkgs,review=review)
    if report["training_changes"]:
        for item in changes:
            f=item.split("/",1)[-1]
            if f in (P1, "App guide.html", "My profile template.txt"):
                review.append(APP)
            if f in (P2, "Practice calls.txt"):
                review.append(CALL)
            if f == REF:
                review.append(ACTIONS)
            clip=re.fullmatch(r"Lesson/([1-9])\.mp4",f)
            if clip:
                review.append("App setup segment "+clip[1] if int(clip[1])<=6 else "Notes workflow segment "+clip[1])
                review.append("Compare standalone 91-second video and transcript")
        review=sorted(set(review))
    if baseline is None and delta: errors.append("0.3 does not match its reviewed source list")
    report["status"]="blocked" if errors else "review" if delta or changes else "current"
    report["baseline"]=prev.get("version","0.3")
    report["review_id"]=sha(encode([prev,state,review]))
    return report,state,files,archives


def package(home,base,rev,review_id,summary,force=False):
    root=home/"Documents/XA AI Toolkit"
    report,state,files,archives=scan(home,base)
    require(not report["blockers"],"Resolve audit blockers before rebuilding")
    require(report["review_id"]==review_id,"Inputs changed since review. Audit again.")
    require(version(rev)>version(base["version"]),"Use a newer archive revision")
    require(report["status"]=="review" or force,"No change. Use an explicit full rebuild if needed.")
    require(10<=len(summary)<=400 and not UNSAFE.search(summary) and not re.search(r"[\r\n<>@]|https?:",summary),
            "Supply a short, reviewed, non-sensitive summary")
    out=root/"Maintenance"/"Candidates"/rev
    require(not out.is_symlink() and not out.exists() and out.resolve()==out,"Candidate exists or unsafe output path")
    changed=set(report["packages"])
    if force: changed=set(FILES)
    if not changed: changed={ALL}  # Reviewed source-only revision, payload may be identical.
    payload={}
    for pkg in FILES:
        entries=contents(pkg,files,archives)
        if pkg in changed:
            archives[pkg]=archive(entries)
        verify(archives[pkg],entries)
        name=pkg+" "+rev+".zip"
        if pkg in changed or pkg==ALL:
            payload[name]=archives[pkg]
            state["archives"][pkg]={"path":str(out.relative_to(root)/name),"sha256":sha(archives[pkg])}
    state["version"]=rev
    if report["source_changes"] and not report["training_changes"]:
        report["payload_note"]="Reviewed source only. No changes to the teammate files."
    notes=("# Experience AI Toolkit "+rev+"\n\n"+summary+"\n\n"+
           (report.get("payload_note","")+"\n" if "payload_note" in report else "")+
           "Archive revision "+rev+" follows "+base["version"]+". Lesson labels identify the content edition.\n\n"
           "Verified packages: "+", ".join(sorted(changed))+".\n"
           "Only setup and practice Notes are installable. Connected demonstrations are watch-only.\n"
           "Unzip separately. Keep your private writing profile and retest using a fictional call.\n")
    announcement=("DRAFT FOR REVIEW ONLY. NOT SENT.\n\nHi team! The Experience AI Toolkit "+rev+
                  " update is ready for review. "+summary+
                  " Unzip the new copy separately and open START HERE.html. Keep your private writing profile. "
                  "Use only a fictional call to check the practice draft. This kit does not enable live actions.\n")
    if "payload_note" in report:
        announcement="DRAFT FOR REVIEW ONLY. NOT SENT. No team update needed: the reviewed source changes do not change the practice materials.\n"
    payload.update({"Release notes.md":notes.encode(),"Team announcement draft.txt":announcement.encode(),
                    "Review.json":encode(report),"Candidate.json":encode(state)})
    # Stage beside the candidate. A failed write cannot promote a partial release.
    out.parent.mkdir(mode=0o700,parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.parent) as temp:
        stage=Path(temp)/"verified"
        stage.mkdir(mode=0o700)
        for name,b in payload.items():
            (stage/name).write_bytes(b)
            require(read(stage,name)==b,"Could not verify staged file")
        require(not out.exists(),"Concurrent release")
        stage.rename(out)
    return {"status":"candidate only","directory":str(out),"approval_id":sha(encode({k:sha(v) for k,v in payload.items()})),
            "rebuilt":sorted(changed),"sent":False}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action",choices=["init","audit","build","accept"])
    parser.add_argument("--home",type=Path,default=Path.home(),help="Override only for isolated fixtures")
    parser.add_argument("--version")
    parser.add_argument("--review")
    parser.add_argument("--summary")
    parser.add_argument("--full",action="store_true")
    args=parser.parse_args()
    home=args.home.resolve()
    root=home/"Documents/XA AI Toolkit"
    folder=root/"Maintenance"
    require(folder.resolve()==folder,"Unsafe maintenance directory")
    ptr=folder/"baseline.json"
    if args.action=="init":
        require(not ptr.exists(),"Baseline already exists")
        result,state,_,_=scan(home)
        if not result["blockers"]:
            folder.mkdir(mode=0o700,exist_ok=True)
            with ptr.open("xb") as fp: fp.write(encode(dict(state,version="0.3")))
    else:
        base=json.loads(read(folder,"baseline.json"))
        if args.action=="audit":
            result=scan(home,base)[0]
        elif args.action=="build":
            result=package(home,base,args.version or "",args.review,args.summary or "",args.full)
        else:
            rev=args.version or ""
            require(version(rev)>version(base["version"]),"Not a new candidate")
            out=folder/"Candidates"/rev
            require(out.resolve()==out,"Invalid candidate path")
            digest=sha(encode({f.name:sha(read(out,f.name)) for f in out.iterdir()}))
            require(args.review==digest,"Candidate has changed or approval does not match")
            candidate=json.loads(read(out,"Candidate.json"))
            require(rev==candidate["version"],"Version mismatch")
            old_review=json.loads(read(out,"Review.json"))
            require(scan(home,base)[0]["review_id"]==old_review["review_id"],"Baseline or inputs changed")
            require(scan(home,candidate)[0]["status"]=="current","Candidate verification failed")
            with (folder/("baseline-"+base["version"]+".json")).open("xb") as fp: fp.write(encode(base))
            with tempfile.NamedTemporaryFile(dir=folder,delete=False) as fp: fp.write(encode(candidate))
            os.replace(fp.name,ptr)
            result={"status":"local baseline accepted","version":rev,"sent":False}
    print(json.dumps(result,indent=2))
    return 2 if result.get("blockers") else 0


if __name__=="__main__":
    try:
        raise SystemExit(main())
    except (ValueError,KeyError,OSError,zipfile.BadZipFile) as e:
        raise SystemExit("Stopped: "+str(e))
