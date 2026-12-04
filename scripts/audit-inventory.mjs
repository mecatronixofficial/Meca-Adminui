import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';
import ts from 'typescript';

// Read source only. Environment values and generated/dependency folders never enter the evidence.
const excluded = new Set(['.git', 'audit', 'node_modules', '.next', 'dist', 'coverage', 'test-results', 'playwright-report']);
const sourceExtensions = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.css', '.ejs']);
const roots = process.argv.slice(2).map(root => resolve(root));
if (!roots.length) roots.push(process.cwd());
const report = { generatedAt: new Date().toISOString(), repositories: [], endpoints: [], publicPages: [], duplicateSources: [] };
const hashes = new Map();
for (const root of roots) {
  const files = [];
  const walk = (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (excluded.has(entry.name) || entry.name.startsWith('.env')) continue;
      const path = join(directory, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (sourceExtensions.has(extname(path))) files.push(path);
    }
  };
  walk(root);
  const repository = { root, files: [], unresolvedRelativeImports: [], syntaxErrors: [] };
  for (const path of files) {
    const content = readFileSync(path, 'utf8');
    const file = relative(root, path).replaceAll('\\', '/');
    repository.files.push({ file, bytes: Buffer.byteLength(content), lines: content.split('\n').length });
    if (content.length > 300) {
      const hash = createHash('sha256').update(content).digest('hex');
      hashes.set(hash, [...(hashes.get(hash) ?? []), { root, file }]);
    }
    if (file.endsWith('/page.tsx') && file.startsWith('src/app/')) report.publicPages.push('/' + file.slice(8, -9).replace(/\/$/, ''));
    if (!/\.[cm]?[jt]sx?$/.test(path)) continue;
    const source = ts.createSourceFile(path, content, ts.ScriptTarget.Latest, true);
    for (const error of source.parseDiagnostics) repository.syntaxErrors.push({ file, message: ts.flattenDiagnosticMessageText(error.messageText, ' ') });
    for (const statement of source.statements) {
      if (ts.isImportDeclaration(statement) && ts.isStringLiteral(statement.moduleSpecifier)) {
        const specifier = statement.moduleSpecifier.text;
        if (specifier.startsWith('.')) {
          const imported = resolve(path, '..', specifier);
          if (!['', '.ts', '.tsx', '.js', '.jsx', '.mjs', '.json', '/index.ts', '/index.tsx'].some(suffix => existsSync(imported + suffix))) repository.unresolvedRelativeImports.push({ file, specifier });
        }
      }
      if (!ts.isClassDeclaration(statement)) continue;
      const decorators = (node) => (ts.canHaveDecorators(node) ? ts.getDecorators(node) ?? [] : []).map(decorator => decorator.expression).filter(ts.isCallExpression);
      const name = (decorator) => decorator.expression.getText(source);
      const argument = (decorator) => decorator.arguments[0] && ts.isStringLiteral(decorator.arguments[0]) ? decorator.arguments[0].text : '';
      const classDecorators = decorators(statement);
      const controller = classDecorators.find(decorator => name(decorator) === 'Controller');
      if (!controller) continue;
      for (const method of statement.members) {
        const methodDecorators = decorators(method);
        for (const decorator of methodDecorators) {
          if (!['Get', 'Post', 'Put', 'Patch', 'Delete', 'Head', 'Options'].includes(name(decorator))) continue;
          report.endpoints.push({ root, file, line: source.getLineAndCharacterOfPosition(method.getStart(source)).line + 1, method: name(decorator).toUpperCase(), path: ('/' + [argument(controller), argument(decorator)].filter(Boolean).join('/')).replace(/\/+/g, '/'), public: [...classDecorators, ...methodDecorators].some(item => name(item) === 'Public'), roles: [...classDecorators, ...methodDecorators].filter(item => name(item) === 'Roles').map(item => item.arguments.map(arg => arg.getText(source)).join(', ')) });
        }
      }
    }
  }
  report.repositories.push(repository);
}
report.duplicateSources = [...hashes.values()].filter(files => files.length > 1);
mkdirSync('audit', { recursive: true });
writeFileSync('audit/inventory.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ repositories: report.repositories.map(repo => ({ root: repo.root, sourceFiles: repo.files.length, syntaxErrors: repo.syntaxErrors.length, unresolvedImports: repo.unresolvedRelativeImports.length })), endpoints: report.endpoints.length, publicPagePatterns: report.publicPages.length, duplicateGroups: report.duplicateSources.length }, null, 2));

