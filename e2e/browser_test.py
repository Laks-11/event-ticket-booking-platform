# End-to-end test: drives the real site in Chromium and takes the README screenshots.
# Needs a fresh, seeded server (see the README, "Browser test") and: pip install playwright && playwright install chromium
import os, re, sys
from playwright.sync_api import sync_playwright, expect

URL = os.environ.get('APP_URL', 'http://localhost:3300')
SHOTS = os.environ.get('SHOTS_DIR', 'docs/screenshots')
PASSWORD = 'Secret123!'
results = []

def check(name, condition):
    results.append((name, bool(condition)))
    print(('PASS ' if condition else 'FAIL ') + name)

def sign_up(page, email):
    page.goto(URL + '/#/login')
    page.get_by_role('button', name='New here? Create an account').click()
    page.fill('input[name=email]', email)
    page.fill('input[name=password]', PASSWORD)
    page.get_by_role('button', name='Sign up').click()
    page.wait_for_url('**/#/dashboard')

with sync_playwright() as p:
    browser = p.chromium.launch()

    # ---- Public visitor ----
    visitor = browser.new_context(viewport={'width': 1280, 'height': 800})
    page = visitor.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL + '/')
    expect(page.get_by_role('heading', name='Your next great night out starts here.')).to_be_visible()
    page.wait_for_selector('a[href^="#/events/"]')
    check('landing shows real events from the API', page.locator('a[href^="#/events/"]').count() == 3)
    page.screenshot(path=f'{SHOTS}/01-landing.png', full_page=True)

    page.get_by_role('link', name='Events', exact=True).click()
    expect(page.locator('a[href^="#/events/"]')).to_have_count(6)
    page.fill('input[aria-label=Search]', 'jazz')
    expect(page.locator('a[href^="#/events/"]')).to_have_count(1)
    check('search narrows the list to one event', True)
    page.fill('input[aria-label=Search]', '')
    page.select_option('select[aria-label=Category]', 'sports')
    expect(page.locator('a[href^="#/events/"]')).to_have_count(1)
    check('category filter works', True)
    page.select_option('select[aria-label=Category]', '')
    page.fill('input[aria-label="Maximum price"]', '700')
    expect(page.locator('a[href^="#/events/"]')).to_have_count(3)
    check('price filter works (3 events at or under 700)', True)
    page.fill('input[aria-label="Maximum price"]', '')
    page.fill('input[aria-label=Search]', 'zzzz')
    expect(page.get_by_text('No events match your search.')).to_be_visible()
    check('empty search shows a clear message', True)
    page.fill('input[aria-label=Search]', '')
    expect(page.locator('a[href^="#/events/"]')).to_have_count(6)
    page.screenshot(path=f'{SHOTS}/02-events.png', full_page=True)

    page.get_by_role('link', name=re.compile('Midnight Jazz')).click()
    page.get_by_role('link', name='Log in to book').wait_for()
    check('visitor is asked to log in before booking', True)
    page.screenshot(path=f'{SHOTS}/03-event-details.png')

    page.goto(URL + '/#/login')
    page.screenshot(path=f'{SHOTS}/04-login.png')
    page.get_by_role('button', name='Log in', exact=True).click()  # blocked by required fields
    check('login form blocks empty submit', page.url.endswith('#/login'))

    mobile = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True)
    mpage = mobile.new_page()
    mpage.goto(URL + '/')
    mpage.wait_for_selector('a[href^="#/events/"]')
    mpage.screenshot(path=f'{SHOTS}/08-mobile.png')
    check('mobile layout has no sideways scrolling',
          mpage.evaluate('document.documentElement.scrollWidth <= window.innerWidth'))
    mobile.close()

    # ---- Admin ----
    admin_ctx = browser.new_context(viewport={'width': 1280, 'height': 800})
    admin = admin_ctx.new_page()
    admin.on('pageerror', lambda e: errors.append(str(e)))
    sign_up(admin, 'admin@example.com')
    admin.get_by_role('link', name='Admin').click()
    expect(admin.get_by_role('heading', name='Manage events')).to_be_visible()
    admin.fill('input[name=eventCode]', 'LAUNCH-01')
    admin.fill('input[name=name]', 'Product Launch Night')
    admin.fill('input[name=venue]', 'Grand Hall, Indore')
    admin.select_option('select[name=category]', 'conference')
    admin.fill('input[name=dateTime]', '2027-06-15T19:00')
    admin.fill('input[name=ticketPrice]', '300')
    admin.fill('input[name=seatsAvailable]', '2')
    admin.get_by_role('button', name='Add event').click()
    expect(admin.get_by_text('Product Launch Night')).to_be_visible()
    check('admin can add an event', True)

    admin.fill('input[name=eventCode]', 'LAUNCH-01')
    admin.fill('input[name=name]', 'Duplicate')
    admin.fill('input[name=venue]', 'x')
    admin.fill('input[name=dateTime]', '2027-06-15T19:00')
    admin.fill('input[name=ticketPrice]', '1')
    admin.fill('input[name=seatsAvailable]', '1')
    admin.get_by_role('button', name='Add event').click()
    expect(admin.get_by_role('alert')).to_contain_text('already exists')
    check('duplicate event code shows a clear error', True)

    card = admin.locator('div.card', has_text='Product Launch Night')
    card.get_by_role('button', name='Edit').click()
    admin.fill('input[name=name]', 'Annual Product Launch & Networking Night 2027')
    admin.get_by_role('button', name='Save changes').click()
    expect(admin.get_by_text('Annual Product Launch & Networking Night 2027')).to_be_visible()
    check('admin can edit an event', True)
    admin.screenshot(path=f'{SHOTS}/07-admin.png', full_page=True)

    # ---- Customer ----
    fan_ctx = browser.new_context(viewport={'width': 1280, 'height': 800}, accept_downloads=True)
    fan = fan_ctx.new_page()
    fan.on('pageerror', lambda e: errors.append(str(e)))
    sign_up(fan, 'fan@example.com')
    check('customer does not see the Admin link', fan.get_by_role('link', name='Admin').count() == 0)
    fan.goto(URL + '/#/events?q=launch')
    fan.get_by_role('link', name=re.compile('Product Launch')).click()
    fan.fill('input[type=number]', '3')
    fan.get_by_role('button', name='Book now').click()
    expect(fan.get_by_role('alert')).to_contain_text('Not enough seats')
    check('booking more than the seats left is refused', True)
    fan.fill('input[type=number]', '2')
    fan.get_by_role('button', name='Book now').click()
    expect(fan.get_by_text('Booking confirmed')).to_be_visible()
    fan.screenshot(path=f'{SHOTS}/05-booking-confirmed.png')
    with fan.expect_download() as download:
        fan.get_by_role('button', name='Download ticket').click()
    download.value.save_as(f'{SHOTS}/sample-ticket.png')
    check('ticket downloads as a PNG', download.value.suggested_filename.endswith('.png'))

    fan.reload()
    expect(fan.get_by_text('Sold out', exact=True)).to_be_visible()
    check('event shows Sold out after the last seats are booked', True)
    expect(fan.get_by_role('button', name='Book now')).to_be_disabled()
    check('Book button is disabled when sold out', True)

    fan.get_by_role('link', name='My tickets').click()
    expect(fan.get_by_text('Annual Product Launch & Networking Night 2027')).to_be_visible()
    fan.screenshot(path=f'{SHOTS}/06-dashboard.png', full_page=True)
    check('booking appears in My tickets', True)
    fan.on('dialog', lambda d: d.accept())
    fan.get_by_role('button', name='Cancel', exact=True).click()
    expect(fan.get_by_text('cancelled', exact=True)).to_be_visible()
    check('customer can cancel a booking', True)

    fan.goto(URL + '/#/events?q=launch')
    expect(fan.get_by_text('2 seats left')).to_be_visible()
    check('cancelling returns the seats', True)

    fan.reload()
    check('login survives a page refresh', fan.get_by_role('button', name='Log out').count() == 1)
    fan.get_by_role('button', name='Log out').click()
    check('logging out shows the Log in button', fan.get_by_role('link', name='Log in').count() == 1)

    check('no JavaScript errors in the browser', not errors)
    browser.close()

failed = [n for n, ok in results if not ok]
print(f'\n{len(results) - len(failed)}/{len(results)} checks passed')
sys.exit(1 if failed else 0)
