from playwright.sync_api import sync_playwright

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
OUT = r"C:\Users\anyba\Documents\Banana_Escolar\docs\evidence"

with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=CHROME,
        headless=True,
        args=["--disable-blink-features=AutomationControlled"],
    )
    context = browser.new_context(
        viewport={"width": 1440, "height": 1000},
        device_scale_factor=1,
        locale="es-MX",
    )
    page = context.new_page()
    page.goto("http://localhost:5173/login", wait_until="networkidle")
    page.screenshot(path=f"{OUT}/web-login.png")

    page.fill("#correo", "admin@banana.local")
    page.fill("#password", "Admin123!")
    page.click("button[type=submit]")
    page.wait_for_url("**/dashboard", timeout=20000)
    page.wait_for_timeout(2500)
    page.screenshot(path=f"{OUT}/web-dashboard.png", full_page=True)

    page.goto("http://localhost:5173/history", wait_until="networkidle")
    page.wait_for_timeout(800)
    page.screenshot(path=f"{OUT}/web-historial.png")

    page.goto("http://localhost:5173/reports/1", wait_until="networkidle")
    page.wait_for_timeout(800)
    page.screenshot(path=f"{OUT}/web-detalle.png", full_page=True)

    page.goto("http://localhost:5173/users", wait_until="networkidle")
    page.wait_for_timeout(500)
    page.screenshot(path=f"{OUT}/web-usuarios.png")

    print("OK")
    browser.close()
