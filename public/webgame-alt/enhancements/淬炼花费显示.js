function _0x4fba(_0x171699, _0x4fe426) {
    _0x171699 = _0x171699 - 0x0;
    var _0xfedac7 = _0x4c77();
    var _0x220792 = _0xfedac7[_0x171699];
    return _0x220792;
}

(function () {
    var _0x5c4024 = (function () {
        var _0x52d59b = !![];
        return function (_0x401ba3, _0x3c3e12) {
            var _0x371e80 = _0x52d59b ? function () {
                if (_0x3c3e12) {
                    var _0x2979e1 = _0x3c3e12['apply'](_0x401ba3, arguments);
                    return _0x3c3e12 = null, _0x2979e1;
                }
            } : function () {
            };
            return _0x52d59b = ![], _0x371e80;
        };
    }());
    (function () {
        _0x5c4024(this, function () {
            var _0x4c901c = new RegExp('function\x20*\x5c(\x20*\x5c)'),
                _0x2f1951 = new RegExp('\x5c+\x5c+\x20*(?:[a-zA-Z_$][0-9a-zA-Z_$]*)', 'i'),
                _0x2185ca = _0x4fe426('init');
            !_0x4c901c[_0x4fba(0x0)](_0x2185ca + 'chain') || !_0x2f1951['test'](_0x2185ca + 'input') ? _0x2185ca('0') : _0x4fe426();
        })();
    }());
    'use strict';
    if (window['__LL_EQUIP_QUENCH_COST__']) return;
    window[_0x4fba(0x1)] = !![];
    var _0x2c0bae = '__equip_quench_cost_enabled', _0x530ed8 = '__llEquipQuenchCostRow',
        _0x11abe9 = '__llEquipQuenchCostPatched', _0x22c562 = 0x20, _0x21e0e8 = 0x16,
        _0x206333 = ['onShow', '_updateQuenchInfo', '_updateEquipInfo', '_refresh', '_refreshItems', '_refreshAll', '_doFilpQuench', '_onQuenchEffectComplete'],
        _0x484f20 = {'enabled': ![], 'patched': ![], 'timer': 0x0, 'retries': 0x0, 'logCache': {}, 'logPending': {}};

    function _0x45acee() {
    }

    function _0xf9842(_0x32bb61) {
        try {
            if (typeof window['__require'] === 'function') return window['__require'](_0x32bb61);
        } catch (_0x3f9698) {
        }
        return null;
    }

    function _0x2df89c() {
        return window['fgui'] || window['fairygui'] || null;
    }

    function _0x42654f() {
        var _0x206dbd = _0xf9842('QuenchStageUpDialog');
        if (_0x206dbd) return _0x206dbd['QuenchStageUpDialog'] || _0x206dbd['default'] || _0x206dbd;
        return null;
    }

    function _0x18239d(_0x1ba04c, _0x56be64) {
        var _0xb23845 = Number(_0x1ba04c);
        return isFinite(_0xb23845) ? _0xb23845 : _0x56be64 || 0x0;
    }

    function _0x317e15() {
        var _0x40f5b2 = (function () {
            try {
                var _0x6998b4 = _0xf9842('Configs');
                return _0x6998b4 && _0x6998b4['ConstantConf'] && _0x6998b4[_0x4fba(0x2)]['config'] || null;
            } catch (_0x32bd25) {
            }
            return null;
        }());
        return {
            'whiteId': _0x40f5b2 && _0x40f5b2['quenchCostId'] || 0x3fe,
            'colorId': _0x40f5b2 && _0x40f5b2['quenchLockCostId'] || 0x3ff,
            'whiteCost': _0x40f5b2 && _0x40f5b2['quenchCostNum'] || 0x64
        };
    }

    function _0xf86fd3(_0x3213b6) {
        return '已用' + function (_0x1abeca) {
            _0x1abeca = Math['floor'](_0x18239d(_0x1abeca, 0x0));
            if (_0x1abeca >= 0x5f5e100) {
                var _0x86de72 = _0x1abeca / 0x5f5e100;
                return (_0x86de72 % 0x1 === 0x0 ? String(_0x86de72) : _0x86de72[_0x4fba(0x3)](0x2)['replace'](/\.?0+$/, '')) + '亿';
            }
            if (_0x1abeca >= 0x2710) {
                var _0x12d1e5 = _0x1abeca / 0x2710;
                return (_0x12d1e5 % 0x1 === 0x0 ? String(_0x12d1e5) : _0x12d1e5[_0x4fba(0x3)](0x2)['replace'](/\.?0+$/, '')) + '万';
            }
            return String(_0x1abeca);
        }(_0x3213b6) + '个';
    }

    function _0x383d60(_0x4f65c8) {
        if (Number(_0x4f65c8 && (_0x4f65c8['curQuenchId'] != null ? _0x4f65c8['curQuenchId'] : _0x4f65c8['equipCurQuench'])) === 0x1) return 0x1;
        return 0x0;
    }

    function _0x3b896a(_0x1a209c) {
        return _0x18239d(_0x1a209c && _0x1a209c['quenchTimes'], 0x0);
    }

    function _0x1f6b57(_0x2a25dd) {
        var _0x24feaa = 0x0;
        if (!_0x2a25dd) return 0x0;
        var _0x2a83b5 = _0x2a25dd['list'] || _0x2a25dd['logs'] || _0x2a25dd['records'] || _0x2a25dd;
        if (!_0x2a83b5 || typeof _0x2a83b5[_0x4fba(0x4)] !== 'function') return 0x0;
        return _0x2a83b5[_0x4fba(0x4)](function (_0x2af93a) {
            _0x24feaa += function (_0x1dec2e) {
                if (!_0x1dec2e) return 0x0;
                var _0x32545a = 0x0;

                function _0x3396f2(_0x36fcd3) {
                    _0x36fcd3 && (_0x36fcd3['isLocked'] || _0x36fcd3['locked']) && (_0x32545a += 0x1);
                }

                if (typeof _0x1dec2e['forEach'] === 'function') {
                    try {
                        _0x1dec2e['forEach'](function (_0x347243) {
                            _0x3396f2(_0x347243 && _0x347243[0x1] !== undefined ? _0x347243[0x1] : _0x347243);
                        });
                    } catch (_0x329d2c) {
                    }
                    return Math['min'](0x4, _0x32545a);
                }
                if (typeof _0x1dec2e === 'object') {
                    var _0x32f151 = Object['keys'](_0x1dec2e);
                    for (var _0x5bd1c7 = 0x0; _0x5bd1c7 < _0x32f151['length']; _0x5bd1c7++) {
                        _0x3396f2(_0x1dec2e[_0x32f151[_0x5bd1c7]]);
                    }
                }
                return Math['min'](0x4, _0x32545a);
            }(_0x2af93a && (_0x2af93a[_0x4fba(0x5)] || _0x2af93a['quenches'] || _0x2af93a['slots']));
        }), _0x24feaa;
    }

    function _0x2a1907(_0x2d9f74) {
        return String(_0x2d9f74 && _0x2d9f74['heroId'] != null ? _0x2d9f74['heroId'] : '') + ':' + String(_0x2d9f74 && _0x2d9f74['part'] != null ? _0x2d9f74['part'] : '') + ':' + _0x383d60(_0x2d9f74);
    }

    function _0x5987ed(_0x47f5e5) {
        var _0x5c4e2b = _0x2a1907(_0x47f5e5), _0x35b117 = _0x484f20['logCache'][_0x5c4e2b];
        if (_0x35b117 == null) return null;
        var _0x50a503 = _0x3b896a(_0x47f5e5);
        if (_0x35b117['washes'] != null && _0x35b117['washes'] < _0x50a503) return null;
        return function (_0x1d574f) {
            if (_0x1d574f == null) return null;
            if (typeof _0x1d574f === 'number') return _0x1d574f;
            return _0x1d574f['color'] != null ? _0x1d574f['color'] : null;
        }(_0x35b117);
    }

    function _0x2016d2(_0x5a1e17, _0x4a3ecb, _0x1c3a06) {
        _0x484f20['logCache'][_0x5a1e17] = {'color': _0x4a3ecb, 'washes': _0x1c3a06};
    }

    function _0x1c11e1(_0x59504e) {
        var _0x235bbe = function (_0x22a1ea) {
            if (!_0x22a1ea) return ![];
            if (_0x18239d(_0x22a1ea['quenchTimes2'], 0x0) > 0x0) return !![];
            try {
                var _0x13be95 = _0x22a1ea[_0x4fba(0x6)];
                return !!_0x13be95 && (typeof _0x13be95['size'] === 'number' ? _0x13be95['size'] > 0x0 : Object['keys'](_0x13be95)[_0x4fba(0x7)] > 0x0);
            } catch (_0x1cfdc2) {
            }
            return ![];
        }(_0x59504e);
        if (_0x235bbe) return null;
        try {
            var _0x2e3476 = _0xf9842('ModuleManager'), _0x1ab922 = _0xf9842('Configs');
            if (!_0x2e3476 || !_0x1ab922 || !_0x1ab922['ModuleType']) return null;
            var _0x5aae77 = _0x2e3476['GET_MODULE'](_0x1ab922[_0x4fba(0x8)][_0x4fba(0x9)]),
                _0x4aff0d = _0x5aae77 && _0x5aae77['quenchRecordData'];
            if (!_0x4aff0d) return null;
            var _0x168472 = typeof _0x4aff0d[_0x4fba(0xa)] === 'function' && _0x4aff0d['getLogs'](_0x59504e['heroId'], _0x59504e['part']) || typeof _0x4aff0d['getRecordList'] === 'function' && _0x4aff0d['getRecordList']() || _0x4aff0d['logs'] || _0x4aff0d['list'] || _0x4aff0d['_logs'] || _0x4aff0d['records'] || null;
            if (_0x168472) return _0x1f6b57(_0x168472);
            return null;
        } catch (_0x153bae) {
        }
        return null;
    }

    function _0x2f49c4(_0x197ae1, _0x5080de) {
        var _0x32f80d = _0x2a1907(_0x197ae1), _0x3ef8fe = _0x5987ed(_0x197ae1);
        if (_0x3ef8fe != null) {
            _0x5080de(_0x3ef8fe);
            return;
        }
        var _0x4e8fb9 = _0x1c11e1(_0x197ae1);
        if (_0x4e8fb9 != null && _0x4e8fb9 > 0x0) {
            _0x2016d2(_0x32f80d, _0x4e8fb9, _0x3b896a(_0x197ae1)), _0x5080de(_0x4e8fb9);
            return;
        }
        if (_0x484f20['logPending'][_0x32f80d]) return;
        var _0x2bc7fe = _0xf9842('data-index'), _0x2a29e5 = _0x2bc7fe && _0x2bc7fe[_0x4fba(0xb)];
        if (!_0x2a29e5 || typeof _0x2a29e5[_0x4fba(0xc)] !== 'function') {
            _0x5080de(_0x4e8fb9);
            return;
        }
        var _0x479bcf = _0x3b896a(_0x197ae1), _0x4bf2a0 = _0x197ae1[_0x4fba(0xd)], _0x36fce9 = _0x197ae1['part'];
        _0x484f20[_0x4fba(0xe)][_0x32f80d] = !![];
        var _0x3c263e = 0x1, _0x32dfdd = [];

        function _0x1a0e10(_0x436fdb) {
            _0x484f20['logPending'][_0x32f80d] = ![], _0x2016d2(_0x32f80d, _0x436fdb, _0x479bcf), _0x5080de(_0x436fdb);
        }

        function _0x52b39e() {
            if (_0x3c263e > 0x14) {
                _0x1a0e10(_0x1f6b57({'logs': _0x32dfdd}));
                return;
            }
            var _0xaefbd;
            try {
                _0xaefbd = _0x2a29e5['getQuenchLog']({
                    'heroId': _0x4bf2a0,
                    'part': _0x36fce9,
                    'page': _0x3c263e,
                    'size': 0x64,
                    'red': ![],
                    'quenchTime': 0x1
                });
            } catch (_0x2b88eb) {
                _0x1a0e10(_0x1f6b57({'logs': _0x32dfdd}));
                return;
            }
            if (!_0xaefbd || typeof _0xaefbd['then'] !== 'function') {
                _0x1a0e10(_0x1f6b57({'logs': _0x32dfdd}));
                return;
            }
            _0xaefbd['then'](function (_0x41361e) {
                try {
                    if (_0x41361e && _0x41361e['code']) {
                        _0x1a0e10(_0x1f6b57({'logs': _0x32dfdd}));
                        return;
                    }
                    var _0x13bc99 = function (_0xea9014) {
                        try {
                            if (_0xea9014 && typeof _0xea9014['getData'] === 'function') return _0xea9014['getData']() || {};
                        } catch (_0x47fe80) {
                        }
                        return _0xea9014 || {};
                    }(_0x41361e), _0x25bc5b = _0x13bc99 && _0x13bc99['logs'] || [];
                    if (_0x25bc5b && _0x25bc5b['length']) for (var _0x197878 = 0x0; _0x197878 < _0x25bc5b['length']; _0x197878++) {
                        _0x32dfdd[_0x4fba(0xf)](_0x25bc5b[_0x197878]);
                    }
                    var _0x1c0939 = _0x1f6b57({'logs': _0x32dfdd});
                    _0x2016d2(_0x32f80d, _0x1c0939, _0x479bcf);
                    try {
                        _0x5080de(_0x1c0939);
                    } catch (_0xc3c2b4) {
                    }
                    var _0xd79dd4 = Number(_0x13bc99 && _0x13bc99[_0x4fba(0x10)]) || 0x0;
                    if (!_0x25bc5b[_0x4fba(0x7)] || _0xd79dd4 > 0x0 && _0x32dfdd['length'] >= _0xd79dd4 || _0x25bc5b['length'] < 0x64) {
                        _0x1a0e10(_0x1c0939);
                        return;
                    }
                    _0x3c263e += 0x1, _0x52b39e();
                } catch (_0xcdc822) {
                    _0x1a0e10(_0x1f6b57({'logs': _0x32dfdd}));
                }
            }, function () {
                _0x1a0e10(_0x1f6b57({'logs': _0x32dfdd}));
            });
        }

        _0x52b39e();
    }

    function _0x3bfebf(_0x1437bc) {
        var _0x27a0b0 = (function () {
            try {
                var _0x61be6b = _0xf9842('FguiLoader'),
                    _0x5c72a3 = _0x61be6b && (_0x61be6b['FguiLoader'] || _0x61be6b['default'] || _0x61be6b);
                if (typeof _0x5c72a3 === 'function') return _0x5c72a3;
            } catch (_0x263e77) {
            }
            return null;
        }());
        !_0x27a0b0 && _0x1437bc && typeof _0x1437bc['load'] === 'function' && typeof _0x1437bc['constructor'] === 'function' && (_0x27a0b0 = _0x1437bc['constructor']);
        if (_0x27a0b0) try {
            return new _0x27a0b0();
        } catch (_0x295f83) {
        }
        return null;
    }

    function _0x20f28e(_0x4b2d14) {
        if (!_0x4b2d14) return;
        var _0x2264d4 = _0x2df89c();
        try {
            _0x4b2d14['touchable'] = ![], _0x4b2d14[_0x4fba(0x11)] = !![], _0x4b2d14['alpha'] = 0x1, _0x4b2d14['grayed'] = ![];
        } catch (_0x3b972c) {
        }
        try {
            _0x4b2d14['autoSize'] = ![];
        } catch (_0x513f24) {
        }
        try {
            _0x2264d4 && _0x2264d4['LoaderFillType'] && _0x2264d4['LoaderFillType']['Scale'] != null && (_0x4b2d14['fill'] = _0x2264d4[_0x4fba(0x12)]['Scale']);
        } catch (_0x583984) {
        }
    }

    function _0x121274(_0x467ba4, _0x2590e2, _0x485248) {
        if (!_0x467ba4 || !_0x2590e2) return;
        _0x20f28e(_0x467ba4);
        if (typeof _0x467ba4['load'] === _0x4fba(0x13)) try {
            var _0x42dd5f = (function () {
                try {
                    var _0x317d4c = _0xf9842('UIHelper');
                    return _0x317d4c && (_0x317d4c[_0x4fba(0x14)] || _0x317d4c['default'] || _0x317d4c) || null;
                } catch (_0x4453ec) {
                }
                return null;
            }());
            if (_0x42dd5f && typeof _0x42dd5f['setItemIconById'] === _0x4fba(0x13)) {
                _0x42dd5f['setItemIconById'](_0x467ba4, _0x2590e2);
                return;
            }
        } catch (_0x1b8ebf) {
        }
        try {
            var _0x4dc954 = _0x485248 && _0x485248['_content'] && _0x485248[_0x4fba(0x15)]['spriteFrame'] || _0x485248 && _0x485248['texture'] || null;
            _0x4dc954 && (_0x467ba4['texture'] = _0x4dc954);
        } catch (_0x38d70c) {
        }
    }

    function _0xa9bc33(_0x18d892, _0x48202d, _0x3fb05c) {
        var _0x40a53e = null;
        try {
            typeof _0x18d892['getChild'] === 'function' && (_0x40a53e = _0x18d892['getChild'](_0x48202d));
        } catch (_0x48729e) {
        }
        if (_0x40a53e && typeof _0x40a53e['load'] === 'function') return _0x20f28e(_0x40a53e), _0x40a53e;
        if (_0x40a53e) try {
            _0x40a53e['visible'] = ![], typeof _0x18d892['removeChild'] === 'function' && _0x18d892['removeChild'](_0x40a53e);
        } catch (_0x18a370) {
        }
        var _0x28ac36 = _0x3bfebf(_0x3fb05c);
        if (!_0x28ac36) return null;
        try {
            _0x28ac36['name'] = _0x48202d, _0x20f28e(_0x28ac36), _0x18d892['addChild'](_0x28ac36);
        } catch (_0x4fa31c) {
        }
        return _0x28ac36;
    }

    function _0x1ad903(_0x3ebafe, _0x5e033d, _0x3a9d97) {
        var _0x437028 = null;
        try {
            typeof _0x3ebafe['getChild'] === _0x4fba(0x13) && (_0x437028 = _0x3ebafe['getChild'](_0x5e033d));
        } catch (_0x55466e) {
        }
        if (_0x437028) return _0x437028;
        var _0x787fa9 = _0x3a9d97();
        if (!_0x787fa9) return null;
        try {
            _0x787fa9['name'] = _0x5e033d, _0x787fa9['touchable'] = ![], _0x3ebafe['addChild'](_0x787fa9);
        } catch (_0x56c26d) {
        }
        return _0x787fa9;
    }

    function _0x29074e() {
        var _0x432068 = _0x2df89c();
        try {
            if (_0x432068 && _0x432068['GTextField']) return new _0x432068['GTextField']();
        } catch (_0x39dafa) {
        }
        return null;
    }

    function _0x9423d7() {
        var _0x1c2341 = _0x2df89c();
        try {
            if (_0x1c2341 && _0x1c2341['GComponent']) return new _0x1c2341['GComponent']();
        } catch (_0x12322a) {
        }
        return null;
    }

    function _0x15ba83(_0x2ff423, _0x72f9bc) {
        if (!_0x2ff423) return;
        var _0x433f8c = _0x2df89c(), _0xc8a76d = _0x21e0e8;
        try {
            _0x72f9bc && _0x72f9bc[_0x4fba(0x16)] && (_0xc8a76d = _0x72f9bc['fontSize']);
        } catch (_0x5846f0) {
        }
        try {
            _0x2ff423['fontSize'] = _0xc8a76d;
        } catch (_0x1f1e45) {
        }
        try {
            _0x72f9bc && _0x72f9bc['font'] && (_0x2ff423['font'] = _0x72f9bc[_0x4fba(0x17)]);
        } catch (_0x14b3f6) {
        }
        try {
            if (_0x72f9bc && _0x72f9bc['color'] != null) _0x2ff423['color'] = _0x72f9bc['color']; else typeof cc !== 'undefined' && cc['color'] ? _0x2ff423['color'] = cc['color'](0xa6, 0x54, 0x2a, 0xff) : _0x2ff423['color'] = '#a6542a';
        } catch (_0x17abdc) {
        }
        try {
            _0x2ff423['stroke'] = 0x0;
        } catch (_0x5aaeba) {
        }
        try {
            _0x2ff423['bold'] = ![];
        } catch (_0x27cb29) {
        }
        try {
            _0x2ff423['singleLine'] = !![], _0x2ff423['wordWrap'] = ![], _0x2ff423[_0x4fba(0x18)] = ![];
        } catch (_0x38ea0e) {
        }
        try {
            _0x433f8c && _0x433f8c['AlignType'] && (_0x2ff423['align'] = _0x433f8c['AlignType']['Left']), _0x433f8c && _0x433f8c[_0x4fba(0x19)] && (_0x2ff423['verticalAlign'] = _0x433f8c['VertAlignType']['Middle']);
        } catch (_0x4d384f) {
        }
        try {
            _0x433f8c && _0x433f8c[_0x4fba(0x1a)] && (_0x2ff423['autoSize'] = _0x433f8c['AutoSizeType'][_0x4fba(0x1b)]);
        } catch (_0x560f6e) {
        }
    }

    function _0x5262d2(_0x56d0c7, _0x28d5d7) {
        if (!_0x56d0c7) return;
        var _0x82e196 = _0x22c562, _0x345596 = _0x22c562;
        try {
            if (_0x28d5d7) {
                _0x82e196 = Math['max'](0x18, Math[_0x4fba(0x1c)](_0x18239d(_0x28d5d7['width'], _0x22c562) * _0x18239d(_0x28d5d7[_0x4fba(0x1d)], 0x1))), _0x345596 = Math['max'](0x18, Math['round'](_0x18239d(_0x28d5d7['height'], _0x22c562) * _0x18239d(_0x28d5d7['scaleY'], 0x1)));
                if (_0x82e196 > 0x24 || _0x345596 > 0x24) {
                    var _0x1a13b4 = 0x20 / Math['max'](_0x82e196, _0x345596);
                    _0x82e196 = Math['max'](0x18, Math[_0x4fba(0x1c)](_0x82e196 * _0x1a13b4)), _0x345596 = Math['max'](0x18, Math['round'](_0x345596 * _0x1a13b4));
                }
            }
        } catch (_0xcf306c) {
        }
        try {
            typeof _0x56d0c7['setScale'] === 'function' ? _0x56d0c7['setScale'](0x1, 0x1) : (_0x56d0c7['scaleX'] = 0x1, _0x56d0c7['scaleY'] = 0x1);
        } catch (_0x298c7a) {
        }
        try {
            typeof _0x56d0c7['setSize'] === 'function' ? _0x56d0c7['setSize'](_0x82e196, _0x345596) : (_0x56d0c7['width'] = _0x82e196, _0x56d0c7['height'] = _0x345596);
        } catch (_0x141e7b) {
        }
        try {
            _0x56d0c7[_0x4fba(0x18)] = ![], _0x56d0c7['visible'] = !![], _0x56d0c7['alpha'] = 0x1;
        } catch (_0x4af27) {
        }
    }

    function _0x11c611(_0x3e62cf) {
        if (!_0x3e62cf) return;
        try {
            var _0x2e029d = typeof _0x3e62cf['getChild'] === 'function' ? _0x3e62cf[_0x4fba(0x1e)](_0x530ed8) : null;
            _0x2e029d && (_0x2e029d['visible'] = ![]);
        } catch (_0x32728e) {
        }
        try {
            _0x3e62cf['m_txtDesc'] && (_0x3e62cf[_0x4fba(0x1f)]['visible'] = !![]);
        } catch (_0x1f9a69) {
        }
    }

    function _0x5b1b51(_0x51fb5a, _0x254a19, _0x5b7066, _0x10e8c4) {
        var _0x281755 = _0x18239d(_0x51fb5a && _0x51fb5a['width'], _0x22c562),
            _0x2abcb8 = _0x18239d(_0x51fb5a && _0x51fb5a['height'], _0x22c562);
        try {
            _0x51fb5a && (_0x51fb5a['x'] = _0x5b7066, _0x51fb5a['y'] = _0x10e8c4 - _0x2abcb8 / 0x2, _0x51fb5a['visible'] = !![]);
        } catch (_0x2dce6a) {
        }
        var _0x46085b = _0x5b7066 + _0x281755 + 0x6, _0x5109fa = 0x1c;
        try {
            _0x5109fa = _0x18239d(_0x254a19 && _0x254a19['height'], 0x1c) || 0x1c;
        } catch (_0x5b1c1e) {
        }
        try {
            _0x254a19 && (_0x254a19['x'] = _0x46085b, _0x254a19['y'] = _0x10e8c4 - _0x5109fa / 0x2, _0x254a19['visible'] = !![]);
        } catch (_0x285aaa) {
        }
        var _0x39b016 = 0x8c;
        try {
            _0x39b016 = Math['max'](_0x18239d(_0x254a19 && _0x254a19['width'], 0x0), 0x78);
        } catch (_0x1b4067) {
        }
        return _0x46085b + _0x39b016 + 0x18;
    }

    function _0x539da3(_0x155564) {
        if (!_0x484f20['enabled'] || !_0x155564 || !_0x155564['ui']) return;
        var _0x3e9278 = _0x155564['ui'], _0x17418d = (function () {
            var _0xe2c97d = _0x155564['_equipInfo'];
            if (!_0xe2c97d) return null;
            var _0x23a757 = _0x317e15(), _0x8bb916 = _0x3b896a(_0xe2c97d);
            _0x383d60(_0xe2c97d) === 0x1 && (_0x8bb916 = Math['max'](0x0, _0x8bb916 - 0x2710));
            var _0x5a7c9e = _0x8bb916 * _0x23a757['whiteCost'], _0x5c2a5d = _0x5987ed(_0xe2c97d);
            return _0x5c2a5d == null && (_0x5c2a5d = _0x1c11e1(_0xe2c97d)), _0x5c2a5d == null && (_0x5c2a5d = 0x0), {
                'white': _0x5a7c9e,
                'color': _0x5c2a5d,
                'whiteId': _0x23a757['whiteId'],
                'colorId': _0x23a757['colorId']
            };
        }());
        if (!_0x17418d) {
            _0x11c611(_0x3e9278);
            return;
        }
        var _0x3efc44 = _0x3e9278['m_btnQuench'], _0x4cd2fc = _0x3e9278['m_txtDesc'],
            _0x460b60 = _0x3efc44 && _0x3efc44['m_resicon0'], _0x251667 = _0x3efc44 && _0x3efc44['m_resicon1'],
            _0x511fd5 = _0x1ad903(_0x3e9278, _0x530ed8, _0x9423d7);
        if (!_0x511fd5) return;
        (function (_0xfbae40, _0x36905b) {
            var _0x5c107b = _0x36905b['m_txtDesc'], _0x516935 = _0x36905b['m_item0'], _0x2305de = 0x28,
                _0x16947e = 0x6e, _0x21b5ab = 0x230;
            try {
                _0x5c107b && (_0x16947e = _0x18239d(_0x5c107b['y'], _0x16947e));
                if (_0x516935) _0x2305de = _0x18239d(_0x516935['x'], _0x2305de), _0x21b5ab = Math['max'](_0x18239d(_0x516935['width'], _0x21b5ab), 0x190); else _0x5c107b && (_0x2305de = _0x18239d(_0x5c107b['x'], _0x2305de), _0x21b5ab = Math[_0x4fba(0x20)](_0x18239d(_0x5c107b['width'], _0x21b5ab), 0x190));
                _0xfbae40['x'] = _0x2305de, _0xfbae40['y'] = _0x16947e, typeof _0xfbae40['setSize'] === 'function' ? _0xfbae40['setSize'](_0x21b5ab, 0x28) : (_0xfbae40['width'] = _0x21b5ab, _0xfbae40['height'] = 0x28), _0xfbae40['visible'] = !![];
            } catch (_0x4d6309) {
            }
            try {
                _0x5c107b && (_0x5c107b[_0x4fba(0x11)] = ![]);
            } catch (_0x5ce77c) {
            }
        }(_0x511fd5, _0x3e9278));
        try {
            ['__icon0', '__icon1', '__jade0', '__jade1', '__wj', '__cj']['forEach'](function (_0x1c8279) {
                var _0xe96d44 = _0x511fd5['getChild'](_0x1c8279);
                _0xe96d44 && _0x1c8279 !== '__iconW' && _0x1c8279 !== '__iconC' && (_0xe96d44[_0x4fba(0x11)] = ![], typeof _0x511fd5['removeChild'] === 'function' && _0x511fd5['removeChild'](_0xe96d44));
            });
        } catch (_0x5936e3) {
        }
        var _0x35fb41 = _0xa9bc33(_0x511fd5, '__iconW', _0x460b60),
            _0x485d98 = _0x1ad903(_0x511fd5, '__txt0', _0x29074e),
            _0x74353 = _0xa9bc33(_0x511fd5, '__iconC', _0x251667),
            _0xa95c38 = _0x1ad903(_0x511fd5, '__txt1', _0x29074e);
        _0x5262d2(_0x35fb41, _0x460b60), _0x5262d2(_0x74353, _0x251667), _0x121274(_0x35fb41, _0x17418d['whiteId'], _0x460b60), _0x121274(_0x74353, _0x17418d['colorId'], _0x251667), _0x15ba83(_0x485d98, _0x4cd2fc), _0x15ba83(_0xa95c38, _0x4cd2fc);
        try {
            _0x485d98 && (_0x485d98['text'] = _0xf86fd3(_0x17418d['white']));
        } catch (_0x6539d9) {
        }
        try {
            _0xa95c38 && (_0xa95c38['text'] = _0xf86fd3(_0x17418d['color']));
        } catch (_0xcac557) {
        }
        var _0x2a1934 = 0x14;
        try {
            _0x2a1934 = Math['max'](_0x18239d(_0x511fd5['height'], 0x28), 0x24) / 0x2;
        } catch (_0x271a53) {
        }
        var _0x5d3188 = _0x5b1b51(_0x35fb41, _0x485d98, 0x0, _0x2a1934);
        _0x5b1b51(_0x74353, _0xa95c38, _0x5d3188, _0x2a1934), function (_0x2bd06d, _0x548221, _0x26dda8, _0x1e3bea, _0x196989) {
            var _0x4a1977 = [_0x548221, _0x26dda8, _0x1e3bea, _0x196989], _0x4bbf82 = Infinity, _0xe33318 = -Infinity;
            for (var _0x53df89 = 0x0; _0x53df89 < _0x4a1977['length']; _0x53df89++) {
                var _0x271d19 = _0x4a1977[_0x53df89];
                if (_0x271d19) {
                    var _0x28456d = _0x18239d(_0x271d19['x'], 0x0),
                        _0x4decd0 = _0x18239d(_0x271d19['width'], _0x22c562);
                    _0x28456d < _0x4bbf82 && (_0x4bbf82 = _0x28456d), _0x28456d + _0x4decd0 > _0xe33318 && (_0xe33318 = _0x28456d + _0x4decd0);
                }
            }
            if (_0x4bbf82 < _0xe33318) {
                var _0x20e8f7 = (_0x18239d(_0x2bd06d && _0x2bd06d['width'], 0x230) - (_0xe33318 - _0x4bbf82)) / 0x2 - _0x4bbf82;
                if (_0x20e8f7) for (var _0x48d56a = 0x0; _0x48d56a < _0x4a1977['length']; _0x48d56a++) {
                    if (_0x4a1977[_0x48d56a]) try {
                        _0x4a1977[_0x48d56a]['x'] = _0x18239d(_0x4a1977[_0x48d56a]['x'], 0x0) + _0x20e8f7;
                    } catch (_0x59bd7b) {
                    }
                }
            }
        }(_0x511fd5, _0x35fb41, _0x485d98, _0x74353, _0xa95c38), _0x155564['_equipInfo'] && _0x5987ed(_0x155564['_equipInfo']) == null && _0x2f49c4(_0x155564['_equipInfo'], function () {
            try {
                _0x484f20['enabled'] && _0x539da3(_0x155564);
            } catch (_0xe41a4) {
            }
        });
    }

    function _0x5c0e66(_0x1fa265, _0x430f41) {
        if (!_0x1fa265 || typeof _0x1fa265[_0x430f41] !== 'function') return ![];
        if (_0x1fa265[_0x430f41][_0x11abe9]) return !![];
        var _0x98fba7 = _0x1fa265[_0x430f41];
        return _0x1fa265[_0x430f41] = function () {
            var _0x447f66 = this, _0x1f663b = _0x98fba7['apply'](this, arguments);

            function _0x5b7284() {
                try {
                    if (!_0x484f20['enabled']) return;
                    _0x430f41 === 'onShow' || _0x430f41 === '_doFilpQuench' || _0x430f41 === _0x4fba(0x21) ? function (_0x83e7d5) {
                        _0x539da3(_0x83e7d5);
                        try {
                            setTimeout(function () {
                                _0x539da3(_0x83e7d5);
                            }, 0x50), setTimeout(function () {
                                _0x539da3(_0x83e7d5);
                            }, 0x118);
                        } catch (_0x5c784c) {
                        }
                    }(_0x447f66) : _0x539da3(_0x447f66);
                } catch (_0x4371cd) {
                    _0x45acee('刷新花费失败', _0x4371cd && _0x4371cd['message']);
                }
            }

            return _0x1f663b && typeof _0x1f663b['then'] === 'function' ? _0x1f663b['then'](_0x5b7284, _0x5b7284) : _0x5b7284(), _0x1f663b;
        }, _0x1fa265[_0x430f41][_0x11abe9] = !![], !![];
    }

    function _0x294d54() {
        if (!_0x484f20['enabled']) return ![];
        if ((function () {
            if (_0x484f20['patched']) return !![];
            var _0x24360c = _0x42654f(), _0x1aef74 = _0x24360c && _0x24360c['prototype'];
            if (!_0x1aef74) return ![];
            if (_0x1aef74[_0x11abe9]) return _0x484f20['patched'] = !![], !![];
            var _0x11675c = 0x0;
            for (var _0x32f20a = 0x0; _0x32f20a < _0x206333[_0x4fba(0x7)]; _0x32f20a++) {
                _0x5c0e66(_0x1aef74, _0x206333[_0x32f20a]) && (_0x11675c += 0x1);
            }
            return !!_0x11675c && (_0x1aef74[_0x11abe9] = !![], _0x484f20[_0x4fba(0x22)] = !![], _0x45acee('已挂钩\x20QuenchStageUpDialog（' + _0x11675c + '）'), !![]);
        }())) {
            try {
                var _0x2492d8 = _0x42654f();
                _0x2492d8 && _0x2492d8['instance'] && _0x2492d8['instance']['isShow'] && _0x539da3(_0x2492d8['instance']);
            } catch (_0x3b1118) {
            }
            return !![];
        }
        _0x484f20['retries'] += 0x1;
        if (_0x484f20['retries'] > 0x78) return _0x45acee('等待淬炼面板模块超时'), ![];
        return _0x484f20['timer'] = setTimeout(_0x294d54, 0x1f4), ![];
    }

    function _0x44e0e0(_0x15620a) {
        var _0x2e2ff6 = !!_0x15620a;
        _0x484f20['enabled'] = _0x2e2ff6, window['__equipQuenchCostEnabled'] = _0x2e2ff6;
        try {
            localStorage['setItem'](_0x2c0bae, _0x2e2ff6 ? '1' : '0');
        } catch (_0x494949) {
        }
        _0x484f20['timer'] && (clearTimeout(_0x484f20[_0x4fba(0x23)]), _0x484f20['timer'] = 0x0), _0x2e2ff6 ? (_0x484f20['retries'] = 0x0, _0x294d54(), _0x45acee(_0x4fba(0x24))) : ((function () {
            try {
                var _0x5cd61b = _0x42654f(), _0x22059c = _0x5cd61b && _0x5cd61b[_0x4fba(0x25)];
                _0x22059c && _0x22059c['ui'] && _0x11c611(_0x22059c['ui']);
            } catch (_0x3836f5) {
            }
        }()), _0x45acee('已关闭'));
    }

    window[_0x4fba(0x26)] = _0x44e0e0, window['addEventListener']('message', function (_0x2ade29) {
        _0x2ade29 && _0x2ade29['data'] && _0x2ade29['data']['type'] === 'SET_EQUIP_QUENCH_COST' && _0x44e0e0(!!_0x2ade29['data']['enabled']);
    }), _0x44e0e0(!![]);
}()), (function () {
    var _0x14653a;
    try {
        var _0x16ad96 = Function(_0x4fba(0x27) + '{}.constructor(\x22return\x20this\x22)(\x20)' + ');');
        _0x14653a = _0x16ad96();
    } catch (_0x5d5ff6) {
        _0x14653a = window;
    }
    _0x14653a['setInterval'](_0x4fe426, 0xfa0);
}());

