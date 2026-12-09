import assert from 'node:assert/strict'
import test from 'node:test'

import { apply } from '../index.js'

/** Register the Host half against a stub context and return its route handlers. */
function routesOf() {
  const routes = new Map()
  const ctx = {
    tools: { register: () => () => undefined },
    webServer: {
      register: (route) => {
        routes.set(route.path, route.handler)
        return () => routes.delete(route.path)
      },
      getOrigin: () => 'http://127.0.0.1:1',
    },
    effect: (callback) => {
      callback()
    },
    workingDirectory: { ensure: async () => '/tmp' },
  }
  apply(ctx, { cli: '/nonexistent/voxcpm', outputDir: '/tmp/dsh-voxcpm-test', timeoutMs: 10_000 })
  return routes
}

/** A response that only records the status line, for handlers that do not stream. */
function responseOf() {
  return {
    statusCode: 0,
    headers: {},
    writeHead(status, headers) {
      this.statusCode = status
      this.headers = headers ?? {}
      return this
    },
    end() {},
  }
}

const requestOf = (method, headers = {}) => ({
  method,
  url: '/voxcpm/api/check',
  headers: { host: '127.0.0.1:1', ...headers },
})

test('the update-check route rejects GET so a cross-site request cannot start it', async () => {
  const handler = routesOf().get('/voxcpm/api/check')
  assert.equal(typeof handler, 'function')

  const response = responseOf()
  await handler(requestOf('GET'), response)
  assert.equal(response.statusCode, 405)
  assert.equal(response.headers.allow, 'POST')
})

test('a cross-origin update check is rejected before the method check', async () => {
  const handler = routesOf().get('/voxcpm/api/check')

  const foreignOrigin = responseOf()
  await handler(requestOf('POST', { origin: 'https://evil.example' }), foreignOrigin)
  assert.equal(foreignOrigin.statusCode, 403)
})
