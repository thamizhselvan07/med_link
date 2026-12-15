// A previously installed app shell may still be displaying the obsolete login page.
// Refresh only entry pages. Leave active intake and staff forms untouched.
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const tabs = await self.clients.matchAll({type:'window'})
    for (const tab of tabs) {
      const url = new URL(tab.url)
      if (url.origin === self.location.origin && ['/', '/login'].includes(url.pathname)) {
        await tab.navigate(tab.url).catch(()=>{})
      }
    }
  })())
})
