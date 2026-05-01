import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { network } from "hardhat";
import { isAddress } from "ethers";

import { loadDotEnvFromProjectRoot } from "../env-loader.js";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
loadDotEnvFromProjectRoot(projectRoot);

const DEFAULT_OWNER = "0x8a3aa3f55ba833a3008ae0e339a282fb83f27791";

const ownerRaw = (process.env.OWNER_ADDRESS ?? "").trim();
const initialOwner =
  ownerRaw !== "" && isAddress(ownerRaw) ? ownerRaw : DEFAULT_OWNER;

function privateKeyHexBody(raw: string): string {
  let s = raw.replace(/^\uFEFF/, "").trimEnd();
  if (
    (s.startsWith('"') && s.endsWith('"')) ||
    (s.startsWith("'") && s.endsWith("'"))
  ) {
    s = s.slice(1, -1).trim();
  }
  s = s.replace(/[\u200b-\u200d\ufeff]/g, "").replace(/\s+/g, "");

  while (/^0x/i.test(s)) {
    s = s.slice(2);
  }

  return s.toLowerCase();
}

const rawEnvPk = (process.env.PRIVATE_KEY ?? "").trim();

if (/\s/.test(rawEnvPk.trim()) && /[a-zA-Z]{3,}/.test(rawEnvPk)) {
  throw new Error(
    "В PRIVATE_KEY похоже попал текст с пробелами (часто это сид-фраза). Нужен не recovery phrase, а пункт «Export private key» — одна строка из цифр 0-9 и букв a-f, обычно с префиксом 0x.",
  );
}

const pkBody = privateKeyHexBody(rawEnvPk);

if (pkBody === "") {
  throw new Error(
    [
      "PRIVATE_KEY на диске пустой после чтения .env.",
      `Файл: ${resolve(projectRoot, ".env")}`,
      "Частая причина: в редакторе значения видны, но файл не сохранён — нажми Ctrl+S и снова запусти deploy.",
      "Проверка: в терминале выполни Get-Content .env — в строке PRIVATE_KEY= должен быть длинный ключ 0x..., а не пусто после =.",
    ].join(" "),
  );
}

if (!/^[0-9a-f]+$/i.test(pkBody)) {
  throw new Error(
    "PRIVATE_KEY должен содержать только символы 0-9 и a-f после нормализации. Проверь, что это именно экспорт из кошелька, без лишних символов в конце строки.",
  );
}

if (pkBody.length === 40) {
  throw new Error(
    "Получилось ровно 40 hex-символов — это формат адреса. Нужен приватный ключ (64 hex). В MetaMask: Account details → Show private key.",
  );
}

if (pkBody.length !== 64) {
  throw new Error(
    [
      `После очистки в PRIVATE_KEY получилось ${pkBody.length} hex-символов, а нужно ровно 64.`,
      "Частые причины: на той же строке после значения стоит # — комментарий и значение режутся; ключ обрезан при копировании.",
      "Сделай строку только PRIVATE_KEY=0x...(64 символа), без # на этой строке.",
    ].join(" "),
  );
}

process.env.PRIVATE_KEY = `0x${pkBody}`;

const { ethers } = await network.create({ network: "sepolia" });

const [deployer] = await ethers.getSigners();
if (deployer === undefined) {
  throw new Error(
    "Нет подписанта для sepolia: проверь PRIVATE_KEY в .env и networks.sepolia.accounts в hardhat.config.",
  );
}

console.log("Деплой с кошелька:", deployer.address);
console.log("Владелец токена (constructor):", initialOwner);

const BomTok = await ethers.getContractFactory("BomTok");
const bomTok = await BomTok.deploy(initialOwner);
await bomTok.waitForDeployment();

console.log("BomTok задеплоен:", await bomTok.getAddress());
