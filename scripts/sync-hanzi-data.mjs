import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const curriculumDir = path.join(rootDir, 'src', 'data', 'curriculum');
const hanziPkgDir = path.join(rootDir, 'node_modules', 'hanzi-writer-data');
const outDir = path.join(rootDir, 'public', 'hanzi-data');

const BASE_CHARS = [
  '汉', '字', '妈', '麻', '马', '骂', '吗',
  '你', '好', '谢', '再', '见', '我', '他', '她', '们', '是', '不', '叫', '什', '么', '名',
  '零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '百',
  '年', '月', '日', '号', '今', '天', '明', '昨', '星', '期', '点', '分', '半', '现', '在',
  '水', '茶', '咖', '啡', '米', '饭', '菜', '吃', '喝', '想', '要', '多', '少', '钱', '块', '杯', '请', '给',
  '的', '家', '有', '爸', '妈', '哥', '姐', '弟', '妹', '朋', '友', '谁', '这', '那',
  '去', '来', '做', '工', '作', '学', '习', '看', '书', '睡', '觉', '呢', '了', '个', '本', '哪', '里', '人', '中', '国'
];

const cjkRegex = /[\u4e00-\u9fff]/g;
const collected = new Set(BASE_CHARS);

if (fs.existsSync(curriculumDir)) {
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.name.endsWith('.json')) {
        const content = fs.readFileSync(fullPath, 'utf8');
        const matches = content.match(cjkRegex);
        if (matches) {
          for (const ch of matches) collected.add(ch);
        }
      }
    }
  };
  walk(curriculumDir);
}

fs.mkdirSync(outDir, { recursive: true });

let copied = 0;
let missing = 0;

if (fs.existsSync(hanziPkgDir)) {
  for (const ch of collected) {
    const src = path.join(hanziPkgDir, `${ch}.json`);
    const dst = path.join(outDir, `${ch}.json`);
    if (fs.existsSync(src)) {
      if (!fs.existsSync(dst)) {
        fs.copyFileSync(src, dst);
      }
      copied++;
    } else {
      missing++;
    }
  }
  console.log(`[sync-hanzi] Ready ${copied} character stroke files in public/hanzi-data (missing: ${missing}).`);
} else {
  console.warn('[sync-hanzi] node_modules/hanzi-writer-data not installed yet; skipping copy.');
}
