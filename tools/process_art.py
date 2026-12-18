"""assets/source의 원본 그림을 잘라 게임용 파일로 만든다.

  python tools/process_art.py

- bg-level-N.webp       → assets/bg/level-N.webp  (카운터 윗선을 기준으로 띠 모양으로 자름)
- customers-a/b.webp    → assets/customers/cN-{happy,normal,angry}.webp (초록 배경 제거)
"""
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'assets' / 'source'
BG_OUT = ROOT / 'assets' / 'bg'
GUEST_OUT = ROOT / 'assets' / 'customers'

# 배경: 가로 1344 기준으로 맞춘 뒤, 카운터 윗선이 위에서 CT px에 오도록 W x H로 자른다.
# 오른쪽 아래의 생성기 워터마크(✦, x≈1220)가 들어가지 않도록 오른쪽 끝을 잘라 낸다.
BW, W, H, CT = 1344, 1190, 600, 510
MOODS = ['happy', 'normal', 'angry']
CANVAS = 512


def counter_top(rgb):
    """카운터 윗면의 진한 외곽선(가로로 긴 어두운 줄)의 y를 찾는다."""
    h = rgb.shape[0]
    lum = rgb.mean(axis=2)
    y0, y1 = int(h * 0.78), int(h * 0.93)
    rows = lum[y0:y1, int(rgb.shape[1] * 0.05):int(rgb.shape[1] * 0.85)].mean(axis=1)
    return y0 + int(rows.argmin())


def do_backgrounds():
    BG_OUT.mkdir(parents=True, exist_ok=True)
    for src in sorted(SRC.glob('bg-level-[0-9].webp')):
        level = src.stem.split('-')[-1]
        im = Image.open(src).convert('RGB')
        im = im.resize((BW, round(im.height * BW / im.width)), Image.LANCZOS)
        ct = counter_top(np.asarray(im, dtype=np.float32))
        top = max(0, min(ct - CT, im.height - H))
        im.crop((0, top, W, top + H)).save(BG_OUT / f'level-{level}.webp', quality=86)
        print(f'level-{level}: counter line y={ct}, crop top={top}')


def chroma(im):
    """초록 배경을 투명하게 만들고, 가장자리에 묻은 초록빛을 뺀다."""
    a = np.asarray(im.convert('RGB'), dtype=np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    green = g - np.maximum(r, b)
    alpha = np.clip(1 - (green - 40) / 80, 0, 1)
    a[..., 1] = np.where(green > 0, np.maximum(r, b), g)
    return np.dstack([a, alpha * 255]).astype(np.uint8)


def split(occ, n):
    """빈 줄(occ==0)이 가장 길게 이어진 곳 n-1군데에서 나눈다."""
    runs, start = [], None
    for i, v in enumerate(list(occ) + [1]):
        if v == 0 and start is None:
            start = i
        elif v != 0 and start is not None:
            if start > 0 and i < len(occ):
                runs.append((i - start, (start + i) // 2))
            start = None
    cuts = sorted(m for _, m in sorted(runs, reverse=True)[: n - 1])
    return [0, *cuts, len(occ)]


def do_customers():
    GUEST_OUT.mkdir(parents=True, exist_ok=True)
    for sheet, first in (('customers-a', 1), ('customers-b', 5)):
        rgba = chroma(Image.open(SRC / f'{sheet}.webp'))
        solid = rgba[..., 3] > 128
        xs = split((solid.sum(axis=0) > 2).astype(int), 3)
        ys = split((solid.sum(axis=1) > 2).astype(int), 4)
        cells = []
        for row in range(4):
            for col in range(3):
                y0, y1, x0, x1 = ys[row], ys[row + 1], xs[col], xs[col + 1]
                m = solid[y0:y1, x0:x1]
                rr = np.where(m.sum(axis=1) > 2)[0]
                cc = np.where(m.sum(axis=0) > 2)[0]
                top, bottom = y0 + rr[0], y0 + rr[-1]
                # 몸통 아래 끝(평평하게 잘린 가슴선)의 가운데를 기준점으로 삼는다
                base = np.where(solid[bottom - 3:bottom + 1, x0:x1].any(axis=0))[0]
                cx = x0 + (base[0] + base[-1]) / 2
                cells.append((row, col, top, bottom, x0 + cc[0], x0 + cc[-1], cx))
        tallest = max(c[3] - c[2] for c in cells)
        widest = max(max(c[6] - c[4], c[5] - c[6]) for c in cells)
        scale = min((CANVAS - 24) / tallest, (CANVAS / 2 - 4) / widest)
        for row, col, top, bottom, left, right, cx in cells:
            piece = Image.fromarray(rgba[top:bottom + 1, left:right + 1], 'RGBA')
            piece = piece.resize((round(piece.width * scale), round(piece.height * scale)), Image.LANCZOS)
            out = Image.new('RGBA', (CANVAS, CANVAS), (0, 0, 0, 0))
            out.paste(piece, (round(CANVAS / 2 - (cx - left) * scale), CANVAS - piece.height), piece)
            out.save(GUEST_OUT / f'c{first + row}-{MOODS[col]}.webp', quality=90)
        print(f'{sheet}: cols {xs}, rows {ys}, scale {scale:.2f}')


if __name__ == '__main__':
    do_backgrounds()
    do_customers()
