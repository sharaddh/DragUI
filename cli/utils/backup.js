import fs from "fs";
import path from "path";

export default function backupFile(filePath) {
  if (!filePath || !fs.existsSync(filePath)) {
    return null;
  }

  const backupDir = path.join(".dropui", "backups");
  fs.mkdirSync(backupDir, { recursive: true, mode: 0o700 });

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const fileName = path.basename(filePath);
  const destination = path.join(backupDir, `${fileName}.${stamp}.bak`);

  fs.copyFileSync(filePath, destination);
  return destination;
}
