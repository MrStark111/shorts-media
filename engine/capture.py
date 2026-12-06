"""Capture image par image d'une page three.js (window.renderAt(t)) vers ffmpeg.
Usage : python3 capture.py page.html out.mp4 t0 t1 [fps] [W H]"""
import asyncio, subprocess, sys, os, http.server, threading, functools, time
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.abspath(__file__))

def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    h.func.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv.server_address[1]

async def main(page_name, out, t0, t1, fps=30, W=720, H=1280):
    port = serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome",
                                    args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        pg = await b.new_page(viewport={"width": W, "height": H})
        pg.on("console", lambda m: print("console:", m.text) if m.type in ("error", "warning") else None)
        await pg.goto(f"http://127.0.0.1:{port}/{page_name}")
        await pg.wait_for_function("window.ready === true", timeout=60000)
        tmp = out.replace(".mp4", ".part.mp4")
        ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(fps), "-c:v", "mjpeg", "-i", "-",
                               "-vf", "scale=1080:1920:flags=lanczos", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", tmp],
                              stdin=subprocess.PIPE)
        st = time.time()
        n0, n1 = round(t0 * fps), round(t1 * fps)
        for i in range(n0, n1):
            await pg.evaluate(f"window.renderAt({i / fps})")
            ff.stdin.write(await pg.screenshot(type="jpeg", quality=92))
            if (i - n0) % 60 == 0:
                print(f"{out}: frame {i - n0}/{n1 - n0}  {(time.time() - st) / max(1, i - n0 + 1):.2f}s/frame", flush=True)
        ff.stdin.close(); ff.wait(); await b.close()
        assert ff.returncode == 0
        os.replace(tmp, out)

if __name__ == "__main__":
    a = sys.argv
    asyncio.run(main(a[1], a[2], float(a[3]), float(a[4]), *(int(x) for x in a[5:])))
