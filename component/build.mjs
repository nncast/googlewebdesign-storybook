// Run after changing the settings component:  node component/build.mjs
// Copies it to the story and the reading build, and packs the zip for Google Web Designer.
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { deflateRawSync, crc32 } from 'node:zlib';

const root = fileURLToPath(new URL('..', import.meta.url));
const from = root + 'component/storybook-settings/';
const { version, files } = JSON.parse(readFileSync(from + 'manifest.json', 'utf8'));

for (const js of files.js) {
  for (const folder of ['', 'gwd_preview_Storybook_Demo/']) copyFileSync(from + js, root + folder + js);
}

const parts = [], index = [];
let offset = 0;
for (const name of ['manifest.json', ...files.js]) {
  const data = readFileSync(from + name), packed = deflateRawSync(data, { level: 9 }), title = Buffer.from(name);
  const info = Buffer.alloc(26); // the part that both zip headers share
  info.writeUInt16LE(20, 0);
  info.writeUInt16LE(8, 4);
  info.writeUInt16LE(0x5c21, 8); // a fixed date, so the same files always give the same zip
  info.writeUInt32LE(crc32(data), 10);
  info.writeUInt32LE(packed.length, 14);
  info.writeUInt32LE(data.length, 18);
  info.writeUInt16LE(title.length, 22);
  const place = Buffer.alloc(14);
  place.writeUInt32LE(offset, 10);
  parts.push(Buffer.from('PK\x03\x04'), info, title, packed);
  index.push(Buffer.from('PK\x01\x02'), Buffer.from([20, 0]), info, place, title);
  offset += 30 + title.length + packed.length;
}
const list = Buffer.concat(index), end = Buffer.alloc(22);
end.write('PK\x05\x06', 'latin1');
end.writeUInt16LE(files.js.length + 1, 8);
end.writeUInt16LE(files.js.length + 1, 10);
end.writeUInt32LE(list.length, 12);
end.writeUInt32LE(offset, 16);
writeFileSync(root + 'component/storybook-settings.zip', Buffer.concat([...parts, list, end]));
console.log(`Storybook Settings version ${version}: copied to 2 folders and packed.`);
