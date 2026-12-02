// Dependency-free ZIP writer for the static export (Node 24). Includes dotfiles.
import fs from "node:fs";
import path from "node:path";
import { crc32, deflateRawSync } from "node:zlib";
const root = path.resolve("out"), target = path.resolve("energy-quiiktool-hostinger.zip"), temp=target+".tmp";
for (const name of ["index.html","404.html",".htaccess","sitemap.xml","robots.txt","_next"]) if (!fs.existsSync(path.join(root,name))) throw Error("Incomplete export: "+name);
const entries=[];
function visit(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){const p=path.join(dir,e.name);if(e.isDirectory())visit(p);else if(e.isFile())entries.push(p);else throw Error("Unexpected export entry: "+p);}}
visit(root);
if(entries.length>65535)throw Error("ZIP64 required");
const fd=fs.openSync(temp,"w"), central=[];let offset=0;
function write(buffer){if(offset+buffer.length>0xffffffff)throw Error("ZIP64 required");let cursor=0;while(cursor<buffer.length){const n=fs.writeSync(fd,buffer,cursor,buffer.length-cursor);if(n<=0)throw Error("Short ZIP write");cursor+=n;}offset+=buffer.length;}
try {
  for(const file of entries){
    const name=Buffer.from(path.relative(root,file).split(path.sep).join("/"),"utf8"), raw=fs.readFileSync(file), compressed=deflateRawSync(raw,{level:6}), checksum=crc32(raw), start=offset;
    if(name.length>65535||raw.length>0xffffffff||compressed.length>0xffffffff)throw Error("ZIP64 required");
    const local=Buffer.alloc(30);local.writeUInt32LE(0x04034b50);local.writeUInt16LE(20,4);local.writeUInt16LE(0x800,6);local.writeUInt16LE(8,8);local.writeUInt16LE(33,12);local.writeUInt32LE(checksum,14);local.writeUInt32LE(compressed.length,18);local.writeUInt32LE(raw.length,22);local.writeUInt16LE(name.length,26);
    write(local);write(name);write(compressed);
    const record=Buffer.alloc(46);record.writeUInt32LE(0x02014b50);record.writeUInt16LE(20,4);record.writeUInt16LE(20,6);record.writeUInt16LE(0x800,8);record.writeUInt16LE(8,10);record.writeUInt16LE(33,14);record.writeUInt32LE(checksum,16);record.writeUInt32LE(compressed.length,20);record.writeUInt32LE(raw.length,24);record.writeUInt16LE(name.length,28);record.writeUInt32LE(start,42);central.push(record,name);
  }
  const start=offset;for(const b of central)write(b);const size=offset-start,end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);end.writeUInt32LE(size,12);end.writeUInt32LE(start,16);write(end);fs.closeSync(fd);fs.renameSync(temp,target);
} catch(error){try{fs.closeSync(fd)}catch{}fs.rmSync(temp,{force:true});throw error;}
console.log("Created "+target+" ("+entries.length+" files, "+(offset/1048576).toFixed(2)+" MiB). Extract directly into the dedicated subdomain document root.");
