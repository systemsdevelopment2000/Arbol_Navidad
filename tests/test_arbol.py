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
        expect(page).to_have_title("Árbol de Navidad · ASCII 3D")
        canvas = page.locator('canvas')
        assert canvas.evaluate("""c => c.getContext('2d').getImageData(
          c.width/2-50,c.height*.5,100,100).data.filter((v,i)=>i%4===3 && v>80).length > 100""")
        music = page.get_by_role("button", name="Música")
        expect(music).to_have_attribute("aria-pressed", "false")
        music.click()
        expect(music).to_have_attribute("aria-pressed", "true")
        page.wait_for_function("audio.state === 'running' && audio.currentTime > .1")
        assert page.evaluate("""song.loop && !playing &&
            song.buffer.getChannelData(0).some(sample => Math.abs(sample) > .05)""")
        music.click()
        expect(music).to_have_attribute("aria-pressed", "false")
        assert page.evaluate("audio.state === 'suspended'")
        music.click()
        expect(music).to_have_attribute("aria-pressed", "true")
        assert page.evaluate("audio.state === 'running'")
        initial = canvas.evaluate('c => c.toDataURL()')
        page.mouse.move(width/2, height/2)
        page.mouse.down()
        page.mouse.move(width*.75, height/2)
        page.mouse.up()
        assert initial != canvas.evaluate('c => c.toDataURL()')
        page.get_by_role('button', name='Reproducir').click()
        page.wait_for_function("time > completeAt + .1", timeout=5000)
        page.get_by_role('button', name='Pausar').click()
        paused = canvas.evaluate('c => c.toDataURL()')
        page.wait_for_timeout(150)
        assert paused == canvas.evaluate('c => c.toDataURL()')
        page.get_by_role('button', name='Reiniciar').click()
        page.wait_for_function('time > 0 && time < 1')
        page.get_by_role('button', name='Pausar').click()
        # Muestrear las celdas visibles a lo largo de la secuencia.
        stages = page.evaluate("""() => [0, 2, 3.4, 4.1, 6, 14.3].map(t => {
            time = t;
            draw();
            return Array.from(new Set(colors.filter((_,i) => depth[i] > -Infinity)));
        })""")
        assert stages[0] == []
        assert 0 in stages[1] and 3 not in stages[1]
        assert 3 in stages[2] and 4 not in stages[2]
        assert 4 in stages[3] and 6 not in stages[3]
        assert 6 in stages[4] and 5 in stages[4]
        assert {7,8,9}.issubset(stages[5])
        assert page.evaluate("""() => {
            time = completeAt;
            angle = 0;
            advance(9.99);
            if (time < completeAt || Math.abs(angle - tau*9.99/60) > 1e-6) return false;
            advance(.02);
            if (Math.abs(time-.01) > 1e-6) return false;
            advance(cycle);
            return Math.abs(time-.01) < 1e-6 && audio.state === 'running';
        }""")
        assert not errors, errors
        print(f'OK {width}x{height}')
        page.close()
    browser.close()
