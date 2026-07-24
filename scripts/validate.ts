import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function listJsonFiles(dir: string): Promise<string[]> {
  const output: string[] = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      output.push(...(await listJsonFiles(full)));
    } else if (entry.isFile() && entry.name.endsWith(".json")) {
      output.push(full);
    }
  }
  return output;
}

async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(await fs.readFile(file, "utf8")) as T;
}

async function main(): Promise<void> {
  const Ajv2020 = (await import("ajv/dist/2020.js")) as unknown as { default: new (options: object) => any };
  const addFormatsModule = (await import("ajv-formats")) as unknown as { default: (ajv: any) => void };
  const ajv = new Ajv2020.default({ allErrors: true, strict: false });
  addFormatsModule.default(ajv);
  const resourceSchema = await readJson(path.join(rootDir, "schema", "resource.schema.json"));
  const collectionSchema = await readJson(path.join(rootDir, "schema", "collection.schema.json"));
  const validateResource = ajv.compile(resourceSchema as object);
  const validateCollection = ajv.compile(collectionSchema as object);
  const errors: string[] = [];

  const idSet = new Map<string, string>();
  const catalogueFiles = await listJsonFiles(path.join(rootDir, "catalogue"));
  for (const file of catalogueFiles) {
    const data = await readJson<unknown>(file);
    if (!Array.isArray(data)) {
      errors.push(`${path.relative(rootDir, file)} must be an array`);
      continue;
    }
    for (const entry of data) {
      if (!validateResource(entry)) {
        errors.push(`${path.relative(rootDir, file)} invalid resource: ${ajv.errorsText(validateResource.errors)}`);
        continue;
      }
      const id = (entry as { id: string }).id;
      const existing = idSet.get(id);
      if (existing) {
        errors.push(`Duplicate resource id "${id}" in ${existing} and ${path.relative(rootDir, file)}`);
      } else {
        idSet.set(id, path.relative(rootDir, file));
      }
    }
  }

  const collectionFiles = await listJsonFiles(path.join(rootDir, "collections"));
  for (const file of collectionFiles) {
    const data = await readJson<unknown>(file);
    if (!validateCollection(data)) {
      errors.push(`${path.relative(rootDir, file)} invalid collection: ${ajv.errorsText(validateCollection.errors)}`);
      continue;
    }
    for (const ref of (data as { resources: Array<{ id: string }> }).resources) {
      if (!idSet.has(ref.id)) {
        errors.push(`${path.relative(rootDir, file)} references unknown resource id "${ref.id}"`);
      }
    }
  }

  const report = {
    validatedAt: new Date().toISOString(),
    catalogueFiles: catalogueFiles.length,
    collectionFiles: collectionFiles.length,
    resourceCount: idSet.size,
    errorCount: errors.length,
    errors,
  };
  await fs.writeFile(path.join(rootDir, "reports", "latest-validation.json"), `${JSON.stringify(report, null, 2)}\n`, "utf8");

  if (errors.length) {
    for (const error of errors) console.error(error);
    process.exit(1);
  }
  console.log(`Validation successful (${idSet.size} resources).`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
