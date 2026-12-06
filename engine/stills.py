"""python3 stills.py films/x.html outdir t1 t2 ... → JPEG à ces instants + planche contact."""
import asyncio, sys, os
from capture import serve
from playwright.async_api import async_playwright
from PIL import Image

async def main(page_name, outdir, ts):
    os.makedirs(outdir, exist_ok=True)
    port = serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        pg = await b.new_page(viewport={"width": 1080, "height": 1920})
        pg.on("console", lambda m: print("console:", m.text) if m.type == "error" else None)
        pg.on("pageerror", lambda e: print("PAGEERROR:", e))
        await pg.goto(f"http://127.0.0.1:{port}/{page_name}")
        await pg.wait_for_function("window.ready === true", timeout=90000)
        files = []
        for t in ts:
            await pg.evaluate(f"window.renderAt({t})")
            f = f"{outdir}/s_{t:05.2f}.jpg"; await pg.screenshot(path=f, type="jpeg", quality=85); files.append(f)
        await b.close()
    ims = [Image.open(f).resize((270, 480)) for f in files]
    cols = 6; rows = (len(ims) + cols - 1) // cols
    sheet = Image.new("RGB", (270 * cols, 480 * rows))
    for i, im in enumerate(ims): sheet.paste(im, ((i % cols) * 270, (i // cols) * 480))
    sheet.save(f"{outdir}/sheet.jpg", quality=85)

if __name__ == "__main__":
    asyncio.run(main(sys.argv[1], sys.argv[2], [float(x) for x in sys.argv[3:]]))
