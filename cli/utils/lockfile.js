import fs from "fs";

const LOCKFILE = "dropui.lock";

const emptyLock = () => ({ components: {}, files: {} });

export function getLockfilePath() {
  return LOCKFILE;
}

export function readLockfile() {
  if (!fs.existsSync(LOCKFILE)) {
    return emptyLock();
  }

  try {
    const parsed = JSON.parse(fs.readFileSync(LOCKFILE, "utf8"));
    if (!parsed || typeof parsed !== "object") {
      throw new Error("not an object");
    }
    return {
      ...parsed,
      components:
        parsed.components && typeof parsed.components === "object"
          ? parsed.components
          : {},
      files:
        parsed.files && typeof parsed.files === "object" ? parsed.files : {},
    };
  } catch (error) {
    throw new Error(`dropui.lock is invalid: ${error.message}. Fix or delete it and reinstall components.`);
  }
}

export function saveLockfile(data) {
  fs.writeFileSync(LOCKFILE, JSON.stringify(data, null, 2) + "\n");
}

export function addComponent(name, version, files) {
  if (!name) throw new Error("Component name is required");
  const lock = readLockfile();
  lock.components[name] = version || "1.0.0";
  if (Array.isArray(files) && files.length) {
    lock.files[name] = files;
  }
  saveLockfile(lock);
}

export function removeComponent(name) {
  const lock = readLockfile();
  delete lock.components[name];
  if (lock.files) delete lock.files[name];
  saveLockfile(lock);
}
