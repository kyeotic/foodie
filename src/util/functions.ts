export function noop() {}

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
