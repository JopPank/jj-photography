const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

const DRIVE_SOURCE = "G:/My Drive/JJ Photography/Website Photos";
const SITE_DEST = path.join(__dirname, "assets", "gallery");

const CATEGORIES = {
  "The Creative": "creative",
  "In Focus": "in-focus",
  "The Art of Sport": "art-of-sport",
  "The Athlete": "athlete",
  Unscripted: "unscripted",
};

const VALID_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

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
    const driveFiles = fs.readdirSync(sourceDir).filter((file) =>
      VALID_EXTENSIONS.has(path.extname(file).toLowerCase())
    );
    const expectedOutputs = new Set();

    for (const file of driveFiles) {
      const sourcePath = path.join(sourceDir, file);
      const outputName = `${path.parse(file).name}.jpg`;
      const outputPath = path.join(outputDir, outputName);

      if (expectedOutputs.has(outputName)) {
        throw new Error(`Multiple source photos map to ${category}/${outputName}.`);
      }
      expectedOutputs.add(outputName);

      const needsBuild =
        !fs.existsSync(outputPath) ||
        fs.statSync(sourcePath).mtimeMs > fs.statSync(outputPath).mtimeMs;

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
        alt: path.parse(file).name.replace(/[-_]+/g, " "),
      });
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
