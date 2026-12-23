const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');

const root = path.resolve(__dirname, '..');
const cucumber = path.join(root, 'node_modules', '@cucumber', 'cucumber', 'bin', 'cucumber.js');

test('a failed Cucumber scenario produces an HTML report', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'cucumber-report-'));
  const report = path.join(directory, 'report.html');

  try {
    const result = spawnSync(process.execPath, [cucumber, '--tags', '@tc03', '--format', `html:${report}`], {
      cwd: root,
      env: { ...process.env, PLAYWRIGHT_BROWSERS_PATH: path.join(directory, 'missing-browsers') },
      encoding: 'utf8',
      timeout: 60000,
    });

    assert.ifError(result.error);
    assert.equal(result.status, 1, result.stderr);
    const html = fs.readFileSync(report, 'utf8');
    assert.match(html, /Login with incorrect credentials/);
    assert.match(html, /Executable doesn't exist/);
  } finally {
    if (fs.existsSync(report)) fs.unlinkSync(report);
    fs.rmdirSync(directory);
  }
});
