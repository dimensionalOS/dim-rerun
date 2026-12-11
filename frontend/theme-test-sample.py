# frontend/public/theme-test/sample.rrd: a small fixed Rerun recording for theme-test.html (a room scan, a robot path, a box),
# all static, so the viewer has no timeline to play and every load looks the same. Rerun 0.32 (the web viewer's version): `python theme-test-sample.py` with rerun-sdk==0.32.0 installed
import math, rerun as rr, numpy as np
rr.init("theme_test", recording_id="theme-test")
rr.save(__file__.replace("theme-test-sample.py", "public/theme-test/sample.rrd"))
pts = []
for x in np.arange(-6, 6.01, 0.25):
    for y in np.arange(-4, 4.01, 0.25):
        pts.append((x, y, 0))
for z in np.arange(0, 2.01, 0.25):
    for x in np.arange(-6, 6.01, 0.25):
        pts += [(x, -4, z), (x, 4, z)]
    for y in np.arange(-4, 4.01, 0.25):
        pts += [(-6, y, z), (6, y, z)]
pts = np.array(pts, dtype=np.float32)
colors = np.stack([np.clip(pts[:, 2] / 2, 0, 1) * 255, 120 + 0 * pts[:, 2], 255 - np.clip(pts[:, 2] / 2, 0, 1) * 200], 1).astype(np.uint8)
rr.log("world/scan", rr.Points3D(pts, colors=colors, radii=0.04), static=True)
rr.log("world/box", rr.Boxes3D(centers=[[2, 1, 0.5]], half_sizes=[[0.6, 0.4, 0.5]], colors=[[230, 140, 60]]), static=True)
path = [(4 * math.cos(t / 20 * math.tau), 2.5 * math.sin(t / 20 * math.tau), 0.1) for t in range(21)]
rr.log("world/path", rr.LineStrips3D([path[:14]], colors=[[80, 200, 255]]), static=True)
rr.log("world/robot", rr.Points3D([path[13]], radii=0.2, colors=[[80, 200, 255]]), static=True)
