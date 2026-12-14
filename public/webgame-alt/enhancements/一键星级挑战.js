(function () {
    var _0x955a05 = (function () {
        var _0x44ad94 = !![];
        return function (_0x34dcb3, _0x156a2a) {
            var _0x547c88 = _0x44ad94 ? function () {
                if (_0x156a2a) {
                    var _0x5d4c03 = _0x156a2a['apply'](_0x34dcb3, arguments);
                    return _0x156a2a = null, _0x5d4c03;
                }
            } : function () {
            };
            return _0x44ad94 = ![], _0x547c88;
        };
    }());
    (function () {
        _0x955a05(this, function () {
            var _0x3bc5e1 = new RegExp('function\x20*\x5c(\x20*\x5c)'),
                _0x2b2c9e = new RegExp('\x5c+\x5c+\x20*(?:[a-zA-Z_$][0-9a-zA-Z_$]*)', 'i'),
                _0x52eed2 = _0x2d8190(_0x2a5e(0x0));
            !_0x3bc5e1['test'](_0x52eed2 + 'chain') || !_0x2b2c9e['test'](_0x52eed2 + _0x2a5e(0x1)) ? _0x52eed2('0') : _0x2d8190();
        })();
    }());
    'use strict';
    var _0x4790f8 = '__star_challenge_enabled', _0x33d04f = typeof unsafeWindow != 'undefined' ? unsafeWindow : window,
        _0xc5e119 = 'NightmareStarAutoHook', _0x52e822 = 'v1.4.17-sys', _0x50135f = 'xyzw_nightmare_star_auto_v1',
        _0x2ed862 = '__nsaNativeRewardBackdropStyleOnly',
        _0x1b1b4c = ['ui_common', 'ui_scale9', 'ui_teamUp', 'ui_nightmare'], _0x508b0e = '自动抽奖',
        _0x22fcfe = '自动挑战', _0x131738 = '开始关卡：', _0x12beb9 = '每关次数：', _0xaf5fc9 = '开始自动攻打',
        _0x4858a7 = _0x2a5e(0x2), _0x836bdf = '总星级：', _0x3fd4df = '第', _0x127600 = '关', _0x38a59b = '星',
        _0x444ab5 = '次', _0x583d3a = '运行中', _0x11e7a6 = '未解锁', _0x26b56e = '未找到星级挑战模块',
        _0x20afbe = '数据已跨周，请先刷新游戏数据', _0x46366f = _0x2a5e(0x3), _0x39b0cf = '自动抽奖完成',
        _0x3b69aa = '自动攻打完成', _0x51bf2d = '已请求停止', _0x555097 = _0x2a5e(0x4), _0x105a1f = '自动攻打中',
        _0x19a85b = '未布阵挑战失败', _0x4117e7 = '未布阵挑战失败', _0xb0fcb4 = '白', _0x20a938 = '绿',
        _0x1cf708 = '蓝', _0x12e980 = '次', _0x5c0a3f = {
            'startBoss': 0x1,
            'timesPerBoss': 0x3,
            'stopAtThreeStar': !![],
            'autoCloseResult': !![],
            'battleWaitMs': 0x249f0,
            'resultCloseDelay': 0x514,
            'actionDelay': 0x7d0,
            'claimDelay': 0x1f4,
            'lotteryDelay': 0x5dc,
            'maxLotteryActions': 0x1f4
        }, _0x22bbb2 = {
            'launcher': [['ui_common', 'daoju_jin']],
            'action': [['ui_common', 'BtnTips']],
            'dropdown': [['ui_teamUp', _0x2a5e(0x5)]],
            'selectItem': [[_0x2a5e(0x6), _0x2a5e(0x7)]],
            'starStrip': [['ui_nightmare', 'NightmareBossStarItem']],
            'rewardBackdrop': [['ui_common', 'BGMask']]
        };
    try {
        var _0x538ee9 = _0x33d04f[_0xc5e119];
        _0x538ee9 && (_0x538ee9['installTimer'] && clearInterval(_0x538ee9[_0x2a5e(0x8)]), _0x538ee9['renderTimer'] && clearTimeout(_0x538ee9['renderTimer']), _0x538ee9[_0x2a5e(0x9)] && clearTimeout(_0x538ee9['nativeDropdownTimer']), _0x538ee9['attempts'] = 0xf423f, _0x538ee9['patched'] = !![], _0x538ee9['dialogOpen'] = ![], _0x538ee9[_0x2a5e(0xa)] = ![]);
    } catch (_0x317f9c) {
    }
    var _0x4c1c87 = _0x33d04f[_0xc5e119] = {
        'version': _0x52e822,
        'patched': ![],
        'attempts': 0x0,
        'starPanelActive': ![],
        'currentPanel': null,
        'runningChallenge': ![],
        'runningLottery': ![],
        'stopRequested': ![],
        'launcher': null,
        'launcherParent': null,
        'nativePanel': null,
        'nativePanelParent': null,
        'nativePanelBody': null,
        'nativePanelBackdrop': null,
        'nativeStatusPopup': null,
        'nativeStatusPopupParent': null,
        'nativeTextStyle': null,
        'teamupTextStyle': null,
        'launcherTextStyle': null,
        'nativePanelWarned': ![],
        'nativeResourceWarned': ![],
        'nativeResourceLoading': ![],
        'nativeResourceLoaded': ![],
        'nativeResourceLastTry': 0x0,
        'renderTimer': null,
        'dialogOpen': ![],
        'nativeSelectOpen': null,
        'nativeDropdownClickBlockUntil': 0x0,
        'nativeDropdowns': {},
        'nativePanelControls': {},
        'nativeDropdownTimer': null,
        'installTimer': null,
        'logs': [],
        'last': 'booting',
        'stats': {
            'challenge': 0x0,
            'challengeFail': 0x0,
            'starRewardClaim': 0x0,
            'starRewardClaimFail': 0x0,
            'lottery': 0x0,
            'lotteryFail': 0x0,
            'currentBoss': 0x0
        },
        'challengeStatus': null,
        'battleWaiters': [],
        'config': null
    };

    function _0x424d05(_0x3d3fcc, _0x3ef208, _0x4c7221, _0x409ad7) {
        var _0x5438b9 = Math['floor'](Number(_0x3d3fcc));
        return !isFinite(_0x5438b9) && (_0x5438b9 = _0x409ad7), _0x5438b9 < _0x3ef208 && (_0x5438b9 = _0x3ef208), _0x5438b9 > _0x4c7221 && (_0x5438b9 = _0x4c7221), _0x5438b9;
    }

    function _0x154423() {
        try {
            localStorage['setItem'](_0x50135f, JSON['stringify'](_0x4c1c87[_0x2a5e(0xb)]));
        } catch (_0x3e1c82) {
        }
    }

    function _0xd6fdec(_0x21ae80) {
        return new Promise(function (_0xe939a4) {
            setTimeout(_0xe939a4, _0x21ae80 || 0x0);
        });
    }

    function _0x25b0ba() {
        try {
            return new Date()['toLocaleTimeString']();
        } catch (_0x3b754f) {
            return String(Date['now']());
        }
    }

    var _0x132e0a = ![];

    function _0x4fb02e(_0x21bffc, _0xf7667) {
        var _0x45c824 = {'at': _0x25b0ba(), 'text': String(_0x21bffc || ''), 'detail': _0xf7667};
        _0x4c1c87['last'] = _0x45c824[_0x2a5e(0xc)], _0x4c1c87[_0x2a5e(0xd)]['push'](_0x45c824);
        while (_0x4c1c87[_0x2a5e(0xd)]['length'] > 0x50) {
            _0x4c1c87[_0x2a5e(0xd)]['shift']();
        }
        return !_0x132e0a && _0xe3c6cd(), _0x45c824;
    }

    function _0x4d282c(_0x57b379, _0x12ce8f, _0x21fc41) {
        try {
            if (_0x57b379 && typeof _0x57b379['get'] == 'function') {
                var _0x4ed830 = _0x57b379['get'](_0x12ce8f);
                return _0x4ed830 == null ? _0x21fc41 : _0x4ed830;
            }
        } catch (_0x12a64d) {
        }
        return _0x21fc41;
    }

    function _0x4451df(_0x5caa97) {
        var _0x2d48cf;
        try {
            _0x2d48cf = _0x33d04f[_0x2a5e(0xe)] || _0x33d04f['require'];
        } catch (_0x23501e) {
        }
        if (typeof _0x2d48cf != 'function') return null;
        try {
            return _0x2d48cf(_0x5caa97);
        } catch (_0x5da37b) {
            return null;
        }
    }

    function _0x204233(_0x55114d) {
        for (var _0x426bca = 0x0; _0x426bca < _0x55114d['length']; _0x426bca++) {
            var _0x91f882 = _0x4451df(_0x55114d[_0x426bca]);
            if (_0x91f882) return _0x91f882;
        }
        return null;
    }

    function _0x1da285(_0x3a58e2, _0x6e42f) {
        if (!_0x3a58e2) return null;
        if (typeof _0x3a58e2 == 'function') return _0x3a58e2;
        _0x6e42f = _0x6e42f || [];
        for (var _0x1e5145 = 0x0; _0x1e5145 < _0x6e42f['length']; _0x1e5145++) {
            var _0x5c132f = _0x6e42f[_0x1e5145];
            if (typeof _0x3a58e2[_0x5c132f] == _0x2a5e(0xf)) return _0x3a58e2[_0x5c132f];
            if (_0x3a58e2[_0x2a5e(0x10)] && typeof _0x3a58e2[_0x2a5e(0x10)][_0x5c132f] == 'function') return _0x3a58e2['default'][_0x5c132f];
        }
        if (typeof _0x3a58e2['default'] == 'function') return _0x3a58e2[_0x2a5e(0x10)];
        var _0x25db85;
        try {
            _0x25db85 = Object[_0x2a5e(0x11)](_0x3a58e2);
        } catch (_0x28fe7e) {
            _0x25db85 = [];
        }
        for (var _0x44f484 = 0x0; _0x44f484 < _0x25db85['length']; _0x44f484++) {
            var _0x4ed807 = _0x3a58e2[_0x25db85[_0x44f484]];
            if (typeof _0x4ed807 == 'function' && _0x4ed807[_0x2a5e(0x12)]) return _0x4ed807;
        }
        return null;
    }

    function _0x57b0dd() {
        return _0x204233([_0x2a5e(0x13), 'launcher/config/Configs', '../../../../launcher/config/Configs', '../../../../../launcher/config/Configs']);
    }

    function _0x4f2f55() {
        return _0x204233(['ModuleManager', '../modules/ModuleManager', _0x2a5e(0x14), '../../../modules/ModuleManager']);
    }

    function _0x342898() {
        var _0x393c29 = _0x204233([_0x2a5e(0x15), 'orange/data/ServerData', '../orange/data/ServerData', '../../orange/data/ServerData', _0x2a5e(0x16)]);
        return _0x393c29 && _0x393c29['ROLE'] || _0x33d04f['ROLE'] || null;
    }

    function _0x2547da() {
        return _0x204233(['data-index', 'generated/data-index', 'orange/generated/data-index', 'extras/orange/generated/data-index', '../../../../extras/orange/generated/data-index', '../../../../../extras/orange/generated/data-index']);
    }

    function _0x1eb994() {
        var _0x4a9411 = _0x204233(['GlobalSignal', 'launcher/common/scripts/GlobalSignal', '../../../../launcher/common/scripts/GlobalSignal', '../../../../../launcher/common/scripts/GlobalSignal']);
        return _0x4a9411 && (_0x4a9411['GlobalSignal'] || _0x4a9411['default'] || _0x4a9411) || null;
    }

    function _0x1840ac() {
        var _0x4797e1 = _0x4f2f55(), _0x33b872 = _0x57b0dd(),
            _0xb1d422 = _0x33b872 && _0x33b872['ModuleType'] && _0x33b872['ModuleType'][_0x2a5e(0x17)];
        try {
            if (_0x4797e1 && typeof _0x4797e1['GET_MODULE'] == _0x2a5e(0xf) && _0xb1d422 != null) return _0x4797e1['GET_MODULE'](_0xb1d422);
        } catch (_0x4df389) {
        }
        try {
            if (_0x4797e1 && _0x4797e1['ModuleManager'] && _0x4797e1['ModuleManager']['instance'] && _0xb1d422 != null) return _0x4797e1[_0x2a5e(0x18)]['instance']['getModule'](_0xb1d422);
        } catch (_0x19d627) {
        }
        return null;
    }

    function _0x384e9b() {
        var _0x5e2b7f = _0x57b0dd(),
            _0x12c55b = _0x5e2b7f && _0x5e2b7f[_0x2a5e(0x19)] && _0x5e2b7f['NightMareStarConf']['list'];
        return Array['isArray'](_0x12c55b) ? _0x12c55b['slice'](0x0, 0x8) : [];
    }

    function _0xe2babf(_0x2e486b) {
        var _0xdfada2 = _0x1840ac(), _0xaaa3b1 = _0xdfada2 && _0xdfada2['extendData'],
            _0xac3c11 = function (_0x32a65e) {
                var _0x507056 = _0x57b0dd();
                try {
                    if (_0x507056 && _0x507056['NightMareStarConf'] && typeof _0x507056['NightMareStarConf']['getByBossId'] == _0x2a5e(0xf)) return _0x507056['NightMareStarConf']['getByBossId'](_0x32a65e);
                } catch (_0x3ce6c6) {
                }
                return _0x384e9b()['filter'](function (_0x512162) {
                    return Number(_0x512162['bossId']) === Number(_0x32a65e);
                })[0x0] || null;
            }(_0x2e486b), _0x424f95 = function (_0x2bd5a1) {
                var _0x4dae76 = _0x2bd5a1 && _0x2bd5a1['extendData'], _0x5cd3ea = _0x384e9b()['length'] || 0x8;
                try {
                    _0x4dae76 && typeof _0x4dae76['starCurBossId'] == 'number' && (_0x5cd3ea = Math['max'](0x1, Math['min'](_0x5cd3ea, _0x4dae76['starCurBossId'])));
                } catch (_0x4b7b12) {
                }
                return _0x5cd3ea;
            }(_0xdfada2), _0x48124a = 0x0, _0x531364 = 0x0, _0x2e4f6c = 0x0;
        try {
            _0x48124a = Number(_0xaaa3b1 && _0xaaa3b1['getStarCountByBossId'](_0x2e486b)) || 0x0;
        } catch (_0xc6ba7d) {
        }
        try {
            _0x531364 = Number(_0xaaa3b1 && _0xaaa3b1[_0x2a5e(0x1a)](_0x2e486b)) || 0x0;
        } catch (_0x456dca) {
        }
        try {
            _0x2e4f6c = Number(_0xaaa3b1 && _0xaaa3b1['getTotNumByBossId'](_0x2e486b)) || 0x0;
        } catch (_0x3e2d7d) {
        }
        return {
            'bossId': _0x2e486b,
            'conf': _0xac3c11,
            'unlocked': !!_0xac3c11 && _0x2e486b <= _0x424f95,
            'star': Math['max'](0x0, Math['min'](0x3, _0x48124a)),
            'remain': Math['max'](0x0, _0x531364),
            'total': Math['max'](0x0, _0x2e4f6c)
        };
    }

    function _0x38a398() {
        var _0x198c0f = [];
        for (var _0x4d7efa = _0x384e9b(), _0x28527d = 0x0; _0x28527d < Math['min'](0x8, _0x4d7efa['length'] || 0x8); _0x28527d++) {
            var _0x618a2 = _0x4d7efa[_0x28527d] && _0x4d7efa[_0x28527d]['bossId'] || _0x28527d + 0x1;
            _0x198c0f[_0x2a5e(0x1b)](_0xe2babf(_0x618a2));
        }
        return _0x198c0f;
    }

    function _0x3c2c73() {
        var _0x3a246e, _0x248f24 = 0x5;
        try {
            _0x3a246e = _0x38a398();
        } catch (_0x4d133e) {
            _0x3a246e = [];
        }
        for (var _0x47f898 = 0x0; _0x47f898 < _0x3a246e['length']; _0x47f898++) {
            var _0x2b6f99 = Number(_0x3a246e[_0x47f898] && _0x3a246e[_0x47f898]['total']) || 0x0;
            _0x2b6f99 > _0x248f24 && (_0x248f24 = _0x2b6f99);
        }
        return _0x424d05(_0x248f24, 0x5, 0x9, 0x5);
    }

    function _0x3bfb5b() {
        var _0x534fe9 = _0x1840ac();
        try {
            return Number(_0x534fe9 && _0x534fe9['extendData'] && _0x534fe9['extendData']['totalStarCount']) || 0x0;
        } catch (_0x2d1066) {
        }
        return _0x38a398()['reduce'](function (_0x34e078, _0x494353) {
            return _0x34e078 + _0x494353['star'];
        }, 0x0);
    }

    function _0x215339(_0x4c2d4a) {
        var _0x349620 = _0x1840ac(), _0x1a4c76 = _0x349620 && _0x349620['extendData'];
        try {
            if (_0x1a4c76 && typeof _0x1a4c76['getStarGachaTimesByWheelType'] == 'function') return Math['max'](0x0, Number(_0x1a4c76['getStarGachaTimesByWheelType'](_0x4c2d4a)) || 0x0);
        } catch (_0x2e271d) {
        }
        return 0x0;
    }

    function _0xf41fd8(_0x2d8de7) {
        var _0x323b95 = [];
        if (!_0x2d8de7) return _0x323b95;
        var _0x2b8c43 = _0x57b0dd(),
            _0x43236a = _0x2b8c43 && _0x2b8c43['NightMareStarBookConf'] && _0x2b8c43['NightMareStarBookConf']['list'],
            _0x4fffae = _0x2d8de7[_0x2a5e(0x1c)] && _0x2d8de7[_0x2a5e(0x1c)][_0x2a5e(0x1d)], _0x561ad3 = _0x3bfb5b();
        if (Array['isArray'](_0x43236a)) for (var _0x5daf9b = 0x0; _0x5daf9b < _0x43236a['length']; _0x5daf9b++) {
            var _0x5c49a6 = _0x43236a[_0x5daf9b], _0x5907b2 = _0x5c49a6 && _0x5c49a6['id'],
                _0x34043d = Number(_0x5c49a6 && _0x5c49a6[_0x2a5e(0x1e)]) || 0x0,
                _0x2be49c = !!_0x4d282c(_0x4fffae, _0x5907b2, ![]);
            _0x5907b2 != null && _0x34043d > 0x0 && _0x561ad3 >= _0x34043d && !_0x2be49c && _0x323b95['push'](_0x5907b2);
        }
        if (_0x323b95[_0x2a5e(0x1f)] <= 0x0) try {
            var _0x15551b = Number(_0x2d8de7['canClaimBookRewardID']) || 0x0;
            _0x15551b > (Number(_0x2d8de7['starRewardConfId']) || 0x0) && _0x323b95['push'](_0x15551b);
        } catch (_0x2a213b) {
        }
        return _0x323b95;
    }

    function _0x5122f3(_0x1d67be) {
        try {
            if (_0x1d67be && typeof _0x1d67be['getData'] == 'function') return _0x1d67be['getData']() || {};
        } catch (_0x59b305) {
        }
        return _0x1d67be && _0x1d67be['data'] || _0x1d67be['rawData'] || {};
    }

    function _0x2406dc(_0x5d5bff) {
        var _0xe87265 = _0x5122f3(_0x5d5bff),
            _0x11f424 = _0xe87265 && (_0xe87265[_0x2a5e(0x20)] || _0xe87265['rewards']);
        return !Array['isArray'](_0x11f424) && _0xe87265 && _0xe87265['data'] && (_0x11f424 = _0xe87265[_0x2a5e(0x21)]['reward'] || _0xe87265['data'][_0x2a5e(0x22)]), !Array['isArray'](_0x11f424) && _0x5d5bff && _0x5d5bff[_0x2a5e(0x23)] && (_0x11f424 = _0x5d5bff['rawData']['reward'] || _0x5d5bff['rawData'][_0x2a5e(0x22)]), Array['isArray'](_0x11f424) ? _0x11f424 : [];
    }

    function _0x46a32c(_0x466c29, _0x2c7c42, _0x45e80b, _0x2701eb) {
        var _0x3a96cc = 0x0, _0x5d8d68 = 0x0;
        try {
            _0x3a96cc = Math['max'](0x0, Number(_0x466c29 && _0x466c29['getStarCountByBossId'] && _0x466c29['getStarCountByBossId'](_0x2c7c42)) || 0x0);
        } catch (_0x2614e0) {
        }
        try {
            _0x45e80b && _0x45e80b['rawData'] && _0x45e80b['rawData']['roleNMExt'] && _0x466c29 && _0x466c29['nightmareExtendInfo'] && typeof _0x466c29['nightmareExtendInfo'][_0x2a5e(0x24)] == _0x2a5e(0xf) && _0x466c29[_0x2a5e(0x1c)]['setValue'](_0x45e80b[_0x2a5e(0x23)]['roleNMExt']);
        } catch (_0x69b5e4) {
        }
        try {
            _0x466c29 && typeof _0x466c29[_0x2a5e(0x25)] == 'function' && _0x466c29[_0x2a5e(0x25)]();
        } catch (_0x2051f6) {
        }
        try {
            _0x466c29['_lastStarCount'] = _0x3a96cc;
        } catch (_0x8f14e) {
        }
        try {
            _0x5d8d68 = _0x2701eb && _0x2701eb['nowStarIdxList'] && typeof _0x2701eb[_0x2a5e(0x26)]['length'] == 'number' ? _0x2701eb['nowStarIdxList'][_0x2a5e(0x1f)] : Math['max'](0x0, Number(_0x466c29 && _0x466c29['getStarCountByBossId'] && _0x466c29['getStarCountByBossId'](_0x2c7c42)) || 0x0), _0x466c29['_newStarCount'] = _0x5d8d68;
        } catch (_0xcedc8d) {
        }
        return (function () {
            var _0x494f0c = _0x1eb994();
            if (!_0x494f0c) return;
            _0x154caa(_0x494f0c['EventRefreshNightmareStarPanel']), _0x154caa(_0x494f0c['EventRefreshNightmareRacePanel']);
        }()), {'oldStar': _0x3a96cc, 'newStar': _0x5d8d68};
    }

    function _0x154caa(_0xa2c817) {
        var _0x565bb6 = _0x1eb994();
        try {
            _0x565bb6 && typeof _0x565bb6['dispatch'] == 'function' && _0x565bb6['dispatch'](_0xa2c817);
        } catch (_0x5b8548) {
        }
        try {
            _0x565bb6 && _0x565bb6['instance'] && typeof _0x565bb6['instance'][_0x2a5e(0x27)] == _0x2a5e(0xf) && _0x565bb6['instance']['dispatch'](_0xa2c817);
        } catch (_0x31b986) {
        }
    }

    async function _0x2d8d6f() {
        var _0x3a40ec = _0x1840ac();
        try {
            _0x3a40ec && _0x3a40ec[_0x2a5e(0x28)] && typeof _0x3a40ec['extendData']['sendGetInfo'] == 'function' && await _0x3a40ec['extendData']['sendGetInfo']();
        } catch (_0x5ac030) {
            _0x4fb02e('refresh\x20star\x20info\x20failed', _0x5ac030 && _0x5ac030['message'] || _0x5ac030);
        }
    }

    async function _0x169fe0() {
        var _0x47ea08 = _0x1840ac(), _0x26217c = _0x47ea08 && _0x47ea08[_0x2a5e(0x28)], _0x6d2524 = _0x2547da(),
            _0x3234ca = _0x6d2524 && _0x6d2524['NMExtService'];
        if (!_0x26217c || !_0x3234ca || typeof _0x3234ca['claimStarReward'] != 'function') return {
            'ok': ![],
            'reason': _0x26b56e
        };
        var _0x3e5be4 = await _0x3234ca['claimStarReward']({});
        if (!_0x3e5be4 || _0x3e5be4['code']) return {
            'ok': ![],
            'code': _0x3e5be4 && _0x3e5be4['code'],
            'error': _0x3e5be4 && _0x3e5be4['error']
        };
        var _0x48a5bb, _0x131395 = _0x5122f3(_0x3e5be4),
            _0x2d1d3c = _0x3e5be4['rawData'] && _0x3e5be4[_0x2a5e(0x23)]['roleNMExt'] || _0x131395 && _0x131395['roleNMExt'];
        try {
            _0x2d1d3c && _0x26217c[_0x2a5e(0x1c)] && typeof _0x26217c['nightmareExtendInfo']['setValue'] == 'function' && _0x26217c['nightmareExtendInfo']['setValue'](_0x2d1d3c);
        } catch (_0x27acd9) {
        }
        try {
            typeof _0x26217c['_updateStarAndRaceRed'] == 'function' && _0x26217c['_updateStarAndRaceRed']();
        } catch (_0xb05117) {
        }
        return (_0x48a5bb = _0x1eb994()) && (_0x154caa(_0x48a5bb['EventRefreshNightmarePanel']), _0x154caa(_0x48a5bb[_0x2a5e(0x29)]), _0x154caa(_0x48a5bb['EventRefreshNightmareRacePanel'])), {
            'ok': !![],
            'reward': _0x131395 && _0x131395['reward'] || _0x3e5be4['rawData'] && _0x3e5be4['rawData']['reward'] || []
        };
    }

    async function _0x194543(_0x21797a) {
        var _0x1c68da = _0x342898(), _0x504f2b = (function () {
                var _0x58d788 = _0x4f2f55(), _0x20014e = _0x57b0dd(),
                    _0x1491dd = _0x20014e && _0x20014e['ModuleType'] && _0x20014e['ModuleType']['HERO'];
                try {
                    if (_0x58d788 && typeof _0x58d788['GET_MODULE'] == 'function' && _0x1491dd != null) return _0x58d788['GET_MODULE'](_0x1491dd);
                } catch (_0x46b88c) {
                }
                try {
                    if (_0x58d788 && _0x58d788['ModuleManager'] && _0x58d788['ModuleManager']['instance'] && _0x1491dd != null) return _0x58d788['ModuleManager']['instance']['getModule'](_0x1491dd);
                } catch (_0x3fd8ea) {
                }
                return null;
            }()),
            _0x383864 = _0x204233(['NightmareStarHeroTeamPanel', _0x2a5e(0x2a), _0x2a5e(0x2b), '../../ui/nightmare/NightmareStarHeroTeamPanel']),
            _0x5597b1 = _0x1da285(_0x383864, ['NightmareStarHeroTeamPanel']),
            _0x4484ec = _0x5597b1 && _0x5597b1['TEAM_TYPES'] || _0x383864 && _0x383864['NightmareStarHeroTeamPanel'] && _0x383864['NightmareStarHeroTeamPanel']['TEAM_TYPES'] || [],
            _0x9a8cd0 = _0x4484ec[Math['max'](0x0, Math['min'](_0x4484ec[_0x2a5e(0x1f)] - 0x1, _0x21797a - 0x1))],
            _0x599322 = null;
        if (_0x504f2b && _0x9a8cd0 != null) {
            try {
                _0x599322 = _0x4d282c(_0x504f2b['presetTeamInfoByTypes'] && _0x504f2b['presetTeamInfoByTypes']['presetTeamMap'], _0x9a8cd0, null);
            } catch (_0x231984) {
            }
            if (!_0x599322 && typeof _0x504f2b['sendGetTeamInfoByTypes'] == 'function') try {
                await _0x504f2b['sendGetTeamInfoByTypes']([_0x9a8cd0]), _0x599322 = _0x4d282c(_0x504f2b[_0x2a5e(0x2c)] && _0x504f2b['presetTeamInfoByTypes'][_0x2a5e(0x2d)], _0x9a8cd0, null);
            } catch (_0x25ac8a) {
                _0x4fb02e('load\x20preset\x20team\x20failed', _0x25ac8a && _0x25ac8a['message'] || _0x25ac8a);
            }
        }
        var _0x5265fd = new Map(), _0x32178a = _0x1c68da && _0x1c68da['lordWeaponId'] || 0x0,
            _0x37714e = _0x1c68da && _0x1c68da['petData'] && _0x1c68da['petData']['petUId'] || '';
        if (_0x599322 && _0x599322['teamInfo'] && typeof _0x599322['teamInfo']['forEach'] == 'function') {
            _0x599322['teamInfo']['forEach'](function (_0x3d19a3, _0x2a1fb0) {
                _0x3d19a3 && _0x3d19a3['heroId'] && _0x5265fd['set'](_0x2a1fb0, _0x3d19a3[_0x2a5e(0x2e)]);
            });
            try {
                _0x599322['weapon'] && _0x599322[_0x2a5e(0x2f)]['weaponId'] != null && (_0x32178a = _0x599322[_0x2a5e(0x2f)]['weaponId']);
            } catch (_0x462675) {
            }
            try {
                _0x599322[_0x2a5e(0x30)] != null && (_0x37714e = _0x599322['petUId']);
            } catch (_0x2fc449) {
            }
            return {
                'team': _0x5265fd,
                'weaponId': _0x32178a,
                'petUId': _0x37714e,
                'presetTeamType': _0x9a8cd0,
                'source': 'preset'
            };
        }
        throw new Error(_0x19a85b);
    }

    async function _0x3b671c(_0x441e06) {
        var _0x1df8d4 = _0x1840ac(), _0x45b5c9 = _0x1df8d4 && _0x1df8d4['extendData'], _0x46a2d3 = _0x2547da(),
            _0x59a682 = _0x46a2d3 && _0x46a2d3[_0x2a5e(0x31)];
        if (!_0x1df8d4 || !_0x45b5c9 || !_0x59a682 || typeof _0x59a682['startBoss'] != _0x2a5e(0xf)) throw new Error(_0x26b56e);
        var _0x4e1391 = await _0x194543(_0x441e06);
        if (!_0x4e1391[_0x2a5e(0x32)] || _0x4e1391[_0x2a5e(0x32)]['size'] <= 0x0) throw new Error(_0x4117e7);
        var _0x36ba53 = _0x4e1391['presetTeamType'];
        try {
            _0x36ba53 == null && _0x46a2d3['EMPresetTeamType'] && (_0x36ba53 = _0x46a2d3[_0x2a5e(0x33)]['default']);
        } catch (_0x4c725a) {
        }
        var _0x582dfe = await _0x59a682['startBoss']({
            'bossId': _0x441e06,
            'battleTeam': _0x4e1391[_0x2a5e(0x32)],
            'lordWeaponId': _0x4e1391['weaponId'],
            'presetTeamType': _0x36ba53,
            'petUId': _0x4e1391['petUId']
        });
        if (!_0x582dfe || _0x582dfe['code']) return {
            'ok': ![],
            'protocol': !![],
            'code': _0x582dfe && _0x582dfe['code'],
            'teamInfo': _0x4e1391
        };
        var _0x2800d0, _0x19db31 = _0x5122f3(_0x582dfe),
            _0x5bb7ca = _0x46a32c(_0x45b5c9, _0x441e06, _0x582dfe, _0x19db31),
            _0x409bf8 = _0x19db31 && _0x19db31['battleData'] && _0x19db31['battleData'][_0x2a5e(0x34)];
        try {
            _0x2800d0 = _0x409bf8 && _0x409bf8['isWin'] != null ? !!_0x409bf8[_0x2a5e(0x35)] : _0x409bf8 && _0x409bf8['win'] != null ? !!_0x409bf8['win'] : undefined;
        } catch (_0x148391) {
        }
        return {
            'ok': !![],
            'protocol': !![],
            'bossId': _0x441e06,
            'teamInfo': _0x4e1391,
            'oldStar': _0x5bb7ca[_0x2a5e(0x36)],
            'newStar': _0x5bb7ca[_0x2a5e(0x37)],
            'isWin': _0x2800d0
        };
    }

    async function _0x299839() {
        if (_0x4c1c87['runningChallenge']) return _0x4c1c87['stopRequested'] = !![], _0x4fb02e(_0x51bf2d), _0x59eff4(), ![];
        var _0x6ed217 = _0x1840ac(), _0x42def7 = _0x6ed217 && _0x6ed217['extendData'];
        if (!_0x6ed217 || !_0x42def7) return _0x10bf81(_0x26b56e), _0x4fb02e(_0x26b56e), _0x4a0702(![]), ![];
        if (_0x42def7[_0x2a5e(0x38)]) return _0x10bf81(_0x20afbe), _0x4fb02e(_0x20afbe), _0x4a0702(![]), ![];
        if (!function (_0x149236) {
            if (!_0x149236) return ![];
            var _0x282214 = _0x57b0dd();
            try {
                var _0x516b36 = _0x282214['NightMareStarConstant']['config']['nightMareStarUnlockLevel'];
                if (typeof _0x149236['checkRoleWeekPassNM'] == 'function') return _0x149236['checkRoleWeekPassNM'](_0x516b36);
            } catch (_0x315dd1) {
            }
            return !![];
        }(_0x6ed217)) return _0x10bf81(_0x26b56e), _0x4fb02e('nightmare\x20star\x20is\x20locked'), _0x4a0702(![]), ![];
        _0x4c1c87[_0x2a5e(0x39)] = !![], _0x4c1c87['stopRequested'] = ![], _0x4c1c87['stats']['challenge'] = 0x0, _0x4c1c87['stats']['challengeFail'] = 0x0, _0x4c1c87['stats']['currentBoss'] = 0x0, _0x4c1c87['challengeStatus'] = null;
        var _0x2cb3f0 = '';
        _0x59eff4(), _0x4fb02e('challenge\x20started', {
            'startBoss': _0x4c1c87['config']['startBoss'],
            'timesPerBoss': _0x4c1c87['config']['timesPerBoss']
        });
        try {
            await _0x2d8d6f();
            var _0x299c6d = _0x424d05(_0x4c1c87['config'][_0x2a5e(0x3a)], 0x1, 0x8, 0x1);
            for (var _0x4f28b1 = _0x299c6d; _0x4f28b1 <= 0x8 && !_0x4c1c87['stopRequested']; _0x4f28b1++) {
                var _0x595f69 = _0xe2babf(_0x4f28b1);
                if (!_0x595f69[_0x2a5e(0x3b)]) break;
                if ((!_0x4c1c87[_0x2a5e(0xb)]['stopAtThreeStar'] || !(_0x595f69['star'] >= 0x3)) && !(_0x595f69['remain'] <= 0x0)) {
                    var _0x1f463b, _0x50547c = _0x595f69['star'], _0x3bfdf1 = ![];
                    _0x14aced(_0x4f28b1, _0x595f69[_0x2a5e(0x3c)], 0x0, _0x4c1c87['config']['timesPerBoss'], _0x583d3a), _0x1f463b = 0x0;
                    for (; _0x1f463b < _0x4c1c87['config']['timesPerBoss'] && !_0x4c1c87['stopRequested'] && (_0x595f69 = _0xe2babf(_0x4f28b1), _0x4c1c87['stats'][_0x2a5e(0x3d)] = _0x4f28b1, _0x14aced(_0x4f28b1, _0x595f69['star'], _0x1f463b + 0x1, _0x4c1c87['config'][_0x2a5e(0x3e)], _0x583d3a), _0x59eff4(), _0x595f69['unlocked']) && (!_0x4c1c87['config'][_0x2a5e(0x3f)] || !(_0x595f69['star'] >= 0x3)) && !(_0x595f69['remain'] <= 0x0); _0x1f463b++) {
                        try {
                            var _0x408be2 = await _0x3b671c(_0x4f28b1);
                            if (!_0x408be2['ok']) {
                                _0x4c1c87['stats']['challengeFail']++, _0x4fb02e('challenge\x20request\x20failed', {'bossId': _0x4f28b1});
                                break;
                            }
                            _0x4c1c87['stats']['challenge']++, _0x14aced(_0x4f28b1, _0x408be2['newStar'], _0x1f463b + 0x1, _0x4c1c87['config']['timesPerBoss'], _0x408be2[_0x2a5e(0x35)] === !![] ? '胜利' : _0x583d3a), _0x4fb02e('protocol\x20challenge\x20sent', {
                                'bossId': _0x4f28b1,
                                'star': _0x408be2['oldStar'] + '->' + _0x408be2['newStar'],
                                'win': _0x408be2[_0x2a5e(0x35)]
                            });
                            if (_0x408be2['newStar'] > _0x50547c || _0x408be2['newStar'] > _0x408be2['oldStar'] || _0x408be2['isWin'] === !![]) {
                                _0x3bfdf1 = !![], _0x59eff4(), await _0xd6fdec(_0x4c1c87['config']['actionDelay']), await _0x2d8d6f(), _0x14aced(_0x4f28b1, (_0x595f69 = _0xe2babf(_0x4f28b1))['star'], _0x1f463b + 0x1, _0x4c1c87[_0x2a5e(0xb)]['timesPerBoss'], '已获得星星');
                                break;
                            }
                            _0x59eff4(), await _0xd6fdec(_0x4c1c87['config']['actionDelay']), _0x59eff4();
                        } catch (_0x5ba1af) {
                            _0x4c1c87[_0x2a5e(0x40)]['challengeFail']++, _0x4fb02e('challenge\x20error', _0x2cb3f0 = _0x5ba1af && _0x5ba1af['message'] || _0x5ba1af || _0x19a85b), await _0xd6fdec(_0x4c1c87['config']['actionDelay']);
                            break;
                        }
                    }
                    if (!_0x3bfdf1 && _0x1f463b >= _0x4c1c87['config']['timesPerBoss'] && !_0x4c1c87['stopRequested']) {
                        _0x2cb3f0 = _0x555097, _0x14aced(_0x4f28b1, _0x50547c, _0x4c1c87['config'][_0x2a5e(0x3e)], _0x4c1c87['config']['timesPerBoss'], _0x555097), _0x4fb02e('challenge\x20stopped:\x20no\x20star\x20after\x20attempts', {'bossId': _0x4f28b1});
                        break;
                    }
                }
            }
            _0x4c1c87[_0x2a5e(0x41)] && !_0x2cb3f0 && (_0x2cb3f0 = _0x51bf2d), _0x10bf81(_0x2cb3f0 && _0x2cb3f0 !== _0x51bf2d ? _0x2cb3f0 : _0x3b69aa), _0x4fb02e('challenge\x20finished', {
                'reason': _0x2cb3f0 || _0x2a5e(0x42),
                'sent': _0x4c1c87['stats']['challenge'],
                'failed': _0x4c1c87['stats']['challengeFail']
            });
        } finally {
            _0x4c1c87['runningChallenge'] = ![], _0x4c1c87['stopRequested'] = ![], _0x4c1c87['stats']['currentBoss'] = 0x0, _0x4c1c87['challengeStatus'] = null, _0x9d1d91(), _0x4a0702(![]);
        }
        return !![];
    }

    async function _0x807be6() {
        if (_0x4c1c87['runningLottery']) return _0x4c1c87['stopRequested'] = !![], _0x4fb02e(_0x51bf2d), _0x59eff4(), ![];
        var _0xb62daa, _0x4a8d68, _0x1383e5 = _0x1840ac(), _0x548c68 = _0x1383e5 && _0x1383e5[_0x2a5e(0x28)];
        if (!_0x1383e5 || !_0x548c68 || typeof _0x548c68['sendStarGacha'] != 'function') return _0x10bf81(_0x26b56e), _0x4fb02e(_0x26b56e), ![];
        if (_0x548c68['isOldData']) return _0x10bf81(_0x20afbe), _0x4fb02e(_0x20afbe), ![];
        _0x4c1c87['runningLottery'] = !![], _0x4c1c87['stopRequested'] = ![], _0x4c1c87['stats']['starRewardClaim'] = 0x0, _0x4c1c87['stats']['starRewardClaimFail'] = 0x0, _0x4c1c87[_0x2a5e(0x40)]['lottery'] = 0x0, _0x4c1c87['stats']['lotteryFail'] = 0x0, _0x59eff4(), _0x4fb02e('lottery\x20started');
        try {
            await _0x2d8d6f(), await async function (_0xd20c8c) {
                for (var _0x4282ac = _0xf41fd8(_0xd20c8c), _0x3a285e = 0x0; _0x4282ac[_0x2a5e(0x1f)] > 0x0 && !_0x4c1c87['stopRequested'] && _0x3a285e < 0x14;) {
                    _0x3a285e++;
                    try {
                        var _0x4aa868 = await _0x169fe0();
                        if (!_0x4aa868 || !_0x4aa868['ok']) {
                            _0x4c1c87['stats']['starRewardClaimFail']++, _0x4fb02e('star\x20reward\x20claim\x20failed', _0x4aa868 || {});
                            break;
                        }
                        _0x4c1c87['stats'][_0x2a5e(0x43)]++, _0x4fb02e('star\x20reward\x20claimed', {'count': _0x4c1c87[_0x2a5e(0x40)]['starRewardClaim']}), _0x59eff4(), await _0xd6fdec(_0x4c1c87['config']['claimDelay']);
                    } catch (_0x2f47d4) {
                        _0x4c1c87['stats']['starRewardClaimFail']++, _0x4fb02e('star\x20reward\x20claim\x20error', _0x2f47d4 && _0x2f47d4['message'] || _0x2f47d4);
                        break;
                    }
                    _0x4282ac = _0xf41fd8(_0xd20c8c);
                }
                return _0x4c1c87['stats']['starRewardClaim'];
            }(_0x548c68), _0xb62daa = _0x57b0dd();
            var _0x28205b = [{
                    'id': (_0x4a8d68 = _0xb62daa && _0xb62daa['NightMareStarWheelType']) && _0x4a8d68['WHEEL_WHITE'] || 0x1,
                    'label': _0xb0fcb4
                }, {
                    'id': _0x4a8d68 && _0x4a8d68['WHEEL_GREEN'] || 0x2,
                    'label': _0x20a938
                }, {'id': _0x4a8d68 && _0x4a8d68['WHEEL_BLUE'] || 0x3, 'label': _0x1cf708}],
                _0x4261ee = _0x28205b['reduce'](function (_0x1ef4db, _0x48d1ba) {
                    return _0x1ef4db + _0x215339(_0x48d1ba['id']);
                }, 0x0);
            _0x4fb02e('lottery\x20keys\x20ready', {
                'totalLeft': _0x4261ee,
                'claimed': _0x4c1c87['stats']['starRewardClaim']
            });
            if (_0x4261ee <= 0x0) return _0x10bf81(_0x46366f), _0x4fb02e(_0x46366f), ![];
            for (var _0x285fdc = 0x0; _0x285fdc < _0x28205b['length'] && !_0x4c1c87[_0x2a5e(0x41)]; _0x285fdc++) {
                var _0xd4488 = _0x28205b[_0x285fdc];
                for (var _0x5a0ebd = _0x215339(_0xd4488['id']); _0x5a0ebd > 0x0 && !_0x4c1c87['stopRequested'] && _0x4c1c87['stats'][_0x2a5e(0x44)] + _0x4c1c87[_0x2a5e(0x40)]['lotteryFail'] < _0x4c1c87['config']['maxLotteryActions'];) {
                    try {
                        var _0x2b5905 = await _0x548c68[_0x2a5e(0x45)](_0xd4488['id']);
                        if (!_0x2b5905) {
                            _0x4c1c87['stats']['lotteryFail']++, _0x4fb02e('lottery\x20request\x20failed', {'wheel': _0xd4488['label']});
                            break;
                        }
                        _0x4c1c87['stats']['lottery']++;
                        var _0x56e0f3 = _0x2406dc(_0x2b5905);
                        !_0x40f13e(_0x56e0f3) && _0x4fb02e(_0x2a5e(0x46), {
                            'wheel': _0xd4488['label'],
                            'rewards': _0x56e0f3
                        }), _0x4fb02e(_0x2a5e(0x47), {
                            'wheel': _0xd4488['label'],
                            'leftBefore': _0x5a0ebd
                        }), await _0xd6fdec(_0x4c1c87[_0x2a5e(0xb)]['lotteryDelay']);
                    } catch (_0x1814e4) {
                        _0x4c1c87['stats'][_0x2a5e(0x48)]++, _0x4fb02e(_0x2a5e(0x49), _0x1814e4 && _0x1814e4[_0x2a5e(0x4a)] || _0x1814e4);
                        break;
                    }
                    _0x5a0ebd = _0x215339(_0xd4488['id']), _0x59eff4();
                }
            }
            _0x10bf81(_0x39b0cf), _0x4fb02e(_0x2a5e(0x4b), {
                'claimed': _0x4c1c87[_0x2a5e(0x40)][_0x2a5e(0x43)],
                'sent': _0x4c1c87['stats']['lottery'],
                'failed': _0x4c1c87[_0x2a5e(0x40)][_0x2a5e(0x48)]
            });
        } finally {
            _0x4c1c87[_0x2a5e(0x4c)] = ![], _0x4c1c87['stopRequested'] = ![], _0x59eff4();
        }
        return !![];
    }

    function _0x10bf81(_0x273ad3) {
        var _0x55e1e3 = _0x204233(['TipsManager', '../managers/TipsManager', '../../managers/TipsManager', '../../../managers/TipsManager']);
        try {
            if (_0x55e1e3 && typeof _0x55e1e3['SHOW_TIP'] == 'function') {
                _0x55e1e3['SHOW_TIP'](_0x273ad3);
                return;
            }
        } catch (_0x56d22e) {
        }
        try {
            if ((_0x55e1e3 = _0x55e1e3 && (_0x55e1e3['TipsManager'] || _0x55e1e3[_0x2a5e(0x10)] || _0x55e1e3)) && _0x55e1e3['instance'] && typeof _0x55e1e3['instance']['showTip'] == 'function') {
                _0x55e1e3['instance'][_0x2a5e(0x4d)](_0x273ad3);
                return;
            }
        } catch (_0x209f18) {
        }
        _0x4fb02e(_0x273ad3);
    }

    function _0x40f13e(_0x2da83e) {
        if (!Array[_0x2a5e(0x4e)](_0x2da83e) || _0x2da83e['length'] <= 0x0) return ![];
        var _0x4d05e9 = _0x204233([_0x2a5e(0x4f), '../managers/TipsManager', '../../managers/TipsManager', _0x2a5e(0x50)]),
            _0x20e359 = _0x204233(['UIHelper', _0x2a5e(0x51), '../../ui/utils/UIHelper', '../../../ui/utils/UIHelper']);
        try {
            var _0x32874c = _0x4d05e9 && (_0x4d05e9['TipsManager'] || _0x4d05e9[_0x2a5e(0x10)] || _0x4d05e9),
                _0x46282d = _0x20e359 && (_0x20e359['UIHelper'] || _0x20e359['default'] || _0x20e359);
            if (!_0x32874c || !_0x32874c[_0x2a5e(0x52)] || typeof _0x32874c['instance']['showTip'] != 'function') return ![];
            var _0x454a73 = (function () {
                var _0x5175e4 = _0x1da285(_0x204233(['SingleTip', '../ui/tips/SingleTip', _0x2a5e(0x53), '../../../ui/tips/SingleTip']), [_0x2a5e(0x54)]),
                    _0x4e5fc2 = _0x5175e4 && _0x5175e4['prototype'];
                if (!_0x4e5fc2 || typeof _0x4e5fc2['init'] != 'function') return ![];
                if (_0x4e5fc2[_0x2a5e(0x55)]) return !![];
                var _0x42e0c0 = _0x4e5fc2['init'];
                return _0x4e5fc2['init'] = function (_0x2a61aa, _0x2fd370, _0x2b72f3) {
                    var _0x3c89a6 = _0x2a61aa && _0x2a61aa[_0x2a5e(0x56)] ? _0x2a61aa : null;
                    if (!_0x3c89a6) return _0x42e0c0['apply'](this, arguments);
                    var _0x5d7743 = _0x42e0c0['call'](this, _0x3c89a6[_0x2a5e(0x57)] + '\u3000\u3000' + _0x3c89a6['suffix'], _0x3c89a6['icon'], _0x2b72f3);
                    return _0x5d7743 && function (_0x5af49b, _0x48b404) {
                        try {
                            var _0x10ec53 = _0x5af49b && _0x5af49b['inst'] && _0x5af49b['inst']['ui'],
                                _0x31aa70 = _0x10ec53 && _0x10ec53['m_content'],
                                _0x38c352 = _0x31aa70 && _0x31aa70['m_content'],
                                _0x40c83f = _0x31aa70 && _0x31aa70['m_icon'];
                            if (!_0x38c352 || !_0x40c83f) return ![];
                            _0x38c352['text'] = _0x48b404['prefix'];
                            try {
                                typeof _0x38c352['ensureSizeCorrect'] == 'function' && _0x38c352['ensureSizeCorrect']();
                            } catch (_0x3359ed) {
                            }
                            var _0x44bf51 = Number(_0x38c352['textWidth']) || Number(_0x38c352['width']) || 0x0,
                                _0x587df9 = Number(_0x38c352['fontSize']) || 0x14;
                            _0x44bf51 <= 0x0 && (_0x44bf51 = String(_0x48b404['prefix'])['length'] * _0x587df9);
                            var _0x59a0cd = Number(_0x40c83f[_0x2a5e(0x58)]) || 0x20,
                                _0x4049da = Math[_0x2a5e(0x59)](0x2, Math['ceil']((_0x59a0cd + 0x8) / _0x587df9)),
                                _0x30d10a = new Array(_0x4049da + 0x1)[_0x2a5e(0x5a)]('\u3000');
                            _0x38c352['text'] = _0x48b404['prefix'] + _0x30d10a;
                            try {
                                typeof _0x38c352['ensureSizeCorrect'] == 'function' && _0x38c352['ensureSizeCorrect']();
                            } catch (_0x3bb632) {
                            }
                            var _0x1ece8e = (Number(_0x38c352['textWidth']) || 0x0) - _0x44bf51;
                            _0x1ece8e < _0x59a0cd + 0x8 && (_0x1ece8e = _0x4049da * _0x587df9);
                            _0x38c352[_0x2a5e(0xc)] = _0x48b404[_0x2a5e(0x57)] + _0x30d10a + _0x48b404['suffix'];
                            try {
                                typeof _0x38c352['ensureSizeCorrect'] == 'function' && _0x38c352['ensureSizeCorrect']();
                            } catch (_0x3ad870) {
                            }
                            var _0x3b331a = Number(_0x38c352['textWidth']) || Number(_0x38c352['width']) || 0x0;
                            _0x3b331a <= 0x0 && (_0x3b331a = _0x44bf51 + _0x1ece8e + String(_0x48b404['suffix'])['length'] * _0x587df9);
                            var _0x5cb1cf = Number(_0x31aa70[_0x2a5e(0x58)]) || Number(_0x10ec53['width']) || 0x0,
                                _0x2a252e = _0x5cb1cf > _0x3b331a ? Math[_0x2a5e(0x5b)]((_0x5cb1cf - _0x3b331a) / 0x2) : 0x0;
                            _0x38c352['x'] = _0x2a252e, _0x40c83f['x'] = Math['round'](_0x2a252e + _0x44bf51 + Math[_0x2a5e(0x59)](0x0, _0x1ece8e - _0x59a0cd / 0x2));
                            try {
                                _0x40c83f['y'] = Math['round']((_0x31aa70['height'] || _0x40c83f['height']) - _0x40c83f['height'] / 0x2);
                            } catch (_0x3a2c71) {
                            }
                            return !![];
                        } catch (_0x514dcf) {
                        }
                    }(this, _0x3c89a6), _0x5d7743;
                }, _0x4e5fc2['__nsaNativeRewardTipLayout'] = !![], !![];
            }()), _0x4fc6f7 = ![];
            for (var _0x27c414 = 0x0; _0x27c414 < _0x2da83e['length']; _0x27c414++) {
                var _0x352d8e = _0x2da83e[_0x27c414];
                if (_0x352d8e) {
                    var _0x1c0575 = null;
                    try {
                        _0x46282d && typeof _0x46282d['getResourceIcon'] == 'function' && (_0x1c0575 = _0x46282d['getResourceIcon'](Number(_0x352d8e['type']), Number(_0x352d8e[_0x2a5e(0x5c)])));
                    } catch (_0x2ef092) {
                    }
                    var _0x40a4f7 = _0x352d8e['value'] == null ? 0x0 : _0x352d8e[_0x2a5e(0x5d)];
                    try {
                        _0x40a4f7 && typeof _0x40a4f7['toNumber'] == _0x2a5e(0xf) && (_0x40a4f7 = _0x40a4f7['toNumber']());
                    } catch (_0x4a8ba3) {
                    }
                    _0x454a73 && _0x1c0575 ? _0x32874c['instance'][_0x2a5e(0x4d)]({
                        '__nsaNativeRewardTip': !![],
                        'prefix': '获得：',
                        'suffix': '×' + String(_0x40a4f7),
                        'icon': _0x1c0575
                    }) : _0x32874c['instance']['showTip']('获得：×' + String(_0x40a4f7), _0x1c0575), _0x4fc6f7 = !![];
                }
            }
            return _0x4fc6f7;
        } catch (_0x2fa8e6) {
        }
        return ![];
    }

    function _0x41e49b() {
        try {
            return _0x33d04f['fgui'] || null;
        } catch (_0x206b71) {
            return null;
        }
    }

    function _0x52eeb2(_0x4e016f) {
        if (_0x4e016f) {
            try {
                _0x4e016f[_0x2a5e(0x5e)] && typeof _0x4e016f['parent']['removeChild'] == 'function' && _0x4e016f['parent']['removeChild'](_0x4e016f, !![]);
            } catch (_0x3eab50) {
            }
            try {
                _0x4e016f['removeFromParent'] && _0x4e016f['removeFromParent']();
            } catch (_0x452fbd) {
            }
            try {
                _0x4e016f['dispose'] && _0x4e016f[_0x2a5e(0x5f)]();
            } catch (_0x48d4cc) {
            }
        }
    }

    function _0x19a086(_0x1df9ae) {
        var _0x5e2ab9 = _0x204233(['ResourceManager', 'launcher/common/scripts/managers/ResourceManager', '../../../../launcher/common/scripts/managers/ResourceManager', '../../../../../launcher/common/scripts/managers/ResourceManager']),
            _0x5115ca = _0x5e2ab9 && (_0x5e2ab9[_0x2a5e(0x60)] || _0x5e2ab9['default'] || _0x5e2ab9),
            _0x72d025 = _0x5115ca && _0x5115ca['instance'] || _0x5115ca,
            _0x51fd29 = _0x5e2ab9 && _0x5e2ab9['FGUILoadReason'] && (_0x5e2ab9[_0x2a5e(0x61)]['Dependent'] || _0x5e2ab9[_0x2a5e(0x61)]['Default']);
        try {
            if (_0x5e2ab9 && typeof _0x5e2ab9[_0x2a5e(0x62)] == 'function') return Promise['resolve'](_0x5e2ab9['LOAD_UI'](_0x1df9ae))['then'](function () {
                return !![];
            })['catch'](function () {
                return ![];
            });
        } catch (_0x2d0a43) {
        }
        try {
            if (_0x5e2ab9 && typeof _0x5e2ab9['TRY_LOAD_UI'] == 'function') return Promise['resolve'](_0x5e2ab9['TRY_LOAD_UI'](_0x1df9ae))['then'](function () {
                return !![];
            })['catch'](function () {
                return ![];
            });
        } catch (_0x56232f) {
        }
        try {
            if (_0x72d025 && typeof _0x72d025['loadFGUI'] == 'function') return Promise['resolve'](_0x72d025['loadFGUI'](_0x1df9ae, undefined, _0x51fd29, _0x1df9ae))['then'](function () {
                return !![];
            })['catch'](function () {
                return ![];
            });
        } catch (_0x43fb41) {
        }
        try {
            if (_0x72d025 && typeof _0x72d025[_0x2a5e(0x63)] == 'function') return Promise['resolve'](_0x72d025['loadBundle'](_0x1df9ae))['then'](function () {
                return !![];
            })['catch'](function () {
                return ![];
            });
        } catch (_0x209f58) {
        }
        return Promise['resolve'](![]);
    }

    function _0x5f1c7a() {
        if (!_0x4c1c87[_0x2a5e(0x64)] && !_0x4c1c87['nativeResourceLoading']) {
            var _0x518f2b = Date['now']();
            !(_0x518f2b - _0x4c1c87['nativeResourceLastTry'] < 0x5dc) && (_0x4c1c87[_0x2a5e(0x65)] = _0x518f2b, _0x4c1c87['nativeResourceLoading'] = !![], Promise['all'](_0x1b1b4c['map'](_0x19a086))['then'](function (_0x2fc555) {
                _0x4c1c87['nativeResourceLoaded'] = _0x2fc555['every'](function (_0x388181) {
                    return !!_0x388181;
                });
            })['catch'](function () {
            })[_0x2a5e(0x66)](function () {
                _0x4c1c87['nativeResourceLoading'] = ![], _0xe3c6cd();
            }));
        }
    }

    function _0x1faff7(_0x3a4ec5) {
        var _0x3dd08c = _0x41e49b();
        if (!_0x3dd08c || !_0x3dd08c['UIPackage'] || typeof _0x3dd08c['UIPackage'][_0x2a5e(0x67)] != 'function') return null;
        _0x5f1c7a(), _0x3a4ec5 = _0x3a4ec5 || [];
        for (var _0x8b2e44 = 0x0; _0x8b2e44 < _0x3a4ec5['length']; _0x8b2e44++) {
            var _0x525f11 = _0x3a4ec5[_0x8b2e44];
            try {
                var _0x4f4122 = _0x3dd08c['UIPackage'][_0x2a5e(0x67)](_0x525f11[0x0], _0x525f11[0x1]);
                if (_0x4f4122) return _0x4f4122['asButton'] || _0x4f4122;
            } catch (_0x341895) {
            }
        }
        return null;
    }

    function _0x27a246(_0x54fa88, _0x497beb) {
        var _0x3f3141 = _0x41e49b();
        if (!_0x3f3141 || !_0x3f3141['UIPackage'] || typeof _0x3f3141['UIPackage']['getItemURL'] != 'function') return '';
        try {
            return _0x3f3141['UIPackage'][_0x2a5e(0x68)](_0x54fa88, _0x497beb) || '';
        } catch (_0x595383) {
        }
        return '';
    }

    function _0x4efd0b(_0x542807, _0x495812) {
        if (!_0x542807) return null;
        _0x495812 = _0x495812 || [];
        for (var _0xaf9441 = 0x0; _0xaf9441 < _0x495812['length']; _0xaf9441++) {
            var _0x396ada = _0x495812[_0xaf9441];
            try {
                if (_0x542807[_0x396ada]) return _0x542807[_0x396ada];
            } catch (_0x555734) {
            }
            try {
                if (typeof _0x542807['getChild'] == 'function') {
                    var _0x238edd = _0x542807['getChild'](String(_0x396ada)['replace'](/^m_/, ''));
                    if (_0x238edd) return _0x238edd;
                }
            } catch (_0xd924db) {
            }
        }
        return null;
    }

    function _0x4460b2(_0x1e3eba, _0x442ae9) {
        if (!_0x1e3eba || _0x442ae9 > 0x8) return null;
        var _0x2ba307;
        try {
            _0x2ba307 = String(_0x1e3eba['name'] || '');
        } catch (_0x396594) {
            _0x2ba307 = '';
        }
        if (_0x2ba307 !== _0x2a5e(0x69) && function (_0x544683) {
            if (!_0x544683) return ![];
            var _0x22bcb7, _0xa18901 = _0x41e49b();
            try {
                if (_0xa18901 && _0xa18901['GTextField'] && _0x544683 instanceof _0xa18901[_0x2a5e(0x6a)]) return !![];
            } catch (_0x3e55c5) {
            }
            try {
                _0x22bcb7 = String(_0x544683[_0x2a5e(0x6b)] || '');
            } catch (_0x1aa599) {
                _0x22bcb7 = '';
            }
            return _0x544683['text'] != null && _0x544683['fontSize'] != null || /title|txt|text|label|name|number/i['test'](_0x22bcb7);
        }(_0x1e3eba)) {
            var _0x464274;
            try {
                _0x464274 = String(_0x1e3eba['text'] || '')['replace'](/\s+/g, '');
            } catch (_0x5a7d0c) {
                _0x464274 = '';
            }
            if (_0x464274) return _0x1e3eba;
        }
        try {
            for (var _0x3aa167 = _0x1e3eba['numChildren'] || 0x0, _0x32cf1d = 0x0; _0x32cf1d < _0x3aa167; _0x32cf1d++) {
                var _0x5919f2 = _0x4460b2(_0x1e3eba['getChildAt'](_0x32cf1d), _0x442ae9 + 0x1);
                if (_0x5919f2) return _0x5919f2;
            }
        } catch (_0x195789) {
        }
        return null;
    }

    function _0xdf344f(_0x375a17, _0x664a60) {
        if (_0x375a17 && !(_0x664a60 > 0x4)) {
            var _0x2b58bd, _0x3b2581 = _0x41e49b();
            try {
                _0x2b58bd = String(_0x375a17['name'] || '') === '__nsaNativeLabel';
            } catch (_0x57dcc4) {
                _0x2b58bd = ![];
            }
            if (!_0x2b58bd) {
                try {
                    _0x375a17['text'] != null && (_0x375a17['text'] = '');
                } catch (_0x4a6797) {
                }
                try {
                    _0x375a17['title'] != null && (_0x375a17['title'] = '');
                } catch (_0x405d82) {
                }
                try {
                    _0x375a17['icon'] != null && _0x664a60 > 0x0 && (_0x375a17['icon'] = '');
                } catch (_0x516c76) {
                }
                var _0x129c16;
                try {
                    _0x129c16 = _0x3b2581 && _0x3b2581['GTextField'] && _0x375a17 instanceof _0x3b2581[_0x2a5e(0x6a)];
                } catch (_0x1a2839) {
                    _0x129c16 = ![];
                }
                if (_0x129c16 || /title|txt|text|label|name|number/i['test'](String(_0x375a17['name'] || ''))) {
                    try {
                        _0x375a17['visible'] = ![];
                    } catch (_0x174df8) {
                    }
                    try {
                        _0x375a17['alpha'] = 0x0;
                    } catch (_0x4d4aa5) {
                    }
                    try {
                        _0x375a17[_0x2a5e(0x6c)] = ![];
                    } catch (_0x18e4a0) {
                    }
                }
                try {
                    for (var _0x173b98 = _0x375a17['numChildren'] || 0x0, _0x3daa9b = 0x0; _0x3daa9b < _0x173b98; _0x3daa9b++) {
                        _0xdf344f(_0x375a17[_0x2a5e(0x6d)](_0x3daa9b), _0x664a60 + 0x1);
                    }
                } catch (_0x5bfdf3) {
                }
            }
        }
    }

    function _0x13b37a(_0xa18107) {
        if (!_0xa18107) return null;
        var _0x1ff7e8, _0x31c127 = {};
        try {
            (_0x1ff7e8 = _0xa18107['font']) && (_0x31c127[_0x2a5e(0x6e)] = _0x1ff7e8);
        } catch (_0x9c333f) {
        }
        try {
            (_0x1ff7e8 = !_0x31c127['font'] && _0xa18107['textFormat'] && _0xa18107['textFormat']['font']) && (_0x31c127[_0x2a5e(0x6e)] = _0x1ff7e8);
        } catch (_0x4be4ed) {
        }
        try {
            (_0x1ff7e8 = !_0x31c127['font'] && _0xa18107['_textFormat'] && _0xa18107['_textFormat']['font']) && (_0x31c127['font'] = _0x1ff7e8);
        } catch (_0x2cb4e0) {
        }
        return _0x31c127[_0x2a5e(0x6e)] ? _0x31c127 : null;
    }

    function _0x271ac3(_0x43d80f) {
        if (!_0x43d80f) return null;
        var _0x22f252 = _0x13b37a(_0x43d80f) || {};
        try {
            _0x43d80f[_0x2a5e(0x6f)] != null && (_0x22f252['color'] = _0x43d80f['color']);
        } catch (_0x56e668) {
        }
        try {
            _0x43d80f['bold'] != null && (_0x22f252['bold'] = !!_0x43d80f['bold']);
        } catch (_0x1bb96a) {
        }
        try {
            _0x43d80f['stroke'] != null && (_0x22f252[_0x2a5e(0x70)] = _0x43d80f['stroke']);
        } catch (_0x4db02e) {
        }
        try {
            _0x43d80f['strokeColor'] != null && (_0x22f252['strokeColor'] = _0x43d80f['strokeColor']);
        } catch (_0x5683a8) {
        }
        return _0x22f252['nativeRich'] = !![], _0x22f252['font'] || _0x22f252['color'] != null || _0x22f252[_0x2a5e(0x70)] != null ? _0x22f252 : null;
    }

    function _0x2028aa(_0x51c992) {
        var _0x21c92f = _0x13b37a(_0x4460b2(_0x51c992, 0x0));
        if (_0x21c92f && _0x21c92f[_0x2a5e(0x6e)]) return _0x4c1c87['nativeTextStyle'] = _0x21c92f, _0x4c1c87[_0x2a5e(0x71)];
        _0x21c92f && !_0x4c1c87['nativeTextStyle'] && (_0x4c1c87['nativeTextStyle'] = _0x21c92f);
        if (_0x4c1c87['nativeTextStyle'] && _0x4c1c87[_0x2a5e(0x71)]['font']) return _0x4c1c87['nativeTextStyle'];
        if (!_0x21c92f) {
            var _0x362280 = _0x41e49b();
            try {
                _0x362280 && _0x362280['UIConfig'] && _0x362280['UIConfig']['defaultFont'] && (_0x21c92f = {'font': _0x362280['UIConfig']['defaultFont']});
            } catch (_0x59cfe8) {
            }
        }
        return _0x21c92f && (_0x4c1c87[_0x2a5e(0x71)] = _0x21c92f), _0x4c1c87['nativeTextStyle'];
    }

    function _0x39f56e(_0x5bffce, _0xe14bd8) {
        if (_0x5bffce) {
            _0xe14bd8 = _0xe14bd8 || _0x4c1c87['nativeTextStyle'] || null;
            try {
                var _0x4e9d75 = _0xe14bd8 && _0xe14bd8['font'];
                if (!_0x4e9d75) {
                    var _0x5102ec = _0x41e49b();
                    _0x5102ec && _0x5102ec['UIConfig'] && _0x5102ec['UIConfig']['defaultFont'] && (_0x4e9d75 = _0x5102ec['UIConfig']['defaultFont']);
                }
                _0x4e9d75 && (_0x5bffce['font'] = _0x4e9d75);
            } catch (_0x40be0d) {
            }
        }
    }

    function _0x3d5269(_0x5d3137, _0x4e17d7, _0x54841a, _0x349156) {
        if (_0x5d3137) {
            try {
                _0x5d3137['bold'] = !!_0x349156;
            } catch (_0x2bd985) {
            }
            try {
                _0x5d3137['stroke'] = _0x4e17d7 || 0x0;
            } catch (_0x4b815b) {
            }
            try {
                _0x5d3137['strokeColor'] = _0x54841a == null ? 0x32170d : _0x54841a;
            } catch (_0x4c5da4) {
            }
            try {
                _0x5d3137[_0x2a5e(0x72)] = null;
            } catch (_0x9ca648) {
            }
            try {
                _0x5d3137['shadowColor'] = 0x0;
            } catch (_0x55600d) {
            }
            try {
                _0x5d3137['shadowBlur'] = 0x0;
            } catch (_0x5112ac) {
            }
            try {
                _0x5d3137['glowColor'] = null;
            } catch (_0x45b9a6) {
            }
            try {
                _0x5d3137['filters'] = null;
            } catch (_0x242ce6) {
            }
        }
    }

    function _0xe13ac3(_0x5e239b, _0x458a1f, _0x53f83b) {
        if (_0x5e239b) {
            var _0x3a8145 = _0x41e49b();
            try {
                _0x5e239b['autoSize'] = _0x3a8145 && _0x3a8145['AutoSizeType'] ? _0x3a8145['AutoSizeType'][_0x2a5e(0x73)] : 0x0;
            } catch (_0x452be1) {
            }
            try {
                _0x5e239b['setSize'](_0x458a1f || 0x50, _0x53f83b || 0x1e);
            } catch (_0x4ee165) {
            }
            try {
                _0x5e239b['width'] = _0x458a1f || 0x50, _0x5e239b['height'] = _0x53f83b || 0x1e;
            } catch (_0x2ed96d) {
            }
        }
    }

    function _0x42099b(_0x33338b, _0x477109, _0x15e8d0, _0x1274c6, _0x1df109, _0x23970c) {
        var _0x3465ce, _0x317854 = _0x41e49b();
        if (!_0x317854 || !_0x317854['GTextField']) return null;
        try {
            _0x3465ce = new _0x317854['GTextField']();
        } catch (_0xeef417) {
            return null;
        }
        _0x3465ce['text'] = String(_0x33338b == null ? '' : _0x33338b), _0x3465ce['fontSize'] = _0x477109 || 0x12, _0x3465ce[_0x2a5e(0x6f)] = _0x15e8d0 || 0xffffff, _0x3465ce['bold'] = ![], _0x3465ce['singleLine'] = !![], _0x3465ce[_0x2a5e(0x6c)] = ![], _0x3465ce[_0x2a5e(0x74)] = _0x317854['AlignType'] ? _0x317854[_0x2a5e(0x75)]['Left'] : 'left', _0x3465ce[_0x2a5e(0x76)] = _0x317854['VertAlignType'] ? _0x317854['VertAlignType'][_0x2a5e(0x77)] : 'middle';
        try {
            _0x3465ce['stroke'] = 0x3, _0x3465ce['strokeColor'] = 0x3b2352;
        } catch (_0x489a93) {
        }
        return _0x39f56e(_0x3465ce), _0x3d5269(_0x3465ce, 0x3, 0x3b2352, ![]), _0x3465ce['fontSize'] = _0x477109 || 0x12, _0x3465ce['color'] = _0x15e8d0 || 0xffffff, _0xe13ac3(_0x3465ce, _0x1274c6 || 0x50, _0x1df109 || 0x1e), _0x3465ce;
    }

    function _0x2d2fc5(_0x2864ff, _0x2b6b68, _0x310338, _0x25b6eb) {
        if (!_0x2864ff || !_0x2b6b68) return _0x2b6b68;
        try {
            _0x2b6b68['setPosition'](Math['round'](_0x310338 || 0x0), Math[_0x2a5e(0x5b)](_0x25b6eb || 0x0));
        } catch (_0x2bb57d) {
        }
        try {
            _0x2864ff['addChild'](_0x2b6b68);
        } catch (_0x45d1ab) {
        }
        return _0x2b6b68;
    }

    function _0x36f9da(_0x2278d6, _0x366f99, _0x33dbd4, _0x5dcaae, _0x558bc4, _0x10e6e6, _0x3280bd, _0x2dc9f1) {
        var _0x24a9b1 = _0x41e49b();
        if (_0x24a9b1 && _0x24a9b1['GTextField'] && _0x2278d6) {
            var _0x137250 = _0x10e6e6 == null ? _0x3280bd && _0x3280bd['nativeRich'] && _0x3280bd['color'] != null ? _0x3280bd['color'] : 0xfff3df : _0x10e6e6;
            try {
                var _0x36f558 = _0x4efd0b(_0x2278d6, ['__nsaNativeLabel']);
                _0x36f558 && _0x36f558['parent'] && _0x36f558['parent']['removeChild'](_0x36f558, !![]);
            } catch (_0xb81fd4) {
            }
            try {
                var _0x8edc6 = new _0x24a9b1['GTextField']();
                _0x8edc6['name'] = '__nsaNativeLabel', _0x8edc6['text'] = String(_0x366f99 || ''), _0x8edc6['fontSize'] = _0x558bc4 || 0x12, _0x8edc6['bold'] = ![], _0x8edc6[_0x2a5e(0x6f)] = _0x137250, _0x8edc6['singleLine'] = !![], _0x8edc6[_0x2a5e(0x6c)] = ![], _0x8edc6['align'] = _0x24a9b1['AlignType'] ? _0x24a9b1['AlignType']['Center'] : 'center', _0x8edc6[_0x2a5e(0x76)] = _0x24a9b1['VertAlignType'] ? _0x24a9b1[_0x2a5e(0x78)]['Middle'] : _0x2a5e(0x79), _0x39f56e(_0x8edc6, _0x3280bd);
                _0x3280bd && _0x3280bd['nativeRich'] ? function (_0x2f7227, _0x390b00, _0x454ca, _0xc7955c) {
                    if (_0x2f7227) {
                        _0x39f56e(_0x2f7227, _0x390b00);
                        try {
                            _0x2f7227['bold'] = !!_0xc7955c || !!_0x390b00 && _0x390b00['bold'];
                        } catch (_0x483fc1) {
                        }
                        try {
                            _0x2f7227['color'] = _0x454ca ?? (_0x390b00 && _0x390b00['color'] != null ? _0x390b00[_0x2a5e(0x6f)] : 0xfff3df);
                        } catch (_0x4e8445) {
                        }
                        try {
                            _0x2f7227[_0x2a5e(0x70)] = _0x390b00 && _0x390b00[_0x2a5e(0x70)] != null ? _0x390b00['stroke'] : 0x3;
                        } catch (_0x450951) {
                        }
                        try {
                            _0x2f7227[_0x2a5e(0x7a)] = _0x390b00 && _0x390b00[_0x2a5e(0x7a)] != null ? _0x390b00['strokeColor'] : 0x3b2352;
                        } catch (_0x25bd03) {
                        }
                        try {
                            _0x390b00 && _0x390b00[_0x2a5e(0x72)] != null && (_0x2f7227['shadowOffset'] = _0x390b00['shadowOffset']);
                        } catch (_0x2de74e) {
                        }
                        try {
                            _0x390b00 && _0x390b00['shadowColor'] != null && (_0x2f7227[_0x2a5e(0x7b)] = _0x390b00['shadowColor']);
                        } catch (_0x2b4dc2) {
                        }
                        try {
                            _0x390b00 && _0x390b00['shadowBlur'] != null && (_0x2f7227['shadowBlur'] = _0x390b00['shadowBlur']);
                        } catch (_0x3d9ebf) {
                        }
                    }
                }(_0x8edc6, _0x3280bd, _0x10e6e6 == null ? null : _0x137250, _0x2dc9f1) : _0x3d5269(_0x8edc6, _0x137250 === 0xffffff ? 0x1 : 0x0, 0x32170d, _0x2dc9f1);
                _0x8edc6['fontSize'] = _0x558bc4 || 0x12, _0x8edc6['color'] = _0x137250, _0xe13ac3(_0x8edc6, _0x33dbd4 || _0x2278d6['width'] || 0x70, _0x5dcaae || _0x2278d6['height'] || 0x2a), _0x8edc6['setPosition'](0x0, 0x0), _0x2278d6[_0x2a5e(0x7c)](_0x8edc6);
                try {
                    _0x2278d6['setChildIndex'](_0x8edc6, (_0x2278d6[_0x2a5e(0x7d)] || 0x1) - 0x1);
                } catch (_0x167943) {
                }
            } catch (_0x28bdad) {
            }
        }
    }

    function _0x57a796(_0x3bbe6e, _0x13f5c9, _0x2ca993, _0x3fb3dc, _0x5c1009, _0x193052, _0x5a2342, _0x36026e, _0x2ee3c4) {
        return function (_0xea2a76, _0xf1b5f9, _0x2a569e, _0x3641ef, _0xc83908, _0x40aedd, _0x84d576, _0x4bbfa0, _0x8f4de7, _0x45e9ef, _0x174567) {
            if (!_0xea2a76) return null;
            var _0x5c5ff6, _0x564741 = _0x41e49b();
            if (!_0x564741 || !_0x564741['GTextField']) return null;
            try {
                _0x5c5ff6 = _0xea2a76['getChild'] && _0xea2a76[_0x2a5e(0x7e)](_0xf1b5f9);
            } catch (_0x5a6b09) {
                _0x5c5ff6 = null;
            }
            if (!_0x5c5ff6) {
                try {
                    _0x5c5ff6 = new _0x564741['GTextField']();
                } catch (_0x225e26) {
                    return null;
                }
                _0x5c5ff6['name'] = _0xf1b5f9;
                try {
                    _0xea2a76['addChild'](_0x5c5ff6);
                } catch (_0x3ee52b) {
                }
            }
            var _0x4409b0 = _0x8f4de7 == null ? 0xfff3df : _0x8f4de7;
            try {
                _0x5c5ff6['text'] = String(_0x2a569e || '');
            } catch (_0x1fbb7a) {
            }
            try {
                _0x5c5ff6['fontSize'] = _0x4bbfa0 || 0x16, _0x5c5ff6['color'] = _0x4409b0, _0x5c5ff6['bold'] = !!_0x174567, _0x5c5ff6['singleLine'] = !![], _0x5c5ff6['touchable'] = ![];
            } catch (_0x3dc89f) {
            }
            try {
                _0x5c5ff6['align'] = _0x564741['AlignType'] ? _0x564741['AlignType']['Center'] : 'center', _0x5c5ff6['verticalAlign'] = _0x564741[_0x2a5e(0x78)] ? _0x564741['VertAlignType']['Middle'] : _0x2a5e(0x79);
            } catch (_0x2983e2) {
            }
            _0x39f56e(_0x5c5ff6, _0x45e9ef || _0x4c1c87['teamupTextStyle'] || _0x4c1c87['nativeTextStyle']), _0x3d5269(_0x5c5ff6, 0x1, 0x32170d, _0x174567), _0xe13ac3(_0x5c5ff6, _0x40aedd, _0x84d576);
            try {
                _0x5c5ff6['setPosition'](Math['round'](_0x3641ef || 0x0), Math[_0x2a5e(0x5b)](_0xc83908 || 0x0));
            } catch (_0x1240fe) {
            }
            try {
                _0xea2a76['setChildIndex'](_0x5c5ff6, (_0xea2a76['numChildren'] || 0x1) - 0x1);
            } catch (_0x5c0222) {
            }
            return _0x5c5ff6;
        }(_0x3bbe6e, _0x13f5c9, _0x2ca993, 0x0, 0x0, _0x3fb3dc, _0x5c1009, _0x193052, _0x5a2342, _0x36026e, _0x2ee3c4);
    }

    function _0x526f3a(_0x350fa7, _0x5a348d, _0x552838, _0x10c253, _0x203064, _0x25b1e3, _0x4ed3df, _0x3d95ce, _0x4d260c, _0x30a832) {
        if (!_0x350fa7) return ![];
        var _0x154e53 = _0x4460b2(_0x350fa7, 0x0) || _0x4efd0b(_0x350fa7, ['m_title', _0x2a5e(0x7f)]);
        if (!_0x154e53) return ![];
        var _0x32c66e = _0x10c253 == null ? 0xfff3df : _0x10c253;
        try {
            _0x154e53['visible'] = !![], _0x154e53['alpha'] = 0x1, _0x154e53['touchable'] = ![];
        } catch (_0x59d36f) {
        }
        try {
            _0x154e53[_0x2a5e(0xc)] = String(_0x5a348d || '');
        } catch (_0x51c014) {
            return ![];
        }
        try {
            _0x154e53['fontSize'] = _0x552838 || _0x154e53['fontSize'] || 0x16;
        } catch (_0x1b17e0) {
        }
        try {
            _0x154e53['color'] = _0x32c66e;
        } catch (_0x5184c3) {
        }
        try {
            _0x154e53['bold'] = !!_0x25b1e3;
        } catch (_0x145e35) {
        }
        try {
            _0x154e53['singleLine'] = !![];
        } catch (_0x270196) {
        }
        try {
            _0x154e53['align'] = 'center', _0x154e53['verticalAlign'] = 'middle';
        } catch (_0x4540b2) {
        }
        _0x39f56e(_0x154e53, _0x203064), _0x3d5269(_0x154e53, _0x32c66e === 0xffffff ? 0x1 : 0x0, 0x32170d, _0x25b1e3);
        try {
            var _0x1498d7 = Number(_0x4ed3df || 0x0), _0x2bcd22 = Number(_0x3d95ce || 0x0);
            _0xe13ac3(_0x154e53, _0x4d260c || _0x350fa7['width'] || _0x154e53['width'] || 0x78, _0x30a832 || _0x350fa7['height'] || _0x154e53['height'] || 0x2c), _0x154e53['setPosition'](_0x1498d7, _0x2bcd22);
        } catch (_0x5a3e24) {
        }
        return !![];
    }

    function _0x58a4f4(_0x36d535, _0x3d5058, _0x411952, _0x16dd26, _0x428f66, _0x5cafa2) {
        if (!_0x36d535) return ![];
        var _0x1c28d5 = _0x4efd0b(_0x36d535, ['m_title', 'title']) || _0x4460b2(_0x36d535, 0x0);
        if (!_0x1c28d5) return ![];
        var _0x4d46b5 = _0x16dd26 == null ? 0xfff3df : _0x16dd26;
        try {
            _0x1c28d5['text'] = String(_0x3d5058 || '');
        } catch (_0x4e2f93) {
            return ![];
        }
        try {
            _0x1c28d5[_0x2a5e(0x80)] = !![], _0x1c28d5['alpha'] = 0x1, _0x1c28d5['touchable'] = ![];
        } catch (_0x4c0d71) {
        }
        try {
            _0x1c28d5['fontSize'] = _0x411952 || _0x1c28d5['fontSize'] || 0x16;
        } catch (_0x5a624b) {
        }
        try {
            _0x1c28d5['color'] = _0x4d46b5;
        } catch (_0x590d2d) {
        }
        try {
            _0x1c28d5['bold'] = !!_0x5cafa2;
        } catch (_0x2a898c) {
        }
        try {
            _0x1c28d5['singleLine'] = !![];
        } catch (_0x502e66) {
        }
        try {
            _0x1c28d5['align'] = 'center', _0x1c28d5['verticalAlign'] = 'middle';
        } catch (_0x229aa5) {
        }
        return _0x39f56e(_0x1c28d5, _0x428f66), _0x3d5269(_0x1c28d5, _0x4d46b5 === 0xffffff ? 0x1 : 0x0, 0x32170d, _0x5cafa2), !![];
    }

    function _0x10fa1a(_0x1babcd, _0x45cbd6) {
        if (_0x1babcd) {
            var _0x59035e = 0x0;

            function _0x88bcbf(_0x181ad2) {
                try {
                    _0x181ad2 && typeof _0x181ad2['stopPropagation'] == 'function' && _0x181ad2[_0x2a5e(0x81)]();
                } catch (_0x5b581a) {
                }
                try {
                    _0x181ad2 && typeof _0x181ad2['preventDefault'] == 'function' && _0x181ad2[_0x2a5e(0x82)]();
                } catch (_0x2bf56b) {
                }
                var _0x2f693f = Date[_0x2a5e(0x83)]();
                !(_0x2f693f - _0x59035e < 0x78) && (_0x59035e = _0x2f693f, typeof _0x45cbd6 == 'function' && _0x45cbd6(_0x181ad2));
            }

            _0x1babcd['__nsaClickHandler'] = _0x88bcbf;
            try {
                _0x1babcd['clearClick'] && _0x1babcd['clearClick']();
            } catch (_0x395e63) {
            }
            var _0xb67540 = ![];
            try {
                typeof _0x1babcd['onClick'] == 'function' && (_0x1babcd['onClick'](_0x88bcbf), _0xb67540 = !![]);
            } catch (_0x11a27e) {
            }
            try {
                !_0xb67540 && typeof _0x1babcd[_0x2a5e(0x84)] == 'function' && _0x1babcd['addClickListener'](_0x88bcbf, _0x1babcd);
            } catch (_0x119f2e) {
            }
        }
    }

    function _0x2ad8f2(_0x752f2f, _0x547d5c, _0x1c69cd, _0x1b1c9c) {
        try {
            if (_0x33d04f['cc'] && _0x33d04f['cc']['Color']) return new _0x33d04f['cc']['Color'](_0x752f2f, _0x547d5c, _0x1c69cd, _0x1b1c9c == null ? 0xff : _0x1b1c9c);
        } catch (_0x5dff93) {
        }
        try {
            if (_0x33d04f['cc'] && _0x33d04f['cc']['color']) return _0x33d04f['cc'][_0x2a5e(0x6f)](_0x752f2f, _0x547d5c, _0x1c69cd, _0x1b1c9c == null ? 0xff : _0x1b1c9c);
        } catch (_0x9a48a2) {
        }
        return null;
    }

    var _0xb71a2e = {
        'radius': 0x14,
        'lineWidth': 0x4,
        'cardFill': [0x4f, 0xc3, 0xf7, 0xeb],
        'cardEdge': [0xff, 0xff, 0xff, 0xff],
        'btnFill': [0xff, 0xd1, 0x66, 0xff],
        'btnEdge': [0x5b, 0x3a, 0x1e, 0xff],
        'btnGlow': [0xff, 0xfa, 0xdc, 0x96],
        'textEdge': [0x3b, 0x23, 0x52, 0xff],
        'maskFill': [0x2b, 0x1b, 0x4a, 0x96]
    };

    function _0x95e98(_0x5407e6, _0xa72e4b) {
        if (!_0x5407e6) return _0xa72e4b;
        var _0x34be08 = _0x2ad8f2(_0x5407e6[0x0], _0x5407e6[0x1], _0x5407e6[0x2], _0x5407e6[0x3]);
        return _0x34be08 == null ? _0xa72e4b : _0x34be08;
    }

    function _0x3ce6c1(_0x30b325, _0x2225fc, _0x4f6f0a, _0x2035f7, _0x57c530, _0x5dabdd, _0x5f575f) {
        if (!_0x30b325) return ![];
        try {
            typeof _0x30b325['clearGraphics'] === 'function' && _0x30b325['clearGraphics']();
        } catch (_0x6e58c1) {
        }
        var _0x5698b8 = _0x2035f7 ? _0x95e98(_0x2035f7, 0x0) : null,
            _0x23dacd = _0x57c530 ? _0x95e98(_0x57c530, 0x0) : null;
        try {
            if (typeof _0x30b325[_0x2a5e(0x85)] === 'function') return _0x30b325['drawRect'](_0x5dabdd || 0x0, _0x5698b8, _0x23dacd, 0x0), !![];
        } catch (_0x1e3f69) {
        }
        return ![];
    }

    function _0xc97a4(_0xe06aa7, _0x2762aa, _0x533f4f, _0x20639f, _0x47e66c, _0x3bcb3d, _0xcfc3ff, _0xa954ea, _0x248f83, _0x1b126a, _0x509988) {
        var _0x4b5370 = _0x41e49b();
        if (!_0xe06aa7 || !_0x4b5370 || !_0x4b5370['GGraph']) return null;
        var _0x337da9 = null;
        try {
            _0x337da9 = new _0x4b5370[(_0x2a5e(0x86))]();
        } catch (_0x1565b3) {
            return null;
        }
        if (!_0x337da9) return null;
        try {
            _0x337da9['name'] = _0x2762aa, _0x337da9['touchable'] = ![], _0x337da9['visible'] = !![], _0x337da9['alpha'] = _0x509988 == null ? 0x1 : _0x509988, _0x337da9['setSize'](_0x47e66c, _0x3bcb3d), _0x337da9['setPosition'](_0x533f4f, _0x20639f);
        } catch (_0x392b2f) {
        }
        _0x3ce6c1(_0x337da9, _0x47e66c, _0x3bcb3d, _0xcfc3ff, _0xa954ea, _0x248f83, _0x1b126a);
        try {
            _0xe06aa7['addChild'](_0x337da9);
        } catch (_0x19effb) {
        }
        return _0x337da9;
    }

    function _0x27ec3b(_0x59ccef, _0xafff59, _0x504327, _0x425038, _0x52df17, _0x3aff76, _0x196ad9) {
        if (!_0x59ccef || !(_0xafff59 > 0x0) || !(_0x504327 > 0x0)) return ![];
        var _0xc388ec = _0xc97a4(_0x59ccef, '__nsaCartoonTint', 0x0, 0x0, _0xafff59, _0x504327, _0x425038 || _0xb71a2e['btnFill'], null, 0x0, 0x0, _0x196ad9 == null ? 0.5 : _0x196ad9),
            _0x5be285 = _0xc97a4(_0x59ccef, '__nsaCartoonEdge', 0x0, 0x0, _0xafff59, _0x504327, null, _0x52df17 || _0xb71a2e['cardEdge'], _0x3aff76 == null ? 0x5 : _0x3aff76, 0x0, 0x1);
        return !!(_0xc388ec || _0x5be285);
    }

    var _0x3b5013 = 'nsaStarAutoPanel', _0x151d59 = 'nsaStarAutoFab', _0x5f0c01 = 'nsaStarAutoStyles',
        _0x5df760 = 'nsa_star_auto_fab_pos_v1', _0x52f800 = {
            'enabled': !![],
            'panel': null,
            'fab': null,
            'stylesInjected': ![],
            'visible': ![],
            'refreshTimer': 0x0,
            'fabMoved': ![],
            'drag': null
        };

    function _0x5e1533() {
        if (_0x52f800['stylesInjected'] || typeof document === 'undefined') return;
        try {
            if (document[_0x2a5e(0x87)](_0x5f0c01)) {
                _0x52f800['stylesInjected'] = !![];
                return;
            }
            var _0x2ce42b = document['createElement']('style');
            _0x2ce42b['id'] = _0x5f0c01, _0x2ce42b['textContent'] = ['#' + _0x3b5013 + '\x20{', '\x20\x20position:\x20fixed;\x20left:\x2050%;\x20top:\x2050%;\x20transform:\x20translate(-50%,\x20-50%);', '\x20\x20z-index:\x202147483000;\x20width:\x20min(360px,\x20calc(100vw\x20-\x2024px));\x20padding:\x200;', '\x20\x20box-sizing:\x20border-box;\x20color:\x20#2b3a67;', _0x2a5e(0x88), _0x2a5e(0x89), _0x2a5e(0x8a), _0x2a5e(0x8b), '}', '#' + _0x3b5013 + '[hidden]\x20{\x20display:\x20none;\x20}', '#' + _0x3b5013 + _0x2a5e(0x8c), '#' + _0x3b5013 + '\x20.nsa-header\x20{', '\x20\x20display:\x20flex;\x20align-items:\x20center;\x20gap:\x208px;\x20padding:\x2014px\x2014px\x2012px;', '\x20\x20background:\x20radial-gradient(120%\x20140%\x20at\x2050%\x20-30%,\x20#ffffff\x200%,\x20#f0f7ff\x2070%,\x20#e3f0ff\x20100%);', '\x20\x20border-bottom:\x203px\x20dashed\x20#b9d7f7;', '}', '#' + _0x3b5013 + '\x20.nsa-badge\x20{', '\x20\x20width:\x2034px;\x20height:\x2034px;\x20border-radius:\x2014px;\x20display:\x20grid;\x20place-items:\x20center;', '\x20\x20background:\x20linear-gradient(160deg,\x20#fff6d8,\x20#ffe08a);', '\x20\x20border:\x202px\x20solid\x20#fff;\x20box-shadow:\x200\x204px\x200\x20rgba(230,180,60,.45);\x20font-size:\x2019px;', '}', '#' + _0x3b5013 + '\x20.nsa-title\x20{', _0x2a5e(0x8d), '\x20\x20text-shadow:\x200\x202px\x200\x20#fff;\x20letter-spacing:\x20.02em;', '}', '#' + _0x3b5013 + '\x20.nsa-close\x20{', _0x2a5e(0x8e), '\x20\x20color:\x20#fff;\x20background:\x20linear-gradient(160deg,\x20#7fb6ff,\x20#4b8ef7);', _0x2a5e(0x8f), '\x20\x20transition:\x20transform\x20.15s\x20ease,\x20filter\x20.15s\x20ease;', '}', '#' + _0x3b5013 + '\x20.nsa-close:hover\x20{\x20transform:\x20rotate(90deg);\x20filter:\x20brightness(1.07);\x20}', '#' + _0x3b5013 + '\x20.nsa-body\x20{\x20padding:\x2010px\x2012px\x206px;\x20max-height:\x20min(54vh,\x20430px);\x20overflow:\x20auto;\x20}', '#' + _0x3b5013 + _0x2a5e(0x90), '\x20\x20display:\x20flex;\x20align-items:\x20center;\x20justify-content:\x20space-between;\x20gap:\x2010px;', '\x20\x20min-height:\x2054px;\x20margin:\x208px\x200;\x20padding:\x208px\x2012px;\x20border-radius:\x2018px;', '\x20\x20background:\x20#ffffff;\x20border:\x202px\x20solid\x20#c9e0fb;', '\x20\x20box-shadow:\x200\x205px\x200\x20rgba(170,205,245,.55),\x20inset\x200\x201px\x200\x20#fff;', '}', '#' + _0x3b5013 + _0x2a5e(0x91), '#' + _0x3b5013 + '\x20.nsa-select\x20{', '\x20\x20min-width:\x20100px;\x20padding:\x206px\x2010px;\x20font-size:\x2014px;\x20font-weight:\x20800;\x20color:\x20#2f6bd8;', '\x20\x20background:\x20#f6fbff;\x20border:\x202px\x20solid\x20#b9d7f7;\x20border-radius:\x2012px;\x20outline:\x20none;', '}', '#' + _0x3b5013 + '\x20.nsa-stages\x20{\x20margin:\x2010px\x200\x204px;\x20display:\x20grid;\x20grid-template-columns:\x201fr\x201fr;\x20gap:\x208px;\x20}', '#' + _0x3b5013 + '\x20.nsa-stage\x20{', '\x20\x20padding:\x208px\x2010px;\x20border-radius:\x2016px;\x20background:\x20#ffffff;', '\x20\x20border:\x202px\x20solid\x20#d6e6fb;\x20box-shadow:\x200\x204px\x200\x20rgba(180,210,245,.5);', '}', '#' + _0x3b5013 + '\x20.nsa-stage[data-open=\x220\x22]\x20{\x20opacity:\x20.55;\x20}', '#' + _0x3b5013 + _0x2a5e(0x92), '#' + _0x3b5013 + _0x2a5e(0x93), '#' + _0x3b5013 + '\x20.nsa-stage-remain\x20{\x20font-size:\x2011px;\x20color:\x20#8aa8cf;\x20}', '#' + _0x3b5013 + '\x20.nsa-stars\x20{\x20margin-top:\x204px;\x20font-size:\x2016px;\x20letter-spacing:\x201px;\x20}', '#' + _0x3b5013 + '\x20.nsa-stars\x20i\x20{\x20font-style:\x20normal;\x20opacity:\x20.25;\x20}', '#' + _0x3b5013 + '\x20.nsa-stars\x20i[data-on=\x221\x22]\x20{\x20opacity:\x201;\x20text-shadow:\x200\x201px\x200\x20#fff;\x20}', '#' + _0x3b5013 + '\x20.nsa-summary\x20{\x20padding:\x208px\x2012px\x200;\x20text-align:\x20center;\x20}', '#' + _0x3b5013 + '\x20.nsa-total\x20{\x20margin:\x200\x200\x204px;\x20text-align:\x20center;\x20font-size:\x2014px;\x20font-weight:\x20900;\x20color:\x20#6a4bd0;\x20}', '#' + _0x3b5013 + _0x2a5e(0x94), '#' + _0x3b5013 + '\x20.nsa-status\x20{\x20text-align:\x20center;\x20font-size:\x2012px;\x20font-weight:\x20800;\x20color:\x20#93a6c4;\x20margin-bottom:\x204px;\x20}', '#' + _0x3b5013 + '\x20.nsa-status[data-run=\x221\x22]\x20{\x20color:\x20#1f9d74;\x20}', '#' + _0x3b5013 + '\x20.nsa-actions\x20{\x20display:\x20grid;\x20gap:\x2010px;\x20margin:\x200;\x20padding:\x2010px\x2012px\x204px;\x20border-top:\x202px\x20dashed\x20#d6e6fb;\x20}', '#' + _0x3b5013 + '\x20.nsa-btn\x20{', '\x20\x20padding:\x2012px\x2010px;\x20cursor:\x20pointer;\x20font-size:\x2016px;\x20font-weight:\x20900;\x20color:\x20#fff;', _0x2a5e(0x95), '\x20\x20transition:\x20transform\x20.15s\x20cubic-bezier(.34,1.56,.64,1),\x20filter\x20.15s\x20ease;', '}', '#' + _0x3b5013 + '\x20.nsa-btn:active\x20{\x20transform:\x20scale(.95);\x20}', '#' + _0x3b5013 + _0x2a5e(0x96), '\x20\x20background:\x20linear-gradient(160deg,\x20#ffd75e,\x20#f5a623);', _0x2a5e(0x97), '\x20\x20text-shadow:\x200\x202px\x200\x20rgba(190,120,10,.55);', '}', '#' + _0x3b5013 + '\x20.nsa-btn-main[data-stop=\x221\x22]\x20{', '\x20\x20background:\x20linear-gradient(160deg,\x20#ff9d9d,\x20#ef5f5f);', '\x20\x20box-shadow:\x200\x206px\x200\x20rgba(200,70,70,.45),\x200\x2012px\x2020px\x20rgba(230,90,90,.32);', '}', '#' + _0x3b5013 + '\x20.nsa-btn-lottery\x20{', '\x20\x20background:\x20linear-gradient(160deg,\x20#a4e8ff,\x20#57b7f2);', _0x2a5e(0x98), '}', '#' + _0x3b5013 + '\x20.nsa-foot\x20{\x20padding:\x200\x2014px\x2012px;\x20text-align:\x20center;\x20font-size:\x2010px;\x20color:\x20#93a6c4;\x20}', '#' + _0x151d59 + '\x20{', _0x2a5e(0x99), '\x20\x20width:\x2054px;\x20height:\x2054px;\x20padding:\x200;\x20cursor:\x20pointer;', '\x20\x20touch-action:\x20none;\x20user-select:\x20none;\x20display:\x20grid;\x20place-items:\x20center;', '\x20\x20border:\x203px\x20solid\x20#fff;\x20border-radius:\x2020px;\x20font-size:\x2022px;\x20line-height:\x201;', _0x2a5e(0x9a), _0x2a5e(0x9b), '\x20\x20transition:\x20transform\x20.18s\x20cubic-bezier(.34,1.56,.64,1),\x20box-shadow\x20.18s\x20ease;', '}', '#' + _0x151d59 + ':hover\x20{\x20transform:\x20translateY(-3px)\x20rotate(-6deg)\x20scale(1.08);\x20}', '#' + _0x151d59 + ':active\x20{\x20transform:\x20scale(.92);\x20}', '#' + _0x151d59 + _0x2a5e(0x9c), '#' + _0x151d59 + '.nsa-dragging\x20{\x20opacity:\x20.92;\x20transform:\x20scale(1.1);\x20}'][_0x2a5e(0x5a)]('\x0a'), (document[_0x2a5e(0x9d)] || document['documentElement'])['appendChild'](_0x2ce42b), _0x52f800[_0x2a5e(0x9e)] = !![];
        } catch (_0x1b417f) {
        }
    }

    function _0x278e8c() {
        try {
            var _0x3fc6ab = localStorage['getItem'](_0x5df760);
            if (!_0x3fc6ab) return null;
            var _0x5dc39c = JSON['parse'](_0x3fc6ab), _0x57a774 = Number(_0x5dc39c && _0x5dc39c['x']),
                _0x534419 = Number(_0x5dc39c && _0x5dc39c['y']);
            if (!isFinite(_0x57a774) || !isFinite(_0x534419)) return null;
            return {'x': _0x57a774, 'y': _0x534419};
        } catch (_0x52ca54) {
            return null;
        }
    }

    function _0x1426e1(_0x2753a4, _0x1f2a0e) {
        try {
            localStorage['setItem'](_0x5df760, JSON['stringify']({'x': _0x2753a4, 'y': _0x1f2a0e}));
        } catch (_0x51ad97) {
        }
    }

    function _0x3ceaeb() {
        var _0x5f285c = _0x52f800['panel'];
        if (!_0x5f285c) return;
        var _0x5d297c = [];
        try {
            _0x5d297c = _0x38a398() || [];
        } catch (_0x118389) {
            _0x5d297c = [];
        }
        var _0x1fa5be = 0x5;
        try {
            _0x1fa5be = _0x3c2c73();
        } catch (_0xff391e) {
        }
        var _0x231d31 = 0x0;
        try {
            _0x231d31 = _0x3bfb5b();
        } catch (_0x12f421) {
        }
        try {
            var _0x4627e9 = _0x5f285c['querySelector']('[data-role=\x22startBoss\x22]');
            if (_0x4627e9 && !_0x4627e9['__nsaDomBound']) {
                var _0x2667a1 = '';
                for (var _0x4c44d2 = 0x1; _0x4c44d2 <= 0x8; _0x4c44d2 += 0x1) {
                    _0x2667a1 += _0x2a5e(0x9f) + _0x4c44d2 + _0x2a5e(0xa0) + _0x4c44d2 + '关</option>';
                }
                _0x4627e9['innerHTML'] = _0x2667a1, _0x4627e9[_0x2a5e(0xa1)] = !![], _0x4627e9['addEventListener']('change', function () {
                    try {
                        _0x5723a3(_0x2a5e(0x3a), Number(this['value']) || 0x1, 0x1, 0x8);
                    } catch (_0xa521ac) {
                    }
                    _0x3ceaeb();
                });
            }
            _0x4627e9 && (_0x4627e9[_0x2a5e(0x5d)] = String(_0x4c1c87['config']['startBoss'] || 0x1));
            var _0x48b321 = _0x5f285c['querySelector']('[data-role=\x22timesPerBoss\x22]');
            if (_0x48b321) {
                if (_0x48b321['__nsaDomMax'] !== _0x1fa5be) {
                    var _0x3d38af = '';
                    for (var _0x27fe5f = 0x1; _0x27fe5f <= _0x1fa5be; _0x27fe5f += 0x1) {
                        _0x3d38af += _0x2a5e(0x9f) + _0x27fe5f + '\x22>' + _0x27fe5f + _0x2a5e(0xa2);
                    }
                    _0x48b321['innerHTML'] = _0x3d38af, _0x48b321[_0x2a5e(0xa3)] = _0x1fa5be, !_0x48b321['__nsaDomBound'] && (_0x48b321['__nsaDomBound'] = !![], _0x48b321['addEventListener']('change', function () {
                        try {
                            _0x5723a3('timesPerBoss', Number(this['value']) || 0x1, 0x1, _0x3c2c73());
                        } catch (_0x4da0f6) {
                        }
                        _0x3ceaeb();
                    }));
                }
                _0x48b321['value'] = String(_0x4c1c87['config']['timesPerBoss'] || 0x1);
            }
            var _0x529954 = _0x5f285c[_0x2a5e(0xa4)](_0x2a5e(0xa5));
            if (_0x529954) {
                var _0x2c857d = '';
                for (var _0x1ac3b3 = 0x0; _0x1ac3b3 < _0x5d297c['length']; _0x1ac3b3 += 0x1) {
                    var _0x150492 = _0x5d297c[_0x1ac3b3] || {}, _0x172c45 = '';
                    for (var _0x18cd38 = 0x0; _0x18cd38 < 0x3; _0x18cd38 += 0x1) {
                        _0x172c45 += '<i\x20data-on=\x22' + (_0x18cd38 < (Number(_0x150492['star']) || 0x0) ? '1' : '0') + _0x2a5e(0xa6);
                    }
                    _0x2c857d += '<div\x20class=\x22nsa-stage\x22\x20data-open=\x22' + (_0x150492['unlocked'] ? '1' : '0') + '\x22>' + '<div\x20class=\x22nsa-stage-top\x22><span\x20class=\x22nsa-stage-name\x22>第' + (_0x1ac3b3 + 0x1) + '关</span>' + '<span\x20class=\x22nsa-stage-remain\x22>' + (_0x150492[_0x2a5e(0x3b)] ? '余' + (Number(_0x150492['remain']) || 0x0) + '次' : '未解锁') + '</span></div>' + '<div\x20class=\x22nsa-stars\x22>' + _0x172c45 + '</div></div>';
                }
                _0x529954['innerHTML'] = _0x2c857d;
            }
            var _0x209984 = _0x5f285c[_0x2a5e(0xa4)]('[data-role=\x22totalStar\x22]');
            _0x209984 && (_0x209984['textContent'] = String(_0x231d31));
            var _0x5a59d1 = !!_0x4c1c87['runningChallenge'], _0x55eaeb = !!_0x4c1c87['runningLottery'],
                _0x3afbb1 = _0x5f285c['querySelector']('[data-role=\x22challenge\x22]');
            _0x3afbb1 && (_0x3afbb1[_0x2a5e(0xa7)] = _0x5a59d1 ? '停止自动攻打' : '开始自动攻打', _0x3afbb1[_0x2a5e(0xa8)]('data-stop', _0x5a59d1 ? '1' : '0'));
            var _0x287120 = _0x5f285c['querySelector']('[data-role=\x22status\x22]');
            _0x287120 && (_0x287120['textContent'] = _0x5a59d1 ? '自动攻打中' : _0x55eaeb ? _0x2a5e(0xa9) : _0x4c1c87['starPanelActive'] ? '待命' : '未在星级挑战界面', _0x287120[_0x2a5e(0xa8)]('data-run', _0x5a59d1 || _0x55eaeb ? '1' : '0'));
        } catch (_0x270821) {
        }
    }

    function _0xf43a52() {
        if (_0x52f800['refreshTimer']) return;
        _0x52f800['refreshTimer'] = setInterval(function () {
            _0x52f800['visible'] && _0x3ceaeb();
        }, 0x258);
    }

    function _0x2ad6ee() {
        _0x52f800['refreshTimer'] && (clearInterval(_0x52f800['refreshTimer']), _0x52f800['refreshTimer'] = 0x0);
    }

    function _0x5c07fa() {
        if (_0x52f800['panel'] || typeof document === 'undefined' || !document['body']) return _0x52f800['panel'];
        try {
            var _0xd21ca9 = document['createElement'](_0x2a5e(0xaa));
            _0xd21ca9['id'] = _0x3b5013, _0xd21ca9['hidden'] = !![], _0xd21ca9[_0x2a5e(0xab)] = '<div\x20class=\x22nsa-header\x22>' + '<div\x20class=\x22nsa-badge\x22>⭐</div>' + '<h2\x20class=\x22nsa-title\x22>一键星级挑战</h2>' + '<button\x20class=\x22nsa-close\x22\x20type=\x22button\x22\x20aria-label=\x22关闭\x22>×</button>' + '</div>' + '<div\x20class=\x22nsa-body\x22>' + '<div\x20class=\x22nsa-row\x22><span\x20class=\x22nsa-name\x22>开始关卡</span><select\x20class=\x22nsa-select\x22\x20data-role=\x22startBoss\x22></select></div>' + '<div\x20class=\x22nsa-row\x22><span\x20class=\x22nsa-name\x22>每关次数</span><select\x20class=\x22nsa-select\x22\x20data-role=\x22timesPerBoss\x22></select></div>' + _0x2a5e(0xac) + '</div>' + '<div\x20class=\x22nsa-summary\x22>' + '<div\x20class=\x22nsa-total\x22>总星级：<b\x20data-role=\x22totalStar\x22>0</b></div>' + '<div\x20class=\x22nsa-status\x22\x20data-role=\x22status\x22></div>' + '</div>' + '<div\x20class=\x22nsa-actions\x22>' + '<button\x20class=\x22nsa-btn\x20nsa-btn-main\x22\x20type=\x22button\x22\x20data-role=\x22challenge\x22>开始自动攻打</button>' + '<button\x20class=\x22nsa-btn\x20nsa-btn-lottery\x22\x20type=\x22button\x22\x20data-role=\x22lottery\x22>自动抽奖</button>' + '</div>' + '<div\x20class=\x22nsa-foot\x22>进入星级挑战界面后才会真正生效</div>';
            var _0x4c4380 = _0xd21ca9[_0x2a5e(0xa4)]('.nsa-close');
            _0x4c4380 && _0x4c4380['addEventListener']('click', function () {
                _0x43f9af();
            });
            var _0x41ba16 = _0xd21ca9['querySelector']('[data-role=\x22challenge\x22]');
            _0x41ba16 && _0x41ba16[_0x2a5e(0xad)]('click', function () {
                var _0x968b7f = ![];
                try {
                    _0x968b7f = !!_0x4c1c87['runningChallenge'];
                    if (_0x968b7f) typeof _0x4c1c87['stop'] === 'function' && _0x4c1c87['stop'](); else typeof _0x4c1c87['autoChallenge'] === _0x2a5e(0xf) && _0x4c1c87[_0x2a5e(0xae)]();
                } catch (_0x18ec63) {
                }
                !_0x968b7f && _0x43f9af(), setTimeout(_0x3ceaeb, 0x96);
            });
            var _0x1dba9c = _0xd21ca9[_0x2a5e(0xa4)]('[data-role=\x22lottery\x22]');
            _0x1dba9c && _0x1dba9c['addEventListener']('click', function () {
                try {
                    typeof _0x4c1c87['autoLottery'] === _0x2a5e(0xf) && _0x4c1c87['autoLottery']();
                } catch (_0x8ec8fd) {
                }
                _0x43f9af();
            });
            document['body'][_0x2a5e(0xaf)](_0xd21ca9), _0x52f800[_0x2a5e(0xb0)] = _0xd21ca9;
            try {
                _0x4fb02e('dom\x20panel\x20ready\x20' + _0x52e822);
            } catch (_0x762a9) {
            }
        } catch (_0x466a1a) {
            _0x52f800[_0x2a5e(0xb0)] = null;
        }
        return _0x52f800['panel'];
    }

    function _0xf18126() {
        if (_0x52f800['fab'] || typeof document === 'undefined' || !document['body']) return _0x52f800['fab'];
        try {
            var _0x153fe9 = document['createElement']('button');
            _0x153fe9['id'] = _0x151d59, _0x153fe9[_0x2a5e(0xb1)] = 'button', _0x153fe9['hidden'] = !![], _0x153fe9[_0x2a5e(0xa8)](_0x2a5e(0xb2), '一键星级挑战'), _0x153fe9[_0x2a5e(0xa7)] = '⭐';
            var _0x45458b = _0x278e8c();
            _0x45458b && (_0x153fe9['style']['left'] = Math['round'](_0x45458b['x']) + 'px', _0x153fe9['style'][_0x2a5e(0xb3)] = Math['round'](_0x45458b['y']) + 'px');
            var _0x100fda = ![];
            _0x153fe9['addEventListener']('pointerdown', function (_0xf61e) {
                try {
                    _0x52f800['drag'] = {'x': _0xf61e['clientX'], 'y': _0xf61e['clientY']}, _0x100fda = ![];
                } catch (_0x43b322) {
                }
            }), _0x153fe9['addEventListener']('pointermove', function (_0x2bef48) {
                var _0x40d34e = _0x52f800[_0x2a5e(0xb4)];
                if (!_0x40d34e) return;
                try {
                    var _0x2ffdc8 = _0x2bef48['clientX'] - _0x40d34e['x'],
                        _0x36a5f9 = _0x2bef48['clientY'] - _0x40d34e['y'];
                    Math['abs'](_0x2ffdc8) + Math['abs'](_0x36a5f9) > 0x6 && (_0x100fda = !![], _0x153fe9[_0x2a5e(0xb5)]['add']('nsa-dragging'));
                    if (_0x100fda) {
                        var _0x464cde = _0x153fe9[_0x2a5e(0xb6)](),
                            _0x5afa9f = Math['max'](0x4, Math['min'](window['innerWidth'] - _0x464cde['width'] - 0x4, _0x464cde[_0x2a5e(0xb7)] + _0x2ffdc8)),
                            _0x3eda2e = Math['max'](0x4, Math['min'](window['innerHeight'] - _0x464cde[_0x2a5e(0xb8)] - 0x4, _0x464cde['top'] + _0x36a5f9));
                        _0x153fe9['style']['left'] = Math['round'](_0x5afa9f) + 'px', _0x153fe9['style']['top'] = Math['round'](_0x3eda2e) + 'px', _0x153fe9[_0x2a5e(0xb9)]['right'] = _0x2a5e(0xba), _0x153fe9['style']['bottom'] = 'auto', _0x40d34e['x'] = _0x2bef48[_0x2a5e(0xbb)], _0x40d34e['y'] = _0x2bef48[_0x2a5e(0xbc)];
                    }
                } catch (_0x2bec6a) {
                }
            });

            function _0x169aae() {
                try {
                    _0x100fda && _0x1426e1(parseInt(_0x153fe9['style'][_0x2a5e(0xb7)], 0xa) || 0x0, parseInt(_0x153fe9[_0x2a5e(0xb9)]['top'], 0xa) || 0x0), _0x153fe9['classList']['remove']('nsa-dragging');
                } catch (_0x5bc712) {
                }
                _0x52f800['drag'] = null;
            }

            _0x153fe9['addEventListener']('pointerup', _0x169aae), _0x153fe9['addEventListener']('pointercancel', _0x169aae), _0x153fe9['addEventListener']('click', function () {
                if (_0x100fda) {
                    _0x100fda = ![];
                    return;
                }
                _0x3f8f65();
            }), document[_0x2a5e(0xbd)]['appendChild'](_0x153fe9), _0x52f800['fab'] = _0x153fe9;
        } catch (_0x54bfce) {
            _0x52f800['fab'] = null;
        }
        return _0x52f800[_0x2a5e(0xbe)];
    }

    function _0x3b1946() {
        _0x5e1533();
        var _0x2814c9 = _0x5c07fa();
        if (!_0x2814c9) return ![];
        _0x2814c9['hidden'] = ![], _0x52f800['visible'] = !![];
        try {
            _0x4c1c87['dialogOpen'] = !![];
        } catch (_0x2cc2d4) {
        }
        return _0x3ceaeb(), _0xf43a52(), !![];
    }

    function _0x43f9af() {
        _0x52f800['panel'] && (_0x52f800['panel']['hidden'] = !![]);
        _0x52f800['visible'] = ![];
        try {
            _0x4c1c87['dialogOpen'] = ![];
        } catch (_0xd4c820) {
        }
        _0x2ad6ee();
    }

    function _0x3f8f65() {
        _0x52f800['visible'] ? _0x43f9af() : _0x3b1946();
    }

    function _0x438e6e() {
        if (typeof document === 'undefined' || !document['body']) return;
        _0x5e1533();
        var _0x285e06 = _0xf18126();
        if (!_0x285e06) return;
        var _0x46dec0 = ![];
        try {
            _0x46dec0 = !!_0x4c1c87['starPanelActive'];
        } catch (_0x1f9b64) {
        }
        var _0x2df520 = ![];
        try {
            _0x2df520 = !!_0x4c1c87['dialogOpen'];
        } catch (_0x260815) {
        }
        _0x285e06['hidden'] = !_0x46dec0, !_0x46dec0 && _0x52f800[_0x2a5e(0x80)] && !_0x2df520 && _0x43f9af(), _0x46dec0 && _0x52f800['visible'] && _0x3ceaeb();
    }

    function _0x454ab7(_0x189fe6, _0x117ecb) {
        if (_0x189fe6) {
            try {
                _0x189fe6['selectedPage'] = _0x117ecb ? 'true' : 'false';
            } catch (_0x4a9d74) {
            }
            try {
                _0x189fe6[_0x2a5e(0xbf)] = _0x117ecb ? 0x1 : 0x0;
            } catch (_0x53549e) {
            }
        }
    }

    function _0x2db24e(_0x4ecf31, _0x478c94, _0x382198) {
        if (_0x4ecf31 && _0x478c94 != null) {
            try {
                _0x4ecf31['selectedPage'] = String(_0x478c94);
            } catch (_0x1f1c6e) {
            }
            if (_0x382198 != null) try {
                _0x4ecf31['selectedIndex'] = _0x382198;
            } catch (_0x4c7f41) {
            }
        }
    }

    function _0x1798c4(_0x231985, _0x55c27a) {
        if (_0x231985 && _0x55c27a != null) {
            var _0x2213de = _0x55c27a === !![] || _0x55c27a === 'true' || _0x55c27a === 'selected';
            try {
                _0x231985['m_status'] && (_0x231985[_0x2a5e(0xc0)]['selectedPage'] = String(_0x55c27a));
            } catch (_0x5d45fc) {
            }
            try {
                _0x454ab7(_0x231985['m_isExpand'], _0x2213de);
            } catch (_0x4ad599) {
            }
            try {
                _0x231985['getController'] && _0x454ab7(_0x231985['getController']('isExpand'), _0x2213de);
            } catch (_0x91759a) {
            }
            try {
                _0x454ab7(_0x231985['m_isSelected'], _0x2213de);
            } catch (_0x46d527) {
            }
            try {
                _0x231985[_0x2a5e(0xc1)] && (_0x231985['m_list'][_0x2a5e(0x80)] = !!_0x231985['__nsaHostedDropdown'] && _0x2213de, _0x231985[_0x2a5e(0xc1)]['touchable'] = !!_0x231985['__nsaHostedDropdown'] && _0x2213de);
            } catch (_0x5aef8e) {
            }
        }
    }

    function _0x2b5c88(_0xe8fbfd, _0x2943b4, _0x188a35, _0x5a81a5, _0x5cd892, _0x2f3b49, _0x396eae, _0x35567c, _0x37234f) {
        if (_0xe8fbfd) {
            var _0x4e3ca2,
                _0x19d645 = _0x2943b4 === 'lottery' ? '__nsaNativeLottery' : _0x2943b4 === 'challenge' ? _0x2a5e(0xc2) : _0x2a5e(0xc3) + _0x2943b4,
                _0x5ed373 = !!_0x37234f || _0x2943b4 === _0x2a5e(0xc4) || _0x2943b4 === 'select' || _0x2943b4 === 'action',
                _0x7ed9cf = _0x4460b2(_0xe8fbfd, 0x0);
            if (_0x35567c) _0x4e3ca2 = _0x35567c; else _0x2943b4 === 'dropdown' || _0x2943b4 === 'select' ? (_0x4e3ca2 = _0x271ac3(_0x7ed9cf) || _0x4c1c87[_0x2a5e(0xc5)] || _0x13b37a(_0x7ed9cf) || _0x4c1c87['nativeTextStyle']) && _0x4e3ca2['nativeRich'] && (_0x4c1c87['teamupTextStyle'] = _0x4e3ca2) : _0x4e3ca2 = _0x2943b4 === 'action' ? _0x4c1c87['teamupTextStyle'] || _0x271ac3(_0x7ed9cf) || _0x13b37a(_0x7ed9cf) || _0x4c1c87['nativeTextStyle'] : _0x13b37a(_0x7ed9cf) || _0x4c1c87['nativeTextStyle'];
            _0xe8fbfd['name'] = _0x19d645;
            try {
                _0xe8fbfd[_0x2a5e(0xc6)](_0x5a81a5, _0x5cd892);
            } catch (_0x4f5642) {
            }
            try {
                _0xe8fbfd['touchable'] = !![], _0xe8fbfd[_0x2a5e(0x80)] = !![], _0xe8fbfd['alpha'] = 0x1, _0xe8fbfd['grayed'] = ![], _0xe8fbfd['draggable'] = ![];
            } catch (_0x35a737) {
            }
            try {
                _0xe8fbfd['m_redPoint'] && (_0xe8fbfd['m_redPoint']['visible'] = ![]);
            } catch (_0x235f4a) {
            }
            try {
                _0xe8fbfd['m_redDot'] && (_0xe8fbfd['m_redDot']['visible'] = ![]);
            } catch (_0x1e785f) {
            }
            try {
                _0xe8fbfd[_0x2a5e(0xc7)] && (_0xe8fbfd['m_showRed']['selectedPage'] = 'false');
            } catch (_0x5dd0fa) {
            }
            try {
                _0xe8fbfd['m_isEnough'] && (_0xe8fbfd[_0x2a5e(0xc8)]['selectedPage'] = '1');
            } catch (_0x4ca7c9) {
            }
            try {
                _0xe8fbfd['m_notEnough'] && (_0xe8fbfd['m_notEnough']['selectedPage'] = 'false');
            } catch (_0x344797) {
            }
            (function (_0x44f962, _0x415750) {
                if (_0x44f962 && (_0x415750 === 'lottery' || _0x415750 === _0x2a5e(0xc9) || _0x415750 === _0x2a5e(0xca))) {
                    var _0x37f35f = _0x415750 === 'lottery' ? 'gray' : 'yellow',
                        _0x3e051a = _0x37f35f === 'yellow' ? 0x1 : 0x0;
                    try {
                        _0x2db24e(_0x44f962[_0x2a5e(0xcb)], _0x37f35f, _0x3e051a);
                    } catch (_0x55fa12) {
                    }
                    try {
                        typeof _0x44f962[_0x2a5e(0xcc)] == _0x2a5e(0xf) && _0x2db24e(_0x44f962['getController']('color'), _0x37f35f, _0x3e051a);
                    } catch (_0x3c928d) {
                    }
                    try {
                        typeof _0x44f962['getController'] == 'function' && _0x2db24e(_0x44f962[_0x2a5e(0xcc)]('m_color'), _0x37f35f, _0x3e051a);
                    } catch (_0x5e2160) {
                    }
                    try {
                        typeof _0x44f962['getControllerAt'] == 'function' && _0x2db24e(_0x44f962['getControllerAt'](0x0), _0x37f35f, _0x3e051a);
                    } catch (_0x2d5ae7) {
                    }
                }
            }(_0xe8fbfd, _0x2943b4));
            try {
                _0xe8fbfd['m_status'] && (_0xe8fbfd['m_status']['selectedPage'] = 'normal');
            } catch (_0x3d7905) {
            }
            try {
                _0xe8fbfd['m_showTip'] && (_0xe8fbfd['m_showTip']['selectedPage'] = 'false');
            } catch (_0x36dd17) {
            }
            try {
                _0x454ab7(_0xe8fbfd['m_isExpand'], ![]);
            } catch (_0x2b45d8) {
            }
            try {
                _0x454ab7(_0xe8fbfd['m_isSelected'], ![]);
            } catch (_0x110fa1) {
            }
            try {
                _0xe8fbfd['m_list'] && _0x2943b4 !== 'dropdown' && (_0xe8fbfd['m_list']['visible'] = ![], _0xe8fbfd['m_list']['touchable'] = ![]);
            } catch (_0x211f2c) {
            }
            if (_0x2943b4 === _0x2a5e(0xc4) || _0x2943b4 === _0x2a5e(0xcd)) !_0x58a4f4(_0xe8fbfd, _0x188a35, _0x2f3b49, _0x396eae, _0x4e3ca2, _0x5ed373) && (_0xdf344f(_0xe8fbfd, 0x0), _0x36f9da(_0xe8fbfd, _0x188a35, _0x5a81a5, _0x5cd892, _0x2f3b49, _0x396eae, _0x4e3ca2, _0x5ed373)); else {
                if (_0x2943b4 === 'action') {
                    _0xdf344f(_0xe8fbfd, 0x0);
                    try {
                        _0xe8fbfd['title'] = '';
                    } catch (_0x3a686d) {
                    }
                    try {
                        _0xe8fbfd['text'] = '';
                    } catch (_0x15f415) {
                    }
                    _0x36f9da(_0xe8fbfd, _0x188a35, _0x5a81a5, _0x5cd892, _0x2f3b49, _0x396eae, _0x4e3ca2, _0x5ed373);
                } else {
                    if (!_0x526f3a(_0xe8fbfd, _0x188a35, _0x2f3b49, _0x396eae, _0x4e3ca2, _0x5ed373, 0x0, 0x0, _0x5a81a5, _0x5cd892)) {
                        _0xdf344f(_0xe8fbfd, 0x0);
                        try {
                            _0xe8fbfd['title'] = '';
                        } catch (_0x449dce) {
                        }
                        try {
                            _0xe8fbfd['text'] = '';
                        } catch (_0xdd113d) {
                        }
                        _0x36f9da(_0xe8fbfd, _0x188a35, _0x5a81a5, _0x5cd892, _0x2f3b49, _0x396eae, _0x4e3ca2, _0x5ed373);
                    }
                }
            }
            try {
                _0x27ec3b(_0xe8fbfd, _0x5a81a5, _0x5cd892);
            } catch (_0x253c5) {
            }
        }
    }

    function _0x2a1392(_0x432112, _0x38a271, _0x2437a8, _0x58adf1, _0x3ed2fd, _0x551a7a, _0x363dc0, _0x51bedb) {
        var _0x191ebc = _0x41e49b();
        _0x5f1c7a();
        var _0x79cb17 = _0x1faff7(_0x22bbb2['launcher']);
        if (!_0x79cb17) return _0x4fb02e('launcher\x20button\x20resource\x20unavailable,\x20using\x20fallback:\x20' + _0x38a271), _0x4b9f41(_0x2437a8, _0x58adf1, _0x3ed2fd, _0x551a7a, _0x363dc0, 0xf4e4bc);
        (function (_0x3e3ad3, _0x56073a, _0xf0ac5d) {
            if (_0x3e3ad3) {
                var _0x56b4c0, _0x145e4b;
                try {
                    _0x56b4c0 = Number(_0x3e3ad3['width'] || 0x0);
                } catch (_0x15e005) {
                    _0x56b4c0 = 0x0;
                }
                try {
                    _0x145e4b = Number(_0x3e3ad3['height'] || 0x0);
                } catch (_0x1d7320) {
                    _0x145e4b = 0x0;
                }
                try {
                    typeof _0x3e3ad3['setScale'] == 'function' && _0x3e3ad3[_0x2a5e(0xce)](0x1, 0x1);
                } catch (_0x3ff89c) {
                }
                try {
                    _0x3e3ad3['setSize'](_0x56073a, _0xf0ac5d);
                } catch (_0x22dc89) {
                }
                if (_0x56b4c0 > 0x0 && _0x145e4b > 0x0 && typeof _0x3e3ad3[_0x2a5e(0xce)] == 'function') {
                    var _0x1eace6, _0x449f57;
                    try {
                        _0x1eace6 = Number(_0x3e3ad3['width'] || 0x0);
                    } catch (_0x58900b) {
                        _0x1eace6 = 0x0;
                    }
                    try {
                        _0x449f57 = Number(_0x3e3ad3['height'] || 0x0);
                    } catch (_0x5b42db) {
                        _0x449f57 = 0x0;
                    }
                    if (Math['abs'](_0x1eace6 - _0x56073a) > 0x2 || Math['abs'](_0x449f57 - _0xf0ac5d) > 0x2) try {
                        _0x3e3ad3['setScale'](_0x56073a / _0x56b4c0, _0xf0ac5d / _0x145e4b);
                    } catch (_0x38e622) {
                    }
                }
            }
        }(_0x79cb17, _0x3ed2fd, _0x551a7a));
        try {
            _0x79cb17['setPosition'](0x0, 0x0);
        } catch (_0x1164d8) {
        }
        try {
            _0x79cb17[_0x2a5e(0x6c)] = ![], _0x79cb17['visible'] = !![], _0x79cb17['alpha'] = 0x1, _0x79cb17['grayed'] = ![], _0x79cb17['draggable'] = ![];
        } catch (_0x4a0a27) {
        }
        var _0xc207c1, _0x557b13 = _0x79cb17;
        if (!(_0xc207c1 = _0x79cb17) || typeof _0xc207c1['addChild'] != _0x2a5e(0xf)) {
            if (!_0x191ebc || !_0x191ebc['GComponent']) return null;
            try {
                _0x557b13 = new _0x191ebc[(_0x2a5e(0xcf))]();
            } catch (_0x566e57) {
                return null;
            }
            if (!_0x557b13) return null;
            try {
                _0x557b13['addChild'](_0x79cb17);
            } catch (_0x1da914) {
                return null;
            }
        }
        _0x557b13['name'] = _0x38a271 === 'lottery' ? _0x2a5e(0xd0) : _0x2a5e(0xc2);
        try {
            _0x557b13['setSize'](_0x3ed2fd, _0x551a7a);
        } catch (_0x157de1) {
        }
        try {
            _0x557b13['touchable'] = !![], _0x557b13['visible'] = !![], _0x557b13['alpha'] = 0x1, _0x557b13['grayed'] = ![], _0x557b13['draggable'] = ![];
        } catch (_0x33a09d) {
        }
        if (!_0x526f3a(_0x557b13, _0x2437a8, _0x363dc0 || 0x1a, 0xffffff, _0x51bedb || _0x4c1c87['launcherTextStyle'] || _0x4c1c87[_0x2a5e(0x71)], ![])) {
            if (!_0x191ebc || !_0x191ebc[_0x2a5e(0x6a)]) return null;
            _0x57a796(_0x557b13, '__nsaNativeLabel', _0x2437a8, _0x3ed2fd, _0x551a7a, _0x363dc0 || 0x1a, 0xffffff, _0x51bedb || _0x4c1c87['launcherTextStyle'] || _0x4c1c87['nativeTextStyle'], ![]);
        }
        (function (_0x19acd0, _0x59d330, _0x4a3840, _0x1e917e, _0x552f90) {
            if (!_0x19acd0) return null;
            var _0x2f288e, _0x28fd1f = _0x41e49b();
            if (!_0x28fd1f || !_0x28fd1f[_0x2a5e(0x86)]) return null;
            try {
                _0x2f288e = _0x19acd0['getChild'] && _0x19acd0['getChild'](_0x59d330);
            } catch (_0x17e49a) {
                _0x2f288e = null;
            }
            if (!_0x2f288e) {
                try {
                    _0x2f288e = new _0x28fd1f['GGraph']();
                } catch (_0x8ab72b) {
                    return null;
                }
                try {
                    _0x2f288e[_0x2a5e(0x6b)] = _0x59d330;
                } catch (_0x27dd23) {
                }
                try {
                    _0x19acd0['addChild'](_0x2f288e);
                } catch (_0x1cbf2a) {
                }
            }
            try {
                _0x2f288e['touchable'] = !![], _0x2f288e['visible'] = !![], _0x2f288e['alpha'] = 0.01, _0x2f288e[_0x2a5e(0xd1)] = ![];
            } catch (_0xa9a33) {
            }
            try {
                _0x2f288e['setSize'](_0x4a3840, _0x1e917e), _0x2f288e['setPosition'](0x0, 0x0);
            } catch (_0x1b3d6a) {
            }
            try {
                var _0x6a9745 = _0x2ad8f2(0xff, 0xff, 0xff, 0x1);
                typeof _0x2f288e['clearGraphics'] == 'function' && _0x2f288e['clearGraphics'](), typeof _0x2f288e['drawRect'] == 'function' && _0x2f288e['drawRect'](0x0, _0x6a9745, _0x6a9745, 0x0);
            } catch (_0x5b768f) {
            }
            _0x10fa1a(_0x2f288e, _0x552f90);
            try {
                _0x19acd0['setChildIndex'](_0x2f288e, (_0x19acd0['numChildren'] || 0x1) - 0x1);
            } catch (_0x6ba691) {
            }
        }(_0x557b13, '__nsaLauncherHit', _0x3ed2fd, _0x551a7a, _0x58adf1));
        try {
            _0x27ec3b(_0x557b13, _0x3ed2fd, _0x551a7a);
        } catch (_0x470e93) {
        }
        return _0x557b13;
    }

    function _0x4b9f41(_0x7d58f1, _0x59d63c, _0x445c50, _0x1f5a98, _0x4da09e, _0x7763e5) {
        var _0x2169f6, _0x51bed1 = _0x41e49b();
        if (!_0x51bed1 || !_0x51bed1['GComponent'] || !_0x51bed1['GTextField']) return null;
        try {
            _0x2169f6 = new _0x51bed1['GComponent']();
        } catch (_0x101040) {
            return null;
        }
        if (!_0x2169f6) return null;
        try {
            _0x2169f6[_0x2a5e(0x6b)] = '__nsaSimpleButton', _0x2169f6[_0x2a5e(0xc6)](_0x445c50, _0x1f5a98), _0x2169f6['touchable'] = !![], _0x2169f6['visible'] = !![], _0x2169f6['alpha'] = 0x1, _0x2169f6[_0x2a5e(0xd1)] = ![], _0x2169f6[_0x2a5e(0xd2)] = ![];
        } catch (_0x4df9d6) {
        }
        try {
            var _0x460d36 = new _0x51bed1['GGraph']();
            if (_0x460d36) {
                _0x460d36['name'] = '__nsaSimpleBtnBg', _0x460d36['touchable'] = ![], _0x460d36['visible'] = !![], _0x460d36['alpha'] = 0x1, _0x460d36['setSize'](_0x445c50, _0x1f5a98), _0x460d36['setPosition'](0x0, 0x0), _0x3ce6c1(_0x460d36, _0x445c50, _0x1f5a98, _0xb71a2e['btnFill'], _0xb71a2e['btnEdge'], _0xb71a2e['lineWidth'], _0xb71a2e[_0x2a5e(0xd3)]), _0x2169f6['addChild'](_0x460d36);
                try {
                    var _0x561525 = new _0x51bed1['GGraph']();
                    if (_0x561525) {
                        var _0x432dc4 = Math['max'](0x8, _0x445c50 - 0xe),
                            _0x145b2d = Math[_0x2a5e(0x59)](0x4, Math['round'](_0x1f5a98 * 0.34));
                        _0x561525['name'] = '__nsaSimpleBtnGlow', _0x561525['touchable'] = ![], _0x561525['visible'] = !![], _0x561525['alpha'] = 0.9, _0x561525['setSize'](_0x432dc4, _0x145b2d), _0x561525['setPosition'](0x7, 0x4), _0x3ce6c1(_0x561525, _0x432dc4, _0x145b2d, _0xb71a2e['btnGlow'], _0xb71a2e['btnGlow'], 0x0, 0xc), _0x2169f6['addChild'](_0x561525);
                    }
                } catch (_0x2ad752) {
                }
            }
        } catch (_0x3db9d6) {
        }
        var _0x53a01d = _0x42099b(_0x7d58f1, _0x4da09e || 0x18, _0x7763e5 || 0xfff8e7, _0x445c50, _0x1f5a98);
        if (_0x53a01d) {
            try {
                _0x53a01d[_0x2a5e(0x6c)] = ![];
            } catch (_0x3e0ed2) {
            }
            try {
                _0x53a01d['x'] = 0x0, _0x53a01d['y'] = Math['round']((_0x1f5a98 - (_0x53a01d['height'] || _0x4da09e || 0x18)) / 0x2);
            } catch (_0x5a8fed) {
            }
            _0x2169f6['addChild'](_0x53a01d);
        }
        return _0x10fa1a(_0x2169f6, _0x59d63c), _0x2169f6;
    }

    function _0x451183(_0x312008, _0x1d9472, _0x307adf, _0x5ad863, _0x4e62bc, _0x2a4db3, _0x2814f4) {
        var _0x1786be = _0x1faff7(_0x312008 === _0x2a5e(0xc4) ? _0x22bbb2['dropdown'] : _0x312008 === 'select' ? _0x22bbb2['selectItem'] : _0x22bbb2['action']);
        return _0x1786be ? (_0x2b5c88(_0x1786be, _0x312008, _0x1d9472, _0x5ad863, _0x4e62bc, _0x2a4db3, _0x2814f4, null, ![]), _0x10fa1a(_0x1786be, _0x307adf), _0x1786be) : (_0x4fb02e(_0x2a5e(0xd4) + _0x312008), _0x4b9f41(_0x1d9472, _0x307adf, _0x5ad863, _0x4e62bc, _0x2a4db3, _0x2814f4));
    }

    function _0x2fac36(_0x418867, _0x48e8f5) {
        var _0x5b6c89 = _0x1faff7(_0x22bbb2[_0x2a5e(0xd5)]);
        if (!_0x5b6c89) return null;
        try {
            _0x5b6c89[_0x2a5e(0x6b)] = _0x2a5e(0xd6);
        } catch (_0x242b4e) {
        }
        (function (_0x5a5376, _0x12e317) {
            if (!_0x5a5376) return;
            var _0x4bd38c;
            _0x12e317 = _0x424d05(_0x12e317, 0x0, 0x3, 0x0);
            try {
                _0x4bd38c = _0x5a5376['m_starCount'];
            } catch (_0x37f866) {
                _0x4bd38c = null;
            }
            if (!_0x4bd38c) try {
                typeof _0x5a5376['getController'] == _0x2a5e(0xf) && (_0x4bd38c = _0x5a5376['getController']('starCount'));
            } catch (_0x5c4836) {
            }
            if (!_0x4bd38c) return;
            try {
                _0x4bd38c['selectedIndex'] = _0x12e317;
            } catch (_0x60acc9) {
            }
            try {
                _0x4bd38c['selectedPage'] = String(_0x12e317);
            } catch (_0x53c219) {
            }
        }(_0x5b6c89, _0x418867));
        var _0x1b10df = Math['round']((_0x48e8f5 || 0x3a) * 0x3), _0x40c75b = Math['round'](_0x1b10df * 0x57 / 0xf0);
        try {
            _0x5b6c89['setSize'](_0x1b10df, _0x40c75b);
        } catch (_0x2e358f) {
        }
        try {
            _0x5b6c89['touchable'] = ![], _0x5b6c89['visible'] = !![], _0x5b6c89['grayed'] = ![];
        } catch (_0x5f50ab) {
        }
        return _0x5b6c89;
    }

    function _0x545de0(_0x39afd7, _0x2191a9, _0x4134c1, _0x543421, _0x5b816d, _0x551eed, _0x4d9be5) {
        var _0x55de99 = _0x2fac36(_0x2191a9, _0x5b816d);
        if (_0x55de99) {
            try {
                _0x55de99['alpha'] = _0x4d9be5 ? 0x1 : 0.55;
            } catch (_0x263751) {
            }
            _0x2d2fc5(_0x39afd7, _0x55de99, _0x4134c1, _0x543421);
        } else {
            var _0x32ef8b = '';
            for (var _0x4a4c1d = 0x0; _0x4a4c1d < 0x3; _0x4a4c1d++) {
                _0x32ef8b += _0x4a4c1d < _0x2191a9 ? '★' : '☆';
            }
            var _0xde72ae = _0x42099b(_0x32ef8b, Math[_0x2a5e(0x5b)]((_0x5b816d || 0x3a) * 0.7), _0x4d9be5 ? 0xffcc33 : 0x888888, Math['round']((_0x5b816d || 0x3a) * 0x3), _0x5b816d || 0x3a);
            if (!_0xde72ae) return;
            try {
                _0xde72ae[_0x2a5e(0x6c)] = ![];
            } catch (_0x3b45f9) {
            }
            _0x2d2fc5(_0x39afd7, _0xde72ae, _0x4134c1, _0x543421);
        }
    }

    function _0x1e1538(_0x50b926, _0x141aad, _0x4510ac, _0x24b9b0) {
        return !!_0x50b926 && _0x58a4f4(_0x50b926, _0x141aad, _0x4510ac || 0x18, _0x24b9b0 == null ? 0x6f2a10 : _0x24b9b0, _0x4c1c87['teamupTextStyle'] || _0x4c1c87['nativeTextStyle'], !![]);
    }

    function _0x29df2a(_0x42cdd0, _0x44cef9) {
        if (!(Date['now']() < _0x4c1c87[_0x2a5e(0xd7)])) {
            var _0x5b7660 = _0x4c1c87[_0x2a5e(0xd8)] && _0x4c1c87['nativeDropdowns'][_0x42cdd0];
            if (_0x5b7660) {
                var _0x4b85e9 = ![];
                try {
                    _0x4b85e9 = !!_0x5b7660['m_list'] || !!_0x5b7660['getChild'] && !!_0x5b7660['getChild']('list') || !!_0x5b7660['__nsaNativeMList'];
                } catch (_0x15273b) {
                }
                if (_0x4b85e9) (function (_0x146417) {
                    var _0x41c74e = _0x4c1c87['nativeSelectOpen'] !== _0x146417;
                    _0x4c1c87['nativeSelectOpen'] = _0x41c74e ? _0x146417 : null, _0x3121f8();
                }(_0x42cdd0)); else {
                    if (_0x42cdd0 === _0x2a5e(0x3a)) {
                        var _0x5bcc5d = _0x4c1c87['config']['startBoss'] >= 0x8 ? 0x1 : _0x4c1c87['config'][_0x2a5e(0x3a)] + 0x1;
                        _0x5723a3('startBoss', _0x5bcc5d, 0x1, 0x8), _0x4fb02e(_0x2a5e(0xd9) + _0x5bcc5d);
                    } else {
                        if (_0x42cdd0 === 'timesPerBoss') {
                            var _0x1d7f70 = _0x3c2c73(),
                                _0x5d484d = _0x4c1c87[_0x2a5e(0xb)]['timesPerBoss'] >= _0x1d7f70 ? 0x1 : _0x4c1c87['config']['timesPerBoss'] + 0x1;
                            _0x5723a3('timesPerBoss', _0x5d484d, 0x1, _0x1d7f70), _0x4fb02e('timesPerBoss\x20cycled\x20to\x20' + _0x5d484d);
                        }
                    }
                }
            }
        }
    }

    function _0x5723a3(_0x1f1dfb, _0x82489d, _0x520310, _0x5c7f3b) {
        _0x4c1c87['config'][_0x1f1dfb] = _0x424d05(_0x82489d, _0x520310, _0x5c7f3b, _0x520310), _0x4c1c87[_0x2a5e(0xda)] = null, _0x154423(), _0x3121f8();
    }

    function _0x5664c2(_0x122dd9, _0x32c5f9, _0x4cfe71) {
        if (!_0x122dd9 || !_0x32c5f9) return {
            'x': 0x9,
            'y': _0x4cfe71 - 0x1,
            'width': 0xdc,
            'height': 0x66,
            'itemH': 0x33
        };
        var _0x8708f2, _0x4c1cff, _0x15d6d6, _0x5bb4ca;
        try {
            _0x8708f2 = _0x122dd9['__nsaNativeMListMetrics'] || null;
        } catch (_0x8ce5cb) {
            _0x8708f2 = null;
        }
        if (_0x8708f2) return _0x8708f2;
        try {
            _0x4c1cff = Number(_0x32c5f9['width']) || 0x0;
        } catch (_0x88845a) {
            _0x4c1cff = 0x0;
        }
        try {
            !Number(_0x32c5f9['height']) && 0x0;
        } catch (_0x305a23) {
            0x0;
        }
        try {
            _0x15d6d6 = Number(_0x32c5f9['x']) || 0x0;
        } catch (_0x4f122f) {
            _0x15d6d6 = 0x0;
        }
        try {
            _0x5bb4ca = Number(_0x32c5f9['y']) || 0x0;
        } catch (_0x4395ff) {
            _0x5bb4ca = 0x0;
        }
        _0x4c1cff <= 0x0 && (_0x4c1cff = 0xdc);
        _0x5bb4ca ||= _0x4cfe71 - 0x1, _0x8708f2 = {
            'x': _0x15d6d6,
            'y': _0x5bb4ca,
            'width': _0x4c1cff,
            'height': 0x66,
            'itemH': 0x33
        };
        try {
            _0x122dd9['__nsaNativeMListMetrics'] = _0x8708f2;
        } catch (_0xf34091) {
        }
        return _0x8708f2;
    }

    function _0x489bdd(_0x1356ac) {
        if (!_0x1356ac) return [];
        var _0x5e950d;
        try {
            _0x5e950d = _0x1356ac[_0x2a5e(0xdb)] || null;
        } catch (_0x2628d1) {
            _0x5e950d = null;
        }
        if (_0x5e950d) return _0x5e950d;
        _0x5e950d = [];
        try {
            for (var _0x1636dc = _0x1356ac['numChildren'] || 0x0, _0x274b54 = 0x0; _0x274b54 < _0x1636dc; _0x274b54++) {
                var _0x51c645 = _0x1356ac[_0x2a5e(0x6d)](_0x274b54);
                _0x51c645 && _0x5e950d['push'](_0x51c645);
            }
        } catch (_0x40bb0b) {
        }
        try {
            _0x1356ac[_0x2a5e(0xdb)] = _0x5e950d;
        } catch (_0x59c3b9) {
        }
        return _0x5e950d;
    }

    function _0x672c0(_0x34c63a, _0x160bed) {
        if (!_0x34c63a || _0x160bed < 0x0) return null;
        var _0x5f2a21 = _0x489bdd(_0x34c63a), _0x625c8d = _0x5f2a21[_0x160bed] || null;
        if (_0x625c8d) try {
            _0x625c8d['parent'] !== _0x34c63a && _0x34c63a['addChild'](_0x625c8d);
        } catch (_0x250e78) {
        } else {
            if (!(_0x625c8d = _0x1faff7(_0x22bbb2[_0x2a5e(0xdc)]))) return null;
            _0x5f2a21[_0x160bed] = _0x625c8d;
            try {
                _0x34c63a['__nsaManualRows'] = _0x5f2a21;
            } catch (_0x349567) {
            }
            try {
                _0x34c63a['addChild'](_0x625c8d);
            } catch (_0x282457) {
            }
        }
        return _0x625c8d;
    }

    function _0x391974(_0x51324b, _0xb28dc4, _0x12e418, _0x1e8a80) {
        if (_0x51324b && !_0x51324b['__nsaManualClickBound']) {
            function _0x3ebc54() {
                var _0x53d65a;
                _0x4c1c87['nativeDropdownClickBlockUntil'] = Date['now']() + 0xb4;
                try {
                    _0x53d65a = _0x51324b[_0x2a5e(0xdd)];
                } catch (_0x20f9d7) {
                    _0x53d65a = null;
                }
                _0x53d65a >= _0x12e418 && _0x53d65a <= _0x1e8a80 && _0x5723a3(_0xb28dc4, _0x53d65a, _0x12e418, _0x1e8a80);
            }

            _0x51324b['__nsaManualClickBound'] = !![], _0x51324b[_0x2a5e(0xde)] = _0x3ebc54;
            try {
                _0x51324b['clearClick'] && _0x51324b['clearClick']();
            } catch (_0x3b580d) {
            }
            try {
                if (typeof _0x51324b['onClick'] == 'function') _0x51324b[_0x2a5e(0xdf)](_0x3ebc54); else typeof _0x51324b['addClickListener'] == 'function' && _0x51324b['addClickListener'](_0x3ebc54, _0x51324b);
            } catch (_0x2a025e) {
            }
        }
    }

    function _0x3014c7(_0x1336e1, _0x1a4412, _0x38c460, _0x12e9d4, _0xa670a0, _0x3895e7, _0x20c3e4, _0x4e7d9f) {
        if (_0x1336e1 && _0x1a4412) {
            var _0x2dbe47 = _0x424d05(_0x4c1c87['config'][_0x38c460], _0x12e9d4, _0xa670a0, _0x12e9d4) === _0x1a4412['value'];
            _0x1336e1['__nsaDropdownKey'] = _0x38c460, _0x1336e1[_0x2a5e(0xdd)] = _0x1a4412['value'];
            try {
                _0x1336e1['name'] = '__nsaNativeHostedSelectRow';
            } catch (_0x1c8429) {
            }
            try {
                _0x1336e1['touchable'] = !![], _0x1336e1['visible'] = !![], _0x1336e1['alpha'] = 0x1, _0x1336e1['grayed'] = ![], _0x1336e1['draggable'] = ![];
            } catch (_0x1908ac) {
            }
            try {
                _0x1336e1['setSize'](_0x3895e7, _0x20c3e4);
            } catch (_0x42d015) {
            }
            try {
                _0x454ab7(_0x1336e1['m_isSelected'], _0x2dbe47);
            } catch (_0x218bf1) {
            }
            try {
                _0x1336e1[_0x2a5e(0xcc)] && _0x454ab7(_0x1336e1['getController']('isSelected'), _0x2dbe47);
            } catch (_0x58123f) {
            }
            var _0x29b215 = _0x2dbe47 ? 0xffe4a4 : 0xfff3df;
            if (!function (_0x4a1603, _0x14233c) {
                if (!_0x4a1603) return ![];
                var _0xb8300c = _0x4efd0b(_0x4a1603, [_0x2a5e(0xe0), _0x2a5e(0x7f)]) || _0x4460b2(_0x4a1603, 0x0);
                if (!_0xb8300c) return ![];
                try {
                    _0xb8300c['text'] = String(_0x14233c || '');
                } catch (_0x3d5683) {
                    return ![];
                }
                try {
                    _0xb8300c['visible'] = !![], _0xb8300c['alpha'] = 0x1, _0xb8300c['touchable'] = ![];
                } catch (_0x58a31c) {
                }
                return !![];
            }(_0x1336e1, _0x1a4412['label'])) {
                _0xdf344f(_0x1336e1, 0x0);
                try {
                    _0x1336e1[_0x2a5e(0x7f)] = '';
                } catch (_0x149e9c) {
                }
                try {
                    _0x1336e1['text'] = '';
                } catch (_0xba2552) {
                }
                _0x36f9da(_0x1336e1, _0x1a4412[_0x2a5e(0xe1)], _0x3895e7, _0x20c3e4, _0x4e7d9f || 0x16, _0x29b215, _0x4c1c87['teamupTextStyle'] || _0x4c1c87['nativeTextStyle'], !![]);
            }
        }
    }

    function _0x3d6c90(_0x138f1d, _0x417a0c, _0x268ddf, _0x223c28, _0x2c56ac) {
        if (!_0x138f1d) return ![];
        var _0x1d6f0e;
        try {
            _0x1d6f0e = _0x138f1d['m_list'] || null;
        } catch (_0x4bdbc9) {
            _0x1d6f0e = null;
        }
        var _0x3db496 = [];
        for (var _0x1136a4 = _0x268ddf; _0x1136a4 <= _0x223c28; _0x1136a4++) {
            var _0x12303f = _0x1136a4, _0x40f459 = _0x2c56ac ? _0x2c56ac(_0x12303f) : String(_0x12303f);
            _0x3db496['push']({'value': _0x12303f, 'label': _0x40f459});
        }
        var _0x450c86 = _0x4c1c87[_0x2a5e(0xda)] === _0x417a0c,
            _0x532395 = _0x138f1d['__nsaDropdownBaseH'] || _0x138f1d['height'] || 0x32;
        if (!_0x1d6f0e) return ![];
        var _0x811b46 = _0x5664c2(_0x138f1d, _0x1d6f0e, _0x532395), _0x1cefce = _0x811b46['itemH'],
            _0x5a79f3 = _0x811b46[_0x2a5e(0x58)];
        _0x138f1d['__nsaDropdownBaseH'] = _0x532395, _0x138f1d['__nsaDropdownItemH'] = _0x1cefce, _0x138f1d['__nsaDropdownMin'] = _0x268ddf, _0x138f1d['__nsaDropdownMax'] = _0x223c28, _0x138f1d['__nsaHostedDropdown'] = !![], _0x138f1d['__nsaHostedDropdownKey'] = _0x417a0c, _0x138f1d['__nsaUseExternalList'] = ![];
        try {
            _0x1d6f0e['defaultItem'] = _0x27a246('ui_teamUp', 'NightmareChallengeListitem') || _0x1d6f0e[_0x2a5e(0xe2)];
        } catch (_0x4a5566) {
        }
        (function (_0x12af63, _0x460638, _0x450773, _0x2dcdf4, _0x1d6978) {
            if (!_0x12af63 || !_0x460638) return ![];
            _0x1d6978 = _0x1d6978 || _0x5664c2(_0x12af63, _0x460638, _0x2dcdf4);
            var _0x2b3600 = Math['max'](_0x2dcdf4, Math['round'](_0x1d6978['y'] + _0x1d6978['height']));
            try {
                _0x454ab7(_0x12af63['m_isExpand'], _0x450773);
            } catch (_0x26e137) {
            }
            try {
                _0x12af63['getController'] && _0x454ab7(_0x12af63['getController']('isExpand'), _0x450773);
            } catch (_0x4a835b) {
            }
            try {
                _0x12af63['setSize'](_0x12af63['width'] || 0xee, _0x450773 ? _0x2b3600 : _0x2dcdf4);
            } catch (_0xd8749f) {
            }
            try {
                _0x460638['visible'] = !!_0x450773, _0x460638['touchable'] = !!_0x450773, _0x460638['alpha'] = 0x1, _0x460638['grayed'] = ![];
            } catch (_0x49ce8a) {
            }
            try {
                _0x460638['setPosition'](Math['round'](_0x1d6978['x']), Math['round'](_0x1d6978['y']));
            } catch (_0x4cae5f) {
            }
            try {
                _0x460638['setSize'](_0x1d6978['width'], _0x1d6978['height']);
            } catch (_0xc1acde) {
            }
            try {
                _0x460638['viewWidth'] = _0x1d6978[_0x2a5e(0x58)], _0x460638['viewHeight'] = _0x1d6978['height'];
            } catch (_0x4cf916) {
            }
            try {
                _0x460638[_0x2a5e(0xe3)] && (_0x460638['scrollPane']['viewWidth'] = _0x1d6978['width'], _0x460638['scrollPane'][_0x2a5e(0xe4)] = _0x1d6978['height']);
            } catch (_0x1dd719) {
            }
        }(_0x138f1d, _0x1d6f0e, _0x450c86, _0x532395, _0x811b46));
        if (_0x450c86) (function (_0x57d7ce, _0xf9c877, _0xc61f24) {
            if (_0x57d7ce && _0xf9c877) {
                var _0xa03885,
                    _0x1221d6 = Math['max'](_0xf9c877['height'], Math['round'](_0xc61f24 * _0xf9c877['itemH']));
                try {
                    _0x57d7ce['clipSoftness'] = null;
                } catch (_0x1af2b9) {
                }
                try {
                    _0x57d7ce['overflow'] = 0x2;
                } catch (_0x5ef9cc) {
                }
                try {
                    _0x57d7ce['scrollItemToViewOnClick'] = ![];
                } catch (_0x31f9d3) {
                }
                try {
                    _0x57d7ce['mouseWheelEnabled'] = !![];
                } catch (_0x65a76a) {
                }
                try {
                    _0x57d7ce['touchEffect'] = !![];
                } catch (_0x4de878) {
                }
                try {
                    _0x57d7ce[_0x2a5e(0xe5)] = !![];
                } catch (_0x242859) {
                }
                try {
                    _0xa03885 = _0x57d7ce[_0x2a5e(0xe3)] || _0x57d7ce['_scrollPane'] || null;
                } catch (_0x38cf07) {
                    _0xa03885 = null;
                }
                if (_0xa03885) {
                    try {
                        _0xa03885['touchEffect'] = !![];
                    } catch (_0x56731b) {
                    }
                    try {
                        _0xa03885['bouncebackEffect'] = !![];
                    } catch (_0x3d3be3) {
                    }
                    try {
                        _0xa03885['mouseWheelEnabled'] = !![];
                    } catch (_0x1626b1) {
                    }
                    try {
                        _0xa03885['viewWidth'] = _0xf9c877['width'], _0xa03885[_0x2a5e(0xe4)] = _0xf9c877['height'];
                    } catch (_0x1b8ead) {
                    }
                    try {
                        _0xa03885[_0x2a5e(0xe6)] = _0xf9c877['width'], _0xa03885['contentHeight'] = _0x1221d6;
                    } catch (_0x302b33) {
                    }
                }
            }
        }(_0x1d6f0e, _0x811b46, _0x3db496['length']), function (_0x17a993, _0x1e2177, _0xd68b6c, _0x2875a2, _0x5b2e56, _0xa8b4b4, _0x2f84ec, _0x4e6849) {
            if (!_0x17a993 || !_0xa8b4b4) return ![];
            var _0x2277d5 = _0x489bdd(_0x17a993);
            try {
                _0x17a993['itemRenderer'] = null, _0x17a993['itemProvider'] = null;
            } catch (_0x4ff730) {
            }
            try {
                _0x17a993['autoResizeItem'] = !![], _0x17a993[_0x2a5e(0xe7)] = 0x0, _0x17a993[_0x2a5e(0xe8)] = 0x0;
            } catch (_0x204bc5) {
            }
            for (var _0x4dc5a6 = 0x0; _0x4dc5a6 < _0x5b2e56['length']; _0x4dc5a6++) {
                var _0x17e1d9 = _0x5b2e56[_0x4dc5a6], _0x235201 = _0x672c0(_0x17a993, _0x4dc5a6);
                if (_0x235201) {
                    _0x3014c7(_0x235201, _0x17e1d9, _0x1e2177, _0xd68b6c, _0x2875a2, _0x2f84ec, _0x4e6849, 0x16), _0x391974(_0x235201, _0x1e2177, _0xd68b6c, _0x2875a2);
                    try {
                        _0x235201['setPosition'](0x0, _0x4dc5a6 * _0x4e6849);
                    } catch (_0x10e43d) {
                    }
                    try {
                        _0x235201[_0x2a5e(0x80)] = !![], _0x235201['touchable'] = !![], _0x235201['alpha'] = 0x1;
                    } catch (_0x2c3d98) {
                    }
                }
            }
            for (var _0x24af2c = _0x5b2e56['length']; _0x24af2c < _0x2277d5['length']; _0x24af2c++) {
                var _0x3cfa0b = _0x2277d5[_0x24af2c];
                try {
                    _0x3cfa0b && (_0x3cfa0b['visible'] = ![], _0x3cfa0b[_0x2a5e(0x6c)] = ![], _0x3cfa0b['alpha'] = 0x0);
                } catch (_0x2cc15a) {
                }
            }
            var _0x5b6bdd,
                _0x51a829 = Math['max'](_0xa8b4b4[_0x2a5e(0xb8)], Math['round'](_0x5b2e56['length'] * _0x4e6849));
            try {
                _0x17a993[_0x2a5e(0xe9)](0x0, 0x0, _0x2f84ec, _0x51a829);
            } catch (_0x2913a3) {
            }
            try {
                _0x5b6bdd = _0x17a993['scrollPane'] || _0x17a993['_scrollPane'] || null;
            } catch (_0x8f3e2b) {
                _0x5b6bdd = null;
            }
            if (_0x5b6bdd) {
                try {
                    _0x5b6bdd[_0x2a5e(0xea)] = _0x2f84ec, _0x5b6bdd[_0x2a5e(0xe4)] = _0xa8b4b4['height'];
                } catch (_0x126064) {
                }
                try {
                    _0x5b6bdd['contentWidth'] = _0x2f84ec, _0x5b6bdd['contentHeight'] = _0x51a829;
                } catch (_0xb9cf1) {
                }
            }
            var _0x46d4ac = _0x424d05(_0x4c1c87['config'][_0x1e2177], _0xd68b6c, _0x2875a2, _0xd68b6c) - _0xd68b6c;
            try {
                _0x5b6bdd && _0x5b6bdd[_0x2a5e(0xeb)](Math[_0x2a5e(0x59)](0x0, _0x46d4ac * _0x4e6849), ![]);
            } catch (_0x5be874) {
            }
        }(_0x1d6f0e, _0x417a0c, _0x268ddf, _0x223c28, _0x3db496, _0x811b46, _0x5a79f3, _0x1cefce)); else {
            try {
                _0x1d6f0e[_0x2a5e(0x80)] = ![], _0x1d6f0e['touchable'] = ![];
            } catch (_0x30b95d) {
            }
            try {
                _0x1d6f0e[_0x2a5e(0xe3)] && _0x1d6f0e['scrollPane']['setPosY'](0x0, ![]);
            } catch (_0x1cbe02) {
            }
        }
        return !![];
    }

    function _0x3121f8() {
        try {
            clearTimeout(_0x4c1c87[_0x2a5e(0x9)]);
        } catch (_0x4fc2c1) {
        }
        _0x4c1c87['nativeDropdownTimer'] = setTimeout(function () {
            _0x4c1c87['nativeDropdownTimer'] = null, !(function () {
                var _0xfecc04 = _0x4c1c87['nativePanelControls'] || {},
                    _0x17d82f = _0xfecc04['body'] || _0x4c1c87['nativePanelBody'],
                    _0x10a2d5 = _0xfecc04['startBtn'] || _0x4c1c87['nativeDropdowns'] && _0x4c1c87[_0x2a5e(0xd8)]['startBoss'],
                    _0x1194d5 = _0xfecc04[_0x2a5e(0xec)] || _0x4c1c87[_0x2a5e(0xd8)] && _0x4c1c87['nativeDropdowns']['timesPerBoss'],
                    _0x26a2d6 = _0xfecc04['perStageLabel'] || null;
                if (!_0x4c1c87['dialogOpen'] || !_0x17d82f || !_0x10a2d5 || !_0x1194d5) return ![];
                var _0x356c8f = _0x3c2c73();
                _0x4c1c87['config']['startBoss'] = _0x424d05(_0x4c1c87['config']['startBoss'], 0x1, 0x8, _0x5c0a3f['startBoss']), _0x4c1c87['config']['timesPerBoss'] = _0x424d05(_0x4c1c87['config']['timesPerBoss'], 0x1, _0x356c8f, _0x5c0a3f[_0x2a5e(0x3e)]);
                var _0x526dae = _0x4c1c87[_0x2a5e(0xda)] === 'startBoss',
                    _0x304760 = _0x4c1c87['nativeSelectOpen'] === 'timesPerBoss';
                _0x1e1538(_0x10a2d5, _0x3fd4df + _0x4c1c87['config']['startBoss'] + _0x127600, 0x18, 0x6f2a10), _0x3d6c90(_0x10a2d5, 'startBoss', 0x1, 0x8, function (_0x2d9afa) {
                    return _0x3fd4df + _0x2d9afa + _0x127600;
                }), _0x1798c4(_0x10a2d5, _0x526dae ? 'selected' : 'normal'), _0x1e1538(_0x1194d5, _0x4c1c87['config']['timesPerBoss'] + _0x12e980, 0x18, 0x6f2a10), _0x3d6c90(_0x1194d5, 'timesPerBoss', 0x1, _0x356c8f, function (_0x29bf2f) {
                    return _0x29bf2f + _0x12e980;
                }), _0x1798c4(_0x1194d5, _0x304760 ? 'selected' : _0x2a5e(0xed));
                try {
                    _0x1194d5['visible'] = !_0x526dae, _0x1194d5['touchable'] = !_0x526dae, _0x1194d5['alpha'] = _0x526dae ? 0x0 : 0x1;
                } catch (_0x133c65) {
                }
                try {
                    _0x26a2d6 && (_0x26a2d6['visible'] = !_0x526dae, _0x26a2d6['touchable'] = ![], _0x26a2d6[_0x2a5e(0xee)] = _0x526dae ? 0x0 : 0x1);
                } catch (_0x21adcb) {
                }
                try {
                    _0x526dae && _0x17d82f['setChildIndex'](_0x10a2d5, (_0x17d82f['numChildren'] || 0x1) - 0x1), _0x304760 && _0x17d82f['setChildIndex'](_0x1194d5, (_0x17d82f['numChildren'] || 0x1) - 0x1);
                } catch (_0x1ea3e1) {
                }
                return !![];
            }()) && _0xe3c6cd();
        }, 0x0);
    }

    function _0x14aced(_0x37aff8, _0x373b3e, _0x398979, _0x3fd336, _0x30dfd9) {
        _0x4c1c87['challengeStatus'] = {
            'bossId': _0x424d05(_0x37aff8, 0x1, 0x8, 0x1),
            'star': _0x424d05(_0x373b3e, 0x0, 0x3, 0x0),
            'attempt': Math['max'](0x0, Math['floor'](Number(_0x398979) || 0x0)),
            'total': Math[_0x2a5e(0x59)](0x1, Math['floor'](Number(_0x3fd336) || _0x4c1c87['config']['timesPerBoss'] || 0x1)),
            'status': _0x30dfd9 || ''
        };
        var _0x4e33aa = _0x4c1c87['challengeStatus'],
            _0x58efce = _0x105a1f + '\x20' + _0x3fd4df + _0x4e33aa['bossId'] + _0x127600 + '\x20' + _0x4e33aa['star'] + _0x38a59b + '\x20' + _0x4e33aa['attempt'] + '/' + _0x4e33aa['total'] + _0x444ab5;
        _0x4e33aa['status'] && (_0x58efce += '\x20' + _0x4e33aa['status']), _0x10bf81(_0x58efce);
    }

    function _0x9d1d91() {
        _0x52eeb2(_0x4c1c87['nativeStatusPopup']), _0x4c1c87[_0x2a5e(0xef)] = null, _0x4c1c87['nativeStatusPopupParent'] = null;
    }

    function _0x1a2d1b(_0x371cb2) {
        _0x4c1c87[_0x2a5e(0xf0)][_0x2a5e(0xf1)](0x0, _0x4c1c87['battleWaiters']['length'])['forEach'](function (_0x2244e8) {
            try {
                clearTimeout(_0x2244e8['timer']);
            } catch (_0x206d85) {
            }
            try {
                _0x2244e8['resolve'](_0x371cb2);
            } catch (_0x2a14ff) {
            }
        });
    }

    function _0x552c80(_0x103154, _0x39018b) {
        try {
            if (_0x103154 && typeof _0x103154['get'] == 'function') return _0x103154[_0x2a5e(0xf2)](_0x39018b);
        } catch (_0x58a8f8) {
        }
    }

    function _0x42afa1(_0x2c36ed) {
        var _0x54be97 = _0x2547da(),
            _0x2be5de = _0x204233([_0x2a5e(0xf3), './NightmareExtendData', '../modules/nightmare/NightmareExtendData', '../../modules/nightmare/NightmareExtendData']),
            _0xd825ee = _0x54be97 && _0x54be97['ModelConst'] || {},
            _0x1e7e65 = _0x2be5de && _0x2be5de['NMStarBattleInputParasKey'] || 'NMStarBattleInputParasKey',
            _0x5a927b = _0x552c80(_0x2c36ed && _0x2c36ed[_0x2a5e(0xf4)], _0xd825ee['INPUT_BATTLE_UI_DATA'] || 'INPUT_BATTLE_UI_DATA');
        _0x5a927b ||= _0x552c80(_0x2c36ed && _0x2c36ed['model'], _0x2a5e(0xf5));
        var _0x20aea8 = _0x5a927b && _0x5a927b['battleData'] && _0x5a927b['battleData']['mode'],
            _0x55ea23 = _0x54be97 && _0x54be97[_0x2a5e(0xf6)] && _0x54be97['BattleType']['nMStarBoss'],
            _0x22f057 = _0x5a927b && _0x5a927b[_0x2a5e(0xf7)] ? function (_0x3c527f, _0x433116) {
                try {
                    if (_0x3c527f && typeof _0x3c527f['getExt'] == _0x2a5e(0xf)) return _0x3c527f['getExt'](_0x433116, undefined);
                } catch (_0x48efe5) {
                }
                try {
                    if (_0x3c527f && typeof _0x3c527f['get'] == 'function') return _0x3c527f['get'](_0x433116);
                } catch (_0x330978) {
                }
            }(_0x5a927b['options'], _0x1e7e65) : null;
        return {
            'isStar': !!_0x5a927b && _0x20aea8 === _0x55ea23 || !!_0x22f057 && _0x22f057['bossId'],
            'input': _0x5a927b,
            'bossId': _0x22f057 && _0x22f057['bossId'] || 0x0,
            'params': _0x22f057 || null
        };
    }

    function _0x487ff6(_0x362531, _0x5c7a40) {
        var _0x4ae08d = _0x42afa1(_0x362531);
        _0x4ae08d['isStar'] && (_0x4c1c87['lastBattleResult'] = {
            'bossId': _0x4ae08d['bossId'],
            'resultType': _0x5c7a40,
            'at': Date['now']()
        }, _0x4fb02e('battle\x20result\x20shown', {
            'bossId': _0x4ae08d['bossId'],
            'type': _0x5c7a40
        }), function (_0x5c273d) {
            _0x4c1c87['runningChallenge'] && _0x4c1c87['config']['autoCloseResult'] && _0x5c273d && !_0x5c273d[_0x2a5e(0xf8)] && (_0x5c273d[_0x2a5e(0xf8)] = !![], setTimeout(function () {
                try {
                    if (_0x5c273d['isShow'] === ![]) return;
                } catch (_0x2bc5ae) {
                }
                try {
                    typeof _0x5c273d[_0x2a5e(0xf9)] == 'function' && _0x5c273d[_0x2a5e(0xf9)]();
                } catch (_0x168717) {
                }
            }, _0x4c1c87[_0x2a5e(0xb)]['resultCloseDelay']));
        }(_0x362531));
    }

    function _0x39625b(_0x41ab38) {
        return _0x41ab38 && _0x41ab38['ui'] && typeof _0x41ab38['ui'][_0x2a5e(0x7c)] == _0x2a5e(0xf) ? _0x41ab38['ui'] : null;
    }

    function _0x550365(_0x45fe8a, _0x567b8b) {
        if (_0x45fe8a) {
            var _0x440c6f = !!_0x567b8b;
            try {
                _0x45fe8a['m_showMask'] && (_0x45fe8a['m_showMask']['selectedPage'] = _0x440c6f ? 'true' : 'false');
            } catch (_0x263aeb) {
            }
            try {
                _0x45fe8a['getController'] && (_0x45fe8a['getController']('showMask')['selectedPage'] = _0x440c6f ? 'true' : 'false');
            } catch (_0x45fe2b) {
            }
            try {
                _0x45fe8a['m_mask'] && (_0x45fe8a['m_mask'][_0x2a5e(0x80)] = _0x440c6f, _0x45fe8a['m_mask']['touchable'] = ![]);
            } catch (_0x29c7f6) {
            }
        }
    }

    function _0x4a0702(_0x20142e) {
        _0x4c1c87[_0x2a5e(0xfa)] = !!_0x20142e, _0x4c1c87['nativeSelectOpen'] = null, _0x4c1c87['dialogOpen'] ? _0x3b1946() : (_0x43f9af(), _0x256e41()), _0x59eff4();
    }

    function _0x291fee() {
        typeof document != 'undefined' && document['body'];
    }

    function _0xe3c6cd() {
        try {
            _0x4c1c87['renderTimer'] && clearTimeout(_0x4c1c87[_0x2a5e(0xfb)]);
        } catch (_0x5e24ce) {
        }
        _0x4c1c87['renderTimer'] = setTimeout(function () {
            _0x4c1c87['renderTimer'] = null, _0x59eff4();
        }, 0x0);
    }

    function _0x208a17() {
        _0x52eeb2(_0x4c1c87[_0x2a5e(0xfc)]), _0x4c1c87['launcher'] = null, _0x4c1c87[_0x2a5e(0xfd)] = null;
    }

    function _0x256e41() {
        try {
            _0x4c1c87['nativeDropdownTimer'] && (clearTimeout(_0x4c1c87['nativeDropdownTimer']), _0x4c1c87['nativeDropdownTimer'] = null);
        } catch (_0x352478) {
        }
        _0x52eeb2(_0x4c1c87[_0x2a5e(0xfe)]), _0x4c1c87[_0x2a5e(0xfe)] = null, _0x4c1c87['nativePanelParent'] = null, _0x4c1c87['nativePanelBody'] = null, _0x4c1c87[_0x2a5e(0xff)] = null, _0x4c1c87['nativeDropdowns'] = {}, _0x4c1c87['nativePanelControls'] = {};
    }

    function _0x529fb1() {
        if (_0x52f800 && _0x52f800['enabled']) return;
        var _0xc7fab0 = _0x41e49b();
        _0x5f1c7a();
        var _0x59a08f = _0x39625b(_0x4c1c87['currentPanel']);
        _0x2028aa(_0x59a08f);
        var _0x3a8053 = _0x59a08f;
        if (!_0x4c1c87['dialogOpen'] && _0x4c1c87['starPanelActive'] && _0x59a08f && _0xc7fab0 && _0xc7fab0[_0x2a5e(0xcf)]) {
            _0x4c1c87['launcher'] && _0x4c1c87['launcherParent'] !== _0x3a8053 && _0x208a17();
            if (!_0x4c1c87['launcher']) {
                var _0x14b631;
                try {
                    _0x14b631 = new _0xc7fab0['GComponent']();
                } catch (_0x2a799c) {
                    _0x14b631 = null;
                }
                if (!_0x14b631) return;
                _0x14b631['name'] = '__nsaNativeLauncherStyleOnly', _0x14b631[_0x2a5e(0xc6)](0x1, 0x1), _0x14b631['touchable'] = !![];
                try {
                    _0x14b631['sortingOrder'] = 0xf4241;
                } catch (_0x59d9a1) {
                }
                _0x59a08f['addChild'](_0x14b631), _0x4c1c87[_0x2a5e(0xfc)] = _0x14b631, _0x4c1c87['launcherParent'] = _0x3a8053;
            }
            _0x14b631 = _0x4c1c87['launcher'];
            try {
                _0x14b631['removeChildren'](0x0, -0x1, !![]);
            } catch (_0x3229a3) {
                try {
                    while (_0x14b631['numChildren'] > 0x0) {
                        _0x14b631[_0x2a5e(0x100)](0x0, !![]);
                    }
                } catch (_0x4ec5da) {
                }
            }
            var _0x3f15f4 = Math[_0x2a5e(0x5b)](0x8c), _0x47f5c4 = Math[_0x2a5e(0x5b)](0x30),
                _0x490576 = function (_0x22701f) {
                    var _0x4c9fc5 = {};
                    for (var _0x175229 in _0x22701f = _0x22701f || _0x4c1c87[_0x2a5e(0x101)] || _0x4c1c87['nativeTextStyle'] || {}) {
                        Object['prototype']['hasOwnProperty']['call'](_0x22701f, _0x175229) && (_0x4c9fc5[_0x175229] = _0x22701f[_0x175229]);
                    }
                    return _0x4c9fc5['color'] = 0xd0b83e, _0x4c9fc5['strokeColor'] = 0x5c3309, _0x4c9fc5['nativeRich'] = !![], _0x4c9fc5['bold'] = ![], _0x4c9fc5['stroke'] = 0x1, _0x4c9fc5;
                }(function (_0x31ab5d) {
                    var _0x11c361 = _0x4460b2(_0x4efd0b(_0x31ab5d, ['m_btnFight', 'btnFight']) || _0x4efd0b(_0x31ab5d, ['m_btnWheel', 'btnWheel']), 0x0),
                        _0xead591 = _0x271ac3(_0x11c361) || _0x13b37a(_0x11c361);
                    return _0xead591 ? (_0x4c1c87['launcherTextStyle'] = _0xead591, _0xead591) : _0x4c1c87['launcherTextStyle'] || _0x4c1c87['nativeTextStyle'];
                }(_0x59a08f)), _0x26f479 = _0x59a08f['width'] || 0x280, _0x27c91f = _0x59a08f['height'] || 0x470,
                _0x2dcd6e = _0x26f479 - _0x3f15f4 - 0x14, _0x403c04 = Math['round'](_0x27c91f * 0.48);
            try {
                _0x14b631['setSize'](_0x3f15f4, _0x47f5c4 * 0x2 + 0xc);
            } catch (_0x4c94b5) {
            }
            try {
                _0x14b631['setPosition'](_0x2dcd6e, _0x403c04);
            } catch (_0xa2b95) {
            }
            var _0x18001d = _0x2a1392(0x0, 'lottery', _0x4c1c87['runningLottery'] ? _0x583d3a : _0x508b0e, _0x807be6, 0x8c, 0x30, 0x18, _0x490576),
                _0x58a129 = _0x2a1392(0x0, 'challenge', _0x4c1c87['runningChallenge'] ? _0x583d3a : _0x22fcfe, function () {
                    _0x4a0702(!![]);
                }, 0x8c, 0x30, 0x18, _0x490576);
            if (_0x18001d) {
                try {
                    _0x18001d['setScale'](0x1, 0x1);
                } catch (_0x5acc44) {
                }
                _0x18001d['setPosition'](0x0, 0x0), _0x14b631['addChild'](_0x18001d);
            }
            if (_0x58a129) {
                try {
                    _0x58a129['setScale'](0x1, 0x1);
                } catch (_0x187efd) {
                }
                _0x58a129['setPosition'](0x0, _0x47f5c4 + 0xc), _0x14b631['addChild'](_0x58a129);
            }
        } else _0x208a17();
    }

    function _0x128b6e() {
        if (_0x52f800 && _0x52f800['enabled']) return _0x4c1c87['nativePanel'] && _0x256e41(), !![];
        var _0x3369d0 = _0x41e49b();
        _0x5f1c7a();
        var _0x309e83 = _0x39625b(_0x4c1c87['currentPanel']), _0x8964a6 = _0x309e83;
        if (!_0x4c1c87[_0x2a5e(0xfa)]) return _0x256e41(), !![];
        if (!_0x4c1c87['starPanelActive'] || !_0x309e83 || !_0x3369d0 || !_0x3369d0['GComponent'] || !_0x3369d0[_0x2a5e(0x6a)]) return _0x256e41(), !_0x4c1c87[_0x2a5e(0x102)] && (_0x4c1c87['nativePanelWarned'] = !![], _0x4fb02e('native\x20FairyGUI\x20panel\x20unavailable')), ![];
        _0x4c1c87['nativePanelWarned'] = ![], _0x2028aa(_0x309e83), _0x550365(_0x309e83, !![]);
        _0x4c1c87[_0x2a5e(0xfe)] && _0x4c1c87['nativePanelParent'] !== _0x8964a6 && _0x256e41();
        if (!_0x4c1c87['nativePanel']) {
            var _0x3cd53c;
            try {
                _0x3cd53c = new _0x3369d0['GComponent']();
            } catch (_0x584102) {
                _0x3cd53c = null;
            }
            if (!_0x3cd53c) return ![];
            _0x3cd53c['name'] = _0x2a5e(0x103), _0x3cd53c['touchable'] = !![];
            try {
                _0x3cd53c['sortingOrder'] = 0xf423f;
            } catch (_0x18ff6e) {
            }
            _0x8964a6[_0x2a5e(0x7c)](_0x3cd53c), _0x4c1c87['nativePanel'] = _0x3cd53c, _0x4c1c87['nativePanelParent'] = _0x8964a6;
        }
        _0x3cd53c = _0x4c1c87['nativePanel'], _0x4c1c87['nativeDropdowns'] = {}, _0x4c1c87[_0x2a5e(0x104)] = {};
        var _0x5c0911 = _0x309e83['width'] || 0x280, _0xf84a94 = _0x309e83['height'] || 0x470;
        try {
            _0x3cd53c['setSize'](_0x5c0911, _0xf84a94);
        } catch (_0xe5a8b7) {
        }
        try {
            _0x3cd53c['removeChildren'](0x0, -0x1, !![]);
        } catch (_0x887f8) {
            try {
                while (_0x3cd53c['numChildren'] > 0x0) {
                    _0x3cd53c['removeChildAt'](0x0, !![]);
                }
            } catch (_0x4768b1) {
            }
        }
        var _0x3815c3, _0x1aeedc = function (_0x5a2f9c, _0x428100) {
            var _0x1a5742 = _0x1faff7(_0x22bbb2['rewardBackdrop']);
            if (_0x1a5742) {
                _0x1a5742['name'] = _0x2ed862;
                try {
                    _0x1a5742['touchable'] = !![], _0x1a5742[_0x2a5e(0x80)] = !![], _0x1a5742['alpha'] = 0x1;
                } catch (_0x463f7b) {
                }
                try {
                    var _0x5e4a75 = Number(_0x1a5742['width']) || 0x2ee,
                        _0x7d49a0 = Number(_0x1a5742[_0x2a5e(0xb8)]) || 0x536,
                        _0x54d60c = Math[_0x2a5e(0x59)](_0x5a2f9c / _0x5e4a75, _0x428100 / _0x7d49a0);
                    _0x1a5742[_0x2a5e(0xce)](_0x54d60c, _0x54d60c), _0x1a5742[_0x2a5e(0x105)](Math['round']((_0x5a2f9c - _0x5e4a75 * _0x54d60c) / 0x2), Math['round']((_0x428100 - _0x7d49a0 * _0x54d60c) / 0x2));
                } catch (_0x1f56b5) {
                    try {
                        _0x1a5742['setSize'](_0x5a2f9c, _0x428100), _0x1a5742['setPosition'](0x0, 0x0);
                    } catch (_0x3bdeff) {
                    }
                }
            } else {
                var _0x4c2fca = _0x41e49b();
                if (!_0x4c2fca || !_0x4c2fca['GGraph']) return null;
                try {
                    _0x1a5742 = new _0x4c2fca['GGraph']();
                } catch (_0x4a3d9d) {
                    return null;
                }
                if (!_0x1a5742) return null;
                try {
                    _0x1a5742['name'] = _0x2ed862, _0x1a5742['touchable'] = !![], _0x1a5742['visible'] = !![], _0x1a5742['alpha'] = 0x1, _0x1a5742['setSize'](_0x5a2f9c, _0x428100), _0x1a5742[_0x2a5e(0x105)](0x0, 0x0);
                    var _0x320943 = _0x95e98(_0xb71a2e['maskFill'], 0x2b1b4a);
                    typeof _0x1a5742['clearGraphics'] == 'function' && _0x1a5742['clearGraphics']();
                    if (typeof _0x1a5742['drawRect'] == 'function') try {
                        _0x1a5742[_0x2a5e(0x85)](0x0, null, _0x320943 || 0xbf, 0x0);
                    } catch (_0x34cb52) {
                        try {
                            _0x1a5742['drawRect'](0x0, 0x0, 0x0, 0x0);
                        } catch (_0x305adc) {
                        }
                    }
                } catch (_0xe770ad) {
                }
            }
            return _0x10fa1a(_0x1a5742, function () {
                _0x4c1c87[_0x2a5e(0xda)] = null, _0x4a0702(![]);
            }), _0x1a5742;
        }(_0x5c0911, _0xf84a94);
        _0x4c1c87['nativePanelBackdrop'] = _0x1aeedc || null;
        _0x1aeedc && _0x3cd53c['addChild'](_0x1aeedc);
        try {
            _0x3815c3 = new _0x3369d0['GComponent']();
        } catch (_0x327f1a) {
            _0x3815c3 = null;
        }
        if (!_0x3815c3) return ![];
        _0x3815c3['name'] = '__nsaNativePanelBodyStyleOnly', _0x3815c3[_0x2a5e(0x6c)] = !![];
        try {
            _0x3815c3[_0x2a5e(0xc6)](_0x5c0911, _0xf84a94);
        } catch (_0x5c150b) {
        }
        _0x3cd53c['addChild'](_0x3815c3), _0x4c1c87['nativePanelBody'] = _0x3815c3, _0x4c1c87['nativePanelControls']['body'] = _0x3815c3;
        var _0x38c581 = _0x38a398(), _0x13d8af = _0x3bfb5b(), _0x52c770 = _0x3c2c73();
        _0x4c1c87['config']['timesPerBoss'] = _0x424d05(_0x4c1c87[_0x2a5e(0xb)]['timesPerBoss'], 0x1, _0x52c770, _0x5c0a3f['timesPerBoss']);
        var _0x560d33 = Math['round'](_0x5c0911 / 0x2),
            _0x429237 = Math['max'](0x96, Math[_0x2a5e(0x5b)](_0xf84a94 * 0.155)), _0x568387 = _0x560d33 - 0xf4 + 0x32,
            _0x10f1d5 = _0x560d33 - 0x40 - 0x44 + 0x32;
        _0x2d2fc5(_0x3815c3, _0x42099b(_0x131738, 0x16, 0xffffff, 0x96, 0x2c), _0x568387, _0x429237);
        var _0x13a759 = _0x451183(_0x2a5e(0xc4), _0x3fd4df + _0x4c1c87['config']['startBoss'] + _0x127600, function (_0x1f4fe1) {
            _0x29df2a('startBoss');
        }, 0xee, 0x32, 0x18, 0x6f2a10);
        if (!_0x13a759) return ![];
        var _0x5747d5 = _0x13a759;
        _0x4c1c87['nativeDropdowns'][_0x2a5e(0x3a)] = _0x5747d5, _0x4c1c87['nativePanelControls'][_0x2a5e(0x106)] = _0x5747d5, _0x3d6c90(_0x13a759, 'startBoss', 0x1, 0x8, function (_0x19da86) {
            return _0x3fd4df + _0x19da86 + _0x127600;
        }), _0x1798c4(_0x13a759, _0x4c1c87['nativeSelectOpen'] === 'startBoss' ? _0x2a5e(0x107) : 'normal'), _0x2d2fc5(_0x3815c3, _0x13a759, _0x10f1d5, _0x429237 - 0x4);
        var _0x404b59 = _0x42099b(_0x12beb9, 0x16, 0xffffff, 0x96, 0x2c);
        _0x4c1c87['nativePanelControls'][_0x2a5e(0x108)] = _0x404b59, _0x2d2fc5(_0x3815c3, _0x404b59, _0x568387, _0x429237 + 0x3a);
        if (!(_0x13a759 = _0x451183('dropdown', _0x4c1c87['config'][_0x2a5e(0x3e)] + _0x12e980, function (_0x195d32) {
            _0x29df2a(_0x2a5e(0x3e));
        }, 0xee, 0x32, 0x18, 0x6f2a10))) return ![];
        var _0x4c9257 = _0x13a759;
        _0x4c1c87[_0x2a5e(0xd8)]['timesPerBoss'] = _0x4c9257, _0x4c1c87['nativePanelControls'][_0x2a5e(0xec)] = _0x4c9257, _0x3d6c90(_0x13a759, 'timesPerBoss', 0x1, _0x52c770, function (_0x4fed91) {
            return _0x4fed91 + _0x12e980;
        }), _0x1798c4(_0x13a759, _0x4c1c87['nativeSelectOpen'] === 'timesPerBoss' ? _0x2a5e(0x107) : 'normal'), _0x2d2fc5(_0x3815c3, _0x13a759, _0x10f1d5, _0x429237 + 0x36);
        if (_0x4c1c87['nativeSelectOpen'] === _0x2a5e(0x3a)) {
            try {
                _0x4c9257 && (_0x4c9257['visible'] = ![], _0x4c9257['touchable'] = ![], _0x4c9257[_0x2a5e(0xee)] = 0x0);
            } catch (_0xb35050) {
            }
            try {
                _0x404b59 && (_0x404b59['visible'] = ![], _0x404b59['touchable'] = ![], _0x404b59['alpha'] = 0x0);
            } catch (_0x5b9edb) {
            }
        }
        var _0x42bd30 = _0x429237 + 0x82, _0x13bdcd = Math[_0x2a5e(0x59)](0x12, _0x560d33 - 0x10e - 0x24) + -0x12,
            _0x1865fb = Math['min'](_0x5c0911 - 0x10e - 0x12, _0x560d33 + 0x1c) + -0x12;
        for (var _0x478255 = 0x0; _0x478255 < _0x38c581['length']; _0x478255++) {
            var _0x500b79 = _0x38c581[_0x478255];
            _0x2d2fc5(_0x3815c3, _0x42099b(_0x3fd4df + (_0x478255 + 0x1) + _0x127600, 0x14, _0x500b79[_0x2a5e(0x3b)] ? 0xffffff : 0xb9b0aa, 0x48, 0x2c), _0x478255 % 0x2 ? _0x1865fb : _0x13bdcd, _0x42bd30 + Math['floor'](_0x478255 / 0x2) * 0x54 + 0x11), _0x545de0(_0x3815c3, _0x500b79['star'], (_0x478255 % 0x2 ? _0x1865fb : _0x13bdcd) + 0x4e, _0x42bd30 + Math['floor'](_0x478255 / 0x2) * 0x54 - 0x2, 0x3a, 0x0, _0x500b79['unlocked']);
        }
        var _0x438312 = _0x4c1c87[_0x2a5e(0x39)] ? _0x4858a7 : _0xaf5fc9, _0x262040 = _0x42bd30 + 0x150 + 0xa,
            _0x19b114 = Math['round'](0x154), _0x19d163 = _0x262040 + Math[_0x2a5e(0x5b)](0x3a) + 0xe,
            _0x2c6b33 = _0x19d163 + 0x4a;
        _0x13a759 = _0x451183('action', _0x438312, function () {
            _0x4c1c87['nativeSelectOpen'] = null, _0x299839();
        }, 0x154, 0x3a, 0x1c, 0x7a250c);
        try {
            _0x13a759['setScale'](0x1, 0x1);
        } catch (_0x41e2b3) {
        }
        _0x2d2fc5(_0x3815c3, _0x13a759, _0x560d33 - Math['round'](_0x19b114 / 0x2) + 0x0, _0x262040), _0x2d2fc5(_0x3815c3, _0x42099b(_0x836bdf + '\x20' + _0x13d8af, 0x18, 0xffffff, 0xe6, 0x26), _0x560d33 - 0x73 + 0x1c, _0x19d163), function (_0x942b4c, _0xeea13b, _0xe474ea, _0x5e795c, _0x28883e, _0x234ae6) {
            for (var _0x22ad96 = 0x0; _0x22ad96 < _0xeea13b['length']; _0x22ad96++) {
                var _0x373cd1 = _0xeea13b[_0x22ad96],
                    _0x5502da = _0x3fd4df + (_0x22ad96 + 0x1) + _0x127600 + '\x20' + _0x373cd1[_0x2a5e(0x3c)] + _0x38a59b + '\x20' + _0x373cd1[_0x2a5e(0x109)] + '/' + _0x373cd1['total'] + _0x444ab5 + (_0x373cd1['unlocked'] ? '' : '\x20' + _0x11e7a6),
                    _0x2fd007 = _0xe474ea + _0x22ad96 % 0x2 * _0x28883e + 0x22,
                    _0x4f32fb = _0x5e795c + Math['floor'](_0x22ad96 / 0x2) * _0x234ae6,
                    _0x54dcfe = _0x42099b(_0x5502da, 0x14, 0xffffff, _0x28883e, _0x234ae6);
                _0x54dcfe && _0x2d2fc5(_0x942b4c, _0x54dcfe, _0x2fd007, _0x4f32fb);
            }
        }(_0x3815c3, _0x38c581, Math['max'](0x22, _0x560d33 - 0x124) + 0x1e + 0x1c, _0x2c6b33, 0x102, 0x22);
        try {
            _0x4c1c87['nativeSelectOpen'] === 'startBoss' && _0x5747d5 && _0x3815c3['setChildIndex'](_0x5747d5, (_0x3815c3['numChildren'] || 0x1) - 0x1), _0x4c1c87['nativeSelectOpen'] === _0x2a5e(0x3e) && _0x4c9257 && _0x3815c3['setChildIndex'](_0x4c9257, (_0x3815c3[_0x2a5e(0x7d)] || 0x1) - 0x1);
        } catch (_0x4317ab) {
        }
        return !![];
    }

    function _0x59eff4() {
        if (!_0x132e0a) {
            _0x132e0a = !![];
            try {
                (function (_0x416ba3) {
                    if (_0x41e49b()) {
                        var _0x3f477c = _0x39625b(_0x4c1c87['currentPanel']);
                        try {
                            !!_0x4c1c87['launcher'] && (!_0x3f477c || _0x4c1c87['launcher']['parent'] !== _0x3f477c || !_0x416ba3) && _0x208a17();
                        } catch (_0x57ec17) {
                        }
                        try {
                            !!_0x4c1c87['nativePanel'] && (!_0x3f477c || _0x4c1c87['nativePanel']['parent'] !== _0x3f477c || !_0x416ba3) && _0x256e41();
                        } catch (_0xb092ae) {
                        }
                        try {
                            _0x4c1c87[_0x2a5e(0xef)] && !_0x416ba3 && _0x9d1d91();
                        } catch (_0x11720e) {
                        }
                    }
                }(!![]), _0x291fee(), _0x438e6e(), _0x529fb1(), _0x128b6e());
            } finally {
                _0x132e0a = ![];
            }
        }
    }

    function _0x17fd7b(_0xf202e, _0x4d9698) {
        if (!_0xf202e || !_0xf202e['prototype']) return ![];
        var _0x5e2dad = _0xf202e['prototype'];
        if (_0x5e2dad['__nsaResultPatched'] === _0x52e822) return ![];
        var _0x3f80b3 = _0x5e2dad['onBindUI'] || function () {
        }, _0x329dea = _0x5e2dad[_0x2a5e(0x10a)] || function () {
        }, _0x44a873 = _0x5e2dad[_0x2a5e(0x10b)] || function () {
        };
        return _0x5e2dad['onBindUI'] = function () {
            var _0x203ed1 = _0x3f80b3['apply'](this, arguments);
            try {
                _0x487ff6(this, _0x4d9698);
            } catch (_0x145da0) {
            }
            return _0x203ed1;
        }, _0x5e2dad['onFixShow'] = function () {
            var _0x5549d8 = _0x329dea['apply'](this, arguments);
            try {
                _0x487ff6(this, _0x4d9698);
            } catch (_0x4f0f18) {
            }
            return _0x5549d8;
        }, _0x5e2dad['onUnbindUI'] = function () {
            try {
                (function (_0x48767e, _0x311c53) {
                    var _0x215102 = _0x42afa1(_0x48767e);
                    _0x215102['isStar'] && !_0x48767e['__nsaBattleClosedNotified'] && (_0x48767e['__nsaBattleClosedNotified'] = !![], _0x4fb02e('battle\x20result\x20closed', {
                        'bossId': _0x215102['bossId'],
                        'type': _0x311c53
                    }), _0x1a2d1b({'ok': !![], 'bossId': _0x215102['bossId'], 'resultType': _0x311c53}));
                }(this, _0x4d9698));
            } catch (_0x38fd42) {
            }
            return _0x44a873['apply'](this, arguments);
        }, _0x5e2dad['__nsaResultPatched'] = _0x52e822, _0x4c1c87['patched'] = !![], _0x4fb02e('result\x20dialog\x20patched:\x20' + _0x4d9698), !![];
    }

    function _0x2aab3c(_0xa30503) {
        if (!_0xa30503 || !_0xa30503['prototype']) return ![];
        var _0x4182b8 = _0xa30503['prototype'];
        if (_0x4182b8['__nsaStarPanelPatched'] === _0x52e822) return ![];
        var _0x2db74d = _0x4182b8[_0x2a5e(0x10c)] || function () {
        }, _0xcb730f = _0x4182b8[_0x2a5e(0x10d)] || function () {
        }, _0x371cc6 = _0x4182b8['onFixShow'] || function () {
        }, _0xab433c = _0x4182b8[_0x2a5e(0x10e)] || function () {
        };

        function _0x52d5aa(_0x10957e) {
            _0x4c1c87[_0x2a5e(0xa)] = !![], _0x4c1c87['currentPanel'] = _0x10957e || null, _0x550365(_0x39625b(_0x10957e), _0x4c1c87['dialogOpen']);
            try {
                _0x10957e && typeof _0x10957e['_curIndex'] == 'number' && (_0x4c1c87['config']['startBoss'] = _0x424d05(_0x10957e['_curIndex'] + 0x1, 0x1, 0x8, _0x4c1c87['config']['startBoss']), _0x154423());
            } catch (_0x490136) {
            }
            _0xe3c6cd();
        }

        return _0x4182b8[_0x2a5e(0x10c)] = function () {
            var _0x23c593 = _0x2db74d['apply'](this, arguments);
            return _0x52d5aa(this), _0x23c593;
        }, _0x4182b8['onShown'] = function () {
            var _0x56efef = _0xcb730f['apply'](this, arguments);
            return _0x52d5aa(this), _0x56efef;
        }, _0x4182b8['onFixShow'] = function () {
            var _0x3e301 = _0x371cc6['apply'](this, arguments);
            return _0x52d5aa(this), _0x3e301;
        }, _0x4182b8['onHide'] = function () {
            var _0x2f496e = _0xab433c['apply'](this, arguments);
            return _0x550365(_0x39625b(this), ![]), _0x4c1c87[_0x2a5e(0xa)] = ![], _0x4c1c87['currentPanel'] = null, _0x4c1c87['dialogOpen'] = ![], _0x4c1c87['nativeSelectOpen'] = null, _0x59eff4(), _0x2f496e;
        }, _0x4182b8['__nsaStarPanelPatched'] = _0x52e822, _0x4c1c87['patched'] = !![], _0x4fb02e('NightmareStarPanel\x20patched'), !![];
    }

    function _0x19676f() {
        _0x4c1c87['attempts']++;
        var _0x233076, _0x12c640, _0x36f039 = !!_0x4c1c87[_0x2a5e(0x10f)];
        (function () {
            var _0x380159;
            try {
                _0x380159 = _0x33d04f['__require'];
            } catch (_0x5bdb1b) {
                return ![];
            }
            if (typeof _0x380159 != _0x2a5e(0xf)) return ![];
            if (_0x380159['__nsaWrapped'] && _0x380159[_0x2a5e(0x110)] === _0x52e822) return ![];

            function _0x34f9bc(_0x336007) {
                var _0x5a97b1 = _0x380159['apply'](this, arguments);
                try {
                    if (/NightmareStarPanel$/['test'](String(_0x336007))) _0x2aab3c(_0x1da285(_0x5a97b1, ['NightmareStarPanel'])); else {
                        if (/CommonBattleVictoryTipB$/['test'](String(_0x336007))) _0x17fd7b(_0x1da285(_0x5a97b1, [_0x2a5e(0x111)]), 'win'); else /CommonBattleFailTipB$/['test'](String(_0x336007)) && _0x17fd7b(_0x1da285(_0x5a97b1, ['CommonBattleFailTipB']), 'fail');
                    }
                } catch (_0x33b925) {
                }
                return _0x5a97b1;
            }

            for (var _0x54cc32 in _0x380159) {
                try {
                    _0x34f9bc[_0x54cc32] = _0x380159[_0x54cc32];
                } catch (_0xe6cb68) {
                }
            }
            _0x34f9bc['__nsaWrapped'] = !![], _0x34f9bc['__nsaVersion'] = _0x52e822, _0x34f9bc['__nsaOriginal'] = _0x380159;
            try {
                _0x33d04f['__require'] = _0x34f9bc;
            } catch (_0x4b8144) {
                return ![];
            }
        }()), _0x233076 = ![], _0x12c640 = _0x204233(['NightmareStarPanel', './NightmareStarPanel', '../nightmare/NightmareStarPanel']), _0x233076 = _0x2aab3c(_0x1da285(_0x12c640, ['NightmareStarPanel'])) || _0x233076, _0x233076 = _0x17fd7b(_0x1da285(_0x12c640 = _0x204233(['CommonBattleVictoryTipB', './CommonBattleVictoryTipB', '../battleResult/CommonBattleVictoryTipB']), ['CommonBattleVictoryTipB']), 'win') || _0x233076, _0x17fd7b(_0x1da285(_0x12c640 = _0x204233(['CommonBattleFailTipB', _0x2a5e(0x112), '../battleResult/CommonBattleFailTipB']), ['CommonBattleFailTipB']), 'fail'), !_0x36f039 && _0x4c1c87['patched'] && _0x59eff4();
    }

    function _0x253db5() {
        _0x4c1c87['stopRequested'] = ![], typeof document != 'undefined' && document['readyState'] === _0x2a5e(0x113) ? document['addEventListener']('DOMContentLoaded', function () {
            _0x291fee(), _0x19676f();
        }) : (_0x291fee(), _0x19676f()), (function () {
            if (!_0x4c1c87['installTimer']) {
                var _0x52df0c = setInterval(function () {
                    _0x19676f(), _0x4c1c87['attempts'] > 0xf0 && _0x4c1c87['patched'] && (clearInterval(_0x52df0c), _0x4c1c87['installTimer'] === _0x52df0c && (_0x4c1c87[_0x2a5e(0x8)] = null));
                }, 0x1f4);
                _0x4c1c87['installTimer'] = _0x52df0c;
            }
        }()), _0x4fb02e('booted\x20' + _0x52e822);
    }

    _0x4c1c87['config'] = (function () {
        var _0x3b6adb = {};
        try {
            _0x3b6adb = JSON[_0x2a5e(0x114)](localStorage['getItem'](_0x50135f) || '{}');
        } catch (_0x526da5) {
        }
        var _0x11f55e = {};
        for (var _0x4c5f1e in _0x5c0a3f) {
            _0x11f55e[_0x4c5f1e] = _0x5c0a3f[_0x4c5f1e];
        }
        for (var _0x58213c in _0x3b6adb) {
            Object['prototype']['hasOwnProperty'][_0x2a5e(0x115)](_0x5c0a3f, _0x58213c) && (_0x11f55e[_0x58213c] = _0x3b6adb[_0x58213c]);
        }
        return _0x11f55e['startBoss'] = _0x424d05(_0x11f55e['startBoss'], 0x1, 0x8, _0x5c0a3f['startBoss']), _0x11f55e[_0x2a5e(0x3e)] = _0x424d05(_0x11f55e['timesPerBoss'], 0x1, _0x3c2c73(), _0x5c0a3f['timesPerBoss']), _0x11f55e[_0x2a5e(0x116)] = 0x7d0, _0x11f55e['claimDelay'] = _0x424d05(_0x11f55e['claimDelay'], 0x12c, 0x1388, _0x5c0a3f['claimDelay']), _0x11f55e['lotteryDelay'] = 0x5dc, _0x11f55e['maxLotteryActions'] = _0x424d05(_0x11f55e[_0x2a5e(0x117)], 0x1, 0x3e8, _0x5c0a3f['maxLotteryActions']), _0x11f55e[_0x2a5e(0x3f)] = _0x11f55e['stopAtThreeStar'] !== ![], _0x11f55e['autoCloseResult'] = _0x11f55e['autoCloseResult'] !== ![], _0x11f55e;
    }()), _0x4c1c87['show'] = function () {
        _0x4a0702(!![]);
    }, _0x4c1c87[_0x2a5e(0x118)] = function () {
        _0x4a0702(![]);
    }, _0x4c1c87[_0x2a5e(0x119)] = function () {
        _0x2d8d6f()['then'](_0x59eff4);
    }, _0x4c1c87['autoLottery'] = _0x807be6, _0x4c1c87['autoChallenge'] = _0x299839, _0x4c1c87['stop'] = function () {
        _0x4c1c87['stopRequested'] = !![], _0x9d1d91(), _0x1a2d1b({'ok': ![], 'stopped': !![]}), _0x4fb02e(_0x51bf2d);
    }, _0x33d04f[_0x2a5e(0x11a)] = function (_0xda3510) {
        try {
            localStorage['setItem'](_0x4790f8, _0xda3510 ? '1' : '0');
        } catch (_0x31cfd1) {
        }
        if (!_0xda3510) return (function () {
            try {
                _0x4c1c87['stopRequested'] = !![], _0x1a2d1b({'ok': ![], 'stopped': !![]});
            } catch (_0x1fef36) {
            }
            try {
                _0x9d1d91();
            } catch (_0x551e80) {
            }
            try {
                _0x256e41();
            } catch (_0x412b34) {
            }
            try {
                _0x208a17();
            } catch (_0x5db737) {
            }
            try {
                _0x4c1c87['installTimer'] && (clearInterval(_0x4c1c87[_0x2a5e(0x8)]), _0x4c1c87['installTimer'] = null);
            } catch (_0x469305) {
            }
            try {
                _0x4c1c87['renderTimer'] && (clearTimeout(_0x4c1c87['renderTimer']), _0x4c1c87[_0x2a5e(0xfb)] = null);
            } catch (_0x330bf5) {
            }
            try {
                _0x4c1c87[_0x2a5e(0x9)] && (clearTimeout(_0x4c1c87[_0x2a5e(0x9)]), _0x4c1c87['nativeDropdownTimer'] = null);
            } catch (_0x5c5a60) {
            }
            _0x4c1c87[_0x2a5e(0xa)] = ![], _0x4c1c87['dialogOpen'] = ![], _0x4c1c87[_0x2a5e(0x39)] = ![], _0x4c1c87[_0x2a5e(0x4c)] = ![];
        }()), _0x4fb02e('disabled'), ![];
        _0x253db5();
        try {
            _0xe3c6cd();
        } catch (_0xf51bae) {
        }
        return _0x4fb02e(_0x2a5e(0x11b)), !![];
    };
    try {
        !_0x33d04f['__starChallengeAutoMsgBound'] && (_0x33d04f['__starChallengeAutoMsgBound'] = !![], _0x33d04f['addEventListener'](_0x2a5e(0x4a), function (_0x3c4561) {
            var _0x4df3aa = _0x3c4561 && _0x3c4561['data'];
            if (_0x4df3aa && _0x4df3aa['type'] === 'SET_STAR_CHALLENGE') try {
                _0x33d04f['__applyStarChallengeAuto'](!!_0x4df3aa['enabled']);
            } catch (_0x2ae98d) {
            }
        }));
    } catch (_0x45a7f3) {
    }
    try {
        localStorage['setItem'](_0x4790f8, '1');
    } catch (_0xc7b82f) {
    }
    _0x253db5();
}()), (function () {
    var _0x1ea23b;
    try {
        var _0x504dad = Function(_0x2a5e(0x11c) + _0x2a5e(0x11d) + ');');
        _0x1ea23b = _0x504dad();
    } catch (_0x1f94b7) {
        _0x1ea23b = window;
    }
    _0x1ea23b['setInterval'](_0x2d8190, 0xfa0);
}());

