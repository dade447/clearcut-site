/* ClearCut Web — technical drawings for each trade.
   Each function returns SVG markup for a 640 × 420 viewBox.
   Class "dw" = stroke drawn on with DrawSVG; "df" = faded in (text, hatching, dashed lines). */
(function () {
  'use strict';
  var r1 = function (v) { return Math.round(v * 10) / 10; };

  function cls(c, draw) {
    c = c || '';
    var fade = /d-dash|d-hatch|d-solid|d-mask/.test(c) || draw === false;
    return (fade ? 'df ' : 'dw ') + c;
  }
  function L(x1, y1, x2, y2, c) { return '<line class="d-ln ' + cls(c) + '" x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '"/>'; }
  function P(d, c) { return '<path class="d-ln ' + cls(c) + '" d="' + d + '"/>'; }
  function R(x, y, w, h, c, rx) { return '<rect class="d-ln ' + cls(c) + '" x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '"' + (rx ? ' rx="' + rx + '"' : '') + '/>'; }
  function C(cx, cy, r, c) { return '<circle class="d-ln ' + cls(c) + '" cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(r) + '"/>'; }
  function E(cx, cy, rx, ry, c) { return '<ellipse class="d-ln ' + cls(c) + '" cx="' + r1(cx) + '" cy="' + r1(cy) + '" rx="' + rx + '" ry="' + ry + '"/>'; }
  function T(x, y, s, c, anchor, rot) {
    return '<text class="df d-txt ' + (c || '') + '" x="' + r1(x) + '" y="' + r1(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (rot ? ' transform="rotate(' + rot + ' ' + r1(x) + ' ' + r1(y) + ')"' : '') + '>' + s + '</text>';
  }
  function fill(d, pattern, c) { return '<path class="df d-hatch ' + (c || '') + '" d="' + d + '" fill="url(#' + pattern + ')"/>'; }
  function mask(x, y, w, h) { return '<rect class="df d-mask" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>'; }
  function rectD(x, y, w, h) { return 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h' + (-w) + 'Z'; }

  // Dimension lines with 45° architectural ticks
  function dimH(x1, x2, y, label, extFrom) {
    var s = '';
    if (extFrom != null) { s += L(x1, extFrom, x1, y + 5, 'd-dim d-thin') + L(x2, extFrom, x2, y + 5, 'd-dim d-thin'); }
    s += L(x1, y, x2, y, 'd-dim') + L(x1 - 4, y + 4, x1 + 4, y - 4, 'd-dim') + L(x2 - 4, y + 4, x2 + 4, y - 4, 'd-dim');
    s += T((x1 + x2) / 2, y - 6, label, 'd-txt--dim', 'middle');
    return s;
  }
  function dimV(y1, y2, x, label, extFrom) {
    var s = '';
    if (extFrom != null) { s += L(extFrom, y1, x + 5, y1, 'd-dim d-thin') + L(extFrom, y2, x + 5, y2, 'd-dim d-thin'); }
    s += L(x, y1, x, y2, 'd-dim') + L(x - 4, y1 + 4, x + 4, y1 - 4, 'd-dim') + L(x - 4, y2 + 4, x + 4, y2 - 4, 'd-dim');
    var my = (y1 + y2) / 2;
    s += T(x - 7, my, label, 'd-txt--dim', 'middle', -90);
    return s;
  }
  function leader(x1, y1, x2, y2, label, anchor) {
    var tx = anchor === 'end' ? x2 - 6 : x2 + 6;
    return '<circle class="df d-solid" cx="' + x1 + '" cy="' + y1 + '" r="2.4"/>' + L(x1, y1, x2, y2, 'd-dim d-thin') + T(tx, y2 + 3.5, label, 'd-txt--sm', anchor || 'start');
  }
  function wave(x0, x1, base, amp, k, ph) {
    var pts = [];
    for (var x = x0; x <= x1 + 0.1; x += 20) pts.push([x, base + amp * Math.sin(x * k + ph) + amp * 0.4 * Math.sin(x * k * 2.3 + ph * 1.7)]);
    return pts;
  }
  function poly(pts, start) { return pts.map(function (p, i) { return (i === 0 && start !== false ? 'M' : 'L') + r1(p[0]) + ' ' + r1(p[1]); }).join(' '); }

  var DEFS = '<defs>' +
    '<pattern id="h-diag" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#6EE7B7" stroke-opacity=".35" stroke-width="1"/></pattern>' +
    '<pattern id="h-cross" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V9M0 0H9" stroke="#6EE7B7" stroke-opacity=".28" stroke-width="1" fill="none"/></pattern>' +
    '<pattern id="h-dots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".9" fill="#6EE7B7" fill-opacity=".45"/><circle cx="6" cy="6" r=".7" fill="#6EE7B7" fill-opacity=".3"/></pattern>' +
    '<pattern id="h-dash" width="16" height="7" patternUnits="userSpaceOnUse"><line x1="1" y1="3.5" x2="9" y2="3.5" stroke="#6EE7B7" stroke-opacity=".35" stroke-width="1"/></pattern>' +
    '<pattern id="h-grass" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M2 8l1.5-4M6 9l1-3" stroke="#6EE7B7" stroke-opacity=".32" stroke-width=".9" fill="none"/></pattern>' +
    '</defs>';

  var D = {};

  /* 05/A Palisade fence elevation */
  D.fencing = function () {
    var s = '', posts = [60, 230, 400, 570];
    s += fill(rectD(20, 330, 600, 24), 'h-diag');
    s += L(20, 330, 620, 330, 'd-bold');
    posts.forEach(function (x) { s += R(x - 16, 330, 32, 50, 'd-dash'); });
    for (var b = 0; b < 3; b++) {
      var a = posts[b], z = posts[b + 1];
      s += R(a + 5, 136, z - a - 10, 6) + R(a + 5, 290, z - a - 10, 6);
      var d = '';
      for (var x = a + 14; x <= z - 24; x += 17) {
        d += 'M' + x + ' 322V126l2.8 5 2.7-15 2.8 15 2.7-5V322';
      }
      s += P(d, 'd-thin');
    }
    posts.forEach(function (x) { s += R(x - 5, 104, 10, 226); });
    s += dimH(230, 400, 80, '2 400', 100);
    s += dimV(116, 330, 606, '1 800', 580);
    s += leader(96, 118, 40, 58, 'W-section pale');
    s += leader(570, 106, 470, 58, 'Steel post', 'start');
    s += leader(405, 364, 440, 404, 'Concrete footing');
    s += leader(190, 293, 210, 404, 'Horizontal rail');
    s += T(28, 322, 'GL', 'd-txt--sm');
    return { svg: s, title: 'W-pale palisade · elevation', id: '05/A', scale: '1:50', label: 'Palisade fence elevation with posts, rails and footings' };
  };

  /* 05/B Herringbone driveway plan */
  D.paving = function () {
    var s = '', x0 = 70, y0 = 60, w = 500, h = 290, c = 14;
    var ix = x0 + c, iy = y0 + c, iw = w - 2 * c, ih = h - 2 * c;
    s += '<clipPath id="cp-pave"><rect x="' + ix + '" y="' + iy + '" width="' + iw + '" height="' + ih + '"/></clipPath>';
    var d = '';
    for (var col = 0; col * 24 < iw; col++) {
      var cx = ix + col * 24, dir = col % 2 ? 1 : -1;
      for (var y = iy - 24; y < iy + ih + 24; y += 16) d += 'M' + cx + ' ' + y + 'l24 ' + (24 * dir);
    }
    s += '<g clip-path="url(#cp-pave)">' + P(d, 'd-thin') + '</g>';
    var cols = '';
    for (var k = 1; k * 24 < iw; k++) cols += 'M' + (ix + k * 24) + ' ' + iy + 'V' + (iy + ih);
    s += P(cols, 'd-thin');
    var sc = '';
    for (var x = x0; x <= x0 + w; x += c) sc += 'M' + x + ' ' + y0 + 'v' + c + 'M' + x + ' ' + (y0 + h - c) + 'v' + c;
    for (var yy = y0 + c; yy <= y0 + h - c; yy += c) sc += 'M' + x0 + ' ' + yy + 'h' + c + 'M' + (x0 + w - c) + ' ' + yy + 'h' + c;
    s += P(sc, 'd-thin');
    s += R(x0, y0, w, h, 'd-bold') + R(ix, iy, iw, ih);
    s += L(ix + iw - 20, iy, ix + iw - 20, iy + ih, 'd-dash');
    s += P('M300 205H470M458 198l12 7-12 7', 'd-bold');
    s += T(385, 196, 'Fall 1:60', 'd-txt--dim', 'middle');
    s += dimH(x0, x0 + w, 36, '6 000', 52);
    s += dimV(y0, y0 + h, 604, '4 500', 578);
    s += leader(110, 343, 100, 398, 'Soldier course');
    s += leader(240, 290, 250, 398, '200 × 100 pavers');
    s += leader(536, 330, 450, 398, 'Channel drain');
    return { svg: s, title: 'Driveway plan · herringbone 45°', id: '05/B', scale: '1:100', label: 'Driveway paving plan in herringbone pattern with drainage fall' };
  };

  /* 05/C Borehole section */
  D.borehole = function () {
    var s = '';
    var w1 = wave(20, 620, 152, 5, .018, 1), w2 = wave(20, 620, 214, 7, .014, 2.2), w3 = wave(20, 620, 300, 9, .011, .4);
    var top = [[20, 110], [620, 110]], bot = [[20, 400], [620, 400]];
    function band(a, b, pat) { return fill(poly(a) + ' ' + poly(b.slice().reverse(), false) + ' Z', pat); }
    s += band(top, w1, 'h-dots') + band(w1, w2, 'h-dash') + band(w2, w3, 'h-diag') + band(w3, bot, 'h-cross');
    s += mask(292, 70, 40, 330);
    s += P(poly(w1), 'd-thin') + P(poly(w2), 'd-thin') + P(poly(w3), 'd-thin');
    var g = '';
    for (var x = 24; x < 610; x += 18) if (x < 286 || x > 340) g += 'M' + x + ' 110l3-7M' + (x + 5) + ' 110l1-5';
    s += P(g, 'd-thin');
    s += L(20, 110, 290, 110, 'd-bold') + L(334, 110, 620, 110, 'd-bold');
    s += L(300, 70, 300, 382) + L(324, 70, 324, 382) + L(300, 382, 324, 382);
    var sl = '';
    for (var y = 300; y <= 370; y += 7) sl += 'M300 ' + y + 'h5M319 ' + y + 'h5';
    s += P(sl, 'd-thin');
    s += L(312, 346, 312, 78, 'd-thin');
    s += R(304, 346, 16, 26);
    s += R(292, 70, 40, 40);
    s += P('M332 84H430V64', '');
    s += R(430, 26, 92, 74, '', 6) + L(430, 44, 522, 44, 'd-thin');
    s += L(20, 252, 290, 252, 'd-dash') + L(334, 252, 620, 252, 'd-dash');
    s += P('M404 238l8 12 8-12Z', '') + L(404, 256, 420, 256, 'd-thin') + L(407, 260, 417, 260, 'd-thin');
    s += T(430, 247, 'Static water level', 'd-txt--sm');
    s += dimV(110, 382, 262, '± 80 m', 298);
    s += T(30, 136, 'Topsoil', 'd-txt--sm') + T(30, 190, 'Clay', 'd-txt--sm') + T(30, 284, 'Weathered rock', 'd-txt--sm') + T(30, 356, 'Bedrock', 'd-txt--sm');
    s += leader(320, 360, 440, 330, 'Submersible pump');
    s += leader(324, 330, 440, 300, 'Slotted casing');
    s += T(476, 18, 'Storage tank', 'd-txt--sm', 'middle');
    return { svg: s, title: 'Borehole · section', id: '05/C', scale: 'NTS', label: 'Borehole cross-section through soil layers to the water table' };
  };

  /* 05/D Solar PV array section */
  D.solar = function () {
    var s = '';
    var R0 = [90, 330], R1 = [470, 145];
    var dx = R1[0] - R0[0], dy = R1[1] - R0[1], len = Math.sqrt(dx * dx + dy * dy);
    var u = [dx / len, dy / len], n = [u[1], -u[0]];
    if (n[1] > 0) n = [-n[0], -n[1]];
    s += fill(rectD(40, 380, 580, 22), 'h-diag');
    s += L(40, 380, 620, 380, 'd-bold');
    s += L(R0[0], R0[1], R1[0], R1[1], 'd-bold');
    s += L(R0[0] + 6, R0[1] + 12, R1[0], R1[1] + 13);
    s += L(100, 336, 100, 380) + L(470, 145, 470, 380);
    var d = '', mounts = '', mids = [];
    for (var k = 0; k < 3; k++) {
      var t0 = 0.1 + k * 0.28, t1 = t0 + 0.25;
      var A = [R0[0] + dx * t0 + n[0] * 12, R0[1] + dy * t0 + n[1] * 12];
      var B = [R0[0] + dx * t1 + n[0] * 12, R0[1] + dy * t1 + n[1] * 12];
      var A2 = [A[0] + n[0] * 9, A[1] + n[1] * 9], B2 = [B[0] + n[0] * 9, B[1] + n[1] * 9];
      d += 'M' + r1(A[0]) + ' ' + r1(A[1]) + 'L' + r1(B[0]) + ' ' + r1(B[1]) + 'L' + r1(B2[0]) + ' ' + r1(B2[1]) + 'L' + r1(A2[0]) + ' ' + r1(A2[1]) + 'Z';
      [0.2, 0.8].forEach(function (f) {
        var px = A[0] + (B[0] - A[0]) * f, py = A[1] + (B[1] - A[1]) * f;
        mounts += 'M' + r1(px) + ' ' + r1(py) + 'L' + r1(px - n[0] * 12) + ' ' + r1(py - n[1] * 12);
      });
      mids.push([(A2[0] + B2[0]) / 2, (A2[1] + B2[1]) / 2]);
    }
    s += P(d, 'd-bold') + P(mounts, 'd-thin');
    s += C(566, 70, 18);
    var rays = '';
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; rays += 'M' + r1(566 + Math.cos(a) * 25) + ' ' + r1(70 + Math.sin(a) * 25) + 'L' + r1(566 + Math.cos(a) * 34) + ' ' + r1(70 + Math.sin(a) * 34); }
    s += P(rays, 'd-thin');
    mids.forEach(function (m) { s += L(548, 80, m[0], m[1], 'd-dash d-thin'); });
    s += L(90, 330, 200, 330, 'd-dash d-thin');
    var ang = Math.atan2(-dy, dx);
    s += P('M160 330A70 70 0 0 0 ' + r1(90 + 70 * Math.cos(ang)) + ' ' + r1(330 - 70 * Math.sin(ang)), 'd-dim');
    s += T(172, 320, '26°', 'd-txt--dim');
    s += R(492, 250, 48, 36) + R(492, 306, 48, 56);
    s += P('M470 186H510V250', 'd-dash d-thin');
    s += T(516, 272, 'Inverter', 'd-txt--sm', 'middle') + T(516, 338, 'Battery', 'd-txt--sm', 'middle');
    s += leader(mids[1][0] - 20, mids[1][1] + 4, 170, 150, 'PV modules', 'end');
    s += T(120, 404, 'Tilt ≈ latitude (Gauteng 26° S)', 'd-txt--sm');
    s += T(588, 110, 'Sun', 'd-txt--sm', 'middle');
    return { svg: s, title: 'PV array · section', id: '05/D', scale: '1:50', label: 'Solar panel array on a roof tilted at 26 degrees, with inverter and battery' };
  };

  /* 05/E Sliding gate elevation */
  D.gates = function () {
    var s = '';
    s += fill(rectD(20, 340, 600, 22), 'h-diag');
    s += L(20, 340, 620, 340, 'd-bold');
    s += fill(rectD(40, 110, 50, 230), 'h-cross') + R(40, 110, 50, 230, 'd-bold');
    s += fill(rectD(560, 110, 50, 230), 'h-cross') + R(560, 110, 50, 230, 'd-bold');
    s += R(140, 150, 370, 176, 'd-bold');
    var bars = '', spikes = '';
    for (var x = 158; x < 510; x += 18) { bars += 'M' + x + ' 150V326'; spikes += 'M' + (x - 4) + ' 150L' + x + ' 139L' + (x + 4) + ' 150'; }
    s += P(bars, 'd-thin') + P(spikes, 'd-thin');
    s += L(140, 240, 510, 240);
    var rack = 'M140 320';
    for (var rx = 140; rx < 510; rx += 8) rack += 'l4-4 4 4';
    s += P(rack, 'd-thin');
    s += C(176, 331, 9) + C(470, 331, 9);
    s += R(96, 296, 34, 34);
    s += R(86, 296, 6, 10) + R(554, 296, 6, 10);
    s += L(92, 301, 554, 301, 'd-dash d-thin');
    s += P('M372 118H250M262 111l-12 7 12 7', 'd-bold');
    s += T(311, 108, 'Slides open', 'd-txt--dim', 'middle');
    s += dimH(90, 560, 76, '4 000 opening', 104);
    s += dimV(150, 340, 626, '1 800', 614);
    s += leader(113, 322, 60, 398, 'Gate motor');
    s += leader(300, 318, 300, 398, 'Toothed rack');
    s += leader(470, 340, 470, 398, 'Guide wheel');
    s += leader(530, 301, 560, 398, 'Safety beam');
    return { svg: s, title: 'Sliding gate · elevation', id: '05/E', scale: '1:50', label: 'Sliding gate elevation with motor, rack, wheels and safety beam' };
  };

  /* 05/F Garden plan */
  D.landscaping = function () {
    var s = '';
    s += R(30, 30, 580, 360, 'd-dash d-thin');
    s += fill(rectD(40, 40, 200, 120), 'h-cross') + R(40, 40, 200, 120, 'd-bold');
    s += T(140, 104, 'House', 'd-txt', 'middle');
    var pg = '';
    for (var px = 250; px <= 340; px += 15) pg += 'M' + px + ' 60V140';
    for (var py = 60; py <= 140; py += 16) pg += 'M250 ' + py + 'H340';
    s += P(pg, 'd-thin') + R(250, 60, 90, 80);
    s += T(295, 154, 'Patio', 'd-txt--sm', 'middle');
    var lawn = 'M90 206C58 258 108 336 214 342S420 352 468 300S514 204 430 194S258 196 204 186S106 176 90 206Z';
    s += fill(lawn, 'h-grass') + P(lawn, '');
    s += T(280, 272, 'Lawn', 'd-txt', 'middle');
    var stones = '', P0 = [300, 146], P1 = [470, 150], P2 = [566, 376];
    for (var i = 0; i < 9; i++) {
      var t = (i + 0.5) / 9, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
      var sx = a * P0[0] + b * P1[0] + c * P2[0], sy = a * P0[1] + b * P1[1] + c * P2[1];
      stones += 'M' + r1(sx - 9) + ' ' + r1(sy - 6) + 'h18v12h-18z';
    }
    s += P(stones, 'd-thin');
    function tree(cx, cy, r) {
      var d = '', steps = 14;
      for (var k = 0; k <= steps; k++) {
        var ang = k / steps * Math.PI * 2, rr = r * (k % 2 ? 0.86 : 1);
        d += (k ? 'L' : 'M') + r1(cx + Math.cos(ang) * rr) + ' ' + r1(cy + Math.sin(ang) * rr);
      }
      return P(d + 'Z', '') + C(cx, cy, r * 0.12, 'd-thin') + L(cx - r * .5, cy, cx + r * .5, cy, 'd-thin') + L(cx, cy - r * .5, cx, cy + r * .5, 'd-thin');
    }
    s += tree(520, 96, 44) + tree(560, 250, 30) + tree(126, 300, 32);
    var shrubs = '';
    [[60, 368], [84, 374], [108, 366], [210, 372], [234, 368], [380, 372], [404, 366]].forEach(function (p) { shrubs += C(p[0], p[1], 9, 'd-thin'); });
    s += shrubs;
    var spr = [[100, 212], [190, 336], [330, 346], [456, 300], [436, 204], [260, 196]];
    s += P(poly(spr) + 'Z', 'd-dash d-thin');
    spr.forEach(function (p) { s += C(p[0], p[1], 3.2); });
    s += P('M592 84V52M584 64l8-12 8 12', 'd-bold') + T(592, 46, 'N', 'd-txt', 'middle');
    s += P('M40 404h100M40 399v10M90 399v10M140 399v10', 'd-dim');
    s += T(40, 418, '0', 'd-txt--sm', 'middle') + T(90, 418, '5', 'd-txt--sm', 'middle') + T(140, 418, '10 m', 'd-txt--sm', 'middle');
    s += leader(506, 128, 420, 60, 'Tree (retain)', 'end');
    s += leader(456, 300, 520, 330, 'Irrigation');
    s += leader(476, 232, 520, 196, 'Stepping stones');
    s += T(36, 26, 'Erf boundary', 'd-txt--sm');
    return { svg: s, title: 'Garden plan · layout', id: '05/F', scale: '1:100', label: 'Garden layout plan with lawn, trees, patio, irrigation and stepping stones' };
  };

  /* 05/G Plumbing isometric + DB board */
  D.plumbing = function () {
    var s = '';
    var ox = 150, oy = 300;
    function iso(x, y, z) { return [ox + (x - y) * 0.866, oy + (x + y) * 0.5 - z]; }
    var pts = [iso(-120, 0, 0), iso(0, 0, 0), iso(160, 0, 0), iso(160, 0, 150), iso(160, -110, 150)];
    s += P(poly(pts), 'd-bold');
    var br = [iso(70, 0, 0), iso(70, 70, 0), iso(70, 70, 40)];
    s += P(poly(br), '');
    pts.slice(1, 4).concat([br[1]]).forEach(function (p) { s += C(p[0], p[1], 4.5); });
    var v = iso(-60, 0, 0);
    s += P('M' + r1(v[0] - 11) + ' ' + r1(v[1] + 1) + 'l0-12 22 12 0-12Z', '');
    var tap = br[2];
    s += P('M' + r1(tap[0]) + ' ' + r1(tap[1]) + 'v-10M' + r1(tap[0] - 8) + ' ' + r1(tap[1] - 10) + 'h16M' + r1(tap[0]) + ' ' + r1(tap[1]) + 'l10 6', '');
    var top = pts[4];
    s += P('M' + r1(top[0] - 20) + ' ' + r1(top[1] - 64) + 'h120a18 30 0 0 1 0 60h-120a18 30 0 0 1 0-60Z', 'd-bold');
    s += E(top[0] - 20, top[1] - 34, 18, 30, 'd-thin');
    s += L(top[0], top[1], top[0], top[1] - 4, '');
    s += T(top[0] + 40, top[1] - 30, 'Geyser', 'd-txt', 'middle');
    s += R(470, 196, 136, 168, 'd-bold') + L(470, 222, 606, 222, 'd-thin');
    s += T(538, 214, 'DB board', 'd-txt--sm', 'middle');
    s += R(484, 234, 30, 44) + R(522, 234, 70, 44);
    var brk = '';
    for (var i = 0; i < 8; i++) brk += 'M' + (486 + i * 15) + ' 292h11v28h-11z';
    s += P(brk, 'd-thin');
    s += L(484, 334, 592, 334, 'd-thin') + L(484, 346, 560, 346, 'd-thin');
    s += P('M470 250C430 250 420 ' + r1(top[1] - 40) + ' ' + r1(top[0] + 118) + ' ' + r1(top[1] - 40), 'd-dash d-thin');
    s += dimV(pts[3][1], pts[2][1], pts[2][0] + 22, '1 500', pts[2][0] + 6);
    s += leader(v[0], v[1] - 6, 70, 230, 'Stopcock', 'end');
    s += leader(pts[0][0] + 8, pts[0][1] + 4, 40, 384, 'Cold supply');
    s += leader(tap[0] + 6, tap[1] - 10, 250, 404, 'Basin mixer');
    s += leader(470, 250, 420, 404, 'Geyser isolator');
    s += T(538, 386, 'COC issued', 'd-txt--dim', 'middle');
    return { svg: s, title: 'Plumbing isometric + DB', id: '05/G', scale: 'NTS', label: 'Isometric plumbing run to a geyser, with an electrical distribution board' };
  };

  /* 05/H Floor plan alterations */
  D.renovations = function () {
    var s = '';
    var walls = 'M60 50h520v320H60Z M72 62v296h496V62Z';
    s += '<path class="df d-hatch" d="' + walls + '" fill="url(#h-diag)" fill-rule="evenodd"/>';
    s += R(60, 50, 520, 320, 'd-bold') + R(72, 62, 496, 296);
    s += mask(140, 356, 60, 18) + mask(380, 46, 100, 20) + mask(56, 130, 20, 80);
    s += L(140, 358, 140, 370) + L(200, 358, 200, 370);
    s += P('M380 50V62M480 50V62M380 56H480M380 53H480M380 59H480', 'd-thin');
    s += P('M60 130H72M60 210H72M66 130V210M63 130V210M69 130V210', 'd-thin');
    s += fill(rectD(296, 62, 8, 178) + rectD(296, 300, 8, 58), 'h-cross');
    s += R(296, 62, 8, 178, 'd-bold') + R(296, 300, 8, 58, 'd-bold');
    s += R(304, 206, 136, 8) + R(500, 206, 68, 8);
    s += L(300, 240, 360, 240) + P('M360 240A60 60 0 0 1 300 300', 'd-dash d-thin');
    s += L(440, 210, 440, 150) + P('M440 150A60 60 0 0 1 500 210', 'd-dash d-thin');
    s += L(140, 370, 140, 310) + P('M140 310A60 60 0 0 1 200 370', 'd-dash d-thin');
    s += R(72, 62, 200, 26, 'd-thin') + R(72, 88, 26, 130, 'd-thin');
    s += R(140, 66, 40, 18, 'd-thin') + C(160, 75, 5, 'd-thin');
    s += C(212, 70, 5, 'd-thin') + C(228, 70, 5, 'd-thin') + C(212, 82, 5, 'd-thin') + C(228, 82, 5, 'd-thin');
    s += R(430, 86, 110, 96, 'd-thin') + R(438, 92, 42, 18, 'd-thin') + R(490, 92, 42, 18, 'd-thin');
    s += R(484, 282, 76, 66, 'd-thin') + R(491, 289, 62, 52, 'd-thin', 22);
    s += E(334, 332, 12, 16, 'd-thin') + R(322, 348, 24, 8, 'd-thin');
    s += R(380, 330, 40, 24, 'd-thin') + C(400, 342, 7, 'd-thin');
    s += T(184, 214, 'Living / kitchen', 'd-txt', 'middle') + T(184, 230, '4.2 × 5.9', 'd-txt--sm', 'middle');
    s += T(366, 116, 'Bedroom', 'd-txt', 'middle');
    s += T(420, 270, 'Bathroom', 'd-txt', 'middle');
    s += dimH(60, 580, 30, '8 400', 46);
    s += dimV(50, 370, 606, '5 200', 584);
    s += leader(300, 150, 250, 404, 'New wall', 'end');
    s += leader(170, 356, 110, 404, 'Entrance', 'end');
    s += leader(430, 50, 470, 18, 'Window');
    return { svg: s, title: 'Floor plan · alterations', id: '05/H', scale: '1:100', label: 'Floor plan showing a new wall, doors, windows and fittings' };
  };

  var INFO = {
    fencing: { q: 'palisade fencing midrand', pages: 'Home · Palisade · ClearVu · Electric fencing · Gallery · Free site quote' },
    paving: { q: 'paving contractors centurion', pages: 'Home · Driveways · Patios · Retaining walls · Gallery · Quote' },
    borehole: { q: 'borehole drilling pretoria', pages: 'Home · Drilling · Pumps & tanks · Water testing · Areas we cover · Quote' },
    solar: { q: 'solar installers fourways', pages: 'Home · Homes · Businesses · Batteries & inverters · Projects · Quote' },
    gates: { q: 'gate motor repairs near me', pages: 'Home · Gate motors · Alarms · CCTV · Call-outs · Quote' },
    landscaping: { q: 'landscaper sandton', pages: 'Home · Garden design · Irrigation · Maintenance · Gallery · Quote' },
    plumbing: { q: 'emergency plumber midrand', pages: 'Home · Plumbing · Geysers · Electrical & COCs · Emergencies · Contact' },
    renovations: { q: 'bathroom renovation fourways', pages: 'Home · Kitchens · Bathrooms · Extensions · Gallery · Quote' }
  };

  window.CCDrawings = {
    keys: Object.keys(D),
    render: function (key) {
      var d = D[key]();
      d.svg = DEFS + d.svg;
      d.info = INFO[key];
      return d;
    }
  };
})();
