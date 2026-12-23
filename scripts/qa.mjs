import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

const base = 'https://api.github.com/users/fufu223'
const repos = `${base}/repos?per_page=100&sort=updated`
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = server.resolvedUrls.local[0]

async function checkLayout(page, name, fullPage = false) {
  await page.evaluate(() => Promise.all(Array.from(document.images, image => image.decode())))
  const metrics = await page.evaluate(() => {
    const root = document.documentElement
    return {
      width: root.clientWidth, scroll: root.scrollWidth,
      canvas: getComputedStyle(root).backgroundColor,
      accent: getComputedStyle(document.querySelector('.eyebrow')).color,
      images: Array.from(document.images, img => [img.naturalWidth, img.naturalHeight, img.width, img.height]),
      invalid: Array.from(document.querySelectorAll('body *')).filter(element => {
        const style = getComputedStyle(element)
        return style.borderRadius !== '0px' || style.boxShadow !== 'none' || style.backgroundImage.includes('gradient')
      }).map(el => el.outerHTML.slice(0, 60)),
      dialogOverflow: Array.from(document.querySelectorAll('dialog[open]')).some(el => el.scrollWidth > el.clientWidth),
    }
  })
  await page.screenshot({ path: `screenshots/${name}.png`, fullPage, animations: 'disabled' })
  console.log(name, metrics.width, metrics.scroll, metrics.images)
  assert.equal(metrics.width, page.viewportSize().width)
  assert.ok(metrics.scroll <= metrics.width && !metrics.dialogOverflow)
  assert.equal(metrics.canvas, 'rgb(247, 245, 240)')
  assert.equal(metrics.accent, 'rgb(217, 70, 37)')
  assert.deepEqual(metrics.invalid, [])
  assert.ok(metrics.images.length && metrics.images.every(([w, h, x, y]) => w > 0 && w === h && x === y))
}

