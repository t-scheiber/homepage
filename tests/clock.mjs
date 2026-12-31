// Preloaded into a server process with --import. Starts its clock at TEST_NOW.
const offset = Date.parse(process.env.TEST_NOW) - Date.now();
const realNow = Date.now.bind(Date);
Date.now = () => realNow() + offset;
globalThis.Date = new Proxy(Date, {
  construct: (target, args, newTarget) =>
    Reflect.construct(target, args.length ? args : [Date.now()], newTarget),
});
const origin = performance.timeOrigin + offset;
Object.defineProperty(performance, "timeOrigin", { get: () => origin });
