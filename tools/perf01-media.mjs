import { page as p, browser } from "../head.mjs";
import { writeFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const dir = "audit/perf01/";
mkdirSync(dir, { recursive: true });
p.setDefaultTimeout(120000);
try {
  await p.addInitScript(() => {
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (destination, ...args) {
      if (destination === this.context.destination && !window.bus) {
        window.bus = this;
        window.output = this.context.createMediaStreamDestination();
        connect.call(this, output);
      }
      return connect.call(this, destination, ...args);
    };
  });
  await p.goto("http://127.0.0.1:5173/");
  await p.waitForFunction(() => window.office);
  await p.click("#start-game");
  await p.waitForFunction(() => document.pointerLockElement);
  const pose = (x, z, a, b, c) =>
    p.evaluate(
      ([x, z, a, b, c]) => {
        office.camera.position.set(x, 1.58, z);
        office.camera.lookAt(a, b, c);
        window.dispatchEvent(new Event("resize"));
        office.render();
      },
      [x, z, a, b, c],
    );
  const click = async () => {
    await p.mouse.down();
    await p.mouse.up();
  };
  const record = async (name, video, fn) => {
    await p.evaluate((video) => {
      const tracks = output.stream.getAudioTracks();
      if (video)
        tracks.push(
          ...document
            .querySelector("canvas")
            .captureStream(24)
            .getVideoTracks(),
        );
      window.rec = new MediaRecorder(new MediaStream(tracks), {
        mimeType: video
          ? "video/webm;codecs=vp8,opus"
          : "audio/webm;codecs=opus",
        videoBitsPerSecond: 4500000,
      });
      window.chunks = [];
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.start(300);
    }, video);
    await fn();
    const data = await p.evaluate(
      () =>
        new Promise((resolve) => {
          rec.onstop = () => {
            rec.stream.getVideoTracks().forEach((v) => v.stop());
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result.split(",")[1]);
            reader.readAsDataURL(new Blob(chunks));
          };
          rec.stop();
        }),
    );
    writeFileSync(dir + name + ".webm", Buffer.from(data, "base64"));
    console.log(name, data.length);
  };
  await pose(-7.45, 2.77, -30, 1.5, 2.77);
  await p.waitForTimeout(1400);
  await record("weather", true, () => p.waitForTimeout(5500));
  await p.evaluate(() => office.setLights(["bathroom", "office", "storage"]));
  await pose(18.6, 2.55, 20, 1.57, 2.55);
  await record("mirror", true, () =>
    p.evaluate(async () => {
      const t = performance.now();
      while (performance.now() - t < 5000) {
        const u = (performance.now() - t) * 0.00125;
        office.camera.position.set(
          18.63 + 0.39 * Math.sin(u),
          1.58,
          2.55 + 0.33 * Math.sin(u),
        );
        office.camera.lookAt(20, 1.49 + 0.15 * Math.cos(u), 2.55);
        office.render();
        await new Promise(requestAnimationFrame);
      }
    }),
  );
  await pose(11.08, -4.04, 11.36, 0.793, -4.93);
  await click();
  assert.ok(await p.evaluate(() => office.uvState().owned));
  await record("interactions", false, async () => {
    await p.waitForTimeout(850);
    for (let i = 0; i < 2; i++) {
      await p.keyboard.press("f");
      await p.waitForTimeout(660);
    }
    await pose(16.2, -4.29, 16.07, 1.13, -5.2);
    await click();
    await p.waitForSelector("#digits");
    for (const ref of ["9999", "0246"]) {
      await p.fill("#digits", ref);
      await p.press("#digits", "Enter");
      await p.waitForTimeout(950);
    }
    for (const [id, choice] of [
      ["0246", "approve"],
      ["0247", "return"],
    ]) {
      assert.ok(
        await p.evaluate(
          ([id, choice]) => {
            const shift = office.computer.shift;
            shift.inspect(id);
            return (
              shift.submit(id, choice, "Other") &&
              !shift.submit(id, choice, "Other")
            );
          },
          [id, choice],
        ),
      );
      await p.waitForTimeout(960);
    }
    await p.evaluate(() => {
      const v = document.querySelector("#volume");
      v.value = "0";
      v.dispatchEvent(new Event("input"));
    });
    assert.equal(await p.evaluate(() => bus.gain.value), 0);
    await p.waitForTimeout(800);
  });
} finally {
  await browser.close();
}