async function run(width, height, mobile) {
  const name = mobile ? 'mobile' : 'desktop'
  const page = await browser.newPage({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile,
    permissions: ['clipboard-read', 'clipboard-write'] })
  page.setDefaultTimeout(5000)
  const errors = []
  const network = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', message => {
    if (message.type() !== 'error') return
    if ([base, repos].includes(message.location().url) && message.text().startsWith('Failed to load resource:')) {
      network.push(message.text())
    } else errors.push(message.text())
  })
  const button = name => page.getByRole('button', { name, exact: true })
  const rows = page.locator('.repo')
  const key = k => page.keyboard.press(k)
  const focused = locator => locator.evaluate(el => el === document.activeElement)
  const sync = async (status, acceptFallback = false) => {
    await button('同步').click()
    const selector = acceptFallback
      ? '.island[data-status="success"], .island[data-status="limited"], .island[data-status="offline"], .island[data-status="failed"]'
      : `.island[data-status="${status}"]`
    const island = page.locator(selector)
    await island.waitFor({ timeout: 15000 })
    return island.getAttribute('data-status')
  }
  await page.goto(url)
  await rows.first().waitFor()
  await checkLayout(page, name, true)
  assert.equal(await page.locator('.work').count(), 2)
  assert.equal(await rows.count(), 7)
  assert.equal(await page.locator('.site-footer').count(), 1)
  await button('含 FORK').click()
  assert.equal(await rows.count(), 9)
  await button('含 FORK').click()
  for (const [category, count] of [['AI', 3], ['工具', 2], ['前端与桌面', 4], ['全部', 7]]) {
    await button(category).click()
    assert.equal(await rows.count(), count)
  }
  await rows.first().click()
  await page.getByRole('dialog').waitFor()
  await key('Escape')
  assert.ok(await focused(rows.first()))
  await key('Control+k')
  const input = page.getByRole('combobox')
  await input.waitFor()
  assert.ok(await focused(input))
  await key('Control+k')
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  assert.ok(await focused(rows.first()))
  await key('Control+k')
  await input.waitFor()
  assert.ok(await focused(input))
  assert.equal(await page.getByRole('option').count(), 11)
  await key('ArrowDown')
  assert.equal(await input.getAttribute('aria-activedescendant'), 'result-1')
  await key('ArrowUp')
  assert.equal(await input.getAttribute('aria-activedescendant'), 'result-0')
  await checkLayout(page, `${name}-search`)
  for (const [value, expected] of [['mihomo', 'routelab'], ['数据结构', 'hello-algo'], ['C#', 'sakura-gallery'], ['hello-algo', 'hello-algo']]) {
    await input.fill(value)
    await page.getByRole('option').filter({ hasText: expected }).first().waitFor()
  }
  await key('Enter')
  await page.getByRole('heading', { name: 'hello-algo' }).waitFor()
  await key('Escape')
  assert.ok(await focused(rows.first()))
  await key('Meta+k')
  await input.fill('zzzzzzzzzz')
  await page.getByText('没有匹配的项目。').waitFor()
  await key('Escape')
  await button('检索').click()
  await input.waitFor()
  await key('Escape')
  assert.ok(await focused(button('检索')))
  await page.locator('.work').first().click()
  await checkLayout(page, `${name}-drawer`)
  for (const label of ['命令', '链接']) {
    const value = label === '命令' ? 'npm i @fufu223/agent-governance-framework' : await page.locator('.drawer a').getAttribute('href')
    await button(`复制${label}`).click()
    await page.getByText(`${label}已复制`).waitFor()
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), value)
  }
  if (mobile) await button('关闭详情').click()
  else await page.mouse.click(50, 200)
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  assert.deepEqual(errors, [])
  assert.deepEqual(network, [])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  if (process.argv.includes('--live')) {
    const responses = []
    const capture = response => { if ([base, repos].includes(response.url())) responses.push(response) }
    page.on('response', capture)
    const state = await sync('success', true)
    page.off('response', capture)
    if (state === 'success') {
      const user = responses.find(r => r.url() === base)
      const list = responses.find(r => r.url() === repos)
      assert.ok(user?.ok() && list?.ok())
      const total = (await user.json()).public_repos
      assert.ok((await page.locator('.profile').innerText()).includes(`${total} PUBLIC REPOS`))
      const items = await list.json()
      assert.equal(await rows.count(), items.filter(p => !p.fork && p.name !== 'fufu-atelier').length)
      console.log('GitHub live:', total, 'repos,', await rows.count(), 'index rows')
      assert.deepEqual(network, [])
    } else {
      assert.equal(state, 'limited')
      assert.ok(responses.some(r => [403, 429].includes(r.status())))
      assert.equal(await rows.count(), 7)
      assert.match(await page.locator('.profile').innerText(), /10 PUBLIC REPOS/)
      console.log('GitHub API returned', responses.map(r => r.status()).join(', ') || 'no response', '; verified snapshot fallback')
    }
    network.length = 0
    await button('关闭同步提示').click()
  }
  await page.route(base, route => route.fulfill({ json: { login: 'fufu223', public_repos: 1 } }))
  await page.route(repos, route => route.fulfill({ json: [{ name: 'only-tool', updated_at: '2026-12-21', fork: false }] }))
  await sync('success')
  await button('前端与桌面').click()
  await button('显示全部').click()
  assert.equal(await rows.count(), 1)
  await page.route(repos, route => route.fulfill({ status: 403, json: {} }))
  await sync('limited')
  assert.equal(await rows.count(), 1)
  assert.match(await page.locator('.profile').innerText(), /1 PUBLIC REPOS/)
  assert.equal(await page.locator('.island').evaluate(el => getComputedStyle(el).zIndex), '50')
  if (mobile) {
    assert.equal(await page.locator('.island').evaluate(el => getComputedStyle(el).top), '10px')
    const islandBottom = await page.locator('.island').evaluate(el => el.getBoundingClientRect().bottom)
    const eyebrowTop = await page.locator('.hero .eyebrow').evaluate(el => el.getBoundingClientRect().top)
    assert.ok(islandBottom < eyebrowTop, 'sync island must not cover the hero eyebrow')
  }
  await checkLayout(page, `${name}-limited`)
  await button('关闭同步提示').click()
  await page.unroute(base)
  await page.context().setOffline(true)
  await sync('offline')
  assert.equal(await rows.count(), 1)
  await button('关闭同步提示').click()
  assert.deepEqual(errors, [])
  console.log(name, 'passed; expected simulated network errors:', network)
  await page.close()
}

try {
  await run(1440, 900, false)
  await run(390, 844, true)
} finally {
  await browser.close()
  await server.close()
}
