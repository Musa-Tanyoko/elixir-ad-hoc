import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Turborepo Configuration', () => {
  it('should have a valid turbo.json file', () => {
    const turboConfigPath = path.join(process.cwd(), 'turbo.json');
    expect(fs.existsSync(turboConfigPath)).toBe(true);
    
    const config = JSON.parse(fs.readFileSync(turboConfigPath, 'utf8'));
    
    // Validate schema
    expect(config.$schema).toBe('https://turbo.build/schema.json');
    
    // Validate required tasks exist
    const requiredTasks = ['build', 'dev', 'lint', 'typecheck', 'test', 'e2e'];
    requiredTasks.forEach(task => {
      expect(config.pipeline).toHaveProperty(task);
    });
    
    // Validate build task has proper dependencies
    expect(config.pipeline.build.dependsOn).toContain('^build');
    expect(config.pipeline.build.outputs).toContain('dist/**');
    
    // Validate test task has proper dependencies
    expect(config.pipeline.test.dependsOn).toContain('^build');
    expect(config.pipeline.test.outputs).toContain('coverage/**');
  });

  it('should have a valid .nvmrc file with Node 22', () => {
    const nvmrcPath = path.join(process.cwd(), '.nvmrc');
    expect(fs.existsSync(nvmrcPath)).toBe(true);
    
    const nodeVersion = fs.readFileSync(nvmrcPath, 'utf8').trim();
    expect(nodeVersion).toBe('v22');
  });

  it('should have proper package.json scripts', () => {
    const packageJsonPath = path.join(process.cwd(), 'package.json');
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    
    // Validate Node.js engine requirement
    expect(packageJson.engines.node).toBe('>=22.0.0');
    expect(packageJson.engines.pnpm).toBe('>=8.15.0');
    
    // Validate turbo scripts exist
    const requiredScripts = ['build', 'test', 'lint', 'typecheck', 'e2e'];
    requiredScripts.forEach(script => {
      expect(packageJson.scripts).toHaveProperty(script);
      expect(packageJson.scripts[script]).toMatch(/^turbo run/);
    });
    
    // Validate emulator scripts
    expect(packageJson.scripts).toHaveProperty('emulators:start');
    expect(packageJson.scripts).toHaveProperty('emulators:seed');
  });
});
