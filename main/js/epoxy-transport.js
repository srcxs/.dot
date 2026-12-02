import initEpoxy, {
  EpoxyClient,
  EpoxyClientOptions,
  EpoxyHandlers,
  info as epoxyInfo,
} from "@mercuryworkshop/epoxy-tls/minimal-epoxy";

const optionNames = [
  "wisp_v2",
  "udp_extension_required",
  "title_case_headers",
  "ws_title_case_headers",
  "wisp_ws_protocols",
  "redirect_limit",
  "header_limit",
  "buffer_size",
];

export default class EpoxyTransport {
  ready = false;
  client_version = epoxyInfo;
  client = null;
  wisp;
  opts;

  constructor(opts) {
    this.wisp = opts.wisp;
    this.opts = opts;
  }

  setopt(options, name) {
    if (this.opts[name] != null) options[name] = this.opts[name];
  }

  async init() {
    await initEpoxy();

    const options = new EpoxyClientOptions();
    options.user_agent = navigator.userAgent;
    for (const name of optionNames) this.setopt(options, name);
    this.client = new EpoxyClient(this.wisp, options);
    this.ready = true;
  }

  async meta() {}

  async request(remote, method, body, headers) {
    if (body instanceof Blob) body = await body.arrayBuffer();

    const headersObject = {};
    for (const [key, value] of headers) {
      if (headersObject[key]) {
        console.warn(`Duplicate header key "${key}" detected. Overwriting previous value.`);
      }
      headersObject[key] = value;
    }

    const response = await this.client.fetch(remote.href, {
      method,
      body,
      headers: headersObject,
      redirect: "manual",
    });
    const responseHeaders = [];
    for (const [key, value] of Object.entries(response.rawHeaders)) {
      if (Array.isArray(value)) {
        for (const headerValue of value) responseHeaders.push([key, headerValue]);
      } else {
        responseHeaders.push([key, value]);
      }
    }

    return {
      body: response.body,
      headers: responseHeaders,
      status: response.status,
      statusText: response.statusText,
    };
  }

  connect(url, protocols, requestHeaders, onopen, onmessage, onclose, onerror) {
    const handlers = new EpoxyHandlers(
      () => onopen("", ""),
      () => onclose(1000, "Closed by remote"),
      onerror,
      data => onmessage(data instanceof Uint8Array ? data.buffer : data),
    );

    const headersObject = {};
    for (const [key, value] of requestHeaders) {
      if (headersObject[key]) {
        console.warn(`Duplicate header key "${key}" detected. Overwriting previous value.`);
      }
      headersObject[key] = value;
    }

    const websocket = this.client.connect_websocket(handlers, url.href, protocols, headersObject);
    return [
      async data => {
        if (data instanceof Blob) data = await data.arrayBuffer();
        (await websocket).send(data);
      },
      async (code, reason) => (await websocket).close(code, reason || ""),
    ];
  }
}
