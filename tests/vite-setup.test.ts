import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = resolve(__dirname, "..");

describe("React with Vite Setup", () => {
  describe("Dependencies", () => {
    it("should have react and react-dom installed", () => {
      const packageJsonPath = resolve(projectRoot, "package.json");
      const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf-8"));

      expect(packageJson.dependencies).toBeDefined();
      expect(packageJson.dependencies.react).toBeDefined();
      expect(packageJson.dependencies["react-dom"]).toBeDefined();
    });

    it("should have vite installed as a dependency", () => {
      const packageJsonPath = resolve(projectRoot, "package.json");
      const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf-8"));

      expect(packageJson.dependencies).toBeDefined();
      expect(packageJson.dependencies.vite).toBeDefined();
    });
  });

  describe("Package.json scripts", () => {
    it("should have dev script pointing to vite", () => {
      const packageJsonPath = resolve(projectRoot, "package.json");
      const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf-8"));

      expect(packageJson.scripts.dev).toBe("vite");
    });

    it("should have build script pointing to vite", () => {
      const packageJsonPath = resolve(projectRoot, "package.json");
      const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf-8"));

      expect(packageJson.scripts.build).toBe("vite build");
    });

    it("should have preview script pointing to vite", () => {
      const packageJsonPath = resolve(projectRoot, "package.json");
      const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf-8"));

      expect(packageJson.scripts.preview).toBe("vite preview");
    });
  });

  describe("Project structure", () => {
    it("should have src/App.tsx that exports a basic component", () => {
      const appPath = resolve(projectRoot, "src/App.tsx");
      expect(existsSync(appPath)).toBe(true);

      const appContent = readFileSync(appPath, "utf-8");
      expect(appContent).toContain("export");
      expect(appContent).toContain("function");
    });

    it("should have index.html in the project root with root div", () => {
      const indexPath = resolve(projectRoot, "index.html");
      expect(existsSync(indexPath)).toBe(true);

      const indexContent = readFileSync(indexPath, "utf-8");
      expect(indexContent).toContain('<div id="root">');
    });

    it("should have vite.config.ts", () => {
      const configPath = resolve(projectRoot, "vite.config.ts");
      expect(existsSync(configPath)).toBe(true);
    });
  });
});
