import unittest
from unittest.mock import patch
from types import SimpleNamespace
import accounts
from runner import league_options
from app import validate

class ArenaChanges(unittest.TestCase):
    def test_free_access_and_exports(self):
        user=SimpleNamespace(account={'id':'guest:test','tier':'free','guest':True,'owner':False})
        config={'rounds':10,'games_per_round':20,'debug_logging':True,'offline_logging':True}
        self.assertIsNone(accounts.reserve(user,config))
        self.assertEqual(config['export_tier'],'pro')
        self.assertTrue(accounts.allowed_export('team.log','free'))
        self.assertIsNone(accounts.quota_status(user.account)['remaining_games'])
        with self.assertRaises(ValueError): accounts.reserve(user,{'rounds':501,'games_per_round':1})
    def test_league_settings_and_validation(self):
        self.assertEqual(league_options('school'),{'fullstate_l':'true','fullstate_r':'true','stamina_capacity':150000,'stamina_max':10000,'hear_max':11})
        self.assertEqual(league_options('university')['fullstate_l'],'false')
        with self.assertRaises(ValueError): league_options('unknown')
        team={'name':'Team','directory':'.','command':'./start.sh'}
        config={'rounds':1,'games_per_round':1,'synch_mode':True,'left':team,'right':team.copy()}
        self.assertEqual(validate(config)['league'],'university')
        config['league']='unknown'
        with self.assertRaises(ValueError): validate(config)

if __name__=='__main__': unittest.main()
