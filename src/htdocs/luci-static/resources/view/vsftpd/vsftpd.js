/*
 * Copyright (c) 2026 Tano Systems. All Rights Reserved.
 * Author: Dmitry Gold <mail@pc-rzn.ru>
 *
 * Adapted for the stock vsftpd init script (single UCI section `global`).
 */

'use strict';
'require rpc';
'require form';
'require uci';

var callInitList = rpc.declare({
	object: 'luci',
	method: 'getInitList',
	params: [ 'name' ],
	expect: { '': {} },
	filter: function(res) {
		for (var k in res)
			return +res[k].enabled;
		return null;
	}
});

var callInitAction = rpc.declare({
	object: 'luci',
	method: 'setInitAction',
	params: [ 'name', 'action' ],
	expect: { result: false }
});

return L.view.extend({
	load: function() {
		return Promise.all([
			callInitList('vsftpd'),
			uci.load('vsftpd')
		]);
	},

	render: function(data) {
		var serviceEnabled = data[0];
		var m, s, o;

		m = new form.Map('vsftpd', _('FTP Server Settings'),
			_('On this page you may configure FTP server settings'));

		s = m.section(form.NamedSection, 'global', 'global');
		s.addremove = false;
		s.anonymous = true;

		s.tab('service',  _('Service Settings'));
		s.tab('general',  _('General Settings'));
		s.tab('security', _('TLS Settings'));
		s.tab('logging',  _('Log Settings'));
		s.tab('userlist', _('User List'));

		// -------------------------------------------------------------
		// Service Settings
		// -------------------------------------------------------------
		o = s.taboption('service', form.Flag, 'enabled',
			_('Enable FTP server'),
			_("Run FTP server on system's startup"));
		o.rmempty = false;

		o.cfgvalue = function() {
			return serviceEnabled ? this.enabled : this.disabled;
		};

		o.write = function(section_id, value) {
			uci.set('vsftpd', section_id, 'disabled',
				value == '1' ? '0' : '1');

			if (value == '1') {
				return callInitAction('vsftpd', 'enable').then(function() {
					return callInitAction('vsftpd', 'start');
				});
			}
			else {
				return callInitAction('vsftpd', 'stop').then(function() {
					return callInitAction('vsftpd', 'disable');
				});
			}
		};

		o = s.taboption('service', form.Flag, 'listen',
			_('Listen on IPv4'),
			_('vsftpd will listen on an IPv4 socket'));
		o.default = o.enabled;
		o.rmempty = false;

		o = s.taboption('service', form.Flag, 'listen_ipv6',
			_('Listen on IPv6'),
			_('vsftpd will listen on an IPv6 socket'));
		o.default = o.disabled;
		o.rmempty = false;

		o = s.taboption('service', form.Value, 'listen_port',
			_('Listen Port'));
		o.datatype = 'port';
		o.default = '21';

		o = s.taboption('service', form.Flag, 'mdns',
			_('Announce via mDNS'),
			_('Announce the FTP service via mDNS (Bonjour/Avahi)'));
		o.default = o.disabled;

		o = s.taboption('service', form.Value, 'conf_file',
			_('Custom configuration file'),
			_('Use this vsftpd.conf instead of the settings below (leave empty for UCI mode)'));
		o.datatype = 'file';

		// -------------------------------------------------------------
		// General Settings
		// -------------------------------------------------------------
		o = s.taboption('general', form.Flag, 'local_enable',
			_('Enable local users'),
			_('Allow system users to log in'));
		o.default = o.enabled;
		o.rmempty = false;

		o = s.taboption('general', form.Value, 'local_root',
			_('Local users root directory'),
			_('Leave empty to use the user\'s home directory'));
		o.datatype = 'directory';

		o = s.taboption('general', form.Flag, 'anonymous_enable',
			_('Enable anonymous user'));
		o.default = o.disabled;
		o.rmempty = false;

		o = s.taboption('general', form.Value, 'anon_root',
			_('Anonymous root directory'));
		o.datatype = 'directory';
		o.depends('anonymous_enable', '1');

		o = s.taboption('general', form.Flag, 'write_enable',
			_('Enable write'),
			_('When disabled, all write requests will give permission denied'));
		o.default = o.enabled;
		o.rmempty = false;

		o = s.taboption('general', form.Value, 'local_umask',
			_('File mode umask'),
			_('Uploaded file mode will be 666&thinsp;&minus;&thinsp;umask, directory ' +
			  'mode will be 777&thinsp;&minus;&thinsp;umask'));
		o.datatype = 'uinteger';
		o.default = '022';

		o = s.taboption('general', form.Flag, 'check_shell',
			_('Check users shell'), _('Check the shell of the user for a valid login shell'));
		o.default = o.disabled;

		o = s.taboption('general', form.Flag, 'dirmessage_enable',
			_('Enable directory message'),
			_('A message will be displayed when entering a directory'));
		o.default = o.enabled;

		o = s.taboption('general', form.Value, 'ftpd_banner', _('FTP banner'));

		o = s.taboption('general', form.Flag, 'session_support',
			_('Session support'),
			_('Use utmpx/wtmp session logging (not supported on OpenWrt)'));
		o.default = o.disabled;

		// -------------------------------------------------------------
		// TLS Settings
		// -------------------------------------------------------------
		o = s.taboption('security', form.Flag, 'ssl_enable',
			_('Enable SSL/TLS'),
			_('Requires the vsftpd-tls binary'));
		o.default = o.disabled;

		o = s.taboption('security', form.Flag, 'allow_anon_ssl',
			_('Allow anonymous over TLS'));
		o.default = o.disabled;
		o.depends('ssl_enable', '1');

		o = s.taboption('security', form.Flag, 'force_local_data_ssl',
			_('Force TLS for data connections'));
		o.default = o.disabled;
		o.depends('ssl_enable', '1');

		o = s.taboption('security', form.Flag, 'force_local_logins_ssl',
			_('Force TLS for logins'));
		o.default = o.disabled;
		o.depends('ssl_enable', '1');

		o = s.taboption('security', form.Flag, 'ssl_tlsv1',
			_('Enable TLSv1'));
		o.default = o.enabled;
		o.depends('ssl_enable', '1');

		o = s.taboption('security', form.Flag, 'ssl_sslv2',
			_('Enable SSLv2'), _('Insecure, not recommended'));
		o.default = o.disabled;
		o.depends('ssl_enable', '1');

		o = s.taboption('security', form.Flag, 'ssl_sslv3',
			_('Enable SSLv3'), _('Insecure, not recommended'));
		o.default = o.disabled;
		o.depends('ssl_enable', '1');

		o = s.taboption('security', form.Value, 'rsa_cert_file',
			_('RSA certificate file'));
		o.datatype = 'file';
		o.depends('ssl_enable', '1');

		o = s.taboption('security', form.Value, 'rsa_private_key_file',
			_('RSA private key file'));
		o.datatype = 'file';
		o.depends('ssl_enable', '1');

		// -------------------------------------------------------------
		// Log Settings
		// -------------------------------------------------------------
		o = s.taboption('logging', form.Flag, 'syslog_enable',
			_('Log to syslog'));
		o.default = o.disabled;
		o.rmempty = false;

		o = s.taboption('logging', form.Flag, 'xferlog_enable',
			_('Enable transfer logging'));
		o.default = o.disabled;
		o.rmempty = false;

		o = s.taboption('logging', form.Value, 'xferlog_file',
			_('Log file'));
		o.datatype = 'file';
		o.default = '/var/log/vsftpd.log';
		o.depends('xferlog_enable', '1');

		o = s.taboption('logging', form.Flag, 'xferlog_std_format',
			_('Standard xferlog format'));
		o.default = o.enabled;
		o.depends('xferlog_enable', '1');

		// -------------------------------------------------------------
		// User List
		// -------------------------------------------------------------
		o = s.taboption('userlist', form.Flag, 'userlist_enable',
			_('Enable user list'),
			_('Allow or deny logins from the users listed in the user list file'));
		o.default = o.disabled;

		o = s.taboption('userlist', form.Flag, 'userlist_deny',
			_('Deny listed users'),
			_('When enabled, listed users are denied; when disabled, only listed users are allowed'));
		o.default = o.enabled;
		o.depends('userlist_enable', '1');

		o = s.taboption('userlist', form.Value, 'userlist_file',
			_('User list file'));
		o.datatype = 'file';
		o.depends('userlist_enable', '1');

		return m.render();
	}
});