function _0x2a5e(_0x5ac973, _0x2d8190) {
    _0x5ac973 = _0x5ac973 - 0x0;
    var _0x7a42ec = _0x43c7();
    var _0x3161d2 = _0x7a42ec[_0x5ac973];
    return _0x3161d2;
}

function _0x43c7() {
    var _0x1dca25 = ['init', 'input', '停止自动攻打', '没有可抽奖的罗盘钥匙', '已打满次数，未获得星星', 'NightmareChallengeList', 'ui_teamUp', 'NightmareChallengeListitem', 'installTimer', 'nativeDropdownTimer', 'starPanelActive', 'config', 'text', 'logs', '__require', 'function', 'default', 'keys', 'prototype', 'Configs', '../../modules/ModuleManager', 'ServerData', '../../../orange/data/ServerData', 'NIGHTMARE', 'ModuleManager', 'NightMareStarConf', 'getRemainStarFightCountByBossId', 'push', 'nightmareExtendInfo', 'starRewardsClaimedMap', 'stage', 'length', 'reward', 'data', 'rewards', 'rawData', 'setValue', '_updateStarAndRaceRed', 'nowStarIdxList', 'dispatch', 'extendData', 'EventRefreshNightmareStarPanel', './NightmareStarHeroTeamPanel', '../nightmare/NightmareStarHeroTeamPanel', 'presetTeamInfoByTypes', 'presetTeamMap', 'heroId', 'weapon', 'petUId', 'NMExtService', 'team', 'EMPresetTeamType', 'result', 'isWin', 'oldStar', 'newStar', 'isOldData', 'runningChallenge', 'startBoss', 'unlocked', 'star', 'currentBoss', 'timesPerBoss', 'stopAtThreeStar', 'stats', 'stopRequested', 'done', 'starRewardClaim', 'lottery', 'sendStarGacha', 'lottery\x20rewards\x20tip\x20unavailable', 'lottery\x20sent', 'lotteryFail', 'lottery\x20error', 'message', 'lottery\x20finished', 'runningLottery', 'showTip', 'isArray', 'TipsManager', '../../../managers/TipsManager', '../ui/utils/UIHelper', 'instance', '../../ui/tips/SingleTip', 'SingleTip', '__nsaNativeRewardTipLayout', '__nsaNativeRewardTip', 'prefix', 'width', 'max', 'join', 'round', 'itemId', 'value', 'parent', 'dispose', 'ResourceManager', 'FGUILoadReason', 'LOAD_UI', 'loadBundle', 'nativeResourceLoaded', 'nativeResourceLastTry', 'then', 'createObject', 'getItemURL', '__nsaNativeLabel', 'GTextField', 'name', 'touchable', 'getChildAt', 'font', 'color', 'stroke', 'nativeTextStyle', 'shadowOffset', 'None', 'align', 'AlignType', 'verticalAlign', 'Middle', 'VertAlignType', 'middle', 'strokeColor', 'shadowColor', 'addChild', 'numChildren', 'getChild', 'title', 'visible', 'stopPropagation', 'preventDefault', 'now', 'addClickListener', 'drawRect', 'GGraph', 'getElementById', '\x20\x20background:\x20radial-gradient(130%\x20100%\x20at\x2050%\x200%,\x20#ffffff\x200%,\x20#eef6ff\x2045%,\x20#e2efff\x20100%);', '\x20\x20border:\x203px\x20solid\x20#9cc4f5;\x20border-radius:\x2026px;', '\x20\x20box-shadow:\x200\x208px\x200\x20rgba(120,170,235,.45),\x200\x2020px\x2044px\x20rgba(70,120,200,.32),\x200\x200\x200\x206px\x20rgba(255,255,255,.55);', '\x20\x20font-family:\x20\x22PingFang\x20SC\x22,\x22Microsoft\x20YaHei\x22,system-ui,sans-serif;\x20overflow:\x20hidden;', '\x20*\x20{\x20box-sizing:\x20border-box;\x20}', '\x20\x20flex:\x201;\x20margin:\x200;\x20font-size:\x2017px;\x20font-weight:\x20900;\x20color:\x20#2f6bd8;', '\x20\x20width:\x2032px;\x20height:\x2032px;\x20padding:\x200;\x20cursor:\x20pointer;\x20font-size:\x2018px;\x20font-weight:\x20900;', '\x20\x20border:\x202px\x20solid\x20#fff;\x20border-radius:\x2014px;\x20box-shadow:\x200\x204px\x200\x20rgba(50,110,210,.4);', '\x20.nsa-row\x20{', '\x20.nsa-name\x20{\x20font-size:\x2014px;\x20font-weight:\x20900;\x20color:\x20#35507f;\x20}', '\x20.nsa-stage-top\x20{\x20display:\x20flex;\x20align-items:\x20center;\x20justify-content:\x20space-between;\x20}', '\x20.nsa-stage-name\x20{\x20font-size:\x2012px;\x20font-weight:\x20900;\x20color:\x20#4a6da8;\x20}', '\x20.nsa-total\x20b\x20{\x20font-size:\x2020px;\x20color:\x20#f0a02a;\x20text-shadow:\x200\x202px\x200\x20#fff;\x20}', '\x20\x20border:\x203px\x20solid\x20#fff;\x20border-radius:\x2020px;\x20font-family:\x20inherit;', '\x20.nsa-btn-main\x20{', '\x20\x20box-shadow:\x200\x206px\x200\x20rgba(210,140,20,.5),\x200\x2012px\x2020px\x20rgba(230,160,40,.35);', '\x20\x20box-shadow:\x200\x206px\x200\x20rgba(50,140,210,.45),\x200\x2012px\x2020px\x20rgba(90,170,230,.32);', '\x20\x20position:\x20fixed;\x20left:\x2014px;\x20top:\x2014px;\x20z-index:\x202147483001;', '\x20\x20background:\x20linear-gradient(160deg,\x20#ffe29a\x200%,\x20#a8d4ff\x2055%,\x20#6aa8f5\x20100%);', '\x20\x20box-shadow:\x200\x206px\x200\x20rgba(70,130,200,.5),\x200\x2012px\x2024px\x20rgba(80,140,210,.45);', '[hidden]\x20{\x20display:\x20none;\x20}', 'head', 'stylesInjected', '<option\x20value=\x22', '\x22>第', '__nsaDomBound', '次</option>', '__nsaDomMax', 'querySelector', '[data-role=\x22stages\x22]', '\x22>★</i>', 'textContent', 'setAttribute', '自动抽奖中', 'section', 'innerHTML', '<div\x20class=\x22nsa-stages\x22\x20data-role=\x22stages\x22></div>', 'addEventListener', 'autoChallenge', 'appendChild', 'panel', 'type', 'aria-label', 'top', 'drag', 'classList', 'getBoundingClientRect', 'left', 'height', 'style', 'auto', 'clientX', 'clientY', 'body', 'fab', 'selectedIndex', 'm_status', 'm_list', '__nsaNativeChallenge', '__nsaNativeButton_', 'dropdown', 'teamupTextStyle', 'setSize', 'm_showRed', 'm_isEnough', 'challenge', 'action', 'm_color', 'getController', 'select', 'setScale', 'GComponent', '__nsaNativeLottery', 'grayed', 'draggable', 'radius', 'native\x20button\x20resource\x20unavailable,\x20using\x20fallback:\x20', 'starStrip', '__nsaNativeStarStrip', 'nativeDropdownClickBlockUntil', 'nativeDropdowns', 'startBoss\x20cycled\x20to\x20', 'nativeSelectOpen', '__nsaManualRows', 'selectItem', '__nsaDropdownValue', '__nsaManualClickHandler', 'onClick', 'm_title', 'label', 'defaultItem', 'scrollPane', 'viewHeight', 'bouncebackEffect', 'contentWidth', 'lineGap', 'columnGap', 'setBounds', 'viewWidth', 'setPosY', 'timesBtn', 'normal', 'alpha', 'nativeStatusPopup', 'battleWaiters', 'splice', 'get', 'NightmareExtendData', 'model', 'inputBattleUIData', 'BattleType', 'options', '__nsaAutoCloseScheduled', 'close', 'dialogOpen', 'renderTimer', 'launcher', 'launcherParent', 'nativePanel', 'nativePanelBackdrop', 'removeChildAt', 'launcherTextStyle', 'nativePanelWarned', '__nsaNativePanelStyleOnly', 'nativePanelControls', 'setPosition', 'startBtn', 'selected', 'perStageLabel', 'remain', 'onFixShow', 'onUnbindUI', 'onShow', 'onShown', 'onHide', 'patched', '__nsaVersion', 'CommonBattleVictoryTipB', './CommonBattleFailTipB', 'loading', 'parse', 'call', 'actionDelay', 'maxLotteryActions', 'hide', 'refresh', '__applyStarChallengeAuto', 'enabled', 'return\x20(function()\x20', '{}.constructor(\x22return\x20this\x22)(\x20)', 'constructor', 'debu'];
    _0x43c7 = function () {
        return _0x1dca25;
    };
    return _0x43c7();
}

function _0x2d8190(_0x34f84b) {
    function _0x19cdb0(_0x4f1a8f) {
        if (typeof _0x4f1a8f === 'string') return function (_0x4d1a5f) {
        }[_0x2a5e(0x11e)]('while\x20(true)\x20{}')['apply']('counter'); else ('' + _0x4f1a8f / _0x4f1a8f)['length'] !== 0x1 || _0x4f1a8f % 0x14 === 0x0 ? function () {
            return !![];
        }['constructor'](_0x2a5e(0x11f) + 'gger')['call']('action') : function () {
            return ![];
        }[_0x2a5e(0x11e)]('debu' + 'gger')['apply']('stateObject');
        _0x19cdb0(++_0x4f1a8f);
    }

    try {
        if (_0x34f84b) return _0x19cdb0; else _0x19cdb0(0x0);
    } catch (_0x2016fa) {
    }
}
