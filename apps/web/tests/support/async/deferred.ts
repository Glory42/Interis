export type Deferred<T = void> = {
  promise: Promise<T>;
  resolve: (value: T | PromiseLike<T>) => void;
  reject: (reason?: unknown) => void;
};

// Lets a test hold an MSW request open until it has asserted the pending /
// optimistic state, then release it deterministically instead of racing a
// fixed setTimeout delay under CI load.
export const createDeferred = <T = void>(): Deferred<T> => {
  let resolve: (value: T | PromiseLike<T>) => void = () => {};
  let reject: (reason?: unknown) => void = () => {};
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
};
