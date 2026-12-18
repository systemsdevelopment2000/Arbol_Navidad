from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright, expect

server = ThreadingHTTPServer(('127.0.0.1', 0), SimpleHTTPRequestHandler)
Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as api:
    browser = api.chromium.launch(executable_path=which('google-chrome') or which('chromium') or which('chrome'))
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
        # Espacio debe funcionar incluso con el foco en Música y al mantenerlo pulsado.
        loop = page.locator('#loop')
        music.focus()
        page.keyboard.down('Space')
        page.keyboard.down('Space')
        page.keyboard.up('Space')
        expect(loop).to_have_attribute('aria-pressed', 'true')
        assert page.evaluate("audio.state === 'running' && !playing")
        loop.click()
        expect(loop).to_have_attribute('aria-pressed', 'false')
        page.get_by_role('button', name='Pantalla completa', exact=True).click()
        page.wait_for_function('document.fullscreenElement === document.documentElement')
        page.get_by_role('button', name='Salir de pantalla completa').click()
        page.wait_for_function('!document.fullscreenElement')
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
            advance(6.99);
            if (time < completeAt || Math.abs(angle - tau*6.99/60) > 1e-6) return false;
            advance(.02);
            for (let i=1; i<scenes.length; i++) {
                draw();
                if (current !== i || locate().opacity > .01) return false;
                advance(.59);
                if (Math.abs(locate().opacity-.5) > .001) return false;
                advance(2);
                draw();
                if (locate().opacity !== 1 || !canvas.getAttribute('aria-label').includes(scenes[i][0])) return false;
                const pixels = ctx.getImageData(0,0,width,height).data;
                if (!pixels.some((v,j) => j%4===3 && v>180)) return false;
                advance(scenes[i][1]-3.2);
                if (Math.abs(locate().opacity-.5) > .001) return false;
                advance(.61);
            }
            if (Math.abs(time-.01) > 1e-6) return false;
            advance(cycle);
            return Math.abs(time-.01) < 1e-6 && audio.state === 'running';
        }""")
        page.evaluate("draw()")
        assert page.evaluate("scenes.map(s=>s[2]).every((r,i)=>r===[tree,ginger,santa,deer,greeting,city][i])")
        for scene in [1, 2, 3, 4, 5, 0]:
            page.get_by_role("button", name="Siguiente escena").click()
            assert page.evaluate("current") == scene
            assert page.evaluate("!playing && locate().opacity === 1")
            if scene == 4:
                expect(canvas).to_have_attribute("aria-label", "Feliz Navidad")
                assert page.evaluate(" [4,0,5].every(c=>colors.some((v,i)=>v===c && depth[i]>-Infinity))")
            if 1 <= scene <= 3:
                assert page.evaluate("""() => {
                    const saved = time;
                    const samples = [0, 1.7, 3.6, 8].map(t => {
                        time = saved - 8 + t;
                        draw();
                        return {
                            count: depth.filter(d => d > -Infinity).length,
                            gold: colors.some((v,i) => v === 4 && depth[i] > -Infinity)
                        };
                    });
                    time = saved;
                    draw();
                    return samples[0].count === 0 && samples[1].count > 0 &&
                        samples[1].count < samples[2].count && !samples[2].gold && samples[3].gold &&
                        chars.some(c => c === 8) && chars.some(c => c === 5);
                }""")
                front = canvas.evaluate('c => c.toDataURL()')
                page.mouse.move(width/2, height/2)
                page.mouse.down()
                page.mouse.move(width*.75, height/2)
                page.mouse.up()
                assert front != canvas.evaluate('c => c.toDataURL()')
        page.evaluate("time = cycle - 7; draw()")
        assert page.evaluate("current === 5 && locate().local >= 6")
        for i in range(6):
            page.evaluate("i => {time = starts[i]+2; draw()}", i)
            page.keyboard.press('Space')
            page.evaluate("advance(scenes[current][1]*2+.25); draw()")
            assert page.evaluate("current") == i
            assert abs(page.evaluate("locate().local") - 2.25) < .001
            page.keyboard.press('Space')
            assert abs(page.evaluate("locate().local") - 2.25) < .001
            page.evaluate("advance(scenes[current][1]-2); draw()")
            assert page.evaluate("current") == (i+1)%6
        page.locator('#play').click()
        page.keyboard.press('Space')
        page.evaluate("time = starts[1]-.05")
        page.wait_for_function("current === 0 && time < 1")
        assert page.evaluate("playing && repeating && audio.state === 'running'")
        page.locator('#next').click()
        assert page.evaluate("current === 1 && !repeating")
        loop.click()
        page.locator('#replay').click()
        assert page.evaluate("current === 0 && !repeating && audio.state === 'running'")
        assert not errors, errors
        print(f'OK {width}x{height}')
        page.close()
    browser.close()
