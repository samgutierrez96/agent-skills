import importlib.util
import io
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import Mock

spec=importlib.util.spec_from_file_location('project_browser_mcp',Path(__file__).with_name('project_browser_mcp.py'))
module=importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class ProjectBrowserTests(unittest.TestCase):
    def setUp(self):
        self.folder=tempfile.TemporaryDirectory()
        self.addCleanup(self.folder.cleanup)
        self.root=Path(self.folder.name)
        self.profile=self.root/'profile.json'
        self.profile.write_text(json.dumps({'enabled':True,'backend':'gumloop',
            'projectRoot':str(self.root),'ownerRoute':'zendesk'}))
        self.profile.chmod(0o600)
        self.backend=Mock()
        self.backend.status.return_value={'backend':'gumloop','read_only':True,'runtime_started':False}
        self.backend.read.return_value={'id':'fixture-session','state':'completed'}
        self.factory=Mock(return_value=self.backend)
        self.service=module.ProjectBrowserService(self.root,profile_path=self.profile,backend_factory=self.factory)
        self.job={'ticketId':42,'jobId':'fixture-job-42','kind':'scoped_read',
            'startUrl':'https://opshub.apps.opendoor.com/property/fixture-address',
            'targetBinding':{'address_id':'fixture-address'},'requiredEvidence':['Current header only']}

    def test_initialize_and_tool_discovery_never_load_profile_or_start_backend(self):
        self.profile.unlink()
        source=io.StringIO('\n'.join(json.dumps(row) for row in [
            {'jsonrpc':'2.0','id':1,'method':'initialize','params':{'protocolVersion':'2024-11-05'}},
            {'jsonrpc':'2.0','method':'notifications/initialized'},
            {'jsonrpc':'2.0','id':2,'method':'tools/list'}])+'\n')
        target=io.StringIO();module.serve(self.service,source,target)
        rows=[json.loads(line) for line in target.getvalue().splitlines()]
        self.assertEqual(len(rows),2)
        self.assertEqual(rows[0]['result']['protocolVersion'],'2024-11-05')
        self.assertIn('explicitly selects',rows[0]['result']['instructions'])
        self.assertEqual({row['name'] for row in rows[1]['result']['tools']},{'read_browser','wait_browser','pilot_status'})
        self.factory.assert_not_called()

    def test_no_trial_selection_never_opens_connection_or_profile(self):
        for value in ({'job':self.job},{'trial_selected':False,'job':self.job},{'trial_selected':'true','job':self.job}):
            with self.assertRaises(module.ProjectError):
                self.service.call('read_browser',value)
        self.factory.assert_not_called()

    def test_wrong_project_owner_or_public_profile_is_rejected(self):
        for update in ({'ownerRoute':'xa-notes'},{'projectRoot':'/another/project'},{'projectRoot':''},{'enabled':False}):
            data=json.loads(self.profile.read_text());data.update(update);self.profile.write_text(json.dumps(data))
            with self.assertRaises(module.ProjectError):self.service.call('pilot_status',{})
            self.profile.write_text(json.dumps({'enabled':True,'backend':'gumloop','projectRoot':str(self.root),'ownerRoute':'zendesk'}))
        self.profile.chmod(0o644)
        with self.assertRaises(module.ProjectError):self.service.call('pilot_status',{})
        self.factory.assert_not_called()

    def test_valid_bounded_read_keeps_exact_ticket_and_uses_one_warm_backend(self):
        value=self.service.call('read_browser',{'trial_selected':True,'job':self.job})
        self.assertEqual(value['id'],'fixture-session')
        request=self.backend.read.call_args.args[0]
        self.assertEqual(request['ownerSkill'],'zendesk-record-retrieval')
        self.assertEqual(request['targetBinding'],{'address_id':'fixture-address','ticket_id':42})
        self.assertEqual(request['requiredEvidence'],['Current header only'])
        self.service.call('read_browser',{'trial_selected':True,'job':{**self.job,'jobId':'second-fixture'}})
        self.assertEqual(self.factory.call_count,1)

    def test_ticket_mismatch_unbounded_code_and_bad_wait_fail_before_backend(self):
        for job in ({**self.job,'targetBinding':{'ticket_id':43}},{**self.job,'browser_code':'forbidden'},
                    {**self.job,'ticketId':True},{**self.job,'ticketId':0},{**self.job,'kind':'write'},
                    {**self.job,'startUrl':'https://ops.example.test/agent/tickets/43'},
                    {**self.job,'startUrl':'https://ops.example.test/customers/another','targetBinding':{'customer_id':'fixture'}},
                    {**self.job,'startUrl':'https://ops.example.test/property/fixture-address/flip/OTHER'},
                    {**self.job,'startUrl':'https://ops.example.test/admin'}):
            with self.assertRaises(module.ProjectError):
                self.service.call('read_browser',{'trial_selected':True,'job':job})
        for timeout in (0,True,60001):
            with self.assertRaises(module.ProjectError):
                self.service.call('read_browser',{'trial_selected':True,'job':self.job,'timeout_ms':timeout})
        self.factory.assert_not_called()

    def test_contract_failure_never_submits(self):
        self.backend.read.side_effect=module.ProjectError('Unsupported target')
        with self.assertRaises(module.ProjectError):
            self.service.call('read_browser',{'trial_selected':True,'job':self.job})
        self.assertEqual(self.backend.read.call_count,1)

    def test_qualified_and_transaction_paths_are_exact(self):
        binding={**self.job['targetBinding'],'flip_token':'fixture-flip'}
        for suffix in ('/flips','/flip/fixture-flip/resale','/flip/fixture-flip/acquisition'):
            self.service.call('read_browser',{'trial_selected':True,'job':{
                **self.job,'startUrl':self.job['startUrl']+suffix,'targetBinding':binding}})
        for suffix in ('/flip/other/resale','/flips/anything','/flip/fixture-flip/edit',
                       '/flips?token=x','/../another','/flip/fixture-flip/%2F'):
            with self.assertRaises(module.ProjectError):
                self.service.call('read_browser',{'trial_selected':True,'job':{
                    **self.job,'startUrl':self.job['startUrl']+suffix,'targetBinding':binding}})
        self.assertEqual(self.backend.read.call_count,3)

    def test_listing_without_deployed_origin_never_connects(self):
        backend=object.__new__(module.ConfiguredBackend)
        backend.deployment={'workerContract':{'allowedOrigins':[module.OPS]}}
        backend.read=Mock()
        self.service.backend=backend
        for site,surface,path in [('https://investments.apps.opendoor.com','mls','fixture-address'),
                                  ('https://www.opendoor.com','public_listing','aid_fixture-address')]:
            job={**self.job,'startUrl':site+'/properties/'+path,'readerOptions':{'surface':surface}}
            with self.assertRaisesRegex(module.ProjectError,'No job submitted'):
                self.service.call('read_browser',{'trial_selected':True,'job':job})
            with self.assertRaisesRegex(module.ProjectError,'address-matched'):
                self.service.call('read_browser',{'trial_selected':True,'job':{**job,'startUrl':job['startUrl']+'-other'}})
        backend.read.assert_not_called()

    def test_only_one_bound_wait_for_slow_property_read(self):
        args={'trial_selected':True,'job':{**self.job,'readerOptions':{
            'surface':'qualified_flips','expectedAddress':'100 Fixture Way, Test City, CA 90000'}}}
        pending=dict(id='same',session_id='same',source_revision='v1',outcome='still_processing',
                     state='running',polls=12,coordinator_wait_ms=30000)
        self.backend.read.return_value=pending
        self.backend.wait.return_value=dict(id='same',session_id='same',source_revision='v1',
            state='completed',polls=2,coordinator_wait_ms=2500,usage={'credit_cost':8})
        value=self.service.call('read_browser',args)
        self.backend.read.assert_called_once()
        self.backend.wait.assert_called_once_with('same',timeout_ms=25000)
        self.assertEqual((value['polls'],value['coordinator_wait_ms'],value['usage']['credit_cost']),(14,32500,8))
        self.assertTrue(value['wait_consumed'])
        self.backend.wait.return_value=pending
        self.assertEqual(self.service.call('read_browser',args)['state'],'needs_review')
        for change in ({'session_id':'other'},{'source_revision':'v2'}):
            self.backend.wait.return_value={**pending,**change}
            with self.assertRaises(module.ProjectError):
                self.service.call('read_browser',args)
        self.backend.wait.reset_mock()
        for change in ({'state':'needs_input'},{'pending_approvals':[1]},{'state':'blocked'},
                       {'outcome':'status_read_timeout'},{'session_id':None},{'id':'other'},{'state':'completed'}):
            self.backend.read.return_value={**pending,**change}
            self.service.call('read_browser',args)
        self.backend.read.return_value=pending
        self.service.call('read_browser',{**args,'timeout_ms':1000})
        self.backend.wait.assert_not_called()

    def test_wait_uses_original_interaction_without_another_read(self):
        self.service.call('wait_browser',{'trial_selected':True,'session_id':'original-fixture','timeout_ms':1000})
        self.backend.wait.assert_called_once_with('original-fixture',timeout_ms=1000)
        self.backend.read.assert_not_called()
        with self.assertRaises(module.ProjectError):self.service.call('update_agent',{})

    def test_protocol_validation_errors_are_returned_without_resubmission(self):
        source=io.StringIO('not json\n'+json.dumps({'jsonrpc':'2.0','id':1,'method':'tools/call',
            'params':{'name':'read_browser','arguments':{'job':self.job}}})+'\n')
        target=io.StringIO();module.serve(self.service,source,target)
        rows=[json.loads(line) for line in target.getvalue().splitlines()]
        self.assertEqual(rows[0]['error']['code'],-32700)
        self.assertTrue(rows[1]['result']['isError'])
        self.factory.assert_not_called()

    def test_status_is_configuration_only_not_remote_health(self):
        result=self.service.call('pilot_status',{})
        self.assertFalse(result['runtime_started'])
        self.backend.read.assert_not_called()
        self.backend.prepare.assert_not_called()


if __name__=='__main__':unittest.main()
