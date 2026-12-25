#!/usr/bin/env python3
"""Pack CHT Canvas into one HTML file for publishing as a Claude artifact.
Usage: python3 build.py out.html"""
import re, sys, pathlib
root = pathlib.Path(__file__).parent
html = (root / 'index.html').read_text()
links = '\n'.join(re.findall(r'<link (?:rel="preconnect"|id="gfonts").*?>', html))
body = html[html.index('<body>') + 6:html.index('<script src=')]
scripts = []
for src in re.findall(r'<script src="([^"]+)"', html):
    f = root / src
    if not f.exists():  # client photos stay out of the repository, so that file may be missing
        print('skipped', src); continue
    scripts.append('<script>\n' + f.read_text().replace('</script', '<\\/script') + '\n</script>')
out = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>CHT Canvas</title>
<meta name="claude:search" content="Social media studio for Chicagoland Home + Theatre. Turns project photos and a short brief into branded carousels, Stories and Reels with captions for each platform. Includes a content planner and calendar, an idea bank, brand checks, platform previews and bulk creation from a sheet.">
<meta name="viewport" content="width=device-width, initial-scale=1">
{links}
<style>:root{{color-scheme:light;}}
{(root / 'css/app.css').read_text()}</style>
</head>
<body>{body}{chr(10).join(scripts)}
</body>
</html>'''
pathlib.Path(sys.argv[1]).write_text(out)
print(sys.argv[1], round(len(out.encode()) / 1e6, 2), 'MB', len(scripts), 'scripts')
