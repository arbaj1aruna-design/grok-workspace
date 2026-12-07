/**
 * Best-effort in-page live-data display buffer.
 * Delays delivery to this app's JavaScript for common browser networking APIs.
 * It does not delay the remote server or control cross-origin documents that
 * the browser isolates (for example, a third-party site loaded in an iframe).
 */
const DELAY_MS = 2000;
const INSTALL_KEY = Symbol.for("app.global-live-display-buffer.v2");

if (typeof window !== "undefined" && !(window as any)[INSTALL_KEY]) {
  (window as any)[INSTALL_KEY] = true;
  const wait = () => new Promise<void>((resolve) => window.setTimeout(resolve, DELAY_MS));

  // Fetch: hold the Response until the fixed display buffer has elapsed.
  const nativeFetch = window.fetch.bind(window);
  window.fetch = async (...args: Parameters<typeof fetch>): Promise<Response> => {
    const response = await nativeFetch(...args);
    await wait();
    return response;
  };

  // XMLHttpRequest: delay application callbacks for terminal response events.
  const xhrProto = XMLHttpRequest.prototype as any;
  const nativeAdd = xhrProto.addEventListener;
  const nativeRemove = xhrProto.removeEventListener;
  const wrappedListeners = new WeakMap<object, Map<EventListenerOrEventListenerObject, EventListener>>();
  xhrProto.addEventListener = function(type: string, listener: any, options: any) {
    if (!listener || !["load", "loadend", "readystatechange", "error", "timeout", "abort"].includes(type)) {
      return nativeAdd.call(this, type, listener, options);
    }
    let map = wrappedListeners.get(this);
    if (!map) { map = new Map(); wrappedListeners.set(this, map); }
    let wrapped = map.get(listener);
    if (!wrapped) {
      wrapped = function(this: XMLHttpRequest, event: Event) {
        if (type === "readystatechange" && this.readyState !== XMLHttpRequest.DONE) {
          if (typeof listener === "function") listener.call(this, event);
          else listener.handleEvent(event);
          return;
        }
        void wait().then(() => {
          if (typeof listener === "function") listener.call(this, event);
          else listener.handleEvent(event);
        });
      };
      map.set(listener, wrapped);
    }
    return nativeAdd.call(this, type, wrapped, options);
  };
  xhrProto.removeEventListener = function(type: string, listener: any, options: any) {
    const wrapped = listener && wrappedListeners.get(this)?.get(listener);
    return nativeRemove.call(this, type, wrapped || listener, options);
  };

  // WebSocket: delay message delivery to listeners and onmessage handlers.
  const NativeWebSocket = window.WebSocket;
  const wsListenerMap = new WeakMap<object, Map<any, any>>();
  const BufferedWebSocket = new Proxy(NativeWebSocket, {
    construct(Target, args, NewTarget) {
      const ws = Reflect.construct(Target, args, NewTarget);
      const add = ws.addEventListener.bind(ws);
      const remove = ws.removeEventListener.bind(ws);
      const map = new Map(); wsListenerMap.set(ws, map);
      ws.addEventListener = (type: string, listener: any, options?: any) => {
        if (type !== "message" || !listener) return add(type, listener, options);
        let wrapped = map.get(listener);
        if (!wrapped) {
          wrapped = (event: MessageEvent) => { void wait().then(() => typeof listener === "function" ? listener.call(ws, event) : listener.handleEvent(event)); };
          map.set(listener, wrapped);
        }
        return add(type, wrapped, options);
      };
      ws.removeEventListener = (type: string, listener: any, options?: any) => remove(type, map.get(listener) || listener, options);
      return ws;
    }
  });
  window.WebSocket = BufferedWebSocket as typeof WebSocket;

  // EventSource: delay server-sent event delivery to registered listeners.
  const NativeEventSource = window.EventSource;
  const esMap = new WeakMap<object, Map<any, any>>();
  const BufferedEventSource = new Proxy(NativeEventSource, {
    construct(Target, args, NewTarget) {
      const source = Reflect.construct(Target, args, NewTarget);
      const add = source.addEventListener.bind(source);
      const remove = source.removeEventListener.bind(source);
      const map = new Map(); esMap.set(source, map);
      source.addEventListener = (type: string, listener: any, options?: any) => {
        if (!listener || !["message", "open", "error"].includes(type)) return add(type, listener, options);
        let wrapped = map.get(listener);
        if (!wrapped) {
          wrapped = (event: Event) => { void wait().then(() => typeof listener === "function" ? listener.call(source, event) : listener.handleEvent(event)); };
          map.set(listener, wrapped);
        }
        return add(type, wrapped, options);
      };
      source.removeEventListener = (type: string, listener: any, options?: any) => remove(type, map.get(listener) || listener, options);
      return source;
    }
  });
  window.EventSource = BufferedEventSource as typeof EventSource;
}
