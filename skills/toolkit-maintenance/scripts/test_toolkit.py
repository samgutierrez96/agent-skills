"""Offline integration test. Only registered files are copied, never customer chats."""
from pathlib import Path
import json
import subprocess
import sys
import tempfile
import unittest
import zipfile

sys.dont_write_bytecode=True
import toolkit as t


class Release(unittest.TestCase):
    def test_lifecycle(self):
        real=Path.home().resolve()
        with tempfile.TemporaryDirectory(prefix="toolkit-check-") as temp:
            home=Path(temp).resolve()
            def copy(rel):
                data=t.read(real,rel)
                f=home/rel
                f.parent.mkdir(parents=True,exist_ok=True)
                f.write_bytes(data)
                return f
            repo="Documents/agent-skills/"
            path="Documents/XA AI Toolkit/"
            root=home/path
            baseline=copy(path+"Maintenance/baseline.json")
            base=json.loads(baseline.read_bytes())
            index=copy(repo+"shared/source-inventory.json")
            catalog=json.loads(index.read_bytes())
            def run(*args,ok=True):
                proc=subprocess.run([sys.executable,"-B",str(Path(t.__file__).resolve()),*args,
                        "--home",str(home)],capture_output=True,text=True)
                self.assertEqual(proc.returncode==0,ok,proc.stderr+proc.stdout)
                return json.loads(proc.stdout) if proc.stdout else {}
            for row in catalog["files"]:
                if t.scoped(row["destination"]):
                    copy(repo+row["destination"])
                    if not row["destination"].endswith("/references/claude-original.md"):
                        copy(row["source"])
            for pkg in (t.ALL,t.GUIDE,t.DEMO):
                for f in t.FILES[pkg]:
                    copy(path+pkg+"/"+f)
                    if pkg!=t.ALL: copy(path+t.ALL+"/"+pkg+"/"+f)
            for spec in base["archives"].values(): copy(path+spec["path"])
            current=run("audit")
            self.assertEqual(current["status"],"current")
            before=baseline.read_bytes()
            target=next(x for x in catalog["files"] if x["destination"]=="skills/xa-quick-slack/SKILL.md")
            file=home/repo/target["destination"]
            file.write_bytes(file.read_bytes()+b"\nFixture: check a Slack link.\n")
            self.assertTrue(run("audit",ok=False)["blockers"])
            (home/target["source"]).write_bytes(file.read_bytes())
            target["sha256"]=t.sha(file.read_bytes())
            index.write_bytes(t.encode(catalog))
            change=run("audit")
            self.assertIn("Workflow reference: xa-quick-slack",change["review"])
            self.assertEqual(change["source_changes"],[target["destination"]])
            source_only=run("build","--version",str(int(base["version"].split(".")[0])+5)+".0",
                            "--summary","Reviewed Slack guidance. No learner changes.","--review",change["review_id"])
            self.assertIn("No team update needed",(Path(source_only["directory"])/"Team announcement draft.txt").read_text())
            # Simulate an outdated button, then a reviewed change to an exercise.
            guide=root/t.ALL/"App guide.html"
            orig=guide.read_bytes()
            guide.write_bytes(orig.replace(b"XA post-call notes",b"wrong text"))
            self.assertEqual(run("audit",ok=False)["status"],"blocked")
            guide.write_bytes(orig)
            exercise=root/t.ALL/"Practice calls.txt"
            exercise.write_bytes(exercise.read_bytes()+b"\nFictional practice correction.\n")
            private=root/t.ALL/"private profile.txt"
            private.write_bytes(b"PRIVATE FIXTURE")
            update=run("audit")
            self.assertEqual(update["packages"],[t.ALL])
            rev=base["version"]+".1" if base["version"].count(".")==1 else str(int(base["version"].split(".")[0])+1)+".0"
            args=["build","--version",rev,"--summary","Revised a fictional practice exercise.","--review"]
            run(*args,change["review_id"],ok=False)
            info=run(*args,update["review_id"])
            self.assertFalse(info["sent"])
            self.assertEqual(info["rebuilt"],[t.ALL])
            folder=Path(info["directory"])
            with zipfile.ZipFile(folder/(t.ALL+" "+rev+".zip")) as z:
                self.assertNotIn(t.ALL+"/"+private.name,z.namelist())
                self.assertEqual(z.read(t.ALL+"/"+exercise.name),exercise.read_bytes())
            self.assertEqual(baseline.read_bytes(),before)
            run(*args,update["review_id"],ok=False)
            draft=folder/"Team announcement draft.txt"
            msg=draft.read_bytes()
            self.assertIn(b"NOT SENT",msg)
            self.assertIn(b"Revised", (folder/"Release notes.md").read_bytes())
            draft.write_bytes(msg+b"changed")
            accept=["accept","--version",rev,"--review",info["approval_id"]]
            run(*accept,ok=False)
            draft.write_bytes(msg)
            run(*accept)
            self.assertEqual(run("audit")["status"],"current")
            self.assertEqual((root/"Maintenance"/("baseline-"+base["version"]+".json")).read_bytes(),before)
            # A shared rule affects both training areas but doesn't package raw policies.
            item=next(x for x in catalog["files"] if x["destination"]=="skills/opshub-context/SKILL.md")
            data=(home/repo/item["destination"]).read_bytes()+b"\nFixture clarification.\n"
            for rel in (repo+item["destination"],item["source"]): (home/rel).write_bytes(data)
            item["sha256"]=t.sha(data)
            index.write_bytes(t.encode(catalog))
            updated=run("audit")
            self.assertIn(t.ACTIONS,updated["review"])
            full=run("build","--full","--version",str(int(rev.split(".")[0])+1)+".0",
                     "--summary","Isolated release rehearsal.","--review",updated["review_id"])
            self.assertEqual(set(full["rebuilt"]),set(t.FILES))
            print("PASS: source/mirror drift, outdated prompt, scope, changed-input rejection, selective build, "
                  "excluded profile, release notes, unsent draft, tamper rejection, local acceptance, shared routing and full build")


if __name__=="__main__":
    unittest.main()
