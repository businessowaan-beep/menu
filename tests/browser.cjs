module.exports = async ({
  t,
  db,
  base,
  a,
  b,
  root,
  assert,
  QR,
  password,
  username,
  call,
  p,
  data,
}) => {
  await t.test("responsive store and sidebar", async () => {
    require("fs").mkdirSync("test-results", { recursive: true });
    const browser = await require("playwright").chromium.launch({
      channel: process.env.CHROME_CHANNEL || undefined,
      headless: true,
    });
    try {
      const page = await browser.newPage();
      page.setDefaultTimeout(5000);
      page.on("pageerror", (e) => console.log("ui error", e.message));
      await db
        .collection("settings")
        .updateOne(
          { tenantId: "alpha" },
          {
            $set: {
              mapUrl: "https://maps.google.com/?q=Amman",
              showMap: true,
              storefrontStyle: "mobile",
              storefrontLayoutVersion: 2,
            },
          },
        );

      const pic = "/haven-room.webp";
      await db
        .collection("settings")
        .updateOne(
          { tenantId: "alpha" },
          {
            $set: {
              restaurantName: "كعك وبيض تيمور",
              bannerUrl: pic, bannerDesktopUrl:pic, bannerDesktopSlides:[],bannerMobileUrl:pic,bannerMobileSlides:[], bannerSlides:[],
              showBottomNav:true,
              logoUrl: pic,
              introTitle: "كعك وبيض",
              introDescription: "صباحك أطيب مع كعكنا الطازج",
            },
          },
        );
      await db
        .collection("products")
        .updateMany(
          { tenantId: "alpha" },
          {
            $set: {
              imageUrl: pic,
              name: "كعك بالبيض",
              description: "بيض طازج وكعك محمص",
            },
          },
        );
      for (const name of ["المشروبات", "الكعك", "الإضافات"]) {
        await a.admin("categories", { name });
        await a.admin("products", {
          name: "كعك بالفلافل " + name,
          category: name,
          price: 1.25,
        });
        await db
          .collection("products")
          .updateMany(
            { tenantId: "alpha", category: name },
            { $set: { imageUrl: pic } },
          );
      }

      await db
        .collection("products")
        .updateMany(
          { tenantId: "alpha" },
          {
            $set: {
              groups: [
                {
                  name: "إضافات",
                  min: 1,
                  max: 1,
                  options: [{ name: "جبنة", price: 0.5 }],
                },
              ],
            },
          },
        );
      await db.collection("products").updateOne({tenantId:"alpha",category:"الكعك"},{$set:{groups:[],description:"معجنات مخبوزة طازجة"}});
      await page.goto(base + "/alpha");
      for (const width of [320, 360, 375, 390, 430, 768, 1366]) {
        await page.setViewportSize({ width, height: 800 });
        await page.locator(".food-card").first().waitFor();
        assert.equal(
          await page.evaluate(() => document.body.scrollWidth),
          width,
        );
        console.log(
          width,
          await page.evaluate(() => [
            document.body.scrollWidth,
            document.querySelectorAll('a[href*="maps.google"]').length,
          ]),
        );
        await page.waitForTimeout(500);
        await page.screenshot({ path: "test-results/store" + width + ".png" });
        if (width <= 760) {
          const tabs = page.locator(".menu-tabs > * > span:last-child");
          assert.deepEqual(await tabs.allInnerTexts(), ["الرئيسية","الأقسام","السلة","الموقع","المزيد"]);
          const positions = await tabs.evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().left));
          assert.ok(positions.every((x,i) => !i || x < positions[i-1]));
          assert.ok(await page.locator(".menu-tabs a").first().evaluate(el => {
            const r = el.getBoundingClientRect();
            return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)) &&
              getComputedStyle(el).color !== getComputedStyle(el.parentElement).backgroundColor;
          }));
        }
        await page.locator(".food-card h3").first().click();
        await page.waitForTimeout(400);
        await page.screenshot({ path: "test-results/detail" + width + ".png" });
        if(width<=760){
          assert.equal(await page.locator(".menu-tabs").count(),0);
          const bounds = await page.locator(".product-detail-sheet").boundingBox();
          assert.equal(bounds.width, width);
          assert.equal(bounds.height, 800);
        }
        await page.locator(".product-detail-close").click();
        if(width===390){
          await page.locator(".food-card h3").filter({hasText:"بالفلافل الكعك"}).first().click();
          await page.waitForTimeout(350);
          await page.screenshot({path:"test-results/plain390.png"});
          await page.locator(".product-detail-close").click();
          await page.locator(".food-card").first().scrollIntoViewIfNeeded();
          await page.screenshot({path:"test-results/cards390.png"});
          await page.reload();
          await page.waitForTimeout(550);
          assert.equal(await page.evaluate(()=>window.scrollY),0);
        }
      }

      assert.equal(await page.locator(".slide-controls").count(), 0);
      await db
        .collection("settings")
        .updateOne(
          { tenantId: "alpha" },
          {
            $set: {
              bannerDesktopUrl: pic + "?desktop",
              bannerDesktopSlides: [pic + "?desktop-second"],
              bannerMobileUrl: pic + "?mobile",
              bannerMobileSlides: [pic + "?mobile-second"],
              bannerSlides: [pic + "?desktop-second"],
              bannerIntervalSeconds: 8,
            },
          },
        );
      await page.setViewportSize({ width: 390, height: 830 });
      await page.reload();
      await page.locator(".slide-controls").waitFor();
      await page.waitForFunction(
        () => document.querySelector(".signature-hero picture source")?.srcset.includes("?mobile-second"),
        null,
        { timeout: 8000 },
      );
      assert.equal(await page.locator(".signature-hero").getAttribute("data-slide-interval"), "8");
      await page.getByLabel("صورة 1", { exact: true }).click();
      assert.ok((await page.locator(".signature-hero-image").evaluate((img) => img.currentSrc)).includes("?mobile"));
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.waitForFunction(
        () => document.querySelector(".signature-hero-image")?.currentSrc.includes("?desktop"),
        null,
        { timeout: 8000 },
      );
      assert.equal(await page.locator(".signature-hero picture source").getAttribute("srcset"), pic + "?mobile");
      console.log("single banner and carousel passed");
      assert.equal(await page.locator(".save-item").count(), 0);
      await page.locator(".food-card h3").first().click();
      await page
        .locator(".product-detail-content input[type=checkbox]")
        .first()
        .check();
      await page.getByPlaceholder("ملاحظة للصنف").fill("بدون ملح");
      await page.getByLabel("زيادة الكمية").click();
      await page.locator(".item-buy .add-button").click();
      await page.locator(".nav-cart-icon i").waitFor();
      await page.reload();
      await page.locator(".nav-cart-icon i").waitFor();
      assert.equal(await page.locator(".nav-cart-icon i").innerText(), "2");

      await page.goto(base + "/beta");
      await page.locator(".food-card").first().waitFor();
      assert.equal(await page.locator(".nav-cart-icon i").count(), 0);
      await page.goto(base + "/alpha");
      await page.locator(".nav-cart-icon i").waitFor();
      await page.setViewportSize({width:390,height:830});
      await page.locator(".nav-cart-icon").click();
      await page.locator(".cart-line").waitFor();
      await page.waitForTimeout(400);
      assert.equal(await page.locator("html.menu-cart-open").count(), 1);
      for (const width of [320,360,375,430,390]) {
        await page.setViewportSize({width,height:830});
        const metrics = await page.locator(".checkout-button").evaluate(el=>{
          const s=getComputedStyle(el), b=el.getBoundingClientRect();
          const rect=sel=>document.querySelector(".cart-line "+sel).getBoundingClientRect();
          const photo=rect(".cart-line-photo"), qty=rect(".quantity-control"), trash=rect(".cart-line-remove");
          const sc=document.querySelector(".cart-scroll-content");
          return {display:s.display,visibility:s.visibility,opacity:s.opacity,bg:s.backgroundColor,color:s.color,position:s.position,z:s.zIndex,pointer:s.pointerEvents,width:b.width,height:b.height,
            clickable:el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)),
            aligned:Math.abs(qty.y+qty.height/2-trash.y-trash.height/2)<3,
            square:Math.abs(photo.width-photo.height)<2, fits:sc.scrollWidth<=sc.clientWidth};
        });
        console.log("cart",width,metrics);
        await page.screenshot({path:"test-results/basket"+width+".png"});
        assert.ok(metrics.clickable && metrics.aligned && metrics.square && metrics.fits, JSON.stringify(metrics));
      }
      await page.locator(".nav-cart-icon").click();
      await page.locator(".cart-overlay").waitFor({state:"detached",timeout:3000});
      assert.equal(await page.locator("html.menu-cart-open").count(),0);
      await page.locator(".nav-cart-icon").click();
      await page.locator(".cart-line").waitFor();
      assert.equal(await page.locator(".cart-scroll-content").evaluate(e=>e.scrollWidth<=e.clientWidth),true);
      assert.match(await page.locator(".bill-total").innerText(),/3.50/);
      const coupon = page.locator("#cart-coupon-code");
      assert.equal(await coupon.count(), 1, "coupon must exist in a non-empty cart");
      assert.equal(await coupon.isVisible(), true, "coupon must be visible");
      assert.equal(await coupon.evaluate(el => !!(el.compareDocumentPosition(document.querySelector(".checkout-fields")) & Node.DOCUMENT_POSITION_PRECEDING)), true, "coupon must follow customer details");
      assert.equal(await coupon.evaluate(el => !!(el.compareDocumentPosition(document.querySelector(".cart-actions-footer")) & Node.DOCUMENT_POSITION_FOLLOWING)), true, "coupon must precede totals");
      for (const width of [320,390,430]) {
        await page.setViewportSize({width,height:830});
        await coupon.scrollIntoViewIfNeeded();
        const bounds = await coupon.boundingBox();
        assert.ok(bounds && bounds.width > 0 && bounds.height >= 38 && bounds.height <= 44, "coupon must be visible and usable at " + width);
      }
      await coupon.fill("invalidcoupon");
      assert.equal(await coupon.inputValue(), "INVALIDCOUPON");
      await page.getByText("الكوبون غير صالح أو لم تتحقق شروطه").waitFor();
      await coupon.fill("");
      await page.waitForFunction(() => !document.querySelector(".bill p[role=alert]"));
      const item = await page.locator(".cart-line").innerText();
      assert.match(item, /جبنة/);
      assert.match(item, /بدون ملح/);
      console.log("cart restored", item);
      await page.getByRole("button", { name: /تأكيد الطلب/ }).click();
      await page.getByText("يرجى تعبئة الاسم ورقم الهاتف قبل تأكيد الطلب.").waitFor();
      assert.equal(await page.locator("#checkout-customer-name").getAttribute("aria-invalid"), "true");
      assert.equal(await page.locator("#checkout-customer-phone").getAttribute("aria-invalid"), "true");
      await page.getByPlaceholder("اكتب اسمك").fill("QA Test");
      assert.equal(await page.locator("#checkout-customer-name").getAttribute("aria-invalid"), "false");
      await page.getByPlaceholder("07XXXXXXXX").fill("0790000000");
      await page.locator(".checkout-choice-group select").first().selectOption("delivery");
      const addr = page.getByPlaceholder(/المنطقة، الشارع/);
      if (await addr.count()) await addr.fill("Amman test address");
      await page.getByRole("button", { name: /تأكيد الطلب/ }).click();
      await page.waitForURL("**/order/track/**");
      assert.equal(
        await page.evaluate(() => localStorage.getItem("menu:cart:v1:alpha")),
        null,
      );
      console.log("cart cleared on success");
      await page.locator(".nav-cart-icon").click();
      await page.getByText("سلتك فارغة حالياً").waitFor();
      assert.equal(await page.locator("#cart-coupon-code").count(), 0, "empty cart must not show coupon");
      assert.equal(await page.locator("#checkout-customer-name").count(), 0, "empty cart must not show checkout fields");
      await page.locator(".nav-cart-icon").click();

      await page
        .context()
        .addCookies([
          {
            name: a.cookie.split("=")[0],
            value: a.cookie.slice(a.cookie.indexOf("=") + 1),
            url: base,
          },
        ]);
      await p(
        {
          slug: "alpha",
          overrides: {
            printing: true,
            kds: true,
            reviews: true,
            promotions: true,
          },
        },
        "PATCH",
      );
      for (const tab of ["overview", "orders"]) {
        await page.goto(base + "/alpha/admin?tab=" + tab);
        await page.locator(".admin-table-wrap").first().waitFor();
        assert.equal(
          await page
            .getByText(
              /تفعيل العروض|تفعيل شاشة المطبخ|تفعيل التقييمات|إعدادات الطباعة|اختبار الصوت/,
            )
            .count(),
          0,
        );
      }
      await page.goto(base + "/alpha/admin?tab=settings");
      const choice = page.locator(".preference-select select");
      await choice.waitFor();
      await choice.locator("option[value=kds]").waitFor({ state: "attached" });
      const name = page.locator(".preference-panel:visible input").first();
      await name.fill("متجر تجريبي");
      for (const value of await choice
        .locator("option")
        .evaluateAll((options) => options.map((o) => o.value))) {
        await choice.selectOption(value);
        assert.equal(
          await page.locator(".preference-panel:visible").count(),
          1,
        );
        assert.equal(
          await page.evaluate(() => document.body.scrollWidth),
          390,
          value,
        );
        if (value === "printing")
          await page.screenshot({ path: "test-results/settings.png" });
      }
      await choice.selectOption("identity");
      assert.equal(await name.inputValue(), "متجر تجريبي");
      await page.setViewportSize({ width: 1366, height: 800 });
      await page
        .locator(".preference-switch")
        .getByText("التقييمات", { exact: true })
        .click();
      const saved = page.waitForResponse(
        (r) =>
          r.url().endsWith("/api/admin/tools") &&
          r.request().method() === "POST",
      );
      await page.getByLabel("تفعيل التقييمات").click();
      assert.equal((await saved).status(), 200);
      assert.equal((await a.admin("tools")).config.reviews, true);
      await page.waitForFunction(
        () =>
          document.querySelector(".preference-panel:not([hidden]) input")
            ?.checked,
      );
      await page.screenshot({ path: "test-results/tabs.png" });
      await page.setViewportSize({ width: 390, height: 830 });
      await page.goto(base + "/alpha/admin?tab=qr");
      await page.getByText("إنشاء رمز QR", { exact: true }).first().click();
      const download = page.waitForEvent("download");
      await page.getByText("تحميل البطاقة PNG").click();
      await (await download).saveAs("test-results/qrtest.png");
      const PNG = require("pngjs").PNG;
      const picData = PNG.sync.read(
        require("fs").readFileSync("test-results/qrtest.png"),
      );
      const expected = PNG.sync.read(
        await QR.toBuffer("https://qmenu.com.de/alpha", {
          width: 900,
          margin: 3,
          color: { dark: "#11100e", light: "#ffffff" },
        }),
      );
      assert.equal(picData.width, 1500);
      assert.equal(picData.height, 2100);
      for (let i = 0; i < 900; i++) {
        const j = ((718 + i) * 1500 + 300) * 4;
        assert.ok(
          picData.data
            .subarray(j, j + 3600)
            .equals(expected.data.subarray(i * 3600, (i + 1) * 3600)),
        );
      }
      const popup = page.waitForEvent("popup");
      await page.getByText("طباعة البطاقة / حفظ PDF").click();
      const preview = await popup;
      await preview.locator("figure img").first().waitFor();
      const printCopy = await browser.newPage();
      await printCopy.setContent(await preview.content());
      await printCopy.pdf({ path: "test-results/testqr.pdf", format: "A4" });
      await printCopy.close();
      await preview.close();
      console.log("QR PNG exact pixel match and A4 PDF");
      await page.setViewportSize({ width: 1366, height: 800 });
      await page
        .context()
        .addCookies([
          {
            name: root.split("=")[0],
            value: root.slice(root.indexOf("=") + 1),
            url: base,
          },
        ]);
      await page.goto(base + "/?tab=stores");
      const side = page.locator(".haven-desktop-sidebar");
      await side.waitFor();
      for (let i = 0; i < 2; i++) {
        await page
          .locator(".haven-content")
          .evaluate((el) => (el.style.minHeight = "2500px"));
        await page.evaluate(() => window.scrollTo(0, 700));
        await page.waitForTimeout(500);
        console.log(
          "scroll",
          await page.evaluate(() => scrollY),
          await side.boundingBox(),
        );
        await page.locator(".haven-collapse-trigger").click();
      }
      for (const width of [1366, 390]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(base + "/?tab=stores");
        await page
          .getByRole("button", { name: "إنشاء متجر جديد" })
          .first()
          .click();
        await page
          .getByPlaceholder("اسم المتجر", { exact: true })
          .fill("qa" + width);
        await page.getByPlaceholder("my-store").fill("qa" + width);
        await page
          .getByLabel("اسم المستخدم", { exact: true })
          .fill("manager" + width);
        await page.getByPlaceholder("10 أحرف على الأقل").fill(password);
        await page
          .getByRole("button", { name: "إنشاء المتجر", exact: true })
          .click();
        await page.waitForURL(/tab=stores/);
        await page
          .getByText("تم إنشاء المتجر بنجاح", { exact: true })
          .first()
          .waitFor();
        await page
          .locator(".haven-store")
          .filter({ hasText: "qa" + width })
          .first()
          .waitFor();
        console.log("Creation returned with notice", width);
      }
    } finally {
      await browser.close();
    }
  });
};
