import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

async function loadMessages() {
  const source = await readFile(new URL("../src/i18n.js", import.meta.url), "utf8");
  const context = vm.createContext({});
  new vm.Script(source).runInContext(context);
  return context.RigcraftI18n;
}

test("every locale translates every English UI message", async () => {
  const { messages } = await loadMessages();
  const englishKeys = Object.keys(messages.en);

  for (const locale of Object.keys(messages)) {
    const missingMessages = englishKeys.filter((key) => !messages[locale][key]);
    assert.deepEqual(missingMessages, [], `${locale} is missing UI messages`);
  }

  const extraKeys = Object.keys(messages.es).filter((key) => !(key in messages.en));
  assert.deepEqual(extraKeys, [], "Spanish should not define keys absent from English");
});

test("placeholders stay identical across translations", async () => {
  const { messages } = await loadMessages();
  const placeholders = (value) => [...String(value).matchAll(/\{(\w+)\}/g)]
    .map((match) => match[1])
    .sort()
    .join(",");

  for (const locale of Object.keys(messages)) {
    for (const key of Object.keys(messages.en)) {
      assert.equal(
        placeholders(messages[locale][key]),
        placeholders(messages.en[key]),
        `${locale}.${key} must keep the same placeholders as English`,
      );
    }
  }
});

test("Simplified Chinese keeps representative translated values", async () => {
  const { translate } = await loadMessages();
  assert.equal(translate("zh-CN", "assemblyInstalling"), "正在安装：{part}");
  assert.equal(translate("es", "showMoreParts"), "Mostrar más opciones ({shown} de {total})");
  assert.equal(translate("ru", "gamepadTab"), "Диагностика геймпада");
});
