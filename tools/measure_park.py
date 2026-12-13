"""Report in-game bounds for placed park.bin models, in world units.

Usage: python tools/measure_park.py [unit/placement ...]
Include all the tiers of each mesh, not just the footprint. The reported
local scene is not a historical survey. Props modelled in JS are separate.
"""
import argparse
import gzip
import json
import math
from pathlib import Path
import re
import struct

ROOT = Path(__file__).resolve().parents[1]


def measure(data, groups, group, slot):
    count, _, copies, origin, step, coords, _, _, matrices, title = groups[group]
    if not 0 <= slot < copies:
        raise ValueError(f'{title} has {copies} placements')
    m = struct.unpack_from('<16f', data, matrices + slot * 64)
    if group == 7 and 35 <= slot <= 37:
        source = (ROOT / 'src/palaces/bitong.js').read_text(encoding='utf8')
        plan = source.split('const bitongSize=', 1)[1].split(';', 1)[0]
        m = list(m)
        m[0], m[5], m[10] = map(float, plan.strip('[]').split(','))
    if group == 7 and 38 <= slot <= 41:
        source = (ROOT / 'src/palaces/qinzheng.js').read_text(encoding='utf8')
        plan = json.loads(source.split('const qinSizes=', 1)[1].split(';', 1)[0])
        m = list(m)
        m[0], m[5], m[10] = plan[slot - 38]
    if (group == 7 and 50 <= slot <= 52) or (group == 8 and slot in (54, 55)):
        source = (ROOT / 'src/palaces/wuling.js').read_text(encoding='utf8')
        sizes = json.loads(re.sub(r'(?<![0-9])\.(?=\d)', '0.',
                           source.split('const wulingSizes=', 1)[1].split(';', 1)[0]))
        ix = slot - (50 if group == 7 else 51)
        x, z, w, h, d, base = sizes[ix]
        yaw = math.radians(-3)
        a = yaw + [0, 1, -1, 0, 0][ix] * math.pi / 2
        c, s = math.cos(a), math.sin(a)
        m = (c*w, 0, s*d, -989.82 + x*math.cos(yaw) + z*math.sin(yaw),
             0, h, 0, base, -s*w, 0, c*d, -516.06 + z*math.cos(yaw) - x*math.sin(yaw), 0, 0, 0, 1)
    if group == 35 and slot == 0:
        title += '（已撤下，列出旧尺寸）'
    if (group == 7 and 26 <= slot <= 28) or (group == 8 and slot in (34, 35)):
        source = (ROOT / 'src/palaces/chang.js').read_text(encoding='utf8')
        sizes = json.loads(source.split('const changSizes=', 1)[1].split(';', 1)[0])
        w, h, d = sizes[2 if group == 8 else int(slot != 26)]
        m = list(m)
        for col, width in ((0, w), (2, d)):
            factor = width / math.hypot(m[col], m[col + 8])
            m[col] *= factor
            m[col+8] *= factor
        m[5] = h
    if (group == 7 and 23 <= slot <= 25) or (group == 8 and slot in (32, 33)):
        source = (ROOT / 'src/palaces/ru.js').read_text(encoding='utf8')
        depths = json.loads(source.split('const ruDepth=', 1)[1].split(';', 1)[0])
        factor = depths[2 if group == 8 else int(slot != 23)] / math.hypot(m[2], m[10])
        m = list(m)
        m[2] *= factor
        m[10] *= factor
    if group == 9 and slot in (69, 70):
        source = (ROOT / 'src/palaces/tan.js').read_text(encoding='utf8')
        x, z = json.loads(source.split('const tanRocks=', 1)[1].split(';', 1)[0])[slot - 69]
        a = math.radians(1)
        m = list(m)
        m[3], m[7] = -854.46 + x*math.cos(a) + z*math.sin(a), -.0623
        m[11] = -45.12 + z*math.cos(a) - x*math.sin(a)
    if (group, slot) in ((7, 22), (8, 30), (8, 31)):
        source = (ROOT / 'src/palaces/tan.js').read_text(encoding='utf8')
        depths = json.loads(source.split('const tanDepth=', 1)[1].split(';', 1)[0])
        scale = depths[int(group == 8)] / math.hypot(m[2], m[10])
        m = list(m)
        m[2] *= scale
        m[10] *= scale
    if group == 8 and slot in (28, 29):
        source = (ROOT / 'src/palaces/xing.js').read_text(encoding='utf8')
        row = source.split('const xingHomes=[', 1)[1].split('];', 1)[0].splitlines()[slot-27]
        row = row.replace('xingSite.gate', source.split('gate:', 1)[1].split(',', 1)[0])
        x, z, w, h, d = (float(re.search(k + r':([.0-9-]+)', row)[1]) for k in 'xzwhd')
        yaw = math.radians(10)
        a = yaw + (math.pi/2 if slot == 29 else 0)
        c, s = math.cos(a), math.sin(a)
        m = (c*w, 0, s*d, -834.72 + x*math.cos(yaw) + z*math.sin(yaw),
             0, h, 0, .043493, -s*w, 0, c*d, -152.28 + z*math.cos(yaw) - x*math.sin(yaw), 0, 0, 0, 1)
    if group == 8 and 42 <= slot <= 49:
        m = list(m)
        m[5] = .966
    lo, hi = [float('inf')] * 3, [-float('inf')] * 3
    for q in struct.iter_unpack('<3H', memoryview(data)[coords:coords + count * 6]):
        x, y, z = (origin[k] + step[k] * q[k] for k in range(3))
        if group == 7 and slot == 23 and y > 5.05:
            y = 5.05 + (y - 5.05) * .305
        if group == 8 and slot in (28, 29) and y > 4.32:
            y = 4.32 + (y - 4.32) * .72
        if group == 8 and slot == 38 and y > 4.32:
            # Mirror the private, lower two-colour roof in louyueShell.
            y = 4.32 + (y - 4.32) * .8
        if group == 0 and slot == 6 and y > 6.03:
            # Mirror shapeMainGate in src/palaces/forecourt-art.js.
            y = 6.03 + (y - 6.03) * .75
        for i in range(3):
            j = i * 4
            value = x * m[j] + y * m[j+1] + z * m[j+2] + m[j+3]
            lo[i] = min(lo[i], value)
            hi[i] = max(hi[i], value)
    dimensions = ' × '.join(f'{b-a:.3f}' for a, b in zip(lo, hi))
    print(f'{group}/{slot}  {title}  ({m[3]:.2f}, {m[11]:.2f})  {dimensions}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('models', nargs='*', default=['0/6', '7/3', '7/14', '0/5', '6/0'])
    args = parser.parse_args()
    code = (ROOT / 'src/core/park.js').read_text(encoding='utf8')
    raw = code.split('D8={units:', 1)[1]
    groups, _ = json.JSONDecoder().raw_decode(re.sub(r'(?<![0-9])\.(?=\d)', '0.', raw))
    data = gzip.decompress((ROOT / 'assets/world/park.bin').read_bytes())
    print('模型组/实例  名称  中心 (X, Z)  世界包围盒 X × Y × Z')
    for key in args.models:
        if not re.fullmatch(r'\d+/\d+', key):
            parser.error('Use group/slot, e.g. 7/3')
        group, slot = map(int, key.split('/'))
        if group >= len(groups):
            parser.error('Unknown group')
        measure(data, groups, group, slot)


if __name__ == '__main__':
    main()
