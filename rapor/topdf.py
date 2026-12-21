import sys, re, subprocess, pymupdf, pathlib
d = pathlib.Path(sys.argv[1]); out = pathlib.Path(sys.argv[2])
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
html = d / "rapor.html"; tmp = d / "tmp.pdf"

def render(src):
    subprocess.run([EDGE, "--headless", "--disable-gpu", "--no-pdf-header-footer",
                    f"--print-to-pdf={tmp}", src.as_uri()], check=True, capture_output=True)
    return pymupdf.open(tmp)

h = html.read_text(encoding="utf-8")
heads = re.findall(r'<h[12] id="([^"]+)"[^>]*>([^<]+)</h[12]>', h)
doc = render(html)
pages = {}
for hid, title in heads:
    t = title.replace("&amp;", "&")
    for i in range(2, len(doc)):
        if any(b[4].strip().startswith(t) for b in doc[i].get_text("blocks")):
            pages[hid] = i + 1; break
doc.close()
for hid, pg in pages.items():
    h = h.replace(f'data-for="{hid}"></span>', f'data-for="{hid}">{pg}</span>')
html2 = d / "rapor2.html"; html2.write_text(h, encoding="utf-8")
doc = render(html2)
for i, pg in enumerate(doc):
    if i == 0: continue
    r = pg.rect
    pg.insert_textbox(pymupdf.Rect(0, r.height - 50, r.width, r.height - 30), str(i + 1),
                      fontname="tiro", fontsize=11, align=1)
doc.save(out); print(len(doc), "pages;", {k: v for k, v in pages.items()})
