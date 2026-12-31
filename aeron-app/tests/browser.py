"""Browser checks against a built site: python3 tests/browser.py http://127.0.0.1:4173/aeron
External services are replaced with fixed answers, so the live and failure paths can be tested without the network."""
import asyncio, json, sys, time
from playwright.async_api import async_playwright, expect
B = sys.argv[1]; bad = []
def ok(c, t): print(("ok   " if c else "FAIL ") + t); c or bad.append(t)
P = lambda c, n, la, lo: {"iata_code": c, "name": n, "municipality": n, "country_name": "X", "latitude": la, "longitude": lo}
AC = [{"hex": "3444da", "flight": "VLG3ZG ", "r": "EC-MBS", "t": "A320", "alt_baro": 12000, "gs": 300, "track": 60, "baro_rate": 1500, "seen_pos": 1, "lat": 41.4, "lon": 2.3}, {"hex": "abc123", "flight": "BAW487 ", "r": "G-DBCK", "t": "A319", "alt_baro": "ground", "gs": 0, "seen_pos": 90, "lat": 41.29, "lon": 2.08}]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"])
        async def page(relay=False, w=1440, h=900):
            c = await b.new_context(viewport={"width": w, "height": h}); g = await c.new_page(); st = {"up": True, "n": 0}; g.errs = []
            g.on("pageerror", lambda e: g.errs.append(str(e)))
            async def ext(r):
                u = r.request.url; cors = {"access-control-allow-origin": "*"}
                if "relay.test" in u:
                    st["n"] += 1
                    await (r.fulfill(json={"ac": AC, "now": time.time() * 1000}, headers=cors) if st["up"] else r.fulfill(status=502, json={}, headers=cors))
                elif "adsbdb" in u:
                    if "VLG" in u: await r.fulfill(json={"response": {"flightroute": {"callsign": "VLG3ZG", "callsign_icao": "VLG3ZG", "callsign_iata": "VY3000", "airline": {"name": "Vueling", "icao": "VLG"}, "origin": P("BCN", "Barcelona", 41.3, 2.08), "destination": P("ORY", "Paris", 48.7, 2.38)}}}, headers=cors)
                    elif "EC-MBS" in u: await r.fulfill(json={"response": {"aircraft": {"type": "A320 232SL", "icao_type": "A320", "manufacturer": "Airbus", "mode_s": "3444DA", "registration": "EC-MBS", "registered_owner": "Vueling Airlines"}}}, headers=cors)
                    else: await r.fulfill(status=404, json={"response": "unknown"}, headers=cors)
                elif "open-meteo" in u: await r.fulfill(json={"current": {"time": "2026-12-30T17:45", "temperature_2m": 13.4, "wind_speed_10m": 8, "wind_direction_10m": 40, "wind_gusts_10m": 12, "cloud_cover": 20, "precipitation": 0, "pressure_msl": 1021, "visibility": 24000, "weather_code": 1}}, headers=cors)
                else: await r.abort()
            await g.route(lambda u: not u.startswith(B), ext)
            if not relay: await g.route("**/config.js", lambda r: r.fulfill(content_type="text/javascript", body="window.AERON_CONFIG={relayUrl:\"\"}"))
            if relay: await g.route("**/config.js", lambda r: r.fulfill(content_type="text/javascript", body='window.AERON_CONFIG={relayUrl:"https://relay.test/f"}'))
            return g, st
        g, _ = await page(); await g.goto(B + "/")
        await g.keyboard.press("/"); d = g.get_by_role("dialog"); await d.get_by_role("combobox").fill("heathrow"); await expect(d.get_by_role("option").first).to_contain_text("LHR"); await g.keyboard.press("Enter"); await g.wait_for_url("**/profile/?code=LHR")
        await expect(g.locator("h1")).to_contain_text("Heathrow"); ok(True, "search opens with / and reaches an airport by keyboard")
        await expect(g.get_by_text("not a METAR or TAF")).to_be_visible(); ok("13 °C" in await g.inner_text("main"), "weather is shown with its warning")
        await g.get_by_role("button", name="Units: metric").click(); ok("12,799 ft" in await g.inner_text("main"), "units switch to feet")
        await g.goto(B + "/airports/"); await expect(g.get_by_role("status").first).to_contain_text("4,0"); await g.get_by_label("Country").select_option("ES"); await g.get_by_placeholder("City, name or code").fill("madrid"); await expect(g.locator("tbody tr").first).to_contain_text("MAD"); ok(True, "airport filters and search combine")
        await g.get_by_label("Compare", exact=False).first.check(); await g.get_by_placeholder("City, name or code").fill("bilbao"); await g.locator("tbody input").first.check(); await g.get_by_role("link", name="Compare", exact=True).click(); await expect(g.locator("thead")).to_contain_text("BIO"); ok(True, "two airports can be compared")
        await g.goto(B + "/aircraft/"); await g.get_by_label("Category").select_option("Helicopter"); await expect(g.get_by_role("status")).to_have_text("4 aircraft"); ok(True, "aircraft category filter")
        await g.goto(B + "/airports/profile/?code=ZZZ"); await expect(g.locator("h1")).to_contain_text("No airport"); ok(True, "unknown airport is explained")
        await g.goto(B + "/tracker/"); await expect(g.get_by_text("Real positions are not connected yet")).to_be_visible(); await expect(g.locator("canvas")).to_be_visible(timeout=20000)
        await g.locator("aside li button").nth(3).click(); s = g.locator("section[aria-label^='Flight DEMO']"); await expect(s).to_contain_text("AERON simulation"); ok("Live" not in await s.inner_text(), "a simulated flight is never called live")
        await g.wait_for_timeout(1500); await g.screenshot(path="/tmp/t_sel.png")
        await g.get_by_role("button", name="Show globe").click(); await g.wait_for_timeout(1500); await g.screenshot(path="/tmp/t_globe.png"); await s.get_by_role("link", name="Flight page").click(); await expect(g.locator("h1")).to_contain_text("DEMO"); ok(not g.errs, f"no page errors {g.errs[:2]}")
        g, st = await page(relay=True); await g.goto(B + "/tracker/?lat=41.3&lon=2.1"); await expect(g.locator("aside li")).to_have_count(2, timeout=25000); ok(True, "live positions load through the relay")
        await g.locator("aside li button", has_text="VLG3ZG").click(); s = g.locator("section[aria-label='Flight VLG3ZG']"); await expect(s).to_contain_text("ORY"); t = await s.inner_text(); ok("Live" in t and "Vueling" in t and "Usual route" in t, "a live flight shows its airline and usual route")
        await g.locator("aside li button", has_text="BAW487").click(); await expect(g.locator("section[aria-label='Flight BAW487']")).to_contain_text("Delayed"); ok(True, "an old position is marked delayed")
        st["up"] = False; await expect(g.get_by_text("The position network is not answering")).to_be_visible(timeout=20000); ok(await g.locator("aside li").count() == 2 and "Cached" in await g.inner_text("main") and "DEMO" not in await g.inner_text("main"), "a failure keeps real positions, marked cached")
        await g.get_by_role("button", name="Switch to demonstration").click(); await expect(g.locator("aside li").first).to_contain_text("DEMO"); ok(not g.errs, f"no page errors in live mode {g.errs[:2]}")
        g, _ = await page(); await g.goto(B + "/tracker/flight/?callsign=VY3ZG"); await expect(g.locator("main")).to_contain_text("ORY"); ok("cannot say where this aircraft is" in await g.inner_text("main"), "a real flight number shows its route without inventing a position")
        await g.goto(B + "/tracker/flight/?reg=EC-MBS"); await expect(g.locator("main")).to_contain_text("Vueling Airlines"); ok(True, "a registration is looked up")
        await g.goto(B + "/tracker/flight/?callsign=IBE9999"); await expect(g.locator("main")).to_contain_text("No record found"); ok(True, "an unknown flight is explained")
        g, _ = await page(w=390, h=844); await g.goto(B + "/tracker/"); await g.get_by_role("button", name="List and filters").click(); await g.locator("aside li button").first.click(); await expect(g.locator("section[aria-label^='Flight DEMO']")).to_be_visible(); await g.wait_for_timeout(1500); await g.screenshot(path="/tmp/t_mob.png"); ok(True, "phone: a flight chosen in the list opens on the map")
        await g.get_by_role("button", name="Open menu").click(); await g.locator("#menu").get_by_role("link", name="Aircraft").click(); await g.wait_for_url("**/aircraft/"); ok(await g.locator("#menu").count() == 0, "phone: menu navigates and closes")
        g, _ = await page(relay=True); await g.add_init_script("HTMLCanvasElement.prototype.getContext = () => null"); await g.goto(B + "/tracker/"); await expect(g.locator("aside li")).to_have_count(2, timeout=25000); ok("could not draw the map" in await g.inner_text("main"), "without WebGL the live list still loads")
        await b.close()
    print("FAILED: " + ", ".join(bad) if bad else "All browser checks passed"); sys.exit(bool(bad))
asyncio.run(main())
