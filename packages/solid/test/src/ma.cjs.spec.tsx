import { spawnSync } from 'node:child_process'
import assert from 'node:assert/strict'

const runNodeScript = (script: string) => {
  return spawnSync('node', ['-e', script], {
    encoding: 'utf-8',
  })
}

describe('CommonJS Build (solid)', () => {
  it('loads the package through its CommonJS export', () => {
    const script = `
      const assert = require('node:assert/strict')
      const ma = require('@marmo/solid')
      assert.equal(ma, ma.default)
      assert.equal(typeof ma.button, 'function')
      assert.equal(typeof ma.createMarmo, 'function')
    `

    const result = runNodeScript(script)
    assert.equal(result.status, 0, result.stderr)
  })
})
