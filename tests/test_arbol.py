from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright, expect

server = ThreadingHTTPServer(('127.0.0.1', 0), SimpleHTTPRequestHandler)
Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as api:
    browser = api.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
    for width, height in [(390, 844), (1280, 720)]:
        page = browser.new_page(viewport=dict(width=width, height=height), reduced_motion="reduce")
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(url)
        expect(page.get_by_role("heading", name="Feliz Navidad")).to_be_visible()
        canvas = page.locator('canvas')
        assert canvas.evaluate("""c => c.getContext('2d').getImageData(
          c.width/2-50,c.height*.5,100,100).data.filter((v,i)=>i%4===3 && v>80).length > 100""")
        initial = canvas.evaluate('c => c.toDataURL()')
        page.mouse.move(width/2, height/2)
        page.mouse.down()
        page.mouse.move(width*.75, height/2)
        page.mouse.up()
        assert initial != canvas.evaluate('c => c.toDataURL()')
        page.get_by_role('button', name='Reproducir').click()
        page.wait_for_function("time > 0.1", timeout=5000)
        page.get_by_role('button', name='Pausar').click()
        paused = canvas.evaluate('c => c.toDataURL()')
        page.wait_for_timeout(150)
        assert paused == canvas.evaluate('c => c.toDataURL()')
        assert not errors, errors
        print(f'OK {width}x{height}')
        page.close()
    browser.close()
