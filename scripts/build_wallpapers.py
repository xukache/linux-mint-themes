#!/usr/bin/python3
"""Render the Pineveil lake wallpapers at 3840 × 2160 from vector shapes."""

import random
from pathlib import Path
import gi

gi.require_version("GdkPixbuf", "2.0")
from gi.repository import GdkPixbuf

OUTPUT = Path(__file__).resolve().parents[1] / "wallpapers" / "Pineveil"


def artwork(day):
    """Build the same landscape and palette as the approved Pineveil desktop."""
    rnd = random.Random(26)  # Keep each landscape deterministic across builds.

    def ramp(name, colors, tag="linearGradient", opts='x1="0" y1="0" x2="0" y2="1"'):
        stops = "".join(
            f'<stop offset="{i / (len(colors) - 1)}" stop-color="#{x}"/>'
            for i, x in enumerate(colors)
        )
        return f'<{tag} id="{name}" {opts}>{stops}</{tag}>'

    sky, water, peaks = (
        (
            "94b6c5 c6d7d2 f1e6ca fbe5c8",
            "acc6be 739ba3 628596",
            (
                "a2b8b6 cfd3c0",
                "7a9da2 bbc8bc",
                "61858a a3b7b0",
                "456e78 8baca5",
                "2d5c67 769593",
                "204456 487477",
                "142f3f 2a5055",
            ),
        )
        if day
        else (
            "0d1829 263950 5a7785 989c95",
            "56747d 324f5e 253949",
            (
                "465d74 82919d",
                "364e67 6f858e",
                "2b425d 5f7785",
                "21384e 456571",
                "162d3e 385363",
                "102132 243f4d",
                "0b1924 132934",
            ),
        )
    )
    sun = "fff3cf" if day else "f4eee0"
    s = [
        '<svg width="3840" height="2160" viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg">',
        "<defs>",
        ramp("sky", sky.split()),
        ramp("water", water.split()),
    ]
    for k, p in enumerate(peaks):
        s.append(ramp("r" + str(k), p.split()))
    s += [
        '<radialGradient id="glow"><stop stop-color="#'
        + sun
        + '" stop-opacity=".52"/><stop offset="1" stop-color="#'
        + sun
        + '" stop-opacity="0"/></radialGradient>',
        "</defs>",
        '<rect width="1920" height="707" fill="url(#sky)"/>',
        '<circle cx="1510" cy="208" r="440" fill="url(#glow)"/>',
    ]
    if not day:
        for i in range(250):
            x, y = rnd.uniform(0, 1920), rnd.uniform(50, 425)
            s.append(
                f'<circle cx="{x:.1f}" cy="{y:.1f}" fill="#efefe8" opacity="{rnd.uniform(0.13, 0.75):.2f}" r="{rnd.uniform(0.3, 1.4):.1f}"/>'
            )
    s += ['<circle cx="1510" cy="208" r="65" fill="#' + sun + '"/>']
    for i in range(5):
        x, y, size = [
            (1244, 198, 1.15),
            (1278, 176, 1.3),
            (1317, 174, 0.78),
            (1295, 206, 0.62),
            (1351, 190, 0.54),
        ][i]
        s.append(
            f'<path transform="translate({x} {y}) scale({size})" d="M-13 -4 Q-6 -5 0 0 Q2 -6 11 -7 Q4 -4 0 2 Q-6 -3 -13 -4" fill="#284254" opacity=".86"/>'
        )

    # Displace each section recursively and add overlapping pine silhouettes.
    def ridge(k, anchors, ybottom, rough, trees):
        def split(x, y, xx, yy, a):
            if xx - x <= 3:
                return [(x, y)]
            mx = (x + xx) / 2
            my = (y + yy) / 2 + rnd.uniform(-a, a)
            return split(x, y, mx, my, a * 0.655) + split(mx, my, xx, yy, a * 0.655)

        points = []
        for p, q in zip(anchors, anchors[1:]):
            points += split(*p, *q, rough)
        points.append(anchors[-1])
        line = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in points)
        line += f"L1920 {ybottom} H0Z"
        shapes = []
        if trees:
            for x, y in points:
                if y > ybottom or rnd.random() > 0.54:
                    continue
                h = trees * rnd.uniform(0.15, 1.3)
                if k == 6:
                    h *= min(1, abs(x - 900) / 600)
                w = h * rnd.uniform(0.09, 0.19)
                shapes.append(f"M{x:.1f} {y - h:.1f}")
                for side in (1, -1):
                    levels = [0.25, 0.35, 0.47, 0.55, 0.64, 0.76, 0.88, 0.96]
                    pts = []
                    for t in levels:
                        a = x + side * w * t * rnd.uniform(0.7, 1.3)
                        b = y - h * (1 - t)
                        pts.extend([(a, b), (x + (a - x) * 0.43, b - 0.05 * h)])
                    pts.append((x, y + 5))
                    shapes.append(
                        "L"
                        + " ".join(
                            f"{a:.1f} {b:.1f}" for a, b in (pts if side == 1 else reversed(pts))
                        )
                    )
                shapes.append("Z")
        s.append(f'<path fill="url(#r{k})" d="{line}{"".join(shapes)}"/>')

    ridge(
        0,
        [
            (0, 382),
            (185, 303),
            (320, 361),
            (570, 236),
            (700, 304),
            (814, 278),
            (1060, 432),
            (1350, 311),
            (1460, 361),
            (1725, 213),
            (1920, 331),
        ],
        704,
        18,
        0,
    )
    ridge(
        1,
        [
            (0, 272),
            (142, 347),
            (240, 313),
            (500, 415),
            (680, 377),
            (851, 427),
            (1024, 479),
            (1240, 386),
            (1412, 404),
            (1660, 311),
            (1748, 330),
            (1920, 267),
        ],
        704,
        20,
        0,
    )
    ridge(
        2,
        [
            (0, 443),
            (262, 372),
            (558, 486),
            (746, 453),
            (1015, 540),
            (1320, 522),
            (1538, 429),
            (1750, 386),
            (1920, 319),
        ],
        704,
        12,
        0,
    )
    ridge(
        3,
        [
            (0, 326),
            (150, 391),
            (320, 453),
            (690, 525),
            (880, 598),
            (1083, 631),
            (1224, 579),
            (1417, 543),
            (1525, 489),
            (1696, 475),
            (1920, 367),
        ],
        704,
        19,
        8,
    )
    ridge(
        4,
        [
            (0, 446),
            (210, 520),
            (397, 571),
            (677, 629),
            (990, 728),
            (1150, 675),
            (1560, 580),
            (1720, 496),
            (1920, 456),
        ],
        704,
        9,
        20,
    )
    s.append('<rect y="698" width="1920" height="382" fill="url(#water)"/>')
    # Horizontal reflections on the lake.
    for i in range(750):
        x = rnd.uniform(0, 1920)
        y = rnd.uniform(698, 1080)
        s.append(
            f'<path d="M{x:.1f} {y:.1f}h{rnd.uniform(3, 118):.1f}" stroke="#{sun}" stroke-opacity="{rnd.uniform(0.035, 0.30):.2f}" stroke-width="{rnd.uniform(0.2, 1.55):.2f}"/>'
        )
    ridge(
        5,
        [
            (0, 524),
            (118, 605),
            (379, 691),
            (550, 738),
            (749, 807),
            (1180, 826),
            (1600, 710),
            (1800, 646),
            (1920, 550),
        ],
        754,
        10,
        37,
    )
    ridge(
        6,
        [
            (0, 644),
            (120, 755),
            (320, 824),
            (537, 894),
            (800, 1030),
            (1050, 1155),
            (1376, 1098),
            (1666, 942),
            (1780, 901),
            (1920, 789),
        ],
        1090,
        21,
        130,
    )
    return "".join(s) + "</svg>"


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for mode in ("Light", "Dark"):
        loader = GdkPixbuf.PixbufLoader.new_with_type("svg")
        loader.write(artwork(mode == "Light").encode())
        loader.close()
        image = loader.get_pixbuf()
        assert (image.get_width(), image.get_height()) == (3840, 2160)
        target = OUTPUT / f"Pineveil-{mode}.png"
        image.savev(str(target), "png", [], [])
        print(target.name)


if __name__ == "__main__":
    main()
