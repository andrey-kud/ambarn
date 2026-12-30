// Minimal Chrome DevTools Protocol client used for local smoke checks.
// It uses the built-in WebSocket of Node.js 22+ and needs no npm packages.

export async function connectToPage(port = 9222) {
  const response = await fetch(`http://127.0.0.1:${port}/json/list`);
  const targets = await response.json();
  const page = targets.find((target) => target.type === "page");
  if (!page) throw new Error("No page target found in Chrome");
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });

  let nextId = 0;
  const pending = new Map();
  const events = { console: [], exceptions: [], log: [] };
  const listeners = new Map();

  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id) {
      const waiter = pending.get(message.id);
      if (!waiter) return;
      pending.delete(message.id);
      if (message.error) waiter.reject(new Error(JSON.stringify(message.error)));
      else waiter.resolve(message.result);
      return;
    }
    if (message.method === "Runtime.consoleAPICalled") {
      events.console.push(message.params);
    } else if (message.method === "Runtime.exceptionThrown") {
      events.exceptions.push(message.params);
    } else if (message.method === "Log.entryAdded") {
      events.log.push(message.params);
    }
    const handlers = listeners.get(message.method) || [];
    for (const handler of handlers) handler(message.params);
  });

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++nextId;
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });

  const evaluate = async (expression, { awaitPromise = true, userGesture = false } = {}) => {
    const result = await send("Runtime.evaluate", {
      expression,
      awaitPromise,
      returnByValue: true,
      userGesture
    });
    if (result.exceptionDetails) {
      const description =
        result.exceptionDetails.exception?.description ||
        result.exceptionDetails.text ||
        "Runtime.evaluate failed";
      throw new Error(description);
    }
    return result.result?.value;
  };

  const waitFor = async (expression, timeout = 4000) => {
    const started = Date.now();
    while (Date.now() - started < timeout) {
      try {
        if (await evaluate(`Boolean(${expression})`)) return true;
      } catch {
        // The page may be navigating; retry until the timeout.
      }
      await sleep(60);
    }
    throw new Error(`Timed out waiting for: ${expression}`);
  };

  const on = (method, handler) => {
    if (!listeners.has(method)) listeners.set(method, []);
    listeners.get(method).push(handler);
  };

  const close = () => socket.close();
  return { send, evaluate, waitFor, on, close, events };
}

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
