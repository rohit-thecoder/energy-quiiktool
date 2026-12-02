import fs from "node:fs";
for (const name of ["out", "energy-quiiktool-hostinger.zip", "energy-quiiktool-hostinger.zip.tmp"]) fs.rmSync(name, { recursive: true, force: true });
