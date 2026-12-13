import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { RBAC_PRESETS, clonePresetConfig } from './presets';
import { RBAC_STACKS } from './types';
import { evaluate } from './evaluator';
import { generateRbacFiles, generateRbacSnippets } from './generators';
import { syntaxErrors } from '@/test/syntax';

/** Transpiles the generated Plain TS policy and loads it as a CommonJS module. */
function loadPolicy(code: string) {
  const js = ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const module = { exports: {} as Record<string, unknown> };
  new Function('module', 'exports', js)(module, module.exports);
  return module.exports as { can: (r: string, a: string, res: string) => boolean; getEffectivePermissions: (r: string) => Record<string, string[]>; assertCan: (r: string, a: string, res: string) => void };
}

/** Full semantic typecheck of a single generated file in an in-memory program. */
function typeErrors(filename: string, code: string): string[] {
  const options: ts.CompilerOptions = { strict: true, noEmit: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, lib: ['lib.es2022.d.ts'], types: [] };
  const host = ts.createCompilerHost(options);
  const original = host.getSourceFile;
  host.getSourceFile = (name, lang, ...rest) => (name === filename ? ts.createSourceFile(name, code, lang) : original.call(host, name, lang, ...rest));
  const program = ts.createProgram([filename], options, host);
  return ts.getPreEmitDiagnostics(program).map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n'));
}

describe('RBAC code generator', () => {
  for (const preset of RBAC_PRESETS) {
    describe(preset.label, () => {
      const config = clonePresetConfig(preset.id);

      it('produces non-empty files for all 8 stacks', () => {
        expect(RBAC_STACKS).toHaveLength(8);
        for (const stack of RBAC_STACKS) {
          const files = generateRbacFiles(config, stack);
          expect(files.length, stack).toBeGreaterThan(0);
          for (const f of files) expect(f.code.length, `${stack}/${f.filename}`).toBeGreaterThan(100);
        }
      });

      it('is deterministic', () => {
        expect(generateRbacSnippets(clonePresetConfig(preset.id))).toEqual(generateRbacSnippets(clonePresetConfig(preset.id)));
      });

      it('emits syntactically valid TypeScript for every stack', () => {
        const errors = RBAC_STACKS.flatMap((stack) => generateRbacFiles(config, stack).flatMap(syntaxErrors));
        expect(errors).toEqual([]);
      });

      it('emits a Plain TS policy that passes a strict typecheck', () => {
        const [file] = generateRbacFiles(config, 'ts');
        expect(typeErrors('rbac.ts', file.code)).toEqual([]);
      });

      it('agrees with the studio evaluator on every role, action and resource', () => {
        const policy = loadPolicy(generateRbacFiles(config, 'ts')[0].code);
        for (const role of config.roles) {
          for (const resource of config.resources) {
            for (const action of config.actions) {
              expect(policy.can(role.id, action, resource), `${role.id} ${action} ${resource}`).toBe(evaluate(config, role.id, action, resource).allowed);
            }
          }
        }
      });

      it('emits a Prisma schema with the RBAC models', () => {
        const schema = generateRbacFiles(config, 'prisma').find((f) => f.filename.endsWith('.prisma'));
        expect(schema?.code).toMatch(/model \w+ \{/);
      });
    });
  }

  it('throws ForbiddenError from assertCan', () => {
    const config = clonePresetConfig('saas');
    const policy = loadPolicy(generateRbacFiles(config, 'ts')[0].code);
    expect(() => policy.assertCan('viewer', 'delete', 'billing')).toThrow(/not allowed/);
  });
});
