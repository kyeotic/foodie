export function noop() {}

export async function withRollback<T extends () => Promise<R>, R>(
  action: T,
  onFail: T,
  rethrow = true,
): Promise<R> {
  try {
    return await action()
  } catch (e: any) {
    const r = await onFail()
    if (rethrow) throw e
    return r
  }
}

// ANother version, not sure which is better
// export async function withRollback<R>(
//   action: () => Promise<R>,
//   onFail: (error: any) => Promise<R>,
//   rethrow = true,
// ): Promise<R> {
//   try {
//     return await action()
//   } catch (e: any) {
//     console.error('rollback error', e)
//     const r = await onFail(e)
//     if (rethrow) throw e
//     return r
//   }
// }

export function confirm<T>(msg: string, fn: () => T): Promise<T | null> {
  return new Promise((resolve, reject) => {
    try {
      if (window.confirm(msg)) {
        resolve(fn())
      } else {
        resolve(null)
      }
    } catch (e) {
      reject(e)
    }
  })
}