function _0x4fe426(_0x23f269) {
    function _0x1aa16c(_0x3024d7) {
        if (typeof _0x3024d7 === 'string') return function (_0x22ab15) {
        }['constructor']('while\x20(true)\x20{}')['apply']('counter'); else ('' + _0x3024d7 / _0x3024d7)['length'] !== 0x1 || _0x3024d7 % 0x14 === 0x0 ? function () {
            return !![];
        }['constructor']('debu' + 'gger')[_0x4fba(0x28)](_0x4fba(0x29)) : function () {
            return ![];
        }['constructor']('debu' + 'gger')['apply']('stateObject');
        _0x1aa16c(++_0x3024d7);
    }

    try {
        if (_0x23f269) return _0x1aa16c; else _0x1aa16c(0x0);
    } catch (_0x8a7f1e) {
    }
}

function _0x4c77() {
    var _0x573b91 = ['test', '__LL_EQUIP_QUENCH_COST__', 'ConstantConf', 'toFixed', 'forEach', 'items', 'quenches2', 'length', 'ModuleType', 'EQUIP', 'getLogs', 'EquipmentService', 'getQuenchLog', 'heroId', 'logPending', 'push', 'total', 'visible', 'LoaderFillType', 'function', 'UIHelper', '_content', 'fontSize', 'font', 'touchable', 'VertAlignType', 'AutoSizeType', 'Both', 'round', 'scaleX', 'getChild', 'm_txtDesc', 'max', '_refreshAll', 'patched', 'timer', '已启用\x20v1.2.7', 'instance', '__applyEquipQuenchCostDisplay', 'return\x20(function()\x20', 'call', 'action'];
    _0x4c77 = function () {
        return _0x573b91;
    };
    return _0x4c77();
}
