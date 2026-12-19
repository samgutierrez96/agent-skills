#!/usr/bin/env python3
"""Portable Zendesk entry to the installed shared read-only browser pilot.

No workflow planning, model choice or customer action is implemented here.
"""
from pathlib import Path
import hashlib
import re
import runpy
import sys


def main():
    project = Path(__file__).resolve().parents[3]
    shared = Path.home()/'.codex/skills/browser-navigation/scripts/project_browser_mcp.py'
    if not shared.is_file():
        raise SystemExit('The shared project-browser adapter is not installed. No browser action was started.')
    if not sys.argv[1:]:
        runpy.run_path(str(shared),run_name='__main__',init_globals={
            'PROJECT_ROOT':project,'OWNER_ROUTE':'zendesk'})
        return
    automatic = len(sys.argv) == 4 and sys.argv[1] == '--inbox-binding' and re.fullmatch('[a-f0-9]{64}',sys.argv[3])
    if not (automatic or len(sys.argv) == 3 and sys.argv[1] == '--router-binding') or not re.fullmatch('[a-f0-9]{64}',sys.argv[2]):
        raise SystemExit('Invalid Router browser binding.')
    api = runpy.run_path(str(shared))
    service = api['ProjectBrowserService'](project, 'zendesk')
    expected = sys.argv[2]

    class BoundReader:
        def call(self, name, arguments):
            if name == 'read_browser':
                job = arguments.get('job') if isinstance(arguments, dict) else None
                ticket = job.get('ticketId') if isinstance(job, dict) else None
                if type(ticket) is not int or hashlib.sha256(str(ticket).encode()).hexdigest() != expected:
                    raise api['ProjectError']('Wrong ticket for this trial. No browser job submitted.')
                if automatic:
                    deployment = service._backend().deployment
                    if (deployment.get('promptSha256') != sys.argv[3]
                            or deployment['workerContract'].get('automaticInboxDrafts') is not True):
                        raise api['ProjectError']('Automatic inbox reads are not approved on this worker. No job submitted.')
            return service.call(name, arguments)

    try:
        api['serve'](BoundReader())
    finally:
        service.close()


if __name__ == '__main__':
    main()
