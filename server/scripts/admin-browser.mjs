// Run from the repository root after building admin. All API traffic is intercepted.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import path from "node:path";

const browser = await chromium.launch();
try {
  for (const width of [1440, 375]) {
    const page = await browser.newPage({viewport:{width, height:900}});
    page.setDefaultTimeout(6000);
    const errors = [];
    const writes = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.addInitScript(() => window === window.top && localStorage.setItem("adminToken","fixture"));
    const item = {_id:"abc",name:"Button",category:"Forms",updatedAt:new Date().toISOString(),status:"draft",code:"export default function Button(){return <button>Submit</button>}"};
    const fixtures = {
      "/admin-auth/profile":{admin:{adminId:"Owner",role:"super_admin"}},
      "/admin/dashboard":{stats:{components:1,users:2,downloads:3,projects:4},recentComponents:[item],statusCounts:{draft:1},signups:[{name:"Jan",value:1},{name:"Feb",value:1}]},
      "/components":{components:[item],pagination:{total:1,pages:1}},
      "/components/abc":{component:item},
      "/components/abc/versions":{versions:[{...item,createdAt:item.updatedAt,changelog:"First snapshot"}]},
      "/presence":{sessions:[]}, "/activity":{activities:[]},
      "/marketplace/popular":{components:[item]}, "/projects/marketplace":{projects:[]}
    };
    await page.route("**/*", route => {
      const req = route.request();
      const url = new URL(req.url());
      if (url.pathname.startsWith("/api/")) {
        const key = url.pathname.slice(4);
        if(req.method() !== "GET") writes.push([req.method(),key]);
        return route.fulfill({json:fixtures[key] || {success:true}});
      }
      if (url.hostname !== "admin.test") return route.abort();
      const file = url.pathname.startsWith("/assets/") ? url.pathname : "/index.html";
      return route.fulfill({path:path.join("admin/dist",file)});
    });
    const go = async route => {
      await page.goto("http://admin.test"+route);
      await page.locator("main h1").first().waitFor();
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route+" overflow");
    };
    await go("/");
    await page.getByText("Recently updated").waitFor();
    await page.getByRole("link",{name:/Draft 1/i}).click();
    await page.getByLabel("Actions for Button").selectOption("publish");
    await page.getByRole("button",{name:"Publish",exact:true}).click();
    await page.getByRole("dialog").waitFor({state:"hidden"});
    assert.deepEqual(writes.shift(),["PATCH","/components/abc/publish"]);
    await page.getByRole("link",{name:"Edit",exact:true}).click();
    await page.getByRole("button",{name:"Version",exact:true}).click();
    await page.getByText("First snapshot").click();
    await page.getByText("Unsaved",{exact:true}).waitFor();
    if(width<800) {
      await page.getByRole("button",{name:"Settings",exact:true}).click();
      await page.getByLabel("Category").fill("Navigation");
      await page.getByRole("button",{name:"Preview",exact:true}).click();
      await page.locator("iframe").waitFor();
    }
    await page.getByRole("button",{name:"Save",exact:true}).click();
    await page.getByText("Saved",{exact:true}).waitFor();
    assert.deepEqual(writes.shift(),["PUT","/components/abc"]);
    for(const route of ["/marketplace","/collaboration","/ai-studio"]) await go(route);
    assert.deepEqual(errors,[]);
    await page.close();
    console.log(width,"admin navigation and registry actions passed");
  }
} finally {
  await browser.close();
}
