import log from '../../api/logger'
import { onEvent } from '.'

jest.mock('../../api/session/SessionManager', () => ({
  SessionManager: { getSingleton: () => ({ checkAndGetToken: () => 'token', token: 'token' }) },
}))
jest.mock('../../api/error/ErrorReport', () => ({
  ErrorReport: { createAndMaybeRegisterOnTelemetry: () => ({ logErrorForUser: jest.fn() }) },
}))

describe('onEvent', () => {
  const { VTEX_COLOSSUS_ENDPOINT } = process.env

  afterEach(() => {
    if (VTEX_COLOSSUS_ENDPOINT === undefined) delete process.env.VTEX_COLOSSUS_ENDPOINT
    else process.env.VTEX_COLOSSUS_ENDPOINT = VTEX_COLOSSUS_ENDPOINT
  })

  it('logs the network error when the connection fails before any HTTP status', async () => {
    process.env.VTEX_COLOSSUS_ENDPOINT = 'http://127.0.0.1:1'

    const message = await new Promise<string>(resolve => {
      jest.spyOn(log, 'error').mockImplementation(((text: string) => resolve(text)) as any)
      const unlisten = onEvent({ account: 'acme', workspace: 'dev' } as any, 'sender', 'subject', [], jest.fn())
      setTimeout(unlisten, 500)
    })

    expect(message).toContain('ECONNREFUSED')
  })
})
