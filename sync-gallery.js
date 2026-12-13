const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const sharp = require("sharp");

const DRIVE_SOURCE =
  "G:/My Drive/Personal & Projects/Website Stuff/JJ Photography/JJ Photography/Website Photos";
const SITE_DEST = path.join(__dirname, "assets", "gallery");

const CATEGORIES = {
  "The Creative": "creative",
  "In Focus": "in-focus",
  "The Art of Sport": "art-of-sport",
  "The Athlete": "athlete",
  Unscripted: "unscripted",
};

const VALID_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

function collectImageFiles(directory) {
  const imageFiles = [];

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      imageFiles.push(...collectImageFiles(entryPath));
    } else if (VALID_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      imageFiles.push(entryPath);
    }
  }

  return imageFiles;
}

async function syncGallery() {
  fs.mkdirSync(SITE_DEST, { recursive: true });
  const manifest = [];

  for (const [driveFolder, category] of Object.entries(CATEGORIES)) {
    const sourceDir = path.join(DRIVE_SOURCE, driveFolder);
    const outputDir = path.join(SITE_DEST, category);

    if (!fs.existsSync(sourceDir)) {
      console.warn(`Skipping missing folder: ${sourceDir}`);
      continue;
    }

    fs.mkdirSync(outputDir, { recursive: true });
    const driveFiles = fs.readdirSync(sourceDir);
    const expectedOutputs = new Set();

    async function processPhoto(sourcePath, sourceMtime) {
      const outputName = `${path.parse(sourcePath).name}.jpg`;
      const outputPath = path.join(outputDir, outputName);

      if (expectedOutputs.has(outputName)) {
        throw new Error(`Multiple source photos map to ${category}/${outputName}.`);
      }
      expectedOutputs.add(outputName);

      const needsBuild =
        !fs.existsSync(outputPath) ||
        sourceMtime > fs.statSync(outputPath).mtimeMs;

      if (needsBuild) {
        await sharp(sourcePath)
          .rotate()
          .resize({ width: 1600, withoutEnlargement: true })
          .jpeg({ quality: 82, mozjpeg: true })
          .toFile(outputPath);
        console.log(`Optimized: ${category}/${outputName}`);
      }

      manifest.push({
        category,
        src: `assets/gallery/${category}/${outputName}`,
        alt: path.parse(sourcePath).name.replace(/[-_]+/g, " "),
      });
    }

    for (const file of driveFiles) {
      const sourcePath = path.join(sourceDir, file);
      const extension = path.extname(file).toLowerCase();

      if (VALID_EXTENSIONS.has(extension)) {
        await processPhoto(sourcePath, fs.statSync(sourcePath).mtimeMs);
      } else if (extension === ".zip") {
        const extractionDir = fs.mkdtempSync(path.join(os.tmpdir(), "jj-gallery-"));
        try {
          execFileSync("tar", ["-xf", sourcePath, "-C", extractionDir]);
          for (const imagePath of collectImageFiles(extractionDir)) {
            await processPhoto(imagePath, fs.statSync(sourcePath).mtimeMs);
          }
        } finally {
          fs.rmSync(extractionDir, { recursive: true, force: true });
        }
      }
    }

    for (const existing of fs.readdirSync(outputDir)) {
      if (existing === "manifest.json" || expectedOutputs.has(existing)) continue;
      const existingPath = path.join(outputDir, existing);
      if (fs.statSync(existingPath).isFile()) {
        fs.unlinkSync(existingPath);
        console.log(`Removed deleted photo: ${category}/${existing}`);
      }
    }
  }

  fs.writeFileSync(
    path.join(SITE_DEST, "manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`
  );
  console.log(`Done! Synced ${manifest.length} photos to manifest.json.`);
}

syncGallery().catch((error) => {
  console.error("Gallery sync failed.", error);
  process.exitCode = 1;
});
