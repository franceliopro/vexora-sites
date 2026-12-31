var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e2) {
    throw err = [e2], e2;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// dist/server/chunks/compiler_Deu7_a5X.mjs
function normalizeLF(code) {
  return code.replace(/\r\n|\r(?!\n)|\n/g, "\n");
}
function codeFrame(src, loc) {
  if (!loc || loc.line === void 0 || loc.column === void 0) return "";
  const lines = normalizeLF(src).split("\n").map((ln) => ln.replace(/\t/g, "  "));
  const visibleLines = [];
  for (let n2 = -2; n2 <= 2; n2++) if (lines[loc.line + n2]) visibleLines.push(loc.line + n2);
  let gutterWidth = 0;
  for (const lineNo of visibleLines) {
    let w = `> ${lineNo}`;
    if (w.length > gutterWidth) gutterWidth = w.length;
  }
  let output = "";
  for (const lineNo of visibleLines) {
    const isFocusedLine = lineNo === loc.line - 1;
    output += isFocusedLine ? "> " : "  ";
    output += `${lineNo + 1} | ${lines[lineNo]}
`;
    if (isFocusedLine) output += `${Array.from({ length: gutterWidth }).join(" ")}  | ${Array.from({ length: loc.column }).join(" ")}^
`;
  }
  return output;
}
function isAstroError(e2) {
  return e2 != null && (e2 instanceof AstroError || AstroError.is(e2));
}
function encodeHexUpperCase(data) {
  let result = "";
  for (let i2 = 0; i2 < data.length; i2++) {
    result += alphabetUpperCase[data[i2] >> 4];
    result += alphabetUpperCase[data[i2] & 15];
  }
  return result;
}
function decodeHex(data) {
  if (data.length % 2 !== 0) throw new Error("Invalid hex string");
  const result = new Uint8Array(data.length / 2);
  for (let i2 = 0; i2 < data.length; i2 += 2) {
    if (!(data[i2] in decodeMap)) throw new Error("Invalid character");
    if (!(data[i2 + 1] in decodeMap)) throw new Error("Invalid character");
    result[i2 / 2] |= decodeMap[data[i2]] << 4;
    result[i2 / 2] |= decodeMap[data[i2 + 1]];
  }
  return result;
}
function encodeBase64(bytes) {
  return encodeBase64_internal(bytes, base64Alphabet, EncodingPadding.Include);
}
function encodeBase64_internal(bytes, alphabet, padding) {
  let result = "";
  for (let i2 = 0; i2 < bytes.byteLength; i2 += 3) {
    let buffer2 = 0;
    let bufferBitSize = 0;
    for (let j = 0; j < 3 && i2 + j < bytes.byteLength; j++) {
      buffer2 = buffer2 << 8 | bytes[i2 + j];
      bufferBitSize += 8;
    }
    for (let j = 0; j < 4; j++) if (bufferBitSize >= 6) {
      result += alphabet[buffer2 >> bufferBitSize - 6 & 63];
      bufferBitSize -= 6;
    } else if (bufferBitSize > 0) {
      result += alphabet[buffer2 << 6 - bufferBitSize & 63];
      bufferBitSize = 0;
    } else if (padding === EncodingPadding.Include) result += "=";
  }
  return result;
}
function decodeBase64(encoded) {
  return decodeBase64_internal(encoded, base64DecodeMap, DecodingPadding.Required);
}
function decodeBase64_internal(encoded, decodeMap2, padding) {
  const result = new Uint8Array(Math.ceil(encoded.length / 4) * 3);
  let totalBytes = 0;
  for (let i2 = 0; i2 < encoded.length; i2 += 4) {
    let chunk = 0;
    let bitsRead = 0;
    for (let j = 0; j < 4; j++) {
      if (padding === DecodingPadding.Required && encoded[i2 + j] === "=") continue;
      if (padding === DecodingPadding.Ignore && (i2 + j >= encoded.length || encoded[i2 + j] === "=")) continue;
      if (j > 0 && encoded[i2 + j - 1] === "=") throw new Error("Invalid padding");
      if (!(encoded[i2 + j] in decodeMap2)) throw new Error("Invalid character");
      chunk |= decodeMap2[encoded[i2 + j]] << (3 - j) * 6;
      bitsRead += 6;
    }
    if (bitsRead < 24) {
      let unused;
      if (bitsRead === 12) unused = chunk & 65535;
      else if (bitsRead === 18) unused = chunk & 255;
      else throw new Error("Invalid padding");
      if (unused !== 0) throw new Error("Invalid padding");
    }
    const byteLength = Math.floor(bitsRead / 8);
    for (let i3 = 0; i3 < byteLength; i3++) {
      result[totalBytes] = chunk >> 16 - i3 * 8 & 255;
      totalBytes++;
    }
  }
  return result.slice(0, totalBytes);
}
function normalizeCspResourceEntry(entry) {
  if (typeof entry === "string") return {
    resource: entry,
    kind: "default"
  };
  return {
    resource: entry.resource,
    kind: entry.kind ?? "default"
  };
}
function normalizeCspHashEntry(entry) {
  if (typeof entry === "string") return {
    hash: entry,
    kind: "default"
  };
  return {
    hash: entry.hash,
    kind: entry.kind ?? "default"
  };
}
function partitionByKind(directive) {
  const groups = {
    default: {
      resources: [],
      hashes: []
    },
    element: {
      resources: [],
      hashes: []
    },
    attribute: {
      resources: [],
      hashes: []
    }
  };
  for (const entry of directive.resources) {
    const { resource, kind } = normalizeCspResourceEntry(entry);
    groups[kind].resources.push(resource);
  }
  for (const entry of directive.hashes) {
    const { hash, kind } = normalizeCspHashEntry(entry);
    groups[kind].hashes.push(hash);
  }
  return groups;
}
async function decodeKey(encoded) {
  const bytes = decodeBase64(encoded);
  return crypto.subtle.importKey("raw", bytes.buffer, ALGORITHM, true, ["encrypt", "decrypt"]);
}
async function encryptString(key, raw, additionalData) {
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH / 2));
  const data = encoder$1.encode(raw);
  const params = {
    name: ALGORITHM,
    iv
  };
  if (additionalData) params.additionalData = encoder$1.encode(additionalData);
  const buffer2 = await crypto.subtle.encrypt(params, key, data);
  return encodeHexUpperCase(iv) + encodeBase64(new Uint8Array(buffer2));
}
async function decryptString(key, encoded, additionalData) {
  const iv = decodeHex(encoded.slice(0, IV_LENGTH));
  const dataArray = decodeBase64(encoded.slice(IV_LENGTH));
  const params = {
    name: ALGORITHM,
    iv
  };
  if (additionalData) params.additionalData = encoder$1.encode(additionalData);
  const decryptedBuffer = await crypto.subtle.decrypt(params, key, dataArray);
  return decoder$1.decode(decryptedBuffer);
}
async function generateCspDigest(data, algorithm) {
  const hashBuffer = await crypto.subtle.digest(algorithm, encoder$1.encode(data));
  const hash = encodeBase64(new Uint8Array(hashBuffer));
  return `${ALGORITHMS[algorithm]}${hash}`;
}
function resolvePortableKey(has, specifier) {
  const normalized = specifier.replaceAll("\\", "/");
  const start = /^[A-Za-z]:/.test(normalized) ? 2 : 0;
  if (normalized[start] !== "/") return;
  let candidate = normalized.slice(start);
  while (candidate.length > 1) {
    const slash2 = candidate.indexOf("/", 1);
    if (slash2 === -1) return;
    candidate = candidate.slice(slash2);
    if (has(candidate)) return candidate;
  }
}
function isRoute404(route) {
  return ROUTE404_RE.test(route);
}
function isRoute500(route) {
  return ROUTE500_RE.test(route);
}
function isRoute3xx(route) {
  return ROUTE3XX_RE.test(route);
}
function createError(name) {
  return new AstroError({
    ...UnavailableAstroGlobal,
    message: UnavailableAstroGlobal.message(name)
  });
}
function createAstro(site) {
  return {
    get site() {
      console.warn(`Astro.site inside getStaticPaths is deprecated and will be removed in a future major version of Astro. Use import.meta.env.SITE instead`);
      return site ? new URL(site) : void 0;
    },
    get generator() {
      console.warn(`Astro.generator inside getStaticPaths is deprecated and will be removed in a future major version of Astro.`);
      return ASTRO_GENERATOR;
    },
    get callAction() {
      throw createError("callAction");
    },
    get clientAddress() {
      throw createError("clientAddress");
    },
    get cookies() {
      throw createError("cookies");
    },
    get csp() {
      throw createError("csp");
    },
    get currentLocale() {
      throw createError("currentLocale");
    },
    get getActionResult() {
      throw createError("getActionResult");
    },
    get isPrerendered() {
      throw createError("isPrerendered");
    },
    get locals() {
      throw createError("locals");
    },
    get originPathname() {
      throw createError("originPathname");
    },
    get params() {
      throw createError("params");
    },
    get preferredLocale() {
      throw createError("preferredLocale");
    },
    get preferredLocaleList() {
      throw createError("preferredLocaleList");
    },
    get props() {
      throw createError("props");
    },
    get redirect() {
      throw createError("redirect");
    },
    get request() {
      throw createError("request");
    },
    get response() {
      throw createError("response");
    },
    get rewrite() {
      throw createError("rewrite");
    },
    get routePattern() {
      throw createError("routePattern");
    },
    get self() {
      throw createError("self");
    },
    get slots() {
      throw createError("slots");
    },
    get url() {
      throw createError("url");
    },
    get session() {
      throw createError("session");
    },
    get cache() {
      throw createError("cache");
    },
    get logger() {
      throw createError("logger");
    }
  };
}
function createRenderInstruction(instruction) {
  instruction[RenderInstructionSymbol] = true;
  return instruction;
}
function isRenderInstruction(chunk) {
  return chunk && typeof chunk === "object" && chunk[RenderInstructionSymbol];
}
function isScriptInstruction(chunk) {
  return chunk && typeof chunk === "object" && "type" in chunk && chunk.type === "script";
}
function isPromise(value) {
  return typeof value === "object" && value !== null && typeof value.then === "function";
}
async function* streamAsyncIterator(stream) {
  const reader = stream.getReader();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return;
      yield value;
    }
  } finally {
    reader.releaseLock();
  }
}
function entityFor(code) {
  switch (code) {
    case 38:
      return "&amp;";
    case 60:
      return "&lt;";
    case 62:
      return "&gt;";
    case 39:
      return "&#39;";
    default:
      return "&quot;";
  }
}
function escapeHTML(value) {
  ESCAPABLE.lastIndex = 0;
  if (!ESCAPABLE.test(value)) return value;
  let output = "";
  let last = 0;
  do {
    const index = ESCAPABLE.lastIndex - 1;
    if (last !== index) output += value.slice(last, index);
    output += entityFor(value.charCodeAt(index));
    last = index + 1;
  } while (ESCAPABLE.test(value));
  return last === value.length ? output : output + value.slice(last);
}
function stringifyForScript(value) {
  return JSON.stringify(value)?.replace(/</g, "\\u003c");
}
function escapeStyleText(value) {
  return value.replaceAll("<", "\\3C ");
}
function isHTMLString(value) {
  return typeof value === "object" && value !== null && value[htmlStringSymbol] === true;
}
function markHTMLBytes(bytes) {
  return new HTMLBytes(bytes);
}
function hasGetReader(obj) {
  return typeof obj.getReader === "function";
}
async function* unescapeChunksAsync(iterable) {
  if (hasGetReader(iterable)) for await (const chunk of streamAsyncIterator(iterable)) yield unescapeHTML(chunk);
  else for await (const chunk of iterable) yield unescapeHTML(chunk);
}
function* unescapeChunks(iterable) {
  for (const chunk of iterable) yield unescapeHTML(chunk);
}
function unescapeHTML(str) {
  if (!!str && typeof str === "object") {
    if (str instanceof Uint8Array) return markHTMLBytes(str);
    else if (str instanceof Response && str.body) return unescapeChunksAsync(str.body);
    else if (typeof str.then === "function") return Promise.resolve(str).then((value) => {
      return unescapeHTML(value);
    });
    else if (str[/* @__PURE__ */ Symbol.for("astro:slot-string")]) return str;
    else if (Symbol.iterator in str) return unescapeChunks(str);
    else if (Symbol.asyncIterator in str || hasGetReader(str)) return unescapeChunksAsync(str);
    else if (!isHTMLString(str) && !isRenderInstruction(str) && typeof str.render !== "function" && !ArrayBuffer.isView(str) && !(str instanceof Response)) return markHTMLString(String(str));
  }
  return markHTMLString(str);
}
function isVNode(vnode) {
  return vnode && typeof vnode === "object" && vnode["astro:jsx"];
}
function r(e2) {
  var t2, f, n2 = "";
  if ("string" == typeof e2 || "number" == typeof e2) n2 += e2;
  else if ("object" == typeof e2) if (Array.isArray(e2)) {
    var o2 = e2.length;
    for (t2 = 0; t2 < o2; t2++) e2[t2] && (f = r(e2[t2])) && (n2 && (n2 += " "), n2 += f);
  } else for (f in e2) e2[f] && (n2 && (n2 += " "), n2 += f);
  return n2;
}
function clsx() {
  for (var e2, t2, f = 0, n2 = "", o2 = arguments.length; f < o2; f++) (e2 = arguments[f]) && (t2 = r(e2)) && (n2 && (n2 += " "), n2 += t2);
  return n2;
}
function sanitizeElementName(tag) {
  const name = ELEMENT_NAME.exec(tag)?.[0];
  if (name !== void 0 && name.length === tag.length) return tag;
  const trimmed = ELEMENT_NAME.exec(tag.trim())?.[0];
  if (!trimmed) throw new Error(`Invalid element name: ${JSON.stringify(tag)}`);
  return trimmed;
}
function defineScriptVars(vars) {
  let output = "";
  for (const [key, value] of Object.entries(vars)) output += `const ${toIdent(key)} = ${stringifyForScript(value)};
`;
  return markHTMLString(output);
}
function formatList(values) {
  if (values.length === 1) return values[0];
  return `${values.slice(0, -1).join(", ")} or ${values[values.length - 1]}`;
}
function isCustomElement(tagName) {
  return tagName.includes("-");
}
function handleBooleanAttribute(key, value, shouldEscape, tagName) {
  if (key === "popover") return markHTMLString(value ? ` ${key}` : "");
  if (tagName && isCustomElement(tagName)) return markHTMLString(` ${key}="${toAttributeString(value, shouldEscape)}"`);
  return markHTMLString(value ? ` ${key}` : "");
}
function classifyAttribute(key) {
  if (INVALID_ATTR_NAME_CHAR.test(key)) return ATTRIBUTE_KIND.INVALID_NAME;
  if (STATIC_DIRECTIVES.has(key)) return ATTRIBUTE_KIND.STATIC_DIRECTIVE;
  if (key === "class:list") return ATTRIBUTE_KIND.CLASS_LIST;
  if (key === "style") return ATTRIBUTE_KIND.STYLE;
  if (key === "className") return ATTRIBUTE_KIND.CLASS_NAME;
  if (htmlBooleanAttributes.test(key)) return ATTRIBUTE_KIND.BOOLEAN;
  if (key === "popover" || key === "download" || key === "hidden") return ATTRIBUTE_KIND.BOOLEAN_IF_BOOLEAN;
  return ATTRIBUTE_KIND.ORDINARY;
}
function addAttribute(value, key, shouldEscape = true, tagName = "") {
  if (value == null) return "";
  switch (classifyAttribute(key)) {
    case ATTRIBUTE_KIND.INVALID_NAME:
      return "";
    case ATTRIBUTE_KIND.STATIC_DIRECTIVE:
      console.warn(`[astro] The "${key}" directive cannot be applied dynamically at runtime. It will not be rendered as an attribute.

Make sure to use the static attribute syntax (\`${key}={value}\`) instead of the dynamic spread syntax (\`{...{ "${key}": value }}\`).`);
      return "";
    case ATTRIBUTE_KIND.CLASS_LIST: {
      const listValue = toAttributeString(clsx(value), shouldEscape);
      if (listValue === "") return "";
      return markHTMLString(` class="${listValue}"`);
    }
    case ATTRIBUTE_KIND.STYLE:
      if (!(value instanceof HTMLString)) {
        if (Array.isArray(value) && value.length === 2) return markHTMLString(` style="${toAttributeString(`${toStyleString(value[0])};${value[1]}`, shouldEscape)}"`);
        if (typeof value === "object") return markHTMLString(` style="${toAttributeString(toStyleString(value), shouldEscape)}"`);
      }
      break;
    case ATTRIBUTE_KIND.CLASS_NAME:
      return markHTMLString(` class="${toAttributeString(value, shouldEscape)}"`);
    case ATTRIBUTE_KIND.BOOLEAN:
      return handleBooleanAttribute(key, value, shouldEscape, tagName);
    case ATTRIBUTE_KIND.BOOLEAN_IF_BOOLEAN:
      if (typeof value === "boolean") return handleBooleanAttribute(key, value, shouldEscape, tagName);
      break;
    case ATTRIBUTE_KIND.ORDINARY:
  }
  if (value === "") return markHTMLString(` ${key}`);
  return markHTMLString(` ${key}="${toAttributeString(value, shouldEscape)}"`);
}
function spreadElementAttributes(values) {
  let output = "";
  for (const key of Object.keys(values)) {
    if (key === "children") continue;
    output += addAttribute(values[key], key, true);
  }
  return output;
}
function internalSpreadAttributes(values, shouldEscape = true, tagName) {
  let output = "";
  for (const key of Object.keys(values)) output += addAttribute(values[key], key, shouldEscape, tagName);
  return markHTMLString(output);
}
function renderElement$1(name, { props: _props, children = "" }, shouldEscape = true) {
  const { lang: _, "data-astro-id": astroId, "define:vars": defineVars, ...props } = _props;
  if (defineVars) {
    if (name === "style") {
      delete props["is:global"];
      delete props["is:scoped"];
    }
    if (name === "script") {
      delete props.hoist;
      children = defineScriptVars(defineVars) + "\n" + children;
    }
  }
  if ((children == null || children === "") && voidElementNames.test(name)) return `<${name}${internalSpreadAttributes(props, shouldEscape, name)}>`;
  return `<${name}${internalSpreadAttributes(props, shouldEscape, name)}>${children}</${name}>`;
}
function createBufferedRenderer(destination, renderFunction) {
  return new BufferedRenderer(destination, renderFunction);
}
function promiseWithResolvers() {
  let resolve, reject;
  return {
    promise: new Promise((_resolve, _reject) => {
      resolve = _resolve;
      reject = _reject;
    }),
    resolve,
    reject
  };
}
function isPropagatingHint(hint) {
  return hint === "self" || hint === "in-tree";
}
function isAstroComponentFactory(obj) {
  return obj == null ? false : obj.isAstroComponentFactory === true;
}
function determineIfNeedsHydrationScript(result) {
  if (result._metadata.templateDepth > 0) return !result._metadata.hasHydrationScript;
  if (result._metadata.hasHydrationScript) return false;
  return result._metadata.hasHydrationScript = true;
}
function determinesIfNeedsDirectiveScript(result, directive) {
  if (result._metadata.templateDepth > 0) return !result._metadata.hasDirectives.has(directive);
  if (result._metadata.hasDirectives.has(directive)) return false;
  result._metadata.hasDirectives.add(directive);
  return true;
}
function getDirectiveScriptText(result, directive) {
  const clientDirective = result.clientDirectives.get(directive);
  if (!clientDirective) throw new Error(`Unknown directive: ${directive}`);
  return clientDirective;
}
function getPrescripts(result, type, directive) {
  switch (type) {
    case "both":
      return `<style>${ISLAND_STYLES}</style><script>${getDirectiveScriptText(result, directive)}</script><script>${astro_island_prebuilt_default}</script>`;
    case "directive":
      return `<script>${getDirectiveScriptText(result, directive)}</script>`;
  }
}
async function collectPropagatedHeadParts(input) {
  const collectedHeadParts = [];
  const pendingSlotEvaluations = input.awaitPendingSlots === false ? [] : input.result._metadata?.pendingSlotEvaluations ?? [];
  const drainPendingSlots = async () => {
    while (pendingSlotEvaluations.length > 0) {
      const batch = pendingSlotEvaluations.splice(0, pendingSlotEvaluations.length);
      await Promise.all(batch);
    }
  };
  await drainPendingSlots();
  for (const propagator of input.propagators) {
    const returnValue = await propagator.init(input.result);
    if (input.isHeadAndContent(returnValue) && returnValue.head) collectedHeadParts.push(returnValue.head);
    await drainPendingSlots();
  }
  return collectedHeadParts;
}
function shouldRenderHeadInstruction(state) {
  return !state.hasRenderedHead && !state.partial;
}
function shouldRenderMaybeHeadInstruction(state) {
  return !state.hasRenderedHead && !state.headInTree && !state.partial;
}
function shouldRenderInstruction$1(type, state) {
  return type === "head" ? shouldRenderHeadInstruction(state) : shouldRenderMaybeHeadInstruction(state);
}
function isHeadAndContent(obj) {
  return typeof obj === "object" && obj !== null && !!obj[headAndContentSym];
}
function createThinHead() {
  return { [headAndContentSym]: true };
}
function registerIfPropagating(result, factory, instance) {
  if (factory.propagation === "self" || factory.propagation === "in-tree") {
    result._metadata.propagators.add(instance);
    return;
  }
  if (factory.moduleId) {
    if (isPropagatingHint(result.componentMetadata.get(factory.moduleId)?.propagation ?? "none")) result._metadata.propagators.add(instance);
  }
}
async function bufferPropagatedHead(result, options = {}) {
  const collected = await collectPropagatedHeadParts({
    propagators: result._metadata.propagators,
    result,
    isHeadAndContent,
    awaitPendingSlots: options.awaitPendingSlots
  });
  result._metadata.extraHead.push(...collected);
}
function shouldRenderInstruction(type, state) {
  return shouldRenderInstruction$1(type, state);
}
function getInstructionRenderState(result) {
  return {
    hasRenderedHead: result._metadata.hasRenderedHead,
    headInTree: result._metadata.headInTree,
    partial: result.partial
  };
}
function renderCspContent(result) {
  const { scriptDirective, styleDirective, directives } = result;
  const script = partitionByKind(scriptDirective);
  const style = partitionByKind(styleDirective);
  const finalScriptHashes = /* @__PURE__ */ new Set();
  for (const scriptHash of script.default.hashes) finalScriptHashes.add(`'${scriptHash}'`);
  for (const scriptHash of result._metadata.extraScriptHashes) finalScriptHashes.add(`'${scriptHash}'`);
  const finalStyleHashes = /* @__PURE__ */ new Set();
  for (const styleHash of style.default.hashes) finalStyleHashes.add(`'${styleHash}'`);
  for (const styleHash of result._metadata.extraStyleHashes) finalStyleHashes.add(`'${styleHash}'`);
  let directivesContent;
  if (directives.length > 0) directivesContent = directives.join(";") + ";";
  const scriptResources = script.default.resources.length > 0 ? script.default.resources.join(" ") : "'self'";
  const styleResources = style.default.resources.length > 0 ? style.default.resources.join(" ") : "'self'";
  const scriptElementDefaultResource = script.default.resources.length > 0 ? "" : "'self'";
  const styleElementDefaultResource = style.default.resources.length > 0 ? "" : "'self'";
  const scriptElemActive = isEnabled(script.element);
  const styleElemActive = isEnabled(style.element);
  const strictDynamicSuffix = scriptDirective.strictDynamic ? ` 'strict-dynamic'` : "";
  const scriptDefaultHasUnsafeInline = hasUnsafeInline(script.default.resources);
  const styleDefaultHasUnsafeInline = hasUnsafeInline(style.default.resources);
  const scriptSrc = `script-src ${scriptResources} ${[...scriptElemActive || scriptDefaultHasUnsafeInline ? [] : [...finalScriptHashes], ...scriptDirective.strictDynamic ? [`'strict-dynamic'`] : []].join(" ")};`;
  const styleSrc = `style-src ${styleResources} ${(styleElemActive || styleDefaultHasUnsafeInline ? [] : [...finalStyleHashes]).join(" ")};`;
  const scriptSrcElem = scriptElemActive ? renderSpecificDirective("script-src-elem", script.element.resources, scriptElementDefaultResource, finalScriptHashes, script.element.hashes, strictDynamicSuffix) : void 0;
  const scriptSrcAttr = isEnabled(script.attribute) ? renderSpecificDirective("script-src-attr", script.attribute.resources, "'none'", void 0, script.attribute.hashes) : void 0;
  const styleSrcElem = styleElemActive ? renderSpecificDirective("style-src-elem", style.element.resources, styleElementDefaultResource, finalStyleHashes, style.element.hashes) : void 0;
  const styleSrcAttr = isEnabled(style.attribute) ? renderSpecificDirective("style-src-attr", style.attribute.resources, "'none'", void 0, style.attribute.hashes) : void 0;
  return [
    directivesContent,
    scriptSrc,
    scriptSrcElem,
    scriptSrcAttr,
    styleSrc,
    styleSrcElem,
    styleSrcAttr
  ].filter(Boolean).join(" ");
}
function hasUnsafeInline(resources) {
  return resources.includes("'unsafe-inline'");
}
function isEnabled(sources) {
  return sources.resources.length > 0 || sources.hashes.length > 0;
}
function renderSpecificDirective(name, resources, defaultResource, sharedHashes, ownHashes, suffix = "") {
  const unsafeInline = hasUnsafeInline(resources);
  const hashes = new Set(unsafeInline ? void 0 : sharedHashes);
  if (!unsafeInline) for (const hash of ownHashes) hashes.add(`'${hash}'`);
  let finalResources;
  if (resources.length > 0) finalResources = resources.map((r3) => `${r3}`).join(" ");
  else if (defaultResource === "'none'" && hashes.size > 0) finalResources = "";
  else finalResources = defaultResource;
  return `${name} ${[finalResources, ...hashes].filter(Boolean).join(" ")}${suffix};`;
}
function stablePropsKey(props) {
  const keys = Object.keys(props).sort();
  let result = "{";
  for (let i2 = 0; i2 < keys.length; i2++) {
    if (i2 > 0) result += ",";
    result += JSON.stringify(keys[i2]) + ":" + JSON.stringify(props[keys[i2]]);
  }
  result += "}";
  return result;
}
function deduplicateElements(elements) {
  if (elements.length <= 1) return elements;
  const seen = /* @__PURE__ */ new Set();
  return elements.filter((item) => {
    const key = stablePropsKey(item.props) + item.children;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
function renderCspMetaTag(result) {
  return renderElement$1("meta", {
    props: {
      "http-equiv": "content-security-policy",
      content: renderCspContent(result)
    },
    children: ""
  }, false);
}
function renderImportMap(result) {
  if (!result.importMapContent) return "";
  const importMap = renderElement$1("script", {
    props: { type: "importmap" },
    children: result.importMapContent
  }, false);
  result.importMapContent = void 0;
  return importMap;
}
function renderAllHeadContent(result) {
  result._metadata.hasRenderedHead = true;
  let content = "";
  if (result.shouldInjectCspMetaTags && result.cspDestination === "meta") content += result._metadata.cspMetaPlaceholder ?? renderCspMetaTag(result);
  content += renderImportMap(result);
  const styles = deduplicateElements(Array.from(result.styles)).map((style) => style.props.rel === "stylesheet" ? renderElement$1("link", style) : renderElement$1("style", style));
  result.styles.clear();
  const scripts = deduplicateElements(Array.from(result.scripts)).map((script) => {
    if (result.userAssetsBase) script.props.src = (result.base === "/" ? "" : result.base) + result.userAssetsBase + script.props.src;
    return renderElement$1("script", script, false);
  });
  const links = deduplicateElements(Array.from(result.links)).map((link) => renderElement$1("link", link, false));
  const sep = result.compressHTML === true || result.compressHTML === "jsx" ? "" : "\n";
  content += styles.join(sep) + links.join(sep) + scripts.join(sep);
  if (result.speculationRulesContent) content += renderElement$1("script", {
    props: { type: "speculationrules" },
    children: result.speculationRulesContent
  }, false);
  content += result._metadata.extraHead.join("");
  return markHTMLString(content);
}
function renderHead() {
  return HEAD_INSTRUCTION;
}
function maybeRenderHead() {
  return MAYBE_HEAD_INSTRUCTION;
}
function markHtmlParts(htmlParts) {
  let marked = markedHtmlParts.get(htmlParts);
  if (marked === void 0) {
    marked = new Array(htmlParts.length);
    for (let i2 = 0; i2 < htmlParts.length; i2++) marked[i2] = htmlParts[i2] ? markHTMLString(htmlParts[i2]) : htmlParts[i2];
    markedHtmlParts.set(htmlParts, marked);
  }
  return marked;
}
function isRenderTemplateResult(obj) {
  return typeof obj === "object" && obj !== null && !!obj[renderTemplateResultSym];
}
function renderTemplate(htmlParts, ...expressions) {
  return new RenderTemplateResult(htmlParts, expressions);
}
function isSlotString(str) {
  return !!str[slotString];
}
function mergeSlotInstructions(target, source) {
  if (source.instructions?.length) {
    target ??= [];
    target.push(...source.instructions);
  }
  return target;
}
function renderSlot(result, slotted, fallback) {
  if (!slotted && fallback) return renderSlot(result, fallback);
  return new SlotRenderInstance(result, slotted);
}
async function renderSlotToString(result, slotted, fallback) {
  let content = "";
  let instructions = null;
  const chunks = [];
  await renderSlot(result, slotted, fallback).render({ write(chunk) {
    if (chunk instanceof SlotString) {
      content += chunk;
      if (chunk.chunks.length) chunks.push(...chunk.chunks);
      instructions = mergeSlotInstructions(instructions, chunk);
    } else if (chunk instanceof Response) return;
    else if (typeof chunk === "object" && "type" in chunk && typeof chunk.type === "string") {
      if (isScriptInstruction(chunk)) chunks.push(chunk);
      else {
        if (instructions === null) instructions = [];
        instructions.push(chunk);
      }
    } else {
      const str = chunkToString(result, chunk);
      content += str;
      chunks.push(str);
    }
  } });
  return markHTMLString(new SlotString(content, instructions, chunks));
}
async function renderSlots(result, slots = {}) {
  let slotInstructions = null;
  let children = {};
  if (slots) await Promise.all(Object.entries(slots).map(([key, value]) => renderSlotToString(result, value).then((output) => {
    if (output.instructions) {
      if (slotInstructions === null) slotInstructions = [];
      slotInstructions.push(...output.instructions);
    }
    if (output.chunks) {
      for (const part of output.chunks) if (typeof part !== "string") {
        if (slotInstructions === null) slotInstructions = [];
        slotInstructions.push(part);
      }
    }
    children[key] = output;
  })));
  return {
    slotInstructions,
    children
  };
}
function createSlotValueFromString(content) {
  return function() {
    return renderTemplate`${unescapeHTML(content)}`;
  };
}
function renderChild(destination, child) {
  if (typeof child === "string") {
    destination.write(markHTMLString(escapeHTML(child)));
    return;
  }
  if (isRenderInstruction(child)) {
    destination.write(child);
    return;
  }
  if (isPromise(child)) return child.then((x) => renderChild(destination, x));
  if (isRenderInstance(child)) return child.render(destination);
  if (child instanceof SlotString) {
    destination.write(child);
    return;
  }
  if (isHTMLString(child)) {
    destination.write(child);
    return;
  }
  if (!child && child !== 0) return;
  if (Array.isArray(child)) return renderArray(destination, child);
  if (typeof child === "function") return renderChild(destination, child());
  if (ArrayBuffer.isView(child)) {
    destination.write(child);
    return;
  }
  if (typeof child === "object" && (Symbol.asyncIterator in child || Symbol.iterator in child)) {
    if (Symbol.asyncIterator in child) return renderAsyncIterable(destination, child);
    return renderIterable(destination, child);
  }
  if (child instanceof Response) {
    destination.write(child);
    return;
  }
  destination.write(markHTMLString(escapeHTML(String(child))));
}
function renderArray(destination, children) {
  for (let i2 = 0; i2 < children.length; i2++) {
    const result = renderChild(destination, children[i2]);
    if (isPromise(result)) {
      if (i2 + 1 >= children.length) return result;
      const remaining = children.length - i2 - 1;
      const flushers = new Array(remaining);
      for (let j = 0; j < remaining; j++) flushers[j] = createBufferedRenderer(destination, (bufferDestination) => {
        return renderChild(bufferDestination, children[i2 + 1 + j]);
      });
      return result.then(() => {
        let k = 0;
        const iterate = () => {
          while (k < flushers.length) {
            const flushResult = flushers[k++].flush();
            if (isPromise(flushResult)) return flushResult.then(iterate);
          }
        };
        return iterate();
      });
    }
  }
}
function renderIterable(destination, children) {
  const iterator = children[Symbol.iterator]();
  const iterate = () => {
    for (; ; ) {
      const { value, done } = iterator.next();
      if (done) break;
      const result = renderChild(destination, value);
      if (isPromise(result)) return result.then(iterate);
    }
  };
  return iterate();
}
async function renderAsyncIterable(destination, children) {
  for await (const value of children) await renderChild(destination, value);
}
function containsServerDirective(props) {
  return "server:component-directive" in props;
}
function createSearchParams(encryptedComponentExport, encryptedProps, slots) {
  const params = new URLSearchParams();
  params.set("e", encryptedComponentExport);
  params.set("p", encryptedProps);
  params.set("s", slots);
  return params;
}
function isWithinURLLimit(pathname, params) {
  return (pathname + "?" + params.toString()).length < 2048;
}
function stringifyChunk(result, chunk) {
  if (typeof chunk === "string") return chunk;
  if (isRenderInstruction(chunk)) {
    const instruction = chunk;
    switch (instruction.type) {
      case "directive": {
        const { hydration } = instruction;
        const needsHydrationScript = hydration && determineIfNeedsHydrationScript(result);
        const needsDirectiveScript = hydration && determinesIfNeedsDirectiveScript(result, hydration.directive);
        if (needsHydrationScript) return markHTMLString(getPrescripts(result, "both", hydration.directive));
        else if (needsDirectiveScript) return markHTMLString(getPrescripts(result, "directive", hydration.directive));
        else return "";
      }
      case "head":
        if (!shouldRenderInstruction("head", getInstructionRenderState(result))) return "";
        return renderAllHeadContent(result);
      case "maybe-head":
        if (!shouldRenderInstruction("maybe-head", getInstructionRenderState(result))) return "";
        return renderAllHeadContent(result);
      case "renderer-hydration-script": {
        const { rendererSpecificHydrationScripts } = result._metadata;
        const { rendererName } = instruction;
        if (result._metadata.templateDepth > 0) return instruction.render();
        if (!rendererSpecificHydrationScripts.has(rendererName)) {
          rendererSpecificHydrationScripts.add(rendererName);
          return instruction.render();
        }
        return "";
      }
      case "server-island-runtime":
        if (result._metadata.templateDepth > 0) return renderServerIslandRuntime();
        if (result._metadata.hasRenderedServerIslandRuntime) return "";
        result._metadata.hasRenderedServerIslandRuntime = true;
        return renderServerIslandRuntime();
      case "script": {
        const { id, content } = instruction;
        if (result._metadata.templateDepth > 0) return content;
        if (result._metadata.renderedScripts.has(id)) return "";
        result._metadata.renderedScripts.add(id);
        return renderImportMap(result) + content;
      }
      case "template-enter":
        result._metadata.templateDepth++;
        return "";
      case "template-exit":
        if (result._metadata.templateDepth <= 0) throw new Error("Unexpected template-exit instruction without a matching template-enter. This may indicate that the compiler emitted unbalanced template boundaries, or that a component manually injected a template-exit render instruction.");
        result._metadata.templateDepth--;
        return "";
      default:
        throw new Error(`Unknown chunk type: ${chunk.type}`);
    }
  } else if (chunk instanceof Response) return "";
  else if (isSlotString(chunk)) {
    let out = "";
    const c = chunk;
    if (c.instructions) for (const instr of c.instructions) out += stringifyChunk(result, instr);
    if (c.chunks.length) for (const part of c.chunks) out += typeof part === "string" ? part : stringifyChunk(result, part);
    else out += chunk.toString();
    return out;
  }
  return chunk.toString();
}
function chunkToString(result, chunk) {
  if (ArrayBuffer.isView(chunk)) return decoder.decode(chunk);
  else return stringifyChunk(result, chunk);
}
function chunkToByteArray(result, chunk) {
  if (ArrayBuffer.isView(chunk)) return chunk;
  else {
    const stringified = stringifyChunk(result, chunk);
    return encoder.encode(stringified.toString());
  }
}
function chunkToByteArrayOrString(result, chunk) {
  if (ArrayBuffer.isView(chunk)) return chunk;
  else return stringifyChunk(result, chunk).toString();
}
function isRenderInstance(obj) {
  return typeof obj === "object" && obj !== null && typeof obj.render === "function";
}
function serializeArray(value, metadata = {}, parents = /* @__PURE__ */ new WeakSet()) {
  if (parents.has(value)) throw new Error(`Cyclic reference detected while serializing props for <${metadata.displayName} client:${metadata.hydrate}>!

Cyclic references cannot be safely serialized for client-side usage. Please remove the cyclic reference.`);
  parents.add(value);
  const serialized = Array.from({ length: value.length }, (_, index) => {
    return convertToSerializedForm(value[index], metadata, parents);
  });
  parents.delete(value);
  return serialized;
}
function serializeObject(value, metadata = {}, parents = /* @__PURE__ */ new WeakSet()) {
  if (parents.has(value)) throw new Error(`Cyclic reference detected while serializing props for <${metadata.displayName} client:${metadata.hydrate}>!

Cyclic references cannot be safely serialized for client-side usage. Please remove the cyclic reference.`);
  parents.add(value);
  const serialized = Object.fromEntries(Object.entries(value).map(([k, v]) => {
    return [k, convertToSerializedForm(v, metadata, parents)];
  }));
  parents.delete(value);
  return serialized;
}
function convertToSerializedForm(value, metadata = {}, parents = /* @__PURE__ */ new WeakSet()) {
  switch (Object.prototype.toString.call(value)) {
    case "[object Date]":
      return [PROP_TYPE.Date, value.toISOString()];
    case "[object RegExp]":
      return [PROP_TYPE.RegExp, value.source];
    case "[object Map]":
      return [PROP_TYPE.Map, serializeArray(Array.from(value), metadata, parents)];
    case "[object Set]":
      return [PROP_TYPE.Set, serializeArray(Array.from(value), metadata, parents)];
    case "[object BigInt]":
      return [PROP_TYPE.BigInt, value.toString()];
    case "[object URL]":
      return [PROP_TYPE.URL, value.toString()];
    case "[object Array]":
      return [PROP_TYPE.JSON, serializeArray(value, metadata, parents)];
    case "[object Uint8Array]":
      return [PROP_TYPE.Uint8Array, Array.from(value)];
    case "[object Uint16Array]":
      return [PROP_TYPE.Uint16Array, Array.from(value)];
    case "[object Uint32Array]":
      return [PROP_TYPE.Uint32Array, Array.from(value)];
    default:
      if (value !== null && typeof value === "object") return [PROP_TYPE.Value, serializeObject(value, metadata, parents)];
      if (value === Number.POSITIVE_INFINITY) return [PROP_TYPE.Infinity, 1];
      if (value === Number.NEGATIVE_INFINITY) return [PROP_TYPE.Infinity, -1];
      if (value === void 0) return [PROP_TYPE.Value];
      return [PROP_TYPE.Value, value];
  }
}
function serializeProps(props, metadata) {
  return JSON.stringify(serializeObject(props, metadata));
}
function extractDirectives(inputProps, clientDirectives) {
  let extracted = {
    isPage: false,
    hydration: null,
    props: {},
    propsWithoutTransitionAttributes: {}
  };
  for (const key of Object.keys(inputProps)) {
    const value = inputProps[key];
    if (key.startsWith("server:")) {
      if (key === "server:root") extracted.isPage = true;
    }
    if (key.startsWith("client:")) {
      if (!extracted.hydration) extracted.hydration = {
        directive: "",
        value: "",
        componentUrl: "",
        componentExport: { value: "" }
      };
      switch (key) {
        case "client:component-path":
          extracted.hydration.componentUrl = value;
          break;
        case "client:component-export":
          extracted.hydration.componentExport.value = value;
          break;
        case "client:component-hydration":
          break;
        case "client:display-name":
          break;
        default:
          extracted.hydration.directive = key.split(":")[1];
          extracted.hydration.value = value;
          if (!clientDirectives.has(extracted.hydration.directive)) {
            const hydrationMethods = Array.from(clientDirectives.keys()).map((d) => `client:${d}`).join(", ");
            throw new Error(`Error: invalid hydration directive "${key}". Supported hydration methods: ${hydrationMethods}`);
          }
          if (extracted.hydration.directive === "media" && typeof extracted.hydration.value !== "string") throw new AstroError(MissingMediaQueryDirective);
      }
    } else {
      extracted.props[key] = value;
      if (!transitionDirectivesToCopyOnIsland.has(key)) extracted.propsWithoutTransitionAttributes[key] = value;
    }
  }
  for (const sym of Object.getOwnPropertySymbols(inputProps)) {
    extracted.props[sym] = inputProps[sym];
    extracted.propsWithoutTransitionAttributes[sym] = inputProps[sym];
  }
  return extracted;
}
async function generateHydrateScript(scriptOptions, metadata) {
  const { renderer, result, astroId, props, attrs } = scriptOptions;
  const { hydrate, componentUrl, componentExport } = metadata;
  if (!componentExport.value) throw new AstroError({
    ...NoMatchingImport,
    message: NoMatchingImport.message(metadata.displayName)
  });
  const island = {
    children: "",
    props: { uid: astroId }
  };
  if (attrs) for (const [key, value] of Object.entries(attrs)) island.props[key] = escapeHTML(String(value));
  island.props["component-url"] = await result.resolve(decodeURI(componentUrl));
  if (renderer.clientEntrypoint) {
    island.props["component-export"] = componentExport.value;
    island.props["renderer-url"] = await result.resolve(decodeURI(renderer.clientEntrypoint.toString()));
    island.props["props"] = escapeHTML(serializeProps(props, metadata));
  }
  island.props["ssr"] = "";
  island.props["client"] = hydrate;
  let beforeHydrationUrl = await result.resolve("astro:scripts/before-hydration.js");
  if (beforeHydrationUrl.length) island.props["before-hydration-url"] = beforeHydrationUrl;
  island.props["opts"] = escapeHTML(JSON.stringify({
    name: metadata.displayName,
    value: metadata.hydrateArgs || ""
  }));
  transitionDirectivesToCopyOnIsland.forEach((name) => {
    if (typeof props[name] !== "undefined") island.props[name] = escapeHTML(String(props[name]));
  });
  return island;
}
function bitwise(str) {
  let hash = 0;
  if (str.length === 0) return hash;
  for (let i2 = 0; i2 < str.length; i2++) {
    const ch = str.charCodeAt(i2);
    hash = (hash << 5) - hash + ch;
    hash = hash & hash;
  }
  return hash;
}
function shorthash(text) {
  let num;
  let result = "";
  let integer = bitwise(text);
  const sign = integer < 0 ? "Z" : "";
  integer = Math.abs(integer);
  while (integer >= binary) {
    num = integer % binary;
    integer = Math.floor(integer / binary);
    result = dictionary[num] + result;
  }
  if (integer > 0) result = dictionary[integer] + result;
  return sign + result;
}
function validateComponentProps(props, clientDirectives, displayName) {
  if (props != null) {
    for (const prop in props) if (prop.startsWith(CLIENT_DIRECTIVE_PREFIX) && clientDirectives.has(prop.slice(7))) console.warn(`You are attempting to render <${displayName} ${prop} />, but ${displayName} is an Astro component. Astro components do not render in the client and should not have a hydration directive. Please use a framework component for client rendering.`);
  }
}
function createAstroComponentInstance(result, displayName, factory, props, slots = {}) {
  validateComponentProps(props, result.clientDirectives, displayName);
  const instance = new AstroComponentInstance(result, props, slots, factory);
  registerIfPropagating(result, factory, instance);
  return instance;
}
function isAstroComponentInstance(obj) {
  return typeof obj === "object" && obj !== null && !!obj[astroComponentInstanceSym];
}
async function renderStreaming(root, result, destination) {
  const stack = [root];
  const openTagCache = /* @__PURE__ */ new Map();
  const closeTagCache = /* @__PURE__ */ new Map();
  const closeTagFor = (type) => {
    let tag = closeTagCache.get(type);
    if (tag === void 0) {
      tag = new HTMLString(`</${type}>`);
      closeTagCache.set(type, tag);
    }
    return tag;
  };
  const streamingState = new StreamingRenderState();
  let firstAsyncRender = null;
  const bufferedTail = [];
  const flushBufferedStaticOutput = () => {
    if (streamingState.bufferedStaticOutput) {
      bufferedTail.push(streamingState.bufferedStaticOutput);
      streamingState.bufferedStaticOutput = "";
    }
  };
  const renderDynamic = (node) => (d) => {
    if (isVNode(node)) return renderJSX(result, node).then((out) => renderChild(d, out));
    return renderChild(d, node);
  };
  const handleVNode = (vnode) => {
    const type = vnode.type;
    if (!type) throw new Error(`Unable to render ${result.pathname} because it contains an undefined Component!
Did you forget to import the component or is it possible there is a typo?`);
    if (type === Fragment) {
      stack.push(vnode.props?.children);
      return;
    }
    if (isAstroComponentFactory(type)) {
      const props = {};
      const slots = {};
      for (const [key, value] of Object.entries(vnode.props ?? {})) if (key === "children" || value && typeof value === "object" && value["$$slot"]) slots[key === "children" ? "default" : key] = () => renderJSX(result, value);
      else props[key] = value;
      const displayName = type.name || "Anonymous";
      if (containsServerDirective(props)) {
        const island = new ServerIslandComponent(result, props, slots, displayName);
        result._metadata.propagators.add(island);
        stack.push(island);
        return;
      }
      stack.push(createAstroComponentInstance(result, displayName, type, props, slots));
      return;
    }
    if (typeof type === "string" && type !== ClientOnlyPlaceholder$1) {
      const tag = sanitizeElementName(type);
      const props = vnode.props;
      let hasAttrs = false;
      if (props) {
        for (const key in props) if (key !== "children") {
          hasAttrs = true;
          break;
        }
      }
      const children = props?.children;
      const isVoid = (children == null || children === "") && voidElementNames.test(tag);
      if (!hasAttrs) {
        const key = isVoid ? `${tag}/` : tag;
        let openTag = openTagCache.get(key);
        if (openTag === void 0) {
          openTag = isVoid ? `<${tag}/>` : `<${tag}>`;
          openTagCache.set(key, openTag);
        }
        streamingState.appendStatic(openTag);
        if (!isVoid) stack.push(closeTagFor(tag));
      } else {
        const attrs = spreadElementAttributes(props);
        if (isVoid) {
          streamingState.appendStatic(`<${tag}${attrs}/>`);
          return;
        }
        streamingState.appendStatic(`<${tag}${attrs}>`);
        stack.push(closeTagFor(tag));
      }
      if (!isVoid && children != null && children !== "") {
        if (typeof children === "string" && tag === "style") stack.push(markHTMLString(escapeStyleText(children)));
        else stack.push(children);
      }
      return;
    }
    if (typeof type === "function" && vnode.props?.["server:root"]) {
      stack.push(type(vnode.props ?? {}));
      return;
    }
    stack.push(renderJSX(result, vnode));
  };
  while (stack.length > 0) {
    const node = stack.pop();
    if (node == null || node === false) continue;
    if (node instanceof TemplateFrame) {
      const htmlParts = node.templateResult.htmlParts;
      const expressions = node.templateResult.expressions;
      let i2 = node.cursor;
      while (i2 < htmlParts.length) {
        if (htmlParts[i2]) streamingState.appendStatic(htmlParts[i2]);
        if (i2 >= expressions.length) break;
        const expression = expressions[i2];
        i2++;
        if (expression == null || expression === false) continue;
        const expressionType = typeof expression;
        if (expressionType === "string") {
          streamingState.appendStatic(escapeHTML(expression));
          continue;
        }
        if (expressionType === "number" || expressionType === "bigint" || expressionType === "boolean") {
          streamingState.appendStatic(String(expression));
          continue;
        }
        if (expression instanceof HTMLString || isHTMLString(expression)) {
          if (!(expression instanceof SlotString)) {
            streamingState.appendStatic(expression.toString());
            continue;
          }
        }
        node.storeCursor(i2);
        stack.push(node);
        stack.push(isPromise(expression) ? node.templateResult.catchExpressionError(i2 - 1, expression) : expression);
        break;
      }
      continue;
    }
    const nodeType = typeof node;
    if (nodeType === "string") {
      streamingState.appendStatic(escapeHTML(node));
      continue;
    }
    if (nodeType === "number" || nodeType === "bigint" || nodeType === "boolean") {
      streamingState.appendStatic(String(node));
      continue;
    }
    if (node instanceof HTMLString || isHTMLString(node)) {
      if (!(node instanceof SlotString)) {
        streamingState.appendStatic(node.toString());
        continue;
      }
    }
    if (Array.isArray(node)) {
      for (let i2 = node.length - 1; i2 >= 0; i2--) stack.push(node[i2]);
      continue;
    }
    if (isRenderTemplateResult(node)) {
      stack.push(new TemplateFrame(node));
      continue;
    }
    if (isVNode(node)) {
      handleVNode(node);
      continue;
    }
    if (node instanceof SlotRenderInstance) {
      stack.push(node.evaluate());
      continue;
    }
    if (isAstroComponentInstance(node)) {
      const returnValue = node.init(result);
      if (!isPromise(returnValue)) {
        stack.push(isHeadAndContent(returnValue) ? returnValue.content : returnValue);
        continue;
      }
    }
    if (!streamingState.isBuffering) {
      if (streamingState.pendingStaticOutput) {
        destination.write(streamingState.pendingStaticOutput);
        streamingState.pendingStaticOutput = "";
      }
      const rendered = renderDynamic(node)(destination);
      if (isPromise(rendered)) {
        streamingState.isBuffering = true;
        firstAsyncRender = rendered;
      }
    } else {
      flushBufferedStaticOutput();
      bufferedTail.push(createBufferedRenderer(destination, renderDynamic(node)));
    }
  }
  if (!streamingState.isBuffering) {
    if (streamingState.pendingStaticOutput) destination.write(streamingState.pendingStaticOutput);
    return;
  }
  await firstAsyncRender;
  flushBufferedStaticOutput();
  for (const segment of bufferedTail) if (typeof segment === "string") destination.write(segment);
  else {
    const flushResult = segment.flush();
    if (isPromise(flushResult)) await flushResult;
  }
}
function reportStreamError(result, err) {
  if (result.cancelled || !result.logger) return;
  const error3 = err;
  result.logger.error(error3?.stack || error3?.message || String(err));
  if (typeof err === "object" && err !== null) Reflect.set(err, /* @__PURE__ */ Symbol.for("astro.streamErrorLogged"), true);
}
async function renderStreamToString(result, templateResult, isPage) {
  let str = "";
  let renderedFirstPageChunk = false;
  if (isPage) await bufferHeadContent(result);
  await renderStreaming(templateResult, result, { write(chunk) {
    if (isPage && !renderedFirstPageChunk) {
      renderedFirstPageChunk = true;
      if (!result.partial && !DOCTYPE_EXP.test(String(chunk))) {
        const doctype = result.compressHTML ? "<!DOCTYPE html>" : "<!DOCTYPE html>\n";
        str += doctype;
      }
    }
    if (chunk instanceof Response) return;
    str += chunkToString(result, chunk);
  } });
  return str;
}
async function renderStreamToStream(result, templateResult, isPage, route) {
  let renderedFirstPageChunk = false;
  if (isPage) await bufferHeadContent(result);
  return new ReadableStream({
    start(controller) {
      const destination = { write(chunk) {
        if (isPage && !renderedFirstPageChunk) {
          renderedFirstPageChunk = true;
          if (!result.partial && !DOCTYPE_EXP.test(String(chunk))) {
            const doctype = result.compressHTML ? "<!DOCTYPE html>" : "<!DOCTYPE html>\n";
            controller.enqueue(encoder.encode(doctype));
          }
        }
        if (chunk instanceof Response) throw new AstroError({ ...ResponseSentError });
        const bytes = chunkToByteArray(result, chunk);
        controller.enqueue(bytes);
      } };
      (async () => {
        try {
          await renderStreaming(templateResult, result, destination);
          controller.close();
        } catch (e2) {
          if (AstroError.is(e2) && !e2.loc) e2.setLocation({ file: route?.component });
          reportStreamError(result, e2);
          setTimeout(() => controller.error(e2), 0);
        }
      })();
    },
    cancel() {
      result.cancelled = true;
    }
  });
}
async function renderStreamToAsyncIterable(result, templateResult, isPage, _route) {
  let renderedFirstPageChunk = false;
  let error3 = null;
  let next = null;
  const buffer2 = [];
  let hasBytes = false;
  let lastIsString = false;
  let renderingComplete = false;
  if (isPage) await bufferHeadContent(result);
  const iterator = {
    async next() {
      if (result.cancelled) return {
        done: true,
        value: void 0
      };
      if (next !== null) await next.promise;
      else if (!renderingComplete && !buffer2.length) {
        next = promiseWithResolvers();
        await next.promise;
      }
      if (!renderingComplete) next = promiseWithResolvers();
      if (error3) throw error3;
      let mergedArray;
      if (!hasBytes) {
        let text = "";
        for (let i2 = 0, len = buffer2.length; i2 < len; i2++) text += buffer2[i2];
        mergedArray = encoder.encode(text);
      } else {
        let length = 0;
        let stringToEncode = "";
        for (let i2 = 0, len = buffer2.length; i2 < len; i2++) {
          const bufferEntry = buffer2[i2];
          if (typeof bufferEntry === "string") {
            const nextIsString = i2 + 1 < len && typeof buffer2[i2 + 1] === "string";
            stringToEncode += bufferEntry;
            if (!nextIsString) {
              const encoded = encoder.encode(stringToEncode);
              length += encoded.length;
              stringToEncode = "";
              buffer2[i2] = encoded;
            } else buffer2[i2] = "";
          } else length += bufferEntry.length;
        }
        mergedArray = new Uint8Array(length);
        let offset = 0;
        for (let i2 = 0, len = buffer2.length; i2 < len; i2++) {
          const item = buffer2[i2];
          if (item === "") continue;
          mergedArray.set(item, offset);
          offset += item.length;
        }
      }
      buffer2.length = 0;
      hasBytes = false;
      lastIsString = false;
      return {
        done: mergedArray.length === 0 && renderingComplete,
        value: mergedArray
      };
    },
    async return() {
      result.cancelled = true;
      return {
        done: true,
        value: void 0
      };
    }
  };
  const destination = { write(chunk) {
    if (isPage && !renderedFirstPageChunk) {
      renderedFirstPageChunk = true;
      if (!result.partial && !DOCTYPE_EXP.test(String(chunk))) {
        const doctype = result.compressHTML ? "<!DOCTYPE html>" : "<!DOCTYPE html>\n";
        buffer2.push(doctype);
        lastIsString = true;
      }
    }
    if (chunk instanceof Response) throw new AstroError(ResponseSentError);
    const bytes = chunkToByteArrayOrString(result, chunk);
    if (bytes.length > 0) {
      if (typeof bytes === "string") {
        if (lastIsString) buffer2[buffer2.length - 1] = buffer2[buffer2.length - 1] + bytes;
        else {
          buffer2.push(bytes);
          lastIsString = true;
        }
      } else {
        buffer2.push(bytes);
        hasBytes = true;
        lastIsString = false;
      }
      next?.resolve();
    } else if (buffer2.length > 0) next?.resolve();
  } };
  toPromise(() => renderStreaming(templateResult, result, destination)).catch((err) => {
    reportStreamError(result, err);
    error3 = err;
  }).finally(() => {
    renderingComplete = true;
    next?.resolve();
  });
  return { [Symbol.asyncIterator]() {
    return iterator;
  } };
}
async function renderToString(result, componentFactory, props, children, isPage = false, route) {
  const templateResult = await callComponentAsTemplateResultOrResponse(result, componentFactory, props, children, route);
  if (templateResult instanceof Response) return templateResult;
  return await renderStreamToString(result, templateResult, isPage);
}
async function renderToReadableStream(result, componentFactory, props, children, isPage = false, route) {
  const templateResult = await callComponentAsTemplateResultOrResponse(result, componentFactory, props, children, route);
  if (templateResult instanceof Response) return templateResult;
  return await renderStreamToStream(result, templateResult, isPage, route);
}
async function callComponentAsTemplateResultOrResponse(result, componentFactory, props, children, route) {
  const factoryResult = await componentFactory(result, props, children);
  if (factoryResult instanceof Response) return factoryResult;
  else if (isHeadAndContent(factoryResult)) {
    if (!isRenderTemplateResult(factoryResult.content)) throw new AstroError({
      ...OnlyResponseCanBeReturned,
      message: OnlyResponseCanBeReturned.message(route?.route, typeof factoryResult),
      location: { file: route?.component }
    });
    return factoryResult.content;
  } else if (!isRenderTemplateResult(factoryResult)) throw new AstroError({
    ...OnlyResponseCanBeReturned,
    message: OnlyResponseCanBeReturned.message(route?.route, typeof factoryResult),
    location: { file: route?.component }
  });
  return factoryResult;
}
async function bufferHeadContent(result) {
  await bufferPropagatedHead(result);
}
async function renderToAsyncIterable(result, componentFactory, props, children, isPage = false, route) {
  const templateResult = await callComponentAsTemplateResultOrResponse(result, componentFactory, props, children, route);
  if (templateResult instanceof Response) return templateResult;
  return await renderStreamToAsyncIterable(result, templateResult, isPage, route);
}
function toPromise(fn) {
  try {
    const result = fn();
    return isPromise(result) ? result : Promise.resolve(result);
  } catch (err) {
    return Promise.reject(err);
  }
}
function componentIsHTMLElement(Component) {
  return typeof HTMLElement !== "undefined" && HTMLElement.isPrototypeOf(Component);
}
async function renderHTMLElement(result, constructor, props, slots) {
  const name = getHTMLElementName(constructor);
  let attrHTML = "";
  for (const attr in props) {
    if (INVALID_ATTR_NAME_CHAR.test(attr)) continue;
    attrHTML += ` ${attr}="${toAttributeString(await props[attr])}"`;
  }
  return markHTMLString(`<${name}${attrHTML}>${await renderSlotToString(result, slots?.default)}</${name}>`);
}
function getHTMLElementName(constructor) {
  const definedName = customElements.getName(constructor);
  if (definedName) return definedName;
  return constructor.name.replace(/^HTML|Element$/g, "").replace(/[A-Z]/g, "-$&").toLowerCase().replace(/^-/, "html-");
}
function guessRenderers(componentUrl) {
  switch (componentUrl?.split(".").pop()) {
    case "svelte":
      return ["@astrojs/svelte"];
    case "vue":
      return ["@astrojs/vue"];
    case "jsx":
    case "tsx":
      return [
        "@astrojs/react",
        "@astrojs/preact",
        "@astrojs/solid-js",
        "@astrojs/vue (jsx)"
      ];
    case void 0:
    default:
      return [
        "@astrojs/react",
        "@astrojs/preact",
        "@astrojs/solid-js",
        "@astrojs/vue",
        "@astrojs/svelte"
      ];
  }
}
function isFragmentComponent(Component) {
  return Component === Fragment;
}
function isHTMLComponent(Component) {
  return Component && Component["astro:html"] === true;
}
function removeStaticAstroSlot(html, supportsAstroStaticSlot = true) {
  const exp = supportsAstroStaticSlot ? ASTRO_STATIC_SLOT_EXP : ASTRO_SLOT_EXP;
  return html.replace(exp, "");
}
async function renderFrameworkComponent(result, displayName, Component, _props, slots = {}) {
  if (!Component && "client:only" in _props === false) throw new Error(`Unable to render ${displayName} because it is ${Component}!
Did you forget to import the component or is it possible there is a typo?`);
  const { renderers: renderers2, clientDirectives } = result;
  const metadata = {
    astroStaticSlot: true,
    displayName
  };
  const { hydration, isPage, props, propsWithoutTransitionAttributes } = extractDirectives(_props, clientDirectives);
  let html = "";
  let attrs = void 0;
  if (hydration) {
    metadata.hydrate = hydration.directive;
    metadata.hydrateArgs = hydration.value;
    metadata.componentExport = hydration.componentExport;
    metadata.componentUrl = hydration.componentUrl;
  }
  const probableRendererNames = guessRenderers(metadata.componentUrl);
  const validRenderers = renderers2.filter((r3) => r3.name !== "astro:jsx");
  const { children, slotInstructions } = await renderSlots(result, slots);
  let renderer;
  if (metadata.hydrate !== "only") {
    let isTagged = false;
    try {
      isTagged = Component && Component[Renderer];
    } catch {
    }
    if (isTagged) {
      const rendererName = Component[Renderer];
      renderer = renderers2.find(({ name }) => name === rendererName);
    }
    if (!renderer) {
      let error3;
      for (const r3 of renderers2) try {
        if (await r3.ssr.check.call({
          result,
          options: r3.options
        }, Component, props, children, metadata)) {
          renderer = r3;
          break;
        }
      } catch (e2) {
        error3 ??= e2;
      }
      if (!renderer && error3) throw error3;
    }
    if (!renderer && typeof HTMLElement === "function" && componentIsHTMLElement(Component)) {
      const output = await renderHTMLElement(result, Component, _props, slots);
      return { render(destination) {
        destination.write(output);
      } };
    }
  } else {
    if (metadata.hydrateArgs) {
      const rendererName = rendererAliases.has(metadata.hydrateArgs) ? rendererAliases.get(metadata.hydrateArgs) : metadata.hydrateArgs;
      if (clientOnlyValues.has(rendererName)) renderer = renderers2.find(({ name }) => name === `@astrojs/${rendererName}` || name === rendererName);
    }
    if (!renderer && validRenderers.length === 1) renderer = validRenderers[0];
    if (!renderer) {
      const extname = metadata.componentUrl?.split(".").pop();
      renderer = renderers2.find(({ name }) => name === `@astrojs/${extname}` || name === extname);
    }
    if (!renderer && metadata.hydrateArgs) {
      const rendererName = metadata.hydrateArgs;
      if (typeof rendererName === "string") renderer = renderers2.find(({ name }) => name === rendererName);
    }
  }
  if (!renderer) {
    if (metadata.hydrate === "only") {
      const rendererName = rendererAliases.has(metadata.hydrateArgs) ? rendererAliases.get(metadata.hydrateArgs) : metadata.hydrateArgs;
      if (clientOnlyValues.has(rendererName)) {
        const plural = validRenderers.length > 1;
        throw new AstroError({
          ...NoMatchingRenderer,
          message: NoMatchingRenderer.message(metadata.displayName, metadata?.componentUrl?.split(".").pop(), plural, validRenderers.length),
          hint: NoMatchingRenderer.hint(formatList(probableRendererNames.map((r3) => "`" + r3 + "`")))
        });
      } else throw new AstroError({
        ...NoClientOnlyHint,
        message: NoClientOnlyHint.message(metadata.displayName),
        hint: NoClientOnlyHint.hint(probableRendererNames.map((r3) => r3.replace("@astrojs/", "")).join("|"))
      });
    } else if (typeof Component !== "string") {
      const matchingRenderers = validRenderers.filter((r3) => probableRendererNames.includes(r3.name));
      const plural = validRenderers.length > 1;
      if (matchingRenderers.length === 0) throw new AstroError({
        ...NoMatchingRenderer,
        message: NoMatchingRenderer.message(metadata.displayName, metadata?.componentUrl?.split(".").pop(), plural, validRenderers.length),
        hint: NoMatchingRenderer.hint(formatList(probableRendererNames.map((r3) => "`" + r3 + "`")))
      });
      else if (matchingRenderers.length === 1) {
        renderer = matchingRenderers[0];
        ({ html, attrs } = await renderer.ssr.renderToStaticMarkup.call({
          result,
          options: renderer.options
        }, Component, propsWithoutTransitionAttributes, children, metadata));
      } else throw new Error(`Unable to render ${metadata.displayName}!

This component likely uses ${formatList(probableRendererNames)},
but Astro encountered an error during server-side rendering.

Please ensure that ${metadata.displayName}:
1. Does not unconditionally access browser-specific globals like \`window\` or \`document\`.
   If this is unavoidable, use the \`client:only\` hydration directive.
2. Does not conditionally return \`null\` or \`undefined\` when rendered on the server.
3. If using multiple JSX frameworks at the same time (e.g. React + Preact), pass the correct \`include\`/\`exclude\` options to integrations.

If you're still stuck, please open an issue on GitHub or join us at https://astro.build/chat.`);
    }
  } else if (metadata.hydrate === "only") html = await renderSlotToString(result, slots?.fallback);
  else {
    performance.now();
    ({ html, attrs } = await renderer.ssr.renderToStaticMarkup.call({
      result,
      options: renderer.options
    }, Component, propsWithoutTransitionAttributes, children, metadata));
  }
  if (!html && typeof Component === "string") {
    const Tag = sanitizeElementName(Component);
    const childSlots = Object.values(children).join("");
    const renderTemplateResult = renderTemplate`<${Tag}${internalSpreadAttributes(props, true, Tag)}${markHTMLString(childSlots === "" && voidElementNames.test(Tag) ? `/>` : `>${childSlots}</${Tag}>`)}`;
    html = "";
    await renderTemplateResult.render({ write(chunk) {
      if (chunk instanceof Response) return;
      html += chunkToString(result, chunk);
    } });
  }
  if (!hydration) return { render(destination) {
    if (slotInstructions) for (const instruction of slotInstructions) destination.write(instruction);
    if (isPage || renderer?.name === "astro:jsx") destination.write(html);
    else if (html && html.length > 0) {
      const output = renderer ? removeStaticAstroSlot(html, renderer.ssr?.supportsAstroStaticSlot) : html;
      destination.write(markHTMLString(output));
    }
  } };
  const astroId = shorthash(`<!--${metadata.componentExport.value}:${metadata.componentUrl}-->
${html}
${serializeProps(props, metadata)}`);
  const island = await generateHydrateScript({
    renderer,
    result,
    astroId,
    props,
    attrs
  }, metadata);
  let unrenderedSlots = [];
  if (html) {
    if (Object.keys(children).length > 0) for (const key of Object.keys(children)) {
      let tagName = renderer?.ssr?.supportsAstroStaticSlot ? !!metadata.hydrate ? "astro-slot" : "astro-static-slot" : "astro-slot";
      let expectedHTML = key === "default" ? `<${tagName}>` : `<${tagName} name="${escapeHTML(key)}">`;
      if (!html.includes(expectedHTML)) unrenderedSlots.push(key);
    }
  } else unrenderedSlots = Object.keys(children);
  const template2 = unrenderedSlots.length > 0 ? unrenderedSlots.map((key) => `<template data-astro-template${key !== "default" ? `="${escapeHTML(key)}"` : ""}>${children[key]}</template>`).join("") : "";
  island.children = `${html ?? ""}${template2}`;
  if (island.children) {
    island.props["await-children"] = "";
    island.children += `<!--astro:end-->`;
  }
  return { render(destination) {
    if (slotInstructions) for (const instruction of slotInstructions) destination.write(instruction);
    destination.write(createRenderInstruction({
      type: "directive",
      hydration
    }));
    if (hydration.directive !== "only" && renderer?.ssr.renderHydrationScript) destination.write(createRenderInstruction({
      type: "renderer-hydration-script",
      rendererName: renderer.name,
      render: renderer.ssr.renderHydrationScript
    }));
    const renderedElement = renderElement$1("astro-island", island, false);
    destination.write(markHTMLString(renderedElement));
  } };
}
function renderFragmentComponent(result, slots = {}) {
  const preRendered = (0, slots?.default)?.(result);
  return { render(destination) {
    if (preRendered == null) return;
    return renderChild(destination, preRendered);
  } };
}
async function renderHTMLComponent(result, Component, _props, slots = {}) {
  const { slotInstructions, children } = await renderSlots(result, slots);
  const html = Component({ slots: children });
  const hydrationHtml = slotInstructions ? slotInstructions.map((instr) => chunkToString(result, instr)).join("") : "";
  return { render(destination) {
    destination.write(markHTMLString(hydrationHtml + html));
  } };
}
function renderAstroComponent(result, displayName, Component, props, slots = {}) {
  if (containsServerDirective(props)) {
    const serverIslandComponent = new ServerIslandComponent(result, props, slots, displayName);
    result._metadata.propagators.add(serverIslandComponent);
    return serverIslandComponent;
  }
  return createAstroComponentInstance(result, displayName, Component, props, slots);
}
function renderComponent(result, displayName, Component, props, slots = {}) {
  if (isAstroComponentFactory(Component)) return renderAstroComponent(result, displayName, Component, normalizeProps(props), slots);
  if (isPromise(Component)) return Component.catch(handleCancellation).then((x) => {
    return renderComponent(result, displayName, x, props, slots);
  });
  if (isFragmentComponent(Component)) return renderFragmentComponent(result, slots);
  props = normalizeProps(props);
  if (isHTMLComponent(Component)) return renderHTMLComponent(result, Component, props, slots).catch(handleCancellation);
  return renderFrameworkComponent(result, displayName, Component, props, slots).catch(handleCancellation);
  function handleCancellation(e2) {
    if (result.cancelled) return { render() {
    } };
    throw e2;
  }
}
function normalizeProps(props) {
  if (props["class:list"] !== void 0) {
    const value = props["class:list"];
    delete props["class:list"];
    props["class"] = clsx(props["class"], value);
    if (props["class"] === "") delete props["class"];
  }
  return props;
}
async function renderComponentToString(result, displayName, Component, props, slots = {}, isPage = false, route) {
  let str = "";
  let renderedFirstPageChunk = false;
  let head = "";
  if (isPage && !result.partial && nonAstroPageNeedsHeadInjection(Component)) head += chunkToString(result, maybeRenderHead());
  try {
    const destination = { write(chunk) {
      if (isPage && !result.partial && !renderedFirstPageChunk) {
        renderedFirstPageChunk = true;
        if (!/<!doctype html/i.test(String(chunk))) {
          const doctype = result.compressHTML ? "<!DOCTYPE html>" : "<!DOCTYPE html>\n";
          str += doctype + head;
        }
      }
      if (chunk instanceof Response) return;
      str += chunkToString(result, chunk);
    } };
    const renderInstance = await renderComponent(result, displayName, Component, props, slots);
    if (containsServerDirective(props)) await bufferPropagatedHead(result, { awaitPendingSlots: false });
    await renderInstance.render(destination);
  } catch (e2) {
    if (AstroError.is(e2) && !e2.loc) e2.setLocation({ file: route?.component });
    throw e2;
  }
  return str;
}
function nonAstroPageNeedsHeadInjection(pageComponent) {
  return !!pageComponent?.[needsHeadRenderingSymbol];
}
async function renderJSX(result, vnode) {
  switch (true) {
    case vnode instanceof HTMLString:
      if (vnode.toString().trim() === "") return "";
      return vnode;
    case typeof vnode === "string":
      return markHTMLString(escapeHTML(vnode));
    case typeof vnode === "function":
      return vnode;
    case (!vnode && vnode !== 0):
      return "";
    case Array.isArray(vnode): {
      const renderedItems = await Promise.all(vnode.map((v) => renderJSX(result, v)));
      let instructions = null;
      let content = "";
      const chunks = [];
      let hasUnresolvedChunks = false;
      for (const item of renderedItems) {
        content += item;
        if (item instanceof SlotString) {
          instructions = mergeSlotInstructions(instructions, item);
          if (item.chunks.length) {
            chunks.push(...item.chunks);
            hasUnresolvedChunks ||= item.chunks.some((part) => typeof part !== "string");
            continue;
          }
        }
        chunks.push(`${item}`);
      }
      if (instructions || hasUnresolvedChunks) return markHTMLString(new SlotString(content, instructions, hasUnresolvedChunks ? chunks : []));
      return markHTMLString(content);
    }
  }
  return renderJSXVNode(result, vnode);
}
async function renderJSXVNode(result, vnode) {
  if (isVNode(vnode)) {
    switch (true) {
      case !vnode.type:
        throw new Error(`Unable to render ${result.pathname} because it contains an undefined Component!
Did you forget to import the component or is it possible there is a typo?`);
      case vnode.type === /* @__PURE__ */ Symbol.for("astro:fragment"):
        return renderJSX(result, vnode.props.children);
      case isAstroComponentFactory(vnode.type): {
        let props = {};
        let slots = {};
        for (const [key, value] of Object.entries(vnode.props ?? {})) if (key === "children" || value && typeof value === "object" && value["$$slot"]) slots[key === "children" ? "default" : key] = () => renderJSX(result, value);
        else props[key] = value;
        if (!containsServerDirective(props)) return renderComponentToSlotString(result, vnode.type.name, vnode.type, props, slots);
        return markHTMLString(await renderComponentToString(result, vnode.type.name, vnode.type, props, slots));
      }
      case (!vnode.type && vnode.type !== 0):
        return "";
      case (typeof vnode.type === "string" && vnode.type !== ClientOnlyPlaceholder && !vnode.type.includes("-")):
        return markHTMLString(await renderElement(result, vnode.type, vnode.props ?? {}));
    }
    if (vnode.type) {
      let extractSlots = function(child) {
        if (Array.isArray(child)) return child.map((c) => extractSlots(c));
        if (!isVNode(child)) {
          _slots.default.push(child);
          return;
        }
        if ("slot" in child.props && !isCustomElement2) {
          _slots[child.props.slot] = [..._slots[child.props.slot] ?? [], child];
          delete child.props.slot;
          return;
        }
        _slots.default.push(child);
      };
      if (typeof vnode.type === "function" && vnode.props["server:root"]) return await renderJSX(result, await vnode.type(vnode.props ?? {}));
      if (typeof vnode.type === "function") {
        if (vnode.props[hasTriedRenderComponentSymbol]) {
          delete vnode.props[hasTriedRenderComponentSymbol];
          const output = await vnode.type(vnode.props ?? {});
          if (output?.["astro:jsx"] || !output) return await renderJSXVNode(result, output);
          else return;
        } else vnode.props[hasTriedRenderComponentSymbol] = true;
      }
      const { children = null, ...props } = vnode.props ?? {};
      const _slots = { default: [] };
      const isCustomElement2 = typeof vnode.type === "string" && vnode.type.includes("-");
      extractSlots(children);
      for (const [key, value] of Object.entries(props)) if (value?.["$$slot"]) {
        _slots[key] = value;
        delete props[key];
      }
      const slotPromises = [];
      const slots = {};
      for (const [key, value] of Object.entries(_slots)) slotPromises.push(renderJSX(result, value).then((output) => {
        if (output.toString().trim().length === 0) return;
        slots[key] = () => output;
      }));
      await Promise.all(slotPromises);
      if (vnode.type === ClientOnlyPlaceholder && vnode.props["client:only"]) return renderComponentToSlotString(result, vnode.props["client:display-name"] ?? "", null, props, slots);
      return renderComponentToSlotString(result, typeof vnode.type === "function" ? vnode.type.name : vnode.type, vnode.type, props, slots);
    }
  }
  return markHTMLString(escapeHTML(`${vnode}`));
}
async function renderComponentToSlotString(result, displayName, Component, props, slots) {
  let content = "";
  const chunks = [];
  const append = (part) => {
    if (isRenderInstruction(part) && isDeferredInstruction(part) && result._metadata.templateDepth === 0) chunks.push(part);
    else {
      const str = String(chunkToString(result, part));
      content += str;
      chunks.push(str);
    }
  };
  await (await renderComponent(result, displayName, Component, props, slots)).render({ write(chunk) {
    if (chunk instanceof Response) return;
    if (chunk instanceof SlotString) {
      for (const instruction of chunk.instructions ?? []) append(instruction);
      if (chunk.chunks.length) for (const part of chunk.chunks) append(part);
      else append(chunk.toString());
    } else append(chunk);
  } });
  return new SlotString(content, null, chunks);
}
function isDeferredInstruction(chunk) {
  return chunk.type === "directive" || chunk.type === "renderer-hydration-script" || chunk.type === "server-island-runtime";
}
async function renderElement(result, type, { children, ...props }) {
  const tag = sanitizeElementName(type);
  if ((children == null || children === "") && voidElementNames.test(tag)) return markHTMLString(`<${tag}${spreadAttributes(props)}/>`);
  const inner = children == null ? "" : await renderJSX(result, prerenderElementChildren(tag, children));
  const open = `<${tag}${spreadAttributes(props)}>`;
  const close = `</${tag}>`;
  const html = `${open}${inner}${close}`;
  return inner instanceof SlotString ? markHTMLString(new SlotString(html, inner.instructions, inner.chunks.length ? [
    open,
    ...inner.chunks,
    close
  ] : [])) : markHTMLString(html);
}
function prerenderElementChildren(tag, children) {
  if (typeof children === "string" && tag === "style") return markHTMLString(escapeStyleText(children));
  return children;
}
function setCspMetaPlaceholder(result) {
  if (result.shouldInjectCspMetaTags && result.cspDestination === "meta") result._metadata.cspMetaPlaceholder = `<!--astro-csp-meta-${crypto.randomUUID()}-->`;
  return result._metadata.cspMetaPlaceholder;
}
function replaceCspMetaPlaceholder(result, placeholder, html) {
  return placeholder ? html.replace(placeholder, () => renderCspMetaTag(result)) : html;
}
async function renderPage(result, componentFactory, props, children, streaming, route) {
  if (!isAstroComponentFactory(componentFactory)) {
    const nonAstroMeta = result.componentMetadata.get(componentFactory.moduleId);
    result._metadata.headInTree = nonAstroMeta?.containsHead ?? false;
    result._metadata.routeHasPropagation = isPropagatingHint(nonAstroMeta?.propagation ?? "none");
    const pageProps = {
      ...props ?? {},
      "server:root": true
    };
    const cspMetaPlaceholder = setCspMetaPlaceholder(result);
    let str = await renderComponentToString(result, componentFactory.name, componentFactory, pageProps, {}, true, route);
    str = replaceCspMetaPlaceholder(result, cspMetaPlaceholder, str);
    const bytes = encoder.encode(str);
    const headers2 = new Headers([["Content-Type", "text/html"], ["Content-Length", bytes.byteLength.toString()]]);
    if (result.shouldInjectCspMetaTags && (result.cspDestination === "header" || result.cspDestination === "adapter")) headers2.set("content-security-policy", renderCspContent(result));
    return new Response(bytes, {
      headers: headers2,
      status: result.response.status
    });
  }
  const pageMeta = result.componentMetadata.get(componentFactory.moduleId);
  result._metadata.headInTree = pageMeta?.containsHead ?? false;
  result._metadata.routeHasPropagation = isPropagatingHint(pageMeta?.propagation ?? "none");
  let body;
  if (streaming) {
    if (isNode && !isDeno) {
      const nodeBody = await renderToAsyncIterable(result, componentFactory, props, children, true, route);
      if (isWorkerd && !(nodeBody instanceof Response)) body = ReadableStream.from(nodeBody);
      else body = nodeBody;
    } else body = await renderToReadableStream(result, componentFactory, props, children, true, route);
  } else {
    const cspMetaPlaceholder = setCspMetaPlaceholder(result);
    body = await renderToString(result, componentFactory, props, children, true, route);
    if (typeof body === "string") body = replaceCspMetaPlaceholder(result, cspMetaPlaceholder, body);
  }
  if (body instanceof Response) return body;
  const init = result.response;
  const headers = new Headers(init.headers);
  if (result.shouldInjectCspMetaTags && (result.cspDestination === "header" || result.cspDestination === "adapter")) headers.set("content-security-policy", renderCspContent(result));
  if (!streaming && typeof body === "string") {
    body = encoder.encode(body);
    headers.set("Content-Length", body.byteLength.toString());
  }
  let status = init.status;
  let statusText = init.statusText;
  if (route?.route && isRoute404(route.route)) {
    status = 404;
    if (statusText === "OK") statusText = "Not Found";
  } else if (route?.route && isRoute500(route.route)) {
    status = 500;
    if (statusText === "OK") statusText = "Internal Server Error";
  }
  if (status) return new Response(body, {
    ...init,
    headers,
    status,
    statusText
  });
  else return new Response(body, {
    ...init,
    headers
  });
}
function spreadAttributes(values = {}, _name, { class: scopedClassName } = {}) {
  let output = "";
  if (scopedClassName) {
    values = { ...values };
    if (typeof values.class !== "undefined") values.class += ` ${scopedClassName}`;
    else if (typeof values["class:list"] !== "undefined") values["class:list"] = [values["class:list"], scopedClassName];
    else values.class = scopedClassName;
  }
  for (const key of Object.keys(values)) output += addAttribute(values[key], key, true, _name);
  return markHTMLString(output);
}
var ClientAddressNotAvailable, PrerenderClientAddressNotAvailable, StaticClientAddressNotAvailable, NoMatchingStaticPathFound, OnlyResponseCanBeReturned, MissingMediaQueryDirective, NoMatchingRenderer, NoClientOnlyHint, InvalidGetStaticPathsEntry, InvalidGetStaticPathsReturn, GetStaticPathsExpectedParams, GetStaticPathsInvalidRouteParam, GetStaticPathsRequired, ReservedSlotName, NoMatchingImport, InvalidComponentArgs, PageNumberParamNotFound, PrerenderDynamicEndpointPathCollide, ResponseSentError, MiddlewareNoDataOrNextCalled, MiddlewareNotAResponse, EndpointDidNotReturnAResponse, LocalsNotAnObject, LocalsReassigned, AstroResponseHeadersReassigned, RewriteWithBodyUsed, ForbiddenRewrite, MissingGetFontFileRequestUrl, UnavailableAstroGlobal, NoManifestAvailable, ActionsReturnedInvalidDataError, ActionNotFoundError, CacheNotEnabled, AstroError, alphabetUpperCase, decodeMap, EncodingPadding$1, DecodingPadding$1, base64Alphabet, EncodingPadding, DecodingPadding, base64DecodeMap, ALGORITHMS, ALGORITHM, encoder$1, decoder$1, IV_LENGTH, ROUTE404_RE, ROUTE500_RE, ROUTE3XX_RE, ASTRO_GENERATOR, RenderInstructionSymbol, ESCAPABLE, HTMLBytes, htmlStringSymbol, HTMLString, markHTMLString, voidElementNames, htmlBooleanAttributes, AMPERSAND_REGEX, DOUBLE_QUOTE_REGEX, STATIC_DIRECTIVES, INVALID_ATTR_NAME_CHAR, ELEMENT_NAME, toIdent, toAttributeString, kebab, toStyleString, ATTRIBUTE_KIND, noop, BufferedRenderer, isNode, isDeno, isWorkerd, astro_island_prebuilt_default, ISLAND_STYLES, headAndContentSym, HEAD_INSTRUCTION, MAYBE_HEAD_INSTRUCTION, renderTemplateResultSym, markedHtmlParts, RenderTemplateResult, slotString, SlotString, SlotRenderInstance, SERVER_ISLAND_START, internalProps, ServerIslandComponent, renderServerIslandRuntime, SERVER_ISLAND_REPLACER, Fragment, Renderer, encoder, decoder, PROP_TYPE, transitionDirectivesToCopyOnIsland, dictionary, binary, astroComponentInstanceSym, CLIENT_DIRECTIVE_PREFIX, AstroComponentInstance, ClientOnlyPlaceholder$1, TemplateFrame, StreamingRenderState, DOCTYPE_EXP, needsHeadRenderingSymbol, rendererAliases, clientOnlyValues, ASTRO_SLOT_EXP, ASTRO_STATIC_SLOT_EXP, ClientOnlyPlaceholder, hasTriedRenderComponentSymbol;
var init_compiler_Deu7_a5X = __esm({
  "dist/server/chunks/compiler_Deu7_a5X.mjs"() {
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    ClientAddressNotAvailable = {
      name: "ClientAddressNotAvailable",
      title: "`Astro.clientAddress` is not available in current adapter.",
      message: (adapterName) => `\`Astro.clientAddress\` is not available in the \`${adapterName}\` adapter. File an issue with the adapter to add support.`
    };
    PrerenderClientAddressNotAvailable = {
      name: "PrerenderClientAddressNotAvailable",
      title: "`Astro.clientAddress` cannot be used inside prerendered routes.",
      message: (name) => `\`Astro.clientAddress\` cannot be used inside prerendered route ${name}.`
    };
    StaticClientAddressNotAvailable = {
      name: "StaticClientAddressNotAvailable",
      title: "`Astro.clientAddress` is not available in prerendered pages.",
      message: "`Astro.clientAddress` is only available on pages that are server-rendered.",
      hint: "See https://docs.astro.build/en/guides/on-demand-rendering/ for more information on how to enable SSR."
    };
    NoMatchingStaticPathFound = {
      name: "NoMatchingStaticPathFound",
      title: "No static path found for requested path.",
      message: (pathName) => `A \`getStaticPaths()\` route pattern was matched, but no matching static path was found for requested path \`${pathName}\`.`,
      hint: (possibleRoutes) => `Possible dynamic routes being matched: ${possibleRoutes.join(", ")}.`
    };
    OnlyResponseCanBeReturned = {
      name: "OnlyResponseCanBeReturned",
      title: "Invalid type returned by Astro page.",
      message: (route, returnedValue) => `Route \`${route ? route : ""}\` returned a \`${returnedValue}\`. Only a [Response](https://developer.mozilla.org/en-US/docs/Web/API/Response) can be returned from Astro files.`,
      hint: "See https://docs.astro.build/en/guides/on-demand-rendering/#response for more information."
    };
    MissingMediaQueryDirective = {
      name: "MissingMediaQueryDirective",
      title: "Missing value for `client:media` directive.",
      message: 'Media query not provided for `client:media` directive. A media query similar to `client:media="(max-width: 600px)"` must be provided.'
    };
    NoMatchingRenderer = {
      name: "NoMatchingRenderer",
      title: "No matching renderer found.",
      message: (componentName, componentExtension, plural, validRenderersCount) => `Unable to render \`${componentName}\`.

${validRenderersCount > 0 ? `There ${plural ? "are" : "is"} ${validRenderersCount} renderer${plural ? "s" : ""} configured in your \`astro.config.mjs\` file,
but ${plural ? "none were" : "it was not"} able to server-side render \`${componentName}\`.` : `No valid renderer was found ${componentExtension ? `for the \`.${componentExtension}\` file extension.` : `for this file extension.`}`}`,
      hint: (probableRenderers) => `Did you mean to enable the ${probableRenderers} integration?

See https://docs.astro.build/en/guides/framework-components/ for more information on how to install and configure integrations.`
    };
    NoClientOnlyHint = {
      name: "NoClientOnlyHint",
      title: "Missing hint on client:only directive.",
      message: (componentName) => `Unable to render \`${componentName}\`. When using the \`client:only\` hydration strategy, Astro needs a hint to use the correct renderer.`,
      hint: (probableRenderers) => `Did you mean to pass \`client:only="${probableRenderers}"\`? See https://docs.astro.build/en/reference/directives-reference/#clientonly for more information on \`client:only\`.`
    };
    InvalidGetStaticPathsEntry = {
      name: "InvalidGetStaticPathsEntry",
      title: "Invalid entry inside `getStaticPaths()`'s return value.",
      message: (entryType) => `Invalid entry returned by \`getStaticPaths()\`. Expected an object, got \`${entryType}\`.`,
      hint: "If you're using a `.map` call, you might be looking for `.flatMap()` instead. See https://docs.astro.build/en/reference/routing-reference/#getstaticpaths for more information on `getStaticPaths()`."
    };
    InvalidGetStaticPathsReturn = {
      name: "InvalidGetStaticPathsReturn",
      title: "Invalid value returned by `getStaticPaths()`.",
      message: (returnType) => `Invalid type returned by \`getStaticPaths()\`. Expected an \`array\`, got \`${returnType}\`.`,
      hint: "See https://docs.astro.build/en/reference/routing-reference/#getstaticpaths for more information on `getStaticPaths()`."
    };
    GetStaticPathsExpectedParams = {
      name: "GetStaticPathsExpectedParams",
      title: "Missing params property on `getStaticPaths()` route.",
      message: "Missing or empty required `params` property on `getStaticPaths()` route.",
      hint: "See https://docs.astro.build/en/reference/routing-reference/#getstaticpaths for more information on `getStaticPaths()`."
    };
    GetStaticPathsInvalidRouteParam = {
      name: "GetStaticPathsInvalidRouteParam",
      title: "Invalid route parameter returned by `getStaticPaths()`.",
      message: (key, value, valueType) => `Invalid \`getStaticPaths()\` route parameter for \`${key}\`. Expected a string or undefined, received \`${valueType}\` (\`${value}\`).`,
      hint: "See https://docs.astro.build/en/reference/routing-reference/#getstaticpaths for more information on `getStaticPaths()`."
    };
    GetStaticPathsRequired = {
      name: "GetStaticPathsRequired",
      title: "`getStaticPaths()` function required for dynamic routes.",
      message: "`getStaticPaths()` function is required for dynamic routes. Make sure that you `export` a `getStaticPaths()` function from your dynamic route.",
      hint: `See https://docs.astro.build/en/guides/routing/#dynamic-routes for more information on dynamic routes.

	If you meant for this route to be server-rendered, set \`export const prerender = false;\` in the page.`
    };
    ReservedSlotName = {
      name: "ReservedSlotName",
      title: "Invalid slot name.",
      message: (slotName) => `Unable to create a slot named \`${slotName}\`. \`${slotName}\` is a reserved slot name. Please update the name of this slot.`
    };
    NoMatchingImport = {
      name: "NoMatchingImport",
      title: "No import found for component.",
      message: (componentName) => `Could not render \`${componentName}\`. No matching import has been found for \`${componentName}\`.`,
      hint: "Please make sure the component is properly imported."
    };
    InvalidComponentArgs = {
      name: "InvalidComponentArgs",
      title: "Invalid component arguments.",
      message: (name) => `Invalid arguments passed to${name ? ` <${name}>` : ""} component.`,
      hint: "Astro components cannot be rendered directly via function call, such as `Component()` or `{items.map(Component)}`."
    };
    PageNumberParamNotFound = {
      name: "PageNumberParamNotFound",
      title: "Page number param not found.",
      message: (paramName) => `[paginate()] page number param \`${paramName}\` not found in your filepath.`,
      hint: "Rename your file to `[page].astro` or `[...page].astro`."
    };
    PrerenderDynamicEndpointPathCollide = {
      name: "PrerenderDynamicEndpointPathCollide",
      title: "Prerendered dynamic endpoint has path collision.",
      message: (pathname) => `Could not render \`${pathname}\` with an \`undefined\` param as the generated path will collide during prerendering. Prevent passing \`undefined\` as \`params\` for the endpoint's \`getStaticPaths()\` function, or add an additional extension to the endpoint's filename.`,
      hint: (filename) => `Rename \`${filename}\` to \`${filename.replace(/\.(?:js|ts)/, (m) => `.json` + m)}\``
    };
    ResponseSentError = {
      name: "ResponseSentError",
      title: "Unable to set response.",
      message: "The response has already been sent to the browser and cannot be altered."
    };
    MiddlewareNoDataOrNextCalled = {
      name: "MiddlewareNoDataOrNextCalled",
      title: "The middleware didn't return a `Response`.",
      message: "Make sure your middleware returns a `Response` object, either directly or by returning the `Response` from calling the `next` function."
    };
    MiddlewareNotAResponse = {
      name: "MiddlewareNotAResponse",
      title: "The middleware returned something that is not a `Response` object.",
      message: "Any data returned from middleware must be a valid `Response` object."
    };
    EndpointDidNotReturnAResponse = {
      name: "EndpointDidNotReturnAResponse",
      title: "The endpoint did not return a `Response`.",
      message: "An endpoint must return either a `Response`, or a `Promise` that resolves with a `Response`."
    };
    LocalsNotAnObject = {
      name: "LocalsNotAnObject",
      title: "Value assigned to `locals` is not accepted.",
      message: "`locals` can only be assigned to an object. Other values like numbers, strings, etc. are not accepted.",
      hint: "If you tried to remove some information from the `locals` object, try to use `delete` or set the property to `undefined`."
    };
    LocalsReassigned = {
      name: "LocalsReassigned",
      title: "`locals` must not be reassigned.",
      message: "`locals` cannot be assigned directly.",
      hint: "Set a `locals` property instead."
    };
    AstroResponseHeadersReassigned = {
      name: "AstroResponseHeadersReassigned",
      title: "`Astro.response.headers` must not be reassigned.",
      message: "Individual headers can be added to and removed from `Astro.response.headers`, but it must not be replaced with another instance of `Headers` altogether.",
      hint: "Consider using `Astro.response.headers.add()`, and `Astro.response.headers.delete()`."
    };
    RewriteWithBodyUsed = {
      name: "RewriteWithBodyUsed",
      title: "Cannot use `Astro.rewrite()` after the request body has been read.",
      message: "`Astro.rewrite()` cannot be used if the request body has already been read. If you need to read the body, first clone the request.",
      hint: "Read the body from `Astro.request.clone()` instead of `Astro.request`, so the original request can still be rewritten."
    };
    ForbiddenRewrite = {
      name: "ForbiddenRewrite",
      title: "Forbidden rewrite to a static route.",
      message: (from, to, component) => `You tried to rewrite the on-demand route '${from}' with the static route '${to}', when using the 'server' output. 

The static route '${to}' is rendered by the component
'${component}', which is marked as prerendered. This is a forbidden operation because during the build, the component '${component}' is compiled to an
HTML file, which can't be retrieved at runtime by Astro.`,
      hint: (component) => `Add \`export const prerender = false\` to the component '${component}', or use \`Astro.redirect()\`.`
    };
    MissingGetFontFileRequestUrl = {
      name: "MissingGetFontFileRequestUrl",
      title: "`experimental_getFontFileURL()` requires the request URL with on-demand rendering.",
      hint: "Pass the request URL as the 2nd argument, for example `Astro.url`."
    };
    UnavailableAstroGlobal = {
      name: "UnavailableAstroGlobal",
      title: "Unavailable Astro global in `getStaticPaths()`.",
      message: (name) => `The Astro global is not available in this scope. Please remove \`Astro.${name}\` from your \`getStaticPaths()\` function.`
    };
    NoManifestAvailable = {
      name: "NoManifestAvailable",
      title: "No manifest available.",
      message: "`new FetchState(request)` was called outside of an Astro server, so no manifest is available.",
      hint: "Make sure this code runs as part of your Astro app, such as its fetch entrypoint. If this error occurred inside an Astro-built server, please open an issue at https://github.com/withastro/astro/issues."
    };
    ActionsReturnedInvalidDataError = {
      name: "ActionsReturnedInvalidDataError",
      title: "Action handler returned invalid data.",
      message: (error3) => `Action handler returned invalid data. Handlers should return serializable data types like objects, arrays, strings, and numbers. Parse error: ${error3}`,
      hint: "See the devalue library for all supported types: https://github.com/rich-harris/devalue"
    };
    ActionNotFoundError = {
      name: "ActionNotFoundError",
      title: "Action not found.",
      message: (actionName) => `The server received a request for an action named \`${actionName}\` but could not find a match. If you renamed an action, check that you've updated your \`actions/index\` file and your calling code to match.`,
      hint: "You can run `astro check` to detect type errors caused by mismatched action names."
    };
    CacheNotEnabled = {
      name: "CacheNotEnabled",
      title: "Cache is not enabled.",
      message: "`Astro.cache` is not available because the cache feature is not enabled. To use caching, configure a cache provider in your Astro config under `cache`.",
      hint: 'Use an adapter that provides a default cache provider, or set one explicitly: `cache: { provider: "..." }`. See https://docs.astro.build/en/guides/caching/.'
    };
    AstroError = class extends Error {
      loc;
      title;
      hint;
      frame;
      type = "AstroError";
      constructor(props, options) {
        const { name, title: title2, message, stack, location, hint, frame } = props;
        super(message, options);
        this.title = title2;
        this.name = name;
        if (message) this.message = message;
        this.stack = stack ? stack : this.stack;
        this.loc = location;
        this.hint = hint;
        this.frame = frame;
      }
      setLocation(location) {
        this.loc = location;
      }
      setName(name) {
        this.name = name;
      }
      setMessage(message) {
        this.message = message;
      }
      setHint(hint) {
        this.hint = hint;
      }
      setFrame(source, location) {
        this.frame = codeFrame(source, location);
      }
      static is(err) {
        return err?.type === "AstroError";
      }
    };
    alphabetUpperCase = "0123456789ABCDEF";
    decodeMap = {
      "0": 0,
      "1": 1,
      "2": 2,
      "3": 3,
      "4": 4,
      "5": 5,
      "6": 6,
      "7": 7,
      "8": 8,
      "9": 9,
      a: 10,
      A: 10,
      b: 11,
      B: 11,
      c: 12,
      C: 12,
      d: 13,
      D: 13,
      e: 14,
      E: 14,
      f: 15,
      F: 15
    };
    (function(EncodingPadding2) {
      EncodingPadding2[EncodingPadding2["Include"] = 0] = "Include";
      EncodingPadding2[EncodingPadding2["None"] = 1] = "None";
    })(EncodingPadding$1 || (EncodingPadding$1 = {}));
    (function(DecodingPadding2) {
      DecodingPadding2[DecodingPadding2["Required"] = 0] = "Required";
      DecodingPadding2[DecodingPadding2["Ignore"] = 1] = "Ignore";
    })(DecodingPadding$1 || (DecodingPadding$1 = {}));
    base64Alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    (function(EncodingPadding2) {
      EncodingPadding2[EncodingPadding2["Include"] = 0] = "Include";
      EncodingPadding2[EncodingPadding2["None"] = 1] = "None";
    })(EncodingPadding || (EncodingPadding = {}));
    (function(DecodingPadding2) {
      DecodingPadding2[DecodingPadding2["Required"] = 0] = "Required";
      DecodingPadding2[DecodingPadding2["Ignore"] = 1] = "Ignore";
    })(DecodingPadding || (DecodingPadding = {}));
    base64DecodeMap = {
      "0": 52,
      "1": 53,
      "2": 54,
      "3": 55,
      "4": 56,
      "5": 57,
      "6": 58,
      "7": 59,
      "8": 60,
      "9": 61,
      A: 0,
      B: 1,
      C: 2,
      D: 3,
      E: 4,
      F: 5,
      G: 6,
      H: 7,
      I: 8,
      J: 9,
      K: 10,
      L: 11,
      M: 12,
      N: 13,
      O: 14,
      P: 15,
      Q: 16,
      R: 17,
      S: 18,
      T: 19,
      U: 20,
      V: 21,
      W: 22,
      X: 23,
      Y: 24,
      Z: 25,
      a: 26,
      b: 27,
      c: 28,
      d: 29,
      e: 30,
      f: 31,
      g: 32,
      h: 33,
      i: 34,
      j: 35,
      k: 36,
      l: 37,
      m: 38,
      n: 39,
      o: 40,
      p: 41,
      q: 42,
      r: 43,
      s: 44,
      t: 45,
      u: 46,
      v: 47,
      w: 48,
      x: 49,
      y: 50,
      z: 51,
      "+": 62,
      "/": 63
    };
    ALGORITHMS = {
      "SHA-256": "sha256-",
      "SHA-384": "sha384-",
      "SHA-512": "sha512-"
    };
    ALGORITHM = "AES-GCM";
    encoder$1 = new TextEncoder();
    decoder$1 = new TextDecoder();
    IV_LENGTH = 24;
    ROUTE404_RE = /^\/404\/?$/;
    ROUTE500_RE = /^\/500\/?$/;
    ROUTE3XX_RE = /^\/3xx\/?$/;
    ASTRO_GENERATOR = `Astro v7.5.3`;
    RenderInstructionSymbol = /* @__PURE__ */ Symbol.for("astro:render");
    ESCAPABLE = /[&<>'"]/g;
    HTMLBytes = class extends Uint8Array {
    };
    Object.defineProperty(HTMLBytes.prototype, Symbol.toStringTag, { get() {
      return "HTMLBytes";
    } });
    htmlStringSymbol = /* @__PURE__ */ Symbol.for("astro:html-string");
    HTMLString = class extends String {
    };
    Object.defineProperty(HTMLString.prototype, htmlStringSymbol, { value: true });
    markHTMLString = (value) => {
      if (isHTMLString(value)) return value;
      if (typeof value === "string") return new HTMLString(value);
      return value;
    };
    voidElementNames = /^(area|base|br|col|command|embed|hr|img|input|keygen|link|meta|param|source|track|wbr)$/i;
    htmlBooleanAttributes = /^(?:allowfullscreen|async|autofocus|autoplay|checked|controls|default|defer|disabled|disablepictureinpicture|disableremoteplayback|formnovalidate|inert|loop|muted|nomodule|novalidate|open|playsinline|readonly|required|reversed|scoped|seamless|selected|itemscope)$/i;
    AMPERSAND_REGEX = /&/g;
    DOUBLE_QUOTE_REGEX = /"/g;
    STATIC_DIRECTIVES = /* @__PURE__ */ new Set(["set:html", "set:text"]);
    INVALID_ATTR_NAME_CHAR = /[\s"'>/=]/;
    ELEMENT_NAME = /^[a-zA-Z][\w\-.:\u00B7\u00C0-\u{EFFFF}]*/u;
    toIdent = (k) => k.trim().replace(/(?!^)\b\w|\s+|\W+/g, (match, index) => {
      if (/\W/.test(match)) return "";
      return index === 0 ? match : match.toUpperCase();
    });
    toAttributeString = (value, shouldEscape = true) => {
      if (!shouldEscape) return value;
      const str = String(value);
      if (!str.includes("&") && !str.includes('"')) return str;
      return str.replace(AMPERSAND_REGEX, "&amp;").replace(DOUBLE_QUOTE_REGEX, "&quot;");
    };
    kebab = (k) => k.toLowerCase() === k ? k : k.replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`);
    toStyleString = (obj) => {
      let output = "";
      for (const key of Object.keys(obj)) {
        const value = obj[key];
        if (!(typeof value === "string" && value.trim() || typeof value === "number")) continue;
        if (output) output += ";";
        output += key[0] !== "-" && key[1] !== "-" ? `${kebab(key)}:${value}` : `${key}:${value}`;
      }
      return output;
    };
    ATTRIBUTE_KIND = {
      ORDINARY: 0,
      INVALID_NAME: 1,
      STATIC_DIRECTIVE: 2,
      CLASS_LIST: 3,
      STYLE: 4,
      CLASS_NAME: 5,
      BOOLEAN: 6,
      BOOLEAN_IF_BOOLEAN: 7
    };
    noop = () => {
    };
    BufferedRenderer = class {
      chunks = [];
      renderPromise;
      destination;
      /**
      * Determines whether buffer has been flushed
      * to the final destination.
      */
      flushed = false;
      constructor(destination, renderFunction) {
        this.destination = destination;
        this.renderPromise = renderFunction(this);
        if (isPromise(this.renderPromise)) Promise.resolve(this.renderPromise).catch(noop);
      }
      write(chunk) {
        if (this.flushed) this.destination.write(chunk);
        else this.chunks.push(chunk);
      }
      flush() {
        if (this.flushed) throw new Error("The render buffer has already been flushed.");
        this.flushed = true;
        for (const chunk of this.chunks) this.destination.write(chunk);
        return this.renderPromise;
      }
    };
    isNode = typeof process !== "undefined" && Object.prototype.toString.call(process) === "[object process]";
    isDeno = typeof Deno !== "undefined";
    isWorkerd = typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";
    astro_island_prebuilt_default = `(function(){function e(t){"@babel/helpers - typeof";return e=typeof Symbol==\`function\`&&typeof Symbol.iterator==\`symbol\`?function(e){return typeof e}:function(e){return e&&typeof Symbol==\`function\`&&e.constructor===Symbol&&e!==Symbol.prototype?\`symbol\`:typeof e},e(t)}function t(t,n){if(e(t)!=\`object\`||!t)return t;var r;if(typeof Symbol<\`u\`&&(r=t[Symbol.toPrimitive])!==void 0){var i=r.call(t,n||\`default\`);if(e(i)!=\`object\`)return i;throw TypeError(\`@@toPrimitive must return a primitive value.\`)}return(n===\`string\`?String:Number)(t)}function n(n){var r=t(n,\`string\`);return e(r)==\`symbol\`?r:r+\`\`}function r(e,t,r){return(t=n(t))in e?Object.defineProperty(e,t,{value:r,enumerable:!0,configurable:!0,writable:!0}):e[t]=r,e}let i=/* @__PURE__ */ new Set([\`__proto__\`,\`constructor\`,\`prototype\`]);{let e={0:e=>a(e),1:e=>n(e),2:e=>new RegExp(e),3:e=>new Date(e),4:e=>new Map(n(e)),5:e=>new Set(n(e)),6:e=>BigInt(e),7:e=>new URL(e),8:e=>new Uint8Array(e),9:e=>new Uint16Array(e),10:e=>new Uint32Array(e),11:e=>1/0*e},t=t=>{let[n,r]=t;return n in e?e[n](r):void 0},n=e=>e.map(t),a=e=>typeof e!=\`object\`||!e?e:Object.fromEntries(Object.entries(e).map(([e,n])=>[e,t(n)]));class o extends HTMLElement{constructor(...e){super(...e),r(this,\`Component\`,void 0),r(this,\`hydrator\`,void 0),r(this,\`hydrate\`,async()=>{var e;if(!this.hydrator||!this.isConnected)return;let t=(e=this.parentElement)==null?void 0:e.closest(\`astro-island[ssr]\`);if(t){t.addEventListener(\`astro:hydrate\`,this.hydrate,{once:!0});return}let n=this.querySelectorAll(\`astro-slot\`),r={},i=this.querySelectorAll(\`template[data-astro-template]\`);for(let e of i){let t=e.closest(this.tagName);t!=null&&t.isSameNode(this)&&(r[e.getAttribute(\`data-astro-template\`)||\`default\`]=e.innerHTML,e.remove())}for(let e of n){let t=e.closest(this.tagName);t!=null&&t.isSameNode(this)&&(r[e.getAttribute(\`name\`)||\`default\`]=e.innerHTML)}let o;try{o=this.hasAttribute(\`props\`)?a(JSON.parse(this.getAttribute(\`props\`))):{}}catch(e){let t=this.getAttribute(\`component-url\`)||\`<unknown>\`,n=this.getAttribute(\`component-export\`);throw n&&(t+=\` (export \${n})\`),console.error(\`[hydrate] Error parsing props for component \${t}\`,this.getAttribute(\`props\`),e),e}await this.hydrator(this)(this.Component,o,r,{client:this.getAttribute(\`client\`)}),this.removeAttribute(\`ssr\`),this.dispatchEvent(new CustomEvent(\`astro:hydrate\`))}),r(this,\`unmount\`,()=>{this.isConnected||this.dispatchEvent(new CustomEvent(\`astro:unmount\`))})}disconnectedCallback(){document.removeEventListener(\`astro:after-swap\`,this.unmount),document.addEventListener(\`astro:after-swap\`,this.unmount,{once:!0})}connectedCallback(){if(!this.hasAttribute(\`await-children\`)||document.readyState===\`interactive\`||document.readyState===\`complete\`)this.childrenConnectedCallback();else{let e=()=>{document.removeEventListener(\`DOMContentLoaded\`,e),t.disconnect(),this.childrenConnectedCallback()},t=new MutationObserver(()=>{var t;((t=this.lastChild)==null?void 0:t.nodeType)===Node.COMMENT_NODE&&this.lastChild.nodeValue===\`astro:end\`&&(this.lastChild.remove(),e())});t.observe(this,{childList:!0}),document.addEventListener(\`DOMContentLoaded\`,e)}}async childrenConnectedCallback(){let e=this.getAttribute(\`before-hydration-url\`);e&&await import(e),this.start()}getRetryImportUrl(e){let t=new URL(e,document.baseURI);return t.searchParams.set(\`astro-retry\`,Date.now().toString()),t.toString()}async importWithRetry(e){try{return await import(e)}catch(t){return await new Promise(e=>setTimeout(e,1e3)),import(this.getRetryImportUrl(e))}}handleHydrationError(e){let t=this.getAttribute(\`component-url\`),n=new CustomEvent(\`astro:hydration-error\`,{cancelable:!0,bubbles:!0,composed:!0,detail:{error:e,componentUrl:t}});this.dispatchEvent(n)&&console.error(\`[astro-island] Error hydrating \${t}\`,e)}async start(){let e=JSON.parse(this.getAttribute(\`opts\`)),t=this.getAttribute(\`client\`);if(Astro[t]===void 0)window.addEventListener(\`astro:\${t}\`,()=>this.start(),{once:!0});else try{await Astro[t](async()=>{let e=this.getAttribute(\`renderer-url\`);try{let[t,{default:n}]=await Promise.all([this.importWithRetry(this.getAttribute(\`component-url\`)),e?this.importWithRetry(e):Promise.resolve({default:()=>()=>{}})]),r=this.getAttribute(\`component-export\`)||\`default\`;if(r.includes(\`.\`)){this.Component=t;for(let e of r.split(\`.\`)){if(i.has(e)||!this.Component||typeof this.Component!=\`object\`&&typeof this.Component!=\`function\`||!Object.hasOwn(this.Component,e))throw Error(\`Invalid component export path: \${r}\`);this.Component=this.Component[e]}}else{if(i.has(r))throw Error(\`Invalid component export path: \${r}\`);this.Component=t[r]}return this.hydrator=n,this.hydrate}catch(e){return this.handleHydrationError(e),()=>{}}},e,this)}catch(e){this.handleHydrationError(e)}}attributeChangedCallback(){this.hydrate()}}r(o,\`observedAttributes\`,[\`props\`]),customElements.get(\`astro-island\`)||customElements.define(\`astro-island\`,o)}})();`;
    ISLAND_STYLES = "astro-island,astro-slot,astro-static-slot{display:contents}";
    headAndContentSym = /* @__PURE__ */ Symbol.for("astro.headAndContent");
    HEAD_INSTRUCTION = Object.freeze(createRenderInstruction({ type: "head" }));
    MAYBE_HEAD_INSTRUCTION = Object.freeze(createRenderInstruction({ type: "maybe-head" }));
    renderTemplateResultSym = /* @__PURE__ */ Symbol.for("astro.renderTemplateResult");
    markedHtmlParts = /* @__PURE__ */ new WeakMap();
    RenderTemplateResult = class {
      [renderTemplateResultSym] = true;
      htmlParts;
      expressions;
      error;
      wrapped;
      constructor(htmlParts, expressions) {
        this.htmlParts = htmlParts;
        this.error = void 0;
        this.expressions = expressions;
      }
      catchExpressionError(index, expression) {
        if (this.wrapped?.has(index)) return expression;
        const wrapped = Promise.resolve(expression).catch((err) => {
          if (!this.error) {
            this.error = err;
            throw err;
          }
        });
        (this.wrapped ??= /* @__PURE__ */ new Set()).add(index);
        this.expressions[index] = wrapped;
        return wrapped;
      }
      render(destination) {
        const { expressions } = this;
        const htmlParts = markHtmlParts(this.htmlParts);
        for (let i2 = 0; i2 < htmlParts.length; i2++) {
          const html = htmlParts[i2];
          if (html) destination.write(html);
          if (i2 >= expressions.length) break;
          let exp = expressions[i2];
          if (!(exp || exp === 0)) continue;
          if (isPromise(exp)) exp = this.catchExpressionError(i2, exp);
          const result = renderChild(destination, exp);
          if (isPromise(result)) {
            const startIdx = i2 + 1;
            const remaining = expressions.length - startIdx;
            const flushers = new Array(remaining);
            for (let j = 0; j < remaining; j++) {
              let rExp = expressions[startIdx + j];
              if (isPromise(rExp)) rExp = this.catchExpressionError(startIdx + j, rExp);
              flushers[j] = createBufferedRenderer(destination, (bufferDestination) => {
                if (rExp || rExp === 0) return renderChild(bufferDestination, rExp);
              });
            }
            return result.then(() => {
              let k = 0;
              const iterate = () => {
                while (k < flushers.length) {
                  const rHtml = htmlParts[startIdx + k];
                  if (rHtml) destination.write(rHtml);
                  const flushResult = flushers[k++].flush();
                  if (isPromise(flushResult)) return flushResult.then(iterate);
                }
                const lastHtml = htmlParts[htmlParts.length - 1];
                if (lastHtml) destination.write(lastHtml);
              };
              return iterate();
            });
          }
        }
      }
    };
    slotString = /* @__PURE__ */ Symbol.for("astro:slot-string");
    SlotString = class extends HTMLString {
      instructions;
      /**
      * The slot's content as an ordered stream. Unlike `instructions` (which holds
      * position-independent instructions like head/hydration content), scripts and
      * the hydration instructions of JSX-rendered components are kept inline here so
      * they render at their original position instead of being hoisted to the start
      * of the slot output.
      */
      chunks;
      [slotString];
      constructor(content, instructions, chunks = []) {
        super(content);
        this.instructions = instructions;
        this.chunks = chunks;
        this[slotString] = true;
      }
    };
    SlotRenderInstance = class {
      result;
      slotted;
      constructor(result, slotted) {
        this.result = result;
        this.slotted = slotted;
      }
      /** Must be called at most once per instance. */
      evaluate() {
        const { slotted } = this;
        return typeof slotted === "function" ? slotted(this.result) : slotted;
      }
      render(destination) {
        return renderChild(destination, this.evaluate());
      }
    };
    SERVER_ISLAND_START = "[if astro]>server-island-start<![endif]";
    internalProps = /* @__PURE__ */ new Set([
      "server:component-path",
      "server:component-export",
      "server:component-directive",
      "server:defer"
    ]);
    ServerIslandComponent = class {
      result;
      props;
      slots;
      displayName;
      hostId;
      islandContent;
      componentPath;
      componentExport;
      componentId;
      initPromise;
      constructor(result, props, slots, displayName) {
        this.result = result;
        this.props = props;
        this.slots = slots;
        this.displayName = displayName;
      }
      /**
      * Pre-renders the island slots and records its CSP script hashes. Runs once;
      * later calls (every head-collection pass revisits all propagators) return
      * the first result.
      */
      init() {
        this.initPromise ??= this.initImpl();
        return this.initPromise;
      }
      async initImpl() {
        const content = await this.getIslandContent();
        if (this.result.cspDestination) {
          this.result._metadata.extraScriptHashes.push(await generateCspDigest(SERVER_ISLAND_REPLACER, this.result.cspAlgorithm));
          const contentDigest = await generateCspDigest(content, this.result.cspAlgorithm);
          this.result._metadata.extraScriptHashes.push(contentDigest);
        }
        return createThinHead();
      }
      async render(destination) {
        const hostId = await this.getHostId();
        const islandContent = await this.getIslandContent();
        destination.write(createRenderInstruction({ type: "server-island-runtime" }));
        destination.write(`<!--${SERVER_ISLAND_START}-->`);
        for (const name in this.slots) if (name === "fallback") await renderChild(destination, this.slots.fallback(this.result));
        destination.write(`<script type="module" data-astro-rerun data-island-id="${hostId}">${islandContent}</script>`);
      }
      getComponentPath() {
        if (this.componentPath) return this.componentPath;
        const componentPath = this.props["server:component-path"];
        if (!componentPath) throw new Error(`Could not find server component path`);
        this.componentPath = componentPath;
        return componentPath;
      }
      getComponentExport() {
        if (this.componentExport) return this.componentExport;
        const componentExport = this.props["server:component-export"];
        if (!componentExport) throw new Error(`Could not find server component export`);
        this.componentExport = componentExport;
        return componentExport;
      }
      async getHostId() {
        if (!this.hostId) this.hostId = await crypto.randomUUID();
        return this.hostId;
      }
      async getIslandContent() {
        if (this.islandContent) return this.islandContent;
        const componentPath = this.getComponentPath();
        const componentExport = this.getComponentExport();
        const serverIslandNameMap2 = await this.result.getServerIslandNameMap();
        let componentId = serverIslandNameMap2.get(componentPath);
        if (!componentId) {
          const found = resolvePortableKey((key2) => serverIslandNameMap2.has(key2), componentPath);
          componentId = found === void 0 ? void 0 : serverIslandNameMap2.get(found);
        }
        if (!componentId) throw new Error(`Could not find server component name ${componentPath}`);
        for (const key2 of Object.keys(this.props)) if (internalProps.has(key2)) delete this.props[key2];
        const renderedSlots = {};
        for (const name in this.slots) if (name !== "fallback") {
          const content = await renderSlotToString(this.result, this.slots[name]);
          const slotContent = content;
          let slotHtml = "";
          if (slotContent.chunks?.length) for (const part of slotContent.chunks) slotHtml += typeof part === "string" ? part : part.type === "script" ? part.content : chunkToString(this.result, part);
          else slotHtml = content.toString();
          renderedSlots[name] = slotHtml;
        }
        const key = await this.result.key;
        const componentExportEncrypted = await encryptString(key, componentExport, `export:${componentId}`);
        const propsEncrypted = Object.keys(this.props).length === 0 ? "" : await encryptString(key, JSON.stringify(this.props), `props:${componentId}`);
        const slotsEncrypted = Object.keys(renderedSlots).length === 0 ? "" : await encryptString(key, JSON.stringify(renderedSlots), `slots:${componentId}`);
        const hostId = await this.getHostId();
        let serverIslandUrl = `${this.result.base.replace(/\/$/, "")}${this.result.serverIslandRoutePrefix ?? "/_server-islands/"}${componentId}${this.result.trailingSlash === "always" ? "/" : ""}`;
        const potentialSearchParams = createSearchParams(componentExportEncrypted, propsEncrypted, slotsEncrypted);
        const useGETRequest = isWithinURLLimit(serverIslandUrl, potentialSearchParams);
        if (useGETRequest) {
          serverIslandUrl += "?" + potentialSearchParams.toString();
          this.result._metadata.extraHead.push(markHTMLString(`<link rel="preload" as="fetch" href="${toAttributeString(serverIslandUrl)}" crossorigin="anonymous">`));
        }
        const headersJson = stringifyForScript(this.result.internalFetchHeaders || {});
        const serverIslandUrlJson = stringifyForScript(serverIslandUrl);
        const method = useGETRequest ? `const headers = new Headers(${headersJson});
let response = await fetch(${serverIslandUrlJson}, { headers }).catch(() => {});` : `let data = {
	encryptedComponentExport: ${stringifyForScript(componentExportEncrypted)},
	encryptedProps: ${stringifyForScript(propsEncrypted)},
	encryptedSlots: ${stringifyForScript(slotsEncrypted)},
};
const headers = new Headers({ 'Content-Type': 'application/json', ...${headersJson} });
let response = await fetch(${serverIslandUrlJson}, {
	method: 'POST',
	body: JSON.stringify(data),
	headers,
}).catch(() => {});`;
        this.islandContent = `${method}replaceServerIsland(${stringifyForScript(hostId)}, response);`;
        return this.islandContent;
      }
    };
    renderServerIslandRuntime = () => {
      return `<script>${SERVER_ISLAND_REPLACER}</script>`;
    };
    SERVER_ISLAND_REPLACER = markHTMLString(`async function replaceServerIsland(id, r) {
	let s = document.querySelector(\`script[data-island-id="\${id}"]\`);
	// If there's no matching script, or the request fails then return
	if (!s || !r || r.status !== 200 || r.headers.get('content-type')?.split(';')[0].trim() !== 'text/html') return;
	// Load the HTML before modifying the DOM in case of errors
	let html;
	try {
		html = await r.text();
	} catch {
		return;
	}
	// Remove any placeholder content before the island script
	while (s.previousSibling && s.previousSibling.nodeType !== 8 && s.previousSibling.data !== '${SERVER_ISLAND_START}')
		s.previousSibling.remove();
	s.previousSibling?.remove();
	// Insert the new HTML
	s.before(document.createRange().createContextualFragment(html));
	// Remove the script. Prior to v5.4.2, this was the trick to force rerun of scripts.  Keeping it to minimize change to the existing behavior.
	s.remove();
}`.split("\n").map((line) => line.trim()).filter((line) => line && !line.startsWith("//")).join(" "));
    Fragment = /* @__PURE__ */ Symbol.for("astro:fragment");
    Renderer = /* @__PURE__ */ Symbol.for("astro:renderer");
    encoder = new TextEncoder();
    decoder = new TextDecoder();
    PROP_TYPE = {
      Value: 0,
      JSON: 1,
      RegExp: 2,
      Date: 3,
      Map: 4,
      Set: 5,
      BigInt: 6,
      URL: 7,
      Uint8Array: 8,
      Uint16Array: 9,
      Uint32Array: 10,
      Infinity: 11
    };
    transitionDirectivesToCopyOnIsland = /* @__PURE__ */ new Set([
      "data-astro-transition-scope",
      "data-astro-transition-persist",
      "data-astro-transition-persist-props"
    ]);
    dictionary = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXY";
    binary = 61;
    astroComponentInstanceSym = /* @__PURE__ */ Symbol.for("astro.componentInstance");
    CLIENT_DIRECTIVE_PREFIX = "client:";
    AstroComponentInstance = class {
      [astroComponentInstanceSym] = true;
      result;
      props;
      slotValues;
      factory;
      returnValue;
      constructor(result, props, slots, factory) {
        this.result = result;
        this.props = props;
        this.factory = factory;
        this.slotValues = slots;
        for (const name in slots) {
          if (this.slotValues === slots) this.slotValues = {};
          let didRender = false;
          let value = slots[name](result);
          if (result._metadata.routeHasPropagation && isPromise(value)) result._metadata.pendingSlotEvaluations.push(value);
          this.slotValues[name] = () => {
            if (!didRender) {
              didRender = true;
              return value;
            }
            return slots[name](result);
          };
        }
      }
      init(result) {
        if (this.returnValue !== void 0) return this.returnValue;
        this.returnValue = this.factory(result, this.props, this.slotValues);
        if (isPromise(this.returnValue)) this.returnValue.then((resolved) => {
          this.returnValue = resolved;
        }).catch(() => {
        });
        return this.returnValue;
      }
      render(destination) {
        const returnValue = this.init(this.result);
        if (isPromise(returnValue)) return returnValue.then((x) => this.renderImpl(destination, x));
        return this.renderImpl(destination, returnValue);
      }
      renderImpl(destination, returnValue) {
        if (isHeadAndContent(returnValue)) return returnValue.content.render(destination);
        else return renderChild(destination, returnValue);
      }
    };
    ClientOnlyPlaceholder$1 = "astro-client-only";
    TemplateFrame = class {
      /** The RenderTemplateResult this frame walks. */
      templateResult;
      /** Resume position: the next `htmlParts`/`expressions` index to process. */
      cursor;
      constructor(templateResult) {
        this.templateResult = templateResult;
        this.cursor = 0;
      }
      storeCursor(index) {
        this.cursor = index;
      }
    };
    StreamingRenderState = class {
      pendingStaticOutput = "";
      isBuffering = false;
      bufferedStaticOutput = "";
      appendStatic(output) {
        if (!output) return;
        if (this.isBuffering) this.bufferedStaticOutput += output;
        else this.pendingStaticOutput += output;
      }
    };
    DOCTYPE_EXP = /<!doctype html/i;
    needsHeadRenderingSymbol = /* @__PURE__ */ Symbol.for("astro.needsHeadRendering");
    rendererAliases = /* @__PURE__ */ new Map([["solid", "solid-js"]]);
    clientOnlyValues = /* @__PURE__ */ new Set([
      "solid-js",
      "react",
      "preact",
      "vue",
      "svelte"
    ]);
    ASTRO_SLOT_EXP = /<\/?astro-slot\b[^>]*>/g;
    ASTRO_STATIC_SLOT_EXP = /<\/?astro-static-slot\b[^>]*>/g;
    ClientOnlyPlaceholder = "astro-client-only";
    hasTriedRenderComponentSymbol = /* @__PURE__ */ Symbol("hasTriedRenderComponent");
    Object.freeze(createRenderInstruction({ type: "template-enter" }));
    Object.freeze(createRenderInstruction({ type: "template-exit" }));
    "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_".split("").reduce((v, c) => (v[c.charCodeAt(0)] = c, v), []);
    "-0123456789_".split("").reduce((v, c) => (v[c.charCodeAt(0)] = c, v), []);
  }
});

// dist/server/chunks/_astro_assets_B_OM-ycn.mjs
function appendForwardSlash(path) {
  return path.endsWith("/") ? path : path + "/";
}
function prependForwardSlash(path) {
  return path[0] === "/" ? path : "/" + path;
}
function collapseDuplicateLeadingSlashes(path) {
  if (!path) return path;
  return path.replace(MANY_LEADING_SLASHES, "/");
}
function collapseDuplicateSlashes(path) {
  if (!path) return path;
  return path.replace(MANY_SLASHES, "/");
}
function collapseDuplicateTrailingSlashes(path, trailingSlash) {
  if (!path) return path;
  return path.replace(MANY_TRAILING_SLASHES, trailingSlash ? "/" : "") || "/";
}
function removeTrailingForwardSlash(path) {
  return path.endsWith("/") ? path.slice(0, path.length - 1) : path;
}
function removeLeadingForwardSlash(path) {
  return path.startsWith("/") ? path.substring(1) : path;
}
function trimSlashes(path) {
  return path.replace(/^\/|\/$/g, "");
}
function isString(path) {
  return typeof path === "string" || path instanceof String;
}
function isInternalPath(path) {
  const prefix = path.slice(0, 2).replace(/\\/g, "/");
  return INTERNAL_PREFIXES.has(prefix) && !JUST_SLASHES.test(path);
}
function joinPaths(...paths) {
  return paths.filter(isString).map((path, i2) => {
    if (i2 === 0) return removeTrailingForwardSlash(path);
    else if (i2 === paths.length - 1) return removeLeadingForwardSlash(path);
    else return trimSlashes(path);
  }).join("/");
}
function isRemotePath(src) {
  if (!src) return false;
  const trimmed = src.trim();
  if (!trimmed) return false;
  let decoded = trimmed;
  let previousDecoded = "";
  let maxIterations = 10;
  while (decoded !== previousDecoded && maxIterations > 0) {
    previousDecoded = decoded;
    try {
      decoded = decodeURIComponent(decoded);
    } catch {
      break;
    }
    maxIterations--;
  }
  if (/^[a-zA-Z]:/.test(decoded)) return false;
  if (decoded[0] === "/" && /^\/[\w.@-]/.test(decoded)) return false;
  if (decoded[0] === "\\") return true;
  if (decoded.startsWith("//")) return true;
  try {
    const url = new URL(decoded, "http://n");
    if (url.username || url.password) return true;
    if (decoded.includes("@") && !url.pathname.includes("@") && !url.search.includes("@")) return true;
    if (url.origin !== "http://n") {
      if (url.protocol.toLowerCase() === "file:") return false;
      return true;
    }
    if (URL.canParse(decoded)) return true;
    return false;
  } catch {
    return true;
  }
}
function slash(path) {
  return path.replace(/\\/g, "/");
}
function fileExtension(path) {
  const ext = path.split(".").pop();
  return ext !== path ? `.${ext}` : "";
}
function stripRequestBase(pathname, base) {
  pathname = collapseDuplicateLeadingSlashes(pathname);
  const baseWithoutTrailingSlash = removeTrailingForwardSlash(base);
  if (pathname === baseWithoutTrailingSlash) return "/";
  if (pathname.startsWith(baseWithoutTrailingSlash + "/")) return pathname.slice(baseWithoutTrailingSlash.length);
  return pathname;
}
function hasFileExtension(path) {
  return WITH_FILE_EXT.test(path);
}
function log(opts, level2, label, message, newLine = true) {
  const logLevel = opts.level;
  const dest = opts.destination;
  const event = {
    label,
    level: level2,
    message,
    newLine
  };
  if (!isLogLevelEnabled(logLevel, level2)) return;
  dest.write(event);
}
function isLogLevelEnabled(configuredLogLevel, level2) {
  return levels[configuredLogLevel] <= levels[level2];
}
function info(opts, label, message, newLine = true) {
  return log(opts, "info", label, message, newLine);
}
function warn(opts, label, message, newLine = true) {
  return log(opts, "warn", label, message, newLine);
}
function error(opts, label, message, newLine = true) {
  return log(opts, "error", label, message, newLine);
}
function debug(...args) {
  if ("_astroGlobalDebug" in globalThis) globalThis._astroGlobalDebug(...args);
}
function getEventPrefix({ level: level2, label }) {
  const timestamp = `${dateTimeFormat.format(/* @__PURE__ */ new Date())}`;
  const prefix = [];
  if (level2 === "error" || level2 === "warn") {
    prefix.push(s.bold(timestamp));
    prefix.push(`[${level2.toUpperCase()}]`);
  } else prefix.push(timestamp);
  if (label) prefix.push(`[${label}]`);
  if (level2 === "error") return s.red(prefix.join(" "));
  if (level2 === "warn") return s.yellow(prefix.join(" "));
  if (prefix.length === 1) return s.dim(prefix[0]);
  return s.dim(prefix[0]) + " " + s.blue(prefix.splice(1).join(" "));
}
function astroToRuntimeLogger(logger) {
  return {
    info(msg) {
      logger.info(null, msg);
    },
    warn(msg) {
      logger.warn(null, msg);
    },
    error(msg) {
      logger.error(null, msg);
    }
  };
}
function matchesLevel(messageLevel, configuredLevel) {
  return levels[messageLevel] >= levels[configuredLevel];
}
function consoleLogDestination(config2 = {}) {
  const { level: level2 = "info" } = config2;
  return { write(event) {
    let dest = console.error;
    if (levels[event.level] < levels["error"]) dest = console.info;
    if (!matchesLevel(event.level, level2)) return;
    if (event.label === "SKIP_FORMAT") dest(event.message);
    else dest(getEventPrefix(event) + " " + event.message);
  } };
}
function createConsoleLogger({ level: level2 }) {
  return new AstroLogger({
    level: level2,
    destination: consoleLogDestination()
  });
}
function matchPattern(url, remotePattern) {
  return matchOrigin(url, remotePattern) && matchPathname(url, remotePattern.pathname, true);
}
function matchOrigin(url, pattern) {
  return matchProtocol(url, pattern.protocol) && matchHostname(url, pattern.hostname, true) && matchPort(url, pattern.port);
}
function matchPort(url, port) {
  return !port || port === (url.port || DEFAULT_PORTS[url.protocol.slice(0, -1).toLowerCase()]);
}
function matchProtocol(url, protocol) {
  const urlProtocol = url.protocol.slice(0, -1).toLowerCase();
  if (!protocol) return urlProtocol === "http" || urlProtocol === "https";
  return protocol.toLowerCase() === urlProtocol;
}
function matchHostname(url, hostname, allowWildcard = false) {
  if (!hostname) return true;
  else if (!allowWildcard || !hostname.startsWith("*")) return hostname === url.hostname;
  else if (hostname.startsWith("**.")) {
    const slicedHostname = hostname.slice(2);
    return slicedHostname !== url.hostname && url.hostname.endsWith(slicedHostname);
  } else if (hostname.startsWith("*.")) {
    const slicedHostname = hostname.slice(1);
    if (!url.hostname.endsWith(slicedHostname)) return false;
    const subdomainWithDot = url.hostname.slice(0, -(slicedHostname.length - 1));
    return subdomainWithDot.endsWith(".") && !subdomainWithDot.slice(0, -1).includes(".");
  }
  return false;
}
function matchPathname(url, pathname, allowWildcard = false) {
  if (!pathname) return true;
  else if (!allowWildcard || !pathname.endsWith("*")) return pathname === url.pathname;
  else if (pathname.endsWith("/**")) {
    const slicedPathname = pathname.slice(0, -2);
    return slicedPathname !== url.pathname && url.pathname.startsWith(slicedPathname);
  } else if (pathname.endsWith("/*")) {
    const slicedPathname = pathname.slice(0, -1);
    if (!url.pathname.startsWith(slicedPathname)) return false;
    return url.pathname.slice(slicedPathname.length).split("/").filter(Boolean).length === 1;
  }
  return false;
}
function isRemoteAllowed(src, { domains, remotePatterns }) {
  if (!URL.canParse(src)) return false;
  const url = new URL(src);
  if (![
    "http:",
    "https:",
    "data:"
  ].includes(url.protocol)) return false;
  return domains.some((domain2) => matchProtocol(url) && matchHostname(url, domain2)) || remotePatterns.some((remotePattern) => matchPattern(url, remotePattern));
}
function readUInt(input, bits, offset = 0, isBigEndian = false) {
  return methods[`readUInt${bits}${isBigEndian ? "BE" : "LE"}`](input, offset);
}
function readBox(input, offset) {
  if (input.length - offset < MIN_BOX_HEADER) return;
  const boxSize = readUInt32BE(input, offset);
  if (boxSize === 0) return {
    name: toUTF8String(input, offset + 4, offset + 8),
    offset,
    size: input.length - offset
  };
  if (boxSize === 1) return;
  if (boxSize < MIN_BOX_HEADER) return;
  if (input.length - offset < boxSize) return;
  return {
    name: toUTF8String(input, offset + 4, offset + 8),
    offset,
    size: boxSize
  };
}
function findBox(input, boxName, startOffset) {
  let offset = startOffset;
  while (offset < input.length) {
    const box = readBox(input, offset);
    if (!box) break;
    if (box.name === boxName) return box;
    if (box.size < MIN_BOX_HEADER) break;
    const nextOffset = offset + box.size;
    if (nextOffset <= offset) break;
    offset = nextOffset;
  }
}
function getSizeFromOffset(input, offset) {
  const value = input[offset];
  return value === 0 ? 256 : value;
}
function getImageSize$1(input, imageIndex) {
  const offset = SIZE_HEADER$1 + imageIndex * SIZE_IMAGE_ENTRY;
  return {
    height: getSizeFromOffset(input, offset + 1),
    width: getSizeFromOffset(input, offset)
  };
}
function detectType(input, start, end) {
  let hasAvif = false;
  let hasHeic = false;
  let hasHeif = false;
  for (let i2 = start; i2 <= end; i2 += 4) {
    const brand = toUTF8String(input, i2, i2 + 4);
    if (brand === "avif" || brand === "avis") hasAvif = true;
    else if (brand === "heic" || brand === "heix" || brand === "hevc" || brand === "hevx") hasHeic = true;
    else if (brand === "mif1" || brand === "msf1") hasHeif = true;
  }
  if (hasAvif) return "avif";
  if (hasHeic) return "heic";
  if (hasHeif) return "heif";
}
function readImageHeader(input, imageOffset) {
  const imageLengthOffset = imageOffset + ENTRY_LENGTH_OFFSET;
  return [toUTF8String(input, imageOffset, imageLengthOffset), readUInt32BE(input, imageLengthOffset)];
}
function getImageSize(type) {
  const size = ICON_TYPE_SIZE[type];
  return {
    width: size,
    height: size,
    type
  };
}
function isEXIF(input) {
  return toHexString(input, 2, 6) === EXIF_MARKER;
}
function extractSize(input, index) {
  return {
    height: readUInt16BE(input, index),
    width: readUInt16BE(input, index + 2)
  };
}
function extractOrientation(exifBlock, isBigEndian) {
  const idfDirectoryEntries = readUInt(exifBlock, 16, 14, isBigEndian);
  for (let directoryEntryNumber = 0; directoryEntryNumber < idfDirectoryEntries; directoryEntryNumber++) {
    const start = 16 + directoryEntryNumber * IDF_ENTRY_BYTES;
    const end = start + IDF_ENTRY_BYTES;
    if (start > exifBlock.length) return;
    const block = exifBlock.slice(start, end);
    if (readUInt(block, 16, 0, isBigEndian) === 274) {
      if (readUInt(block, 16, 2, isBigEndian) !== 3) return;
      if (readUInt(block, 32, 4, isBigEndian) !== 1) return;
      return readUInt(block, 16, 8, isBigEndian);
    }
  }
}
function validateExifBlock(input, index) {
  const exifBlock = input.slice(APP1_DATA_SIZE_BYTES, index);
  const byteAlign = toHexString(exifBlock, EXIF_HEADER_BYTES, 8);
  const isBigEndian = byteAlign === BIG_ENDIAN_BYTE_ALIGN;
  if (isBigEndian || byteAlign === LITTLE_ENDIAN_BYTE_ALIGN) return extractOrientation(exifBlock, isBigEndian);
}
function validateInput(input, index) {
  if (index > input.length) throw new TypeError("Corrupt JPG, exceeded buffer limits");
}
function calculateImageDimension(reader, isSmallImage) {
  if (isSmallImage) return 8 * (1 + reader.getBits(5));
  const extraBits = [
    9,
    13,
    18,
    30
  ][reader.getBits(2)];
  return 1 + reader.getBits(extraBits);
}
function calculateImageWidth(reader, isSmallImage, widthMode, height) {
  if (isSmallImage && widthMode === 0) return 8 * (1 + reader.getBits(5));
  if (widthMode === 0) return calculateImageDimension(reader, false);
  return Math.floor(height * [
    1,
    1.2,
    4 / 3,
    1.5,
    16 / 9,
    5 / 4,
    2
  ][widthMode - 1]);
}
function extractCodestream(input) {
  const jxlcBox = findBox(input, "jxlc", 0);
  if (jxlcBox && jxlcBox.size >= 8) return input.slice(jxlcBox.offset + 8, jxlcBox.offset + jxlcBox.size);
  const partialStreams = extractPartialStreams(input);
  if (partialStreams.length > 0) return concatenateCodestreams(partialStreams);
}
function extractPartialStreams(input) {
  const partialStreams = [];
  let offset = 0;
  while (offset < input.length) {
    const jxlpBox = findBox(input, "jxlp", offset);
    if (!jxlpBox) break;
    if (jxlpBox.size < 12) break;
    partialStreams.push(input.slice(jxlpBox.offset + 12, jxlpBox.offset + jxlpBox.size));
    const nextOffset = jxlpBox.offset + jxlpBox.size;
    if (nextOffset <= offset) break;
    offset = nextOffset;
  }
  return partialStreams;
}
function concatenateCodestreams(partialCodestreams) {
  const totalLength = partialCodestreams.reduce((acc, curr) => acc + curr.length, 0);
  const codestream = new Uint8Array(totalLength);
  let position = 0;
  for (const partial of partialCodestreams) {
    codestream.set(partial, position);
    position += partial.length;
  }
  return codestream;
}
function parseLength(len) {
  const m = unitsReg.exec(len);
  if (!m) return;
  return Math.round(Number(m[1]) * (units[m[2]] || 1));
}
function parseViewbox(viewbox) {
  const bounds = viewbox.split(" ");
  return {
    height: parseLength(bounds[3]),
    width: parseLength(bounds[2])
  };
}
function parseAttributes(root) {
  const width = extractorRegExps.width.exec(root);
  const height = extractorRegExps.height.exec(root);
  const viewbox = extractorRegExps.viewbox.exec(root);
  return {
    height: height && parseLength(height[2]),
    viewbox: viewbox && parseViewbox(viewbox[2]),
    width: width && parseLength(width[2])
  };
}
function calculateByDimensions(attrs) {
  return {
    height: attrs.height,
    width: attrs.width
  };
}
function calculateByViewbox(attrs, viewbox) {
  const ratio = viewbox.width / viewbox.height;
  if (attrs.width) return {
    height: Math.floor(attrs.width / ratio),
    width: attrs.width
  };
  if (attrs.height) return {
    height: attrs.height,
    width: Math.floor(attrs.height * ratio)
  };
  return {
    height: viewbox.height,
    width: viewbox.width
  };
}
function readIFD(input, { isBigEndian, isBigTiff }) {
  const ifdOffset = isBigTiff ? Number(readUInt64(input, 8, isBigEndian)) : readUInt(input, 32, 4, isBigEndian);
  const entryCountSize = isBigTiff ? CONSTANTS.COUNT_SIZE.BIG : CONSTANTS.COUNT_SIZE.STANDARD;
  return input.slice(ifdOffset + entryCountSize);
}
function readTagValue(input, type, offset, isBigEndian) {
  switch (type) {
    case CONSTANTS.TYPE.SHORT:
      return readUInt(input, 16, offset, isBigEndian);
    case CONSTANTS.TYPE.LONG:
      return readUInt(input, 32, offset, isBigEndian);
    case CONSTANTS.TYPE.LONG8: {
      const value = Number(readUInt64(input, offset, isBigEndian));
      if (value > Number.MAX_SAFE_INTEGER) throw new TypeError("Value too large");
      return value;
    }
    default:
      return 0;
  }
}
function nextTag(input, isBigTiff) {
  const entrySize = isBigTiff ? CONSTANTS.ENTRY_SIZE.BIG : CONSTANTS.ENTRY_SIZE.STANDARD;
  if (input.length > entrySize) return input.slice(entrySize);
}
function extractTags(input, { isBigEndian, isBigTiff }) {
  const tags = {};
  let temp = input;
  while (temp?.length) {
    const code = readUInt(temp, 16, 0, isBigEndian);
    const type = readUInt(temp, 16, 2, isBigEndian);
    const length = isBigTiff ? Number(readUInt64(temp, 4, isBigEndian)) : readUInt(temp, 32, 4, isBigEndian);
    if (code === 0) break;
    if (length === 1 && (type === CONSTANTS.TYPE.SHORT || type === CONSTANTS.TYPE.LONG || isBigTiff && type === CONSTANTS.TYPE.LONG8)) tags[code] = readTagValue(temp, type, isBigTiff ? 12 : 8, isBigEndian);
    temp = nextTag(temp, isBigTiff);
  }
  return tags;
}
function determineFormat(input) {
  const signature = toUTF8String(input, 0, 2);
  const version2 = readUInt(input, 16, 2, signature === "MM");
  return {
    isBigEndian: signature === "MM",
    isBigTiff: version2 === 43
  };
}
function validateBigTIFFHeader(input, isBigEndian) {
  const byteSize = readUInt(input, 16, 4, isBigEndian);
  const reserved = readUInt(input, 16, 6, isBigEndian);
  if (byteSize !== 8 || reserved !== 0) throw new TypeError("Invalid BigTIFF header");
}
function calculateExtended(input) {
  return {
    height: 1 + readUInt24LE(input, 7),
    width: 1 + readUInt24LE(input, 4)
  };
}
function calculateLossless(input) {
  return {
    height: 1 + ((input[4] & 15) << 10 | input[3] << 2 | (input[2] & 192) >> 6),
    width: 1 + ((input[2] & 63) << 8 | input[1])
  };
}
function calculateLossy(input) {
  return {
    height: readInt16LE(input, 8) & 16383,
    width: readInt16LE(input, 6) & 16383
  };
}
var e, t, n, r2, i, a, o, s, MANY_LEADING_SLASHES, MANY_SLASHES, MANY_TRAILING_SLASHES, INTERNAL_PREFIXES, JUST_SLASHES, WITH_FILE_EXT, dateTimeFormat, levels, AstroLogger, AstroIntegrationLogger, DEFAULT_PORTS, level, decoder2, toUTF8String, toHexString, getView, readInt16LE, readUInt16BE, readUInt16LE, readUInt24LE, readInt32LE, readUInt32BE, readUInt32LE, readUInt64, methods, MIN_BOX_HEADER, BMP, TYPE_ICON, SIZE_HEADER$1, SIZE_IMAGE_ENTRY, ICO, TYPE_CURSOR, CUR, DDS, gifRegexp, GIF, brandMap, HEIF, SIZE_HEADER, FILE_LENGTH_OFFSET, MIN_ENTRY_LENGTH, ENTRY_LENGTH_OFFSET, ICON_TYPE_SIZE, ICNS, J2C, JP2, EXIF_MARKER, APP1_DATA_SIZE_BYTES, EXIF_HEADER_BYTES, BIG_ENDIAN_BYTE_ALIGN, LITTLE_ENDIAN_BYTE_ALIGN, IDF_ENTRY_BYTES, JPG, BitReader, JXLStream, JXL, KTX, pngSignature, pngImageHeaderChunkName, pngFriedChunkName, PNG, PNMTypes, handlers, PNM, PSD, svgReg, extractorRegExps, INCH_CM, units, unitsReg, SVG, TGA, CONSTANTS, signatures, SsrRuntimeFontFileUrlResolver, imageConfig;
var init_astro_assets_B_OM_ycn = __esm({
  "dist/server/chunks/_astro_assets_B_OM-ycn.mjs"() {
    init_compiler_Deu7_a5X();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    e = globalThis.process || {};
    t = e.argv || [];
    n = e.env || {};
    r2 = !(n.NO_COLOR || t.includes(`--no-color`)) && (!!n.FORCE_COLOR || t.includes(`--color`) || e.platform === `win32` || (e.stdout || {}).isTTY && n.TERM !== `dumb` || !!n.CI);
    i = (e2, t2, n2 = e2) => (r3) => {
      let i2 = `` + r3, o2 = i2.indexOf(t2, e2.length);
      return ~o2 ? e2 + a(i2, t2, n2, o2) + t2 : e2 + i2 + t2;
    };
    a = (e2, t2, n2, r3) => {
      let i2 = ``, a2 = 0;
      do
        i2 += e2.substring(a2, r3) + n2, a2 = r3 + t2.length, r3 = e2.indexOf(t2, a2);
      while (~r3);
      return i2 + e2.substring(a2);
    };
    o = (e2 = r2) => {
      let t2 = e2 ? i : () => String;
      return {
        isColorSupported: e2,
        reset: t2(`\x1B[0m`, `\x1B[0m`),
        bold: t2(`\x1B[1m`, `\x1B[22m`, `\x1B[22m\x1B[1m`),
        dim: t2(`\x1B[2m`, `\x1B[22m`, `\x1B[22m\x1B[2m`),
        italic: t2(`\x1B[3m`, `\x1B[23m`),
        underline: t2(`\x1B[4m`, `\x1B[24m`),
        inverse: t2(`\x1B[7m`, `\x1B[27m`),
        hidden: t2(`\x1B[8m`, `\x1B[28m`),
        strikethrough: t2(`\x1B[9m`, `\x1B[29m`),
        black: t2(`\x1B[30m`, `\x1B[39m`),
        red: t2(`\x1B[31m`, `\x1B[39m`),
        green: t2(`\x1B[32m`, `\x1B[39m`),
        yellow: t2(`\x1B[33m`, `\x1B[39m`),
        blue: t2(`\x1B[34m`, `\x1B[39m`),
        magenta: t2(`\x1B[35m`, `\x1B[39m`),
        cyan: t2(`\x1B[36m`, `\x1B[39m`),
        white: t2(`\x1B[37m`, `\x1B[39m`),
        gray: t2(`\x1B[90m`, `\x1B[39m`),
        bgBlack: t2(`\x1B[40m`, `\x1B[49m`),
        bgRed: t2(`\x1B[41m`, `\x1B[49m`),
        bgGreen: t2(`\x1B[42m`, `\x1B[49m`),
        bgYellow: t2(`\x1B[43m`, `\x1B[49m`),
        bgBlue: t2(`\x1B[44m`, `\x1B[49m`),
        bgMagenta: t2(`\x1B[45m`, `\x1B[49m`),
        bgCyan: t2(`\x1B[46m`, `\x1B[49m`),
        bgWhite: t2(`\x1B[47m`, `\x1B[49m`),
        blackBright: t2(`\x1B[90m`, `\x1B[39m`),
        redBright: t2(`\x1B[91m`, `\x1B[39m`),
        greenBright: t2(`\x1B[92m`, `\x1B[39m`),
        yellowBright: t2(`\x1B[93m`, `\x1B[39m`),
        blueBright: t2(`\x1B[94m`, `\x1B[39m`),
        magentaBright: t2(`\x1B[95m`, `\x1B[39m`),
        cyanBright: t2(`\x1B[96m`, `\x1B[39m`),
        whiteBright: t2(`\x1B[97m`, `\x1B[39m`),
        bgBlackBright: t2(`\x1B[100m`, `\x1B[49m`),
        bgRedBright: t2(`\x1B[101m`, `\x1B[49m`),
        bgGreenBright: t2(`\x1B[102m`, `\x1B[49m`),
        bgYellowBright: t2(`\x1B[103m`, `\x1B[49m`),
        bgBlueBright: t2(`\x1B[104m`, `\x1B[49m`),
        bgMagentaBright: t2(`\x1B[105m`, `\x1B[49m`),
        bgCyanBright: t2(`\x1B[106m`, `\x1B[49m`),
        bgWhiteBright: t2(`\x1B[107m`, `\x1B[49m`)
      };
    };
    s = o();
    MANY_LEADING_SLASHES = /^\/{2,}/;
    MANY_SLASHES = /\/{2,}/g;
    MANY_TRAILING_SLASHES = /\/{2,}$/g;
    INTERNAL_PREFIXES = /* @__PURE__ */ new Set([
      "/_",
      "/@",
      "/.",
      "//"
    ]);
    JUST_SLASHES = /^\/{2,}$/;
    WITH_FILE_EXT = /\/[^/]+\.\w+$/;
    dateTimeFormat = new Intl.DateTimeFormat([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    });
    levels = {
      debug: 20,
      info: 30,
      warn: 40,
      error: 50,
      silent: 90
    };
    AstroLogger = class {
      options;
      constructor(options) {
        this.options = options;
      }
      info(label, message, newLine = true) {
        info(this.options, label, message, newLine);
      }
      warn(label, message, newLine = true) {
        warn(this.options, label, message, newLine);
      }
      error(label, message, newLine = true) {
        error(this.options, label, message, newLine);
      }
      debug(label, ...messages) {
        debug(label, ...messages);
      }
      level() {
        return this.options.level;
      }
      forkIntegrationLogger(label) {
        return new AstroIntegrationLogger(this.options, label);
      }
      setDestination(destination) {
        this.options.destination = destination;
      }
      /**
      * It calls the `close` function of the provided destination, if it exists.
      */
      close() {
        if (this.options.destination.close) this.options.destination.close();
      }
      /**
      * It calls the `flush` function of the provided destination, if it exists.
      */
      flush() {
        if (this.options.destination.flush) this.options.destination.flush();
      }
    };
    AstroIntegrationLogger = class AstroIntegrationLogger2 {
      options;
      label;
      constructor(logging, label) {
        this.options = logging;
        this.label = label;
      }
      /**
      * Creates a new logger instance with a new label, but the same log options.
      */
      fork(label) {
        return new AstroIntegrationLogger2(this.options, label);
      }
      info(message) {
        info(this.options, this.label, message);
      }
      warn(message) {
        warn(this.options, this.label, message);
      }
      error(message) {
        error(this.options, this.label, message);
      }
      debug(message) {
        debug(this.label, message);
      }
      /**
      * It calls the `flush` function of the provided destination, if it exists.
      */
      flush() {
        if (this.options.destination.flush) this.options.destination.flush();
      }
      /**
      * It calls the `close` function of the provided destination, if it exists.
      */
      close() {
        if (this.options.destination.close) this.options.destination.close();
      }
    };
    DEFAULT_PORTS = {
      http: "80",
      https: "443"
    };
    level = "info";
    decoder2 = new TextDecoder();
    toUTF8String = (input, start = 0, end = input.length) => decoder2.decode(input.slice(start, end));
    toHexString = (input, start = 0, end = input.length) => input.slice(start, end).reduce((memo, i2) => memo + `0${i2.toString(16)}`.slice(-2), "");
    getView = (input, offset) => new DataView(input.buffer, input.byteOffset + offset);
    readInt16LE = (input, offset = 0) => getView(input, offset).getInt16(0, true);
    readUInt16BE = (input, offset = 0) => getView(input, offset).getUint16(0, false);
    readUInt16LE = (input, offset = 0) => getView(input, offset).getUint16(0, true);
    readUInt24LE = (input, offset = 0) => {
      const view = getView(input, offset);
      return view.getUint16(0, true) + (view.getUint8(2) << 16);
    };
    readInt32LE = (input, offset = 0) => getView(input, offset).getInt32(0, true);
    readUInt32BE = (input, offset = 0) => getView(input, offset).getUint32(0, false);
    readUInt32LE = (input, offset = 0) => getView(input, offset).getUint32(0, true);
    readUInt64 = (input, offset, isBigEndian) => getView(input, offset).getBigUint64(0, !isBigEndian);
    methods = {
      readUInt16BE,
      readUInt16LE,
      readUInt32BE,
      readUInt32LE
    };
    MIN_BOX_HEADER = 8;
    BMP = {
      validate: (input) => toUTF8String(input, 0, 2) === "BM",
      calculate: (input) => ({
        height: Math.abs(readInt32LE(input, 22)),
        width: readUInt32LE(input, 18)
      })
    };
    TYPE_ICON = 1;
    SIZE_HEADER$1 = 6;
    SIZE_IMAGE_ENTRY = 16;
    ICO = {
      validate(input) {
        const reserved = readUInt16LE(input, 0);
        const imageCount = readUInt16LE(input, 4);
        if (reserved !== 0 || imageCount === 0) return false;
        return readUInt16LE(input, 2) === TYPE_ICON;
      },
      calculate(input) {
        const nbImages = readUInt16LE(input, 4);
        const imageSize = getImageSize$1(input, 0);
        if (nbImages === 1) return imageSize;
        const images = [];
        for (let imageIndex = 0; imageIndex < nbImages; imageIndex += 1) images.push(getImageSize$1(input, imageIndex));
        return {
          width: imageSize.width,
          height: imageSize.height,
          images
        };
      }
    };
    TYPE_CURSOR = 2;
    CUR = {
      validate(input) {
        const reserved = readUInt16LE(input, 0);
        const imageCount = readUInt16LE(input, 4);
        if (reserved !== 0 || imageCount === 0) return false;
        return readUInt16LE(input, 2) === TYPE_CURSOR;
      },
      calculate: (input) => ICO.calculate(input)
    };
    DDS = {
      validate: (input) => readUInt32LE(input, 0) === 542327876,
      calculate: (input) => ({
        height: readUInt32LE(input, 12),
        width: readUInt32LE(input, 16)
      })
    };
    gifRegexp = /^GIF8[79]a/;
    GIF = {
      validate: (input) => gifRegexp.test(toUTF8String(input, 0, 6)),
      calculate: (input) => ({
        height: readUInt16LE(input, 8),
        width: readUInt16LE(input, 6)
      })
    };
    brandMap = {
      avif: "avif",
      avis: "avif",
      mif1: "heif",
      msf1: "heif",
      heic: "heic",
      heix: "heic",
      hevc: "heic",
      hevx: "heic"
    };
    HEIF = {
      validate(input) {
        if (toUTF8String(input, 4, 8) !== "ftyp") return false;
        const ftypBox = findBox(input, "ftyp", 0);
        if (!ftypBox) return false;
        return toUTF8String(input, ftypBox.offset + 8, ftypBox.offset + 12) in brandMap;
      },
      calculate(input) {
        const metaBox = findBox(input, "meta", 0);
        const iprpBox = metaBox && findBox(input, "iprp", metaBox.offset + 12);
        const ipcoBox = iprpBox && findBox(input, "ipco", iprpBox.offset + 8);
        if (!ipcoBox) throw new TypeError("Invalid HEIF, no ipco box found");
        const type = detectType(input, 8, metaBox.offset);
        const images = [];
        let currentOffset = ipcoBox.offset + 8;
        const ipcoEnd = ipcoBox.offset + ipcoBox.size;
        while (currentOffset < ipcoEnd) {
          const ispeBox = findBox(input, "ispe", currentOffset);
          if (!ispeBox) break;
          if (ispeBox.size < 8) break;
          if (ispeBox.offset + ispeBox.size > ipcoEnd) break;
          const rawWidth = readUInt32BE(input, ispeBox.offset + 12);
          const rawHeight = readUInt32BE(input, ispeBox.offset + 16);
          const clapBox = findBox(input, "clap", currentOffset);
          let width = rawWidth;
          let height = rawHeight;
          if (clapBox && clapBox.offset < ipcoEnd && clapBox.size >= 8) width = rawWidth - readUInt32BE(input, clapBox.offset + 12);
          images.push({
            height,
            width
          });
          const nextOffset = ispeBox.offset + ispeBox.size;
          if (nextOffset <= currentOffset) break;
          currentOffset = nextOffset;
        }
        if (images.length === 0) throw new TypeError("Invalid HEIF, no sizes found");
        return {
          width: images[0].width,
          height: images[0].height,
          type,
          ...images.length > 1 ? { images } : {}
        };
      }
    };
    SIZE_HEADER = 8;
    FILE_LENGTH_OFFSET = 4;
    MIN_ENTRY_LENGTH = 8;
    ENTRY_LENGTH_OFFSET = 4;
    ICON_TYPE_SIZE = {
      ICON: 32,
      "ICN#": 32,
      "icm#": 16,
      icm4: 16,
      icm8: 16,
      "ics#": 16,
      ics4: 16,
      ics8: 16,
      is32: 16,
      s8mk: 16,
      icp4: 16,
      icl4: 32,
      icl8: 32,
      il32: 32,
      l8mk: 32,
      icp5: 32,
      ic11: 32,
      ich4: 48,
      ich8: 48,
      ih32: 48,
      h8mk: 48,
      icp6: 64,
      ic12: 32,
      it32: 128,
      t8mk: 128,
      ic07: 128,
      ic08: 256,
      ic13: 256,
      ic09: 512,
      ic14: 512,
      ic10: 1024
    };
    ICNS = {
      validate: (input) => toUTF8String(input, 0, 4) === "icns",
      calculate(input) {
        const inputLength = input.length;
        const fileLength = readUInt32BE(input, FILE_LENGTH_OFFSET);
        let imageOffset = SIZE_HEADER;
        const images = [];
        while (imageOffset < fileLength && imageOffset < inputLength) {
          if (inputLength - imageOffset < MIN_ENTRY_LENGTH) break;
          const imageHeader = readImageHeader(input, imageOffset);
          const entryLength = imageHeader[1];
          if (entryLength < MIN_ENTRY_LENGTH) break;
          const imageSize = getImageSize(imageHeader[0]);
          if (imageSize.width && imageSize.height) images.push(imageSize);
          const nextOffset = imageOffset + entryLength;
          if (nextOffset <= imageOffset) break;
          imageOffset = nextOffset;
        }
        if (images.length === 0) throw new TypeError("Invalid ICNS, no sizes found");
        return {
          width: images[0].width,
          height: images[0].height,
          ...images.length > 1 ? { images } : {}
        };
      }
    };
    J2C = {
      validate: (input) => readUInt32BE(input, 0) === 4283432785,
      calculate: (input) => ({
        height: readUInt32BE(input, 12),
        width: readUInt32BE(input, 8)
      })
    };
    JP2 = {
      validate(input) {
        if (toUTF8String(input, 4, 8) !== "jP  ") return false;
        const ftypBox = findBox(input, "ftyp", 0);
        if (!ftypBox) return false;
        return toUTF8String(input, ftypBox.offset + 8, ftypBox.offset + 12) === "jp2 ";
      },
      calculate(input) {
        const jp2hBox = findBox(input, "jp2h", 0);
        const ihdrBox = jp2hBox && jp2hBox.size >= 8 && findBox(input, "ihdr", jp2hBox.offset + 8);
        if (ihdrBox && ihdrBox.size >= 8) return {
          height: readUInt32BE(input, ihdrBox.offset + 8),
          width: readUInt32BE(input, ihdrBox.offset + 12)
        };
        throw new TypeError("Unsupported JPEG 2000 format");
      }
    };
    EXIF_MARKER = "45786966";
    APP1_DATA_SIZE_BYTES = 2;
    EXIF_HEADER_BYTES = 6;
    BIG_ENDIAN_BYTE_ALIGN = "4d4d";
    LITTLE_ENDIAN_BYTE_ALIGN = "4949";
    IDF_ENTRY_BYTES = 12;
    JPG = {
      validate: (input) => toHexString(input, 0, 2) === "ffd8",
      calculate(_input) {
        let input = _input.slice(4);
        let orientation;
        let next;
        while (input.length) {
          const i2 = readUInt16BE(input, 0);
          validateInput(input, i2);
          if (input[i2] !== 255) {
            input = input.slice(1);
            continue;
          }
          if (isEXIF(input)) orientation = validateExifBlock(input, i2);
          next = input[i2 + 1];
          if (next === 192 || next === 193 || next === 194) {
            const size = extractSize(input, i2 + 5);
            if (!orientation) return size;
            return {
              height: size.height,
              orientation,
              width: size.width
            };
          }
          input = input.slice(i2 + 2);
        }
        throw new TypeError("Invalid JPG, no size found");
      }
    };
    BitReader = class {
      byteOffset = 2;
      bitOffset = 0;
      input;
      endianness;
      constructor(input, endianness) {
        this.input = input;
        this.endianness = endianness;
      }
      /** Reads a specified number of bits, and move the offset */
      getBits(length = 1) {
        let result = 0;
        let bitsRead = 0;
        while (bitsRead < length) {
          if (this.byteOffset >= this.input.length) throw new Error("Reached end of input");
          const currentByte = this.input[this.byteOffset];
          const bitsLeft = 8 - this.bitOffset;
          const bitsToRead = Math.min(length - bitsRead, bitsLeft);
          if (this.endianness === "little-endian") {
            const mask = (1 << bitsToRead) - 1;
            const bits = currentByte >> this.bitOffset & mask;
            result |= bits << bitsRead;
          } else {
            const bits = (currentByte & (1 << bitsToRead) - 1 << 8 - this.bitOffset - bitsToRead) >> 8 - this.bitOffset - bitsToRead;
            result = result << bitsToRead | bits;
          }
          bitsRead += bitsToRead;
          this.bitOffset += bitsToRead;
          if (this.bitOffset === 8) {
            this.byteOffset++;
            this.bitOffset = 0;
          }
        }
        return result;
      }
    };
    JXLStream = {
      validate: (input) => {
        return toHexString(input, 0, 2) === "ff0a";
      },
      calculate(input) {
        const reader = new BitReader(input, "little-endian");
        const isSmallImage = reader.getBits(1) === 1;
        const height = calculateImageDimension(reader, isSmallImage);
        return {
          width: calculateImageWidth(reader, isSmallImage, reader.getBits(3), height),
          height
        };
      }
    };
    JXL = {
      validate: (input) => {
        if (toUTF8String(input, 4, 8) !== "JXL ") return false;
        const ftypBox = findBox(input, "ftyp", 0);
        if (!ftypBox) return false;
        return toUTF8String(input, ftypBox.offset + 8, ftypBox.offset + 12) === "jxl ";
      },
      calculate(input) {
        const codestream = extractCodestream(input);
        if (codestream) return JXLStream.calculate(codestream);
        throw new Error("No codestream found in JXL container");
      }
    };
    KTX = {
      validate: (input) => {
        const signature = toUTF8String(input, 1, 7);
        return ["KTX 11", "KTX 20"].includes(signature);
      },
      calculate: (input) => {
        const type = input[5] === 49 ? "ktx" : "ktx2";
        const offset = type === "ktx" ? 36 : 20;
        return {
          height: readUInt32LE(input, offset + 4),
          width: readUInt32LE(input, offset),
          type
        };
      }
    };
    pngSignature = "PNG\r\n\n";
    pngImageHeaderChunkName = "IHDR";
    pngFriedChunkName = "CgBI";
    PNG = {
      validate(input) {
        if (pngSignature === toUTF8String(input, 1, 8)) {
          let chunkName = toUTF8String(input, 12, 16);
          if (chunkName === pngFriedChunkName) chunkName = toUTF8String(input, 28, 32);
          if (chunkName !== pngImageHeaderChunkName) throw new TypeError("Invalid PNG");
          return true;
        }
        return false;
      },
      calculate(input) {
        if (toUTF8String(input, 12, 16) === pngFriedChunkName) return {
          height: readUInt32BE(input, 36),
          width: readUInt32BE(input, 32)
        };
        return {
          height: readUInt32BE(input, 20),
          width: readUInt32BE(input, 16)
        };
      }
    };
    PNMTypes = {
      P1: "pbm/ascii",
      P2: "pgm/ascii",
      P3: "ppm/ascii",
      P4: "pbm",
      P5: "pgm",
      P6: "ppm",
      P7: "pam",
      PF: "pfm"
    };
    handlers = {
      default: (lines) => {
        let dimensions = [];
        while (lines.length > 0) {
          const line = lines.shift();
          if (line[0] === "#") continue;
          dimensions = line.split(" ");
          break;
        }
        if (dimensions.length === 2) return {
          height: Number.parseInt(dimensions[1], 10),
          width: Number.parseInt(dimensions[0], 10)
        };
        throw new TypeError("Invalid PNM");
      },
      pam: (lines) => {
        const size = {};
        while (lines.length > 0) {
          const line = lines.shift();
          if (line.length > 16 || line.charCodeAt(0) > 128) continue;
          const [key, value] = line.split(" ");
          if (key && value) size[key.toLowerCase()] = Number.parseInt(value, 10);
          if (size.height && size.width) break;
        }
        if (size.height && size.width) return {
          height: size.height,
          width: size.width
        };
        throw new TypeError("Invalid PAM");
      }
    };
    PNM = {
      validate: (input) => toUTF8String(input, 0, 2) in PNMTypes,
      calculate(input) {
        const type = PNMTypes[toUTF8String(input, 0, 2)];
        const lines = toUTF8String(input, 3).split(/[\r\n]+/);
        return (handlers[type] || handlers.default)(lines);
      }
    };
    PSD = {
      validate: (input) => toUTF8String(input, 0, 4) === "8BPS",
      calculate: (input) => ({
        height: readUInt32BE(input, 14),
        width: readUInt32BE(input, 18)
      })
    };
    svgReg = /<svg\s([^>"']|"[^"]*"|'[^']*')*>/;
    extractorRegExps = {
      height: /\sheight=(['"])([^%]+?)\1/,
      root: svgReg,
      viewbox: /\sviewBox=(['"])(.+?)\1/i,
      width: /\swidth=(['"])([^%]+?)\1/
    };
    INCH_CM = 2.54;
    units = {
      in: 96,
      cm: 96 / INCH_CM,
      em: 16,
      ex: 8,
      m: 96 / INCH_CM * 100,
      mm: 96 / INCH_CM / 10,
      pc: 96 / 72 / 12,
      pt: 96 / 72,
      px: 1
    };
    unitsReg = new RegExp(`^([0-9.]+(?:e\\d+)?)(${Object.keys(units).join("|")})?$`);
    SVG = {
      validate: (input) => svgReg.test(toUTF8String(input, 0, 1e3)),
      calculate(input) {
        const root = extractorRegExps.root.exec(toUTF8String(input));
        if (root) {
          const attrs = parseAttributes(root[0]);
          if (attrs.width != null && attrs.height != null) return calculateByDimensions(attrs);
          if (attrs.viewbox) return calculateByViewbox(attrs, attrs.viewbox);
        }
        throw new TypeError("Invalid SVG");
      }
    };
    TGA = {
      validate(input) {
        return readUInt16LE(input, 0) === 0 && readUInt16LE(input, 4) === 0;
      },
      calculate(input) {
        return {
          height: readUInt16LE(input, 14),
          width: readUInt16LE(input, 12)
        };
      }
    };
    CONSTANTS = {
      TAG: {
        WIDTH: 256,
        HEIGHT: 257,
        COMPRESSION: 259
      },
      TYPE: {
        SHORT: 3,
        LONG: 4,
        LONG8: 16
      },
      ENTRY_SIZE: {
        STANDARD: 12,
        BIG: 20
      },
      COUNT_SIZE: {
        STANDARD: 2,
        BIG: 8
      }
    };
    signatures = /* @__PURE__ */ new Set([
      "49492a00",
      "4d4d002a",
      "49492b00",
      "4d4d002b"
    ]);
    Array.from((/* @__PURE__ */ new Map([
      ["bmp", BMP],
      ["cur", CUR],
      ["dds", DDS],
      ["gif", GIF],
      ["heif", HEIF],
      ["icns", ICNS],
      ["ico", ICO],
      ["j2c", J2C],
      ["jp2", JP2],
      ["jpg", JPG],
      ["jxl", JXL],
      ["jxl-stream", JXLStream],
      ["ktx", KTX],
      ["png", PNG],
      ["pnm", PNM],
      ["psd", PSD],
      ["svg", SVG],
      ["tga", TGA],
      ["tiff", {
        validate: (input) => {
          const signature = toHexString(input, 0, 4);
          return signatures.has(signature);
        },
        calculate(input) {
          const format = determineFormat(input);
          if (format.isBigTiff) validateBigTIFFHeader(input, format.isBigEndian);
          const tags = extractTags(readIFD(input, format), format);
          const info3 = {
            height: tags[CONSTANTS.TAG.HEIGHT],
            width: tags[CONSTANTS.TAG.WIDTH],
            type: format.isBigTiff ? "bigtiff" : "tiff"
          };
          if (tags[CONSTANTS.TAG.COMPRESSION]) info3.compression = tags[CONSTANTS.TAG.COMPRESSION];
          if (!info3.width || !info3.height) throw new TypeError("Invalid Tiff. Missing tags");
          return info3;
        }
      }],
      ["webp", {
        validate(input) {
          const riffHeader = "RIFF" === toUTF8String(input, 0, 4);
          const webpHeader = "WEBP" === toUTF8String(input, 8, 12);
          const vp8Header = "VP8" === toUTF8String(input, 12, 15);
          return riffHeader && webpHeader && vp8Header;
        },
        calculate(_input) {
          const chunkHeader = toUTF8String(_input, 12, 16);
          const input = _input.slice(20, 30);
          if (chunkHeader === "VP8X") {
            const extendedHeader = input[0];
            const validStart = (extendedHeader & 192) === 0;
            const validEnd = (extendedHeader & 1) === 0;
            if (validStart && validEnd) return calculateExtended(input);
            throw new TypeError("Invalid WebP");
          }
          if (chunkHeader === "VP8 " && input[0] !== 47) return calculateLossy(input);
          const signature = toHexString(input, 3, 6);
          if (chunkHeader === "VP8L" && signature !== "9d012a") return calculateLossless(input);
          throw new TypeError("Invalid WebP");
        }
      }]
    ])).keys());
    Function.prototype.toString.call(Object);
    new TextEncoder();
    createAstro("https://sosaltoaraguaia.com.br");
    createAstro("https://sosaltoaraguaia.com.br");
    createAstro("https://sosaltoaraguaia.com.br");
    SsrRuntimeFontFileUrlResolver = class {
      #urls;
      constructor({ urls }) {
        this.#urls = urls;
      }
      resolve(url, requestUrl) {
        if (!this.#urls.has(url)) return null;
        if (!url.startsWith("/")) return url;
        if (!requestUrl) throw new AstroError(MissingGetFontFileRequestUrl);
        return `${requestUrl.origin}${url}`;
      }
    };
    new SsrRuntimeFontFileUrlResolver({ urls: /* @__PURE__ */ new Set(null) });
    createConsoleLogger({ level });
    imageConfig = {
      "endpoint": {
        "route": "/_image/",
        "entrypoint": "@astrojs/cloudflare/image-passthrough-endpoint"
      },
      "service": {
        "entrypoint": "astro/assets/services/noop",
        "config": {}
      },
      "dangerouslyProcessSVG": false,
      "domains": [],
      "remotePatterns": [],
      "responsiveStyles": false
    };
    Object.defineProperties(imageConfig, {
      assetQueryParams: {
        value: void 0,
        enumerable: false,
        configurable: true
      },
      staticImageConfig: {
        value: {
          "base": "/",
          "assetsDir": "_astro"
        },
        enumerable: false,
        configurable: true
      }
    });
  }
});

// dist/server/chunks/rolldown-runtime_DXqygftL.mjs
var __defProp2, __exportAll;
var init_rolldown_runtime_DXqygftL = __esm({
  "dist/server/chunks/rolldown-runtime_DXqygftL.mjs"() {
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    __defProp2 = Object.defineProperty;
    __exportAll = (all, flags) => {
      let target = Object.setPrototypeOf({}, null);
      for (var name in all) __defProp2(target, name, {
        get: all[name],
        enumerable: true
      });
      if (!(flags & 1)) __defProp2(target, Symbol.toStringTag, { value: "Module" });
      return flags & 2 ? target : Object.preventExtensions(target);
    };
  }
});

// dist/server/chunks/image-passthrough-endpoint_DT-VruCw.mjs
var image_passthrough_endpoint_DT_VruCw_exports = {};
__export(image_passthrough_endpoint_DT_VruCw_exports, {
  page: () => page
});
import { env } from "cloudflare:workers";
async function fetchWithRedirects(options) {
  const { url, headers, imageConfig: imageConfig2, fetchFn = globalThis.fetch, redirectLimit = 10, onMaxRedirectsExceeded = (_u) => /* @__PURE__ */ new Error("Maximum redirect depth exceeded"), onMissingLocationHeader = (_s, _u) => /* @__PURE__ */ new Error(`Redirect response ${_s} missing Location header`), onDisallowedRedirect = (_current, _target) => /* @__PURE__ */ new Error(`The image at ${_current} redirected to ${_target}, which is not an allowed remote location.`) } = options;
  if (redirectLimit <= 0) throw onMaxRedirectsExceeded(typeof url === "string" ? url : url.toString());
  const urlString = typeof url === "string" ? url : url.toString();
  const res = await fetchFn(new Request(url, { headers }), { redirect: "manual" });
  if ([
    301,
    302,
    303,
    307,
    308
  ].includes(res.status)) {
    const location = res.headers.get("Location");
    if (!location) throw onMissingLocationHeader(res.status, urlString);
    const redirectUrl = new URL(location, urlString).toString();
    if (!isRemoteAllowed(redirectUrl, {
      domains: imageConfig2.domains ?? [],
      remotePatterns: imageConfig2.remotePatterns ?? []
    })) throw onDisallowedRedirect(urlString, redirectUrl);
    return fetchWithRedirects({
      url: redirectUrl,
      headers,
      imageConfig: imageConfig2,
      fetchFn,
      redirectLimit: redirectLimit - 1,
      onMaxRedirectsExceeded,
      onMissingLocationHeader,
      onDisallowedRedirect
    });
  }
  return res;
}
function matchesIfNoneMatch(value, etag) {
  if (value === null) return false;
  if (value.trim() === "*") return true;
  if (!etag) return false;
  const current = etag.replace(/^W\//, "");
  const tag = /(?:W\/)?"[\x21\x23-\x7e\x80-\xff]*"/y;
  let position = 0;
  let matches = false;
  while (position < value.length) {
    while (position < value.length && /[\t ,]/.test(value[position])) position++;
    if (position === value.length) break;
    tag.lastIndex = position;
    const match = tag.exec(value);
    if (!match) return false;
    matches ||= match[0].replace(/^W\//, "") === current;
    position = tag.lastIndex;
    while (position < value.length && /[\t ]/.test(value[position])) position++;
    if (position < value.length && value[position++] !== ",") return false;
  }
  return matches;
}
var image_passthrough_endpoint_exports, GET, page;
var init_image_passthrough_endpoint_DT_VruCw = __esm({
  "dist/server/chunks/image-passthrough-endpoint_DT-VruCw.mjs"() {
    init_rolldown_runtime_DXqygftL();
    init_astro_assets_B_OM_ycn();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    image_passthrough_endpoint_exports = /* @__PURE__ */ __exportAll({
      GET: () => GET,
      prerender: () => false
    });
    GET = async ({ request }) => {
      try {
        const url = new URL(request.url);
        const href = url.searchParams.get("href");
        if (!href) return new Response("Bad Request", { status: 400 });
        const isRemote = isRemotePath(href);
        let response;
        if (isRemote) {
          if (!isRemoteAllowed(href, imageConfig)) return new Response("Forbidden", { status: 403 });
          response = await fetchWithRedirects({
            url: href,
            imageConfig
          });
        } else {
          const sourceUrl = new URL(href, url.origin);
          if (sourceUrl.origin !== url.origin) return new Response("Forbidden", { status: 403 });
          response = await env.ASSETS.fetch(sourceUrl);
        }
        if (response.status >= 300 && response.status < 400) return new Response("Not Found", { status: 404 });
        if (!response.ok) return new Response("Not Found", { status: 404 });
        const contentType = response.headers.get("Content-Type") ?? "";
        if (!contentType.startsWith("image/")) return new Response("Forbidden", { status: 403 });
        const headers = new Headers();
        headers.set("Content-Type", contentType);
        headers.set("Cache-Control", "public, max-age=31536000");
        headers.set("Date", (/* @__PURE__ */ new Date()).toUTCString());
        const etag = response.headers.get("ETag");
        if (etag) headers.set("ETag", etag);
        if (matchesIfNoneMatch(request.headers.get("If-None-Match"), etag)) {
          await response.body?.cancel();
          return new Response(null, {
            status: 304,
            headers
          });
        }
        return new Response(response.body, {
          status: 200,
          headers
        });
      } catch (_err) {
        return new Response("Internal Server Error", { status: 500 });
      }
    };
    page = () => image_passthrough_endpoint_exports;
  }
});

// dist/server/chunks/astro-component_BSqb3B1p.mjs
function baseCreateComponent(cb, moduleId, propagation) {
  const name = moduleId?.split("/").pop()?.replace(".astro", "") ?? "";
  const fn = function(result, props, slots) {
    if (arguments.length !== 3 || !result || typeof result !== "object") throw new AstroError({
      ...InvalidComponentArgs,
      message: InvalidComponentArgs.message(name)
    });
    return cb(result, props, slots);
  };
  Object.defineProperty(fn, "name", {
    value: name,
    writable: false
  });
  fn.isAstroComponentFactory = true;
  fn.moduleId = moduleId;
  fn.propagation = propagation;
  return fn;
}
function createComponentWithOptions(opts) {
  return baseCreateComponent(opts.factory, opts.moduleId, opts.propagation);
}
function createComponent(arg1, moduleId, propagation) {
  if (typeof arg1 === "function") return baseCreateComponent(arg1, moduleId, propagation);
  else return createComponentWithOptions(arg1);
}
var init_astro_component_BSqb3B1p = __esm({
  "dist/server/chunks/astro-component_BSqb3B1p.mjs"() {
    init_compiler_Deu7_a5X();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
  }
});

// dist/server/chunks/script_BFJ2YEZS.mjs
async function renderScript(result, id) {
  const inlined = result.inlinedScripts.get(id);
  let content = "";
  if (inlined != null) {
    if (inlined) content = `<script type="module">${inlined}</script>`;
  } else {
    const resolved = await result.resolve(id);
    content = `<script type="module" src="${result.userAssetsBase ? (result.base === "/" ? "" : result.base) + result.userAssetsBase : ""}${resolved}"></script>`;
  }
  return createRenderInstruction({
    type: "script",
    id,
    content
  });
}
var init_script_BFJ2YEZS = __esm({
  "dist/server/chunks/script_BFJ2YEZS.mjs"() {
    init_compiler_Deu7_a5X();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
  }
});

// dist/server/chunks/AdminLayout_COnStrNg.mjs
var $$AdminLayout;
var init_AdminLayout_COnStrNg = __esm({
  "dist/server/chunks/AdminLayout_COnStrNg.mjs"() {
    init_compiler_Deu7_a5X();
    init_astro_component_BSqb3B1p();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    createAstro("https://sosaltoaraguaia.com.br");
    $$AdminLayout = createComponent(($$result, $$props, $$slots) => {
      const Astro = $$result.createAstro($$props, $$slots);
      Astro.self = $$AdminLayout;
      const { title: title2, user } = Astro.props;
      return renderTemplate`<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title2} | Painel SOS Alto Araguaia</title>${renderHead($$result)}</head><body><header class="top"><b>SOS Alto Araguaia — Painel</b>${user && renderTemplate`${renderComponent($$result, "Fragment", Fragment, {}, { "default": ($$result2) => renderTemplate`<nav><a href="/admin/">Matérias</a><a href="/admin/posts/new/">Nova matéria</a><a href="/admin/categorias/">Editorias</a><a href="/admin/paginas/">Páginas</a><a href="/admin/arquivos/">File Manager</a><a href="/admin/banners/">Banners</a><a href="/admin/usuarios/">Usuários e acessos</a><a href="/" target="_blank" rel="noopener">Ver o portal ↗</a></nav><form method="post" action="/admin/logout/"><input type="hidden" name="_csrf"${addAttribute(user.csrf_token, "value")}><button class="btn ghost" type="submit">Sair (${user.name})</button></form>` })}`}</header><main class="wrap">${renderSlot($$result, $$slots["default"])}</main></body></html>`;
    }, "/src/layouts/AdminLayout.astro", void 0);
  }
});

// dist/server/chunks/db_eeLYNOGp.mjs
function fmtDate(iso) {
  return (/* @__PURE__ */ new Date(iso + "T12:00:00")).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}
async function getEnv() {
  try {
    return (await import("cloudflare:workers")).env ?? {};
  } catch {
    return {};
  }
}
async function getDb() {
  return (await getEnv()).DB ?? null;
}
function youtubeThumb(id) {
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : void 0;
}
function coverOf(p) {
  return p.cover ?? p.image ?? youtubeThumb(p.youtube);
}
function youtubeIdFrom(text) {
  const m = String(text || "").match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/);
  return m ? m[1] : "";
}
function rowToPost(r3) {
  return {
    id: r3.id,
    slug: r3.slug,
    title: r3.title,
    date: (r3.published_at || r3.created_at || "").slice(0, 10),
    category: r3.category_name || "Mat\xE9rias",
    excerpt: r3.excerpt || "",
    image: r3.cover_url || void 0,
    youtube: r3.youtube_id || void 0,
    audio: r3.audio_url || void 0,
    destaque: !!r3.destaque,
    destaqueOrder: r3.destaque_order ?? 0,
    bodyHtml: r3.body_html || "",
    author: r3.author || "",
    source: r3.source || "",
    tags: r3.tags || "",
    seoTitle: r3.seo_title || "",
    seoDescription: r3.seo_description || "",
    coverCaption: r3.cover_caption || "",
    coverCredit: r3.cover_credit || "",
    relatedSlugs: r3.related_slugs || "",
    status: r3.status
  };
}
async function listPosts(opts = {}) {
  const db = await getDb();
  if (db) try {
    const where = [LIVE];
    const binds = [];
    if (opts.categorySlug) {
      where.push("c.slug=?");
      binds.push(opts.categorySlug);
    }
    if (opts.destaque) where.push("p.destaque=1");
    if (opts.q) {
      where.push("(p.title LIKE ? OR p.excerpt LIKE ? OR p.body_html LIKE ? OR p.tags LIKE ?)");
      const like = `%${opts.q}%`;
      binds.push(like, like, like, like);
    }
    const order = opts.destaque ? "p.destaque_order ASC, p.published_at DESC" : "p.published_at DESC, p.id DESC";
    const totalRow = await db.prepare(`SELECT COUNT(*) n FROM posts p LEFT JOIN categories c ON c.id=p.category_id WHERE ${where.join(" AND ")}`).bind(...binds).first();
    const { results } = await db.prepare(`${POST_SQL} WHERE ${where.join(" AND ")} ORDER BY ${order} LIMIT ? OFFSET ?`).bind(...binds, opts.limit ?? 30, opts.offset ?? 0).all();
    if ((totalRow?.n ?? 0) > 0 || opts.q) return {
      posts: (results || []).map(rowToPost),
      total: totalRow?.n ?? 0,
      fromDb: true
    };
  } catch {
  }
  let posts = sampleAll;
  const catName = categories.find((c) => c.slug === opts.categorySlug)?.name;
  if (catName) posts = posts.filter((p) => p.category === catName);
  if (opts.destaque) posts = posts.filter((p) => p.destaque);
  if (opts.q) {
    const q = opts.q.toLowerCase();
    posts = posts.filter((p) => `${p.title} ${p.excerpt}`.toLowerCase().includes(q));
  }
  const total = posts.length;
  return {
    posts: posts.slice(opts.offset ?? 0, (opts.offset ?? 0) + (opts.limit ?? 30)),
    total,
    fromDb: false
  };
}
async function getPost(slug) {
  const db = await getDb();
  if (db) try {
    const r3 = await db.prepare(`${POST_SQL} WHERE p.slug=? AND ${LIVE}`).bind(slug).first();
    if (r3) return rowToPost(r3);
  } catch {
  }
  return sampleAll.find((p) => p.slug === slug) ?? null;
}
async function getPage(slug) {
  const db = await getDb();
  if (!db) return null;
  try {
    return await db.prepare(`SELECT * FROM pages WHERE slug=? AND status='published'`).bind(slug).first();
  } catch {
    return null;
  }
}
async function listCategories() {
  const db = await getDb();
  if (db) try {
    const { results } = await db.prepare(`SELECT c.*, (SELECT COUNT(*) FROM posts p WHERE p.category_id=c.id AND ${LIVE.replaceAll("p.", "p.")}) AS live_count
         FROM categories c ORDER BY c.sort_order, c.name`).all();
    if (results?.length) return results.map((c) => ({
      ...c,
      count: Math.max(c.legacy_count || 0, c.live_count || 0)
    }));
  } catch {
  }
  return categories;
}
function renderBody(html) {
  let out = String(html || "");
  out = out.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "");
  out = out.replace(/<iframe[^>]*src=["']([^"']+)["'][^>]*>[\s\S]*?<\/iframe>/gi, (_m, src) => {
    const id = youtubeIdFrom(src);
    return id ? youtubeEmbed(id) : "";
  });
  out = out.replace(/\son\w+="[^"]*"/gi, "").replace(/\son\w+='[^']*'/gi, "");
  out = out.replace(/href=["']javascript:[^"']*["']/gi, 'href="#"');
  out = out.replace(/(?:<p>\s*)?(https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)[\w\-=&?%]+)(?:\s*<\/p>)?/gi, (_m, url) => {
    const id = youtubeIdFrom(url);
    return id ? youtubeEmbed(id) : _m;
  });
  out = out.replace(/(?:<p>\s*)?(https?:\/\/[^\s<"]+\.mp3)(?:\s*<\/p>)?/gi, (_m, url) => `<figure><audio controls preload="none" src="${url}" style="width:100%"></audio></figure>`);
  if (!/<[a-z][\s\S]*>/i.test(out)) out = out.split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("");
  return out;
}
function youtubeEmbed(id) {
  return `<figure class="yt-embed"><div style="aspect-ratio:16/9;border-radius:14px;overflow:hidden"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="V\xEDdeo do YouTube" loading="lazy" allowfullscreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" style="width:100%;height:100%;border:0"></iframe></div></figure>`;
}
function slugify(s2) {
  return s2.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120) || "materia";
}
var portal, categories, latest, destaques, denuncias, videos, audios, gestoes, banners, allPosts, searchIndex, infoLinks, sampleAll, POST_SQL, LIVE;
var init_db_eeLYNOGp = __esm({
  "dist/server/chunks/db_eeLYNOGp.mjs"() {
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    portal = {
      name: "SOS Alto Araguaia",
      domain: "sosaltoaraguaia.com.br",
      tagline: "Fiscaliza\xE7\xE3o cidad\xE3 de Alto Araguaia \u2014 MT",
      whatsappLabel: "WhatsApp do portal",
      whatsappDisplay: "(66) 99677-2204",
      whatsappUrl: "https://wa.me/5566996772204?text=" + encodeURIComponent("Ol\xE1, estou vindo do site SOS Alto Araguaia"),
      archiveNote: "Acervo 2014\u20132019 \xB7 332 mat\xE9rias \xB7 11 editorias"
    };
    categories = [
      {
        name: "Mat\xE9rias",
        slug: "materias",
        count: 230
      },
      {
        name: "Den\xFAncias",
        slug: "denuncias",
        count: 14
      },
      {
        name: "Destaque",
        slug: "destaque",
        count: 10
      },
      {
        name: "Situa\xE7\xE3o",
        slug: "situacao",
        count: 25
      },
      {
        name: "V\xEDdeos",
        slug: "videos",
        count: 19
      },
      {
        name: "\xC1udios",
        slug: "audios",
        count: 6
      },
      {
        name: "Documentos Reveladores",
        slug: "documentos-reveladores",
        count: 11
      },
      {
        name: "C\xE2mara Municipal",
        slug: "olho-vivo-na-camara",
        count: 2
      },
      {
        name: "Prefeitura Municipal",
        slug: "olho-vivo-na-prefeitura",
        count: 2
      },
      {
        name: "Orienta\xE7\xF5es da CGU",
        slug: "orientacoes-da-cgu",
        count: 10
      },
      {
        name: "Opini\xE3o",
        slug: "opiniao",
        count: 3
      }
    ];
    latest = [
      {
        slug: "acoes-conscientes-e-aqui-vem-pro-parque-disfarcado-de-nautico",
        title: "VEM PRO PARQUE disfar\xE7ado de N\xC1UTICO",
        date: "2019-01-04",
        category: "Mat\xE9rias",
        destaque: true,
        image: "/images/post-parque.png",
        excerpt: "Nos governos municipais passados, milh\xF5es e milh\xF5es de reais foram gastos no FESTIVAL N\xC1UTICO em nome da CULTURA aqui, e no Pa\xEDs a fora n\xE3o foi diferente. O Poder P\xFAblico assistindo tudo como se tivesse tudo certo\u2026"
      },
      {
        slug: "votos-vai-mudar-sua-vida",
        title: "NOSSOS VOTOS, v\xE3o mudar sua vida?",
        date: "2019-01-01",
        category: "Mat\xE9rias",
        destaque: true,
        image: "/images/post-votos.jpg",
        excerpt: "Vamos pensar juntos: se n\xF3s ENTRARMOS O ANO vestido de BRANCO, AMARELO, VERMELHO ou PRETO vai mudar a nossa vida? Meu amigo e minha amiga, sinceramente n\xE3o vai mudar\u2026"
      },
      {
        slug: "prefeitos-vereadores-e-empresa-zombam-da-populacao",
        title: "Prefeitos e Empresa, ZOMBAM da popula\xE7\xE3o",
        date: "2018-11-17",
        category: "Mat\xE9rias",
        destaque: true,
        image: "/images/post-zombam.jpg",
        excerpt: "Enquanto as obras deviam estar em pleno andamento, infelizmente ainda n\xE3o passou de promessa e conversa afiada. Foram v\xE1rios an\xFAncios este ano informando o in\xEDcio das obras de recupera\xE7\xE3o da MT-100, entre Alto Araguaia e Alto Taquari\u2026"
      },
      {
        slug: "politicos-que-nao-fizeram-nada-por-mt",
        title: "Pol\xEDticos que N\xC3O FIZERAM NADA POR MT",
        date: "2018-06-15",
        category: "Mat\xE9rias",
        destaque: true,
        image: "/images/post-mt.jpeg",
        excerpt: "N\xE3o fizeram nada por MATO GROSSO e t\xE3o pouco pelo PA\xCDS, e as migalhas que fizeram por n\xF3s MATOGROSSENSES, n\xE3o foram mais que obriga\xE7\xE3o\u2026"
      },
      {
        slug: "gostariamos-de-escrever-uma-nova-historia",
        title: "Gostar\xEDamos de ESCREVER UMA NOVA HIST\xD3RIA",
        date: "2018-04-16",
        category: "Mat\xE9rias",
        destaque: true,
        image: "/images/post-historia.png",
        cover: "/images/cover-sos.jpg",
        excerpt: "Infelizmente, n\xE3o ser\xE1 desta vez. Teremos que repetir os mesmos fatos do desastre da administra\xE7\xE3o p\xFAblica acontecidos nos \xFAltimos 04 mandatos da Prefeitura e C\xE2mara Municipal de Alto Araguaia\u2026"
      },
      {
        slug: "feliz-ano-novo",
        title: "Feliz Ano Novo !",
        date: "2018-01-03",
        category: "Mat\xE9rias",
        excerpt: ""
      }
    ];
    destaques = [
      {
        slug: "pessoas-vivendo-na-feira",
        title: "Pessoas vivendo na feira",
        date: "2014-04-22",
        category: "Destaque",
        image: "/images/dest-feira.jpg",
        excerpt: "At\xE9 quando a prefeitura vai permitir que pessoas continuem vivendo neste local? Al\xE9m do pr\xE9dio ter sido constru\xEDdo num lugar inadequado, fora dos padr\xF5es da vigil\xE2ncia sanit\xE1ria, ele oferece alto risco \xE0 popula\xE7\xE3o\u2026"
      },
      {
        slug: "usina-mais-promessas",
        title: "Usina, promessas e promessas",
        date: "2014-04-22",
        category: "Destaque",
        image: "/images/dest-usina.jpg",
        excerpt: "Por que nossos pol\xEDticos n\xE3o conseguiram? o que faltou? Um projeto que muitos pol\xEDticos falaram, anunciaram, prometeram, encheram o povo de esperan\xE7as\u2026"
      },
      {
        slug: "corpo-de-bombeiros",
        title: "Corpo de bombeiros",
        date: "2014-04-22",
        category: "Destaque",
        image: "/images/dest-bombeiros.jpg",
        excerpt: "Por que esse benef\xEDcio ainda n\xE3o chegou aqui? quanto tempo ainda vamos ter que esperar? T\xE3o importante como a retirada do tr\xE2nsito de dentro da nossa cidade, \xE9 a vinda do corpo de bombeiros para Alto Araguaia\u2026"
      },
      {
        slug: "deposito-de-carros-velhos",
        title: "Dep\xF3sitos de lixo no Centro",
        date: "2014-04-22",
        category: "Destaque",
        image: "/images/dest-lixo.jpg",
        excerpt: "Perigo no Centro da cidade, e o que \xE9 pior, ante os olhos das nossas autoridades. A m\xE1 administra\xE7\xE3o nestes \xFAltimos 03 mandatos \xE9 t\xE3o escandalosa\u2026"
      },
      {
        slug: "predio-publico-esteve-abandonado",
        title: "Pr\xE9dio esteve abandonado",
        date: "2014-04-22",
        category: "Destaque",
        image: "/images/dest-predio.jpg",
        excerpt: "Por que esperaram tanto tempo? qual a justificativa por manterem esse pr\xE9dio por d\xE9cadas abandonado?"
      },
      {
        slug: "mais-dinheiro-publico-no-lixo",
        title: "Mais dinheiro p\xFAblico no lixo",
        date: "2014-04-22",
        category: "Destaque",
        image: "/images/dest-dinheiro.jpg",
        excerpt: "Quando a prefeitura vai edificar obras de qualidade para popula\xE7\xE3o? porque os prefeitos n\xE3o s\xE3o responsabilizados pelas obras mal edificadas?"
      }
    ];
    [
      ...latest.filter((p) => p.destaque && p.image),
      destaques[0],
      destaques[1]
    ];
    denuncias = [
      {
        slug: "projeto-da-camara-que-deu-aumento-de-quase-100-do-assessor-juridico",
        title: "Projeto da C\xE2mara que deu quase 100% ao Assessor Jur\xEDdico",
        date: "2014-09-08",
        category: "Den\xFAncias",
        excerpt: "S\xD3 N\xC3O TIVERAM \xCAXITO NA FA\xC7ANHA (CRIME), DEVIDO NOSSA DEN\xDANCIA E OUTRAS QUE CHEGARAM AO MINIST\xC9RIO P\xDABLICO, DA\xCD A IMPORT\xC2NCIA DE FAZERMOS DEN\xDANCIAS AOS \xD3RG\xC3OS FISCALIZADORES."
      },
      {
        slug: "projeto-da-prefeitura-dispensando-funcionarios-do-periodo-probatorio",
        title: "Projeto da prefeitura dispensando do Per\xEDodo Probat\xF3rio",
        date: "2014-09-07",
        category: "Den\xFAncias",
        excerpt: ""
      },
      {
        slug: "refente-a-problemas-no-hospital-municipal",
        title: "Referente aos problemas do Hospital Municipal",
        date: "2014-08-02",
        category: "Den\xFAncias",
        excerpt: ""
      },
      {
        slug: "pinturas-dos-meios-fios-nas-cores-azul-e-branco",
        title: "Pinturas dos meios fios nas cores azul e branco",
        date: "2014-08-02",
        category: "Den\xFAncias",
        excerpt: ""
      }
    ];
    videos = [
      {
        slug: "fim-da-farra-da-cultura",
        title: "FIM da farra da *CULTURA*",
        date: "2018-05-09",
        category: "V\xEDdeos",
        youtube: "3se4Z8j7o6c",
        excerpt: ""
      },
      {
        slug: "mt100-a-vergonha-dos-nossos-politicos",
        title: "MT100 a vergonha dos nossos POL\xCDTICOS locais",
        date: "2018-04-26",
        category: "V\xEDdeos",
        youtube: "VkhsADfQZ_Q",
        excerpt: ""
      },
      {
        slug: "maia-desobedece-a-deus",
        title: "Mem\xF3rias de uma ren\xFAncia",
        date: "2016-02-24",
        category: "\xC1udios",
        youtube: "Fn1n6mVDxOs",
        excerpt: "MAS POR QUE RENUNCIOU? QUAL SERIA O ALVO A SER ATINGIDO? Quem bate esquece, quem apanha jamais esquece\u2026"
      }
    ];
    audios = [
      {
        slug: "candidato-desobedece-a-deus",
        title: "Candidato, DEUS e a obedi\xEAncia",
        date: "2016-03-28",
        category: "\xC1udios",
        excerpt: "Seu DEUS mandou renunciar, e a ordem \u201CVEIO DE CIMA PARA BAIXO\u201D, e a volta? a ordem veio de baixo para cima?",
        audio: "https://sosaltoaraguaia.com.br/wp-content/uploads/2014/03/Maia-Neto-renuncia-candidatura_Igreja_CUT.mp3"
      },
      {
        slug: "desvio-de-funcao-instalada-a-anos-aos-servidores-de-alto-araguaia",
        title: "Desvio de fun\xE7\xE3o aqui, h\xE1 anos.",
        date: "2014-04-07",
        category: "\xC1udios",
        excerpt: "O DESVIO DE FUN\xC7\xC3O ACONTECE AQUI H\xC1 ANOS E ANOS. Essa situa\xE7\xE3o se arrasta por d\xE9cadas, uma verdadeira baderna nos setores da administra\xE7\xE3o p\xFAblica\u2026",
        audio: "https://sosaltoaraguaia.com.br/wp-content/uploads/2014/04/Tudo-de-novo.mp3"
      },
      {
        slug: "realidade-ou-abuso",
        title: "Realidade ou abuso ?",
        date: "2014-04-07",
        category: "\xC1udios",
        excerpt: "A QUE PONTO CHEGAMOS, DE MOTORISTA A MAQUEIRO!!! Ser\xE1 que o motorista pode acumular essa fun\xE7\xE3o?",
        audio: "https://sosaltoaraguaia.com.br/wp-content/uploads/2014/04/Recording-Apr-5-2014-11-12-46-AM_CUT_CUT.mp3"
      },
      {
        slug: "sao-13-partidos-e-a-cidade-esta-assim",
        title: "S\xE3o 13 partidos, e olha a cidade",
        date: "2014-03-26",
        category: "\xC1udios",
        excerpt: "S\xC3O 13 PARTIDOS QUE FORMARAM A CHAPA DA COLIGA\xC7\xC3O DA CANDIDATURA DO ATUAL PREFEITO\u2026 E OLHA A SITUA\xC7\xC3O DA CIDADE!!!",
        audio: "https://sosaltoaraguaia.com.br/wp-content/uploads/2014/03/Maia-Neto-renuncia-candidatura-2.mp3"
      }
    ];
    gestoes = [{
      periodo: "Gest\xE3o 2017/2020",
      subtitulo: "A\xE7\xF5es e manobras que preocupam",
      prefeitoImg: "/images/gestao2017-prefeito.png",
      imagens: ["/images/gestao2017-1.png", "/images/gestao2017-2.png"]
    }, {
      periodo: "Gest\xE3o 2013/2016",
      subtitulo: "Marcada por incoer\xEAncias e abusos",
      prefeitoImg: "/images/gestao2013-prefeito.png",
      imagens: ["/images/gestao2013-1.png", "/images/gestao2013-2.png"]
    }];
    banners = [
      {
        name: "Minist\xE9rio P\xFAblico de Mato Grosso",
        img: "/images/banner-mpmt.jpg",
        href: "https://www.mp.mt.gov.br"
      },
      {
        name: "Conselho Nacional de Justi\xE7a",
        img: "/images/banner-cnj.jpg",
        href: "https://www.cnj.jus.br"
      },
      {
        name: "Minist\xE9rio P\xFAblico Federal",
        img: "/images/banner-mpf.jpg",
        href: "https://www.mpf.mp.br"
      },
      {
        name: "Transpar\xEAncia Brasil",
        img: "/images/banner-transparencia.jpg",
        href: "https://www.transparenciabrasil.com.br"
      },
      {
        name: "Amarribo Brasil",
        img: "/images/banner-amarribo.gif",
        href: "https://www.amarribo.org.br"
      },
      {
        name: "MCCE \u2014 Movimento de Combate \xE0 Corrup\xE7\xE3o Eleitoral",
        img: "/images/banner-mcce.gif",
        href: "https://www.mcce.org.br"
      },
      {
        name: "Avaaz",
        img: "/images/banner-avaaz.gif",
        href: "https://www.avaaz.org"
      },
      {
        name: "MNBD \u2014 Movimento Nacional Brasil sem Corrup\xE7\xE3o",
        img: "/images/banner-mnbd.jpg",
        href: "https://www.mnbd.org"
      },
      {
        name: "MNBD Rio de Janeiro",
        img: "/images/banner-mnbd-rj.gif",
        href: "https://mnbdrj.ning.com"
      },
      {
        name: "Instituto Brasil Verdade",
        img: "/images/banner-ibv.jpg",
        href: "https://www.institutobrasilverdade.org.br"
      }
    ];
    allPosts = [
      ...latest,
      ...destaques,
      ...denuncias,
      ...videos,
      ...audios
    ];
    searchIndex = [...new Map(allPosts.map((p) => [p.slug, p])).values()].map((p) => ({
      slug: p.slug,
      title: p.title,
      category: p.category,
      dateLabel: fmtDate(p.date),
      excerpt: p.excerpt,
      thumb: p.image ?? (p.youtube ? `https://i.ytimg.com/vi/${p.youtube}/hqdefault.jpg` : "")
    }));
    infoLinks = [
      {
        label: "Brasileiro reclama do qu\xEA?",
        href: "https://sosaltoaraguaia.com.br/brasileiro-reclama-do-que/"
      },
      {
        label: "Dados Comparativos",
        href: "https://sosaltoaraguaia.com.br/dados-comparativos/"
      },
      {
        label: "Data Folha",
        href: "https://sosaltoaraguaia.com.br/data-folha/"
      },
      {
        label: "Mapa de Alto Araguaia",
        href: "https://sosaltoaraguaia.com.br/mapa-de-alto-araguaia/"
      },
      {
        label: "Sal\xE1rios e Benef\xEDcios: Moral ou Imoral?",
        href: "https://sosaltoaraguaia.com.br/salarios-beneficios-moral-imoral-ou-abuso/"
      },
      {
        label: "Onde foi investido o dinheiro?",
        href: "https://sosaltoaraguaia.com.br/onde-foi-investido-o-dinheiro"
      },
      {
        label: "Voc\xEA sabia?",
        href: "https://sosaltoaraguaia.com.br/voce-sabia/"
      },
      {
        label: "Solu\xE7\xE3o",
        href: "https://sosaltoaraguaia.com.br/solucao"
      },
      {
        label: "Documentos Reveladores",
        href: "/cat/documentos-reveladores/"
      },
      {
        label: "Orienta\xE7\xF5es da CGU",
        href: "/cat/orientacoes-da-cgu/"
      }
    ];
    sampleAll = [
      ...latest,
      ...destaques,
      ...denuncias,
      ...videos,
      ...audios
    ].filter((p, i2, a2) => a2.findIndex((x) => x.slug === p.slug) === i2);
    POST_SQL = `SELECT p.*, c.name AS category_name, c.slug AS category_slug
  FROM posts p LEFT JOIN categories c ON c.id=p.category_id`;
    LIVE = `(p.status='published' OR (p.status='scheduled' AND p.published_at<=datetime('now')))`;
  }
});

// dist/server/chunks/auth_DS0Vbp2_.mjs
function b64(buf) {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s2 = "";
  bytes.forEach((b) => s2 += String.fromCharCode(b));
  return btoa(s2);
}
function unb64(s2) {
  return Uint8Array.from(atob(s2), (c) => c.charCodeAt(0));
}
async function hashPassword(password) {
  const salt = crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({
    name: "PBKDF2",
    salt,
    iterations: 1e5,
    hash: "SHA-256"
  }, key, 256);
  return `pbkdf2$100000$${b64(salt)}$${b64(bits)}`;
}
async function verifyPassword(password, stored) {
  const [, iter, saltB64, hashB64] = String(stored || "").split("$");
  if (!saltB64 || !hashB64) return false;
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({
    name: "PBKDF2",
    salt: unb64(saltB64),
    iterations: Math.min(parseInt(iter) || 1e5, 1e5),
    hash: "SHA-256"
  }, key, 256);
  const a2 = new Uint8Array(bits), b = unb64(hashB64);
  if (a2.length !== b.length) return false;
  let diff = 0;
  for (let i2 = 0; i2 < a2.length; i2++) diff |= a2[i2] ^ b[i2];
  return diff === 0;
}
function randomToken(bytes = 32) {
  return b64(crypto.getRandomValues(new Uint8Array(bytes))).replace(/[+/=]/g, "");
}
async function createSession(userId) {
  const db = await getDb();
  if (!db) throw new Error("Banco D1 n\xE3o ligado");
  const id = randomToken();
  const csrf = randomToken(24);
  await db.prepare(`INSERT INTO sessions(id,user_id,csrf_token,expires_at) VALUES(?,?,?,datetime('now','+7 days'))`).bind(id, userId, csrf).run();
  return {
    id,
    csrf
  };
}
function sessionCookie(id, secure) {
  return `sos_session=${id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${secure ? "; Secure" : ""}`;
}
async function currentUser(request) {
  const db = await getDb();
  if (!db) return null;
  const id = (request.headers.get("cookie") || "").match(/sos_session=([^;]+)/)?.[1];
  if (!id) return null;
  try {
    return await db.prepare(`SELECT u.id,u.name,u.email,u.role,u.must_change_password,u.permissions,s.csrf_token FROM sessions s JOIN users u ON u.id=s.user_id
       WHERE s.id=? AND s.expires_at>datetime('now') AND u.active=1`).bind(id).first();
  } catch {
    return null;
  }
}
async function requireUser(request) {
  return await currentUser(request);
}
function checkCsrf(request, form, user) {
  return !!user && form.get("_csrf") === user.csrf_token;
}
async function setupTokenOk(token) {
  const env3 = await getEnv();
  return !!env3.ADMIN_SETUP_TOKEN && token.length > 0 && token === env3.ADMIN_SETUP_TOKEN;
}
async function userCount() {
  const db = await getDb();
  if (!db) return -1;
  try {
    return (await db.prepare("SELECT COUNT(*) n FROM users").first())?.n ?? 0;
  } catch {
    return -1;
  }
}
function isSuper(user) {
  return user?.role === "super_admin";
}
function can(user, module, action = "view") {
  if (!user) return false;
  if (isSuper(user)) return true;
  if (module === "users") return false;
  let perms = {};
  try {
    perms = JSON.parse(user.permissions || "{}");
  } catch {
  }
  if (perms[module] && typeof perms[module] === "object") return !!perms[module][action];
  if (user.role === "admin") return true;
  return action !== "delete";
}
function guardPasswordChange(user, pathname) {
  return !!user?.must_change_password && !pathname.startsWith("/admin/trocar-senha") && !pathname.startsWith("/admin/logout");
}
var enc, MODULES;
var init_auth_DS0Vbp2 = __esm({
  "dist/server/chunks/auth_DS0Vbp2_.mjs"() {
    init_db_eeLYNOGp();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    enc = new TextEncoder();
    MODULES = [
      {
        key: "posts",
        label: "Mat\xE9rias"
      },
      {
        key: "categories",
        label: "Editorias"
      },
      {
        key: "pages",
        label: "P\xE1ginas"
      },
      {
        key: "files",
        label: "File Manager"
      },
      {
        key: "banners",
        label: "Banners da capa"
      },
      {
        key: "users",
        label: "Usu\xE1rios e acessos"
      }
    ];
  }
});

// dist/server/chunks/storage_0hgEE7uY.mjs
function kindOf(mime, name) {
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("audio/") || /\.mp3$/i.test(name)) return "audio";
  if (mime === "application/pdf" || /\.pdf$/i.test(name)) return "pdf";
  if (mime.startsWith("video/")) return "video";
  return "file";
}
function safeName(name) {
  return name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "arquivo";
}
async function storeFile(file, meta = {}) {
  const db = await getDb();
  if (!db) throw new Error("Banco D1 n\xE3o ligado");
  const env3 = await getEnv();
  const filename = safeName(file.name);
  const now = /* @__PURE__ */ new Date();
  const folder = `uploads/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const kind = kindOf(file.type, filename);
  if (env3.MEDIA) {
    const key = `${folder}/${filename}`;
    await env3.MEDIA.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type } });
    return {
      id: (await db.prepare(`INSERT INTO media(kind,url,r2_key,mime,filename,alt,caption,credit,size_bytes) VALUES(?,?,?,?,?,?,?,?,?) RETURNING id`).bind(kind, `/media/r2/${key}`, key, file.type, filename, meta.alt || "", meta.caption || "", meta.credit || "", file.size).first()).id,
      url: `/media/r2/${key}`,
      storage: "r2"
    };
  }
  if (file.size > 18874368e-1) throw new Error(`Sem R2 ativado, o limite tempor\xE1rio por arquivo \xE9 1,8 MB (este tem ${(file.size / 1048576).toFixed(1)} MB). Ative o R2 na conta do dono para arquivos maiores e para a importa\xE7\xE3o completa dos uploads.`);
  const buf = new Uint8Array(await file.arrayBuffer());
  const r3 = await db.prepare(`INSERT INTO media(kind,url,data,mime,filename,alt,caption,credit,size_bytes) VALUES(?,?,?,?,?,?,?,?,?) RETURNING id`).bind(kind, "", buf, file.type, filename, meta.alt || "", meta.caption || "", meta.credit || "", file.size).first();
  const url = `/media/${r3.id}/${filename}`;
  await db.prepare("UPDATE media SET url=? WHERE id=?").bind(url, r3.id).run();
  return {
    id: r3.id,
    url,
    storage: "d1-fallback"
  };
}
async function replaceFile(id, file) {
  const db = await getDb();
  if (!db) throw new Error("Banco D1 n\xE3o ligado");
  const env3 = await getEnv();
  const row = await db.prepare("SELECT * FROM media WHERE id=?").bind(id).first();
  if (!row) throw new Error("Arquivo n\xE3o encontrado");
  if (env3.MEDIA && row.r2_key) await env3.MEDIA.put(row.r2_key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type || row.mime } });
  else {
    if (file.size > 18874368e-1) throw new Error("Sem R2, limite tempor\xE1rio de 1,8 MB por arquivo.");
    await db.prepare("UPDATE media SET data=?,mime=?,size_bytes=?,kind=? WHERE id=?").bind(new Uint8Array(await file.arrayBuffer()), file.type || row.mime, file.size, kindOf(file.type, row.filename), id).run();
  }
  return row.url;
}
async function deleteStored(row) {
  const env3 = await getEnv();
  if (env3.MEDIA && row.r2_key) try {
    await env3.MEDIA.delete(row.r2_key);
  } catch {
  }
}
var init_storage_0hgEE7uY = __esm({
  "dist/server/chunks/storage_0hgEE7uY.mjs"() {
    init_db_eeLYNOGp();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
  }
});

// dist/server/chunks/index_DX8nXsRk.mjs
var index_DX8nXsRk_exports = {};
__export(index_DX8nXsRk_exports, {
  page: () => page2
});
var arquivos_exports, $$Index, $$file, $$url, page2;
var init_index_DX8nXsRk = __esm({
  "dist/server/chunks/index_DX8nXsRk.mjs"() {
    init_rolldown_runtime_DXqygftL();
    init_compiler_Deu7_a5X();
    init_astro_component_BSqb3B1p();
    init_script_BFJ2YEZS();
    init_AdminLayout_COnStrNg();
    init_db_eeLYNOGp();
    init_auth_DS0Vbp2();
    init_storage_0hgEE7uY();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    arquivos_exports = /* @__PURE__ */ __exportAll({
      default: () => $$Index,
      file: () => $$file,
      prerender: () => false,
      url: () => $$url
    });
    createAstro("https://sosaltoaraguaia.com.br");
    $$Index = createComponent(async ($$result, $$props, $$slots) => {
      const Astro = $$result.createAstro($$props, $$slots);
      Astro.self = $$Index;
      const user = await requireUser(Astro.request);
      if (!user) return Astro.redirect("/admin/login/");
      if (guardPasswordChange(user, Astro.url.pathname)) return Astro.redirect("/admin/trocar-senha/");
      if (!can(user, "files", "view")) return new Response("Sem permiss\xE3o para este m\xF3dulo.", { status: 403 });
      const db = await getDb();
      const env3 = await getEnv();
      let error3 = "";
      let notice = "";
      if (Astro.request.method === "POST") {
        if (!can(user, "files", "edit")) return new Response("Sem permiss\xE3o para editar.", { status: 403 });
        const form = await Astro.request.formData();
        if (!checkCsrf(Astro.request, form, user)) error3 = "Sess\xE3o expirada.";
        else try {
          const action = form.get("_action");
          const id = Number(form.get("id"));
          if (action === "upload") {
            const files2 = form.getAll("files");
            for (const f of files2.filter((f2) => f2.size > 0)) await storeFile(f);
            notice = "Arquivo(s) enviado(s).";
          } else if (action === "register-url") {
            const url = String(form.get("url") || "").trim();
            if (!url) throw new Error("Informe a URL.");
            const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})/)?.[1];
            await db.prepare("INSERT INTO media(kind,url,filename,alt,caption,credit,youtube_id) VALUES(?,?,?,?,?,?,?)").bind(yt ? "youtube" : url.endsWith(".mp3") ? "audio" : url.endsWith(".pdf") ? "pdf" : "image", url, safeName(url.split("/").pop() || "arquivo"), form.get("alt") || "", form.get("caption") || "", form.get("credit") || "", yt || null).run();
            notice = "M\xEDdia registrada.";
          } else if (action === "delete") {
            const row = await db.prepare("SELECT * FROM media WHERE id=?").bind(id).first();
            if (row) {
              await deleteStored(row);
              await db.prepare("DELETE FROM media WHERE id=?").bind(id).run();
            }
            notice = "Arquivo exclu\xEDdo.";
          } else if (action === "rename") {
            const row = await db.prepare("SELECT * FROM media WHERE id=?").bind(id).first();
            const name = safeName(String(form.get("filename") || ""));
            let url = row.url;
            if (env3.MEDIA && row.r2_key) {
              const obj = await env3.MEDIA.get(row.r2_key);
              const newKey = row.r2_key.replace(/[^/]+$/, name);
              if (obj) {
                await env3.MEDIA.put(newKey, await obj.arrayBuffer());
                await env3.MEDIA.delete(row.r2_key);
              }
              url = `/media/r2/${newKey}`;
              await db.prepare("UPDATE media SET filename=?,r2_key=?,url=? WHERE id=?").bind(name, newKey, url, id).run();
            } else {
              url = row.url.replace(/[^/]+$/, name);
              await db.prepare("UPDATE media SET filename=?,url=? WHERE id=?").bind(name, url, id).run();
            }
            notice = "Renomeado. Aten\xE7\xE3o: mat\xE9rias que usam a URL antiga precisam ser atualizadas.";
          } else if (action === "meta") {
            await db.prepare("UPDATE media SET alt=?,caption=?,credit=? WHERE id=?").bind(form.get("alt") || "", form.get("caption") || "", form.get("credit") || "", id).run();
            notice = "Metadados salvos.";
          } else if (action === "replace") {
            const f = form.get("file");
            if (!f || f.size === 0) throw new Error("Escolha o arquivo substituto.");
            await replaceFile(id, f);
            notice = "Arquivo substitu\xEDdo mantendo a mesma URL.";
          }
        } catch (e2) {
          error3 = e2.message;
        }
      }
      const q = Astro.url.searchParams.get("q") || "";
      const folder = Astro.url.searchParams.get("pasta") || "";
      const { results: files } = db ? await db.prepare(`SELECT id,kind,url,r2_key,mime,filename,alt,caption,credit,size_bytes,created_at,
          substr(created_at,1,7) ym FROM media
   WHERE (?='' OR filename LIKE ? OR alt LIKE ? OR caption LIKE ?)
     AND (?='' OR r2_key LIKE ? OR substr(created_at,1,7)=?)
   ORDER BY created_at DESC,id DESC LIMIT 200`).bind(q, `%${q}%`, `%${q}%`, `%${q}%`, folder, `%${folder.replace("-", "/")}%`, folder).all() : { results: [] };
      const { results: folders } = db ? await db.prepare(`SELECT substr(created_at,1,7) ym,COUNT(*) n FROM media GROUP BY ym ORDER BY ym DESC`).all() : { results: [] };
      return renderTemplate`${renderComponent($$result, "AdminLayout", $$AdminLayout, {
        "title": "File Manager",
        "user": user
      }, { "default": async ($$result2) => renderTemplate`${maybeRenderHead($$result2)}<h1>File Manager — arquivos do portal</h1><p class="hint">Só arquivos de mídia do portal (importados/enviados). Código e segredos do sistema nunca aparecem aqui. Storage atual: <b>${env3.MEDIA ? "R2" : "fallback D1 (R2 ainda n\xE3o ativado na conta do dono; limite tempor\xE1rio 1,8 MB/arquivo)"}</b>.</p>${error3 && renderTemplate`<p class="err">${error3}</p>`}${notice && renderTemplate`<p class="ok">${notice}</p>`}<div class="card"><h3>Enviar arquivos</h3><form method="post" enctype="multipart/form-data"><input type="hidden" name="_csrf"${addAttribute(user.csrf_token, "value")}><input type="hidden" name="_action" value="upload"><label>Arquivos (imagem, MP3, PDF…)<input type="file" name="files" multiple></label><label>…ou redimensionar imagem antes de enviar (largura máx. px)<input id="maxw" type="number" value="1600" style="max-width:160px"></label><p class="hint">Ao escolher imagem maior que a largura, ela é diminuída no navegador antes do envio.</p><p><button class="btn">Enviar</button></p></form><form method="post"><input type="hidden" name="_csrf"${addAttribute(user.csrf_token, "value")}><input type="hidden" name="_action" value="register-url"><div class="row"><label>Registrar por URL (imagem/MP3/PDF/YouTube)<input name="url" placeholder="https://…"></label><label>Texto alternativo<input name="alt"></label></div><p><button class="btn ghost">Registrar mídia</button></p></form></div><div class="card"><form method="get" style="display:flex;gap:.5rem;flex-wrap:wrap"><input name="q"${addAttribute(q, "value")} placeholder="Buscar arquivo…" style="max-width:320px"><select name="pasta" style="max-width:220px"><option value="">Todas as pastas (ano/mês)</option>${folders.map((f) => renderTemplate`<option${addAttribute(f.ym, "value")}${addAttribute(folder === f.ym, "selected")}>uploads/${f.ym.replace("-", "/")} (${f.n})</option>`)}</select><button class="btn ghost">Filtrar</button></form><table><tr><th>Arquivo</th><th>Tipo</th><th>Tamanho</th><th>URL</th><th>Ações</th></tr>${files.map((f) => renderTemplate`<tr><td>${f.kind === "image" && renderTemplate`<img class="thumb"${addAttribute(f.url, "src")}${addAttribute(f.alt, "alt")} loading="lazy">`}${f.kind === "audio" && renderTemplate`<audio controls preload="none"${addAttribute(f.url, "src")}></audio>`}<br><b>${f.filename}</b><br><span class="hint">${f.r2_key || `uploads/${String(f.created_at).slice(0, 7).replace("-", "/")}`} · ${String(f.created_at).slice(0, 10)}</span></td><td>${f.kind}</td><td>${f.size_bytes ? `${(f.size_bytes / 1024).toFixed(0)} KB` : "\u2014"}</td><td><a${addAttribute(f.url, "href")} target="_blank" rel="noopener">Ver</a> · <a${addAttribute(f.url, "href")} download>Baixar</a><br><span class="hint">${f.url}</span></td><td><details><summary>Editar / renomear / substituir</summary><form method="post"><input type="hidden" name="_csrf"${addAttribute(user.csrf_token, "value")}><input type="hidden" name="id"${addAttribute(f.id, "value")}><label>Alt<input name="alt"${addAttribute(f.alt, "value")}></label><label>Legenda<input name="caption"${addAttribute(f.caption, "value")}></label><label>Crédito<input name="credit"${addAttribute(f.credit, "value")}></label><button class="btn ghost" name="_action" value="meta">Salvar metadados</button></form><form method="post"><input type="hidden" name="_csrf"${addAttribute(user.csrf_token, "value")}><input type="hidden" name="id"${addAttribute(f.id, "value")}><label>Novo nome<input name="filename"${addAttribute(f.filename, "value")}></label><button class="btn ghost" name="_action" value="rename">Renomear</button></form><form method="post" enctype="multipart/form-data"><input type="hidden" name="_csrf"${addAttribute(user.csrf_token, "value")}><input type="hidden" name="id"${addAttribute(f.id, "value")}><label>Substituir (mantém URL)<input type="file" name="file"></label><button class="btn ghost" name="_action" value="replace">Substituir arquivo</button></form></details><form method="post" onsubmit="return confirm('Excluir este arquivo definitivamente?')"><input type="hidden" name="_csrf"${addAttribute(user.csrf_token, "value")}><input type="hidden" name="id"${addAttribute(f.id, "value")}><button class="btn dark" name="_action" value="delete">Excluir</button></form></td></tr>`)}</table>${files.length === 0 && renderTemplate`<p class="hint">Nenhum arquivo ainda. Envie acima ou aguarde a importação dos uploads do WordPress.</p>`}</div>${renderScript($$result2, "/src/pages/admin/arquivos/index.astro?astro&type=script&index=0&lang.ts")}` })}`;
    }, "/src/pages/admin/arquivos/index.astro", void 0);
    $$file = "/home/hatch/workspace/sosaltoaraguaia/site/src/pages/admin/arquivos/index.astro";
    $$url = "/admin/arquivos/";
    page2 = () => arquivos_exports;
  }
});

// dist/server/chunks/index_BrtkPIJQ.mjs
var index_BrtkPIJQ_exports = {};
__export(index_BrtkPIJQ_exports, {
  page: () => page3
});
var banners_exports, $$Index2, $$file2, $$url2, page3;
var init_index_BrtkPIJQ = __esm({
  "dist/server/chunks/index_BrtkPIJQ.mjs"() {
    init_rolldown_runtime_DXqygftL();
    init_compiler_Deu7_a5X();
    init_astro_component_BSqb3B1p();
    init_AdminLayout_COnStrNg();
    init_db_eeLYNOGp();
    init_auth_DS0Vbp2();
    init_storage_0hgEE7uY();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    banners_exports = /* @__PURE__ */ __exportAll({
      default: () => $$Index2,
      file: () => $$file2,
      prerender: () => false,
      url: () => $$url2
    });
    createAstro("https://sosaltoaraguaia.com.br");
    $$Index2 = createComponent(async ($$result, $$props, $$slots) => {
      const Astro = $$result.createAstro($$props, $$slots);
      Astro.self = $$Index2;
      const user = await requireUser(Astro.request);
      if (!user) return Astro.redirect("/admin/login/");
      if (guardPasswordChange(user, Astro.url.pathname)) return Astro.redirect("/admin/trocar-senha/");
      if (!can(user, "banners", "view")) return new Response("Sem permiss\xE3o para banners.", { status: 403 });
      const db = await getDb();
      let error3 = "";
      if (Astro.request.method === "POST") {
        if (!can(user, "banners", "edit")) return new Response("Sem permiss\xE3o para editar banners.", { status: 403 });
        const form = await Astro.request.formData();
        if (!checkCsrf(Astro.request, form, user)) error3 = "Sess\xE3o expirada.";
        else try {
          const action = form.get("_action");
          const id = Number(form.get("id"));
          if (action === "delete") {
            if (!can(user, "banners", "delete")) throw new Error("Sem permiss\xE3o para excluir banners.");
            await db.prepare("DELETE FROM banners WHERE id=?").bind(id).run();
          } else {
            let image = String(form.get("image_url") || "");
            const file = form.get("image_file");
            if (file && file.size > 0) image = (await storeFile(file, { caption: String(form.get("title") || "") })).url;
            const vals = [
              form.get("title"),
              form.get("subtitle") || "",
              form.get("position"),
              image,
              form.get("link_url") || "",
              Number(form.get("sort_order") || 0),
              form.get("active") ? 1 : 0
            ];
            if (action === "update") await db.prepare(`UPDATE banners SET title=?,subtitle=?,position=?,image_url=?,link_url=?,sort_order=?,active=?,updated_at=datetime('now') WHERE id=?`).bind(...vals, id).run();
            else {
              const key = slugify(String(form.get("title") || "banner")) + "-" + Date.now().toString(36);
              await db.prepare("INSERT INTO banners(key,title,subtitle,position,image_url,link_url,sort_order,active) VALUES(?,?,?,?,?,?,?,?)").bind(key, ...vals).run();
            }
          }
          return Astro.redirect("/admin/banners/?ok=1");
        } catch (e2) {
          error3 = e2.message;
        }
      }
      const { results: banners2 } = db ? await db.prepare("SELECT * FROM banners ORDER BY position,sort_order,id").all() : { results: [] };
      const positions = [
        ["campanha", "Campanhas da capa"],
        ["institucional", "\xD3rg\xE3os e movimentos"],
        ["rodape", "Rodap\xE9 (N\xE3o erreis)"],
        ["gestao", "Gest\xF5es (prefeito/vereadores)"]
      ];
      return renderTemplate`${renderComponent($$result, "AdminLayout", $$AdminLayout, {
        "title": "Banners da capa",
        "user": user
      }, { "default": ($$result2) => renderTemplate`${maybeRenderHead($$result2)}<h1>Banners e blocos da capa</h1><p class="hint">Troque imagem, link de destino, ordem/posição e ative/desative sem código. Imagens exibidas completas, sem corte nem distorção. Posições: campanhas (Não reeleja, Imóveis, Última Pedra), institucionais, rodapé e fotos das gestões.</p>${error3 && renderTemplate`<p class="err">${error3}</p>`}<div class="card"><h3>Novo banner</h3><form method="post" enctype="multipart/form-data"><input type="hidden" name="_csrf"${addAttribute(user.csrf_token, "value")}><div class="row"><label>Título<input name="title" required></label><label>Posição<select name="position">${positions.map(([v, l]) => renderTemplate`<option${addAttribute(v, "value")}>${l}</option>`)}</select></label></div><div class="row"><label>Imagem (upload)<input name="image_file" type="file" accept="image/*"></label><label>ou URL da imagem<input name="image_url" placeholder="/images/..."></label></div><div class="row"><label>Link de destino<input name="link_url" placeholder="https://..."></label><label>Ordem<input name="sort_order" type="number" value="99"></label></div><label><input type="checkbox" name="active" checked style="width:auto"> Ativo na capa</label><p><button class="btn">Adicionar banner</button></p></form></div>${banners2.map((b) => renderTemplate`<div class="card"><form method="post" enctype="multipart/form-data"><input type="hidden" name="_csrf"${addAttribute(user.csrf_token, "value")}><input type="hidden" name="id"${addAttribute(b.id, "value")}><div style="display:flex;gap:1rem;align-items:flex-start;flex-wrap:wrap">${b.image_url && renderTemplate`<img${addAttribute(b.image_url, "src")}${addAttribute(b.title, "alt")} style="max-width:260px;max-height:120px;object-fit:contain;background:#fff;border:1px solid #ddd">`}<div style="flex:1;min-width:280px"><div class="row"><label>Título<input name="title"${addAttribute(b.title, "value")}></label><label>Posição<select name="position">${positions.map(([v, l]) => renderTemplate`<option${addAttribute(v, "value")}${addAttribute(b.position === v, "selected")}>${l}</option>`)}</select></label></div><div class="row"><label>Trocar imagem (upload)<input name="image_file" type="file" accept="image/*"></label><label>URL da imagem<input name="image_url"${addAttribute(b.image_url, "value")}></label></div><div class="row"><label>Link de destino<input name="link_url"${addAttribute(b.link_url, "value")}></label><label>Ordem<input name="sort_order" type="number"${addAttribute(b.sort_order, "value")}></label></div><label><input type="checkbox" name="active"${addAttribute(!!b.active, "checked")} style="width:auto"> Ativo na capa</label><input type="hidden" name="subtitle"${addAttribute(b.subtitle, "value")}><div class="actions"><button class="btn" name="_action" value="update">Salvar</button><button class="btn dark" name="_action" value="delete" onclick="return confirm('Excluir este banner da capa?')">Excluir</button></div></div></div></form></div>`)}` })}`;
    }, "/src/pages/admin/banners/index.astro", void 0);
    $$file2 = "/home/hatch/workspace/sosaltoaraguaia/site/src/pages/admin/banners/index.astro";
    $$url2 = "/admin/banners/";
    page3 = () => banners_exports;
  }
});

// dist/server/chunks/categorias_CB-BU28L.mjs
var categorias_CB_BU28L_exports = {};
__export(categorias_CB_BU28L_exports, {
  page: () => page4
});
var categorias_exports, $$Categorias, $$file3, $$url3, page4;
var init_categorias_CB_BU28L = __esm({
  "dist/server/chunks/categorias_CB-BU28L.mjs"() {
    init_rolldown_runtime_DXqygftL();
    init_compiler_Deu7_a5X();
    init_astro_component_BSqb3B1p();
    init_AdminLayout_COnStrNg();
    init_db_eeLYNOGp();
    init_auth_DS0Vbp2();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    categorias_exports = /* @__PURE__ */ __exportAll({
      default: () => $$Categorias,
      file: () => $$file3,
      prerender: () => false,
      url: () => $$url3
    });
    createAstro("https://sosaltoaraguaia.com.br");
    $$Categorias = createComponent(async ($$result, $$props, $$slots) => {
      const Astro = $$result.createAstro($$props, $$slots);
      Astro.self = $$Categorias;
      const user = await requireUser(Astro.request);
      if (!user) return Astro.redirect("/admin/login/");
      if (guardPasswordChange(user, Astro.url.pathname)) return Astro.redirect("/admin/trocar-senha/");
      if (!can(user, "categories", "view")) return new Response("Sem permiss\xE3o para este m\xF3dulo.", { status: 403 });
      const db = await getDb();
      let error3 = "";
      if (Astro.request.method === "POST") {
        if (!can(user, "categories", "edit")) return new Response("Sem permiss\xE3o para editar.", { status: 403 });
        const form = await Astro.request.formData();
        if (!checkCsrf(Astro.request, form, user)) error3 = "Sess\xE3o expirada.";
        else try {
          const action = form.get("_action");
          const id = Number(form.get("id"));
          if (action === "delete") await db.prepare("DELETE FROM categories WHERE id=?").bind(id).run();
          else if (action === "update") await db.prepare("UPDATE categories SET name=?,slug=?,description=?,sort_order=?,show_in_menu=?,updated_at=datetime('now') WHERE id=?").bind(form.get("name"), slugify(String(form.get("slug") || form.get("name"))), form.get("description") || "", Number(form.get("sort_order")) || 0, form.get("show_in_menu") ? 1 : 0, id).run();
          else await db.prepare("INSERT INTO categories(name,slug,description,sort_order) VALUES(?,?,?,?)").bind(form.get("name"), slugify(String(form.get("slug") || form.get("name"))), form.get("description") || "", Number(form.get("sort_order")) || 0).run();
          return Astro.redirect("/admin/categorias/?ok=1");
        } catch (e2) {
          error3 = e2.message;
        }
      }
      const { results: cats } = db ? await db.prepare(`SELECT c.*,(SELECT COUNT(*) FROM posts p WHERE p.category_id=c.id) n FROM categories c ORDER BY sort_order,name`).all() : { results: [] };
      return renderTemplate`${renderComponent($$result, "AdminLayout", $$AdminLayout, {
        "title": "Editorias",
        "user": user
      }, { "default": ($$result2) => renderTemplate`${maybeRenderHead($$result2)}<h1>Editorias / categorias</h1>${error3 && renderTemplate`<p class="err">${error3}</p>`}<div class="card"><h3>Nova editoria</h3><form method="post"><input type="hidden" name="_csrf"${addAttribute(user.csrf_token, "value")}><div class="row"><label>Nome<input name="name" required></label><label>Slug<input name="slug" placeholder="/cat/slug/"></label></div><label>Descrição<input name="description"></label><p><button class="btn">Criar</button></p></form></div>${cats.map((c) => renderTemplate`<div class="card"><form method="post"><input type="hidden" name="_csrf"${addAttribute(user.csrf_token, "value")}><input type="hidden" name="id"${addAttribute(c.id, "value")}><div class="row"><label>Nome<input name="name"${addAttribute(c.name, "value")}></label><label>Slug (/cat/${c.slug}/)<input name="slug"${addAttribute(c.slug, "value")}></label></div><div class="row"><label>Descrição<input name="description"${addAttribute(c.description, "value")}></label><label>Ordem<input name="sort_order" type="number"${addAttribute(c.sort_order, "value")}></label></div><label><input type="checkbox" name="show_in_menu"${addAttribute(!!c.show_in_menu, "checked")} style="width:auto"> Mostrar no menu · ${c.n} matérias no banco · acervo legado: ${c.legacy_count}</label><div class="actions"><button class="btn" name="_action" value="update">Salvar</button><button class="btn dark" name="_action" value="delete" onclick="return confirm('Excluir editoria? Matérias ficam sem editoria.')">Excluir</button></div></form></div>`)}` })}`;
    }, "/src/pages/admin/categorias.astro", void 0);
    $$file3 = "/home/hatch/workspace/sosaltoaraguaia/site/src/pages/admin/categorias.astro";
    $$url3 = "/admin/categorias/";
    page4 = () => categorias_exports;
  }
});

// dist/server/chunks/login_DSdDDbQV.mjs
var login_DSdDDbQV_exports = {};
__export(login_DSdDDbQV_exports, {
  page: () => page5
});
var login_exports, $$Login, $$file4, $$url4, page5;
var init_login_DSdDDbQV = __esm({
  "dist/server/chunks/login_DSdDDbQV.mjs"() {
    init_rolldown_runtime_DXqygftL();
    init_compiler_Deu7_a5X();
    init_astro_component_BSqb3B1p();
    init_AdminLayout_COnStrNg();
    init_db_eeLYNOGp();
    init_auth_DS0Vbp2();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    login_exports = /* @__PURE__ */ __exportAll({
      default: () => $$Login,
      file: () => $$file4,
      prerender: () => false,
      url: () => $$url4
    });
    createAstro("https://sosaltoaraguaia.com.br");
    $$Login = createComponent(async ($$result, $$props, $$slots) => {
      const Astro = $$result.createAstro($$props, $$slots);
      Astro.self = $$Login;
      let error3 = "";
      if (Astro.request.method === "POST") {
        const form = await Astro.request.formData();
        const email = String(form.get("email") || "").trim().toLowerCase();
        const password = String(form.get("password") || "");
        const db = await getDb();
        const user = db && await db.prepare("SELECT * FROM users WHERE email=? AND active=1").bind(email).first().catch(() => null);
        if (user && await verifyPassword(password, user.password_hash)) {
          const s2 = await createSession(user.id);
          await db.prepare(`UPDATE users SET last_login_at=datetime('now') WHERE id=?`).bind(user.id).run();
          return new Response(null, {
            status: 303,
            headers: {
              Location: "/admin/",
              "Set-Cookie": sessionCookie(s2.id, Astro.url.protocol === "https:")
            }
          });
        }
        error3 = "Login ou senha inv\xE1lidos.";
      }
      const count2 = await userCount();
      return renderTemplate`${renderComponent($$result, "AdminLayout", $$AdminLayout, { "title": "Entrar" }, { "default": ($$result2) => renderTemplate`${maybeRenderHead($$result2)}<div class="card" style="max-width:440px;margin:2rem auto"><h1>Painel do portal</h1>${count2 === 0 && renderTemplate`<p class="ok">Nenhum administrador ainda. <a href="/admin/setup/">Criar o primeiro admin</a> com o token de setup.</p>`}${error3 && renderTemplate`<p class="err">${error3}</p>`}<form method="post"><label>E-mail (login)<input name="email" type="email" required autocomplete="username"></label><label>Senha<input name="password" type="password" required autocomplete="current-password"></label><p><button class="btn" type="submit">Entrar</button></p></form></div>` })}`;
    }, "/src/pages/admin/login.astro", void 0);
    $$file4 = "/home/hatch/workspace/sosaltoaraguaia/site/src/pages/admin/login.astro";
    $$url4 = "/admin/login/";
    page5 = () => login_exports;
  }
});

// dist/server/chunks/logout_bUitbr0Z.mjs
var logout_bUitbr0Z_exports = {};
__export(logout_bUitbr0Z_exports, {
  page: () => page6
});
var logout_exports, $$Logout, $$file5, $$url5, page6;
var init_logout_bUitbr0Z = __esm({
  "dist/server/chunks/logout_bUitbr0Z.mjs"() {
    init_rolldown_runtime_DXqygftL();
    init_compiler_Deu7_a5X();
    init_astro_component_BSqb3B1p();
    init_db_eeLYNOGp();
    init_auth_DS0Vbp2();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    logout_exports = /* @__PURE__ */ __exportAll({
      default: () => $$Logout,
      file: () => $$file5,
      prerender: () => false,
      url: () => $$url5
    });
    createAstro("https://sosaltoaraguaia.com.br");
    $$Logout = createComponent(async ($$result, $$props, $$slots) => {
      const Astro = $$result.createAstro($$props, $$slots);
      Astro.self = $$Logout;
      if (Astro.request.method === "POST") {
        const user = await requireUser(Astro.request);
        const form = await Astro.request.formData();
        if (user && checkCsrf(Astro.request, form, user)) {
          const db = await getDb();
          const id = (Astro.request.headers.get("cookie") || "").match(/sos_session=([^;]+)/)?.[1];
          if (db && id) await db.prepare("DELETE FROM sessions WHERE id=?").bind(id).run();
        }
      }
      return new Response(null, {
        status: 303,
        headers: {
          Location: "/admin/login/",
          "Set-Cookie": "sos_session=; Path=/; HttpOnly; Max-Age=0"
        }
      });
    }, "/src/pages/admin/logout.astro", void 0);
    $$file5 = "/home/hatch/workspace/sosaltoaraguaia/site/src/pages/admin/logout.astro";
    $$url5 = "/admin/logout/";
    page6 = () => logout_exports;
  }
});

// dist/server/chunks/index_Cv1bQIuH.mjs
var index_Cv1bQIuH_exports = {};
__export(index_Cv1bQIuH_exports, {
  page: () => page7
});
var paginas_exports, $$Index3, $$file6, $$url6, page7;
var init_index_Cv1bQIuH = __esm({
  "dist/server/chunks/index_Cv1bQIuH.mjs"() {
    init_rolldown_runtime_DXqygftL();
    init_compiler_Deu7_a5X();
    init_astro_component_BSqb3B1p();
    init_AdminLayout_COnStrNg();
    init_db_eeLYNOGp();
    init_auth_DS0Vbp2();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    paginas_exports = /* @__PURE__ */ __exportAll({
      default: () => $$Index3,
      file: () => $$file6,
      prerender: () => false,
      url: () => $$url6
    });
    createAstro("https://sosaltoaraguaia.com.br");
    $$Index3 = createComponent(async ($$result, $$props, $$slots) => {
      const Astro = $$result.createAstro($$props, $$slots);
      Astro.self = $$Index3;
      const user = await requireUser(Astro.request);
      if (!user) return Astro.redirect("/admin/login/");
      if (guardPasswordChange(user, Astro.url.pathname)) return Astro.redirect("/admin/trocar-senha/");
      if (!can(user, "pages", "view")) return new Response("Sem permiss\xE3o para este m\xF3dulo.", { status: 403 });
      const db = await getDb();
      let error3 = "";
      if (Astro.request.method === "POST") {
        if (!can(user, "pages", "edit")) return new Response("Sem permiss\xE3o para editar.", { status: 403 });
        const form = await Astro.request.formData();
        if (!checkCsrf(Astro.request, form, user)) error3 = "Sess\xE3o expirada.";
        else try {
          if (form.get("_action") === "delete") await db.prepare("DELETE FROM pages WHERE id=?").bind(Number(form.get("id"))).run();
          else if (form.get("id")) await db.prepare(`UPDATE pages SET title=?,slug=?,body_html=?,seo_title=?,seo_description=?,status=?,updated_at=datetime('now') WHERE id=?`).bind(form.get("title"), slugify(String(form.get("slug") || form.get("title"))), form.get("body_html") || "", form.get("seo_title") || "", form.get("seo_description") || "", form.get("status"), Number(form.get("id"))).run();
          else await db.prepare("INSERT INTO pages(title,slug,body_html,seo_title,seo_description,status) VALUES(?,?,?,?,?,?)").bind(form.get("title"), slugify(String(form.get("slug") || form.get("title"))), form.get("body_html") || "", form.get("seo_title") || "", form.get("seo_description") || "", form.get("status")).run();
          return Astro.redirect("/admin/paginas/?ok=1");
        } catch (e2) {
          error3 = e2.message;
        }
      }
      const editId = Number(Astro.url.searchParams.get("edit")) || 0;
      const editing = editId && db ? await db.prepare("SELECT * FROM pages WHERE id=?").bind(editId).first() : null;
      const { results: pages } = db ? await db.prepare("SELECT * FROM pages ORDER BY title").all() : { results: [] };
      return renderTemplate`${renderComponent($$result, "AdminLayout", $$AdminLayout, {
        "title": "P\xE1ginas",
        "user": user
      }, { "default": ($$result2) => renderTemplate`${maybeRenderHead($$result2)}<h1>Páginas</h1>${error3 && renderTemplate`<p class="err">${error3}</p>`}<div class="card"><h3>${editing ? "Editar p\xE1gina" : "Nova p\xE1gina"}</h3><form method="post"><input type="hidden" name="_csrf"${addAttribute(user.csrf_token, "value")}>${editing && renderTemplate`<input type="hidden" name="id"${addAttribute(editing.id, "value")}>`}<div class="row"><label>Título<input name="title" required${addAttribute(editing?.title ?? "", "value")}></label><label>Slug<input name="slug"${addAttribute(editing?.slug ?? "", "value")}></label></div><label>Texto (rich text)<textarea class="rich" name="body_html">${editing?.body_html ?? ""}</textarea></label><div class="row"><label>SEO título<input name="seo_title"${addAttribute(editing?.seo_title ?? "", "value")}></label><label>Status<select name="status"><option value="published"${addAttribute(editing?.status !== "draft", "selected")}>Publicada</option><option value="draft"${addAttribute(editing?.status === "draft", "selected")}>Rascunho</option></select></label></div><label>SEO descrição<input name="seo_description"${addAttribute(editing?.seo_description ?? "", "value")}></label><p><button class="btn">Salvar página</button></p></form></div><div class="card"><table><tr><th>Título</th><th>Endereço</th><th>Status</th><th></th></tr>${pages.map((p) => renderTemplate`<tr><td>${p.title}</td><td>/${p.slug}/</td><td>${p.status}</td><td><a${addAttribute(`/admin/paginas/?edit=${p.id}`, "href")}>Editar</a><form method="post" style="display:inline" onsubmit="return confirm('Excluir página?')"><input type="hidden" name="_csrf"${addAttribute(user.csrf_token, "value")}><input type="hidden" name="id"${addAttribute(p.id, "value")}><button class="btn dark" name="_action" value="delete">Excluir</button></form></td></tr>`)}</table></div>` })}`;
    }, "/src/pages/admin/paginas/index.astro", void 0);
    $$file6 = "/home/hatch/workspace/sosaltoaraguaia/site/src/pages/admin/paginas/index.astro";
    $$url6 = "/admin/paginas/";
    page7 = () => paginas_exports;
  }
});

// dist/server/chunks/postSave_CaX-4kMn.mjs
async function savePost(form, user, id) {
  const db = await getDb();
  if (!db) throw new Error("Banco D1 n\xE3o ligado");
  const title2 = String(form.get("title") || "").trim();
  if (!title2) throw new Error("T\xEDtulo \xE9 obrigat\xF3rio.");
  let slug = slugify(String(form.get("slug") || "") || title2);
  if (await db.prepare("SELECT id FROM posts WHERE slug=? AND id IS NOT ?").bind(slug, id ?? -1).first()) slug = `${slug}-${Date.now().toString(36)}`;
  let coverUrl = String(form.get("cover_url") || "").trim();
  const coverFile = form.get("cover_file");
  if (coverFile && coverFile.size > 0) coverUrl = (await storeFile(coverFile, {
    alt: title2,
    caption: String(form.get("cover_caption") || ""),
    credit: String(form.get("cover_credit") || "")
  })).url;
  const body = String(form.get("body_html") || "");
  const youtubeId = String(form.get("youtube_id") || "").trim() || youtubeIdFrom(body);
  const status = [
    "draft",
    "published",
    "scheduled"
  ].includes(String(form.get("status"))) ? String(form.get("status")) : "draft";
  const publishedAtRaw = String(form.get("published_at") || "").trim();
  const publishedAt = publishedAtRaw ? publishedAtRaw.replace("T", " ") + (publishedAtRaw.length === 16 ? ":00" : "") : status === "published" ? (/* @__PURE__ */ new Date()).toISOString().slice(0, 19).replace("T", " ") : null;
  const vals = [
    title2,
    slug,
    String(form.get("excerpt") || ""),
    body,
    coverUrl,
    String(form.get("cover_caption") || ""),
    String(form.get("cover_credit") || ""),
    youtubeId,
    String(form.get("audio_url") || ""),
    Number(form.get("category_id")) || null,
    String(form.get("author") || user.name),
    user.id,
    String(form.get("source") || ""),
    String(form.get("tags") || ""),
    String(form.get("seo_title") || ""),
    String(form.get("seo_description") || ""),
    String(form.get("related_slugs") || ""),
    form.get("destaque") === "sim" ? 1 : 0,
    Number(form.get("destaque_order")) || 0,
    status,
    publishedAt
  ];
  if (id) {
    await db.prepare(`UPDATE posts SET title=?,slug=?,excerpt=?,body_html=?,cover_url=?,cover_caption=?,cover_credit=?,
      youtube_id=?,audio_url=?,category_id=?,author=?,author_id=?,source=?,tags=?,seo_title=?,seo_description=?,
      related_slugs=?,destaque=?,destaque_order=?,status=?,published_at=?,updated_at=datetime('now') WHERE id=?`).bind(...vals, id).run();
    return id;
  }
  return (await db.prepare(`INSERT INTO posts(title,slug,excerpt,body_html,cover_url,cover_caption,cover_credit,
    youtube_id,audio_url,category_id,author,author_id,source,tags,seo_title,seo_description,related_slugs,
    destaque,destaque_order,status,published_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) RETURNING id`).bind(...vals).first()).id;
}
var $$PostForm;
var init_postSave_CaX_4kMn = __esm({
  "dist/server/chunks/postSave_CaX-4kMn.mjs"() {
    init_compiler_Deu7_a5X();
    init_astro_component_BSqb3B1p();
    init_script_BFJ2YEZS();
    init_db_eeLYNOGp();
    init_storage_0hgEE7uY();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    createAstro("https://sosaltoaraguaia.com.br");
    $$PostForm = createComponent(($$result, $$props, $$slots) => {
      const Astro = $$result.createAstro($$props, $$slots);
      Astro.self = $$PostForm;
      const { post = {}, categories: categories2, csrf, error: error3 } = Astro.props;
      const dt = post.published_at ? String(post.published_at).slice(0, 16).replace(" ", "T") : "";
      return renderTemplate`${error3 && renderTemplate`${maybeRenderHead($$result)}<p class="err">${error3}</p>`}<form method="post" enctype="multipart/form-data"><input type="hidden" name="_csrf"${addAttribute(csrf, "value")}><div class="card"><label>Título *<input name="title" required${addAttribute(post.title ?? "", "value")}></label><div class="row"><label>Slug (endereço /slug/)<input name="slug"${addAttribute(post.slug ?? "", "value")} placeholder="gerado do título se vazio"></label><label>Categoria / editoria<select name="category_id">${categories2.map((c) => renderTemplate`<option${addAttribute(c.id, "value")}${addAttribute(post.category_id === c.id, "selected")}>${c.name}</option>`)}</select></label></div><label>Resenha / resumo<textarea name="excerpt" style="min-height:80px">${post.excerpt ?? ""}</textarea></label><label>Texto da matéria (rich text)<textarea class="rich" name="body_html" placeholder="Escreva o texto. Cole só o link do YouTube numa linha: vira player automático. Imagem: &lt;figure class=&quot;align-left|align-right|align-center&quot;&gt;&lt;img src=&quot;URL&quot;&gt;&lt;figcaption&gt;legenda&lt;/figcaption&gt;&lt;/figure&gt;">${post.body_html ?? ""}</textarea></label><div class="actions"><button type="button" class="btn ghost" data-insert="youtube">Inserir vídeo do YouTube</button><button type="button" class="btn ghost" data-insert="left">Imagem à esquerda</button><button type="button" class="btn ghost" data-insert="right">Imagem à direita</button><button type="button" class="btn ghost" data-insert="center">Imagem no centro</button></div><p class="hint">Sem foto de capa, a thumbnail do YouTube vira a capa automaticamente (como no WordPress). Foto manual sempre vence.</p></div><div class="card"><h3>Foto de capa / thumbnail</h3>${post.cover_url && renderTemplate`<p><img class="thumb"${addAttribute(post.cover_url, "src")} alt=""></p>`}<label>Enviar foto de capa<input type="file" name="cover_file" accept="image/*"></label><label>…ou URL da capa<input name="cover_url"${addAttribute(post.cover_url ?? "", "value")} placeholder="/images/... ou https://..."></label><div class="row"><label>Legenda da foto<input name="cover_caption"${addAttribute(post.cover_caption ?? "", "value")}></label><label>Crédito da foto<input name="cover_credit"${addAttribute(post.cover_credit ?? "", "value")}></label></div><div class="row"><label>Vídeo do YouTube (link ou ID)<input name="youtube_id"${addAttribute(post.youtube_id ?? "", "value")} placeholder="detectado do texto se vazio"></label><label>Áudio MP3 (URL)<input name="audio_url"${addAttribute(post.audio_url ?? "", "value")}></label></div></div><div class="card"><h3>Publicação</h3><div class="row"><label>Destaque na capa (slide/hero)?<select name="destaque"><option value="nao"${addAttribute(!post.destaque, "selected")}>Não</option><option value="sim"${addAttribute(!!post.destaque, "selected")}>Sim — entra no slide da capa</option></select></label><label>Ordem no destaque<input name="destaque_order" type="number"${addAttribute(post.destaque_order ?? 0, "value")}></label></div><p class="hint">Destaque é independente da categoria: qualquer matéria marcada “Sim” entra no hero.</p><div class="row"><label>Status<select name="status"><option value="draft"${addAttribute(post.status === "draft", "selected")}>Rascunho</option><option value="published"${addAttribute(!post.status || post.status === "published", "selected")}>Publicado</option><option value="scheduled"${addAttribute(post.status === "scheduled", "selected")}>Agendado</option></select></label><label>Data/hora de publicação<input name="published_at" type="datetime-local"${addAttribute(dt, "value")}></label></div><div class="row"><label>Autor<input name="author"${addAttribute(post.author ?? "", "value")}></label><label>Fonte<input name="source"${addAttribute(post.source ?? "", "value")}></label></div><label>Tags / palavras-chave (vírgula)<input name="tags"${addAttribute(post.tags ?? "", "value")}></label><label>Matérias relacionadas (slugs, vírgula)<input name="related_slugs"${addAttribute(post.related_slugs ?? "", "value")}></label><div class="row"><label>SEO — título<input name="seo_title"${addAttribute(post.seo_title ?? "", "value")}></label><label>SEO — descrição<input name="seo_description"${addAttribute(post.seo_description ?? "", "value")}></label></div><p><button class="btn" type="submit">Salvar matéria</button></p></div></form>${renderScript($$result, "/src/components/PostForm.astro?astro&type=script&index=0&lang.ts")}`;
    }, "/src/components/PostForm.astro", void 0);
  }
});

// dist/server/chunks/new_8gYv7O2a.mjs
var new_8gYv7O2a_exports = {};
__export(new_8gYv7O2a_exports, {
  page: () => page8
});
var new_exports, $$New, $$file7, $$url7, page8;
var init_new_8gYv7O2a = __esm({
  "dist/server/chunks/new_8gYv7O2a.mjs"() {
    init_rolldown_runtime_DXqygftL();
    init_compiler_Deu7_a5X();
    init_astro_component_BSqb3B1p();
    init_AdminLayout_COnStrNg();
    init_postSave_CaX_4kMn();
    init_db_eeLYNOGp();
    init_auth_DS0Vbp2();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    new_exports = /* @__PURE__ */ __exportAll({
      default: () => $$New,
      file: () => $$file7,
      prerender: () => false,
      url: () => $$url7
    });
    createAstro("https://sosaltoaraguaia.com.br");
    $$New = createComponent(async ($$result, $$props, $$slots) => {
      const Astro = $$result.createAstro($$props, $$slots);
      Astro.self = $$New;
      const user = await requireUser(Astro.request);
      if (!user) return Astro.redirect("/admin/login/");
      if (guardPasswordChange(user, Astro.url.pathname)) return Astro.redirect("/admin/trocar-senha/");
      if (!can(user, "posts", "edit")) return new Response("Sem permiss\xE3o para este m\xF3dulo.", { status: 403 });
      let error3 = "";
      if (Astro.request.method === "POST") {
        const form = await Astro.request.formData();
        if (!checkCsrf(Astro.request, form, user)) error3 = "Sess\xE3o expirada, recarregue.";
        else try {
          const id = await savePost(form, user);
          return Astro.redirect(`/admin/posts/${id}/?ok=1`);
        } catch (e2) {
          error3 = e2.message;
        }
      }
      const db = await getDb();
      const { results: categories2 } = db ? await db.prepare("SELECT * FROM categories ORDER BY sort_order,name").all() : { results: [] };
      return renderTemplate`${renderComponent($$result, "AdminLayout", $$AdminLayout, {
        "title": "Nova mat\xE9ria",
        "user": user
      }, { "default": ($$result2) => renderTemplate`${maybeRenderHead($$result2)}<h1>Nova matéria</h1>${renderComponent($$result2, "PostForm", $$PostForm, {
        "categories": categories2,
        "csrf": user.csrf_token,
        "error": error3
      })}` })}`;
    }, "/src/pages/admin/posts/new.astro", void 0);
    $$file7 = "/home/hatch/workspace/sosaltoaraguaia/site/src/pages/admin/posts/new.astro";
    $$url7 = "/admin/posts/new/";
    page8 = () => new_exports;
  }
});

// dist/server/chunks/_id__CZI8xjMN.mjs
var id_CZI8xjMN_exports = {};
__export(id_CZI8xjMN_exports, {
  page: () => page9
});
var _id__exports, $$Id, $$file8, $$url8, page9;
var init_id_CZI8xjMN = __esm({
  "dist/server/chunks/_id__CZI8xjMN.mjs"() {
    init_rolldown_runtime_DXqygftL();
    init_compiler_Deu7_a5X();
    init_astro_component_BSqb3B1p();
    init_AdminLayout_COnStrNg();
    init_postSave_CaX_4kMn();
    init_db_eeLYNOGp();
    init_auth_DS0Vbp2();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    _id__exports = /* @__PURE__ */ __exportAll({
      default: () => $$Id,
      file: () => $$file8,
      prerender: () => false,
      url: () => $$url8
    });
    createAstro("https://sosaltoaraguaia.com.br");
    $$Id = createComponent(async ($$result, $$props, $$slots) => {
      const Astro = $$result.createAstro($$props, $$slots);
      Astro.self = $$Id;
      const user = await requireUser(Astro.request);
      if (!user) return Astro.redirect("/admin/login/");
      if (guardPasswordChange(user, Astro.url.pathname)) return Astro.redirect("/admin/trocar-senha/");
      if (!can(user, "posts", "edit")) return new Response("Sem permiss\xE3o para este m\xF3dulo.", { status: 403 });
      const db = await getDb();
      const id = Number(Astro.params.id);
      let error3 = "";
      if (Astro.request.method === "POST") {
        const form = await Astro.request.formData();
        if (!checkCsrf(Astro.request, form, user)) error3 = "Sess\xE3o expirada, recarregue.";
        else if (form.get("_action") === "delete") {
          if (!can(user, "posts", "delete")) error3 = "Sem permiss\xE3o para excluir mat\xE9rias.";
          else {
            await db.prepare("DELETE FROM posts WHERE id=?").bind(id).run();
            return Astro.redirect("/admin/?excluida=1");
          }
        } else try {
          await savePost(form, user, id);
          return Astro.redirect(`/admin/posts/${id}/?ok=1`);
        } catch (e2) {
          error3 = e2.message;
        }
      }
      const post = db && await db.prepare("SELECT * FROM posts WHERE id=?").bind(id).first();
      if (!post) return new Response("Mat\xE9ria n\xE3o encontrada", { status: 404 });
      const { results: categories2 } = await db.prepare("SELECT * FROM categories ORDER BY sort_order,name").all();
      return renderTemplate`${renderComponent($$result, "AdminLayout", $$AdminLayout, {
        "title": "Editar mat\xE9ria",
        "user": user
      }, { "default": ($$result2) => renderTemplate`${maybeRenderHead($$result2)}<h1>Editar matéria</h1>${Astro.url.searchParams.get("ok") && renderTemplate`<p class="ok">Salvo. <a${addAttribute(`/${post.slug}/`, "href")} target="_blank">Ver no portal ↗</a></p>`}${renderComponent($$result2, "PostForm", $$PostForm, {
        "post": post,
        "categories": categories2,
        "csrf": user.csrf_token,
        "error": error3
      })}<div class="card"><h3>Excluir</h3><form method="post" onsubmit="return confirm('Excluir esta matéria definitivamente?')"><input type="hidden" name="_csrf"${addAttribute(user.csrf_token, "value")}><input type="hidden" name="_action" value="delete"><button class="btn dark" type="submit">Excluir matéria</button></form></div>` })}`;
    }, "/src/pages/admin/posts/[id].astro", void 0);
    $$file8 = "/home/hatch/workspace/sosaltoaraguaia/site/src/pages/admin/posts/[id].astro";
    $$url8 = "/admin/posts/[id]/";
    page9 = () => _id__exports;
  }
});

// dist/server/chunks/setup_DUcKL-hg.mjs
var setup_DUcKL_hg_exports = {};
__export(setup_DUcKL_hg_exports, {
  page: () => page10
});
var setup_exports, $$Setup, $$file9, $$url9, page10;
var init_setup_DUcKL_hg = __esm({
  "dist/server/chunks/setup_DUcKL-hg.mjs"() {
    init_rolldown_runtime_DXqygftL();
    init_compiler_Deu7_a5X();
    init_astro_component_BSqb3B1p();
    init_AdminLayout_COnStrNg();
    init_db_eeLYNOGp();
    init_auth_DS0Vbp2();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    setup_exports = /* @__PURE__ */ __exportAll({
      default: () => $$Setup,
      file: () => $$file9,
      prerender: () => false,
      url: () => $$url9
    });
    createAstro("https://sosaltoaraguaia.com.br");
    $$Setup = createComponent(async ($$result, $$props, $$slots) => {
      const Astro = $$result.createAstro($$props, $$slots);
      Astro.self = $$Setup;
      let error3 = "";
      let done = false;
      if (await userCount() > 0) return Astro.redirect("/admin/login/");
      if (Astro.request.method === "POST") {
        const form = await Astro.request.formData();
        const name = String(form.get("name") || "").trim();
        const email = String(form.get("email") || "").trim().toLowerCase();
        const password = String(form.get("password") || "");
        const token = String(form.get("token") || "");
        if (!await setupTokenOk(token)) error3 = "Token de setup inv\xE1lido ou secret ADMIN_SETUP_TOKEN n\xE3o configurado no Pages.";
        else if (!name || !email || password.length < 8) error3 = "Preencha nome, e-mail e senha com pelo menos 8 caracteres.";
        else {
          await (await getDb()).prepare("INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,?)").bind(name, email, await hashPassword(password), "super_admin").run();
          done = true;
        }
      }
      return renderTemplate`${renderComponent($$result, "AdminLayout", $$AdminLayout, { "title": "Primeiro admin" }, { "default": ($$result2) => renderTemplate`${maybeRenderHead($$result2)}<div class="card" style="max-width:520px;margin:2rem auto"><h1>Criar o super administrador geral</h1><p class="hint">Exige o token guardado no secret <code>ADMIN_SETUP_TOKEN</code> do Pages (fora do código). Depois de criar, remova ou rotacione o secret. A senha nunca passa pelo chat.</p>${error3 && renderTemplate`<p class="err">${error3}</p>`}${done ? renderTemplate`<p class="ok">Admin criado. <a href="/admin/login/">Entrar no painel</a></p>` : renderTemplate`<form method="post"><label>Token de setup<input name="token" type="password" required autocomplete="off"></label><label>Nome<input name="name" required></label><label>E-mail (login)<input name="email" type="email" required></label><label>Senha (mín. 8)<input name="password" type="password" required minlength="8" autocomplete="new-password"></label><p><button class="btn" type="submit">Criar admin</button></p></form>`}</div>` })}`;
    }, "/src/pages/admin/setup.astro", void 0);
    $$file9 = "/home/hatch/workspace/sosaltoaraguaia/site/src/pages/admin/setup.astro";
    $$url9 = "/admin/setup/";
    page10 = () => setup_exports;
  }
});

// dist/server/chunks/index_C7_kOXsX.mjs
var index_C7_kOXsX_exports = {};
__export(index_C7_kOXsX_exports, {
  page: () => page11
});
var trocar_senha_exports, $$Index4, $$file10, $$url10, page11;
var init_index_C7_kOXsX = __esm({
  "dist/server/chunks/index_C7_kOXsX.mjs"() {
    init_rolldown_runtime_DXqygftL();
    init_compiler_Deu7_a5X();
    init_astro_component_BSqb3B1p();
    init_AdminLayout_COnStrNg();
    init_db_eeLYNOGp();
    init_auth_DS0Vbp2();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    trocar_senha_exports = /* @__PURE__ */ __exportAll({
      default: () => $$Index4,
      file: () => $$file10,
      prerender: () => false,
      url: () => $$url10
    });
    createAstro("https://sosaltoaraguaia.com.br");
    $$Index4 = createComponent(async ($$result, $$props, $$slots) => {
      const Astro = $$result.createAstro($$props, $$slots);
      Astro.self = $$Index4;
      const user = await requireUser(Astro.request);
      if (!user) return Astro.redirect("/admin/login/");
      let error3 = "";
      if (Astro.request.method === "POST") {
        const form = await Astro.request.formData();
        const current = String(form.get("current") || "");
        const next = String(form.get("next") || "");
        const confirm = String(form.get("confirm") || "");
        const db = await getDb();
        const row = await db.prepare("SELECT password_hash FROM users WHERE id=?").bind(user.id).first();
        if (!checkCsrf(Astro.request, form, user)) error3 = "Sess\xE3o expirada.";
        else if (!await verifyPassword(current, row.password_hash)) error3 = "Senha atual/inicial incorreta.";
        else if (next.length < 8) error3 = "Nova senha com pelo menos 8 caracteres.";
        else if (next === current) error3 = "A nova senha n\xE3o pode ser igual \xE0 senha inicial.";
        else if (next !== confirm) error3 = "Confirma\xE7\xE3o n\xE3o confere.";
        else {
          await db.prepare("UPDATE users SET password_hash=?,must_change_password=0 WHERE id=?").bind(await hashPassword(next), user.id).run();
          return Astro.redirect("/admin/?senha=1");
        }
      }
      return renderTemplate`${renderComponent($$result, "AdminLayout", $$AdminLayout, {
        "title": "Trocar senha",
        "user": user
      }, { "default": ($$result2) => renderTemplate`${maybeRenderHead($$result2)}<div class="card" style="max-width:480px;margin:2rem auto"><h1>${user.must_change_password ? "Primeiro acesso: crie sua senha" : "Trocar senha"}</h1><p class="hint">A senha inicial foi definida pelo administrador. Agora defina a sua, própria.</p>${error3 && renderTemplate`<p class="err">${error3}</p>`}<form method="post"><input type="hidden" name="_csrf"${addAttribute(user.csrf_token, "value")}><label>Senha atual / inicial<input name="current" type="password" required autocomplete="current-password"></label><label>Nova senha<input name="next" type="password" required minlength="8" autocomplete="new-password"></label><label>Confirmar nova senha<input name="confirm" type="password" required autocomplete="new-password"></label><p><button class="btn">Salvar minha senha</button></p></form></div>` })}`;
    }, "/src/pages/admin/trocar-senha/index.astro", void 0);
    $$file10 = "/home/hatch/workspace/sosaltoaraguaia/site/src/pages/admin/trocar-senha/index.astro";
    $$url10 = "/admin/trocar-senha/";
    page11 = () => trocar_senha_exports;
  }
});

// dist/server/chunks/index_Dgc8EYxU.mjs
var index_Dgc8EYxU_exports = {};
__export(index_Dgc8EYxU_exports, {
  page: () => page12
});
var usuarios_exports, $$Index5, $$file11, $$url11, page12;
var init_index_Dgc8EYxU = __esm({
  "dist/server/chunks/index_Dgc8EYxU.mjs"() {
    init_rolldown_runtime_DXqygftL();
    init_compiler_Deu7_a5X();
    init_astro_component_BSqb3B1p();
    init_AdminLayout_COnStrNg();
    init_db_eeLYNOGp();
    init_auth_DS0Vbp2();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    usuarios_exports = /* @__PURE__ */ __exportAll({
      default: () => $$Index5,
      file: () => $$file11,
      prerender: () => false,
      url: () => $$url11
    });
    createAstro("https://sosaltoaraguaia.com.br");
    $$Index5 = createComponent(async ($$result, $$props, $$slots) => {
      const Astro = $$result.createAstro($$props, $$slots);
      Astro.self = $$Index5;
      const user = await requireUser(Astro.request);
      if (!user) return Astro.redirect("/admin/login/");
      if (guardPasswordChange(user, Astro.url.pathname)) return Astro.redirect("/admin/trocar-senha/");
      if (!isSuper(user)) return new Response("S\xF3 o super administrador gerencia acessos e permiss\xF5es.", { status: 403 });
      const db = await getDb();
      let error3 = "";
      let summary = "";
      function readPerms(form) {
        const perms = {};
        for (const m of MODULES) perms[m.key] = {
          view: !!form.get(`perm_${m.key}_view`),
          edit: !!form.get(`perm_${m.key}_edit`),
          delete: !!form.get(`perm_${m.key}_delete`)
        };
        return JSON.stringify(perms);
      }
      function makeSummary(name, email, pw) {
        return `Ol\xE1, ${name}! Seu acesso ao painel do SOS Alto Araguaia:
Painel: ${Astro.url.origin}/admin/
Login: ${email}
Senha inicial: ${pw}
No primeiro acesso o sistema pede para voc\xEA criar sua pr\xF3pria senha.`;
      }
      if (Astro.request.method === "POST") {
        const form = await Astro.request.formData();
        if (!checkCsrf(Astro.request, form, user)) error3 = "Sess\xE3o expirada.";
        else try {
          const action = form.get("_action");
          const id = Number(form.get("id"));
          const target = id ? await db.prepare("SELECT * FROM users WHERE id=?").bind(id).first() : null;
          if (action === "delete") {
            if (id === user.id) throw new Error("Ningu\xE9m exclui a si mesmo.");
            const supers = await db.prepare(`SELECT COUNT(*) n FROM users WHERE role='super_admin' AND active=1`).first();
            if (target?.role === "super_admin" && supers.n <= 1) throw new Error("N\xE3o \xE9 poss\xEDvel excluir o \xFAltimo super administrador.");
            await db.prepare("DELETE FROM sessions WHERE user_id=?").bind(id).run();
            await db.prepare("DELETE FROM users WHERE id=?").bind(id).run();
          } else if (action === "reset") {
            const pw = String(form.get("password") || "") || randomToken(9);
            if (pw.length < 8) throw new Error("Senha inicial com pelo menos 8 caracteres.");
            await db.prepare("UPDATE users SET password_hash=?,must_change_password=1 WHERE id=?").bind(await hashPassword(pw), id).run();
            await db.prepare("DELETE FROM sessions WHERE user_id=? AND user_id IS NOT ?").bind(id, user.id).run();
            summary = makeSummary(target.name, target.email, pw);
          } else if (action === "update") {
            const role = String(form.get("role") || "editor");
            const supers = await db.prepare(`SELECT COUNT(*) n FROM users WHERE role='super_admin' AND active=1`).first();
            if (target?.role === "super_admin" && role !== "super_admin" && supers.n <= 1) throw new Error("N\xE3o \xE9 poss\xEDvel rebaixar o \xFAltimo super administrador.");
            await db.prepare("UPDATE users SET name=?,email=?,role=?,active=?,permissions=? WHERE id=?").bind(form.get("name"), String(form.get("email")).toLowerCase(), role, form.get("active") ? 1 : 0, readPerms(form), id).run();
            if (!form.get("active")) await db.prepare("DELETE FROM sessions WHERE user_id=?").bind(id).run();
          } else {
            const pw = String(form.get("password") || "") || randomToken(9);
            if (pw.length < 8) throw new Error("Senha inicial com pelo menos 8 caracteres.");
            const email = String(form.get("email")).toLowerCase();
            await db.prepare("INSERT INTO users(name,email,password_hash,role,permissions,must_change_password) VALUES(?,?,?,?,?,1)").bind(form.get("name"), email, await hashPassword(pw), form.get("role") || "editor", readPerms(form)).run();
            summary = makeSummary(String(form.get("name")), email, pw);
          }
          if (!summary) return Astro.redirect("/admin/usuarios/?ok=1");
        } catch (e2) {
          error3 = e2.message;
        }
      }
      const { results: users } = db ? await db.prepare("SELECT id,name,email,role,active,permissions,must_change_password,last_login_at FROM users ORDER BY id").all() : { results: [] };
      const permOf = (u, mod, act) => {
        if (u?.role === "super_admin") return true;
        try {
          const p = JSON.parse(u?.permissions || "{}");
          if (p[mod]) return !!p[mod][act];
        } catch {
        }
        return u?.role === "admin" ? true : act !== "delete";
      };
      return renderTemplate`${renderComponent($$result, "AdminLayout", $$AdminLayout, {
        "title": "Usu\xE1rios e acessos",
        "user": user
      }, { "default": ($$result2) => renderTemplate`${maybeRenderHead($$result2)}<h1>Usuários, papéis e permissões</h1><p class="hint">Você é o <b>super administrador geral</b>: decide o que cada um vê, edita e exclui, por módulo. Só super admin concede módulos/papéis e mexe em outro super admin. Ninguém exclui a si mesmo nem o último super admin.</p>${error3 && renderTemplate`<p class="err">${error3}</p>`}${summary && renderTemplate`<div class="card"><h3>Resumo pronto para copiar e enviar (WhatsApp)</h3><textarea id="summary" readonly style="min-height:130px">${summary}</textarea><p><button class="btn" type="button" onclick="navigator.clipboard.writeText(document.getElementById('summary').value)">Copiar resumo</button></p><p class="hint">Mostrado uma vez. A senha inicial força troca no primeiro acesso.</p></div>`}<div class="card"><h3>Novo usuário</h3><form method="post"><input type="hidden" name="_csrf"${addAttribute(user.csrf_token, "value")}><div class="row"><label>Nome<input name="name" required></label><label>E-mail (login)<input name="email" type="email" required></label></div><div class="row"><label>Senha inicial/temporária (vazio = gerar)<input name="password" type="text" minlength="8"></label><label>Papel<select name="role"><option value="editor">Editor</option><option value="admin">Administrador</option><option value="super_admin">Super administrador</option></select></label></div><h4>Permissões por módulo</h4><table><tr><th>Módulo</th><th>Ver</th><th>Editar</th><th>Excluir</th></tr>${MODULES.map((m) => renderTemplate`<tr><td>${m.label}</td><td><input type="checkbox"${addAttribute(`perm_${m.key}_view`, "name")} checked style="width:auto"></td><td><input type="checkbox"${addAttribute(`perm_${m.key}_edit`, "name")} checked style="width:auto"></td><td><input type="checkbox"${addAttribute(`perm_${m.key}_delete`, "name")} style="width:auto"></td></tr>`)}</table><p><button class="btn">Criar usuário</button></p></form></div>${users.map((u) => renderTemplate`<div class="card"><form method="post"><input type="hidden" name="_csrf"${addAttribute(user.csrf_token, "value")}><input type="hidden" name="id"${addAttribute(u.id, "value")}><div class="row"><label>Nome<input name="name"${addAttribute(u.name, "value")}></label><label>E-mail (login)<input name="email"${addAttribute(u.email, "value")}></label></div><div class="row"><label>Papel<select name="role"><option value="editor"${addAttribute(u.role === "editor", "selected")}>Editor</option><option value="admin"${addAttribute(u.role === "admin", "selected")}>Administrador</option><option value="super_admin"${addAttribute(u.role === "super_admin", "selected")}>Super administrador</option></select></label><label><input type="checkbox" name="active"${addAttribute(!!u.active, "checked")} style="width:auto"> Acesso ativo${u.must_change_password ? " \xB7 aguardando primeiro acesso/troca de senha" : ""} · último login: ${u.last_login_at || "nunca"}</label></div><table><tr><th>Módulo</th><th>Ver</th><th>Editar</th><th>Excluir</th></tr>${MODULES.map((m) => renderTemplate`<tr><td>${m.label}</td><td><input type="checkbox"${addAttribute(`perm_${m.key}_view`, "name")}${addAttribute(permOf(u, m.key, "view"), "checked")} style="width:auto"></td><td><input type="checkbox"${addAttribute(`perm_${m.key}_edit`, "name")}${addAttribute(permOf(u, m.key, "edit"), "checked")} style="width:auto"></td><td><input type="checkbox"${addAttribute(`perm_${m.key}_delete`, "name")}${addAttribute(permOf(u, m.key, "delete"), "checked")} style="width:auto"></td></tr>`)}</table><div class="actions"><button class="btn" name="_action" value="update">Salvar</button><button class="btn dark" name="_action" value="delete" onclick="return confirm('Excluir este usuário definitivamente?')">Excluir usuário</button></div></form><form method="post" style="margin-top:1rem"><input type="hidden" name="_csrf"${addAttribute(user.csrf_token, "value")}><input type="hidden" name="id"${addAttribute(u.id, "value")}><label>Resetar senha inicial (vazio = gerar)<input name="password" type="text" minlength="8"></label><button class="btn ghost" name="_action" value="reset">Resetar senha e gerar resumo</button></form></div>`)}` })}`;
    }, "/src/pages/admin/usuarios/index.astro", void 0);
    $$file11 = "/home/hatch/workspace/sosaltoaraguaia/site/src/pages/admin/usuarios/index.astro";
    $$url11 = "/admin/usuarios/";
    page12 = () => usuarios_exports;
  }
});

// dist/server/chunks/index_DXi0Re2U.mjs
var index_DXi0Re2U_exports = {};
__export(index_DXi0Re2U_exports, {
  page: () => page13
});
var admin_exports, $$Index6, $$file12, $$url12, page13;
var init_index_DXi0Re2U = __esm({
  "dist/server/chunks/index_DXi0Re2U.mjs"() {
    init_rolldown_runtime_DXqygftL();
    init_compiler_Deu7_a5X();
    init_astro_component_BSqb3B1p();
    init_AdminLayout_COnStrNg();
    init_db_eeLYNOGp();
    init_auth_DS0Vbp2();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    admin_exports = /* @__PURE__ */ __exportAll({
      default: () => $$Index6,
      file: () => $$file12,
      prerender: () => false,
      url: () => $$url12
    });
    createAstro("https://sosaltoaraguaia.com.br");
    $$Index6 = createComponent(async ($$result, $$props, $$slots) => {
      const Astro = $$result.createAstro($$props, $$slots);
      Astro.self = $$Index6;
      const user = await requireUser(Astro.request);
      if (!user) return Astro.redirect("/admin/login/");
      if (guardPasswordChange(user, Astro.url.pathname)) return Astro.redirect("/admin/trocar-senha/");
      if (!can(user, "posts", "view")) return new Response("Sem permiss\xE3o para este m\xF3dulo.", { status: 403 });
      const db = await getDb();
      const q = Astro.url.searchParams.get("q") || "";
      const { results: posts } = db ? await db.prepare(`SELECT p.*,c.name cat FROM posts p LEFT JOIN categories c ON c.id=p.category_id
   WHERE (?='' OR p.title LIKE ?) ORDER BY p.published_at DESC,p.id DESC LIMIT 100`).bind(q, `%${q}%`).all() : { results: [] };
      return renderTemplate`${renderComponent($$result, "AdminLayout", $$AdminLayout, {
        "title": "Mat\xE9rias",
        "user": user
      }, { "default": ($$result2) => renderTemplate`${maybeRenderHead($$result2)}<h1>Matérias</h1><div class="actions"><a class="btn" href="/admin/posts/new/">Nova matéria</a><form method="get" style="display:flex;gap:.5rem"><input name="q"${addAttribute(q, "value")} placeholder="Buscar…"><button class="btn ghost">Buscar</button></form></div><div class="card" style="margin-top:1rem"><table><tr><th>Capa</th><th>Título</th><th>Editoria</th><th>Status</th><th>Destaque</th><th>Data</th><th></th></tr>${posts.map((p) => renderTemplate`<tr><td>${(p.cover_url || p.youtube_id) && renderTemplate`<img class="thumb"${addAttribute(p.cover_url || `https://i.ytimg.com/vi/${p.youtube_id}/hqdefault.jpg`, "src")} alt="">`}</td><td><b>${p.title}</b><br><span class="hint">/${p.slug}/</span></td><td>${p.cat}</td><td>${p.status}</td><td>${p.destaque ? `Sim (${p.destaque_order})` : "N\xE3o"}</td><td>${String(p.published_at || "").slice(0, 10)}</td><td><a${addAttribute(`/admin/posts/${p.id}/`, "href")}>Editar</a></td></tr>`)}</table>${posts.length === 0 && renderTemplate`<p class="hint">Nenhuma matéria no banco ainda.</p>`}</div>` })}`;
    }, "/src/pages/admin/index.astro", void 0);
    $$file12 = "/home/hatch/workspace/sosaltoaraguaia/site/src/pages/admin/index.astro";
    $$url12 = "/admin/";
    page13 = () => admin_exports;
  }
});

// dist/server/chunks/search_CLrNKOMm.mjs
var search_CLrNKOMm_exports = {};
__export(search_CLrNKOMm_exports, {
  page: () => page14
});
async function GET2({ url }) {
  const q = url.searchParams.get("q") || "";
  if (q.trim().length < 2) return Response.json([]);
  const { posts } = await listPosts({
    q,
    limit: 8
  });
  return Response.json(posts.map((p) => ({
    slug: p.slug,
    title: p.title,
    category: p.category,
    dateLabel: p.date ? fmtDate(p.date) : "",
    excerpt: p.excerpt,
    thumb: coverOf(p) || ""
  })));
}
var search_exports, page14;
var init_search_CLrNKOMm = __esm({
  "dist/server/chunks/search_CLrNKOMm.mjs"() {
    init_rolldown_runtime_DXqygftL();
    init_db_eeLYNOGp();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    search_exports = /* @__PURE__ */ __exportAll({
      GET: () => GET2,
      prerender: () => false
    });
    page14 = () => search_exports;
  }
});

// dist/server/chunks/PostCard_BWEGazab.mjs
var $$SearchBox, $$Header, $$Footer, $$Layout, $$PostCard;
var init_PostCard_BWEGazab = __esm({
  "dist/server/chunks/PostCard_BWEGazab.mjs"() {
    init_compiler_Deu7_a5X();
    init_astro_component_BSqb3B1p();
    init_script_BFJ2YEZS();
    init_db_eeLYNOGp();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    $$SearchBox = createComponent(($$result, $$props, $$slots) => {
      return renderTemplate`${maybeRenderHead($$result)}<div class="searchbox" data-search data-astro-cid-av774hkb><svg class="sicon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" data-astro-cid-av774hkb><circle cx="11" cy="11" r="7" data-astro-cid-av774hkb></circle><path d="m20 20-3.5-3.5" data-astro-cid-av774hkb></path></svg><input type="search" placeholder="Buscar matéria…" aria-label="Buscar matéria" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="search-results" data-search-input data-astro-cid-av774hkb><div class="search-results" id="search-results" role="listbox" hidden data-search-results data-astro-cid-av774hkb></div><script type="application/json" data-search-data>${unescapeHTML(JSON.stringify(searchIndex))}<\/script></div>${renderScript($$result, "/src/components/SearchBox.astro?astro&type=script&index=0&lang.ts")}`;
    }, "/src/components/SearchBox.astro", void 0);
    createAstro("https://sosaltoaraguaia.com.br");
    $$Header = createComponent(($$result, $$props, $$slots) => {
      const Astro = $$result.createAstro($$props, $$slots);
      Astro.self = $$Header;
      const { active } = Astro.props;
      const cat = (slug) => categories.find((c) => c.slug === slug);
      const menu = [
        {
          label: "Capa",
          href: "/",
          slug: "capa"
        },
        {
          label: "Mat\xE9rias",
          href: "/cat/materias/",
          slug: "materias"
        },
        {
          label: "Den\xFAncias",
          href: "/cat/denuncias/",
          slug: "denuncias"
        },
        {
          label: "Destaque",
          href: "/cat/destaque/",
          slug: "destaque"
        },
        {
          label: "Documentos Reveladores",
          href: "/cat/documentos-reveladores/",
          slug: "documentos-reveladores"
        },
        {
          label: "Situa\xE7\xE3o",
          href: "/cat/situacao/",
          slug: "situacao"
        },
        {
          label: "Opini\xE3o",
          href: "/cat/opiniao/",
          slug: "opiniao"
        },
        {
          label: "M\xEDdia",
          slug: "midia",
          children: [cat("videos"), cat("audios")]
        },
        {
          label: "Poder P\xFAblico",
          slug: "poder-publico",
          children: [
            cat("olho-vivo-na-prefeitura"),
            cat("olho-vivo-na-camara"),
            cat("orientacoes-da-cgu")
          ]
        }
      ];
      const waIcon = "M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3Z";
      return renderTemplate`${maybeRenderHead($$result)}<header class="masthead"><div class="wrap"><a class="logo" href="/" aria-label="SOS Alto Araguaia — capa"><img src="/brand/logo.png" alt="SOS Alto Araguaia"></a><img class="slogan-img" src="/brand/slogan.png" alt="Slogan do SOS Alto Araguaia"><div class="spacer"></div>${renderComponent($$result, "SearchBox", $$SearchBox, {})}<a class="whats"${addAttribute(portal.whatsappUrl, "href")} target="_blank" rel="noopener"${addAttribute(`WhatsApp do portal: ${portal.whatsappDisplay}`, "aria-label")}><svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path${addAttribute(waIcon, "d")}></path></svg><span class="whats-num">${portal.whatsappDisplay}</span></a></div></header><nav class="nav" aria-label="Editorias"><div class="wrap">${menu.map((item) => item.children ? renderTemplate`<div class="has-sub"><button type="button"${addAttribute(["nav-item", { active: item.children.some((c) => c.slug === active) }], "class:list")} aria-haspopup="true" aria-expanded="false" data-sub-btn>${item.label}<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="m6 9 6 6 6-6"></path></svg></button><div class="submenu" data-submenu>${item.children.map((c) => renderTemplate`<a${addAttribute(`/cat/${c.slug}/`, "href")}${addAttribute(active === c.slug ? "active" : "", "class")}>${c.name}<span class="sub-count">${c.count}</span></a>`)}</div></div>` : renderTemplate`<a${addAttribute(item.href, "href")}${addAttribute(["nav-item", { active: active === item.slug }], "class:list")}>${item.label}</a>`)}</div></nav><a class="whats-float"${addAttribute(portal.whatsappUrl, "href")} target="_blank" rel="noopener"${addAttribute(`Falar no WhatsApp: ${portal.whatsappDisplay}`, "aria-label")}><svg width="27" height="27" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path${addAttribute(waIcon, "d")}></path></svg></a>${renderScript($$result, "/src/components/Header.astro?astro&type=script&index=0&lang.ts")}`;
    }, "/src/components/Header.astro", void 0);
    $$Footer = createComponent(($$result, $$props, $$slots) => {
      return renderTemplate`${maybeRenderHead($$result)}<footer id="contato"><div class="wrap"><div class="foot-grid"><div><span class="foot-logo"><img src="/brand/logo.png" alt="SOS Alto Araguaia"></span><p>Fiscalização cidadã de Alto Araguaia — MT. Denúncias, documentos reveladores, áudios, vídeos e o acompanhamento das gestões municipais desde 2014.</p><p><a${addAttribute(portal.whatsappUrl, "href")} target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:.5rem;background:#128c4a;color:#fff;font-weight:800;padding:.6rem 1rem;border-radius:999px">WhatsApp · ${portal.whatsappDisplay}</a></p><p>Envie sua denúncia com fotos e documentos. ${portal.archiveNote}.</p></div><div><h4>Editorias</h4>${categories.map((c) => renderTemplate`<a${addAttribute(`/cat/${c.slug}/`, "href")}>${c.name} (${c.count})</a>`)}</div><div><h4>O portal</h4><a href="/">Capa</a><a href="/cat/materias/">Quem Somos</a><a href="/cat/materias/">Objetivo do Site</a><a href="/cat/materias/">Mapa de Alto Araguaia</a><a href="/cat/materias/">Política de Privacidade</a><a href="https://www.altoaraguaiaimoveis.com.br" target="_blank" rel="noopener">Alto Araguaia Imóveis</a></div></div><div class="copy"><span>© SOS Alto Araguaia — sosaltoaraguaia.com.br</span><span>Prévia do novo portal · conteúdo real do acervo 2014–2019</span></div></div></footer>`;
    }, "/src/components/Footer.astro", void 0);
    createAstro("https://sosaltoaraguaia.com.br");
    $$Layout = createComponent(($$result, $$props, $$slots) => {
      const Astro = $$result.createAstro($$props, $$slots);
      Astro.self = $$Layout;
      const { title: title2, description = "SOS Alto Araguaia \u2014 fiscaliza\xE7\xE3o cidad\xE3, den\xFAncias, documentos e mat\xE9rias sobre a administra\xE7\xE3o p\xFAblica de Alto Araguaia, MT.", active } = Astro.props;
      return renderTemplate`<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title2}</title><meta name="description"${addAttribute(description, "content")}><meta property="og:title"${addAttribute(title2, "content")}><meta property="og:description"${addAttribute(description, "content")}><meta property="og:type" content="website"><link rel="icon" href="/brand/logo.png"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=Newsreader:ital,opsz,wght@0,6..72,500;0,6..72,700;0,6..72,800;1,6..72,500;1,6..72,700&display=swap" rel="stylesheet">${renderHead($$result)}</head><body>${renderComponent($$result, "Header", $$Header, { "active": active })}<main>${renderSlot($$result, $$slots["default"])}</main>${renderComponent($$result, "Footer", $$Footer, {})}${renderScript($$result, "/src/layouts/Layout.astro?astro&type=script&index=0&lang.ts")}</body></html>`;
    }, "/src/layouts/Layout.astro", void 0);
    createAstro("https://sosaltoaraguaia.com.br");
    $$PostCard = createComponent(($$result, $$props, $$slots) => {
      const Astro = $$result.createAstro($$props, $$slots);
      Astro.self = $$PostCard;
      const { post, delay = 0 } = Astro.props;
      const cover = post.image ?? (post.youtube ? `https://i.ytimg.com/vi/${post.youtube}/hqdefault.jpg` : void 0);
      return renderTemplate`${maybeRenderHead($$result)}<article class="card" data-reveal${addAttribute(`--d:${delay}s`, "style")}>${cover && renderTemplate`<a class="thumb"${addAttribute(`/${post.slug}/`, "href")}><img${addAttribute(cover, "src")}${addAttribute(post.title, "alt")} loading="lazy"></a>`}<div class="body"><div class="meta"><span class="cat">${post.category}</span><span>${fmtDate(post.date)}</span></div><h3><a${addAttribute(`/${post.slug}/`, "href")}>${post.title}</a></h3>${post.excerpt && renderTemplate`<p>${post.excerpt}</p>`}</div></article>`;
    }, "/src/components/PostCard.astro", void 0);
  }
});

// dist/server/chunks/_slug__CfEwZKZD.mjs
var slug_CfEwZKZD_exports = {};
__export(slug_CfEwZKZD_exports, {
  page: () => page15
});
var _slug__exports, $$Slug, $$file13, $$url13, page15;
var init_slug_CfEwZKZD = __esm({
  "dist/server/chunks/_slug__CfEwZKZD.mjs"() {
    init_rolldown_runtime_DXqygftL();
    init_compiler_Deu7_a5X();
    init_astro_component_BSqb3B1p();
    init_PostCard_BWEGazab();
    init_db_eeLYNOGp();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    _slug__exports = /* @__PURE__ */ __exportAll({
      default: () => $$Slug,
      file: () => $$file13,
      prerender: () => false,
      url: () => $$url13
    });
    createAstro("https://sosaltoaraguaia.com.br");
    $$Slug = createComponent(async ($$result, $$props, $$slots) => {
      const Astro = $$result.createAstro($$props, $$slots);
      Astro.self = $$Slug;
      const slug = Astro.params.slug;
      const category = (await listCategories()).find((c) => c.slug === slug);
      if (!category) return new Response("Editoria n\xE3o encontrada", { status: 404 });
      const page20 = Math.max(1, Number(Astro.url.searchParams.get("pagina")) || 1);
      const perPage = 12;
      const { posts, total } = await listPosts({
        categorySlug: slug,
        limit: perPage,
        offset: (page20 - 1) * perPage
      });
      const pages = Math.max(1, Math.ceil(total / perPage));
      return renderTemplate`${renderComponent($$result, "Layout", $$Layout, {
        "title": `${category.name} | SOS Alto Araguaia`,
        "active": slug
      }, { "default": ($$result2) => renderTemplate`${maybeRenderHead($$result2)}<div class="wrap"><section class="block"><p class="eyebrow" data-reveal>Editoria</p><div class="sec-head" data-reveal><h2 style="font-size:2.4rem">${category.name}</h2><span class="count">${category.count} publicações no acervo · /cat/${slug}/</span></div>${posts.length > 0 ? renderTemplate`<div class="grid">${posts.map((p, i2) => renderTemplate`${renderComponent($$result2, "PostCard", $$PostCard, {
        "post": p,
        "delay": i2 * 0.06
      })}`)}</div>` : renderTemplate`<div class="preview-note" data-reveal>As matérias desta editoria entram na importação completa do WordPress.</div>`}${pages > 1 && renderTemplate`<nav class="actions" style="margin-top:1.5rem;display:flex;gap:.6rem">${page20 > 1 && renderTemplate`<a${addAttribute(`/cat/${slug}/?pagina=${page20 - 1}`, "href")}>← Anterior</a>`}<span>Página ${page20} de ${pages}</span>${page20 < pages && renderTemplate`<a${addAttribute(`/cat/${slug}/?pagina=${page20 + 1}`, "href")}>Próxima →</a>`}</nav>`}</section></div>` })}`;
    }, "/src/pages/cat/[slug].astro", void 0);
    $$file13 = "/home/hatch/workspace/sosaltoaraguaia/site/src/pages/cat/[slug].astro";
    $$url13 = "/cat/[slug]/";
    page15 = () => _slug__exports;
  }
});

// dist/server/chunks/_.._CX4hpxCo.mjs
var CX4hpxCo_exports = {};
__export(CX4hpxCo_exports, {
  page: () => page16
});
async function GET3({ params }) {
  const env3 = await getEnv();
  if (!env3.MEDIA) return new Response("R2 n\xE3o ativado", { status: 404 });
  const obj = await env3.MEDIA.get(params.key);
  if (!obj) return new Response("N\xE3o encontrado", { status: 404 });
  return new Response(obj.body, { headers: {
    "Content-Type": obj.httpMetadata?.contentType || "application/octet-stream",
    "Cache-Control": "public, max-age=86400"
  } });
}
var ____key__exports, page16;
var init_CX4hpxCo = __esm({
  "dist/server/chunks/_.._CX4hpxCo.mjs"() {
    init_rolldown_runtime_DXqygftL();
    init_db_eeLYNOGp();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    ____key__exports = /* @__PURE__ */ __exportAll({
      GET: () => GET3,
      prerender: () => false
    });
    page16 = () => ____key__exports;
  }
});

// dist/server/chunks/_filename__D2w6afxO.mjs
var filename_D2w6afxO_exports = {};
__export(filename_D2w6afxO_exports, {
  page: () => page17
});
async function GET4({ params }) {
  const db = await getDb();
  if (!db) return new Response("N\xE3o encontrado", { status: 404 });
  const row = await db.prepare("SELECT data,mime,filename FROM media WHERE id=?").bind(Number(params.id)).first();
  if (!row?.data) return new Response("N\xE3o encontrado", { status: 404 });
  return new Response(row.data, { headers: {
    "Content-Type": row.mime || "application/octet-stream",
    "Cache-Control": "public, max-age=86400"
  } });
}
var _filename__exports, page17;
var init_filename_D2w6afxO = __esm({
  "dist/server/chunks/_filename__D2w6afxO.mjs"() {
    init_rolldown_runtime_DXqygftL();
    init_db_eeLYNOGp();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    _filename__exports = /* @__PURE__ */ __exportAll({
      GET: () => GET4,
      prerender: () => false
    });
    page17 = () => _filename__exports;
  }
});

// dist/server/chunks/_slug__-_p9edrl.mjs
var slug_p9edrl_exports = {};
__export(slug_p9edrl_exports, {
  page: () => page18
});
var _slug__exports2, $$Slug2, $$file14, $$url14, page18;
var init_slug_p9edrl = __esm({
  "dist/server/chunks/_slug__-_p9edrl.mjs"() {
    init_rolldown_runtime_DXqygftL();
    init_compiler_Deu7_a5X();
    init_astro_component_BSqb3B1p();
    init_PostCard_BWEGazab();
    init_db_eeLYNOGp();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    _slug__exports2 = /* @__PURE__ */ __exportAll({
      default: () => $$Slug2,
      file: () => $$file14,
      prerender: () => false,
      url: () => $$url14
    });
    createAstro("https://sosaltoaraguaia.com.br");
    $$Slug2 = createComponent(async ($$result, $$props, $$slots) => {
      const Astro = $$result.createAstro($$props, $$slots);
      Astro.self = $$Slug2;
      const slug = Astro.params.slug;
      const post = await getPost(slug);
      const page20 = post ? null : await getPage(slug);
      if (!post && !page20) return new Response("N\xE3o encontrado", { status: 404 });
      const related = post ? (await listPosts({ limit: 12 })).posts.filter((p) => p.slug !== slug).slice(0, 3) : [];
      const cover = post ? coverOf(post) : void 0;
      const bodyHtml = post?.bodyHtml ? renderBody(post.bodyHtml) : page20 ? renderBody(page20.body_html) : "";
      return renderTemplate`${post ? renderTemplate`${renderComponent($$result, "Layout", $$Layout, {
        "title": post.seoTitle || `${post.title} | SOS Alto Araguaia`,
        "description": post.seoDescription || post.excerpt,
        "active": "materias"
      }, { "default": ($$result2) => renderTemplate`${maybeRenderHead($$result2)}<article class="article"><div class="meta" data-reveal><span class="cat">${post.category}</span>${post.date && renderTemplate`<span>${fmtDate(post.date)}</span>`}<span>Alto Araguaia — MT</span>${post.author && renderTemplate`<span>Por ${post.author}</span>`}</div><h1 data-reveal>${post.title}</h1>${post.excerpt && renderTemplate`<p class="lead" data-reveal>${post.excerpt}</p>`}<div class="share" data-reveal><a class="wa"${addAttribute(`https://wa.me/?text=${encodeURIComponent(post.title + " \u2014 SOS Alto Araguaia")}`, "href")} target="_blank" rel="noopener">Compartilhar no WhatsApp</a><a href="/">Voltar para a capa</a></div>${cover && renderTemplate`<figure data-reveal><img${addAttribute(cover, "src")}${addAttribute(post.title, "alt")}>${(post.coverCaption || post.coverCredit) && renderTemplate`<figcaption style="font-size:.85rem;color:#6b665c;margin-top:.5rem">${post.coverCaption}${post.coverCredit && ` \xB7 Foto: ${post.coverCredit}`}</figcaption>`}</figure>`}${post.youtube && !bodyHtml.includes("youtube-nocookie") && renderTemplate`<figure data-reveal><div style="aspect-ratio:16/9;border-radius:14px;overflow:hidden"><iframe${addAttribute(`https://www.youtube-nocookie.com/embed/${post.youtube}`, "src")}${addAttribute(post.title, "title")} loading="lazy" allowfullscreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" style="width:100%;height:100%;border:0"></iframe></div></figure>`}${post.audio && renderTemplate`<figure data-reveal><audio controls preload="none"${addAttribute(post.audio, "src")} style="width:100%"></audio></figure>`}<div class="prose" data-reveal>${unescapeHTML(bodyHtml || `<p>${post.excerpt || "Mat\xE9ria do acervo do SOS Alto Araguaia."}</p>`)}</div>${post.source && renderTemplate`<p class="hint">Fonte: ${post.source}</p>`}${post.tags && renderTemplate`<p class="hint">Palavras-chave: ${post.tags}</p>`}<div class="sec-head"><h2>Continue lendo</h2></div><div class="grid">${related.map((p, i2) => renderTemplate`${renderComponent($$result2, "PostCard", $$PostCard, {
        "post": p,
        "delay": i2 * 0.06
      })}`)}</div></article>` })}` : renderTemplate`${renderComponent($$result, "Layout", $$Layout, {
        "title": page20.seo_title || `${page20.title} | SOS Alto Araguaia`,
        "description": page20.seo_description
      }, { "default": ($$result2) => renderTemplate`<article class="article"><h1 data-reveal>${page20.title}</h1><div class="prose" data-reveal>${unescapeHTML(bodyHtml)}</div></article>` })}`}`;
    }, "/src/pages/[slug].astro", void 0);
    $$file14 = "/home/hatch/workspace/sosaltoaraguaia/site/src/pages/[slug].astro";
    $$url14 = "/[slug]/";
    page18 = () => _slug__exports2;
  }
});

// dist/server/chunks/index_CNPMcbmV.mjs
var index_CNPMcbmV_exports = {};
__export(index_CNPMcbmV_exports, {
  page: () => page19
});
var $$HeroSlider, $$GestaoLightbox, pages_exports, $$Index7, $$file15, page19;
var init_index_CNPMcbmV = __esm({
  "dist/server/chunks/index_CNPMcbmV.mjs"() {
    init_rolldown_runtime_DXqygftL();
    init_compiler_Deu7_a5X();
    init_astro_component_BSqb3B1p();
    init_script_BFJ2YEZS();
    init_PostCard_BWEGazab();
    init_db_eeLYNOGp();
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    createAstro("https://sosaltoaraguaia.com.br");
    $$HeroSlider = createComponent(($$result, $$props, $$slots) => {
      const Astro = $$result.createAstro($$props, $$slots);
      Astro.self = $$HeroSlider;
      const { slides } = Astro.props;
      const cover = (p) => p.cover ?? p.image ?? (p.youtube ? `https://i.ytimg.com/vi/${p.youtube}/hqdefault.jpg` : "");
      return renderTemplate`${maybeRenderHead($$result)}<section class="hero-slider" data-hero-slider aria-roledescription="carrossel" aria-label="Matérias principais da capa" tabindex="0" data-astro-cid-5auvlcfn><div class="slides" data-astro-cid-5auvlcfn>${slides.map((p, i2) => renderTemplate`<a${addAttribute(["slide", { active: i2 === 0 }], "class:list")}${addAttribute(p.href ?? `/${p.slug}/`, "href")} data-slide${addAttribute(i2 === 0 ? "false" : "true", "aria-hidden")}${addAttribute(i2 === 0 ? 0 : -1, "tabindex")}${addAttribute(`${i2 + 1} de ${slides.length}: ${p.title}`, "aria-label")} data-astro-cid-5auvlcfn><div class="photo" data-astro-cid-5auvlcfn><img class="backdrop"${addAttribute(cover(p), "src")} alt="" aria-hidden="true"${addAttribute(i2 === 0 ? "eager" : "lazy", "loading")} data-astro-cid-5auvlcfn><img class="fg"${addAttribute(cover(p), "src")}${addAttribute(p.title, "alt")}${addAttribute(i2 === 0 ? "eager" : "lazy", "loading")} data-astro-cid-5auvlcfn></div>${!p.hideText && renderTemplate`<div class="txt" data-astro-cid-5auvlcfn><h1 data-astro-cid-5auvlcfn>${p.title}</h1>${p.excerpt && renderTemplate`<p data-astro-cid-5auvlcfn>${p.excerpt}</p>`}</div>`}</a>`)}</div><button class="arrow prev" type="button" data-prev aria-label="Matéria anterior" data-astro-cid-5auvlcfn><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" data-astro-cid-5auvlcfn><path d="M15 18l-6-6 6-6" data-astro-cid-5auvlcfn></path></svg></button><button class="arrow next" type="button" data-next aria-label="Próxima matéria" data-astro-cid-5auvlcfn><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" data-astro-cid-5auvlcfn><path d="M9 6l6 6-6 6" data-astro-cid-5auvlcfn></path></svg></button><div class="thumbs" role="tablist" aria-label="Matérias do slide"${addAttribute(`grid-template-columns:repeat(${slides.length},1fr) auto`, "style")} data-astro-cid-5auvlcfn>${slides.map((p, i2) => renderTemplate`<button type="button"${addAttribute(["thumb-btn", { active: i2 === 0 }], "class:list")}${addAttribute(i2, "data-dot")}${addAttribute(`Ir para: ${p.title}`, "aria-label")}${addAttribute(i2 === 0 ? "true" : "false", "aria-current")} data-astro-cid-5auvlcfn><img${addAttribute(cover(p), "src")} alt="" loading="lazy" data-astro-cid-5auvlcfn><span data-astro-cid-5auvlcfn>${p.title}</span></button>`)}<span class="counter" data-counter aria-live="polite" data-astro-cid-5auvlcfn>1 / ${slides.length}</span></div><div class="progress" aria-hidden="true" data-astro-cid-5auvlcfn><span data-progress data-astro-cid-5auvlcfn></span></div></section>${renderScript($$result, "/src/components/HeroSlider.astro?astro&type=script&index=0&lang.ts")}`;
    }, "/src/components/HeroSlider.astro", void 0);
    $$GestaoLightbox = createComponent(($$result, $$props, $$slots) => {
      return renderTemplate`${maybeRenderHead($$result)}<div class="lightbox" data-lightbox-root hidden role="dialog" aria-modal="true" aria-label="Foto completa da gestão" data-astro-cid-7p3oolpr><button class="lb-close" type="button" data-lb-close aria-label="Fechar" data-astro-cid-7p3oolpr>✕</button><button class="lb-arrow prev" type="button" data-lb-prev aria-label="Foto anterior" data-astro-cid-7p3oolpr><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" data-astro-cid-7p3oolpr><path d="M15 18l-6-6 6-6" data-astro-cid-7p3oolpr></path></svg></button><figure class="lb-stage" data-astro-cid-7p3oolpr><img data-lb-img alt="" data-astro-cid-7p3oolpr><figcaption data-astro-cid-7p3oolpr><span data-lb-caption data-astro-cid-7p3oolpr></span><span class="lb-counter" data-lb-counter data-astro-cid-7p3oolpr></span></figcaption></figure><button class="lb-arrow next" type="button" data-lb-next aria-label="Próxima foto" data-astro-cid-7p3oolpr><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" data-astro-cid-7p3oolpr><path d="M9 6l6 6-6 6" data-astro-cid-7p3oolpr></path></svg></button></div>${renderScript($$result, "/src/components/GestaoLightbox.astro?astro&type=script&index=0&lang.ts")}`;
    }, "/src/components/GestaoLightbox.astro", void 0);
    pages_exports = /* @__PURE__ */ __exportAll({
      default: () => $$Index7,
      file: () => $$file15,
      prerender: () => false,
      url: () => ""
    });
    $$Index7 = createComponent(async ($$result, $$props, $$slots) => {
      const [hero, dest, mat, den, aud, vid] = await Promise.all([
        listPosts({
          destaque: true,
          limit: 7
        }),
        listPosts({
          categorySlug: "destaque",
          limit: 6
        }),
        listPosts({
          categorySlug: "materias",
          limit: 4
        }),
        listPosts({
          categorySlug: "denuncias",
          limit: 4
        }),
        listPosts({
          categorySlug: "audios",
          limit: 4
        }),
        listPosts({
          categorySlug: "videos",
          limit: 3
        })
      ]);
      const heroSlides = hero.posts;
      const destaques2 = dest.posts;
      const latest2 = mat.posts;
      const denuncias2 = den.posts;
      const audios2 = aud.posts;
      const videos2 = vid.posts;
      let dbBanners = [];
      try {
        const db = await getDb();
        if (db) dbBanners = (await db.prepare("SELECT * FROM banners WHERE active=1 ORDER BY position,sort_order,id").all()).results;
      } catch {
      }
      const camp = dbBanners.filter((b) => b.position === "campanha");
      const inst = dbBanners.filter((b) => b.position === "institucional");
      const rodape = dbBanners.find((b) => b.position === "rodape");
      const gest = dbBanners.filter((b) => b.position === "gestao");
      const bannerList = inst.length ? inst.map((b) => ({
        name: b.title,
        img: b.image_url,
        href: b.link_url
      })) : banners;
      const gestaoList = gest.length ? [{
        periodo: "Gest\xE3o 2017/2020",
        subtitulo: "A\xE7\xF5es e manobras que preocupam",
        prefeitoImg: gest.find((b) => b.key === "gestao2017-prefeito")?.image_url || gestoes[0].prefeitoImg,
        imagens: gest.filter((b) => b.key.startsWith("gestao2017-") && b.key !== "gestao2017-prefeito").map((b) => b.image_url)
      }, {
        periodo: "Gest\xE3o 2013/2016",
        subtitulo: "Marcada por incoer\xEAncias e abusos",
        prefeitoImg: gest.find((b) => b.key === "gestao2013-prefeito")?.image_url || gestoes[1].prefeitoImg,
        imagens: gest.filter((b) => b.key.startsWith("gestao2013-") && b.key !== "gestao2013-prefeito").map((b) => b.image_url)
      }] : gestoes;
      const campMain = camp.filter((b) => !b.key.startsWith("ultima-pedra") && b.key !== "viciotemcura");
      const up = camp.find((b) => b.key === "ultima-pedra");
      const upYt = camp.find((b) => b.key === "ultima-pedra-youtube");
      const upCura = camp.find((b) => b.key === "viciotemcura");
      return renderTemplate`${renderComponent($$result, "Layout", $$Layout, {
        "title": "SOS Alto Araguaia \u2014 fiscaliza\xE7\xE3o cidad\xE3 de Alto Araguaia, MT",
        "active": "capa"
      }, { "default": ($$result2) => renderTemplate`${maybeRenderHead($$result2)}<div class="wrap"><section class="hero"><div data-reveal>${renderComponent($$result2, "HeroSlider", $$HeroSlider, { "slides": heroSlides })}</div></section><section class="block"><div class="sec-head" data-reveal><h2>Destaque</h2><span class="count">as matérias em destaque da capa</span><a class="more" href="/cat/destaque/">Ver editoria →</a></div><div class="grid">${destaques2.map((p, i2) => renderTemplate`${renderComponent($$result2, "PostCard", $$PostCard, {
        "post": p,
        "delay": i2 * 0.06
      })}`)}</div></section><section class="block"><div class="sec-head" data-reveal><h2>As gestões sob fiscalização</h2><span class="count">os blocos da capa, mantidos</span></div><div class="gestoes-stack">${gestaoList.map((g, i2) => renderTemplate`<article class="gestao" data-reveal${addAttribute(`--d:${i2 * 0.1}s`, "style")}><div class="head"><p class="eyebrow">Prefeitura e Câmara</p><h3>${g.periodo}</h3><p class="sub">${g.subtitulo}</p></div><div class="gestao-photos"><figure class="prefeito"><a${addAttribute(g.prefeitoImg, "href")} data-lightbox${addAttribute(`gestao-${i2}`, "data-group")} data-index="0"${addAttribute(`Prefeito \u2014 ${g.periodo}`, "data-caption")} title="Ver foto completa"><img${addAttribute(g.prefeitoImg, "src")}${addAttribute(`Prefeito \u2014 ${g.periodo}`, "alt")} loading="lazy"></a><figcaption>Prefeito</figcaption></figure><div class="vereadores"><p class="vlabel">Vereadores</p>${g.imagens.map((src, j) => renderTemplate`<a${addAttribute(src, "href")} data-lightbox${addAttribute(`gestao-${i2}`, "data-group")}${addAttribute(j + 1, "data-index")}${addAttribute(`Vereadores \u2014 ${g.periodo}`, "data-caption")} title="Ver foto completa dos vereadores"><img${addAttribute(src, "src")}${addAttribute(`Vereadores \u2014 ${g.periodo}`, "alt")} loading="lazy"></a>`)}<p class="vhint">Toque numa foto para abrir e navegar entre as fotos da gestão, completas e sem corte.</p></div></div></article>`)}</div></section><section class="block"><div class="sec-head" data-reveal><h2>Matérias</h2><span class="count">230 publicações no acervo</span><a class="more" href="/cat/materias/">Ver editoria →</a></div><div class="grid">${latest2.slice(0, 3).map((p, i2) => renderTemplate`${renderComponent($$result2, "PostCard", $$PostCard, {
        "post": p,
        "delay": i2 * 0.06
      })}`)}</div></section><section class="block"><div class="denuncias-audios"><div><div class="sec-head" data-reveal><h2>Denúncias</h2><a class="more" href="/cat/denuncias/">Ver editoria →</a></div>${denuncias2.map((p, i2) => renderTemplate`<article class="denuncia" data-reveal${addAttribute(`--d:${i2 * 0.06}s`, "style")}><span class="num">${String(i2 + 1).padStart(2, "0")}</span><div><div class="meta"><span class="cat">${p.category}</span><span>${fmtDate(p.date)}</span></div><h3><a${addAttribute(`/${p.slug}/`, "href")}>${p.title}</a></h3>${p.excerpt && renderTemplate`<p>${p.excerpt}</p>`}</div></article>`)}<div class="denuncia-callout" data-reveal><h3>Tem uma denúncia?</h3><p>Envie fotos, documentos e áudios pelo WhatsApp do portal. Fiscalização cidadã se faz com prova.</p><a href="https://wa.me/5566996772204?text=Ol%C3%A1%2C%20estou%20vindo%20do%20site%20SOS%20Alto%20Araguaia" target="_blank" rel="noopener">Enviar pelo WhatsApp · (66) 99677-2204</a></div></div><div><div class="sec-head" data-reveal><h2>Áudios</h2><a class="more" href="/cat/audios/">Ver editoria →</a></div><div class="audios-grid">${audios2.map((p, i2) => renderTemplate`<article class="card audio-card" data-reveal${addAttribute(`--d:${i2 * 0.06}s; margin-bottom:1rem`, "style")}><div class="body"><div class="meta"><span class="cat">${p.category}</span><span>${fmtDate(p.date)}</span></div><h3><a${addAttribute(`/${p.slug}/`, "href")}>${p.title}</a></h3><p>${p.excerpt}</p><audio controls preload="none"${addAttribute(p.audio, "src")}></audio></div></article>`)}</div></div></div></section><section class="block"><div class="sec-head" data-reveal><h2>Vídeos</h2><span class="count">19 publicações no acervo</span><a class="more" href="/cat/videos/">Ver editoria →</a></div><div class="grid">${videos2.map((p, i2) => renderTemplate`<article class="card video-card" data-reveal${addAttribute(`--d:${i2 * 0.06}s`, "style")}><a class="thumb"${addAttribute(`/${p.slug}/`, "href")}><img${addAttribute(p.image ?? `https://i.ytimg.com/vi/${p.youtube}/hqdefault.jpg`, "src")}${addAttribute(p.title, "alt")} loading="lazy"><span class="play"><span><svg width="22" height="22" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z"></path></svg></span></span></a><div class="body"><div class="meta"><span class="cat">${p.category}</span><span>${fmtDate(p.date)}</span></div><h3>${p.title}</h3>${p.excerpt && renderTemplate`<p>${p.excerpt}</p>`}</div></article>`)}</div></section><section class="block"><div class="sec-head" data-reveal><h2>Informações e fiscalização</h2><span class="count">os links da capa original, todos mantidos</span></div><nav class="info-links" aria-label="Informações e fiscalização">${infoLinks.map((l, i2) => renderTemplate`<a${addAttribute(l.href, "href")} data-reveal${addAttribute(`--d:${i2 * 0.04}s`, "style")}><span>${l.label}</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></a>`)}</nav></section><section class="block"><div class="sec-head" data-reveal><h2>Campanhas da capa</h2><span class="count">completas, sem corte, como no portal atual</span></div><div class="campaign-stack">${(campMain.length ? campMain : [{
        key: "nao-reeleja",
        title: "N\xE3o reeleja ningu\xE9m",
        image_url: "/images/banner-nao-reeleja.jpg",
        link_url: "/cat/materias/"
      }, {
        key: "imoveis",
        title: "Alto Araguaia Im\xF3veis",
        image_url: "/images/banner-imoveis.png",
        link_url: "https://www.altoaraguaiaimoveis.com.br"
      }]).map((b) => renderTemplate`<a${addAttribute(`campaign-card ${b.key === "nao-reeleja" ? "reeleja" : "wide"}`, "class")}${addAttribute(b.link_url || "#", "href")}${addAttribute(b.link_url?.startsWith("http") ? "_blank" : void 0, "target")} rel="noopener" data-reveal><img${addAttribute(b.image_url, "src")}${addAttribute(b.title, "alt")} loading="lazy"></a>`)}<div class="campaign-card wide ultima-pedra" data-reveal><a class="up-main"${addAttribute(up?.link_url || "http://www.viciotemcura.com", "href")} target="_blank" rel="noopener"${addAttribute(up?.title || "A \xDAltima Pedra", "aria-label")}><img${addAttribute(up?.image_url || "/images/banner-ultima-pedra-fundo.jpg", "src")}${addAttribute(up?.title || "A \xDAltima Pedra \u2014 v\xEDcios t\xEAm cura", "alt")} loading="lazy"></a><a class="up-youtube"${addAttribute(upYt?.link_url || "https://www.youtube.com/channel/UCD8ighA1eepLv0Ye7p_NPEg", "href")} target="_blank" rel="noopener" aria-label="Canal no YouTube"><img${addAttribute(upYt?.image_url || "/images/banner-youtube.gif", "src")} alt="YouTube" loading="lazy"></a><a class="up-cura"${addAttribute(upCura?.link_url || "http://www.viciotemcura.com", "href")} target="_blank" rel="noopener" aria-label="Vício tem cura"><img${addAttribute(upCura?.image_url || "/images/banner-viciotemcura.png", "src")} alt="Vício tem cura" loading="lazy"></a></div></div></section><section class="block" style="padding-bottom:1rem"><div class="sec-head" data-reveal><h2>Órgãos e movimentos</h2><span class="count">links institucionais da capa, todos mantidos</span></div><div class="banners">${bannerList.map((b, i2) => renderTemplate`<a class="banner"${addAttribute(b.href, "href")} target="_blank" rel="noopener" data-reveal${addAttribute(`--d:${i2 * 0.04}s`, "style")}><img${addAttribute(b.img, "src")}${addAttribute(b.name, "alt")} loading="lazy"><span>${b.name}</span></a>`)}</div><a class="nao-erreis"${addAttribute(rodape?.link_url || "/cat/materias/", "href")} data-reveal><img${addAttribute(rodape?.image_url || "/images/banner-nao-erreis.png", "src")} alt="Não erreis: Deus não se deixa escarnecer; porque tudo que o homem semear, isso também ceifará — Gálatas 6:7" loading="lazy"></a><div class="preview-note" data-reveal><strong>Portal em migração:</strong> acervo real de 332 matérias, 22 páginas e ~1.495 arquivos (2014–2019). A importação completa entra com o banco e os uploads do WordPress; o painel de publicação já está ativo em /admin/.</div></section></div>${renderComponent($$result2, "GestaoLightbox", $$GestaoLightbox, {})}` })}`;
    }, "/src/pages/index.astro", void 0);
    $$file15 = "/home/hatch/workspace/sosaltoaraguaia/site/src/pages/index.astro";
    page19 = () => pages_exports;
  }
});

// dist/server/chunks/noop-entrypoint_Cx5UkKLo.mjs
var noop_entrypoint_Cx5UkKLo_exports = {};
__export(noop_entrypoint_Cx5UkKLo_exports, {
  server: () => server
});
var server;
var init_noop_entrypoint_Cx5UkKLo = __esm({
  "dist/server/chunks/noop-entrypoint_Cx5UkKLo.mjs"() {
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    server = {};
  }
});

// dist/server/virtual_astro_middleware.mjs
var virtual_astro_middleware_exports = {};
__export(virtual_astro_middleware_exports, {
  onRequest: () => onRequest
});
var onRequest;
var init_virtual_astro_middleware = __esm({
  "dist/server/virtual_astro_middleware.mjs"() {
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    onRequest = (_, next) => next();
  }
});

// dist/server/chunks/_virtual_astro_session-driver_CPZhEqd2.mjs
var virtual_astro_session_driver_CPZhEqd2_exports = {};
__export(virtual_astro_session_driver_CPZhEqd2_exports, {
  default: () => _virtual_astro_session_driver_default
});
var _virtual_astro_session_driver_default;
var init_virtual_astro_session_driver_CPZhEqd2 = __esm({
  "dist/server/chunks/_virtual_astro_session-driver_CPZhEqd2.mjs"() {
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    _virtual_astro_session_driver_default = null;
  }
});

// dist/server/chunks/_virtual_astro_server-island-manifest_CddHi3Kr.mjs
var virtual_astro_server_island_manifest_CddHi3Kr_exports = {};
__export(virtual_astro_server_island_manifest_CddHi3Kr_exports, {
  serverIslandMap: () => serverIslandMap,
  serverIslandNameMap: () => serverIslandNameMap
});
var serverIslandMap, serverIslandNameMap;
var init_virtual_astro_server_island_manifest_CddHi3Kr = __esm({
  "dist/server/chunks/_virtual_astro_server-island-manifest_CddHi3Kr.mjs"() {
    globalThis.process ??= {};
    globalThis.process.env ??= {};
    serverIslandMap = /* @__PURE__ */ new Map([]);
    serverIslandNameMap = /* @__PURE__ */ new Map([]);
  }
});

// dist/server/entry.mjs
init_compiler_Deu7_a5X();
init_astro_assets_B_OM_ycn();
import { EventEmitter } from "node:events";
import { Writable } from "node:stream";
import "cloudflare:workers";
globalThis.process ??= {};
globalThis.process.env ??= {};
var hrtime$1 = /* @__PURE__ */ Object.assign(function hrtime(startTime) {
  const now = Date.now();
  const seconds = Math.trunc(now / 1e3);
  const nanos = now % 1e3 * 1e6;
  if (startTime) {
    let diffSeconds = seconds - startTime[0];
    let diffNanos = nanos - startTime[0];
    if (diffNanos < 0) {
      diffSeconds = diffSeconds - 1;
      diffNanos = 1e9 + diffNanos;
    }
    return [diffSeconds, diffNanos];
  }
  return [seconds, nanos];
}, { bigint: function bigint() {
  return BigInt(Date.now() * 1e6);
} });
var ReadStream = class {
  fd;
  isRaw = false;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  setRawMode(mode) {
    this.isRaw = mode;
    return this;
  }
};
var WriteStream = class {
  fd;
  columns = 80;
  rows = 24;
  isTTY = false;
  constructor(fd) {
    this.fd = fd;
  }
  clearLine(dir2, callback) {
    callback && callback();
    return false;
  }
  clearScreenDown(callback) {
    callback && callback();
    return false;
  }
  cursorTo(x, y, callback) {
    callback && typeof callback === "function" && callback();
    return false;
  }
  moveCursor(dx, dy, callback) {
    callback && callback();
    return false;
  }
  getColorDepth(env3) {
    return 1;
  }
  hasColors(count2, env3) {
    return false;
  }
  getWindowSize() {
    return [this.columns, this.rows];
  }
  write(str, encoding, cb) {
    if (str instanceof Uint8Array) str = new TextDecoder().decode(str);
    try {
      console.log(str);
    } catch {
    }
    cb && typeof cb === "function" && cb();
    return false;
  }
};
// @__NO_SIDE_EFFECTS__
function createNotImplementedError(name) {
  return /* @__PURE__ */ new Error(`[unenv] ${name} is not implemented yet!`);
}
// @__NO_SIDE_EFFECTS__
function notImplemented(name) {
  const fn = () => {
    throw /* @__PURE__ */ createNotImplementedError(name);
  };
  return Object.assign(fn, { __unenv__: true });
}
// @__NO_SIDE_EFFECTS__
function notImplementedClass(name) {
  return class {
    __unenv__ = true;
    constructor() {
      throw new Error(`[unenv] ${name} is not implemented yet!`);
    }
  };
}
var NODE_VERSION = "22.14.0";
var Process = class Process2 extends EventEmitter {
  env;
  hrtime;
  nextTick;
  constructor(impl) {
    super();
    this.env = impl.env;
    this.hrtime = impl.hrtime;
    this.nextTick = impl.nextTick;
    for (const prop of [...Object.getOwnPropertyNames(Process2.prototype), ...Object.getOwnPropertyNames(EventEmitter.prototype)]) {
      const value = this[prop];
      if (typeof value === "function") this[prop] = value.bind(this);
    }
  }
  emitWarning(warning, type, code) {
    console.warn(`${code ? `[${code}] ` : ""}${type ? `${type}: ` : ""}${warning}`);
  }
  emit(...args) {
    return super.emit(...args);
  }
  listeners(eventName) {
    return super.listeners(eventName);
  }
  #stdin;
  #stdout;
  #stderr;
  get stdin() {
    return this.#stdin ??= new ReadStream(0);
  }
  get stdout() {
    return this.#stdout ??= new WriteStream(1);
  }
  get stderr() {
    return this.#stderr ??= new WriteStream(2);
  }
  #cwd = "/";
  chdir(cwd2) {
    this.#cwd = cwd2;
  }
  cwd() {
    return this.#cwd;
  }
  arch = "";
  platform = "";
  argv = [];
  argv0 = "";
  execArgv = [];
  execPath = "";
  title = "";
  pid = 200;
  ppid = 100;
  get version() {
    return `v${NODE_VERSION}`;
  }
  get versions() {
    return { node: NODE_VERSION };
  }
  get allowedNodeEnvironmentFlags() {
    return /* @__PURE__ */ new Set();
  }
  get sourceMapsEnabled() {
    return false;
  }
  get debugPort() {
    return 0;
  }
  get throwDeprecation() {
    return false;
  }
  get traceDeprecation() {
    return false;
  }
  get features() {
    return {};
  }
  get release() {
    return {};
  }
  get connected() {
    return false;
  }
  get config() {
    return {};
  }
  get moduleLoadList() {
    return [];
  }
  constrainedMemory() {
    return 0;
  }
  availableMemory() {
    return 0;
  }
  uptime() {
    return 0;
  }
  resourceUsage() {
    return {};
  }
  ref() {
  }
  unref() {
  }
  umask() {
    throw /* @__PURE__ */ createNotImplementedError("process.umask");
  }
  getBuiltinModule() {
  }
  getActiveResourcesInfo() {
    throw /* @__PURE__ */ createNotImplementedError("process.getActiveResourcesInfo");
  }
  exit() {
    throw /* @__PURE__ */ createNotImplementedError("process.exit");
  }
  reallyExit() {
    throw /* @__PURE__ */ createNotImplementedError("process.reallyExit");
  }
  kill() {
    throw /* @__PURE__ */ createNotImplementedError("process.kill");
  }
  abort() {
    throw /* @__PURE__ */ createNotImplementedError("process.abort");
  }
  dlopen() {
    throw /* @__PURE__ */ createNotImplementedError("process.dlopen");
  }
  setSourceMapsEnabled() {
    throw /* @__PURE__ */ createNotImplementedError("process.setSourceMapsEnabled");
  }
  loadEnvFile() {
    throw /* @__PURE__ */ createNotImplementedError("process.loadEnvFile");
  }
  disconnect() {
    throw /* @__PURE__ */ createNotImplementedError("process.disconnect");
  }
  cpuUsage() {
    throw /* @__PURE__ */ createNotImplementedError("process.cpuUsage");
  }
  setUncaughtExceptionCaptureCallback() {
    throw /* @__PURE__ */ createNotImplementedError("process.setUncaughtExceptionCaptureCallback");
  }
  hasUncaughtExceptionCaptureCallback() {
    throw /* @__PURE__ */ createNotImplementedError("process.hasUncaughtExceptionCaptureCallback");
  }
  initgroups() {
    throw /* @__PURE__ */ createNotImplementedError("process.initgroups");
  }
  openStdin() {
    throw /* @__PURE__ */ createNotImplementedError("process.openStdin");
  }
  assert() {
    throw /* @__PURE__ */ createNotImplementedError("process.assert");
  }
  binding() {
    throw /* @__PURE__ */ createNotImplementedError("process.binding");
  }
  permission = { has: /* @__PURE__ */ notImplemented("process.permission.has") };
  report = {
    directory: "",
    filename: "",
    signal: "SIGUSR2",
    compact: false,
    reportOnFatalError: false,
    reportOnSignal: false,
    reportOnUncaughtException: false,
    getReport: /* @__PURE__ */ notImplemented("process.report.getReport"),
    writeReport: /* @__PURE__ */ notImplemented("process.report.writeReport")
  };
  finalization = {
    register: /* @__PURE__ */ notImplemented("process.finalization.register"),
    unregister: /* @__PURE__ */ notImplemented("process.finalization.unregister"),
    registerBeforeExit: /* @__PURE__ */ notImplemented("process.finalization.registerBeforeExit")
  };
  memoryUsage = Object.assign(() => ({
    arrayBuffers: 0,
    rss: 0,
    external: 0,
    heapTotal: 0,
    heapUsed: 0
  }), { rss: () => 0 });
  mainModule = void 0;
  domain = void 0;
  send = void 0;
  exitCode = void 0;
  channel = void 0;
  getegid = void 0;
  geteuid = void 0;
  getgid = void 0;
  getgroups = void 0;
  getuid = void 0;
  setegid = void 0;
  seteuid = void 0;
  setgid = void 0;
  setgroups = void 0;
  setuid = void 0;
  _events = void 0;
  _eventsCount = void 0;
  _exiting = void 0;
  _maxListeners = void 0;
  _debugEnd = void 0;
  _debugProcess = void 0;
  _fatalException = void 0;
  _getActiveHandles = void 0;
  _getActiveRequests = void 0;
  _kill = void 0;
  _preload_modules = void 0;
  _rawDebug = void 0;
  _startProfilerIdleNotifier = void 0;
  _stopProfilerIdleNotifier = void 0;
  _tickCallback = void 0;
  _disconnect = void 0;
  _handleQueue = void 0;
  _pendingMessage = void 0;
  _channel = void 0;
  _send = void 0;
  _linkedBinding = void 0;
};
var globalProcess = globalThis["process"];
var getBuiltinModule = globalProcess.getBuiltinModule;
var workerdProcess = getBuiltinModule("node:process");
var unenvProcess = new Process({
  env: globalProcess.env,
  hrtime: hrtime$1,
  nextTick: workerdProcess.nextTick
});
var { exit, features, platform } = workerdProcess;
var { _channel, _debugEnd, _debugProcess, _disconnect, _events, _eventsCount, _exiting, _fatalException, _getActiveHandles, _getActiveRequests, _handleQueue, _kill, _linkedBinding, _maxListeners, _pendingMessage, _preload_modules, _rawDebug, _send, _startProfilerIdleNotifier, _stopProfilerIdleNotifier, _tickCallback, abort, addListener, allowedNodeEnvironmentFlags, arch, argv, argv0, assert: assert$1, availableMemory, binding, channel, chdir, config, connected, constrainedMemory, cpuUsage, cwd, debugPort, disconnect, dlopen, domain, emit, emitWarning, env: env2, eventNames, execArgv, execPath, exitCode, finalization, getActiveResourcesInfo, getegid, geteuid, getgid, getgroups, getMaxListeners, getuid, hasUncaughtExceptionCaptureCallback, hrtime: hrtime2, initgroups, kill, listenerCount, listeners, loadEnvFile, mainModule, memoryUsage, moduleLoadList, nextTick, off, on, once, openStdin, permission, pid, ppid, prependListener, prependOnceListener, rawListeners, reallyExit, ref, release, removeAllListeners, removeListener, report, resourceUsage, send, setegid, seteuid, setgid, setgroups, setMaxListeners, setSourceMapsEnabled, setuid, setUncaughtExceptionCaptureCallback, sourceMapsEnabled, stderr, stdin, stdout, throwDeprecation, title, traceDeprecation, umask, unref, uptime, version, versions } = unenvProcess;
globalThis.process = {
  abort,
  addListener,
  allowedNodeEnvironmentFlags,
  hasUncaughtExceptionCaptureCallback,
  setUncaughtExceptionCaptureCallback,
  loadEnvFile,
  sourceMapsEnabled,
  arch,
  argv,
  argv0,
  chdir,
  config,
  connected,
  constrainedMemory,
  availableMemory,
  cpuUsage,
  cwd,
  debugPort,
  dlopen,
  disconnect,
  emit,
  emitWarning,
  env: env2,
  eventNames,
  execArgv,
  execPath,
  exit,
  finalization,
  features,
  getBuiltinModule,
  getActiveResourcesInfo,
  getMaxListeners,
  hrtime: hrtime2,
  kill,
  listeners,
  listenerCount,
  memoryUsage,
  nextTick,
  on,
  off,
  once,
  pid,
  platform,
  ppid,
  prependListener,
  prependOnceListener,
  rawListeners,
  release,
  removeAllListeners,
  removeListener,
  report,
  resourceUsage,
  setMaxListeners,
  setSourceMapsEnabled,
  stderr,
  stdin,
  stdout,
  title,
  throwDeprecation,
  traceDeprecation,
  umask,
  uptime,
  version,
  versions,
  domain,
  initgroups,
  moduleLoadList,
  reallyExit,
  openStdin,
  assert: assert$1,
  binding,
  send,
  exitCode,
  channel,
  getegid,
  geteuid,
  getgid,
  getgroups,
  getuid,
  setegid,
  seteuid,
  setgid,
  setgroups,
  setuid,
  permission,
  mainModule,
  _events,
  _eventsCount,
  _exiting,
  _maxListeners,
  _debugEnd,
  _debugProcess,
  _fatalException,
  _getActiveHandles,
  _getActiveRequests,
  _kill,
  _preload_modules,
  _rawDebug,
  _startProfilerIdleNotifier,
  _stopProfilerIdleNotifier,
  _tickCallback,
  _disconnect,
  _handleQueue,
  _pendingMessage,
  _channel,
  _send,
  _linkedBinding
};
var noop_default = Object.assign(() => {
}, { __unenv__: true });
var _console = globalThis.console;
var _stderr = new Writable();
var _stdout = new Writable();
_console?.log;
_console?.info;
_console?.trace;
_console?.debug;
_console?.table;
_console?.error;
_console?.warn;
_console?.createTask;
_console?.clear;
_console?.count;
_console?.countReset;
_console?.dir;
_console?.dirxml;
_console?.group;
_console?.groupEnd;
_console?.groupCollapsed;
_console?.profile;
_console?.profileEnd;
_console?.time;
_console?.timeEnd;
_console?.timeLog;
_console?.timeStamp;
var Console = _console?.Console ?? /* @__PURE__ */ notImplementedClass("console.Console");
var _times = /* @__PURE__ */ new Map();
var _stdoutErrorHandler = noop_default;
var _stderrErrorHandler = noop_default;
var workerdConsole = globalThis["console"];
var { assert, clear, context, count, countReset, createTask, debug: debug2, dir, dirxml, error: error2, group, groupCollapsed, groupEnd, info: info2, log: log2, profile, profileEnd, table, time, timeEnd, timeLog, timeStamp, trace, warn: warn2 } = workerdConsole;
Object.assign(workerdConsole, {
  Console,
  _ignoreErrors: true,
  _stderr,
  _stderrErrorHandler,
  _stdout,
  _stdoutErrorHandler,
  _times
});
globalThis.console = workerdConsole;
var _timeOrigin = globalThis.performance?.timeOrigin ?? Date.now();
var _performanceNow = globalThis.performance?.now ? globalThis.performance.now.bind(globalThis.performance) : () => Date.now() - _timeOrigin;
var nodeTiming = {
  name: "node",
  entryType: "node",
  startTime: 0,
  duration: 0,
  nodeStart: 0,
  v8Start: 0,
  bootstrapComplete: 0,
  environment: 0,
  loopStart: 0,
  loopExit: 0,
  idleTime: 0,
  uvMetricsInfo: {
    loopCount: 0,
    events: 0,
    eventsWaiting: 0
  },
  detail: void 0,
  toJSON() {
    return this;
  }
};
var PerformanceEntry = class {
  __unenv__ = true;
  detail;
  entryType = "event";
  name;
  startTime;
  constructor(name, options) {
    this.name = name;
    this.startTime = options?.startTime || _performanceNow();
    this.detail = options?.detail;
  }
  get duration() {
    return _performanceNow() - this.startTime;
  }
  toJSON() {
    return {
      name: this.name,
      entryType: this.entryType,
      startTime: this.startTime,
      duration: this.duration,
      detail: this.detail
    };
  }
};
var PerformanceMark = class PerformanceMark2 extends PerformanceEntry {
  entryType = "mark";
  constructor() {
    super(...arguments);
  }
  get duration() {
    return 0;
  }
};
var PerformanceMeasure = class extends PerformanceEntry {
  entryType = "measure";
};
var PerformanceResourceTiming = class extends PerformanceEntry {
  entryType = "resource";
  serverTiming = [];
  connectEnd = 0;
  connectStart = 0;
  decodedBodySize = 0;
  domainLookupEnd = 0;
  domainLookupStart = 0;
  encodedBodySize = 0;
  fetchStart = 0;
  initiatorType = "";
  name = "";
  nextHopProtocol = "";
  redirectEnd = 0;
  redirectStart = 0;
  requestStart = 0;
  responseEnd = 0;
  responseStart = 0;
  secureConnectionStart = 0;
  startTime = 0;
  transferSize = 0;
  workerStart = 0;
  responseStatus = 0;
};
var PerformanceObserverEntryList = class {
  __unenv__ = true;
  getEntries() {
    return [];
  }
  getEntriesByName(_name, _type) {
    return [];
  }
  getEntriesByType(type) {
    return [];
  }
};
var Performance = class {
  __unenv__ = true;
  timeOrigin = _timeOrigin;
  eventCounts = /* @__PURE__ */ new Map();
  _entries = [];
  _resourceTimingBufferSize = 0;
  navigation = void 0;
  timing = void 0;
  timerify(_fn, _options) {
    throw /* @__PURE__ */ createNotImplementedError("Performance.timerify");
  }
  get nodeTiming() {
    return nodeTiming;
  }
  eventLoopUtilization() {
    return {};
  }
  markResourceTiming() {
    return new PerformanceResourceTiming("");
  }
  onresourcetimingbufferfull = null;
  now() {
    if (this.timeOrigin === _timeOrigin) return _performanceNow();
    return Date.now() - this.timeOrigin;
  }
  clearMarks(markName) {
    this._entries = markName ? this._entries.filter((e2) => e2.name !== markName) : this._entries.filter((e2) => e2.entryType !== "mark");
  }
  clearMeasures(measureName) {
    this._entries = measureName ? this._entries.filter((e2) => e2.name !== measureName) : this._entries.filter((e2) => e2.entryType !== "measure");
  }
  clearResourceTimings() {
    this._entries = this._entries.filter((e2) => e2.entryType !== "resource" || e2.entryType !== "navigation");
  }
  getEntries() {
    return this._entries;
  }
  getEntriesByName(name, type) {
    return this._entries.filter((e2) => e2.name === name && (!type || e2.entryType === type));
  }
  getEntriesByType(type) {
    return this._entries.filter((e2) => e2.entryType === type);
  }
  mark(name, options) {
    const entry = new PerformanceMark(name, options);
    this._entries.push(entry);
    return entry;
  }
  measure(measureName, startOrMeasureOptions, endMark) {
    let start;
    let end;
    if (typeof startOrMeasureOptions === "string") {
      start = this.getEntriesByName(startOrMeasureOptions, "mark")[0]?.startTime;
      end = this.getEntriesByName(endMark, "mark")[0]?.startTime;
    } else {
      start = Number.parseFloat(startOrMeasureOptions?.start) || this.now();
      end = Number.parseFloat(startOrMeasureOptions?.end) || this.now();
    }
    const entry = new PerformanceMeasure(measureName, {
      startTime: start,
      detail: {
        start,
        end
      }
    });
    this._entries.push(entry);
    return entry;
  }
  setResourceTimingBufferSize(maxSize) {
    this._resourceTimingBufferSize = maxSize;
  }
  addEventListener(type, listener, options) {
    throw /* @__PURE__ */ createNotImplementedError("Performance.addEventListener");
  }
  removeEventListener(type, listener, options) {
    throw /* @__PURE__ */ createNotImplementedError("Performance.removeEventListener");
  }
  dispatchEvent(event) {
    throw /* @__PURE__ */ createNotImplementedError("Performance.dispatchEvent");
  }
  toJSON() {
    return this;
  }
};
var PerformanceObserver = class {
  __unenv__ = true;
  static supportedEntryTypes = [];
  _callback = null;
  constructor(callback) {
    this._callback = callback;
  }
  takeRecords() {
    return [];
  }
  disconnect() {
    throw /* @__PURE__ */ createNotImplementedError("PerformanceObserver.disconnect");
  }
  observe(options) {
    throw /* @__PURE__ */ createNotImplementedError("PerformanceObserver.observe");
  }
  bind(fn) {
    return fn;
  }
  runInAsyncScope(fn, thisArg, ...args) {
    return fn.call(thisArg, ...args);
  }
  asyncId() {
    return 0;
  }
  triggerAsyncId() {
    return 0;
  }
  emitDestroy() {
    return this;
  }
};
var performance$1 = globalThis.performance && "addEventListener" in globalThis.performance ? globalThis.performance : new Performance();
if (!("__unenv__" in performance$1)) {
  const proto = Performance.prototype;
  for (const key of Object.getOwnPropertyNames(proto)) if (key !== "constructor" && !(key in performance$1)) {
    const desc = Object.getOwnPropertyDescriptor(proto, key);
    if (desc) Object.defineProperty(performance$1, key, desc);
  }
}
globalThis.performance = performance$1;
globalThis.Performance = Performance;
globalThis.PerformanceEntry = PerformanceEntry;
globalThis.PerformanceMark = PerformanceMark;
globalThis.PerformanceMeasure = PerformanceMeasure;
globalThis.PerformanceObserver = PerformanceObserver;
globalThis.PerformanceObserverEntryList = PerformanceObserverEntryList;
globalThis.PerformanceResourceTiming = PerformanceResourceTiming;
var sessionKVBindingName = "SESSION";
var NOOP_MIDDLEWARE_FN = async (_ctx, next) => {
  return await next();
};
function createPortableEntryModules(entryModules) {
  return new Proxy(entryModules, {
    get(target, property, receiver) {
      if (typeof property === "string" && !Reflect.has(target, property)) {
        const found = resolvePortableKey((key) => Reflect.has(target, key), property);
        if (found !== void 0) return Reflect.get(target, found, receiver);
      }
      return Reflect.get(target, property, receiver);
    },
    has(target, property) {
      if (typeof property === "string" && !Reflect.has(target, property)) return resolvePortableKey((key) => Reflect.has(target, key), property) !== void 0;
      return Reflect.has(target, property);
    }
  });
}
var PortableKeyedMap = class extends Map {
  #aliases = /* @__PURE__ */ new Map();
  #resolve(key) {
    if (this.#aliases.has(key)) return this.#aliases.get(key);
    const found = resolvePortableKey((candidate) => super.has(candidate), key);
    this.#aliases.set(key, found);
    return found;
  }
  get(key) {
    const direct = super.get(key);
    if (direct !== void 0 || typeof key !== "string") return direct;
    const found = this.#resolve(key);
    return found === void 0 ? void 0 : super.get(found);
  }
  has(key) {
    if (typeof key !== "string") return super.has(key);
    return super.has(key) || this.#resolve(key) !== void 0;
  }
  set(key, value) {
    if (#aliases in this) this.#aliases.clear();
    return super.set(key, value);
  }
  delete(key) {
    this.#aliases.clear();
    return super.delete(key);
  }
  clear() {
    this.#aliases.clear();
    super.clear();
  }
};
function getServerBaseUrl(serverEntryUrl) {
  if (!serverEntryUrl) return void 0;
  try {
    return new URL("./", serverEntryUrl);
  } catch {
    return;
  }
}
function parseAbsoluteDir(href) {
  if (!href || !URL.canParse(href)) return void 0;
  return new URL(href);
}
function deserializeManifest(serializedManifest, routesList, serverEntryUrl) {
  const serverBaseUrl = getServerBaseUrl(serverEntryUrl) ?? parseAbsoluteDir(serializedManifest.absoluteServerDir);
  const resolveDir = (relativePath) => {
    if (serverBaseUrl) return new URL(relativePath, serverBaseUrl);
    if (URL.canParse(relativePath)) return new URL(relativePath);
    return new URL("file:///");
  };
  const routes = [];
  if (serializedManifest.routes) for (const serializedRoute of serializedManifest.routes) routes.push({
    ...serializedRoute,
    routeData: deserializeRouteData(serializedRoute.routeData)
  });
  if (routesList) for (const route of routesList?.routes) routes.push({
    file: "",
    links: [],
    scripts: [],
    styles: [],
    routeData: route
  });
  const assets = new Set(serializedManifest.assets);
  const entryModules = createPortableEntryModules(serializedManifest.entryModules);
  const componentMetadata = new PortableKeyedMap(serializedManifest.componentMetadata);
  const inlinedScripts = new PortableKeyedMap(serializedManifest.inlinedScripts);
  const clientDirectives = new Map(serializedManifest.clientDirectives);
  const key = decodeKey(serializedManifest.key);
  return {
    middleware() {
      return { onRequest: NOOP_MIDDLEWARE_FN };
    },
    ...serializedManifest,
    rootDir: resolveDir(serializedManifest.rootDir),
    srcDir: resolveDir(serializedManifest.srcDir),
    publicDir: resolveDir(serializedManifest.publicDir),
    outDir: resolveDir(serializedManifest.outDir),
    cacheDir: resolveDir(serializedManifest.cacheDir),
    buildClientDir: resolveDir(serializedManifest.buildClientDir),
    buildServerDir: resolveDir(serializedManifest.buildServerDir),
    assets,
    entryModules,
    componentMetadata,
    inlinedScripts,
    clientDirectives,
    routes,
    key
  };
}
function deserializeRouteData(rawRouteData) {
  return {
    route: rawRouteData.route,
    type: rawRouteData.type,
    pattern: new RegExp(rawRouteData.pattern),
    params: rawRouteData.params,
    component: rawRouteData.component,
    pathname: rawRouteData.pathname || void 0,
    segments: rawRouteData.segments,
    prerender: rawRouteData.prerender,
    redirect: rawRouteData.redirect,
    redirectRoute: rawRouteData.redirectRoute ? deserializeRouteData(rawRouteData.redirectRoute) : void 0,
    fallbackRoutes: rawRouteData.fallbackRoutes.map((fallback) => {
      return deserializeRouteData(fallback);
    }),
    isIndex: rawRouteData.isIndex,
    origin: rawRouteData.origin,
    distURL: rawRouteData.distURL
  };
}
var renderers = [];
var _page0 = () => Promise.resolve().then(() => (init_image_passthrough_endpoint_DT_VruCw(), image_passthrough_endpoint_DT_VruCw_exports));
var _page1 = () => Promise.resolve().then(() => (init_index_DX8nXsRk(), index_DX8nXsRk_exports));
var _page2 = () => Promise.resolve().then(() => (init_index_BrtkPIJQ(), index_BrtkPIJQ_exports));
var _page3 = () => Promise.resolve().then(() => (init_categorias_CB_BU28L(), categorias_CB_BU28L_exports));
var _page4 = () => Promise.resolve().then(() => (init_login_DSdDDbQV(), login_DSdDDbQV_exports));
var _page5 = () => Promise.resolve().then(() => (init_logout_bUitbr0Z(), logout_bUitbr0Z_exports));
var _page6 = () => Promise.resolve().then(() => (init_index_Cv1bQIuH(), index_Cv1bQIuH_exports));
var _page7 = () => Promise.resolve().then(() => (init_new_8gYv7O2a(), new_8gYv7O2a_exports));
var _page8 = () => Promise.resolve().then(() => (init_id_CZI8xjMN(), id_CZI8xjMN_exports));
var _page9 = () => Promise.resolve().then(() => (init_setup_DUcKL_hg(), setup_DUcKL_hg_exports));
var _page10 = () => Promise.resolve().then(() => (init_index_C7_kOXsX(), index_C7_kOXsX_exports));
var _page11 = () => Promise.resolve().then(() => (init_index_Dgc8EYxU(), index_Dgc8EYxU_exports));
var _page12 = () => Promise.resolve().then(() => (init_index_DXi0Re2U(), index_DXi0Re2U_exports));
var _page13 = () => Promise.resolve().then(() => (init_search_CLrNKOMm(), search_CLrNKOMm_exports));
var _page14 = () => Promise.resolve().then(() => (init_slug_CfEwZKZD(), slug_CfEwZKZD_exports));
var _page15 = () => Promise.resolve().then(() => (init_CX4hpxCo(), CX4hpxCo_exports));
var _page16 = () => Promise.resolve().then(() => (init_filename_D2w6afxO(), filename_D2w6afxO_exports));
var _page17 = () => Promise.resolve().then(() => (init_slug_p9edrl(), slug_p9edrl_exports));
var _page18 = () => Promise.resolve().then(() => (init_index_CNPMcbmV(), index_CNPMcbmV_exports));
var pageMap = /* @__PURE__ */ new Map([
  ["node_modules/@astrojs/cloudflare/dist/entrypoints/image-passthrough-endpoint.js", _page0],
  ["src/pages/admin/arquivos/index.astro", _page1],
  ["src/pages/admin/banners/index.astro", _page2],
  ["src/pages/admin/categorias.astro", _page3],
  ["src/pages/admin/login.astro", _page4],
  ["src/pages/admin/logout.astro", _page5],
  ["src/pages/admin/paginas/index.astro", _page6],
  ["src/pages/admin/posts/new.astro", _page7],
  ["src/pages/admin/posts/[id].astro", _page8],
  ["src/pages/admin/setup.astro", _page9],
  ["src/pages/admin/trocar-senha/index.astro", _page10],
  ["src/pages/admin/usuarios/index.astro", _page11],
  ["src/pages/admin/index.astro", _page12],
  ["src/pages/api/search.ts", _page13],
  ["src/pages/cat/[slug].astro", _page14],
  ["src/pages/media/r2/[...key].ts", _page15],
  ["src/pages/media/[id]/[filename].ts", _page16],
  ["src/pages/[slug].astro", _page17],
  ["src/pages/index.astro", _page18]
]);
var _manifest = deserializeManifest({ "rootDir": "../../", "cacheDir": "../../node_modules/.astro/", "outDir": "../", "srcDir": "../../src/", "publicDir": "../../public/", "buildClientDir": "../client/", "buildServerDir": "./", "adapterName": "@astrojs/cloudflare", "assetsDir": "_astro", "routes": [{ "file": "", "links": [], "scripts": [], "styles": [], "routeData": { "type": "page", "component": "_server-islands.astro", "params": ["name"], "segments": [[{ "content": "_server-islands", "dynamic": false, "spread": false }], [{ "content": "name", "dynamic": true, "spread": false }]], "pattern": "^\\/_server-islands\\/([^/]+?)\\/$", "prerender": false, "isIndex": false, "fallbackRoutes": [], "route": "/_server-islands/[name]", "origin": "internal", "distURL": [], "_meta": { "trailingSlash": "always" } } }, { "file": "", "links": [], "scripts": [], "styles": [], "routeData": { "route": "/_image", "component": "node_modules/@astrojs/cloudflare/dist/entrypoints/image-passthrough-endpoint.js", "params": [], "pathname": "/_image", "pattern": "^\\/_image\\/$", "segments": [[{ "content": "_image", "dynamic": false, "spread": false }]], "type": "endpoint", "prerender": false, "fallbackRoutes": [], "distURL": [], "isIndex": false, "origin": "internal", "_meta": { "trailingSlash": "always" } } }, { "file": "", "links": [], "scripts": [], "styles": [{ "type": "inline", "content": "*{box-sizing:border-box}body{color:#1c1a16;background:#f4f1ea;margin:0;font-family:Inter,system-ui,sans-serif}a{color:#b3001b}.top{color:#fff;background:#141210;flex-wrap:wrap;align-items:center;gap:1.2rem;padding:.8rem 1.2rem;display:flex}.top b{font-size:1.05rem}.top nav{flex-wrap:wrap;gap:1rem;display:flex}.top a{color:#fff;font-size:.92rem;font-weight:600;text-decoration:none}.top form{margin-left:auto}.wrap{max-width:1080px;margin:0 auto;padding:1.4rem 1rem 3rem}.card{background:#fff;border:1px solid #e3ddd0;border-radius:14px;margin-bottom:1rem;padding:1.2rem}label{margin:.9rem 0 .3rem;font-size:.88rem;font-weight:700;display:block}input,select,textarea{width:100%;font:inherit;background:#fff;border:1.5px solid #d8d0bf;border-radius:9px;padding:.65rem .8rem}textarea{min-height:120px}.rich{min-height:320px;font-family:ui-monospace,monospace;font-size:.92rem}.btn{color:#fff;cursor:pointer;background:#d90429;border:0;border-radius:999px;padding:.65rem 1.3rem;font-weight:800;text-decoration:none;display:inline-block}.btn.ghost{color:#1c1a16;background:#fff;border:1.5px solid #d8d0bf}.btn.dark{background:#141210}table{border-collapse:collapse;width:100%}th,td{text-align:left;vertical-align:top;border-bottom:1px solid #eee5d4;padding:.55rem .5rem;font-size:.92rem}.row{grid-template-columns:1fr 1fr;gap:1rem;display:grid}@media (width<=720px){.row{grid-template-columns:1fr}}.hint{color:#6b665c;font-size:.85rem}.err{background:#ffe3e3;border:1px solid #f0a3a3;border-radius:10px;padding:.8rem 1rem}.ok{background:#e2f4e4;border:1px solid #9fd3a8;border-radius:10px;padding:.8rem 1rem}.thumb{object-fit:contain;background:#ece7dc;border-radius:8px;width:90px;height:56px}.actions{flex-wrap:wrap;align-items:center;gap:.5rem;display:flex}\n" }], "routeData": { "route": "/admin/arquivos", "isIndex": true, "type": "page", "pattern": "^\\/admin\\/arquivos\\/$", "segments": [[{ "content": "admin", "dynamic": false, "spread": false }], [{ "content": "arquivos", "dynamic": false, "spread": false }]], "params": [], "component": "src/pages/admin/arquivos/index.astro", "pathname": "/admin/arquivos", "prerender": false, "fallbackRoutes": [], "distURL": [], "origin": "project", "_meta": { "trailingSlash": "always" } } }, { "file": "", "links": [], "scripts": [], "styles": [{ "type": "inline", "content": "*{box-sizing:border-box}body{color:#1c1a16;background:#f4f1ea;margin:0;font-family:Inter,system-ui,sans-serif}a{color:#b3001b}.top{color:#fff;background:#141210;flex-wrap:wrap;align-items:center;gap:1.2rem;padding:.8rem 1.2rem;display:flex}.top b{font-size:1.05rem}.top nav{flex-wrap:wrap;gap:1rem;display:flex}.top a{color:#fff;font-size:.92rem;font-weight:600;text-decoration:none}.top form{margin-left:auto}.wrap{max-width:1080px;margin:0 auto;padding:1.4rem 1rem 3rem}.card{background:#fff;border:1px solid #e3ddd0;border-radius:14px;margin-bottom:1rem;padding:1.2rem}label{margin:.9rem 0 .3rem;font-size:.88rem;font-weight:700;display:block}input,select,textarea{width:100%;font:inherit;background:#fff;border:1.5px solid #d8d0bf;border-radius:9px;padding:.65rem .8rem}textarea{min-height:120px}.rich{min-height:320px;font-family:ui-monospace,monospace;font-size:.92rem}.btn{color:#fff;cursor:pointer;background:#d90429;border:0;border-radius:999px;padding:.65rem 1.3rem;font-weight:800;text-decoration:none;display:inline-block}.btn.ghost{color:#1c1a16;background:#fff;border:1.5px solid #d8d0bf}.btn.dark{background:#141210}table{border-collapse:collapse;width:100%}th,td{text-align:left;vertical-align:top;border-bottom:1px solid #eee5d4;padding:.55rem .5rem;font-size:.92rem}.row{grid-template-columns:1fr 1fr;gap:1rem;display:grid}@media (width<=720px){.row{grid-template-columns:1fr}}.hint{color:#6b665c;font-size:.85rem}.err{background:#ffe3e3;border:1px solid #f0a3a3;border-radius:10px;padding:.8rem 1rem}.ok{background:#e2f4e4;border:1px solid #9fd3a8;border-radius:10px;padding:.8rem 1rem}.thumb{object-fit:contain;background:#ece7dc;border-radius:8px;width:90px;height:56px}.actions{flex-wrap:wrap;align-items:center;gap:.5rem;display:flex}\n" }], "routeData": { "route": "/admin/banners", "isIndex": true, "type": "page", "pattern": "^\\/admin\\/banners\\/$", "segments": [[{ "content": "admin", "dynamic": false, "spread": false }], [{ "content": "banners", "dynamic": false, "spread": false }]], "params": [], "component": "src/pages/admin/banners/index.astro", "pathname": "/admin/banners", "prerender": false, "fallbackRoutes": [], "distURL": [], "origin": "project", "_meta": { "trailingSlash": "always" } } }, { "file": "", "links": [], "scripts": [], "styles": [{ "type": "inline", "content": "*{box-sizing:border-box}body{color:#1c1a16;background:#f4f1ea;margin:0;font-family:Inter,system-ui,sans-serif}a{color:#b3001b}.top{color:#fff;background:#141210;flex-wrap:wrap;align-items:center;gap:1.2rem;padding:.8rem 1.2rem;display:flex}.top b{font-size:1.05rem}.top nav{flex-wrap:wrap;gap:1rem;display:flex}.top a{color:#fff;font-size:.92rem;font-weight:600;text-decoration:none}.top form{margin-left:auto}.wrap{max-width:1080px;margin:0 auto;padding:1.4rem 1rem 3rem}.card{background:#fff;border:1px solid #e3ddd0;border-radius:14px;margin-bottom:1rem;padding:1.2rem}label{margin:.9rem 0 .3rem;font-size:.88rem;font-weight:700;display:block}input,select,textarea{width:100%;font:inherit;background:#fff;border:1.5px solid #d8d0bf;border-radius:9px;padding:.65rem .8rem}textarea{min-height:120px}.rich{min-height:320px;font-family:ui-monospace,monospace;font-size:.92rem}.btn{color:#fff;cursor:pointer;background:#d90429;border:0;border-radius:999px;padding:.65rem 1.3rem;font-weight:800;text-decoration:none;display:inline-block}.btn.ghost{color:#1c1a16;background:#fff;border:1.5px solid #d8d0bf}.btn.dark{background:#141210}table{border-collapse:collapse;width:100%}th,td{text-align:left;vertical-align:top;border-bottom:1px solid #eee5d4;padding:.55rem .5rem;font-size:.92rem}.row{grid-template-columns:1fr 1fr;gap:1rem;display:grid}@media (width<=720px){.row{grid-template-columns:1fr}}.hint{color:#6b665c;font-size:.85rem}.err{background:#ffe3e3;border:1px solid #f0a3a3;border-radius:10px;padding:.8rem 1rem}.ok{background:#e2f4e4;border:1px solid #9fd3a8;border-radius:10px;padding:.8rem 1rem}.thumb{object-fit:contain;background:#ece7dc;border-radius:8px;width:90px;height:56px}.actions{flex-wrap:wrap;align-items:center;gap:.5rem;display:flex}\n" }], "routeData": { "route": "/admin/categorias", "isIndex": false, "type": "page", "pattern": "^\\/admin\\/categorias\\/$", "segments": [[{ "content": "admin", "dynamic": false, "spread": false }], [{ "content": "categorias", "dynamic": false, "spread": false }]], "params": [], "component": "src/pages/admin/categorias.astro", "pathname": "/admin/categorias", "prerender": false, "fallbackRoutes": [], "distURL": [], "origin": "project", "_meta": { "trailingSlash": "always" } } }, { "file": "", "links": [], "scripts": [], "styles": [{ "type": "inline", "content": "*{box-sizing:border-box}body{color:#1c1a16;background:#f4f1ea;margin:0;font-family:Inter,system-ui,sans-serif}a{color:#b3001b}.top{color:#fff;background:#141210;flex-wrap:wrap;align-items:center;gap:1.2rem;padding:.8rem 1.2rem;display:flex}.top b{font-size:1.05rem}.top nav{flex-wrap:wrap;gap:1rem;display:flex}.top a{color:#fff;font-size:.92rem;font-weight:600;text-decoration:none}.top form{margin-left:auto}.wrap{max-width:1080px;margin:0 auto;padding:1.4rem 1rem 3rem}.card{background:#fff;border:1px solid #e3ddd0;border-radius:14px;margin-bottom:1rem;padding:1.2rem}label{margin:.9rem 0 .3rem;font-size:.88rem;font-weight:700;display:block}input,select,textarea{width:100%;font:inherit;background:#fff;border:1.5px solid #d8d0bf;border-radius:9px;padding:.65rem .8rem}textarea{min-height:120px}.rich{min-height:320px;font-family:ui-monospace,monospace;font-size:.92rem}.btn{color:#fff;cursor:pointer;background:#d90429;border:0;border-radius:999px;padding:.65rem 1.3rem;font-weight:800;text-decoration:none;display:inline-block}.btn.ghost{color:#1c1a16;background:#fff;border:1.5px solid #d8d0bf}.btn.dark{background:#141210}table{border-collapse:collapse;width:100%}th,td{text-align:left;vertical-align:top;border-bottom:1px solid #eee5d4;padding:.55rem .5rem;font-size:.92rem}.row{grid-template-columns:1fr 1fr;gap:1rem;display:grid}@media (width<=720px){.row{grid-template-columns:1fr}}.hint{color:#6b665c;font-size:.85rem}.err{background:#ffe3e3;border:1px solid #f0a3a3;border-radius:10px;padding:.8rem 1rem}.ok{background:#e2f4e4;border:1px solid #9fd3a8;border-radius:10px;padding:.8rem 1rem}.thumb{object-fit:contain;background:#ece7dc;border-radius:8px;width:90px;height:56px}.actions{flex-wrap:wrap;align-items:center;gap:.5rem;display:flex}\n" }], "routeData": { "route": "/admin/login", "isIndex": false, "type": "page", "pattern": "^\\/admin\\/login\\/$", "segments": [[{ "content": "admin", "dynamic": false, "spread": false }], [{ "content": "login", "dynamic": false, "spread": false }]], "params": [], "component": "src/pages/admin/login.astro", "pathname": "/admin/login", "prerender": false, "fallbackRoutes": [], "distURL": [], "origin": "project", "_meta": { "trailingSlash": "always" } } }, { "file": "", "links": [], "scripts": [], "styles": [], "routeData": { "route": "/admin/logout", "isIndex": false, "type": "page", "pattern": "^\\/admin\\/logout\\/$", "segments": [[{ "content": "admin", "dynamic": false, "spread": false }], [{ "content": "logout", "dynamic": false, "spread": false }]], "params": [], "component": "src/pages/admin/logout.astro", "pathname": "/admin/logout", "prerender": false, "fallbackRoutes": [], "distURL": [], "origin": "project", "_meta": { "trailingSlash": "always" } } }, { "file": "", "links": [], "scripts": [], "styles": [{ "type": "inline", "content": "*{box-sizing:border-box}body{color:#1c1a16;background:#f4f1ea;margin:0;font-family:Inter,system-ui,sans-serif}a{color:#b3001b}.top{color:#fff;background:#141210;flex-wrap:wrap;align-items:center;gap:1.2rem;padding:.8rem 1.2rem;display:flex}.top b{font-size:1.05rem}.top nav{flex-wrap:wrap;gap:1rem;display:flex}.top a{color:#fff;font-size:.92rem;font-weight:600;text-decoration:none}.top form{margin-left:auto}.wrap{max-width:1080px;margin:0 auto;padding:1.4rem 1rem 3rem}.card{background:#fff;border:1px solid #e3ddd0;border-radius:14px;margin-bottom:1rem;padding:1.2rem}label{margin:.9rem 0 .3rem;font-size:.88rem;font-weight:700;display:block}input,select,textarea{width:100%;font:inherit;background:#fff;border:1.5px solid #d8d0bf;border-radius:9px;padding:.65rem .8rem}textarea{min-height:120px}.rich{min-height:320px;font-family:ui-monospace,monospace;font-size:.92rem}.btn{color:#fff;cursor:pointer;background:#d90429;border:0;border-radius:999px;padding:.65rem 1.3rem;font-weight:800;text-decoration:none;display:inline-block}.btn.ghost{color:#1c1a16;background:#fff;border:1.5px solid #d8d0bf}.btn.dark{background:#141210}table{border-collapse:collapse;width:100%}th,td{text-align:left;vertical-align:top;border-bottom:1px solid #eee5d4;padding:.55rem .5rem;font-size:.92rem}.row{grid-template-columns:1fr 1fr;gap:1rem;display:grid}@media (width<=720px){.row{grid-template-columns:1fr}}.hint{color:#6b665c;font-size:.85rem}.err{background:#ffe3e3;border:1px solid #f0a3a3;border-radius:10px;padding:.8rem 1rem}.ok{background:#e2f4e4;border:1px solid #9fd3a8;border-radius:10px;padding:.8rem 1rem}.thumb{object-fit:contain;background:#ece7dc;border-radius:8px;width:90px;height:56px}.actions{flex-wrap:wrap;align-items:center;gap:.5rem;display:flex}\n" }], "routeData": { "route": "/admin/paginas", "isIndex": true, "type": "page", "pattern": "^\\/admin\\/paginas\\/$", "segments": [[{ "content": "admin", "dynamic": false, "spread": false }], [{ "content": "paginas", "dynamic": false, "spread": false }]], "params": [], "component": "src/pages/admin/paginas/index.astro", "pathname": "/admin/paginas", "prerender": false, "fallbackRoutes": [], "distURL": [], "origin": "project", "_meta": { "trailingSlash": "always" } } }, { "file": "", "links": [], "scripts": [], "styles": [{ "type": "inline", "content": "*{box-sizing:border-box}body{color:#1c1a16;background:#f4f1ea;margin:0;font-family:Inter,system-ui,sans-serif}a{color:#b3001b}.top{color:#fff;background:#141210;flex-wrap:wrap;align-items:center;gap:1.2rem;padding:.8rem 1.2rem;display:flex}.top b{font-size:1.05rem}.top nav{flex-wrap:wrap;gap:1rem;display:flex}.top a{color:#fff;font-size:.92rem;font-weight:600;text-decoration:none}.top form{margin-left:auto}.wrap{max-width:1080px;margin:0 auto;padding:1.4rem 1rem 3rem}.card{background:#fff;border:1px solid #e3ddd0;border-radius:14px;margin-bottom:1rem;padding:1.2rem}label{margin:.9rem 0 .3rem;font-size:.88rem;font-weight:700;display:block}input,select,textarea{width:100%;font:inherit;background:#fff;border:1.5px solid #d8d0bf;border-radius:9px;padding:.65rem .8rem}textarea{min-height:120px}.rich{min-height:320px;font-family:ui-monospace,monospace;font-size:.92rem}.btn{color:#fff;cursor:pointer;background:#d90429;border:0;border-radius:999px;padding:.65rem 1.3rem;font-weight:800;text-decoration:none;display:inline-block}.btn.ghost{color:#1c1a16;background:#fff;border:1.5px solid #d8d0bf}.btn.dark{background:#141210}table{border-collapse:collapse;width:100%}th,td{text-align:left;vertical-align:top;border-bottom:1px solid #eee5d4;padding:.55rem .5rem;font-size:.92rem}.row{grid-template-columns:1fr 1fr;gap:1rem;display:grid}@media (width<=720px){.row{grid-template-columns:1fr}}.hint{color:#6b665c;font-size:.85rem}.err{background:#ffe3e3;border:1px solid #f0a3a3;border-radius:10px;padding:.8rem 1rem}.ok{background:#e2f4e4;border:1px solid #9fd3a8;border-radius:10px;padding:.8rem 1rem}.thumb{object-fit:contain;background:#ece7dc;border-radius:8px;width:90px;height:56px}.actions{flex-wrap:wrap;align-items:center;gap:.5rem;display:flex}\n" }], "routeData": { "route": "/admin/posts/new", "isIndex": false, "type": "page", "pattern": "^\\/admin\\/posts\\/new\\/$", "segments": [[{ "content": "admin", "dynamic": false, "spread": false }], [{ "content": "posts", "dynamic": false, "spread": false }], [{ "content": "new", "dynamic": false, "spread": false }]], "params": [], "component": "src/pages/admin/posts/new.astro", "pathname": "/admin/posts/new", "prerender": false, "fallbackRoutes": [], "distURL": [], "origin": "project", "_meta": { "trailingSlash": "always" } } }, { "file": "", "links": [], "scripts": [], "styles": [{ "type": "inline", "content": "*{box-sizing:border-box}body{color:#1c1a16;background:#f4f1ea;margin:0;font-family:Inter,system-ui,sans-serif}a{color:#b3001b}.top{color:#fff;background:#141210;flex-wrap:wrap;align-items:center;gap:1.2rem;padding:.8rem 1.2rem;display:flex}.top b{font-size:1.05rem}.top nav{flex-wrap:wrap;gap:1rem;display:flex}.top a{color:#fff;font-size:.92rem;font-weight:600;text-decoration:none}.top form{margin-left:auto}.wrap{max-width:1080px;margin:0 auto;padding:1.4rem 1rem 3rem}.card{background:#fff;border:1px solid #e3ddd0;border-radius:14px;margin-bottom:1rem;padding:1.2rem}label{margin:.9rem 0 .3rem;font-size:.88rem;font-weight:700;display:block}input,select,textarea{width:100%;font:inherit;background:#fff;border:1.5px solid #d8d0bf;border-radius:9px;padding:.65rem .8rem}textarea{min-height:120px}.rich{min-height:320px;font-family:ui-monospace,monospace;font-size:.92rem}.btn{color:#fff;cursor:pointer;background:#d90429;border:0;border-radius:999px;padding:.65rem 1.3rem;font-weight:800;text-decoration:none;display:inline-block}.btn.ghost{color:#1c1a16;background:#fff;border:1.5px solid #d8d0bf}.btn.dark{background:#141210}table{border-collapse:collapse;width:100%}th,td{text-align:left;vertical-align:top;border-bottom:1px solid #eee5d4;padding:.55rem .5rem;font-size:.92rem}.row{grid-template-columns:1fr 1fr;gap:1rem;display:grid}@media (width<=720px){.row{grid-template-columns:1fr}}.hint{color:#6b665c;font-size:.85rem}.err{background:#ffe3e3;border:1px solid #f0a3a3;border-radius:10px;padding:.8rem 1rem}.ok{background:#e2f4e4;border:1px solid #9fd3a8;border-radius:10px;padding:.8rem 1rem}.thumb{object-fit:contain;background:#ece7dc;border-radius:8px;width:90px;height:56px}.actions{flex-wrap:wrap;align-items:center;gap:.5rem;display:flex}\n" }], "routeData": { "route": "/admin/posts/[id]", "isIndex": false, "type": "page", "pattern": "^\\/admin\\/posts\\/([^/]+?)\\/$", "segments": [[{ "content": "admin", "dynamic": false, "spread": false }], [{ "content": "posts", "dynamic": false, "spread": false }], [{ "content": "id", "dynamic": true, "spread": false }]], "params": ["id"], "component": "src/pages/admin/posts/[id].astro", "prerender": false, "fallbackRoutes": [], "distURL": [], "origin": "project", "_meta": { "trailingSlash": "always" } } }, { "file": "", "links": [], "scripts": [], "styles": [{ "type": "inline", "content": "*{box-sizing:border-box}body{color:#1c1a16;background:#f4f1ea;margin:0;font-family:Inter,system-ui,sans-serif}a{color:#b3001b}.top{color:#fff;background:#141210;flex-wrap:wrap;align-items:center;gap:1.2rem;padding:.8rem 1.2rem;display:flex}.top b{font-size:1.05rem}.top nav{flex-wrap:wrap;gap:1rem;display:flex}.top a{color:#fff;font-size:.92rem;font-weight:600;text-decoration:none}.top form{margin-left:auto}.wrap{max-width:1080px;margin:0 auto;padding:1.4rem 1rem 3rem}.card{background:#fff;border:1px solid #e3ddd0;border-radius:14px;margin-bottom:1rem;padding:1.2rem}label{margin:.9rem 0 .3rem;font-size:.88rem;font-weight:700;display:block}input,select,textarea{width:100%;font:inherit;background:#fff;border:1.5px solid #d8d0bf;border-radius:9px;padding:.65rem .8rem}textarea{min-height:120px}.rich{min-height:320px;font-family:ui-monospace,monospace;font-size:.92rem}.btn{color:#fff;cursor:pointer;background:#d90429;border:0;border-radius:999px;padding:.65rem 1.3rem;font-weight:800;text-decoration:none;display:inline-block}.btn.ghost{color:#1c1a16;background:#fff;border:1.5px solid #d8d0bf}.btn.dark{background:#141210}table{border-collapse:collapse;width:100%}th,td{text-align:left;vertical-align:top;border-bottom:1px solid #eee5d4;padding:.55rem .5rem;font-size:.92rem}.row{grid-template-columns:1fr 1fr;gap:1rem;display:grid}@media (width<=720px){.row{grid-template-columns:1fr}}.hint{color:#6b665c;font-size:.85rem}.err{background:#ffe3e3;border:1px solid #f0a3a3;border-radius:10px;padding:.8rem 1rem}.ok{background:#e2f4e4;border:1px solid #9fd3a8;border-radius:10px;padding:.8rem 1rem}.thumb{object-fit:contain;background:#ece7dc;border-radius:8px;width:90px;height:56px}.actions{flex-wrap:wrap;align-items:center;gap:.5rem;display:flex}\n" }], "routeData": { "route": "/admin/setup", "isIndex": false, "type": "page", "pattern": "^\\/admin\\/setup\\/$", "segments": [[{ "content": "admin", "dynamic": false, "spread": false }], [{ "content": "setup", "dynamic": false, "spread": false }]], "params": [], "component": "src/pages/admin/setup.astro", "pathname": "/admin/setup", "prerender": false, "fallbackRoutes": [], "distURL": [], "origin": "project", "_meta": { "trailingSlash": "always" } } }, { "file": "", "links": [], "scripts": [], "styles": [{ "type": "inline", "content": "*{box-sizing:border-box}body{color:#1c1a16;background:#f4f1ea;margin:0;font-family:Inter,system-ui,sans-serif}a{color:#b3001b}.top{color:#fff;background:#141210;flex-wrap:wrap;align-items:center;gap:1.2rem;padding:.8rem 1.2rem;display:flex}.top b{font-size:1.05rem}.top nav{flex-wrap:wrap;gap:1rem;display:flex}.top a{color:#fff;font-size:.92rem;font-weight:600;text-decoration:none}.top form{margin-left:auto}.wrap{max-width:1080px;margin:0 auto;padding:1.4rem 1rem 3rem}.card{background:#fff;border:1px solid #e3ddd0;border-radius:14px;margin-bottom:1rem;padding:1.2rem}label{margin:.9rem 0 .3rem;font-size:.88rem;font-weight:700;display:block}input,select,textarea{width:100%;font:inherit;background:#fff;border:1.5px solid #d8d0bf;border-radius:9px;padding:.65rem .8rem}textarea{min-height:120px}.rich{min-height:320px;font-family:ui-monospace,monospace;font-size:.92rem}.btn{color:#fff;cursor:pointer;background:#d90429;border:0;border-radius:999px;padding:.65rem 1.3rem;font-weight:800;text-decoration:none;display:inline-block}.btn.ghost{color:#1c1a16;background:#fff;border:1.5px solid #d8d0bf}.btn.dark{background:#141210}table{border-collapse:collapse;width:100%}th,td{text-align:left;vertical-align:top;border-bottom:1px solid #eee5d4;padding:.55rem .5rem;font-size:.92rem}.row{grid-template-columns:1fr 1fr;gap:1rem;display:grid}@media (width<=720px){.row{grid-template-columns:1fr}}.hint{color:#6b665c;font-size:.85rem}.err{background:#ffe3e3;border:1px solid #f0a3a3;border-radius:10px;padding:.8rem 1rem}.ok{background:#e2f4e4;border:1px solid #9fd3a8;border-radius:10px;padding:.8rem 1rem}.thumb{object-fit:contain;background:#ece7dc;border-radius:8px;width:90px;height:56px}.actions{flex-wrap:wrap;align-items:center;gap:.5rem;display:flex}\n" }], "routeData": { "route": "/admin/trocar-senha", "isIndex": true, "type": "page", "pattern": "^\\/admin\\/trocar-senha\\/$", "segments": [[{ "content": "admin", "dynamic": false, "spread": false }], [{ "content": "trocar-senha", "dynamic": false, "spread": false }]], "params": [], "component": "src/pages/admin/trocar-senha/index.astro", "pathname": "/admin/trocar-senha", "prerender": false, "fallbackRoutes": [], "distURL": [], "origin": "project", "_meta": { "trailingSlash": "always" } } }, { "file": "", "links": [], "scripts": [], "styles": [{ "type": "inline", "content": "*{box-sizing:border-box}body{color:#1c1a16;background:#f4f1ea;margin:0;font-family:Inter,system-ui,sans-serif}a{color:#b3001b}.top{color:#fff;background:#141210;flex-wrap:wrap;align-items:center;gap:1.2rem;padding:.8rem 1.2rem;display:flex}.top b{font-size:1.05rem}.top nav{flex-wrap:wrap;gap:1rem;display:flex}.top a{color:#fff;font-size:.92rem;font-weight:600;text-decoration:none}.top form{margin-left:auto}.wrap{max-width:1080px;margin:0 auto;padding:1.4rem 1rem 3rem}.card{background:#fff;border:1px solid #e3ddd0;border-radius:14px;margin-bottom:1rem;padding:1.2rem}label{margin:.9rem 0 .3rem;font-size:.88rem;font-weight:700;display:block}input,select,textarea{width:100%;font:inherit;background:#fff;border:1.5px solid #d8d0bf;border-radius:9px;padding:.65rem .8rem}textarea{min-height:120px}.rich{min-height:320px;font-family:ui-monospace,monospace;font-size:.92rem}.btn{color:#fff;cursor:pointer;background:#d90429;border:0;border-radius:999px;padding:.65rem 1.3rem;font-weight:800;text-decoration:none;display:inline-block}.btn.ghost{color:#1c1a16;background:#fff;border:1.5px solid #d8d0bf}.btn.dark{background:#141210}table{border-collapse:collapse;width:100%}th,td{text-align:left;vertical-align:top;border-bottom:1px solid #eee5d4;padding:.55rem .5rem;font-size:.92rem}.row{grid-template-columns:1fr 1fr;gap:1rem;display:grid}@media (width<=720px){.row{grid-template-columns:1fr}}.hint{color:#6b665c;font-size:.85rem}.err{background:#ffe3e3;border:1px solid #f0a3a3;border-radius:10px;padding:.8rem 1rem}.ok{background:#e2f4e4;border:1px solid #9fd3a8;border-radius:10px;padding:.8rem 1rem}.thumb{object-fit:contain;background:#ece7dc;border-radius:8px;width:90px;height:56px}.actions{flex-wrap:wrap;align-items:center;gap:.5rem;display:flex}\n" }], "routeData": { "route": "/admin/usuarios", "isIndex": true, "type": "page", "pattern": "^\\/admin\\/usuarios\\/$", "segments": [[{ "content": "admin", "dynamic": false, "spread": false }], [{ "content": "usuarios", "dynamic": false, "spread": false }]], "params": [], "component": "src/pages/admin/usuarios/index.astro", "pathname": "/admin/usuarios", "prerender": false, "fallbackRoutes": [], "distURL": [], "origin": "project", "_meta": { "trailingSlash": "always" } } }, { "file": "", "links": [], "scripts": [], "styles": [{ "type": "inline", "content": "*{box-sizing:border-box}body{color:#1c1a16;background:#f4f1ea;margin:0;font-family:Inter,system-ui,sans-serif}a{color:#b3001b}.top{color:#fff;background:#141210;flex-wrap:wrap;align-items:center;gap:1.2rem;padding:.8rem 1.2rem;display:flex}.top b{font-size:1.05rem}.top nav{flex-wrap:wrap;gap:1rem;display:flex}.top a{color:#fff;font-size:.92rem;font-weight:600;text-decoration:none}.top form{margin-left:auto}.wrap{max-width:1080px;margin:0 auto;padding:1.4rem 1rem 3rem}.card{background:#fff;border:1px solid #e3ddd0;border-radius:14px;margin-bottom:1rem;padding:1.2rem}label{margin:.9rem 0 .3rem;font-size:.88rem;font-weight:700;display:block}input,select,textarea{width:100%;font:inherit;background:#fff;border:1.5px solid #d8d0bf;border-radius:9px;padding:.65rem .8rem}textarea{min-height:120px}.rich{min-height:320px;font-family:ui-monospace,monospace;font-size:.92rem}.btn{color:#fff;cursor:pointer;background:#d90429;border:0;border-radius:999px;padding:.65rem 1.3rem;font-weight:800;text-decoration:none;display:inline-block}.btn.ghost{color:#1c1a16;background:#fff;border:1.5px solid #d8d0bf}.btn.dark{background:#141210}table{border-collapse:collapse;width:100%}th,td{text-align:left;vertical-align:top;border-bottom:1px solid #eee5d4;padding:.55rem .5rem;font-size:.92rem}.row{grid-template-columns:1fr 1fr;gap:1rem;display:grid}@media (width<=720px){.row{grid-template-columns:1fr}}.hint{color:#6b665c;font-size:.85rem}.err{background:#ffe3e3;border:1px solid #f0a3a3;border-radius:10px;padding:.8rem 1rem}.ok{background:#e2f4e4;border:1px solid #9fd3a8;border-radius:10px;padding:.8rem 1rem}.thumb{object-fit:contain;background:#ece7dc;border-radius:8px;width:90px;height:56px}.actions{flex-wrap:wrap;align-items:center;gap:.5rem;display:flex}\n" }], "routeData": { "route": "/admin", "isIndex": true, "type": "page", "pattern": "^\\/admin\\/$", "segments": [[{ "content": "admin", "dynamic": false, "spread": false }]], "params": [], "component": "src/pages/admin/index.astro", "pathname": "/admin", "prerender": false, "fallbackRoutes": [], "distURL": [], "origin": "project", "_meta": { "trailingSlash": "always" } } }, { "file": "", "links": [], "scripts": [], "styles": [], "routeData": { "route": "/api/search", "isIndex": false, "type": "endpoint", "pattern": "^\\/api\\/search\\/$", "segments": [[{ "content": "api", "dynamic": false, "spread": false }], [{ "content": "search", "dynamic": false, "spread": false }]], "params": [], "component": "src/pages/api/search.ts", "pathname": "/api/search", "prerender": false, "fallbackRoutes": [], "distURL": [], "origin": "project", "_meta": { "trailingSlash": "always" } } }, { "file": "", "links": [], "scripts": [], "styles": [{ "type": "external", "src": "_astro/PostCard.B5fMh4CC.css" }], "routeData": { "route": "/cat/[slug]", "isIndex": false, "type": "page", "pattern": "^\\/cat\\/([^/]+?)\\/$", "segments": [[{ "content": "cat", "dynamic": false, "spread": false }], [{ "content": "slug", "dynamic": true, "spread": false }]], "params": ["slug"], "component": "src/pages/cat/[slug].astro", "prerender": false, "fallbackRoutes": [], "distURL": [], "origin": "project", "_meta": { "trailingSlash": "always" } } }, { "file": "", "links": [], "scripts": [], "styles": [], "routeData": { "route": "/media/r2/[...key]", "isIndex": false, "type": "endpoint", "pattern": "^\\/media\\/r2(?:\\/(.*?))?\\/$", "segments": [[{ "content": "media", "dynamic": false, "spread": false }], [{ "content": "r2", "dynamic": false, "spread": false }], [{ "content": "...key", "dynamic": true, "spread": true }]], "params": ["...key"], "component": "src/pages/media/r2/[...key].ts", "prerender": false, "fallbackRoutes": [], "distURL": [], "origin": "project", "_meta": { "trailingSlash": "always" } } }, { "file": "", "links": [], "scripts": [], "styles": [], "routeData": { "route": "/media/[id]/[filename]", "isIndex": false, "type": "endpoint", "pattern": "^\\/media\\/([^/]+?)\\/([^/]+?)\\/$", "segments": [[{ "content": "media", "dynamic": false, "spread": false }], [{ "content": "id", "dynamic": true, "spread": false }], [{ "content": "filename", "dynamic": true, "spread": false }]], "params": ["id", "filename"], "component": "src/pages/media/[id]/[filename].ts", "prerender": false, "fallbackRoutes": [], "distURL": [], "origin": "project", "_meta": { "trailingSlash": "always" } } }, { "file": "", "links": [], "scripts": [], "styles": [{ "type": "external", "src": "_astro/PostCard.B5fMh4CC.css" }], "routeData": { "route": "/[slug]", "isIndex": false, "type": "page", "pattern": "^\\/([^/]+?)\\/$", "segments": [[{ "content": "slug", "dynamic": true, "spread": false }]], "params": ["slug"], "component": "src/pages/[slug].astro", "prerender": false, "fallbackRoutes": [], "distURL": [], "origin": "project", "_meta": { "trailingSlash": "always" } } }, { "file": "", "links": [], "scripts": [], "styles": [{ "type": "external", "src": "_astro/PostCard.B5fMh4CC.css" }, { "type": "external", "src": "_astro/index.Doj5EWbM.css" }], "routeData": { "route": "/", "isIndex": true, "type": "page", "pattern": "^\\/$", "segments": [], "params": [], "component": "src/pages/index.astro", "pathname": "/", "prerender": false, "fallbackRoutes": [], "distURL": [], "origin": "project", "_meta": { "trailingSlash": "always" } } }], "serverLike": true, "middlewareMode": "classic", "site": "https://sosaltoaraguaia.com.br", "base": "/", "serverIslandRoutePrefix": "/_server-islands/", "trailingSlash": "always", "compressHTML": "jsx", "componentMetadata": [["/src/pages/admin/arquivos/index.astro", { "propagation": "none", "containsHead": true }], ["/src/pages/admin/banners/index.astro", { "propagation": "none", "containsHead": true }], ["/src/pages/admin/categorias.astro", { "propagation": "none", "containsHead": true }], ["/src/pages/admin/index.astro", { "propagation": "none", "containsHead": true }], ["/src/pages/admin/login.astro", { "propagation": "none", "containsHead": true }], ["/src/pages/admin/paginas/index.astro", { "propagation": "none", "containsHead": true }], ["/src/pages/admin/posts/[id].astro", { "propagation": "none", "containsHead": true }], ["/src/pages/admin/posts/new.astro", { "propagation": "none", "containsHead": true }], ["/src/pages/admin/setup.astro", { "propagation": "none", "containsHead": true }], ["/src/pages/admin/trocar-senha/index.astro", { "propagation": "none", "containsHead": true }], ["/src/pages/admin/usuarios/index.astro", { "propagation": "none", "containsHead": true }], ["/src/pages/[slug].astro", { "propagation": "none", "containsHead": true }], ["/src/pages/cat/[slug].astro", { "propagation": "none", "containsHead": true }], ["/src/pages/index.astro", { "propagation": "none", "containsHead": true }]], "renderers": [], "clientDirectives": [["idle", "(function(){let e=(e,t)=>{let n=async()=>{await(await e())()},r=typeof t.value==`object`?t.value:void 0,i={timeout:r==null?void 0:r.timeout};`requestIdleCallback`in window?window.requestIdleCallback(n,i):setTimeout(n,i.timeout||200)};(self.Astro||(self.Astro={})).idle=e,window.dispatchEvent(new Event(`astro:idle`))})();"], ["load", "(function(){let e=async e=>{await(await e())()};(self.Astro||(self.Astro={})).load=e,window.dispatchEvent(new Event(`astro:load`))})();"], ["media", "(function(){let e=(e,t)=>{let n=async()=>{await(await e())()};if(t.value){let e=matchMedia(t.value);e.matches?n():e.addEventListener(`change`,n,{once:!0})}};(self.Astro||(self.Astro={})).media=e,window.dispatchEvent(new Event(`astro:media`))})();"], ["only", "(function(){let e=async e=>{await(await e())()};(self.Astro||(self.Astro={})).only=e,window.dispatchEvent(new Event(`astro:only`))})();"], ["visible", "(function(){let e=(e,t,n)=>{let r=async()=>{await(await e())()},i=typeof t.value==`object`?t.value:void 0,a={rootMargin:i==null?void 0:i.rootMargin},o=new IntersectionObserver(e=>{for(let t of e)if(t.isIntersecting){o.disconnect(),r();break}},a);for(let e of n.children)o.observe(e)};(self.Astro||(self.Astro={})).visible=e,window.dispatchEvent(new Event(`astro:visible`))})();"]], "entryModules": { "\0noop-middleware": "virtual_astro_middleware.mjs", "\0virtual:astro:server-island-manifest": "chunks/_virtual_astro_server-island-manifest_CddHi3Kr.mjs", "\0virtual:astro:session-driver": "chunks/_virtual_astro_session-driver_CPZhEqd2.mjs", "\0virtual:astro:actions/noop-entrypoint": "chunks/noop-entrypoint_Cx5UkKLo.mjs", "virtual:cloudflare/worker-entry": "entry.mjs", "\0virtual:astro:page:src/pages/media/r2/[...key]@_@ts": "chunks/_.._CX4hpxCo.mjs", "\0virtual:astro:page:src/pages/media/[id]/[filename]@_@ts": "chunks/_filename__D2w6afxO.mjs", "\0virtual:astro:page:src/pages/admin/posts/[id]@_@astro": "chunks/_id__CZI8xjMN.mjs", "\0virtual:astro:page:src/pages/[slug]@_@astro": "chunks/_slug__-_p9edrl.mjs", "\0virtual:astro:page:src/pages/cat/[slug]@_@astro": "chunks/_slug__CfEwZKZD.mjs", "\0virtual:astro:page:src/pages/admin/categorias@_@astro": "chunks/categorias_CB-BU28L.mjs", "\0virtual:astro:page:node_modules/@astrojs/cloudflare/dist/entrypoints/image-passthrough-endpoint@_@js": "chunks/image-passthrough-endpoint_DT-VruCw.mjs", "\0virtual:astro:page:src/pages/admin/banners/index@_@astro": "chunks/index_BrtkPIJQ.mjs", "\0virtual:astro:page:src/pages/admin/trocar-senha/index@_@astro": "chunks/index_C7_kOXsX.mjs", "\0virtual:astro:page:src/pages/index@_@astro": "chunks/index_CNPMcbmV.mjs", "\0virtual:astro:page:src/pages/admin/paginas/index@_@astro": "chunks/index_Cv1bQIuH.mjs", "\0virtual:astro:page:src/pages/admin/arquivos/index@_@astro": "chunks/index_DX8nXsRk.mjs", "\0virtual:astro:page:src/pages/admin/index@_@astro": "chunks/index_DXi0Re2U.mjs", "\0virtual:astro:page:src/pages/admin/usuarios/index@_@astro": "chunks/index_Dgc8EYxU.mjs", "\0virtual:astro:page:src/pages/admin/login@_@astro": "chunks/login_DSdDDbQV.mjs", "\0virtual:astro:page:src/pages/admin/logout@_@astro": "chunks/logout_bUitbr0Z.mjs", "\0virtual:astro:page:src/pages/admin/posts/new@_@astro": "chunks/new_8gYv7O2a.mjs", "\0virtual:astro:page:src/pages/api/search@_@ts": "chunks/search_CLrNKOMm.mjs", "\0virtual:astro:page:src/pages/admin/setup@_@astro": "chunks/setup_DUcKL-hg.mjs", "/src/components/GestaoLightbox.astro?astro&type=script&index=0&lang.ts": "_astro/GestaoLightbox.astro_astro_type_script_index_0_lang.CwlBbvJd.js", "/src/components/Header.astro?astro&type=script&index=0&lang.ts": "_astro/Header.astro_astro_type_script_index_0_lang.CX9HSn7T.js", "/src/components/HeroSlider.astro?astro&type=script&index=0&lang.ts": "_astro/HeroSlider.astro_astro_type_script_index_0_lang.Dmo-uVWa.js", "/src/layouts/Layout.astro?astro&type=script&index=0&lang.ts": "_astro/Layout.astro_astro_type_script_index_0_lang.CCUvIR7C.js", "/src/components/PostForm.astro?astro&type=script&index=0&lang.ts": "_astro/PostForm.astro_astro_type_script_index_0_lang.CybAKSco.js", "/src/components/SearchBox.astro?astro&type=script&index=0&lang.ts": "_astro/SearchBox.astro_astro_type_script_index_0_lang.0Q4hSdo0.js", "/src/pages/admin/arquivos/index.astro?astro&type=script&index=0&lang.ts": "_astro/index.astro_astro_type_script_index_0_lang.CwwTsHRe.js", "astro:scripts/before-hydration.js": "" }, "inlinedScripts": [["/src/components/GestaoLightbox.astro?astro&type=script&index=0&lang.ts", 'var e=document.querySelector(`[data-lightbox-root]`);if(e){let t=e.querySelector(`[data-lb-img]`),n=e.querySelector(`[data-lb-caption]`),r=e.querySelector(`[data-lb-counter]`),i=e.querySelector(`[data-lb-close]`),a=[],o=0,s=null;function c(e){o=(e+a.length)%a.length,t.src=a[o].src,t.alt=a[o].caption,n.textContent=a[o].caption,r.textContent=`${o+1} / ${a.length}`,[o-1,o+1].forEach(e=>{let t=new Image;t.src=a[(e+a.length)%a.length].src})}function l(){e.hidden=!0,document.body.style.overflow=``,s?.focus()}document.querySelectorAll(`[data-lightbox]`).forEach(t=>{t.addEventListener(`click`,n=>{n.preventDefault(),function(t,n,r){a=Array.from(document.querySelectorAll(`[data-lightbox][data-group="${t}"]`)).sort((e,t)=>Number(e.dataset.index)-Number(t.dataset.index)).map(e=>({src:e.getAttribute(`href`),caption:e.dataset.caption||``})),a.length&&(s=r,e.hidden=!1,document.body.style.overflow=`hidden`,c(n),i.focus())}(t.dataset.group,Number(t.dataset.index||0),t)})}),i.addEventListener(`click`,l),e.querySelector(`[data-lb-prev]`)?.addEventListener(`click`,()=>c(o-1)),e.querySelector(`[data-lb-next]`)?.addEventListener(`click`,()=>c(o+1)),e.addEventListener(`click`,t=>{t.target===e&&l()}),document.addEventListener(`keydown`,t=>{e.hidden||(t.key===`Escape`&&l(),t.key===`ArrowLeft`&&c(o-1),t.key===`ArrowRight`&&c(o+1))});let u=null;e.addEventListener(`pointerdown`,e=>{u=e.clientX}),e.addEventListener(`pointerup`,e=>{u!==null&&Math.abs(e.clientX-u)>48&&c(o+(e.clientX<u?1:-1)),u=null})}'], ["/src/components/Header.astro?astro&type=script&index=0&lang.ts", "document.querySelectorAll(`.has-sub`).forEach(e=>{let t=e.querySelector(`[data-sub-btn]`);t.addEventListener(`click`,()=>{let n=e.classList.toggle(`open`);t.setAttribute(`aria-expanded`,String(n)),document.querySelectorAll(`.has-sub.open`).forEach(t=>{t!==e&&t.classList.remove(`open`)})})}),document.addEventListener(`click`,e=>{e.target.closest(`.has-sub`)||document.querySelectorAll(`.has-sub.open`).forEach(e=>e.classList.remove(`open`))});"], ["/src/components/HeroSlider.astro?astro&type=script&index=0&lang.ts", "document.querySelectorAll(`[data-hero-slider]`).forEach(e=>{let t=Array.from(e.querySelectorAll(`[data-slide]`)),n=Array.from(e.querySelectorAll(`[data-dot]`)),r=e.querySelector(`[data-counter]`),i=e.querySelector(`[data-progress]`),a=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,o=0,s,c=!1;function l(){i&&!a&&(i.classList.remove(`run`,`paused`),i.offsetWidth,i.classList.add(`run`),c&&i.classList.add(`paused`))}function u(){window.clearTimeout(s),a||c||t.length<2||(s=window.setTimeout(()=>d(o+1),6e3))}function d(e){o=(e+t.length)%t.length,t.forEach((e,t)=>{let n=t===o;e.classList.toggle(`active`,n),e.setAttribute(`aria-hidden`,String(!n)),e.tabIndex=n?0:-1}),n.forEach((e,t)=>{e.classList.toggle(`active`,t===o),e.setAttribute(`aria-current`,String(t===o))}),r&&(r.textContent=`${o+1} / ${t.length}`),l(),u()}function f(e){c!==e&&(c=e,i?.classList.toggle(`paused`,c),c?window.clearTimeout(s):u())}e.querySelector(`[data-prev]`)?.addEventListener(`click`,()=>d(o-1)),e.querySelector(`[data-next]`)?.addEventListener(`click`,()=>d(o+1)),n.forEach((e,t)=>e.addEventListener(`click`,()=>d(t))),e.addEventListener(`mouseenter`,()=>f(!0)),e.addEventListener(`mouseleave`,()=>f(!1)),e.addEventListener(`focusin`,()=>f(!0)),e.addEventListener(`focusout`,()=>f(!1)),e.addEventListener(`keydown`,e=>{e.key===`ArrowLeft`&&(e.preventDefault(),d(o-1)),e.key===`ArrowRight`&&(e.preventDefault(),d(o+1))});let p=null;e.addEventListener(`pointerdown`,e=>{p=e.clientX,f(!0)}),e.addEventListener(`pointerup`,e=>{if(p!==null){let t=e.clientX-p;Math.abs(t)>48&&d(o+(t<0?1:-1))}p=null,f(!1)}),e.addEventListener(`pointercancel`,()=>{p=null,f(!1)}),document.addEventListener(`visibilitychange`,()=>f(document.hidden)),l(),u()});"], ["/src/layouts/Layout.astro?astro&type=script&index=0&lang.ts", "var e=new IntersectionObserver(t=>t.forEach(t=>{t.isIntersecting&&(t.target.classList.add(`in`),e.unobserve(t.target))}),{threshold:.08});document.querySelectorAll(`[data-reveal]`).forEach(t=>e.observe(t));"], ["/src/components/PostForm.astro?astro&type=script&index=0&lang.ts", 'var e=document.querySelector(`[name=body_html]`);document.querySelectorAll(`[data-insert]`).forEach(t=>t.addEventListener(`click`,()=>{let n=t.dataset.insert,r=``;if(n===`youtube`){let e=prompt(`Cole o link do YouTube:`);if(!e)return;r=`\n${e}\n`}else{let e=prompt(`URL da imagem (do File Manager ou externa):`);if(!e)return;let t=prompt(`Legenda (opcional):`)||``;r=`\n<figure class="align-${n}"><img src="${e}" alt="">${t?`<figcaption>${t}</figcaption>`:``}</figure>\n`}e.setRangeText(r,e.selectionStart,e.selectionEnd,`end`),e.focus()}));'], ["/src/components/SearchBox.astro?astro&type=script&index=0&lang.ts", 'document.querySelectorAll(`[data-search]`).forEach(e=>{let t=e.querySelector(`[data-search-input]`),n=e.querySelector(`[data-search-results]`),r=e.querySelector(`[data-search-data]`),i=JSON.parse(r.textContent||`[]`),a,o=e=>e.normalize(`NFD`).replace(/[\\u0300-\\u036f]/g,``).toLowerCase(),s=-1,c=[];function l(){n.hidden=!0,t.setAttribute(`aria-expanded`,`false`),s=-1}function u(e){let t=o(e.trim());t.length<2?l():(c=i.filter(e=>o(`${e.title} ${e.category} ${e.excerpt}`).includes(t)).slice(0,8),clearTimeout(a),a=setTimeout(async()=>{try{let t=await fetch(`/api/search/?q=`+encodeURIComponent(e.trim()));if(t.ok){let e=await t.json();Array.isArray(e)&&e.length&&(c=e,d())}}catch{}},220),d())}function d(){s=c.length?0:-1,n.innerHTML=c.length?c.map((e,t)=>`\n          <a href="/${e.slug}/" role="option" data-i="${t}" class="${t===s?`sel`:``}">\n            ${e.thumb?`<img src="${e.thumb}" alt="" loading="lazy">`:`<img alt="">`}\n            <span><span class="t">${e.title}</span><br>\n            <span class="m"><b>${e.category}</b> \xB7 ${e.dateLabel}</span></span>\n          </a>`).join(``):`<div class="empty">Nenhuma mat\xE9ria encontrada na pr\xE9via. Na vers\xE3o completa a busca varre as 332 mat\xE9rias do acervo.</div>`,n.hidden=!1,t.setAttribute(`aria-expanded`,`true`)}function f(e){c.length&&(s=(s+e+c.length)%c.length,n.querySelectorAll(`a`).forEach((e,t)=>e.classList.toggle(`sel`,t===s)))}t.addEventListener(`input`,()=>u(t.value)),t.addEventListener(`focus`,()=>u(t.value)),t.addEventListener(`keydown`,e=>{e.key===`ArrowDown`?(e.preventDefault(),f(1)):e.key===`ArrowUp`?(e.preventDefault(),f(-1)):e.key===`Enter`&&s>=0&&c[s]?location.href=`/${c[s].slug}/`:e.key===`Escape`&&l()}),document.addEventListener(`click`,t=>{e.contains(t.target)||l()})});'], ["/src/pages/admin/arquivos/index.astro?astro&type=script&index=0&lang.ts", "var e=document.querySelector(`input[name=files]`);e.addEventListener(`change`,async()=>{let t=Number(document.getElementById(`maxw`).value)||1600,n=[];for(let r of Array.from(e.files||[])){if(!r.type.startsWith(`image/`)||r.type===`image/gif`){n.push(r);continue}let e=await createImageBitmap(r).catch(()=>null);if(!e||e.width<=t){n.push(r);continue}let i=document.createElement(`canvas`);i.width=t,i.height=Math.round(e.height*t/e.width),i.getContext(`2d`).drawImage(e,0,0,i.width,i.height);let a=await new Promise(e=>i.toBlob(e,`image/jpeg`,.85));n.push(a?new File([a],r.name.replace(/\\.\\w+$/,`.jpg`),{type:`image/jpeg`}):r)}let r=new DataTransfer;n.forEach(e=>r.items.add(e)),e.files=r.files});"]], "assets": ["/_astro/PostCard.B5fMh4CC.css", "/_astro/index.Doj5EWbM.css", "/brand/logo.png", "/brand/slogan.png", "/images/banner-amarribo.gif", "/images/banner-avaaz.gif", "/images/banner-cnj.jpg", "/images/banner-ibv.jpg", "/images/banner-imoveis.png", "/images/banner-mcce.gif", "/images/banner-mnbd-rj.gif", "/images/banner-mnbd.jpg", "/images/banner-mpf.jpg", "/images/banner-mpmt.jpg", "/images/banner-nao-erreis.png", "/images/banner-nao-reeleja.jpg", "/images/banner-transparencia.jpg", "/images/banner-ultima-pedra-fundo.jpg", "/images/banner-viciotemcura.png", "/images/banner-youtube.gif", "/images/cover-sos.jpg", "/images/dest-bombeiros.jpg", "/images/dest-dinheiro.jpg", "/images/dest-feira.jpg", "/images/dest-lixo.jpg", "/images/dest-predio.jpg", "/images/dest-usina.jpg", "/images/gestao2013-1.png", "/images/gestao2013-2.png", "/images/gestao2013-prefeito.png", "/images/gestao2017-1.png", "/images/gestao2017-2.png", "/images/gestao2017-prefeito.png", "/images/post-cultura.jpg", "/images/post-historia.png", "/images/post-mt.jpeg", "/images/post-mt100.jpg", "/images/post-parque.png", "/images/post-votos.jpg", "/images/post-zombam.jpg", "/images/whatsapp.png"], "buildFormat": "directory", "checkOrigin": true, "actionBodySizeLimit": 1048576, "serverIslandBodySizeLimit": 1048576, "allowedDomains": [], "key": "4RBuHiUYDiSFDvc8T2Ab1dMWrJWL5tym1v2c6v+mTaI=", "image": {}, "devToolbar": { "enabled": false, "debugInfoOutput": "" }, "logLevel": "info", "shouldInjectCspMetaTags": false, "absoluteServerDir": "file:///home/hatch/workspace/sosaltoaraguaia/site/dist/server/" }, void 0, import.meta.url);
var manifestRoutes = _manifest.routes;
var manifest = Object.assign(_manifest, {
  renderers,
  actions: () => Promise.resolve().then(() => (init_noop_entrypoint_Cx5UkKLo(), noop_entrypoint_Cx5UkKLo_exports)),
  middleware: () => Promise.resolve().then(() => (init_virtual_astro_middleware(), virtual_astro_middleware_exports)),
  sessionDriver: () => Promise.resolve().then(() => (init_virtual_astro_session_driver_CPZhEqd2(), virtual_astro_session_driver_CPZhEqd2_exports)),
  serverIslandMappings: () => Promise.resolve().then(() => (init_virtual_astro_server_island_manifest_CddHi3Kr(), virtual_astro_server_island_manifest_CddHi3Kr_exports)),
  routes: manifestRoutes,
  pageMap
});
function getAmbientManifest() {
  const manifest$1 = manifest;
  if (!manifest$1) throw new AstroError(NoManifestAvailable);
  return manifest$1;
}
var renderOptionsSymbol = /* @__PURE__ */ Symbol.for("astro.renderOptions");
function getRenderOptions(request) {
  return Reflect.get(request, renderOptionsSymbol);
}
function setRenderOptions(request, options) {
  Reflect.set(request, renderOptionsSymbol, options);
}
function defineMiddleware(fn) {
  return fn;
}
var FORM_CONTENT_TYPES = [
  "application/x-www-form-urlencoded",
  "multipart/form-data",
  "text/plain"
];
var SAFE_METHODS = [
  "GET",
  "HEAD",
  "OPTIONS"
];
function isForbiddenCrossOriginRequest(request, url, isPrerendered) {
  if (isPrerendered) return false;
  if (SAFE_METHODS.includes(request.method)) return false;
  const contentType = request.headers.get("content-type");
  if (contentType && !hasFormLikeHeader(contentType)) return false;
  switch (request.headers.get("sec-fetch-site")) {
    case "":
    case null:
      break;
    case "same-origin":
    case "none":
      return false;
    default:
      return true;
  }
  const origin = request.headers.get("origin");
  if (!origin) return false;
  return origin !== url.origin;
}
function createCrossOriginForbiddenResponse(request) {
  return new Response(`Cross-site ${request.method} form submissions are forbidden`, { status: 403 });
}
function createOriginCheckMiddleware() {
  return defineMiddleware((context2, next) => {
    const { request, url, isPrerendered } = context2;
    if (isForbiddenCrossOriginRequest(request, url, isPrerendered)) return createCrossOriginForbiddenResponse(request);
    return next();
  });
}
function hasFormLikeHeader(contentType) {
  if (contentType) {
    for (const FORM_CONTENT_TYPE of FORM_CONTENT_TYPES) if (contentType.toLowerCase().includes(FORM_CONTENT_TYPE)) return true;
  }
  return false;
}
var FetchFeatures = {
  redirects: 1,
  sessions: 2,
  actions: 4,
  middleware: 8,
  i18n: 16,
  cache: 32
};
var ALL_FETCH_FEATURES = FetchFeatures.redirects | FetchFeatures.sessions | FetchFeatures.actions | FetchFeatures.middleware | FetchFeatures.i18n | FetchFeatures.cache;
var usedFeatures = /* @__PURE__ */ new WeakMap();
function markFeatureUsed(manifest2, feature) {
  const entry = usedFeatures.get(manifest2);
  if (entry) entry.bits |= feature;
  else usedFeatures.set(manifest2, { bits: feature });
}
function getUsedFeatures(manifest2) {
  return usedFeatures.get(manifest2)?.bits ?? 0;
}
function rejectInvalidEncoding(state) {
  if (state.invalidEncoding) return new Response(null, {
    status: 400,
    statusText: "Bad Request"
  });
}
var MAX_ARRAY_LEN = 2 ** 32 - 1;
var MAX_ARRAY_INDEX = MAX_ARRAY_LEN - 1;
var DevalueError = class extends Error {
  /**
  * @param {string} message
  * @param {string[]} keys
  * @param {any} [value] - The value that failed to be serialized
  * @param {any} [root] - The root value being serialized
  */
  constructor(message, keys, value, root) {
    super(message);
    this.name = "DevalueError";
    this.path = keys.join("");
    this.value = value;
    this.root = root;
  }
};
var MAP_KEY = /* @__PURE__ */ Symbol();
function format_path(keys, format_map_key) {
  const path = [];
  for (let i2 = 0; i2 < keys.length; i2 += 1) {
    const segment = keys[i2];
    if (segment === MAP_KEY) path.push(`.get(${format_map_key(keys[++i2])})`);
    else if (typeof segment === "number") path.push(`[${segment}]`);
    else path.push(stringify_key(segment));
  }
  return path;
}
var object_proto_names = /* @__PURE__ */ Object.getOwnPropertyNames(Object.prototype).sort().join("\0");
function is_plain_object(thing) {
  const proto = Object.getPrototypeOf(thing);
  return proto === Object.prototype || proto === null || Object.getPrototypeOf(proto) === null || Object.getOwnPropertyNames(proto).sort().join("\0") === object_proto_names;
}
function get_type(thing) {
  return Object.prototype.toString.call(thing).slice(8, -1);
}
function is_buffer(thing) {
  return typeof Buffer !== "undefined" && Buffer.isBuffer(thing);
}
var needs_escape = /["<\\\u0000-\u001f\u2028\u2029]/;
var surrogate = /[\ud800-\udfff]/;
var is_well_formed = typeof String.prototype.isWellFormed === "function" ? (str) => str.isWellFormed() : (str) => !surrogate.test(str);
var json_leaves_raw = /[<\u2028\u2029]/g;
var raw_escapes = {
  "<": "\\u003C",
  "\u2028": "\\u2028",
  "\u2029": "\\u2029"
};
function escape_raw(char) {
  return raw_escapes[char];
}
function stringify_string(str) {
  if (!needs_escape.test(str) && is_well_formed(str)) return `"${str}"`;
  return JSON.stringify(str).replace(json_leaves_raw, escape_raw);
}
var MAX_CACHED_KEY_LENGTH = 64;
var quoted_keys = /* @__PURE__ */ new Map();
function quote_key(key) {
  if (key.length > MAX_CACHED_KEY_LENGTH) return stringify_string(key);
  let quoted = quoted_keys.get(key);
  if (quoted === void 0) {
    if (quoted_keys.size >= 1024) quoted_keys.clear();
    quoted = stringify_string(key);
    quoted_keys.set(key, quoted);
  }
  return quoted;
}
function enumerable_symbols(object) {
  const symbols = Object.getOwnPropertySymbols(object);
  return symbols.length === 0 ? symbols : symbols.filter((symbol) => Object.getOwnPropertyDescriptor(object, symbol)?.enumerable);
}
var is_identifier = /^[a-zA-Z_$][a-zA-Z_$0-9]*$/;
function stringify_key(key) {
  return is_identifier.test(key) ? "." + key : "[" + JSON.stringify(key) + "]";
}
function is_valid_array_index(n2) {
  if (!Number.isInteger(n2)) return false;
  if (n2 < 0) return false;
  if (n2 > MAX_ARRAY_INDEX) return false;
  return true;
}
function is_valid_array_len(n2) {
  if (!Number.isInteger(n2)) return false;
  if (n2 < 0) return false;
  if (n2 > MAX_ARRAY_LEN) return false;
  return true;
}
function is_valid_array_index_string(s2) {
  if (s2.length === 0) return false;
  if (s2.length > 1 && s2.charCodeAt(0) === 48) return false;
  for (let i2 = 0; i2 < s2.length; i2++) {
    const c = s2.charCodeAt(i2);
    if (c < 48 || c > 57) return false;
  }
  return is_valid_array_index(+s2);
}
function array_index_cut(keys) {
  for (var i2 = keys.length - 1; i2 >= 0; i2--) if (is_valid_array_index_string(keys[i2])) break;
  return i2 + 1;
}
function valid_array_indices(array) {
  const keys = Object.keys(array);
  keys.length = array_index_cut(keys);
  return keys;
}
function encode_native(array_buffer) {
  return new Uint8Array(array_buffer).toBase64();
}
function decode_native(base64) {
  return Uint8Array.fromBase64(base64).buffer;
}
function encode_buffer(array_buffer) {
  return Buffer.from(array_buffer).toString("base64");
}
function decode_buffer(base64) {
  return Uint8Array.from(Buffer.from(base64, "base64")).buffer;
}
function encode_legacy(array_buffer) {
  const array = new Uint8Array(array_buffer);
  let binary2 = "";
  const chunk_size = 32768;
  for (let i2 = 0; i2 < array.length; i2 += chunk_size) {
    const chunk = array.subarray(i2, i2 + chunk_size);
    binary2 += String.fromCharCode.apply(
      null,
      chunk
      /** @type {number[]} */
      /** @type {unknown} */
    );
  }
  return btoa(binary2);
}
function decode_legacy(base64) {
  const binary_string = atob(base64);
  const len = binary_string.length;
  const array = new Uint8Array(len);
  for (let i2 = 0; i2 < len; i2++) array[i2] = binary_string.charCodeAt(i2);
  return array.buffer;
}
var native = typeof Uint8Array.fromBase64 === "function";
var buffer = typeof process === "object" && process.versions?.node !== void 0;
var encode64 = native ? encode_native : buffer ? encode_buffer : encode_legacy;
var decode64 = native ? decode_native : buffer ? decode_buffer : decode_legacy;
function merge_operations(defaults, overrides) {
  if (!overrides) return defaults;
  const merged = (
    /** @type {T} */
    {}
  );
  for (const key of Object.keys(defaults)) merged[key] = overrides[key] ?? defaults[key];
  return merged;
}
var NOT_PLAIN = /* @__PURE__ */ Object.freeze({ kind: "not-plain" });
var SYMBOL_KEYS = /* @__PURE__ */ Object.freeze({ kind: "symbol-keys" });
var default_stringify_operations = /* @__PURE__ */ Object.freeze({
  identify: (value) => value,
  typeOf: (value) => value === null ? "null" : typeof value,
  toPrimitive: (value) => value,
  tagOf: (value) => get_type(value),
  isThenable: (value) => typeof value.then === "function",
  toPromise: (thenable) => Promise.resolve(thenable),
  unbox: (boxed) => boxed.valueOf(),
  toISOString: (date) => isNaN(date.getDate()) ? "" : date.toISOString(),
  toStringValue: (value) => value.toString(),
  regExpInfo: (regexp) => ({
    source: regexp.source,
    flags: regexp.flags
  }),
  valuesOf: (set) => set,
  entriesOf: (map) => map,
  viewInfo: (view) => {
    if (is_buffer(view)) view = new Uint8Array(view);
    return {
      buffer: view.buffer,
      byteOffset: view.byteOffset,
      byteLength: view.byteLength,
      length: view.length,
      bufferByteLength: view.buffer.byteLength
    };
  },
  toArrayBuffer: (buffer2) => buffer2,
  lengthOf: (array) => array.length,
  hasOwn: (value, key) => Object.hasOwn(value, key),
  indicesOf: (array) => valid_array_indices(array),
  shapeOf: (value) => {
    if (!is_plain_object(value)) return NOT_PLAIN;
    if (enumerable_symbols(value).length > 0) return SYMBOL_KEYS;
    return {
      kind: Object.getPrototypeOf(value) === null ? "null-proto" : "plain",
      keys: Object.keys(value)
    };
  },
  get: (value, key) => value[key]
});
var array_buffer_byte_length = (
  /** @type {() => number} */
  Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, "byteLength")?.get
);
var shared_array_buffer_byte_length = typeof SharedArrayBuffer === "undefined" ? void 0 : Object.getOwnPropertyDescriptor(SharedArrayBuffer.prototype, "byteLength")?.get;
var default_parse_operations = /* @__PURE__ */ Object.freeze({
  fromPrimitive: (primitive) => primitive,
  fromISOString: (iso) => new Date(iso),
  fromStringValue: (tag, text) => {
    if (tag === "URL") return new URL(text);
    if (tag === "URLSearchParams") return new URLSearchParams(text);
    return Temporal[tag.slice(9)].from(text);
  },
  fromArrayBuffer: (buffer2) => buffer2,
  fromRegExpInfo: (source, flags) => new RegExp(source, flags),
  fromViewInfo: (tag, buffer2, byteOffset, length) => {
    try {
      array_buffer_byte_length.call(buffer2);
    } catch (error3) {
      if (!shared_array_buffer_byte_length) throw error3;
      shared_array_buffer_byte_length.call(buffer2);
    }
    const Constructor = (
      /** @type {any} */
      globalThis[tag]
    );
    return byteOffset !== void 0 ? new Constructor(buffer2, byteOffset, length) : new Constructor(buffer2);
  },
  box: (value) => Object(value),
  createArray: (length) => new Array(length),
  createSparseArray: (length) => {
    const array = [];
    array[MAX_ARRAY_INDEX] = void 0;
    delete array[MAX_ARRAY_INDEX];
    array.length = length;
    return array;
  },
  createObject: () => ({}),
  createNullPrototypeObject: () => /* @__PURE__ */ Object.create(null),
  createSet: () => /* @__PURE__ */ new Set(),
  createMap: () => /* @__PURE__ */ new Map(),
  set: (target, key, value) => {
    target[key] = value;
  },
  addValue: (set, value) => {
    set.add(value);
  },
  addEntry: (map, key, value) => {
    map.set(key, value);
  }
});
function invalid() {
  throw new Error("Invalid input");
}
function parse(serialized, revivers, options) {
  return unflatten(JSON.parse(serialized), revivers, options);
}
function unflatten(parsed, revivers, options) {
  const ops = merge_operations(default_parse_operations, options?.operations);
  if (typeof parsed === "number") return hydrate(parsed, true);
  if (!Array.isArray(parsed) || parsed.length === 0) invalid();
  const values = (
    /** @type {any[]} */
    parsed
  );
  const hydrated = Array(values.length);
  let hydrating = null;
  function get_raw(index) {
    if (!is_valid_array_index(index) || index >= values.length) invalid();
    return values[index];
  }
  function hydrate(index, standalone = false) {
    if (index === -1) return ops.fromPrimitive(void 0);
    if (index === -3) return ops.fromPrimitive(NaN);
    if (index === -4) return ops.fromPrimitive(Infinity);
    if (index === -5) return ops.fromPrimitive(-Infinity);
    if (index === -6) return ops.fromPrimitive(-0);
    if (standalone || typeof index !== "number") invalid();
    if (index in hydrated) return hydrated[index];
    if (index >= values.length) invalid();
    const value = values[index];
    if (!value || typeof value !== "object") hydrated[index] = ops.fromPrimitive(value);
    else if (Array.isArray(value)) {
      if (typeof value[0] === "string") {
        const type = value[0];
        const reviver = revivers && Object.hasOwn(revivers, type) ? revivers[type] : void 0;
        if (reviver) {
          let i2 = value[1];
          if (typeof i2 !== "number") i2 = values.push(value[1]) - 1;
          if (Object.hasOwn(hydrated, i2)) return hydrated[index] = reviver(hydrated[i2]);
          hydrating ??= /* @__PURE__ */ new Set();
          if (hydrating.has(i2)) throw new Error("Invalid circular reference");
          hydrating.add(i2);
          hydrated[index] = reviver(hydrate(i2));
          hydrating.delete(i2);
          return hydrated[index];
        }
        switch (type) {
          case "Date":
            hydrated[index] = ops.fromISOString(value[1]);
            break;
          case "Set":
            const set = ops.createSet();
            hydrated[index] = set;
            for (let i2 = 1; i2 < value.length; i2 += 1) ops.addValue(set, hydrate(value[i2]));
            break;
          case "Map":
            const map = ops.createMap();
            hydrated[index] = map;
            for (let i2 = 1; i2 < value.length; i2 += 2) ops.addEntry(map, hydrate(value[i2]), hydrate(value[i2 + 1]));
            break;
          case "RegExp":
            hydrated[index] = ops.fromRegExpInfo(value[1], value[2]);
            break;
          case "Object": {
            const wrapped_index = value[1];
            if (!(wrapped_index === -3 || wrapped_index === -4 || wrapped_index === -5 || wrapped_index === -6)) {
              const wrapped = get_raw(wrapped_index);
              const is_bigint = Array.isArray(wrapped) && wrapped[0] === "BigInt";
              if ((wrapped === void 0 || typeof wrapped === "object") && !is_bigint) invalid();
            }
            hydrated[index] = ops.box(hydrate(wrapped_index));
            break;
          }
          case "BigInt":
            hydrated[index] = ops.fromPrimitive(BigInt(value[1]));
            break;
          case "null":
            const obj = ops.createNullPrototypeObject();
            hydrated[index] = obj;
            for (let i2 = 1; i2 < value.length; i2 += 2) {
              const key = value[i2];
              if (typeof key !== "string") throw new Error("Cannot parse an object with a non-string key");
              if (key === "__proto__") throw new Error("Cannot parse an object with a `__proto__` property");
              ops.set(obj, key, hydrate(value[i2 + 1]));
            }
            break;
          case "Int8Array":
          case "Uint8Array":
          case "Uint8ClampedArray":
          case "Int16Array":
          case "Uint16Array":
          case "Float16Array":
          case "Int32Array":
          case "Uint32Array":
          case "Float32Array":
          case "Float64Array":
          case "BigInt64Array":
          case "BigUint64Array":
          case "DataView": {
            const buffer_index = value[1];
            const raw = get_raw(buffer_index);
            if (!Array.isArray(raw) || raw[0] !== "ArrayBuffer") invalid();
            const buffer2 = hydrate(buffer_index);
            hydrated[index] = ops.fromViewInfo(type, buffer2, value[2], value[3]);
            break;
          }
          case "ArrayBuffer": {
            const base64 = value[1];
            if (typeof base64 !== "string") throw new Error("Invalid ArrayBuffer encoding");
            hydrated[index] = ops.fromArrayBuffer(decode64(base64));
            break;
          }
          case "URL":
          case "URLSearchParams":
          case "Temporal.Duration":
          case "Temporal.Instant":
          case "Temporal.PlainDate":
          case "Temporal.PlainTime":
          case "Temporal.PlainDateTime":
          case "Temporal.PlainMonthDay":
          case "Temporal.PlainYearMonth":
          case "Temporal.ZonedDateTime":
            hydrated[index] = ops.fromStringValue(type, value[1]);
            break;
          default:
            throw new Error(`Unknown type ${type}`);
        }
      } else if (value[0] === -7) {
        const len = value[1];
        if (!is_valid_array_len(len)) invalid();
        const array = ops.createSparseArray(len);
        hydrated[index] = array;
        for (let i2 = 2; i2 < value.length; i2 += 2) {
          const idx = value[i2];
          if (!is_valid_array_index(idx) || idx >= len) invalid();
          ops.set(array, idx, hydrate(value[i2 + 1]));
        }
      } else {
        const array = ops.createArray(value.length);
        hydrated[index] = array;
        for (let i2 = 0; i2 < value.length; i2 += 1) {
          const n2 = value[i2];
          if (n2 === -2) continue;
          ops.set(array, i2, hydrate(n2));
        }
      }
    } else {
      const object = ops.createObject();
      hydrated[index] = object;
      for (const key of Object.keys(value)) {
        if (key === "__proto__") throw new Error("Cannot parse an object with a `__proto__` property");
        ops.set(object, key, hydrate(value[key]));
      }
    }
    return hydrated[index];
  }
  return hydrate(0);
}
function stringify(value, reducers, options) {
  const stringified = run(false, value, reducers, options);
  return typeof stringified === "string" ? stringified : `[${stringified.join(",")}]`;
}
function run(async, value, reducers, options) {
  const ops = merge_operations(default_stringify_operations, options?.operations);
  const stringified = [];
  const indexes = /* @__PURE__ */ new Map();
  const custom = [];
  if (reducers) for (const key of Object.getOwnPropertyNames(reducers)) custom.push({
    key,
    fn: reducers[key]
  });
  let keys = [];
  let p = 0;
  function error3(message, thing) {
    throw new DevalueError(message, format_path(keys, (key) => {
      const key_type = ops.typeOf(key);
      return key_type !== "object" && key_type !== "function" && key_type !== "symbol" ? stringify_primitive(ops.toPrimitive(key)) : "...";
    }), thing, value);
  }
  function flatten(thing, index2) {
    const type = ops.typeOf(thing);
    if (type === "undefined") return -1;
    let number;
    if (type === "number") {
      number = /** @type {number} */
      ops.toPrimitive(thing);
      if (Number.isNaN(number)) return -3;
      if (number === Infinity) return -4;
      if (number === -Infinity) return -5;
      if (number === 0 && 1 / number < 0) return -6;
    }
    const id = ops.identify(thing);
    if (indexes.has(id)) return indexes.get(id);
    index2 ??= p++;
    indexes.set(id, index2);
    for (const { key, fn } of custom) {
      const value2 = fn(thing);
      if (value2) {
        stringified[index2] = `["${key}",${flatten(value2)}]`;
        return index2;
      }
    }
    if (type === "function") error3(`Cannot stringify a function`, thing);
    else if (type === "symbol") error3(`Cannot stringify a Symbol primitive`, thing);
    let str = "";
    if (type !== "object") str = stringify_primitive(type === "number" ? number : ops.toPrimitive(thing));
    else if (ops.isThenable(thing)) {
      if (!async) error3(`Cannot stringify a Promise or thenable \u2014 use stringifyAsync instead`, thing);
      const prev_keys = keys.slice();
      str = ops.toPromise(thing).then((value2) => {
        keys = prev_keys;
        const i2 = flatten(value2, index2);
        if (i2 < 0) stringified[index2] = i2;
      });
      str.catch(() => {
      });
    } else {
      const tag = ops.tagOf(thing);
      switch (tag) {
        case "Number":
        case "String":
        case "Boolean":
        case "BigInt":
          str = `["Object",${flatten(ops.unbox(thing))}]`;
          break;
        case "Date":
          str = `["Date","${ops.toISOString(thing)}"]`;
          break;
        case "URL":
          str = `["URL",${stringify_string(ops.toStringValue(thing))}]`;
          break;
        case "URLSearchParams":
          str = `["URLSearchParams",${stringify_string(ops.toStringValue(thing))}]`;
          break;
        case "RegExp":
          const { source, flags } = ops.regExpInfo(thing);
          str = flags ? `["RegExp",${stringify_string(source)},"${flags}"]` : `["RegExp",${stringify_string(source)}]`;
          break;
        case "Array": {
          let mostly_dense = false;
          const length = ops.lengthOf(thing);
          str = "[";
          for (let i2 = 0; i2 < length; i2 += 1) {
            if (i2 > 0) str += ",";
            if (ops.hasOwn(thing, i2)) {
              keys.push(i2);
              str += flatten(ops.get(thing, i2));
              keys.pop();
            } else if (mostly_dense) str += -2;
            else {
              const populated_keys = ops.indicesOf(thing);
              const population = populated_keys.length;
              const d = String(length).length;
              if ((length - population) * 3 > 4 + d + population * (d + 1)) {
                str = "[-7," + length;
                for (let j = 0; j < populated_keys.length; j++) {
                  const key = populated_keys[j];
                  keys.push(+key);
                  str += "," + key + "," + flatten(ops.get(thing, key));
                  keys.pop();
                }
                break;
              } else {
                mostly_dense = true;
                str += -2;
              }
            }
          }
          str += "]";
          break;
        }
        case "Set":
          str = '["Set"';
          for (const value2 of ops.valuesOf(thing)) str += `,${flatten(value2)}`;
          str += "]";
          break;
        case "Map":
          str = '["Map"';
          for (const [key, value2] of ops.entriesOf(thing)) {
            keys.push(MAP_KEY, key);
            str += `,${flatten(key)},${flatten(value2)}`;
            keys.pop();
            keys.pop();
          }
          str += "]";
          break;
        case "Int8Array":
        case "Uint8Array":
        case "Uint8ClampedArray":
        case "Int16Array":
        case "Uint16Array":
        case "Float16Array":
        case "Int32Array":
        case "Uint32Array":
        case "Float32Array":
        case "Float64Array":
        case "BigInt64Array":
        case "BigUint64Array": {
          const info3 = ops.viewInfo(thing);
          str = '["' + tag + '",' + flatten(info3.buffer);
          if (info3.byteLength !== info3.bufferByteLength) str += `,${info3.byteOffset},${info3.length}`;
          str += "]";
          break;
        }
        case "DataView": {
          const info3 = ops.viewInfo(thing);
          str = '["' + tag + '",' + flatten(info3.buffer);
          if (info3.byteLength !== info3.bufferByteLength) str += `,${info3.byteOffset},${info3.byteLength}`;
          str += "]";
          break;
        }
        case "ArrayBuffer":
          str = `["ArrayBuffer","${encode64(ops.toArrayBuffer(thing))}"]`;
          break;
        case "Temporal.Duration":
        case "Temporal.Instant":
        case "Temporal.PlainDate":
        case "Temporal.PlainTime":
        case "Temporal.PlainDateTime":
        case "Temporal.PlainMonthDay":
        case "Temporal.PlainYearMonth":
        case "Temporal.ZonedDateTime":
          str = `["${tag}",${stringify_string(ops.toStringValue(thing))}]`;
          break;
        default: {
          const shape = ops.shapeOf(thing);
          if (shape.kind === "not-plain") error3(`Cannot stringify arbitrary non-POJOs`, thing);
          if (shape.kind === "symbol-keys") error3(`Cannot stringify POJOs with symbolic keys`, thing);
          if (shape.kind === "null-proto") {
            str = '["null"';
            for (const key of shape.keys) {
              if (key === "__proto__") error3(`Cannot stringify objects with __proto__ keys`, thing);
              keys.push(key);
              str += `,${quote_key(key)},${flatten(ops.get(thing, key))}`;
              keys.pop();
            }
            str += "]";
          } else {
            str = "{";
            let started = false;
            for (const key of shape.keys) {
              if (key === "__proto__") error3(`Cannot stringify objects with __proto__ keys`, thing);
              if (started) str += ",";
              started = true;
              keys.push(key);
              str += `${quote_key(key)}:${flatten(ops.get(thing, key))}`;
              keys.pop();
            }
            str += "}";
          }
        }
      }
    }
    stringified[index2] = str;
    return index2;
  }
  const index = flatten(value);
  if (index < 0) return `${index}`;
  return stringified;
}
function stringify_primitive(thing) {
  const type = typeof thing;
  if (type === "string") return stringify_string(thing);
  if (thing === void 0) return (-1).toString();
  if (thing === 0 && 1 / thing < 0) return (-6).toString();
  if (type === "bigint") return `["BigInt","${thing}"]`;
  return String(thing);
}
function shouldAppendForwardSlash(trailingSlash, buildFormat) {
  switch (trailingSlash) {
    case "always":
      return true;
    case "never":
      return false;
    case "ignore":
      switch (buildFormat) {
        case "directory":
          return true;
        case "preserve":
        case "file":
          return false;
      }
  }
}
var ASTRO_GENERATOR2 = `Astro v7.5.3`;
var ASTRO_ERROR_HEADER = "X-Astro-Error";
var DEFAULT_404_COMPONENT = "astro-default-404.astro";
var REDIRECT_STATUS_CODES = [
  301,
  302,
  303,
  307,
  308,
  300,
  304
];
var REROUTABLE_STATUS_CODES = [404, 500];
var STATUS_CODE_PAGES = /* @__PURE__ */ new Set([
  "/404",
  "/500",
  "/3xx"
]);
var clientAddressSymbol = /* @__PURE__ */ Symbol.for("astro.clientAddress");
var originPathnameSymbol = /* @__PURE__ */ Symbol.for("astro.originPathname");
var fetchStateSymbol = /* @__PURE__ */ Symbol.for("astro.fetchState");
var responseSentSymbol$1 = /* @__PURE__ */ Symbol.for("astro.responseSent");
var ACTION_QUERY_PARAMS = {
  actionName: "_action",
  actionPayload: "_astroActionPayload"
};
var codeToStatusMap = {
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  PAYMENT_REQUIRED: 402,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  NOT_ACCEPTABLE: 406,
  PROXY_AUTHENTICATION_REQUIRED: 407,
  REQUEST_TIMEOUT: 408,
  CONFLICT: 409,
  GONE: 410,
  LENGTH_REQUIRED: 411,
  PRECONDITION_FAILED: 412,
  CONTENT_TOO_LARGE: 413,
  URI_TOO_LONG: 414,
  UNSUPPORTED_MEDIA_TYPE: 415,
  RANGE_NOT_SATISFIABLE: 416,
  EXPECTATION_FAILED: 417,
  MISDIRECTED_REQUEST: 421,
  UNPROCESSABLE_CONTENT: 422,
  LOCKED: 423,
  FAILED_DEPENDENCY: 424,
  TOO_EARLY: 425,
  UPGRADE_REQUIRED: 426,
  PRECONDITION_REQUIRED: 428,
  TOO_MANY_REQUESTS: 429,
  REQUEST_HEADER_FIELDS_TOO_LARGE: 431,
  UNAVAILABLE_FOR_LEGAL_REASONS: 451,
  INTERNAL_SERVER_ERROR: 500,
  NOT_IMPLEMENTED: 501,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
  GATEWAY_TIMEOUT: 504,
  HTTP_VERSION_NOT_SUPPORTED: 505,
  VARIANT_ALSO_NEGOTIATES: 506,
  INSUFFICIENT_STORAGE: 507,
  LOOP_DETECTED: 508,
  NETWORK_AUTHENTICATION_REQUIRED: 511
};
var statusToCodeMap = Object.fromEntries(Object.entries(codeToStatusMap).map(([key, value]) => [value, key]));
var ActionError = class ActionError2 extends Error {
  type = "AstroActionError";
  code = "INTERNAL_SERVER_ERROR";
  status = 500;
  constructor(params) {
    super(params.message);
    this.code = params.code;
    this.status = ActionError2.codeToStatus(params.code);
    if (params.stack) this.stack = params.stack;
  }
  static codeToStatus(code) {
    return codeToStatusMap[code];
  }
  static statusToCode(status) {
    return statusToCodeMap[status] ?? "INTERNAL_SERVER_ERROR";
  }
  static fromJson(body) {
    if (isInputError(body)) return new ActionInputError(body.issues);
    if (isActionError(body)) return new ActionError2(body);
    return new ActionError2({ code: "INTERNAL_SERVER_ERROR" });
  }
};
function isActionError(error3) {
  return typeof error3 === "object" && error3 != null && "type" in error3 && error3.type === "AstroActionError";
}
function isInputError(error3) {
  return typeof error3 === "object" && error3 != null && "type" in error3 && error3.type === "AstroActionInputError" && "issues" in error3 && Array.isArray(error3.issues);
}
var ActionInputError = class extends ActionError {
  type = "AstroActionInputError";
  issues;
  fields;
  constructor(issues) {
    super({
      message: `Failed to validate: ${JSON.stringify(issues, null, 2)}`,
      code: "BAD_REQUEST"
    });
    this.issues = issues;
    this.fields = {};
    for (const issue of issues) if (issue.path.length > 0) {
      const key = issue.path[0].toString();
      this.fields[key] ??= [];
      this.fields[key]?.push(issue.message);
    }
  }
};
function deserializeActionResult(res) {
  if (res.type === "error") {
    let json;
    try {
      json = JSON.parse(res.body);
    } catch {
      return {
        data: void 0,
        error: new ActionError({
          message: res.body,
          code: "INTERNAL_SERVER_ERROR"
        })
      };
    }
    if (Object.assign({
      "ASSETS_PREFIX": void 0,
      "BASE_URL": "/",
      "DEV": false,
      "MODE": "production",
      "PROD": true,
      "SITE": "https://sosaltoaraguaia.com.br",
      "SSR": true
    }, { _: "/opt/hatch-image/bin/npm" })?.PROD) return {
      error: ActionError.fromJson(json),
      data: void 0
    };
    else {
      const error3 = ActionError.fromJson(json);
      error3.stack = actionResultErrorStack.get();
      return {
        error: error3,
        data: void 0
      };
    }
  }
  if (res.type === "empty") return {
    data: void 0,
    error: void 0
  };
  return {
    data: parse(res.body, { URL: (href) => new URL(href) }),
    error: void 0
  };
}
var actionResultErrorStack = /* @__PURE__ */ (function actionResultErrorStackFn() {
  let errorStack;
  return {
    set(stack) {
      errorStack = stack;
    },
    get() {
      return errorStack;
    }
  };
})();
function getActionQueryString(name) {
  return `?${new URLSearchParams({ [ACTION_QUERY_PARAMS.actionName]: name }).toString()}`;
}
var ENCODED_DOT = "%2E";
function encodeActionPathKey(key) {
  return encodeURIComponent(key).replaceAll(".", ENCODED_DOT);
}
function hasActionPayload(locals) {
  return "_actionPayload" in locals;
}
function createGetActionResult(locals) {
  return (actionFn) => {
    if (!hasActionPayload(locals) || actionFn.toString() !== getActionQueryString(locals._actionPayload.actionName)) return;
    return deserializeActionResult(locals._actionPayload.actionResult);
  };
}
function createCallAction(context2) {
  return (baseAction, input) => {
    Reflect.set(context2, ACTION_API_CONTEXT_SYMBOL, true);
    return baseAction.bind(context2)(input);
  };
}
var cookieNameRegExp = /^[\u0021-\u003A\u003C\u003E-\u007E]+$/;
var cookieValueRegExp = /^[\u0021-\u003A\u003C-\u007E]*$/;
var cookieOctetInvalidRegExp = /[\u0000-\u0020\u007F-\uFFFF",;\\%]/;
var domainValueRegExp = /^([.]?[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)([.][a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$/i;
var pathValueRegExp = /^[\u0020-\u003A\u003D-\u007E]*$/;
var NullObject = /* @__PURE__ */ (() => {
  const C = function() {
  };
  C.prototype = /* @__PURE__ */ Object.create(null);
  return C;
})();
function parseCookie(str, options) {
  const obj = new NullObject();
  const len = str.length;
  if (len < 2) return obj;
  const dec = options?.decode ?? defaultDecode;
  let index = 0;
  do {
    const eqIdx = eqIndex(str, index, len);
    if (eqIdx === len) break;
    const endIdx = endIndex(str, index, len);
    if (eqIdx > endIdx) {
      index = str.lastIndexOf(";", eqIdx - 1) + 1;
      continue;
    }
    const key = valueSlice(str, index, eqIdx);
    if (obj[key] === void 0) obj[key] = dec(valueSlice(str, eqIdx + 1, endIdx));
    index = endIdx + 1;
  } while (index < len);
  return obj;
}
function stringifySetCookie(cookie, options) {
  const enc2 = options?.encode ?? defaultEncode;
  if (!cookieNameRegExp.test(cookie.name)) throw new TypeError(`cookie name is invalid: ${cookie.name}`);
  const value = cookie.value == null ? "" : enc2(cookie.value);
  if (enc2 !== defaultEncode && !cookieValueRegExp.test(value)) throw new TypeError(`cookie value is invalid: ${cookie.value}`);
  let str = cookie.name + "=" + value;
  if (cookie.maxAge !== void 0) {
    if (!Number.isSafeInteger(cookie.maxAge)) throw new TypeError(`cookie maxAge is invalid: ${cookie.maxAge}`);
    str += "; Max-Age=" + cookie.maxAge;
  }
  if (cookie.domain) {
    if (!domainValueRegExp.test(cookie.domain)) throw new TypeError(`cookie domain is invalid: ${cookie.domain}`);
    str += "; Domain=" + cookie.domain;
  }
  if (cookie.path) {
    if (!pathValueRegExp.test(cookie.path)) throw new TypeError(`cookie path is invalid: ${cookie.path}`);
    str += "; Path=" + cookie.path;
  }
  if (cookie.expires) {
    const year = cookie.expires.getUTCFullYear();
    if (!(year >= 1601 && year <= 9999)) throw new TypeError(`cookie expires is invalid: ${cookie.expires}`);
    str += "; Expires=" + cookie.expires.toUTCString();
  }
  if (cookie.httpOnly) str += "; HttpOnly";
  if (cookie.secure) str += "; Secure";
  if (cookie.partitioned) str += "; Partitioned";
  if (cookie.priority) switch (typeof cookie.priority === "string" ? cookie.priority.toLowerCase() : void 0) {
    case "low":
      str += "; Priority=Low";
      break;
    case "medium":
      str += "; Priority=Medium";
      break;
    case "high":
      str += "; Priority=High";
      break;
    default:
      throw new TypeError(`cookie priority is invalid: ${cookie.priority}`);
  }
  if (cookie.sameSite) switch (typeof cookie.sameSite === "string" ? cookie.sameSite.toLowerCase() : cookie.sameSite) {
    case true:
    case "strict":
      str += "; SameSite=Strict";
      break;
    case "lax":
      str += "; SameSite=Lax";
      break;
    case "none":
      str += "; SameSite=None";
      break;
    default:
      throw new TypeError(`cookie sameSite is invalid: ${cookie.sameSite}`);
  }
  return str;
}
function endIndex(str, min, len) {
  const index = str.indexOf(";", min);
  return index === -1 ? len : index;
}
function eqIndex(str, min, len) {
  const index = str.indexOf("=", min);
  return index === -1 ? len : index;
}
function valueSlice(str, min, max) {
  if (min === max) return "";
  let start = min;
  let end = max;
  do {
    const code = str.charCodeAt(start);
    if (code !== 32 && code !== 9) break;
  } while (++start < end);
  while (end > start) {
    const code = str.charCodeAt(end - 1);
    if (code !== 32 && code !== 9) break;
    end--;
  }
  return str.slice(start, end);
}
function defaultDecode(str) {
  if (str.indexOf("%") === -1) return str;
  try {
    return decodeURIComponent(str);
  } catch (e2) {
    return str;
  }
}
function defaultEncode(str) {
  return cookieOctetInvalidRegExp.test(str) ? encodeURIComponent(str) : str;
}
var DELETED_EXPIRATION = /* @__PURE__ */ new Date(0);
var DELETED_VALUE = "deleted";
var responseSentSymbol = /* @__PURE__ */ Symbol.for("astro.responseSent");
var identity = (value) => value;
var AstroCookie = class {
  value;
  constructor(value) {
    this.value = value;
  }
  json() {
    if (this.value === void 0) throw new Error(`Cannot convert undefined to an object.`);
    return JSON.parse(this.value);
  }
  number() {
    return Number(this.value);
  }
  boolean() {
    if (this.value === "false") return false;
    if (this.value === "0") return false;
    return Boolean(this.value);
  }
};
var AstroCookies = class {
  #request;
  #requestValues;
  #outgoing;
  #consumed;
  #logger;
  constructor(request, logger) {
    this.#request = request;
    this.#requestValues = null;
    this.#outgoing = null;
    this.#consumed = false;
    this.#logger = logger;
  }
  /**
  * Astro.cookies.delete(key) is used to delete a cookie. Using this method will result
  * in a Set-Cookie header added to the response.
  * @param key The cookie to delete
  * @param options Options related to this deletion, such as the path of the cookie.
  */
  delete(key, options) {
    this.#ensureOutgoingMap().set(key, [
      DELETED_VALUE,
      stringifySetCookie({
        ...options,
        name: key,
        value: DELETED_VALUE,
        expires: DELETED_EXPIRATION,
        maxAge: void 0
      }),
      false
    ]);
  }
  /**
  * Astro.cookies.get(key) is used to get a cookie value. The cookie value is read from the
  * request. If you have set a cookie via Astro.cookies.set(key, value), the value will be taken
  * from that set call, overriding any values already part of the request.
  * @param key The cookie to get.
  * @returns An object containing the cookie value as well as convenience methods for converting its value.
  */
  get(key, options = void 0) {
    if (this.#outgoing?.has(key)) {
      let [serializedValue, , isSetValue] = this.#outgoing.get(key);
      if (isSetValue) return new AstroCookie(serializedValue);
      else return;
    }
    const decode = options?.decode ?? decodeURIComponent;
    const values = this.#ensureParsed();
    if (key in values) {
      const value = values[key];
      if (value !== void 0) {
        let decodedValue;
        try {
          decodedValue = decode(value);
        } catch (_error) {
          decodedValue = value;
        }
        return new AstroCookie(decodedValue);
      }
    }
  }
  /**
  * Astro.cookies.has(key) returns a boolean indicating whether this cookie is either
  * part of the initial request or set via Astro.cookies.set(key)
  * @param key The cookie to check for.
  * @param _options This parameter is no longer used.
  * @returns
  */
  has(key, _options) {
    if (this.#outgoing?.has(key)) {
      let [, , isSetValue] = this.#outgoing.get(key);
      return isSetValue;
    }
    return this.#ensureParsed()[key] !== void 0;
  }
  /**
  * Astro.cookies.set(key, value) is used to set a cookie's value. If provided
  * an object it will be stringified via JSON.stringify(value). Additionally you
  * can provide options customizing how this cookie will be set, such as setting httpOnly
  * in order to prevent the cookie from being read in client-side JavaScript.
  * @param key The name of the cookie to set.
  * @param value A value, either a string or other primitive or an object.
  * @param options Options for the cookie, such as the path and security settings.
  */
  set(key, value, options) {
    if (this.#consumed) this.#logger.warn("SKIP_FORMAT", "Astro.cookies.set() was called after the cookies had already been sent to the browser.\nThis may have happened if this method was called in an imported component.\nPlease make sure that Astro.cookies.set() is only called in the frontmatter of the main page.");
    let serializedValue;
    if (typeof value === "string") serializedValue = value;
    else {
      let toStringValue = value.toString();
      if (toStringValue === Object.prototype.toString.call(value)) serializedValue = JSON.stringify(value);
      else serializedValue = toStringValue;
    }
    const { encode, ...attributes } = options ?? {};
    this.#ensureOutgoingMap().set(key, [
      serializedValue,
      stringifySetCookie({
        ...attributes,
        name: key,
        value: serializedValue
      }, { encode }),
      true
    ]);
    if (this.#request[responseSentSymbol]) throw new AstroError({ ...ResponseSentError });
  }
  /**
  * Merges a new AstroCookies instance into the current instance. Any new cookies
  * will be added to the current instance, overwriting any existing cookies with the same name.
  */
  merge(cookies) {
    const outgoing = cookies.#outgoing;
    if (outgoing) for (const [key, value] of outgoing) this.#ensureOutgoingMap().set(key, value);
  }
  /**
  * Astro.cookies.header() returns an iterator for the cookies that have previously
  * been set by either Astro.cookies.set() or Astro.cookies.delete().
  * This method is primarily used by adapters to set the header on outgoing responses.
  * @returns
  */
  *headers() {
    if (this.#outgoing == null) return;
    for (const [, value] of this.#outgoing) yield value[1];
  }
  /**
  * Marks the cookies as consumed and returns the header values.
  * After consumption, any subsequent `set()` calls will warn.
  */
  consume() {
    this.#consumed = true;
    return this.headers();
  }
  /**
  * @deprecated Use the instance method `cookies.consume()` instead.
  * Kept for backward compatibility with adapters.
  */
  static consume(cookies) {
    return cookies.consume();
  }
  #ensureParsed() {
    if (!this.#requestValues) this.#parse();
    if (!this.#requestValues) this.#requestValues = /* @__PURE__ */ Object.create(null);
    return this.#requestValues;
  }
  #ensureOutgoingMap() {
    if (!this.#outgoing) this.#outgoing = /* @__PURE__ */ new Map();
    return this.#outgoing;
  }
  #parse() {
    const raw = this.#request.headers.get("cookie");
    if (!raw) return;
    this.#requestValues = parseCookie(raw, { decode: identity });
  }
};
var astroCookiesSymbol = /* @__PURE__ */ Symbol.for("astro.cookies");
function attachCookiesToResponse(response, cookies) {
  Reflect.set(response, astroCookiesSymbol, cookies);
}
function getCookiesFromResponse(response) {
  let cookies = Reflect.get(response, astroCookiesSymbol);
  if (cookies != null) return cookies;
  else return;
}
function* getSetCookiesFromResponse(response) {
  const cookies = getCookiesFromResponse(response);
  if (!cookies) return [];
  for (const headerValue of cookies.consume()) yield headerValue;
  return [];
}
function pathHasLocale(path, locales) {
  const segments = path.split("/").map(normalizeThePath);
  for (const segment of segments) for (const locale of locales) if (typeof locale === "string") {
    if (normalizeTheLocale(segment) === normalizeTheLocale(locale)) return true;
  } else if (segment === locale.path) return true;
  return false;
}
function normalizeTheLocale(locale) {
  return locale.replaceAll("_", "-").toLowerCase();
}
function normalizeThePath(path) {
  return path.endsWith(".html") ? path.slice(0, -5) : path;
}
function isLocalizedErrorRoute(route, status, locales) {
  if (!locales) return false;
  const suffix = `/${status}`;
  if (!route.endsWith(suffix)) return false;
  const localeSegment = route.slice(0, -suffix.length);
  if (!localeSegment || localeSegment.includes("/", 1)) return false;
  return pathHasLocale(localeSegment, locales);
}
function getErrorRoutePath(pathname, status, routes, locales, appendTrailingSlash = false) {
  const suffix = appendTrailingSlash ? "/" : "";
  if (locales) {
    const firstSegment = pathname.split("/").find(Boolean);
    if (firstSegment && pathHasLocale(`/${firstSegment}`, locales)) {
      const localized = `/${firstSegment}/${status}`;
      if (routes.some((route) => route.route === localized)) return `${localized}${suffix}`;
    }
  }
  return `/${status}${suffix}`;
}
function routeIsRedirect(route) {
  return route?.type === "redirect";
}
function routeIsFallback(route) {
  return route?.type === "fallback";
}
function getFallbackRoute(route, routeList) {
  const fallbackRoute = routeList.find((r3) => {
    if (route.route === "/" && r3.routeData.route === "/") return true;
    return r3.routeData.fallbackRoutes.find((f) => {
      return f.route === route.route;
    });
  });
  if (!fallbackRoute) throw new Error(`No fallback route found for route ${route.route}`);
  return fallbackRoute.routeData;
}
function getCustom404Route(manifestData) {
  return manifestData.routes.find((r3) => isRoute404(r3.route));
}
function getCustom500Route(manifestData) {
  return manifestData.routes.find((r3) => isRoute500(r3.route));
}
function isFallbackRouteMatch(routeData, pathname) {
  if (routeData.pattern.test(pathname)) return false;
  return routeData.fallbackRoutes.some((fallbackRoute) => fallbackRoute.pattern.test(pathname));
}
function getDefaultStatusCode(manifest2, routeData, pathname) {
  if (isFallbackRouteMatch(routeData, pathname)) return 302;
  const route = removeTrailingForwardSlash(routeData.route);
  const locales = manifest2.i18n?.locales;
  if (isRoute404(route) || isLocalizedErrorRoute(route, 404, locales)) return 404;
  if (isRoute500(route) || isLocalizedErrorRoute(route, 500, locales)) return 500;
  return 200;
}
function routeHasHtmlExtension(route) {
  return route.segments.some((segment) => segment.some((part) => !part.dynamic && part.content.includes(".html")));
}
var RedirectComponentInstance = { default() {
  return new Response(null, { status: 301 });
} };
var RedirectSinglePageBuiltModule = {
  page: () => Promise.resolve(RedirectComponentInstance),
  onRequest: (_, next) => next()
};
function getAssetsPrefix(fileExtension2, assetsPrefix) {
  let prefix = "";
  if (!assetsPrefix) prefix = "";
  else if (typeof assetsPrefix === "string") prefix = assetsPrefix;
  else prefix = assetsPrefix[fileExtension2.slice(1)] || assetsPrefix.fallback;
  return prefix;
}
var URL_PARSE_BASE = "https://astro.build";
function splitAssetPath(path) {
  const parsed = new URL(path, URL_PARSE_BASE);
  return {
    pathname: !URL.canParse(path) && !path.startsWith("/") ? parsed.pathname.slice(1) : parsed.pathname,
    suffix: `${parsed.search}${parsed.hash}`
  };
}
function appendQueryParams(path, queryParams) {
  const queryString = queryParams.toString();
  if (!queryString) return path;
  const hashIndex = path.indexOf("#");
  const basePath = hashIndex === -1 ? path : path.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : path.slice(hashIndex);
  return `${basePath}${basePath.includes("?") ? "&" : "?"}${queryString}${hash}`;
}
function createAssetLink(href, base, assetsPrefix, queryParams) {
  const { pathname, suffix } = splitAssetPath(href);
  let url = "";
  if (assetsPrefix) {
    const pf = getAssetsPrefix(fileExtension(pathname), assetsPrefix);
    url = joinPaths(pf, slash(pathname)) + suffix;
  } else if (base) url = prependForwardSlash(joinPaths(base, slash(pathname))) + suffix;
  else url = href;
  if (queryParams) url = appendQueryParams(url, queryParams);
  return url;
}
function createStylesheetElement(stylesheet, base, assetsPrefix, queryParams) {
  if (stylesheet.type === "inline") return {
    props: {},
    children: stylesheet.content
  };
  else return {
    props: {
      rel: "stylesheet",
      href: createAssetLink(stylesheet.src, base, assetsPrefix, queryParams)
    },
    children: ""
  };
}
function createStylesheetElementSet(stylesheets, base, assetsPrefix, queryParams) {
  return new Set(stylesheets.map((s2) => createStylesheetElement(s2, base, assetsPrefix, queryParams)));
}
function createModuleScriptElement(script, base, assetsPrefix, queryParams) {
  if (script.type === "external") return createModuleScriptElementWithSrc(script.value, base, assetsPrefix, queryParams);
  else return {
    props: { type: "module" },
    children: script.value
  };
}
function createModuleScriptElementWithSrc(src, base, assetsPrefix, queryParams) {
  return {
    props: {
      type: "module",
      src: createAssetLink(src, base, assetsPrefix, queryParams)
    },
    children: ""
  };
}
function createManifestMemo(derive) {
  const cache = /* @__PURE__ */ new WeakMap();
  return {
    get(manifest2) {
      if (cache.has(manifest2)) return cache.get(manifest2);
      const value = derive(manifest2);
      cache.set(manifest2, value);
      return value;
    },
    has(manifest2) {
      return cache.has(manifest2);
    },
    set(manifest2, value) {
      cache.set(manifest2, value);
    },
    invalidate(manifest2) {
      cache.delete(manifest2);
    }
  };
}
function createAsyncManifestMemo(derive) {
  const cache = /* @__PURE__ */ new WeakMap();
  const start = (manifest2) => {
    const promise = derive(manifest2);
    cache.set(manifest2, promise);
    promise.catch(() => {
      if (cache.get(manifest2) === promise) cache.delete(manifest2);
    });
    return promise;
  };
  return {
    get(manifest2) {
      const shared = cache.get(manifest2);
      if (!shared) return start(manifest2);
      return shared.catch(() => {
        if (cache.get(manifest2) === shared) cache.delete(manifest2);
        return start(manifest2);
      });
    },
    invalidate(manifest2) {
      cache.delete(manifest2);
    }
  };
}
async function renderEndpoint(mod, context2, isPrerendered, logger, state) {
  const { request, url } = context2;
  const method = request.method.toUpperCase();
  let handler = mod[method] ?? mod["ALL"];
  if (!handler && method === "HEAD" && mod["GET"]) handler = mod["GET"];
  if (isPrerendered && !["GET", "HEAD"].includes(method)) logger.warn("router", `${url.pathname} ${s.bold(method)} requests are not available in static endpoints. Mark this page as server-rendered (\`export const prerender = false;\`) or update your config to \`output: 'server'\` to make all your pages server-rendered by default.`);
  if (handler === void 0) {
    logger.warn("router", `No API Route handler exists for the method "${method}" for the route "${url.pathname}".
Found handlers: ${Object.keys(mod).map((exp) => JSON.stringify(exp)).join(", ")}
` + ("all" in mod ? `One of the exported handlers is "all" (lowercase), did you mean to export 'ALL'?
` : ""));
    return new Response(null, { status: 404 });
  }
  if (typeof handler !== "function") {
    logger.error("router", `The route "${url.pathname}" exports a value for the method "${method}", but it is of the type ${typeof handler} instead of a function.`);
    return new Response(null, { status: 500 });
  }
  let response = await handler.call(mod, context2);
  if (!response || response instanceof Response === false) throw new AstroError(EndpointDidNotReturnAResponse);
  if (state && REROUTABLE_STATUS_CODES.includes(response.status)) state.skipErrorReroute = true;
  if (method === "HEAD") return new Response(null, response);
  return response;
}
async function readBodyWithLimit(request, limit) {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const contentLength = Number.parseInt(contentLengthHeader, 10);
    if (Number.isFinite(contentLength) && contentLength > limit) throw new BodySizeLimitError(limit);
  }
  if (!request.body) return /* @__PURE__ */ new Uint8Array();
  const reader = request.body.getReader();
  const chunks = [];
  let received = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      received += value.byteLength;
      if (received > limit) throw new BodySizeLimitError(limit);
      chunks.push(value);
    }
  }
  const buffer2 = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    buffer2.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return buffer2;
}
var BodySizeLimitError = class extends Error {
  limit;
  constructor(limit) {
    super(`Request body exceeds the configured limit of ${limit} bytes`);
    this.name = "BodySizeLimitError";
    this.limit = limit;
  }
};
function getPattern(segments, base, addTrailingSlash) {
  const pathname = segments.map((segment) => {
    if (segment.length === 1 && segment[0].spread) return "(?:\\/(.*?))?";
    else return "\\/" + segment.map((part) => {
      if (part.spread) return "(.*?)";
      else if (part.dynamic) return "([^/]+?)";
      else return part.content.normalize().replace(/\?/g, "%3F").replace(/#/g, "%23").replace(/%5B/g, "[").replace(/%5D/g, "]").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }).join("");
  }).join("");
  const trailing = addTrailingSlash && segments.length ? getTrailingSlashPattern(addTrailingSlash) : "$";
  let initial = "\\/";
  if (addTrailingSlash === "never" && base !== "/" && pathname !== "") initial = "";
  return new RegExp(`^${pathname || initial}${trailing}`);
}
function getTrailingSlashPattern(addTrailingSlash) {
  if (addTrailingSlash === "always") return "\\/$";
  if (addTrailingSlash === "never") return "$";
  return "\\/?$";
}
var SERVER_ISLAND_COMPONENT = "_server-islands.astro";
function getServerIslandRoute(prefix) {
  return `${prefix}[name]`;
}
function badRequest(reason) {
  return new Response(null, {
    status: 400,
    statusText: "Bad request: " + reason
  });
}
var DEFAULT_BODY_SIZE_LIMIT = 1048576;
async function getRequestData(request, bodySizeLimit = DEFAULT_BODY_SIZE_LIMIT) {
  switch (request.method) {
    case "GET": {
      const params = new URL(request.url).searchParams;
      if (!params.has("s") || !params.has("e") || !params.has("p")) return badRequest("Missing required query parameters.");
      const encryptedSlots = params.get("s");
      return {
        encryptedComponentExport: params.get("e"),
        encryptedProps: params.get("p"),
        encryptedSlots
      };
    }
    case "POST":
      try {
        const body = await readBodyWithLimit(request, bodySizeLimit);
        const raw = new TextDecoder().decode(body);
        const data = JSON.parse(raw);
        if (Object.hasOwn(data, "slots") && typeof data.slots === "object") return badRequest("Plaintext slots are not allowed. Slots must be encrypted.");
        if (Object.hasOwn(data, "componentExport") && typeof data.componentExport === "string") return badRequest("Plaintext componentExport is not allowed. componentExport must be encrypted.");
        return data;
      } catch (e2) {
        if (e2 instanceof BodySizeLimitError) return new Response(null, {
          status: 413,
          statusText: e2.message
        });
        if (e2 instanceof SyntaxError) return badRequest("Request format is invalid.");
        throw e2;
      }
    default:
      return new Response(null, { status: 405 });
  }
}
function createEndpoint(manifest2) {
  const page20 = async (result) => {
    const params = result.params;
    if (!params.name) return new Response(null, {
      status: 400,
      statusText: "Bad request"
    });
    const componentId = params.name;
    const data = await getRequestData(result.request, manifest2.serverIslandBodySizeLimit);
    if (data instanceof Response) return data;
    let imp = (await (await manifest2.serverIslandMappings?.())?.serverIslandMap)?.get(componentId);
    if (!imp) return new Response(null, {
      status: 404,
      statusText: "Not found"
    });
    const key = await manifest2.key;
    let componentExport;
    try {
      componentExport = await decryptString(key, data.encryptedComponentExport, `export:${componentId}`);
    } catch (_e) {
      return badRequest("Encrypted componentExport value is invalid.");
    }
    const encryptedProps = data.encryptedProps;
    let props = {};
    if (encryptedProps !== "") try {
      const propString = await decryptString(key, encryptedProps, `props:${componentId}`);
      props = JSON.parse(propString);
    } catch (_e) {
      return badRequest("Encrypted props value is invalid.");
    }
    let decryptedSlots = {};
    const encryptedSlots = data.encryptedSlots;
    if (encryptedSlots !== "") try {
      const slotsString = await decryptString(key, encryptedSlots, `slots:${componentId}`);
      decryptedSlots = JSON.parse(slotsString);
    } catch (_e) {
      return badRequest("Encrypted slots value is invalid.");
    }
    let Component = (await imp())[componentExport];
    const slots = {};
    for (const prop in decryptedSlots) slots[prop] = createSlotValueFromString(decryptedSlots[prop]);
    result.response.headers.set("X-Robots-Tag", "noindex");
    if (isAstroComponentFactory(Component)) {
      const ServerIsland = Component;
      Component = function(...args) {
        return ServerIsland.apply(this, args);
      };
      Object.assign(Component, ServerIsland);
      Component.propagation = "self";
    }
    result._metadata.routeHasPropagation = true;
    const renderPropagatedHead = () => markHTMLString(result._metadata.extraHead.join(""));
    return renderTemplate`${renderPropagatedHead}${renderComponent(result, "Component", Component, props, slots)}`;
  };
  page20.isAstroComponentFactory = true;
  return {
    default: page20,
    partial: true
  };
}
var { replace } = "";
var ca = /[&<>'"]/g;
var esca = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  "'": "&#39;",
  '"': "&quot;"
};
var pe = (m) => esca[m];
var escape = (es) => replace.call(es, ca, pe);
function template({ title: title2, pathname, statusCode = 404, tabTitle, body }) {
  return `<!doctype html>
<html lang="en">
	<head>
		<meta charset="utf-8">
		<title>${tabTitle}</title>
		<style>
			:root {
				--gray-10: hsl(258, 7%, 10%);
				--gray-20: hsl(258, 7%, 20%);
				--gray-30: hsl(258, 7%, 30%);
				--gray-40: hsl(258, 7%, 40%);
				--gray-50: hsl(258, 7%, 50%);
				--gray-60: hsl(258, 7%, 60%);
				--gray-70: hsl(258, 7%, 70%);
				--gray-80: hsl(258, 7%, 80%);
				--gray-90: hsl(258, 7%, 90%);
				--black: #13151A;
				--accent-light: #E0CCFA;
			}

			* {
				box-sizing: border-box;
			}

			html {
				background: var(--black);
				color-scheme: dark;
				accent-color: var(--accent-light);
			}

			body {
				background-color: var(--gray-10);
				color: var(--gray-80);
				font-family: ui-monospace, Menlo, Monaco, "Cascadia Mono", "Segoe UI Mono", "Roboto Mono", "Oxygen Mono", "Ubuntu Monospace", "Source Code Pro", "Fira Mono", "Droid Sans Mono", "Courier New", monospace;
				line-height: 1.5;
				margin: 0;
			}

			a {
				color: var(--accent-light);
			}

			.center {
				display: flex;
				flex-direction: column;
				justify-content: center;
				align-items: center;
				height: 100vh;
				width: 100vw;
			}

			h1 {
				margin-bottom: 8px;
				color: white;
				font-family: system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";
				font-weight: 700;
				margin-top: 1rem;
				margin-bottom: 0;
			}

			.statusCode {
				color: var(--accent-light);
			}

			.astro-icon {
				height: 124px;
				width: 124px;
			}

			pre, code {
				padding: 2px 8px;
				background: rgba(0,0,0, 0.25);
				border: 1px solid rgba(255,255,255, 0.25);
				border-radius: 4px;
				font-size: 1.2em;
				margin-top: 0;
				max-width: 60em;
			}
		</style>
	</head>
	<body>
		<main class="center">
			<svg class="astro-icon" xmlns="http://www.w3.org/2000/svg" width="64" height="80" viewBox="0 0 64 80" fill="none"> <path d="M20.5253 67.6322C16.9291 64.3531 15.8793 57.4632 17.3776 52.4717C19.9755 55.6188 23.575 56.6157 27.3035 57.1784C33.0594 58.0468 38.7122 57.722 44.0592 55.0977C44.6709 54.7972 45.2362 54.3978 45.9045 53.9931C46.4062 55.4451 46.5368 56.9109 46.3616 58.4028C45.9355 62.0362 44.1228 64.8429 41.2397 66.9705C40.0868 67.8215 38.8669 68.5822 37.6762 69.3846C34.0181 71.8508 33.0285 74.7426 34.403 78.9491C34.4357 79.0516 34.4649 79.1541 34.5388 79.4042C32.6711 78.5705 31.3069 77.3565 30.2674 75.7604C29.1694 74.0757 28.6471 72.2121 28.6196 70.1957C28.6059 69.2144 28.6059 68.2244 28.4736 67.257C28.1506 64.8985 27.0406 63.8425 24.9496 63.7817C22.8036 63.7192 21.106 65.0426 20.6559 67.1268C20.6215 67.2865 20.5717 67.4446 20.5218 67.6304L20.5253 67.6322Z" fill="white"/> <path d="M20.5253 67.6322C16.9291 64.3531 15.8793 57.4632 17.3776 52.4717C19.9755 55.6188 23.575 56.6157 27.3035 57.1784C33.0594 58.0468 38.7122 57.722 44.0592 55.0977C44.6709 54.7972 45.2362 54.3978 45.9045 53.9931C46.4062 55.4451 46.5368 56.9109 46.3616 58.4028C45.9355 62.0362 44.1228 64.8429 41.2397 66.9705C40.0868 67.8215 38.8669 68.5822 37.6762 69.3846C34.0181 71.8508 33.0285 74.7426 34.403 78.9491C34.4357 79.0516 34.4649 79.1541 34.5388 79.4042C32.6711 78.5705 31.3069 77.3565 30.2674 75.7604C29.1694 74.0757 28.6471 72.2121 28.6196 70.1957C28.6059 69.2144 28.6059 68.2244 28.4736 67.257C28.1506 64.8985 27.0406 63.8425 24.9496 63.7817C22.8036 63.7192 21.106 65.0426 20.6559 67.1268C20.6215 67.2865 20.5717 67.4446 20.5218 67.6304L20.5253 67.6322Z" fill="url(#paint0_linear_738_686)"/> <path d="M0 51.6401C0 51.6401 10.6488 46.4654 21.3274 46.4654L29.3786 21.6102C29.6801 20.4082 30.5602 19.5913 31.5538 19.5913C32.5474 19.5913 33.4275 20.4082 33.7289 21.6102L41.7802 46.4654C54.4274 46.4654 63.1076 51.6401 63.1076 51.6401C63.1076 51.6401 45.0197 2.48776 44.9843 2.38914C44.4652 0.935933 43.5888 0 42.4073 0H20.7022C19.5206 0 18.6796 0.935933 18.1251 2.38914C18.086 2.4859 0 51.6401 0 51.6401Z" fill="white"/> <defs> <linearGradient id="paint0_linear_738_686" x1="31.554" y1="75.4423" x2="39.7462" y2="48.376" gradientUnits="userSpaceOnUse"> <stop stop-color="#D83333"/> <stop offset="1" stop-color="#F041FF"/> </linearGradient> </defs> </svg>
			<h1>${statusCode ? `<span class="statusCode">${statusCode}: </span> ` : ""}<span class="statusMessage">${title2}</span></h1>
			${body || `
				<pre>Path: ${escape(pathname)}</pre>
			`}
			</main>
	</body>
</html>`;
}
var DEFAULT_404_ROUTE = {
  component: DEFAULT_404_COMPONENT,
  params: [],
  pattern: /^\/404\/?$/,
  prerender: false,
  pathname: "/404",
  segments: [[{
    content: "404",
    dynamic: false,
    spread: false
  }]],
  type: "page",
  route: "/404",
  fallbackRoutes: [],
  isIndex: false,
  origin: "internal",
  distURL: []
};
async function default404Page({ pathname }) {
  return new Response(template({
    statusCode: 404,
    title: "Not found",
    tabTitle: "404: Not Found",
    pathname
  }), {
    status: 404,
    headers: { "Content-Type": "text/html" }
  });
}
default404Page.isAstroComponentFactory = true;
var default404Instance = { default: default404Page };
function createDefaultRoutes(manifest2) {
  const root = manifest2.rootDir;
  return [{
    instance: default404Instance,
    matchesComponent: (filePath) => filePath.href === new URL(DEFAULT_404_COMPONENT, root).href,
    route: DEFAULT_404_ROUTE.route,
    component: DEFAULT_404_COMPONENT
  }, {
    instance: createEndpoint(manifest2),
    matchesComponent: (filePath) => filePath.href === new URL(SERVER_ISLAND_COMPONENT, root).href,
    route: getServerIslandRoute(manifest2.serverIslandRoutePrefix),
    component: SERVER_ISLAND_COMPONENT
  }];
}
var defaultRoutesMemo = createManifestMemo(createDefaultRoutes);
function getDefaultRoutes(manifest2) {
  return defaultRoutesMemo.get(manifest2);
}
var loggers = /* @__PURE__ */ new WeakMap();
function getLogger(manifest2) {
  let logger = loggers.get(manifest2);
  if (!logger) {
    logger = createConsoleLogger({ level: manifest2.logLevel });
    loggers.set(manifest2, logger);
  }
  return logger;
}
var resolvedLogger = createAsyncManifestMemo(async (manifest2) => {
  const logger = getLogger(manifest2);
  try {
    const destination = (await manifest2.logger?.())?.default;
    if (destination) logger.setDestination(destination);
  } catch (error3) {
    logger.error("config", "Failed to load the configured logger destination; continuing with the console logger.\n" + (error3 instanceof Error ? error3.stack ?? error3.message : String(error3)));
  }
  return logger;
});
function getResolvedLogger(manifest2) {
  return resolvedLogger.get(manifest2);
}
function createRewriteRouteValidator(manifest2, getComponentByRoute2) {
  return async (route, pathname) => {
    try {
      await getProps({
        mod: await getComponentByRoute2(manifest2, route),
        routeData: route,
        routeCache: getRouteCache(manifest2),
        pathname,
        logger: getLogger(manifest2),
        serverLike: manifest2.serverLike,
        base: manifest2.base,
        trailingSlash: manifest2.trailingSlash
      });
      return true;
    } catch (e2) {
      if (isAstroError(e2) && e2.title === NoMatchingStaticPathFound.title) return false;
      throw e2;
    }
  };
}
function createRequest({ url, headers, method = "GET", body = void 0, logger, isPrerendered = false, routePattern, init }) {
  const headersObj = isPrerendered ? void 0 : headers instanceof Headers ? headers : new Headers(Object.entries(headers).filter(([name]) => !name.startsWith(":")));
  if (typeof url === "string") url = new URL(url);
  if (isPrerendered) url.search = "";
  const request = new Request(url, {
    method,
    headers: headersObj,
    body: isPrerendered ? null : body,
    ...init
  });
  if (isPrerendered) {
    let _headers = request.headers;
    const { value, writable, ...headersDesc } = Object.getOwnPropertyDescriptor(request, "headers") || {};
    Object.defineProperty(request, "headers", {
      ...headersDesc,
      get() {
        logger.warn(null, `\`Astro.request.headers\` was used when rendering the route \`${routePattern}'\`. \`Astro.request.headers\` is not available on prerendered pages. If you need access to request headers, make sure that the page is server-rendered using \`export const prerender = false;\` or by setting \`output\` to \`"server"\` in your Astro config to make all your pages server-rendered by default.`);
        return _headers;
      },
      set(newHeaders) {
        _headers = newHeaders;
      }
    });
  }
  return request;
}
var MultiLevelEncodingError = class extends Error {
  constructor() {
    super("URL encoding depth exceeded the maximum number of decode iterations");
    this.name = "MultiLevelEncodingError";
  }
};
var MAX_DECODE_ITERATIONS = 10;
function validateAndDecodePathname(pathname) {
  let decoded;
  try {
    decoded = decodeURI(pathname);
  } catch (_e) {
    throw new Error("Invalid URL encoding");
  }
  let iterations = 0;
  while (decoded !== pathname) {
    if (iterations >= MAX_DECODE_ITERATIONS) throw new MultiLevelEncodingError();
    pathname = decoded;
    try {
      decoded = decodeURI(pathname);
    } catch {
      break;
    }
    iterations++;
  }
  return decoded;
}
async function findRouteToRewrite({ payload, routes, request, trailingSlash, buildFormat, base, outDir, validate }) {
  let newUrl = void 0;
  if (payload instanceof URL) newUrl = payload;
  else if (payload instanceof Request) newUrl = new URL(payload.url);
  else newUrl = new URL(collapseDuplicateSlashes(payload), new URL(request.url).origin);
  const { pathname, resolvedUrlPathname } = normalizeRewritePathname(newUrl.pathname, base, trailingSlash, buildFormat);
  newUrl.pathname = resolvedUrlPathname;
  const decodedPathname = validateAndDecodePathname(pathname);
  if (isRoute404(decodedPathname)) {
    const errorRoute = routes.find((route) => isRoute404(route.route));
    if (errorRoute) return {
      routeData: errorRoute,
      newUrl,
      pathname: decodedPathname
    };
  }
  if (isRoute500(decodedPathname)) {
    const errorRoute = routes.find((route) => isRoute500(route.route));
    if (errorRoute) return {
      routeData: errorRoute,
      newUrl,
      pathname: decodedPathname
    };
  }
  let foundRoute;
  let firstValidationError = null;
  for (const route of routes) if (route.pattern.test(decodedPathname)) {
    if (route.params && route.params.length !== 0) {
      if (route.distURL && route.distURL.length !== 0) {
        if (!route.distURL.find((url) => url.href.replace(outDir.toString(), "").replace(/(?:\/index\.html|\.html)$/, "") === trimSlashes(pathname))) continue;
      } else {
        let ownsPathname;
        try {
          ownsPathname = await validate(route, decodedPathname);
        } catch (error3) {
          firstValidationError ??= error3;
          continue;
        }
        if (!ownsPathname) continue;
      }
    }
    foundRoute = route;
    break;
  }
  if (foundRoute) return {
    routeData: foundRoute,
    newUrl,
    pathname: decodedPathname
  };
  else if (firstValidationError) throw firstValidationError;
  else {
    const custom404 = routes.find((route) => isRoute404(route.route));
    if (custom404) return {
      routeData: custom404,
      newUrl,
      pathname
    };
    else return {
      routeData: DEFAULT_404_ROUTE,
      newUrl,
      pathname
    };
  }
}
function copyRequest(newUrl, oldRequest, isPrerendered, logger, routePattern) {
  const canHaveBody = oldRequest.method !== "GET" && oldRequest.method !== "HEAD";
  if (canHaveBody && oldRequest.bodyUsed) throw new AstroError(RewriteWithBodyUsed);
  return createRequest({
    url: newUrl,
    method: oldRequest.method,
    body: canHaveBody ? oldRequest.body : void 0,
    isPrerendered,
    logger,
    headers: isPrerendered ? {} : oldRequest.headers,
    routePattern,
    init: {
      referrer: oldRequest.referrer,
      referrerPolicy: oldRequest.referrerPolicy,
      mode: oldRequest.mode,
      credentials: oldRequest.credentials,
      cache: oldRequest.cache,
      redirect: oldRequest.redirect,
      integrity: oldRequest.integrity,
      signal: oldRequest.signal,
      keepalive: oldRequest.keepalive,
      duplex: "half"
    }
  });
}
function setOriginPathname(request, pathname, trailingSlash, buildFormat) {
  if (!pathname) pathname = "/";
  const shouldAppendSlash = shouldAppendForwardSlash(trailingSlash, buildFormat);
  let finalPathname;
  if (pathname === "/") finalPathname = "/";
  else if (shouldAppendSlash) finalPathname = appendForwardSlash(pathname);
  else finalPathname = removeTrailingForwardSlash(pathname);
  Reflect.set(request, originPathnameSymbol, encodeURIComponent(finalPathname));
}
function getOriginPathname(request) {
  const origin = Reflect.get(request, originPathnameSymbol);
  if (origin) return decodeURIComponent(origin);
  return new URL(request.url).pathname;
}
function normalizeRewritePathname(urlPathname, base, trailingSlash, buildFormat) {
  let pathname = collapseDuplicateSlashes(urlPathname);
  const shouldAppendSlash = shouldAppendForwardSlash(trailingSlash, buildFormat);
  if (base !== "/") {
    if (urlPathname === base || urlPathname === removeTrailingForwardSlash(base)) pathname = "/";
    else if (urlPathname.startsWith(base)) {
      pathname = shouldAppendSlash ? appendForwardSlash(urlPathname) : removeTrailingForwardSlash(urlPathname);
      pathname = pathname.slice(base.length);
    }
  }
  pathname = prependForwardSlash(pathname);
  if (buildFormat === "file") pathname = pathname.replace(/\.html$/, "");
  let resolvedUrlPathname;
  if (base !== "/" && (pathname === "" || pathname === "/") && !shouldAppendSlash) resolvedUrlPathname = removeTrailingForwardSlash(base);
  else resolvedUrlPathname = joinPaths(...[base, pathname].filter(Boolean));
  return {
    pathname,
    resolvedUrlPathname
  };
}
async function getModuleForRoute(manifest2, route) {
  for (const defaultRoute of getDefaultRoutes(manifest2)) if (route.component === defaultRoute.component) return { page: () => Promise.resolve(defaultRoute.instance) };
  let routeToProcess = route;
  if (routeIsRedirect(route)) {
    if (route.redirectRoute) routeToProcess = route.redirectRoute;
    else return RedirectSinglePageBuiltModule;
  } else if (routeIsFallback(route)) routeToProcess = getFallbackRoute(route, manifest2.routes);
  if (manifest2.pageMap) {
    const importComponentInstance = manifest2.pageMap.get(routeToProcess.component);
    if (!importComponentInstance) throw new Error(`Unexpectedly unable to find a component instance for route ${route.route}`);
    return await importComponentInstance();
  } else if (manifest2.pageModule) return manifest2.pageModule;
  throw new Error("Astro couldn't find the correct page to render, probably because it wasn't correctly mapped for SSR usage. This is an internal error, please file an issue.");
}
async function getComponentByRoute(manifest2, routeData) {
  return (await getModuleForRoute(manifest2, routeData)).page();
}
var productionEnvironment = {
  name: "production",
  runtimeMode: "production",
  defaultStreaming: () => true,
  async resolve(manifest2, specifier) {
    if (!(specifier in manifest2.entryModules)) throw new Error(`Unable to resolve [${specifier}]`);
    const bundlePath = manifest2.entryModules[specifier];
    if (bundlePath.startsWith("data:") || bundlePath.length === 0) return bundlePath;
    else return createAssetLink(bundlePath, manifest2.base, manifest2.assetsPrefix);
  },
  async headElements(manifest2, routeData) {
    const { assetsPrefix, base } = manifest2;
    const routeInfo = manifest2.routes.find((route) => route.routeData.route === routeData.route);
    const links = /* @__PURE__ */ new Set();
    const scripts = /* @__PURE__ */ new Set();
    const styles = createStylesheetElementSet(routeInfo?.styles ?? [], base, assetsPrefix);
    for (const script of routeInfo?.scripts ?? []) if ("stage" in script) {
      if (script.stage === "head-inline") scripts.add({
        props: {},
        children: script.children
      });
    } else scripts.add(createModuleScriptElement(script, base, assetsPrefix));
    return {
      links,
      styles,
      scripts
    };
  },
  componentMetadata() {
  },
  getComponentByRoute,
  getModuleForRoute,
  async tryRewrite(manifest2, payload, request) {
    const { newUrl, pathname, routeData } = await findRouteToRewrite({
      payload,
      request,
      routes: manifest2.routes.map((r3) => r3.routeData),
      trailingSlash: manifest2.trailingSlash,
      buildFormat: manifest2.buildFormat,
      base: manifest2.base,
      outDir: manifest2.serverLike ? manifest2.buildClientDir : manifest2.outDir,
      validate: createRewriteRouteValidator(manifest2, getComponentByRoute)
    });
    return {
      newUrl,
      pathname,
      componentInstance: await getComponentByRoute(manifest2, routeData),
      routeData
    };
  },
  getRenderers(manifest2) {
    return manifest2.renderers;
  },
  errorStrategy: "default",
  rendersRedirectPage: () => false,
  injectCspMetaTagsOnErrorPages: false,
  logsStreamErrors: true,
  logRequest() {
  }
};
var environments = /* @__PURE__ */ new WeakMap();
function getEnvironment(manifest2) {
  return environments.get(manifest2) ?? productionEnvironment;
}
function sanitizeParams(params) {
  return Object.fromEntries(Object.entries(params).map(([key, value]) => {
    if (typeof value === "string") return [key, value.normalize().replace(/#/g, "%23").replace(/\?/g, "%3F")];
    return [key, value];
  }));
}
function getParameter(part, params) {
  if (part.spread) return params[part.content.slice(3)] ?? "";
  if (part.dynamic) {
    if (params[part.content] === void 0) throw new TypeError(`Missing parameter: ${part.content}`);
    return params[part.content];
  }
  return part.content.normalize().replace(/\?/g, "%3F").replace(/#/g, "%23").replace(/%5B/g, "[").replace(/%5D/g, "]");
}
function getSegment(segment, params) {
  const segmentPath = segment.map((part) => getParameter(part, params)).join("");
  return segmentPath ? collapseDuplicateLeadingSlashes("/" + segmentPath) : "";
}
function getRouteGenerator(segments, addTrailingSlash) {
  return (params = {}) => {
    const sanitizedParams = sanitizeParams(params ?? {});
    let trailing = "";
    if (addTrailingSlash === "always" && segments.length) trailing = "/";
    return segments.map((segment) => getSegment(segment, sanitizedParams)).join("") + trailing || "/";
  };
}
var VALID_PARAM_TYPES = ["string", "undefined"];
function validateGetStaticPathsParameter([key, value], route) {
  if (!VALID_PARAM_TYPES.includes(typeof value)) throw new AstroError({
    ...GetStaticPathsInvalidRouteParam,
    message: GetStaticPathsInvalidRouteParam.message(key, value, typeof value),
    location: { file: route }
  });
}
function stringifyParams(params, route, trailingSlash) {
  if (route.type === "endpoint" && hasFileExtension(route.route)) trailingSlash = "never";
  const validatedParams = {};
  for (const [key, value] of Object.entries(params)) {
    validateGetStaticPathsParameter([key, value], route.component);
    if (value !== void 0) validatedParams[key] = trimSlashes(value);
  }
  return getRouteGenerator(route.segments, trailingSlash)(validatedParams);
}
function validateDynamicRouteModule(mod, { ssr, route }) {
  if ((!ssr || route.prerender) && route.origin !== "internal" && !mod.getStaticPaths) throw new AstroError({
    ...GetStaticPathsRequired,
    location: { file: route.component }
  });
}
function validateGetStaticPathsResult(result, route) {
  if (!Array.isArray(result)) throw new AstroError({
    ...InvalidGetStaticPathsReturn,
    message: InvalidGetStaticPathsReturn.message(typeof result),
    location: { file: route.component }
  });
  result.forEach((pathObject) => {
    if (typeof pathObject === "object" && Array.isArray(pathObject) || pathObject === null) throw new AstroError({
      ...InvalidGetStaticPathsEntry,
      message: InvalidGetStaticPathsEntry.message(Array.isArray(pathObject) ? "array" : typeof pathObject)
    });
    if (pathObject.params === void 0 || pathObject.params === null || pathObject.params && Object.keys(pathObject.params).length === 0) throw new AstroError({
      ...GetStaticPathsExpectedParams,
      location: { file: route.component }
    });
  });
}
function generatePaginateFunction(routeMatch, base, trailingSlash) {
  return function paginateUtility(data, args = {}) {
    const generate = getRouteGenerator(routeMatch.segments, trailingSlash);
    let { pageSize: _pageSize, params: _params, props: _props, format: _format } = args;
    const pageSize = _pageSize || 10;
    const paramName = "page";
    const additionalParams = _params || {};
    const additionalProps = _props || {};
    const formatUrl = _format || ((url) => url);
    let includesFirstPageNumber;
    if (routeMatch.params.includes(`...${paramName}`)) includesFirstPageNumber = false;
    else if (routeMatch.params.includes(`${paramName}`)) includesFirstPageNumber = true;
    else throw new AstroError({
      ...PageNumberParamNotFound,
      message: PageNumberParamNotFound.message(paramName)
    });
    const lastPage = Math.max(1, Math.ceil(data.length / pageSize));
    return [...Array(lastPage).keys()].map((num) => {
      const pageNum = num + 1;
      const start = pageSize === Number.POSITIVE_INFINITY ? 0 : (pageNum - 1) * pageSize;
      const end = Math.min(start + pageSize, data.length);
      const params = {
        ...additionalParams,
        [paramName]: includesFirstPageNumber || pageNum > 1 ? String(pageNum) : void 0
      };
      const current = formatUrl(addRouteBase(generate({ ...params }), base));
      const next = pageNum === lastPage ? void 0 : formatUrl(addRouteBase(generate({
        ...params,
        page: String(pageNum + 1)
      }), base));
      const prev = pageNum === 1 ? void 0 : formatUrl(addRouteBase(generate({
        ...params,
        page: !includesFirstPageNumber && pageNum - 1 === 1 ? void 0 : String(pageNum - 1)
      }), base));
      const first = pageNum === 1 ? void 0 : formatUrl(addRouteBase(generate({
        ...params,
        page: includesFirstPageNumber ? "1" : void 0
      }), base));
      const last = pageNum === lastPage ? void 0 : formatUrl(addRouteBase(generate({
        ...params,
        page: String(lastPage)
      }), base));
      return {
        params,
        props: {
          ...additionalProps,
          page: {
            data: data.slice(start, end),
            start,
            end: end - 1,
            size: pageSize,
            total: data.length,
            currentPage: pageNum,
            lastPage,
            url: {
              current,
              next,
              prev,
              first,
              last
            }
          }
        }
      };
    });
  };
}
function addRouteBase(route, base) {
  let routeWithBase = joinPaths(base, route);
  if (routeWithBase === "") routeWithBase = "/";
  return routeWithBase;
}
async function callGetStaticPaths({ mod, route, routeCache, ssr, base, trailingSlash }) {
  const cached = routeCache.get(route);
  if (!mod) throw new Error("This is an error caused by Astro and not your code. Please file an issue.");
  if (cached?.staticPaths && cached.mod === mod) return cached.staticPaths;
  validateDynamicRouteModule(mod, {
    ssr,
    route
  });
  if (ssr && !route.prerender || route.origin === "internal") {
    const entry = Object.assign([], { keyed: /* @__PURE__ */ new Map() });
    routeCache.set(route, {
      ...cached,
      mod,
      staticPaths: entry
    });
    return entry;
  }
  const keyedStaticPaths = await computeStaticPaths(mod, route, base, trailingSlash);
  routeCache.set(route, {
    mod,
    staticPaths: keyedStaticPaths
  });
  return keyedStaticPaths;
}
function completeStaticPaths({ route, routeCache, base, trailingSlash }) {
  const cached = routeCache.get(route);
  if (!cached?.partial) return void 0;
  cached.complete ??= computeStaticPaths(cached.mod, route, base, trailingSlash).then((staticPaths) => {
    routeCache.set(route, {
      mod: cached.mod,
      staticPaths
    });
    return staticPaths;
  });
  return cached.complete;
}
async function computeStaticPaths(mod, route, base, trailingSlash) {
  let staticPaths = [];
  if (!mod.getStaticPaths) throw new Error("Unexpected Error.");
  staticPaths = await mod.getStaticPaths({
    paginate: generatePaginateFunction(route, base, trailingSlash),
    routePattern: route.route
  });
  validateGetStaticPathsResult(staticPaths, route);
  const keyedStaticPaths = Object.assign(staticPaths.slice(), { keyed: /* @__PURE__ */ new Map() });
  for (const sp of keyedStaticPaths) {
    const paramsKey = stringifyParams(sp.params, route, trailingSlash);
    keyedStaticPaths.keyed.set(paramsKey, sp);
  }
  return keyedStaticPaths;
}
var RouteCache = class {
  logger;
  cache = {};
  runtimeMode;
  constructor(logger, runtimeMode = "production") {
    this.logger = logger;
    this.runtimeMode = runtimeMode;
  }
  /** Clear the cache. */
  clearAll() {
    this.cache = {};
  }
  set(route, entry) {
    const key = this.key(route);
    const existing = this.cache[key];
    if (this.runtimeMode === "production" && existing?.staticPaths && !existing.partial) this.logger.warn(null, `Internal Warning: route cache overwritten. (${key})`);
    this.cache[key] = entry;
  }
  get(route) {
    return this.cache[this.key(route)];
  }
  key(route) {
    return `${route.route}_${route.component}`;
  }
};
var routeCaches = createManifestMemo((manifest2) => new RouteCache(getLogger(manifest2), getEnvironment(manifest2).runtimeMode));
function getRouteCache(manifest2) {
  return routeCaches.get(manifest2);
}
function findPathItemByKey(staticPaths, params, route, logger, trailingSlash) {
  const paramsKey = stringifyParams(params, route, trailingSlash);
  const matchedStaticPath = staticPaths.keyed.get(paramsKey);
  if (matchedStaticPath) return matchedStaticPath;
  logger.debug("router", `findPathItemByKey() - Unexpected cache miss looking for ${paramsKey}`);
}
async function getProps(opts) {
  const { logger, mod, routeData: route, routeCache, pathname, serverLike, base, trailingSlash } = opts;
  if (!route || route.pathname) return {};
  if (routeIsRedirect(route) || routeIsFallback(route) || route.component === "astro-default-404.astro") return {};
  const getStaticPathsOptions = {
    mod,
    route,
    routeCache,
    ssr: serverLike,
    base,
    trailingSlash
  };
  const staticPaths = await callGetStaticPaths(getStaticPathsOptions);
  const params = getParams(route, pathname);
  let matchedStaticPath = findPathItemByKey(staticPaths, params, route, logger, trailingSlash);
  if (!matchedStaticPath) {
    const allStaticPaths = await completeStaticPaths(getStaticPathsOptions);
    if (allStaticPaths) matchedStaticPath = findPathItemByKey(allStaticPaths, params, route, logger, trailingSlash);
  }
  if (!matchedStaticPath && route.origin !== "internal" && (serverLike ? route.prerender : true)) throw new AstroError({
    ...NoMatchingStaticPathFound,
    message: NoMatchingStaticPathFound.message(pathname),
    hint: NoMatchingStaticPathFound.hint([route.component])
  });
  if (mod) validatePrerenderEndpointCollision(route, mod, params);
  return matchedStaticPath?.props ? { ...matchedStaticPath.props } : {};
}
function getParams(route, pathname) {
  if (!route.params.length) return {};
  const hasHtmlSuffix = pathname.endsWith(".html") && !routeHasHtmlExtension(route);
  const path = hasHtmlSuffix && route.type === "page" ? pathname.slice(0, -5) : pathname;
  const allPatterns = [route, ...route.fallbackRoutes].map((r3) => r3.pattern);
  let paramsMatch = allPatterns.map((pattern) => pattern.exec(path)).find((x) => x);
  if (!paramsMatch && hasHtmlSuffix && route.type !== "page") {
    const strippedPath = pathname.endsWith("/index.html") ? pathname.slice(0, -11) || "/" : pathname.slice(0, -5);
    paramsMatch = allPatterns.map((pattern) => pattern.exec(strippedPath)).find((x) => x);
  }
  if (!paramsMatch) return {};
  const params = {};
  route.params.forEach((key, i2) => {
    if (key.startsWith("...")) params[key.slice(3)] = paramsMatch[i2 + 1] ? paramsMatch[i2 + 1] : void 0;
    else params[key] = paramsMatch[i2 + 1];
  });
  return params;
}
function validatePrerenderEndpointCollision(route, mod, params) {
  if (route.type === "endpoint" && mod.getStaticPaths) {
    const lastSegment = route.segments[route.segments.length - 1];
    const paramValues = Object.values(params);
    const lastParam = paramValues[paramValues.length - 1];
    if (lastSegment.length === 1 && lastSegment[0].dynamic && lastParam === void 0) throw new AstroError({
      ...PrerenderDynamicEndpointPathCollide,
      message: PrerenderDynamicEndpointPathCollide.message(route.route),
      hint: PrerenderDynamicEndpointPathCollide.hint(route.component),
      location: { file: route.component }
    });
  }
}
function getFunctionExpression(slot) {
  if (!slot) return;
  const expressions = slot?.expressions?.filter((e2) => isRenderInstruction(e2) === false || isRenderTemplateResult(e2));
  if (expressions?.length !== 1) return;
  const expression = expressions[0];
  if (isRenderTemplateResult(expression)) return getFunctionExpression(expression);
  return expression;
}
var Slots = class {
  #result;
  #slots;
  #logger;
  constructor(result, slots, logger) {
    this.#result = result;
    this.#slots = slots;
    this.#logger = logger;
    if (slots) for (const key of Object.keys(slots)) {
      if (this[key] !== void 0) throw new AstroError({
        ...ReservedSlotName,
        message: ReservedSlotName.message(key)
      });
      Object.defineProperty(this, key, {
        get() {
          return true;
        },
        enumerable: true
      });
    }
  }
  has(name) {
    if (!this.#slots) return false;
    return Boolean(this.#slots[name]);
  }
  async render(name, args = []) {
    if (!this.#slots || !this.has(name)) return;
    const result = this.#result;
    if (!Array.isArray(args)) this.#logger.warn(null, `Expected second parameter to be an array, received a ${typeof args}. If you're trying to pass an array as a single argument and getting unexpected results, make sure you're passing your array as an item of an array. Ex: Astro.slots.render('default', [["Hello", "World"]])`);
    else if (args.length > 0) {
      const slotValue = this.#slots[name];
      const component = typeof slotValue === "function" ? await slotValue(result) : await slotValue;
      const expression = getFunctionExpression(component);
      if (expression) {
        const slot = async () => typeof expression === "function" ? expression(...args) : expression;
        return await renderSlotToString(result, slot).then((res) => {
          return res;
        });
      }
      if (typeof component === "function") return await renderJSX(result, component(...args)).then((res) => res instanceof SlotString ? chunkToString(result, res) : res != null ? String(res) : res);
    }
    const content = await renderSlotToString(result, this.#slots[name]);
    return chunkToString(result, content);
  }
};
function deduplicateDirectiveValues(existingDirective, newDirective) {
  const [directiveName, ...existingValues] = existingDirective.split(/\s+/).filter(Boolean);
  const [newDirectiveName, ...newValues] = newDirective.split(/\s+/).filter(Boolean);
  if (directiveName !== newDirectiveName) return;
  return `${directiveName} ${Array.from(/* @__PURE__ */ new Set([...existingValues, ...newValues])).join(" ")}`;
}
function pushDirective(directives, newDirective) {
  if (directives.length === 0) return [newDirective];
  const finalDirectives = [];
  let matched = false;
  for (const directive of directives) {
    if (matched) {
      finalDirectives.push(directive);
      continue;
    }
    const result = deduplicateDirectiveValues(directive, newDirective);
    if (result) {
      finalDirectives.push(result);
      matched = true;
    } else finalDirectives.push(directive);
  }
  if (!matched) finalDirectives.push(newDirective);
  return finalDirectives;
}
function computeFallbackRoute(options) {
  const { pathname, responseStatus, fallback, fallbackType, locales, defaultLocale, strategy } = options;
  if (responseStatus !== 404) return { type: "none" };
  if (!fallback || Object.keys(fallback).length === 0) return { type: "none" };
  const segments = pathname.split("/");
  const urlLocale = segments.find((segment) => {
    for (const locale of locales) if (typeof locale === "string") {
      if (locale === segment) return true;
    } else if (locale.path === segment) return true;
    return false;
  });
  if (!urlLocale) return { type: "none" };
  if (!Object.keys(fallback).includes(urlLocale)) return { type: "none" };
  const pathFallbackLocale = fallback[urlLocale];
  const localeIndex = segments.indexOf(urlLocale);
  let newPathname;
  if (pathFallbackLocale === defaultLocale && strategy === "pathname-prefix-other-locales") {
    segments.splice(localeIndex, 1);
    newPathname = segments.join("/") || "/";
  } else {
    segments[localeIndex] = pathFallbackLocale;
    newPathname = segments.join("/");
  }
  return {
    type: fallbackType,
    pathname: newPathname
  };
}
var I18nRouter = class {
  #strategy;
  #defaultLocale;
  #locales;
  #base;
  #serverIslandRoutePrefix;
  #domains;
  constructor(options) {
    this.#strategy = options.strategy;
    this.#defaultLocale = options.defaultLocale;
    this.#locales = options.locales;
    this.#base = options.base === "/" ? "/" : removeTrailingForwardSlash(options.base || "");
    this.#serverIslandRoutePrefix = `${this.#base === "/" ? "" : this.#base}${options.serverIslandRoutePrefix ?? "/_server-islands/"}`;
    this.#domains = options.domains;
  }
  /**
  * Evaluate routing strategy for a pathname.
  * Returns decision object (not HTTP Response).
  */
  match(pathname, context2) {
    if (this.shouldSkipProcessing(pathname, context2)) return { type: "continue" };
    switch (this.#strategy) {
      case "manual":
        return { type: "continue" };
      case "pathname-prefix-always":
        return this.matchPrefixAlways(pathname, context2);
      case "domains-prefix-always":
        if (this.localeHasntDomain(context2.currentLocale, context2.currentDomain)) return { type: "continue" };
        return this.matchPrefixAlways(pathname, context2);
      case "pathname-prefix-other-locales":
        return this.matchPrefixOtherLocales(pathname, context2);
      case "domains-prefix-other-locales":
        if (this.localeHasntDomain(context2.currentLocale, context2.currentDomain)) return { type: "continue" };
        return this.matchPrefixOtherLocales(pathname, context2);
      case "pathname-prefix-always-no-redirect":
        return this.matchPrefixAlwaysNoRedirect(pathname, context2);
      case "domains-prefix-always-no-redirect":
        if (this.localeHasntDomain(context2.currentLocale, context2.currentDomain)) return { type: "continue" };
        return this.matchPrefixAlwaysNoRedirect(pathname, context2);
      default:
        return { type: "continue" };
    }
  }
  /**
  * Check if i18n processing should be skipped for this request
  */
  shouldSkipProcessing(pathname, context2) {
    for (const page20 of STATUS_CODE_PAGES) if (pathname.includes(page20)) return true;
    if (pathname.startsWith(this.#serverIslandRoutePrefix)) return true;
    if (context2.isReroute) return true;
    if (context2.routeType && context2.routeType !== "page" && context2.routeType !== "fallback") return true;
    return false;
  }
  /**
  * Strategy: pathname-prefix-always
  * All locales must have a prefix, including the default locale.
  */
  matchPrefixAlways(pathname, context2) {
    if (pathname === this.#base + "/" || pathname === this.#base) return {
      type: "redirect",
      location: `${this.#base === "/" ? "" : this.#base}/${this.#defaultLocale}`
    };
    if (!context2.allowUnprefixedPath && !pathHasLocale(pathname, this.#locales)) return { type: "notFound" };
    return { type: "continue" };
  }
  /**
  * Strategy: pathname-prefix-other-locales
  * Default locale has no prefix, other locales must have a prefix.
  */
  matchPrefixOtherLocales(pathname, _context) {
    let pathnameContainsDefaultLocale = false;
    for (const segment of pathname.split("/")) if (normalizeTheLocale(segment) === normalizeTheLocale(this.#defaultLocale)) {
      pathnameContainsDefaultLocale = true;
      break;
    }
    if (pathnameContainsDefaultLocale) return {
      type: "notFound",
      location: pathname.replace(`/${this.#defaultLocale}`, "")
    };
    return { type: "continue" };
  }
  /**
  * Strategy: pathname-prefix-always-no-redirect
  * Like prefix-always but allows root to serve instead of redirecting
  */
  matchPrefixAlwaysNoRedirect(pathname, context2) {
    if (pathname === this.#base + "/" || pathname === this.#base) return { type: "continue" };
    if (!context2.allowUnprefixedPath && !pathHasLocale(pathname, this.#locales)) return { type: "notFound" };
    return { type: "continue" };
  }
  /**
  * Check if the current locale doesn't belong to the configured domain.
  * Used for domain-based routing strategies.
  */
  localeHasntDomain(currentLocale, currentDomain) {
    if (!this.#domains || !currentDomain) return false;
    if (!currentLocale) return false;
    const localesForDomain = this.#domains[currentDomain];
    if (!localesForDomain) return true;
    return !localesForDomain.includes(currentLocale);
  }
};
function compileI18n(i18n, base, trailingSlash, format, serverIslandRoutePrefix) {
  return {
    config: i18n,
    base,
    trailingSlash,
    format,
    router: new I18nRouter({
      strategy: i18n.strategy,
      defaultLocale: i18n.defaultLocale,
      locales: i18n.locales,
      base,
      serverIslandRoutePrefix,
      domains: i18n.domainLookupTable ? Object.keys(i18n.domainLookupTable).reduce((acc, domain2) => {
        const locale = i18n.domainLookupTable[domain2];
        if (!acc[domain2]) acc[domain2] = [];
        acc[domain2].push(locale);
        return acc;
      }, {}) : void 0
    })
  };
}
var i18nMemo = createManifestMemo((manifest2) => {
  const config2 = manifest2.i18n;
  return config2 && config2.strategy !== "manual" ? compileI18n(config2, manifest2.base, manifest2.trailingSlash, manifest2.buildFormat, manifest2.serverIslandRoutePrefix) : null;
});
function getI18n(manifest2) {
  return i18nMemo.get(manifest2);
}
async function finalizeI18n(compiled, state, response) {
  markFeatureUsed(state.manifest, FetchFeatures.i18n);
  const i18n = compiled.config;
  if (state.skipErrorReroute && typeof i18n.fallback === "undefined") return response;
  if (state.responseRouteType !== "page" && state.responseRouteType !== "fallback") return response;
  const url = state.url;
  const currentLocale = state.computeCurrentLocale();
  const routeData = state.routeData;
  const isPrerendered = routeData.prerender;
  const routerContext = {
    currentLocale,
    currentDomain: url.hostname,
    routeType: state.responseRouteType,
    isReroute: false,
    allowUnprefixedPath: routeData.origin === "external" && !routeData.segments?.[0]?.some((part) => part.dynamic)
  };
  const routeDecision = compiled.router.match(url.pathname, routerContext);
  switch (routeDecision.type) {
    case "redirect": {
      let location = routeDecision.location;
      if (shouldAppendForwardSlash(compiled.trailingSlash, compiled.format)) location = appendForwardSlash(location);
      return new Response(null, {
        status: routeDecision.status ?? 302,
        headers: { Location: location }
      });
    }
    case "notFound": {
      if (isPrerendered) {
        const prerenderedRes = new Response(response.body, {
          status: 404,
          headers: response.headers
        });
        state.skipErrorReroute = true;
        if (routeDecision.location) prerenderedRes.headers.set("Location", routeDecision.location);
        return prerenderedRes;
      }
      const headers = new Headers();
      if (routeDecision.location) headers.set("Location", routeDecision.location);
      return new Response(null, {
        status: 404,
        headers
      });
    }
  }
  if (i18n.fallback && i18n.fallbackType) {
    const effectiveStatus = isMissingLocalePage(state, routeData, response) ? 404 : response.status;
    const fallbackDecision = computeFallbackRoute({
      pathname: url.pathname,
      responseStatus: effectiveStatus,
      currentLocale,
      fallback: i18n.fallback,
      fallbackType: i18n.fallbackType,
      locales: i18n.locales,
      defaultLocale: i18n.defaultLocale,
      strategy: i18n.strategy,
      base: compiled.base
    });
    switch (fallbackDecision.type) {
      case "redirect":
        return new Response(null, {
          status: 302,
          headers: { Location: fallbackDecision.pathname + url.search }
        });
      case "rewrite":
        try {
          return await state.rewrite(fallbackDecision.pathname + url.search);
        } catch {
          break;
        }
    }
  }
  return response;
}
function isMissingLocalePage(state, routeData, response) {
  if (state.responseRouteType === "fallback") return true;
  return isFallbackRouteMatch(routeData, state.pathname) && response.status === 302 && !response.headers.has("Location");
}
function getAllCodes(locales) {
  const result = [];
  for (const loopLocale of locales) if (typeof loopLocale === "string") result.push(loopLocale);
  else result.push(...loopLocale.codes);
  return result;
}
function parseLocale(header) {
  if (header === "*") return [{
    locale: header,
    qualityValue: void 0
  }];
  const result = [];
  const localeValues = header.split(",").map((str) => str.trim());
  for (const localeValue of localeValues) {
    const split = localeValue.split(";").map((str) => str.trim());
    const localeName = split[0];
    const qualityValue = split[1];
    if (!split) continue;
    if (qualityValue && qualityValue.startsWith("q=")) {
      const qualityValueAsFloat = Number.parseFloat(qualityValue.slice(2));
      if (Number.isNaN(qualityValueAsFloat) || qualityValueAsFloat > 1) result.push({
        locale: localeName,
        qualityValue: void 0
      });
      else result.push({
        locale: localeName,
        qualityValue: qualityValueAsFloat
      });
    } else result.push({
      locale: localeName,
      qualityValue: void 0
    });
  }
  return result;
}
function sortAndFilterLocales(browserLocaleList, locales) {
  const normalizedLocales = getAllCodes(locales).map(normalizeTheLocale);
  return browserLocaleList.filter((browserLocale) => {
    if (browserLocale.locale !== "*") return normalizedLocales.includes(normalizeTheLocale(browserLocale.locale));
    return true;
  }).sort((a2, b) => {
    const qa = a2.locale === "*" ? a2.qualityValue ?? 0 : a2.qualityValue ?? 1;
    return (b.locale === "*" ? b.qualityValue ?? 0 : b.qualityValue ?? 1) - qa;
  });
}
function computePreferredLocale(request, locales) {
  const acceptHeader = request.headers.get("Accept-Language");
  let result = void 0;
  if (acceptHeader) {
    const firstResult = sortAndFilterLocales(parseLocale(acceptHeader), locales).at(0);
    if (firstResult && firstResult.locale !== "*") {
      outer: for (const currentLocale of locales) if (typeof currentLocale === "string") {
        if (normalizeTheLocale(currentLocale) === normalizeTheLocale(firstResult.locale)) {
          result = currentLocale;
          break;
        }
      } else for (const currentCode of currentLocale.codes) if (normalizeTheLocale(currentCode) === normalizeTheLocale(firstResult.locale)) {
        result = currentCode;
        break outer;
      }
    }
  }
  return result;
}
function computePreferredLocaleList(request, locales) {
  const acceptHeader = request.headers.get("Accept-Language");
  let result = [];
  if (acceptHeader) {
    const browserLocaleList = sortAndFilterLocales(parseLocale(acceptHeader), locales);
    if (browserLocaleList.length === 1 && browserLocaleList.at(0).locale === "*") return getAllCodes(locales);
    else if (browserLocaleList.length > 0) {
      for (const browserLocale of browserLocaleList) for (const loopLocale of locales) if (typeof loopLocale === "string") {
        if (normalizeTheLocale(loopLocale) === normalizeTheLocale(browserLocale.locale)) result.push(loopLocale);
      } else for (const code of loopLocale.codes) if (normalizeTheLocale(code) === normalizeTheLocale(browserLocale.locale)) result.push(code);
    }
  }
  return result;
}
function computeCurrentLocale(pathname, locales, defaultLocale) {
  for (const segment of pathname.split("/").map(normalizeThePath)) for (const locale of locales) if (typeof locale === "string") {
    if (!segment.includes(locale)) continue;
    if (normalizeTheLocale(locale) === normalizeTheLocale(segment)) return locale;
  } else if (locale.path === segment) return locale.codes.at(0);
  else for (const code of locale.codes) if (normalizeTheLocale(code) === normalizeTheLocale(segment)) return code;
  for (const locale of locales) if (typeof locale === "string") {
    if (locale === defaultLocale) return locale;
  } else if (locale.path === defaultLocale) return locale.codes.at(0);
}
function computeCurrentLocaleFromParams(params, locales) {
  const byNormalizedCode = /* @__PURE__ */ new Map();
  const byPath = /* @__PURE__ */ new Map();
  for (const locale of locales) if (typeof locale === "string") byNormalizedCode.set(normalizeTheLocale(locale), locale);
  else {
    byPath.set(locale.path, locale.codes[0]);
    for (const code of locale.codes) byNormalizedCode.set(normalizeTheLocale(code), code);
  }
  for (const value of Object.values(params)) {
    if (!value) continue;
    const pathMatch = byPath.get(value);
    if (pathMatch) return pathMatch;
    const codeMatch = byNormalizedCode.get(normalizeTheLocale(value));
    if (codeMatch) return codeMatch;
  }
}
function prepareResponse(response, { addCookieHeader }) {
  if (addCookieHeader) for (const setCookieHeaderValue of getSetCookiesFromResponse(response)) response.headers.append("set-cookie", setCookieHeaderValue);
  Reflect.set(response, responseSentSymbol$1, true);
}
var EMPTY_SLOTS = Object.freeze({});
async function handlePages(state, ctx) {
  const { logger, streaming } = state;
  state.resetResponseMetadata();
  let response;
  const componentInstance = await state.loadComponentInstance();
  switch (state.routeData.type) {
    case "endpoint":
      response = await renderEndpoint(componentInstance, ctx, state.routeData.prerender, logger, state);
      break;
    case "page": {
      const props = await state.getProps();
      const actionApiContext = state.getActionAPIContext();
      const result = await state.createResult(componentInstance, actionApiContext);
      try {
        response = await renderPage(result, componentInstance?.default, props, state.slots ?? EMPTY_SLOTS, streaming, state.routeData);
      } catch (e2) {
        result.cancelled = true;
        throw e2;
      }
      state.responseRouteType = "page";
      if (isRoute404(state.routeData.route) || isRoute500(state.routeData.route)) state.skipErrorReroute = true;
      break;
    }
    case "redirect":
      return new Response(null, {
        status: 404,
        headers: { [ASTRO_ERROR_HEADER]: "true" }
      });
    case "fallback":
      state.responseRouteType = "fallback";
      return new Response(null, { status: 500 });
  }
  const responseCookies = getCookiesFromResponse(response);
  if (responseCookies) state.cookies.merge(responseCookies);
  state.response = response;
  return response;
}
function matchRoute$1(pathname, manifest2) {
  if (isRoute404(pathname)) {
    const errorRoute = manifest2.routes.find((route) => isRoute404(route.route));
    if (errorRoute) return errorRoute;
  }
  if (isRoute500(pathname)) {
    const errorRoute = manifest2.routes.find((route) => isRoute500(route.route));
    if (errorRoute) return errorRoute;
  }
  return manifest2.routes.find((route) => {
    return route.pattern.test(pathname) || route.fallbackRoutes.some((fallbackRoute) => fallbackRoute.pattern.test(pathname));
  });
}
function isRoute404or500(route) {
  return isRoute404(route.route) || isRoute500(route.route);
}
function isRouteServerIsland(route) {
  return route.component === SERVER_ISLAND_COMPONENT;
}
function ensure404Route(manifest2) {
  if (!manifest2.routes.some((route) => isRoute404(route.route))) manifest2.routes.push(DEFAULT_404_ROUTE);
  return manifest2;
}
function routeComparator(a2, b) {
  const commonLength = Math.min(a2.segments.length, b.segments.length);
  for (let index = 0; index < commonLength; index++) {
    const aSegment = a2.segments[index];
    const bSegment = b.segments[index];
    const aIsStatic = aSegment.every((part) => !part.dynamic && !part.spread);
    const bIsStatic = bSegment.every((part) => !part.dynamic && !part.spread);
    if (aIsStatic && bIsStatic) {
      const aContent = aSegment.map((part) => part.content).join("");
      const bContent = bSegment.map((part) => part.content).join("");
      if (aContent !== bContent) return aContent.localeCompare(bContent);
    }
    if (aIsStatic !== bIsStatic) return aIsStatic ? -1 : 1;
    const aAllDynamic = aSegment.every((part) => part.dynamic);
    if (aAllDynamic !== bSegment.every((part) => part.dynamic)) return aAllDynamic ? 1 : -1;
    const aHasSpread = aSegment.some((part) => part.spread);
    if (aHasSpread !== bSegment.some((part) => part.spread)) return aHasSpread ? 1 : -1;
  }
  const aLength = a2.segments.length;
  const bLength = b.segments.length;
  if (aLength !== bLength) {
    const aEndsInRest = a2.segments.at(-1)?.some((part) => part.spread);
    const bEndsInRest = b.segments.at(-1)?.some((part) => part.spread);
    if (aEndsInRest !== bEndsInRest && Math.abs(aLength - bLength) === 1) {
      if (aLength > bLength && aEndsInRest) return 1;
      if (bLength > aLength && bEndsInRest) return -1;
    }
    return aLength > bLength ? -1 : 1;
  }
  if (a2.type === "endpoint" !== (b.type === "endpoint")) return a2.type === "endpoint" ? -1 : 1;
  return a2.route.localeCompare(b.route);
}
var Router = class {
  #routes;
  #base;
  #baseWithoutTrailingSlash;
  #buildFormat;
  #trailingSlash;
  constructor(routes, options) {
    this.#routes = [...routes].sort(routeComparator);
    this.#base = normalizeBase(options.base);
    this.#baseWithoutTrailingSlash = removeTrailingForwardSlash(this.#base);
    this.#buildFormat = options.buildFormat;
    this.#trailingSlash = options.trailingSlash;
  }
  /**
  * Match an input pathname against the route list.
  * If allowWithoutBase is true, a non-base-prefixed path is still considered.
  */
  match(inputPathname, { allowWithoutBase = false } = {}) {
    const normalized = getRedirectForPathname(inputPathname);
    if (normalized.redirect) return {
      type: "redirect",
      location: normalized.redirect,
      status: 301
    };
    if (this.#base !== "/") {
      const baseWithSlash = `${this.#baseWithoutTrailingSlash}/`;
      if (this.#trailingSlash === "always" && (normalized.pathname === this.#baseWithoutTrailingSlash || normalized.pathname === this.#base)) return {
        type: "redirect",
        location: baseWithSlash,
        status: 301
      };
      if (this.#trailingSlash === "never" && normalized.pathname === baseWithSlash) return {
        type: "redirect",
        location: this.#baseWithoutTrailingSlash,
        status: 301
      };
    }
    const baseResult = stripBase(normalized.pathname, this.#base, this.#baseWithoutTrailingSlash, this.#trailingSlash);
    if (!baseResult) {
      if (!allowWithoutBase) return {
        type: "none",
        reason: "outside-base"
      };
    }
    let pathname = baseResult ?? normalized.pathname;
    if (this.#buildFormat === "file") pathname = normalizeFileFormatPathname(pathname);
    const route = this.#routes.find((candidate) => {
      if (candidate.pattern.test(pathname)) return true;
      return candidate.fallbackRoutes.some((fallbackRoute) => fallbackRoute.pattern.test(pathname));
    });
    if (!route) return {
      type: "none",
      reason: "no-match"
    };
    return {
      type: "match",
      route,
      params: getParams(route, pathname),
      pathname
    };
  }
  /**
  * Returns all routes that match the given pathname, in priority order.
  * Used when the first match (e.g. a prerendered route) cannot serve
  * the request and subsequent matches need to be tried.
  */
  matchAll(inputPathname, { allowWithoutBase = false } = {}) {
    const normalized = getRedirectForPathname(inputPathname);
    if (normalized.redirect) return [];
    const baseResult = stripBase(normalized.pathname, this.#base, this.#baseWithoutTrailingSlash, this.#trailingSlash);
    if (!baseResult && !allowWithoutBase) return [];
    let pathname = baseResult ?? normalized.pathname;
    if (this.#buildFormat === "file") pathname = normalizeFileFormatPathname(pathname);
    return this.#routes.filter((candidate) => {
      if (candidate.pattern.test(pathname)) return true;
      return candidate.fallbackRoutes.some((fallbackRoute) => fallbackRoute.pattern.test(pathname));
    });
  }
};
function normalizeBase(base) {
  if (!base) return "/";
  if (base === "/") return base;
  return prependForwardSlash(base);
}
function getRedirectForPathname(pathname) {
  let value = prependForwardSlash(pathname);
  if (value.startsWith("//")) return {
    pathname: value,
    redirect: `/${value.replace(/^\/+/, "")}`
  };
  return { pathname: value };
}
function stripBase(pathname, base, baseWithoutTrailingSlash, trailingSlash) {
  if (base === "/") return pathname;
  const baseWithSlash = `${baseWithoutTrailingSlash}/`;
  if (pathname === baseWithoutTrailingSlash || pathname === base) return trailingSlash === "always" ? null : "/";
  if (pathname === baseWithSlash) return trailingSlash === "never" ? null : "/";
  if (pathname.startsWith(baseWithSlash)) return pathname.slice(baseWithoutTrailingSlash.length);
  return null;
}
function normalizeFileFormatPathname(pathname) {
  if (pathname.endsWith("/index.html")) {
    const trimmed = pathname.slice(0, -11);
    return trimmed === "" ? "/" : trimmed;
  }
  if (pathname.endsWith(".html")) {
    const trimmed = pathname.slice(0, -5);
    return trimmed === "" ? "/" : trimmed;
  }
  return pathname;
}
function compileRouteTable(manifest2, routes) {
  const routesList = ensure404Route({ routes });
  const router = new Router(routesList.routes, {
    base: manifest2.base,
    trailingSlash: manifest2.trailingSlash,
    buildFormat: manifest2.buildFormat
  });
  return {
    routes: routesList.routes,
    router
  };
}
var routeTables = createManifestMemo((manifest2) => compileRouteTable(manifest2, (manifest2.routes ?? []).map((route) => route.routeData)));
function getRouteTable(manifest2) {
  return routeTables.get(manifest2);
}
function updateRouteTable(manifest2, routes) {
  routeTables.set(manifest2, compileRouteTable(manifest2, [...routes]));
}
function matchRoute(manifest2, pathname) {
  const match = getRouteTable(manifest2).router.match(pathname, { allowWithoutBase: true });
  if (match.type !== "match") return void 0;
  return match.route;
}
function matchAllRoutes(manifest2, pathname) {
  return getRouteTable(manifest2).router.matchAll(pathname, { allowWithoutBase: true });
}
var cacheProviderMemo = createAsyncManifestMemo(async (manifest2) => {
  if (manifest2.cacheProvider) {
    const factory = (await manifest2.cacheProvider())?.default || null;
    return factory ? factory(manifest2.cacheConfig?.options) : null;
  }
  return null;
});
function getCacheProvider(manifest2) {
  return cacheProviderMemo.get(manifest2);
}
function defaultSetHeaders(options) {
  const headers = new Headers();
  const directives = [];
  if (options.maxAge !== void 0) directives.push(`max-age=${options.maxAge}`);
  if (options.swr !== void 0) directives.push(`stale-while-revalidate=${options.swr}`);
  if (directives.length > 0) headers.set("CDN-Cache-Control", directives.join(", "));
  if (options.tags && options.tags.length > 0) headers.set("Cache-Tag", options.tags.join(", "));
  if (options.lastModified) headers.set("Last-Modified", options.lastModified.toUTCString());
  if (options.etag) headers.set("ETag", options.etag);
  return headers;
}
function isLiveDataEntry(value) {
  return value != null && typeof value === "object" && "id" in value && "data" in value && "cacheHint" in value;
}
var APPLY_HEADERS = /* @__PURE__ */ Symbol.for("astro:cache:apply");
var IS_ACTIVE = /* @__PURE__ */ Symbol.for("astro:cache:active");
var AstroCache = class {
  #options = {};
  #tags = /* @__PURE__ */ new Set();
  #disabled = false;
  #provider;
  enabled = true;
  constructor(provider) {
    this.#provider = provider;
  }
  set(input) {
    if (input === false) {
      this.#disabled = true;
      this.#tags.clear();
      this.#options = {};
      return;
    }
    this.#disabled = false;
    let options;
    if (isLiveDataEntry(input)) {
      if (!input.cacheHint) return;
      options = input.cacheHint;
    } else options = input;
    if ("maxAge" in options && options.maxAge !== void 0) this.#options.maxAge = options.maxAge;
    if ("swr" in options && options.swr !== void 0) this.#options.swr = options.swr;
    if ("etag" in options && options.etag !== void 0) this.#options.etag = options.etag;
    if (options.lastModified !== void 0) {
      if (!this.#options.lastModified || options.lastModified > this.#options.lastModified) this.#options.lastModified = options.lastModified;
    }
    if (options.tags) for (const tag of options.tags) this.#tags.add(tag);
  }
  get tags() {
    return [...this.#tags];
  }
  /**
  * Get the current cache options (read-only snapshot).
  * Includes all accumulated options: maxAge, swr, tags, etag, lastModified.
  */
  get options() {
    return {
      ...this.#options,
      tags: this.tags
    };
  }
  async invalidate(input) {
    if (!this.#provider) throw new AstroError(CacheNotEnabled);
    let options;
    if (isLiveDataEntry(input)) options = { tags: input.cacheHint?.tags ?? [] };
    else options = input;
    return this.#provider.invalidate(options);
  }
  /** @internal */
  [APPLY_HEADERS](response, request) {
    if (this.#disabled) return;
    const finalOptions = {
      ...this.#options,
      tags: this.tags
    };
    if (finalOptions.maxAge === void 0 && !finalOptions.tags?.length) return;
    const headers = this.#provider?.setHeaders?.(finalOptions, request) ?? defaultSetHeaders(finalOptions);
    for (const [key, value] of headers) response.headers.set(key, value);
    if (!response.headers.has("Cache-Control") && !response.headers.has("Expires") && (response.headers.has("Last-Modified") || response.headers.has("ETag"))) response.headers.set("Cache-Control", "no-cache");
  }
  /** @internal */
  get [IS_ACTIVE]() {
    return !this.#disabled && (this.#options.maxAge !== void 0 || this.#tags.size > 0);
  }
};
function applyCacheHeaders(cache, response, request) {
  if (APPLY_HEADERS in cache) cache[APPLY_HEADERS](response, request);
}
var EMPTY_OPTIONS = Object.freeze({ tags: [] });
var NoopAstroCache = class {
  enabled = false;
  set() {
  }
  get tags() {
    return [];
  }
  get options() {
    return EMPTY_OPTIONS;
  }
  async invalidate() {
  }
};
var hasWarned = false;
var DisabledAstroCache = class {
  enabled = false;
  #logger;
  constructor(logger) {
    this.#logger = logger;
  }
  #warn() {
    if (!hasWarned) {
      hasWarned = true;
      this.#logger?.warn("cache", "`cache.set()` was called but caching is not enabled. Configure a cache provider in your Astro config under `cache` to enable caching.");
    }
  }
  set() {
    this.#warn();
  }
  get tags() {
    return [];
  }
  get options() {
    return EMPTY_OPTIONS;
  }
  async invalidate() {
    throw new AstroError(CacheNotEnabled);
  }
};
var ROUTE_DYNAMIC_SPLIT = /\[(.+?\(.+?\)|.+?)\]/;
var ROUTE_SPREAD = /^\.{3}.+$/;
function getParts(part, file) {
  const result = [];
  part.split(ROUTE_DYNAMIC_SPLIT).map((str, i2) => {
    if (!str) return;
    const dynamic = i2 % 2 === 1;
    const [, content] = dynamic ? /([^(]+)$/.exec(str) || [null, null] : [null, str];
    if (!content || dynamic && !/^(?:\.\.\.)?[\w$]+$/.test(content)) throw new Error(`Invalid route ${file} \u2014 parameter name must match /^[a-zA-Z0-9_$]+$/`);
    result.push({
      content,
      dynamic,
      spread: dynamic && ROUTE_SPREAD.test(content)
    });
  });
  return result;
}
function compileCacheRoutes(routes, base, trailingSlash) {
  const compiled = Object.entries(routes).map(([path, options]) => {
    const segments = removeLeadingForwardSlash(path).split("/").filter(Boolean).map((s2) => getParts(s2, path));
    return {
      pattern: getPattern(segments, base, trailingSlash),
      options,
      segments,
      route: path
    };
  });
  compiled.sort((a2, b) => routeComparator({
    segments: a2.segments,
    route: a2.route,
    type: "page"
  }, {
    segments: b.segments,
    route: b.route,
    type: "page"
  }));
  return compiled;
}
function matchCacheRoute(pathname, compiledRoutes) {
  for (const route of compiledRoutes) if (route.pattern.test(pathname)) return route.options;
  return null;
}
var CACHE_KEY = "cache";
function provideCache(state) {
  const manifest2 = state.manifest;
  if (!manifest2.cacheConfig) {
    state.provide(CACHE_KEY, { create: () => new DisabledAstroCache(state.logger) });
    return;
  }
  if (getEnvironment(manifest2).runtimeMode === "development") {
    state.provide(CACHE_KEY, { create: () => new NoopAstroCache() });
    return;
  }
  return provideCacheAsync(state, manifest2);
}
async function provideCacheAsync(state, manifest2) {
  const cacheProvider = await getCacheProvider(manifest2);
  state.provide(CACHE_KEY, { create() {
    const cache = new AstroCache(cacheProvider);
    if (manifest2.cacheConfig?.routes) {
      const matched = matchCacheRoute(state.pathname, getCompiledCacheRoutes(manifest2));
      if (matched) cache.set(matched);
    }
    return cache;
  } });
}
async function handleCache(state, next) {
  markFeatureUsed(state.manifest, FetchFeatures.cache);
  if (!state.manifest.cacheProvider) return next();
  const cache = state.resolve(CACHE_KEY);
  const cacheProvider = await getCacheProvider(state.manifest);
  if (cacheProvider?.onRequest) {
    const response2 = await cacheProvider.onRequest({
      request: state.request,
      url: new URL(state.request.url),
      waitUntil: state.renderOptions.waitUntil,
      logger: {
        info(msg) {
          state.logger.info("cache", msg);
        },
        warn(msg) {
          state.logger.warn("cache", msg);
        },
        error(msg) {
          state.logger.error("cache", msg);
        }
      }
    }, async () => {
      const res = await next();
      applyCacheHeaders(cache, res, state.request);
      return res;
    });
    response2.headers.delete("CDN-Cache-Control");
    response2.headers.delete("Cache-Tag");
    return response2;
  }
  const response = await next();
  applyCacheHeaders(cache, response, state.request);
  return response;
}
var compiledCacheRoutesMemo = createManifestMemo((manifest2) => manifest2.cacheConfig?.routes ? compileCacheRoutes(manifest2.cacheConfig.routes, manifest2.base, manifest2.trailingSlash) : []);
function getCompiledCacheRoutes(manifest2) {
  return compiledCacheRoutesMemo.get(manifest2);
}
function provideSession(state) {
  markFeatureUsed(state.manifest, FetchFeatures.sessions);
}
function getFirstForwardedValue$1(multiValueHeader) {
  return multiValueHeader?.toString().split(",").map((e2) => e2.trim())[0];
}
var HOST_RE = /^[\w-]+(?:\.[\w-]+)*(?::\d{1,5})?$/;
function sanitizeHost(host) {
  if (!host) return void 0;
  if (!HOST_RE.test(host)) return void 0;
  return host;
}
function parseHost(host) {
  const sanitized = sanitizeHost(host);
  if (!sanitized) return void 0;
  const [hostname, port] = sanitized.split(":");
  const urlString = `http://${sanitized}`;
  if (!URL.canParse(urlString)) return void 0;
  const url = new URL(urlString);
  if (url.username !== "" || url.password !== "" || url.hostname !== hostname.toLowerCase()) return;
  return {
    host: sanitized,
    hostname: url.hostname,
    port
  };
}
function matchesEntry(entry, protocol, host, forwardedPort) {
  const url = {
    protocol: `${protocol}:`,
    hostname: host.hostname,
    port: host.port ?? ""
  };
  if (forwardedPort !== void 0) return Boolean(entry.port) && matchOrigin({
    ...url,
    port: forwardedPort
  }, entry);
  return matchOrigin(url, entry);
}
function matchesAnyEntry(allowedDomains, protocol, host, forwardedPort) {
  return allowedDomains.some((entry) => matchesEntry(entry, protocol, host, forwardedPort));
}
function validateHost(host, protocol, allowedDomains) {
  if (!allowedDomains || allowedDomains.length === 0) return void 0;
  const parsed = parseHost(host);
  if (!parsed) return void 0;
  return matchesAnyEntry(allowedDomains, protocol, parsed) ? parsed.host : void 0;
}
var PROTOCOL_RE = /^[a-z][a-z0-9+.-]*$/i;
function validateForwardedHeaders(forwardedProtocol, forwardedHost, forwardedPort, allowedDomains, fallback) {
  if (!allowedDomains || allowedDomains.length === 0) return {};
  const protocol = forwardedProtocol && PROTOCOL_RE.test(forwardedProtocol) ? forwardedProtocol.toLowerCase() : void 0;
  const port = forwardedPort && /^\d{1,5}$/.test(forwardedPort) ? forwardedPort : void 0;
  const protocols = protocol ? [protocol, fallback.protocol] : [fallback.protocol];
  const resolve = (host, candidates) => {
    for (const candidate of candidates) {
      if (port !== void 0 && matchesAnyEntry(allowedDomains, candidate, host, port)) return {
        protocol: candidate,
        port
      };
      if (matchesAnyEntry(allowedDomains, candidate, host)) return {
        protocol: candidate,
        port: void 0
      };
    }
  };
  const result = {};
  const parsedForwardedHost = parseHost(forwardedHost);
  const forwardedMatch = parsedForwardedHost && resolve(parsedForwardedHost, protocols);
  if (parsedForwardedHost && forwardedMatch) {
    result.host = parsedForwardedHost.host;
    if (protocol !== void 0 && forwardedMatch.protocol === protocol) result.protocol = protocol;
    if (forwardedMatch.port !== void 0) result.port = forwardedMatch.port;
    return result;
  }
  const parsedFallbackHost = parseHost(fallback.host);
  const fallbackMatch = parsedFallbackHost && resolve(parsedFallbackHost, protocols);
  if (fallbackMatch) {
    if (protocol !== void 0 && fallbackMatch.protocol === protocol) result.protocol = protocol;
    if (fallbackMatch.port !== void 0) result.port = fallbackMatch.port;
  }
  return result;
}
function getOutputFilename(buildFormat, name, routeData) {
  if (routeData.type === "endpoint") return name;
  if (name === "/" || name === "") return name === "" ? "index.html" : "/index.html";
  if (buildFormat === "file" || STATUS_CODE_PAGES.has(name)) return `${removeTrailingForwardSlash(name || "index")}.html`;
  if (buildFormat === "preserve" && !routeData.isIndex) return `${removeTrailingForwardSlash(name || "index")}.html`;
  return `${removeTrailingForwardSlash(name)}/index.html`;
}
async function renderDefaultError(manifest2, request, { status, response: originalResponse, skipMiddleware = false, error: error3, pathname, ...resolvedRenderOptions }, streaming) {
  const resolvedPathname = pathname ?? new FetchState(manifest2, request).pathname;
  const routeTable = getRouteTable(manifest2);
  const errorRouteData = matchRoute$1(getErrorRoutePath(resolvedPathname, status, routeTable.routes, manifest2.i18n?.locales, manifest2.trailingSlash === "always"), routeTable);
  const url = new URL(request.url);
  if (errorRouteData) {
    if (errorRouteData.prerender) {
      const allowedDomains = manifest2.allowedDomains;
      const safeOrigin = validateHost(url.host, url.protocol.replace(":", ""), allowedDomains) ? url.origin : `${url.protocol}//localhost`;
      const statusURL = new URL(`${removeTrailingForwardSlash(manifest2.base)}${getOutputFilename(manifest2.buildFormat, errorRouteData.route, errorRouteData)}`, safeOrigin);
      if (statusURL.toString() !== request.url && resolvedRenderOptions.prerenderedErrorPageFetch) try {
        const newResponse = mergeResponses(await resolvedRenderOptions.prerenderedErrorPageFetch(statusURL.toString()), originalResponse, {
          status,
          removeContentEncodingHeaders: true
        });
        prepareResponse(newResponse, resolvedRenderOptions);
        return newResponse;
      } catch {
        const response2 = mergeResponses(new Response(null, { status }), originalResponse);
        prepareResponse(response2, resolvedRenderOptions);
        return response2;
      }
    }
    const mod = await getEnvironment(manifest2).getComponentByRoute(manifest2, errorRouteData);
    const errorState = new FetchState(manifest2, request);
    if (streaming !== void 0) errorState.streaming = streaming;
    errorState.skipMiddleware = skipMiddleware;
    errorState.clientAddress = resolvedRenderOptions.clientAddress;
    errorState.routeData = errorRouteData;
    errorState.pathname = resolvedPathname;
    errorState.status = status;
    errorState.componentInstance = mod;
    errorState.locals = resolvedRenderOptions.locals ?? {};
    errorState.initialProps = { error: error3 };
    try {
      await provideSession(errorState);
      await provideCache(errorState);
      const response2 = await handleMiddleware(errorState, handlePages);
      if (rewroteToEmptyErrorResponse(skipMiddleware, errorRouteData, errorState.routeData, response2)) return renderDefaultError(manifest2, request, {
        ...resolvedRenderOptions,
        status,
        error: error3,
        response: originalResponse,
        skipMiddleware: true,
        pathname: resolvedPathname
      }, streaming);
      const newResponse = mergeResponses(response2, originalResponse);
      prepareResponse(newResponse, resolvedRenderOptions);
      return newResponse;
    } catch {
      if (skipMiddleware === false) return renderDefaultError(manifest2, request, {
        ...resolvedRenderOptions,
        status,
        error: error3,
        response: originalResponse,
        skipMiddleware: true,
        pathname: resolvedPathname
      }, streaming);
    } finally {
      await errorState.finalizeAll();
    }
  }
  const response = mergeResponses(new Response(null, { status }), originalResponse);
  prepareResponse(response, resolvedRenderOptions);
  return response;
}
function mergeResponses(newResponse, originalResponse, override) {
  let newResponseHeaders = newResponse.headers;
  if (override?.removeContentEncodingHeaders) {
    newResponseHeaders = new Headers(newResponseHeaders);
    newResponseHeaders.delete("Content-Encoding");
    newResponseHeaders.delete("Content-Length");
  }
  if (!originalResponse) {
    if (override !== void 0) return new Response(newResponse.body, {
      status: override.status,
      statusText: newResponse.statusText,
      headers: newResponseHeaders
    });
    return newResponse;
  }
  const status = override?.status ? override.status : originalResponse.status === 200 ? newResponse.status : originalResponse.status;
  try {
    originalResponse.headers.delete("Content-type");
    originalResponse.headers.delete("Content-Length");
    originalResponse.headers.delete("Transfer-Encoding");
  } catch {
  }
  const newHeaders = new Headers();
  const seen = /* @__PURE__ */ new Set();
  for (const [name, value] of originalResponse.headers) {
    newHeaders.append(name, value);
    seen.add(name.toLowerCase());
  }
  for (const [name, value] of newResponseHeaders) {
    const lower = name.toLowerCase();
    if (!seen.has(lower) || lower === "set-cookie") newHeaders.append(name, value);
  }
  const mergedResponse = new Response(newResponse.body, {
    status,
    statusText: status === 200 ? newResponse.statusText : originalResponse.statusText,
    headers: newHeaders
  });
  const originalCookies = getCookiesFromResponse(originalResponse);
  const newCookies = getCookiesFromResponse(newResponse);
  if (originalCookies) {
    if (newCookies) originalCookies.merge(newCookies);
    attachCookiesToResponse(mergedResponse, originalCookies);
  } else if (newCookies) attachCookiesToResponse(mergedResponse, newCookies);
  return mergedResponse;
}
async function renderBuildError(manifest2, request, options) {
  if (options.status === 500) {
    if (options.response) return options.response;
    throw options.error;
  }
  return renderDefaultError(manifest2, request, {
    ...options,
    prerenderedErrorPageFetch: void 0
  });
}
async function renderDevError(manifest2, request, { skipMiddleware = false, error: error3, status, response: _response, pathname, ...resolvedRenderOptions }, { shouldInjectCspMetaTags }) {
  if (isAstroError(error3) && [MiddlewareNoDataOrNextCalled.name, MiddlewareNotAResponse.name].includes(error3.name)) throw error3;
  const resolvedPathname = pathname ?? new FetchState(manifest2, request).pathname;
  const renderRoute = async (routeData) => {
    try {
      const preloadedComponent = await getEnvironment(manifest2).getComponentByRoute(manifest2, routeData);
      const errorState = new FetchState(manifest2, request);
      errorState.skipMiddleware = skipMiddleware;
      errorState.clientAddress = resolvedRenderOptions.clientAddress;
      errorState.shouldInjectCspMetaTags = shouldInjectCspMetaTags ? !!manifest2.csp : false;
      errorState.routeData = routeData;
      errorState.pathname = resolvedPathname;
      errorState.status = status;
      errorState.componentInstance = preloadedComponent;
      errorState.locals = resolvedRenderOptions.locals ?? {};
      errorState.initialProps = { error: error3 };
      await provideCache(errorState);
      const response = await handleMiddleware(errorState, handlePages);
      if (rewroteToEmptyErrorResponse(skipMiddleware, routeData, errorState.routeData, response)) return renderDevError(manifest2, request, {
        ...resolvedRenderOptions,
        status,
        error: error3,
        skipMiddleware: true,
        pathname: resolvedPathname
      }, { shouldInjectCspMetaTags });
      if (error3) getLogger(manifest2).error("router", error3.stack || error3.message);
      return response;
    } catch (_err) {
      if (skipMiddleware === false) return renderDevError(manifest2, request, {
        ...resolvedRenderOptions,
        status: 500,
        skipMiddleware: true,
        error: _err,
        pathname: resolvedPathname
      }, { shouldInjectCspMetaTags });
      throw _err;
    }
  };
  if (status === 404) {
    const custom404 = getCustom404Route(getRouteTable(manifest2));
    if (custom404) return renderRoute(custom404);
  }
  const custom500 = getCustom500Route(getRouteTable(manifest2));
  if (!custom500) throw error3;
  else return renderRoute(custom500);
}
function renderErrorPage(manifest2, request, options, streaming) {
  const env3 = getEnvironment(manifest2);
  switch (env3.errorStrategy) {
    case "dev":
      return renderDevError(manifest2, request, options, { shouldInjectCspMetaTags: env3.injectCspMetaTagsOnErrorPages });
    case "build":
      return renderBuildError(manifest2, request, options);
    case "default":
      return renderDefaultError(manifest2, request, options, streaming);
  }
}
function renderErrorFromState(state, request, options) {
  if (state.renderError) return state.renderError(request, options);
  return renderErrorPage(state.manifest, request, options);
}
function rewroteToEmptyErrorResponse(skipMiddleware, errorRouteData, renderedRouteData, response) {
  return skipMiddleware === false && renderedRouteData !== errorRouteData && response.body === null && REROUTABLE_STATUS_CODES.includes(response.status);
}
async function callMiddleware(onRequest2, apiContext, responseFunction) {
  let nextCalled = false;
  let responseFunctionPromise = void 0;
  const next = async (payload) => {
    nextCalled = true;
    responseFunctionPromise = responseFunction(apiContext, payload);
    return responseFunctionPromise;
  };
  const middlewarePromise = onRequest2(apiContext, next);
  return await Promise.resolve(middlewarePromise).then(async (value) => {
    if (nextCalled) {
      if (typeof value !== "undefined") {
        if (value instanceof Response === false) throw new AstroError(MiddlewareNotAResponse);
        return value;
      } else if (responseFunctionPromise) return responseFunctionPromise;
      else throw new AstroError(MiddlewareNotAResponse);
    } else if (typeof value === "undefined")
      throw new AstroError(MiddlewareNoDataOrNextCalled);
    else if (value instanceof Response === false) throw new AstroError(MiddlewareNotAResponse);
    else return value;
  });
}
function sequence(...handlers2) {
  const filtered = handlers2.filter((h) => !!h);
  const length = filtered.length;
  if (!length) return defineMiddleware((_context, next) => {
    return next();
  });
  return defineMiddleware((context2, next) => {
    let carriedPayload = void 0;
    return applyHandle(0, context2);
    function applyHandle(i2, handleContext) {
      return (0, filtered[i2])(handleContext, async (payload) => {
        if (i2 < length - 1) {
          if (payload) {
            const oldPathname = handleContext.url.pathname;
            const state = Reflect.get(handleContext, fetchStateSymbol);
            if (!state) throw new Error("FetchState not found on APIContext. `next(payload)` rewrites require a context created through Astro's request pipeline.");
            const manifest2 = state.manifest;
            const { routeData, pathname } = await getEnvironment(manifest2).tryRewrite(manifest2, payload, handleContext.request);
            let newRequest;
            if (payload instanceof Request) newRequest = payload;
            else {
              const request = handleContext.request.method === "GET" || handleContext.request.method === "HEAD" ? handleContext.request : handleContext.request.clone();
              newRequest = copyRequest(payload instanceof URL ? payload : new URL(payload, handleContext.url.origin), request, false, state.logger, routeData.route);
            }
            if (manifest2.serverLike === true && handleContext.isPrerendered === false && routeData.prerender === true) throw new AstroError({
              ...ForbiddenRewrite,
              message: ForbiddenRewrite.message(handleContext.url.pathname, pathname, routeData.component),
              hint: ForbiddenRewrite.hint(routeData.component)
            });
            carriedPayload = payload;
            handleContext.request = newRequest;
            handleContext.url = new URL(newRequest.url);
            handleContext.params = getParams(routeData, pathname);
            handleContext.routePattern = routeData.route;
            setOriginPathname(handleContext.request, oldPathname, manifest2.trailingSlash, manifest2.buildFormat);
          }
          return applyHandle(i2 + 1, handleContext);
        } else return next(payload ?? carriedPayload);
      });
    }
  });
}
var resolvedMiddleware = /* @__PURE__ */ new WeakMap();
var middlewareMemo = createAsyncManifestMemo(async (manifest2) => {
  let handler;
  if (manifest2.middleware) {
    const internalMiddlewares = [(await manifest2.middleware()).onRequest ?? NOOP_MIDDLEWARE_FN];
    if (manifest2.checkOrigin) internalMiddlewares.unshift(createOriginCheckMiddleware());
    handler = sequence(...internalMiddlewares);
  } else handler = NOOP_MIDDLEWARE_FN;
  resolvedMiddleware.set(manifest2, handler);
  return handler;
});
function getMiddleware(manifest2) {
  return middlewareMemo.get(manifest2);
}
async function handleMiddleware(state, renderRouteCallback) {
  markFeatureUsed(state.manifest, FetchFeatures.middleware);
  await state.getProps();
  const apiContext = state.getAPIContext();
  state.counter++;
  if (state.counter === 4) return new Response("Loop Detected", {
    status: 508,
    statusText: "Astro detected a loop where you tried to call the rewriting logic more than four times."
  });
  const next = async (ctx, payload) => {
    if (payload) {
      state.logger.debug("router", "Called rewriting to:", payload);
      applyRewriteToState(state, payload, await getEnvironment(state.manifest).tryRewrite(state.manifest, payload, state.request));
    }
    return renderRouteCallback(state, ctx);
  };
  let response;
  if (state.skipMiddleware) response = await next(apiContext);
  else response = await callMiddleware(sequence(await getMiddleware(state.manifest)), apiContext, next);
  attachCookiesToResponse(response, state.cookies);
  state.response = response;
  return response;
}
function createNormalizedUrl(requestUrl) {
  return normalizeUrl(new URL(requestUrl));
}
function setPathname(url, pathname) {
  if (url.pathname !== pathname) url.pathname = pathname;
}
function normalizeUrl(url) {
  try {
    setPathname(url, validateAndDecodePathname(url.pathname));
  } catch {
    try {
      setPathname(url, decodeURI(url.pathname));
    } catch {
    }
  }
  setPathname(url, collapseDuplicateSlashes(url.pathname));
  return url;
}
function applyRewriteToState(state, payload, { routeData, componentInstance, newUrl, pathname }, { mergeCookies = false } = {}) {
  const oldPathname = state.pathname;
  const isI18nFallback = routeData.fallbackRoutes && routeData.fallbackRoutes.length > 0;
  if (state.manifest.serverLike && !state.routeData.prerender && routeData.prerender && !isI18nFallback) throw new AstroError({
    ...ForbiddenRewrite,
    message: ForbiddenRewrite.message(state.pathname, pathname, routeData.component),
    hint: ForbiddenRewrite.hint(routeData.component)
  });
  state.routeData = routeData;
  state.componentInstance = componentInstance;
  if (payload instanceof Request) state.request = payload;
  else state.request = copyRequest(newUrl, state.request, routeData.prerender, state.logger, state.routeData.route);
  state.url = createNormalizedUrl(state.request.url);
  if (mergeCookies) {
    const newCookies = new AstroCookies(state.request, state.logger);
    if (state.cookies) newCookies.merge(state.cookies);
    state.cookies = newCookies;
  }
  state.params = getParams(routeData, pathname);
  state.pathname = pathname;
  state.isRewriting = true;
  state.status = 200;
  setOriginPathname(state.request, oldPathname, state.manifest.trailingSlash, state.manifest.buildFormat);
  state.invalidateContexts();
}
async function executeRewrite(state, payload) {
  state.logger.debug("router", "Calling rewrite: ", payload);
  applyRewriteToState(state, payload, await getEnvironment(state.manifest).tryRewrite(state.manifest, payload, state.request), { mergeCookies: true });
  state.resetRenderResult();
  return handleMiddleware(state, handlePages);
}
function computePathnameFromDomain(request, url, i18n, base, trailingSlash, allowedDomains, logger, pathnameFromRequest) {
  let pathname = void 0;
  if (i18n && (i18n.strategy === "domains-prefix-always" || i18n.strategy === "domains-prefix-other-locales" || i18n.strategy === "domains-prefix-always-no-redirect")) {
    const requestHost = request.headers.get("Host") ?? void 0;
    const validated = validateForwardedHeaders(getFirstForwardedValue$1(request.headers.get("X-Forwarded-Proto") ?? void 0), getFirstForwardedValue$1(request.headers.get("X-Forwarded-Host") ?? void 0), getFirstForwardedValue$1(request.headers.get("X-Forwarded-Port") ?? void 0), allowedDomains, {
      protocol: url.protocol.slice(0, -1),
      host: requestHost ?? url.host
    });
    const protocol = validated.protocol ? `${validated.protocol}:` : url.protocol;
    const validatedRequestHost = allowedDomains?.length ? validateHost(requestHost, protocol.slice(0, -1), allowedDomains) : requestHost;
    const host = validated.host ?? validatedRequestHost;
    if (host && protocol) try {
      let locale;
      const hostAsUrl = new URL(`${protocol}//${host}`);
      if (hostAsUrl.username || hostAsUrl.password) return;
      hostAsUrl.port = "";
      for (const [domainKey, localeValue] of Object.entries(i18n.domainLookupTable)) {
        const domainKeyAsUrl = new URL(domainKey);
        if (hostAsUrl.host === domainKeyAsUrl.host && hostAsUrl.protocol === domainKeyAsUrl.protocol) {
          locale = localeValue;
          break;
        }
      }
      if (locale) {
        const requestPathname = pathnameFromRequest ?? stripRequestBase(url.pathname, base);
        pathname = prependForwardSlash(joinPaths(normalizeTheLocale(locale), requestPathname));
        if (trailingSlash === "always") pathname = appendForwardSlash(pathname);
        else if (trailingSlash === "never") pathname = removeTrailingForwardSlash(pathname);
        else if (url.pathname.endsWith("/")) pathname = appendForwardSlash(pathname);
      }
    } catch (e2) {
      logger.error("router", `Astro tried to parse ${protocol}//${host} as an URL, but it threw a parsing error. Check the X-Forwarded-Host and X-Forwarded-Proto headers.`);
      logger.error("router", `Error: ${e2}`);
    }
  }
  return pathname;
}
var sites = createManifestMemo((manifest2) => manifest2.site ? new URL(manifest2.site) : void 0);
function getSite(manifest2) {
  return sites.get(manifest2);
}
async function getServerIslands(manifest2) {
  if (manifest2.serverIslandMappings) return manifest2.serverIslandMappings();
  return {
    serverIslandMap: /* @__PURE__ */ new Map(),
    serverIslandNameMap: /* @__PURE__ */ new Map()
  };
}
var slotValuesSymbol = /* @__PURE__ */ Symbol("astro.slotValues");
var INLINE_SCRIPT_RE = /<script\b[^>]*>([\s\S]*?)<\/script>/g;
function getFetchStateFromAPIContext(context2) {
  const state = context2[fetchStateSymbol];
  if (!state) throw new Error("FetchState not found on APIContext. This is an internal error \u2014 the context was not created through Astro's request pipeline.");
  return state;
}
function isInlineCspHeadContent(element) {
  if (!element.children) return false;
  const props = element.props ?? {};
  return props.href == null && props.src == null;
}
var FetchState = class {
  /** The manifest — the single ambient source of static, build-time data. */
  manifest;
  /** The manifest's identity-stable logger, captured once at construction. */
  logger;
  /**
  * Whether page renders stream. From the facade hooks on the fast path,
  * else the environment's default.
  */
  streaming;
  /**
  * Internal facade hook: late-bound `app.renderError` dispatch. Undefined on
  * bare and custom-handler paths — those fall through to the environment's
  * error strategy (`renderErrorPage`).
  */
  renderError;
  /**
  * Internal facade hook: late-bound `app.logThisRequest` dispatch. Undefined
  * on bare and custom-handler paths — those fall through to the
  * environment's `logRequest` behavior.
  */
  logRequest;
  /**
  * The request to render. Mutated during rewrites so subsequent renders
  * see the rewritten URL.
  */
  request;
  routeData;
  /**
  * The pathname to use for routing and rendering. Starts out as the raw,
  * base-stripped, decoded pathname from the request. May be further
  * normalized by `handleRequest` after routeData is known (in dev, when
  * the matched route has no `.html` extension, `.html` / `/index.html`
  * suffixes are stripped).
  */
  pathname;
  /** Resolved render options (addCookieHeader, clientAddress, locals, etc.). */
  renderOptions;
  /** When the request started, used to log duration. */
  timeStart;
  /**
  * The route's loaded component module. Set before middleware runs; may
  * be swapped during in-flight rewrites from inside the middleware chain.
  */
  componentInstance;
  /**
  * Slot overrides supplied by the container API. `undefined` for HTTP
  * requests — `PagesHandler` coalesces to `{}` on read so we don't
  * allocate an empty object per request.
  */
  slots;
  /**
  * The `Response` produced by handlers, if any. Set after page
  * rendering or middleware completes.
  */
  response;
  /** Explicitly assigned status; `undefined` until a caller sets one. */
  #status;
  /**
  * Default HTTP status for the rendered response. Callers override
  * before rendering runs (e.g. `handleRequest` sets this from
  * `BaseApp.getDefaultStatusCode`; error handlers set `404` / `500`).
  * Reads `200` until assigned.
  */
  get status() {
    return this.#status ?? 200;
  }
  set status(value) {
    this.#status = value;
  }
  /**
  * Sets `status` from the matched route (see `getDefaultStatusCode`)
  * unless a caller already assigned one.
  */
  applyDefaultStatus() {
    if (this.#status === void 0 && this.routeData) this.#status = getDefaultStatusCode(this.manifest, this.routeData, this.pathname);
  }
  /** Whether user middleware should be skipped for this request. */
  skipMiddleware = false;
  /**
  * Set to `true` when the request path was encoded too many times to fully
  * decode, or is not valid percent-encoded UTF-8 (see
  * {@link validateAndDecodePathname}). These requests are rejected with a
  * `400` before middleware or routing run.
  */
  invalidEncoding = false;
  /** A flag that tells the render content if the rewriting was triggered. */
  isRewriting = false;
  /** A safety net in case of loops (rewrite counter). */
  counter = 0;
  /** Cookies for this request. Created lazily on first access. */
  cookies;
  /** Route params derived from routeData + pathname. Computed lazily. */
  #params;
  get params() {
    if (!this.#params && this.routeData) this.#params = getParams(this.routeData, this.pathname);
    return this.#params;
  }
  set params(value) {
    this.#params = value;
  }
  /** Normalized URL for this request. */
  url;
  /** Client address for this request. */
  clientAddress;
  /** Whether this is a partial render (container API). */
  partial;
  /** Internal metadata about the current response route type. */
  responseRouteType;
  /** Internal flag to prevent rerouting this response to an error page. */
  skipErrorReroute = false;
  /** Whether to inject CSP meta tags. */
  shouldInjectCspMetaTags;
  /** Request-scoped locals object, shared with user middleware. */
  locals = {};
  /**
  * Memoized `props` (see `getProps`). `null` means "not yet computed"
  * — using `null` (rather than `undefined`) keeps the hidden class
  * stable and distinct from a valid-but-empty result.
  */
  props = null;
  /** Memoized `ActionAPIContext` (see `getActionAPIContext`). */
  actionApiContext = null;
  /** Memoized `APIContext` (see `getAPIContext`). */
  apiContext = null;
  /** Registered context providers keyed by name. Lazy-initialized on first provide(). */
  #providers;
  /** Cached values from resolved providers. Lazy-initialized on first resolve(). */
  #providersResolvedValues;
  /** Cached promise for lazy component instance loading. */
  #componentInstancePromise;
  /** SSR result for the current page render. */
  result;
  /**
  * CSP operations called before the SSR result exists (e.g. from middleware before
  * `next()`). They are replayed on every result created by `createResult`.
  */
  #pendingCspOperations = [];
  /** Initial props (from container/error handler). */
  initialProps = {};
  /** Memoized Astro page partial. */
  #astroPagePartial;
  /**
  * Locale-prefixed pathname derived from the Host header for domain-based
  * i18n routing (e.g. `/en/boats/1/foo`), or `undefined` when the request
  * isn't served from a locale-mapped domain. When set, `this.pathname` is
  * derived from it so locale/param resolution match the route pattern.
  */
  #domainPathname;
  /** Memoized current locale. */
  #currentLocale;
  /** Memoized preferred locale. */
  #preferredLocale;
  /** Memoized preferred locale list. */
  #preferredLocaleList;
  constructor(manifest2, request, options, hooks) {
    this.manifest = manifest2;
    this.logger = getLogger(manifest2);
    this.streaming = hooks?.streaming ?? getEnvironment(manifest2).defaultStreaming(manifest2);
    this.renderError = hooks?.renderError;
    this.logRequest = hooks?.logRequest;
    this.request = request;
    options ??= getRenderOptions(request);
    this.routeData = options?.routeData;
    const self = this;
    this.renderOptions = {
      ...options ?? {
        addCookieHeader: false,
        clientAddress: void 0,
        prerenderedErrorPageFetch: fetch,
        routeData: void 0,
        waitUntil: void 0
      },
      get locals() {
        return self.locals;
      }
    };
    this.componentInstance = void 0;
    this.slots = void 0;
    const url = new URL(request.url);
    const publicPathname = this.#normalizePathname(url.pathname);
    const pathname = this.#computePathname(publicPathname);
    setPathname(url, publicPathname);
    setPathname(url, collapseDuplicateSlashes(url.pathname));
    const domainPathname = computePathnameFromDomain(request, url, manifest2.i18n, manifest2.base, manifest2.trailingSlash, manifest2.allowedDomains, this.logger, pathname);
    if (domainPathname) {
      this.#domainPathname = domainPathname;
      this.pathname = domainPathname;
    } else this.pathname = pathname;
    this.timeStart = performance.now();
    this.clientAddress = options?.clientAddress;
    this.locals = options?.locals ?? {};
    this.url = url;
    this.cookies = new AstroCookies(request, this.logger);
    if (manifest2.allowedDomains && manifest2.allowedDomains.length > 0 && !this.routeData?.prerender) this.#applyForwardedHeaders();
    if (!Reflect.get(this.request, originPathnameSymbol)) setOriginPathname(this.request, this.pathname, manifest2.trailingSlash, manifest2.buildFormat);
    this.#resolveRouteData();
  }
  /**
  * Triggers a rewrite. Delegates to the rewrites handler module.
  */
  rewrite(payload) {
    return executeRewrite(this, payload);
  }
  /**
  * Creates the SSR result for the current page render.
  */
  async createResult(mod, ctx) {
    const manifest2 = this.manifest;
    const env3 = getEnvironment(manifest2);
    const { clientDirectives, inlinedScripts, compressHTML } = manifest2;
    const renderers2 = env3.getRenderers(manifest2);
    const resolve = (specifier) => env3.resolve(manifest2, specifier);
    const routeData = this.routeData;
    const { links, scripts, styles } = await env3.headElements(manifest2, routeData);
    const extraStyleHashes = [];
    const extraScriptHashes = [];
    const shouldInjectCspMetaTags = this.shouldInjectCspMetaTags ?? manifest2.shouldInjectCspMetaTags;
    const cspAlgorithm = manifest2.csp?.algorithm ?? "SHA-256";
    if (shouldInjectCspMetaTags) {
      for (const style of styles) {
        if (!isInlineCspHeadContent(style)) continue;
        extraStyleHashes.push(await generateCspDigest(style.children, cspAlgorithm));
      }
      for (const script of scripts) {
        if (!isInlineCspHeadContent(script)) continue;
        extraScriptHashes.push(await generateCspDigest(script.children, cspAlgorithm));
      }
      for (const renderer of renderers2) {
        const hydrationScript = renderer.ssr.renderHydrationScript?.();
        if (!hydrationScript) continue;
        for (const [, content] of hydrationScript.matchAll(INLINE_SCRIPT_RE)) if (content) extraScriptHashes.push(await generateCspDigest(content, cspAlgorithm));
      }
    }
    const componentMetadata = await env3.componentMetadata(manifest2, routeData) ?? manifest2.componentMetadata;
    const headers = new Headers({ "Content-Type": "text/html" });
    const partial = typeof this.partial === "boolean" ? this.partial : Boolean(mod.partial);
    const actionResult = hasActionPayload(this.locals) ? deserializeActionResult(this.locals._actionPayload.actionResult) : void 0;
    const status = this.status;
    const response = {
      status: actionResult?.error ? actionResult?.error.status : status,
      statusText: actionResult?.error ? actionResult?.error.type : "OK",
      get headers() {
        return headers;
      },
      set headers(_) {
        throw new AstroError(AstroResponseHeadersReassigned);
      }
    };
    const state = this;
    const result = {
      base: manifest2.base,
      serverIslandRoutePrefix: manifest2.serverIslandRoutePrefix,
      userAssetsBase: manifest2.userAssetsBase,
      cancelled: false,
      clientDirectives,
      inlinedScripts,
      componentMetadata,
      compressHTML,
      cookies: this.cookies,
      createAstro: (props, slots) => state.createAstro(result, props, slots, ctx),
      links,
      params: this.params,
      partial,
      pathname: this.pathname,
      logger: env3.logsStreamErrors ? astroToRuntimeLogger(this.logger) : void 0,
      renderers: renderers2,
      resolve,
      response,
      request: this.request,
      scripts,
      styles,
      actionResult,
      async getServerIslandNameMap() {
        return (await getServerIslands(manifest2)).serverIslandNameMap ?? /* @__PURE__ */ new Map();
      },
      key: manifest2.key,
      trailingSlash: manifest2.trailingSlash,
      _metadata: {
        hasHydrationScript: false,
        rendererSpecificHydrationScripts: /* @__PURE__ */ new Set(),
        hasRenderedHead: false,
        renderedScripts: /* @__PURE__ */ new Set(),
        hasDirectives: /* @__PURE__ */ new Set(),
        hasRenderedServerIslandRuntime: false,
        headInTree: false,
        extraHead: [],
        extraStyleHashes,
        extraScriptHashes,
        propagators: /* @__PURE__ */ new Set(),
        routeHasPropagation: false,
        pendingSlotEvaluations: [],
        templateDepth: 0
      },
      cspDestination: manifest2.csp?.cspDestination ?? (routeData.prerender ? "meta" : "header"),
      shouldInjectCspMetaTags,
      cspAlgorithm,
      directives: manifest2.csp?.directives ? [...manifest2.csp.directives] : [],
      scriptHashes: manifest2.csp?.scriptHashes ? [...manifest2.csp.scriptHashes] : [],
      scriptResources: manifest2.csp?.scriptResources ? [...manifest2.csp.scriptResources] : [],
      styleHashes: manifest2.csp?.styleHashes ? [...manifest2.csp.styleHashes] : [],
      styleResources: manifest2.csp?.styleResources ? [...manifest2.csp.styleResources] : [],
      isStrictDynamic: manifest2.csp?.isStrictDynamic ?? false,
      scriptDirective: {
        resources: manifest2.csp?.scriptDirective ? [...manifest2.csp.scriptDirective.resources] : [],
        hashes: manifest2.csp?.scriptDirective ? [...manifest2.csp.scriptDirective.hashes] : [],
        strictDynamic: manifest2.csp?.scriptDirective?.strictDynamic ?? false
      },
      styleDirective: {
        resources: manifest2.csp?.styleDirective ? [...manifest2.csp.styleDirective.resources] : [],
        hashes: manifest2.csp?.styleDirective ? [...manifest2.csp.styleDirective.hashes] : []
      },
      speculationRulesContent: manifest2.csp?.speculationRulesContent,
      importMapContent: manifest2.csp?.importMapContent,
      internalFetchHeaders: manifest2.internalFetchHeaders
    };
    for (const operation of this.#pendingCspOperations) operation(result);
    this.result = result;
    return result;
  }
  /**
  * Creates the Astro global object for a component render.
  */
  createAstro(result, props, slotValues, apiContext) {
    let astroPagePartial;
    if (this.isRewriting) this.#astroPagePartial = this.createAstroPagePartial(result, apiContext);
    this.#astroPagePartial ??= this.createAstroPagePartial(result, apiContext);
    astroPagePartial = this.#astroPagePartial;
    const Astro = Object.create(astroPagePartial);
    Astro.props = props;
    Astro.self = null;
    Astro[slotValuesSymbol] = slotValues;
    return Astro;
  }
  /**
  * Creates the Astro page-level partial (prototype for Astro global).
  */
  createAstroPagePartial(result, apiContext) {
    const state = this;
    const { cookies, locals, params, logger, url } = this;
    const { response } = result;
    const redirect = (path, status = 302) => {
      if (state.request[responseSentSymbol$1]) throw new AstroError({ ...ResponseSentError });
      return new Response(null, {
        status,
        headers: { Location: path }
      });
    };
    const rewrite = async (reroutePayload) => {
      return await state.rewrite(reroutePayload);
    };
    const callAction = createCallAction(apiContext);
    const partial = {
      generator: ASTRO_GENERATOR2,
      routePattern: this.routeData.route,
      isPrerendered: this.routeData.prerender,
      cookies,
      get slots() {
        const slotsByAstro = result._metadata.slotsByAstro ??= /* @__PURE__ */ new WeakMap();
        let slots = slotsByAstro.get(this);
        if (slots === void 0) {
          slots = new Slots(result, this[slotValuesSymbol] ?? null, logger);
          slotsByAstro.set(this, slots);
        }
        return slots;
      },
      get clientAddress() {
        return state.getClientAddress();
      },
      get currentLocale() {
        return state.computeCurrentLocale();
      },
      params,
      get preferredLocale() {
        return state.computePreferredLocale();
      },
      get preferredLocaleList() {
        return state.computePreferredLocaleList();
      },
      locals,
      redirect,
      rewrite,
      request: this.request,
      response,
      site: getSite(this.manifest),
      getActionResult: createGetActionResult(locals),
      get callAction() {
        return callAction;
      },
      url,
      get originPathname() {
        return getOriginPathname(state.request);
      },
      get csp() {
        return state.getCsp();
      },
      get logger() {
        return astroToRuntimeLogger(logger);
      }
    };
    this.defineProviderGetters(partial);
    return partial;
  }
  getClientAddress() {
    const { clientAddress } = this;
    const routeData = this.routeData;
    if (routeData.prerender) throw new AstroError({
      ...PrerenderClientAddressNotAvailable,
      message: PrerenderClientAddressNotAvailable.message(routeData.component)
    });
    if (clientAddress) return clientAddress;
    if (this.manifest.adapterName) throw new AstroError({
      ...ClientAddressNotAvailable,
      message: ClientAddressNotAvailable.message(this.manifest.adapterName)
    });
    throw new AstroError(StaticClientAddressNotAvailable);
  }
  getCookies() {
    return this.cookies;
  }
  getCsp() {
    const state = this;
    if (!this.manifest.csp) {
      if (getEnvironment(this.manifest).runtimeMode === "production") this.logger.warn("csp", `context.csp was used when rendering the route ${s.green(state.routeData.route)}, but CSP was not configured. For more information, see https://docs.astro.build/en/reference/configuration-reference/#securitycsp`);
      return;
    }
    const warnedFallback = /* @__PURE__ */ new Set();
    const warnFallback = (result, family, kind) => {
      if (kind === "default") return;
      const defaultResources = (family === "script" ? result.scriptDirective : result.styleDirective).resources.map(normalizeCspResourceEntry).filter((entry) => entry.kind === "default").map((entry) => entry.resource);
      if (defaultResources.length === 0) return;
      const key = `${family}:${kind}`;
      if (warnedFallback.has(key)) return;
      warnedFallback.add(key);
      const general = `${family}-src`;
      const specific = `${general}-${kind === "element" ? "elem" : "attr"}`;
      state.logger.warn("csp", `A resource was added to \`${specific}\`, but \`${general}\` also defines custom resources (${defaultResources.join(" ")}). Because \`${specific}\` overrides \`${general}\` for its scope (browsers do not fall back), those resources will not apply there. Add them to \`${specific}\` as well if needed.`);
    };
    const apply = (operation) => {
      if (state.result) operation(state.result);
      else state.#pendingCspOperations.push(operation);
    };
    return {
      insertDirective(payload) {
        apply((result) => {
          result.directives = pushDirective(result.directives, payload);
        });
      },
      insertScriptResource(payload) {
        apply((result) => {
          warnFallback(result, "script", normalizeCspResourceEntry(payload).kind);
          result.scriptDirective.resources.push(payload);
        });
      },
      insertStyleResource(payload) {
        apply((result) => {
          warnFallback(result, "style", normalizeCspResourceEntry(payload).kind);
          result.styleDirective.resources.push(payload);
        });
      },
      insertStyleHash(payload) {
        apply((result) => result.styleDirective.hashes.push(payload));
      },
      insertScriptHash(payload) {
        apply((result) => result.scriptDirective.hashes.push(payload));
      }
    };
  }
  computeCurrentLocale() {
    const { url, manifest: { i18n }, routeData } = this;
    if (!i18n || !routeData) return;
    const { defaultLocale, locales, strategy } = i18n;
    const fallbackTo = strategy === "pathname-prefix-other-locales" || strategy === "domains-prefix-other-locales" ? defaultLocale : void 0;
    if (this.#currentLocale) return this.#currentLocale;
    let computedLocale;
    if (isRouteServerIsland(routeData)) {
      let referer = this.request.headers.get("referer");
      if (referer) {
        if (URL.canParse(referer)) referer = new URL(referer).pathname;
        computedLocale = computeCurrentLocale(referer, locales, defaultLocale);
      }
    } else {
      let pathname = routeData.pathname;
      if (this.#domainPathname) pathname = this.pathname;
      else if (url && !routeData.pattern.test(url.pathname)) {
        for (const fallbackRoute of routeData.fallbackRoutes) if (fallbackRoute.pattern.test(url.pathname)) {
          pathname = fallbackRoute.pathname;
          break;
        }
      }
      pathname = pathname && !isRoute404or500(routeData) ? pathname : url.pathname ?? this.pathname;
      computedLocale = computeCurrentLocale(pathname, locales, defaultLocale);
      if (routeData.params.length > 0) {
        const localeFromParams = computeCurrentLocaleFromParams(this.params, locales);
        if (localeFromParams) computedLocale = localeFromParams;
      }
    }
    this.#currentLocale = computedLocale ?? fallbackTo;
    return this.#currentLocale;
  }
  computePreferredLocale() {
    const { manifest: { i18n }, request } = this;
    if (!i18n) return;
    return this.#preferredLocale ??= computePreferredLocale(request, i18n.locales);
  }
  computePreferredLocaleList() {
    const { manifest: { i18n }, request } = this;
    if (!i18n) return;
    return this.#preferredLocaleList ??= computePreferredLocaleList(request, i18n.locales);
  }
  /**
  * Lazily loads the route's component module. Returns the cached
  * instance if already loaded. The promise is cached so concurrent
  * callers share the same load.
  */
  async loadComponentInstance() {
    if (this.componentInstance) return this.componentInstance;
    if (this.#componentInstancePromise) return this.#componentInstancePromise;
    this.#componentInstancePromise = getEnvironment(this.manifest).getComponentByRoute(this.manifest, this.routeData).then((mod) => {
      this.componentInstance = mod;
      return mod;
    });
    return this.#componentInstancePromise;
  }
  /**
  * Registers a context provider under the given key. Handlers call
  * this to contribute values to the request context (e.g. sessions).
  * The `create` factory is called lazily on the first `resolve(key)`.
  */
  provide(key, provider) {
    (this.#providers ??= /* @__PURE__ */ new Map()).set(key, provider);
  }
  /**
  * Lazily resolves a provider registered under `key`. Calls
  * `provider.create()` on first access and caches the result.
  * Returns `undefined` if no provider was registered for the key.
  */
  resolve(key) {
    if (this.#providersResolvedValues?.has(key)) return this.#providersResolvedValues.get(key);
    const provider = this.#providers?.get(key);
    if (!provider) return void 0;
    const value = provider.create();
    (this.#providersResolvedValues ??= /* @__PURE__ */ new Map()).set(key, value);
    return value;
  }
  /**
  * Runs all registered `finalize` callbacks. Should be called after
  * the response is produced, typically in a `finally` block.
  *
  * Returns synchronously (no promise allocation) when nothing needs
  * finalizing — important for the hot path where sessions are not used.
  */
  finalizeAll() {
    if (!this.#providersResolvedValues || this.#providersResolvedValues.size === 0) return;
    let chain;
    for (const [key, provider] of this.#providers) if (provider.finalize && this.#providersResolvedValues.has(key)) {
      const result = provider.finalize(this.#providersResolvedValues.get(key));
      if (result) chain = chain ? chain.then(() => result) : result;
    }
    return chain;
  }
  /**
  * Adds lazy getters to `target` for each registered provider key.
  * Used by context creation (APIContext, Astro global) so that
  * provider values like `session` and `cache` appear as properties
  * without hard-coding the keys.
  *
  * Always defines a `session` getter (returning `undefined` when no
  * provider is registered) so `ctx.session` / `Astro.session` is a
  * present property regardless of whether the sessions handler was
  * included in the pipeline.
  */
  defineProviderGetters(target) {
    const state = this;
    if (this.#providers) for (const key of this.#providers.keys()) Object.defineProperty(target, key, {
      get: () => state.resolve(key),
      enumerable: true,
      configurable: true
    });
    if (!this.#providers?.has("session")) {
      let warned = false;
      Object.defineProperty(target, "session", {
        get() {
          if (!warned) {
            warned = true;
            state.logger.warn("session", "`Astro.session` was accessed but no session storage is configured. Either configure the storage manually or use an adapter that provides session storage. For more information, see https://docs.astro.build/en/guides/sessions/");
          }
        },
        enumerable: true,
        configurable: true
      });
    }
  }
  /**
  * Resolves the route to use for this request and stores it on
  * `this.routeData`. If the adapter (or the dev server) provided a
  * `routeData` via render options it's already set and this is a
  * no-op. Otherwise we use the app's synchronous route matcher and
  * fall back to a `404.astro` route so middleware can still run.
  *
  * Called eagerly from the constructor so individual handlers
  * (actions, pages, middleware, etc.) always see a resolved route
  * without the caller needing an extra setup step.
  *
  * Once routeData is known, finalizes `this.pathname`: in dev, if the
  * matched route has no `.html` extension, strip `.html` / `/index.html`
  * suffixes so the rendering pipeline sees the canonical pathname.
  */
  /**
  * Strip `.html` / `/index.html` suffixes from the pathname so the
  * rendering pipeline sees the canonical route path. Only applies to
  * page routes where `.html` is framework-injected. Endpoint routes
  * preserve `.html` because any such suffix is user-provided (e.g.
  * from `getStaticPaths` params). Skipped when the matched route
  * itself has an `.html` extension in its definition.
  */
  #stripHtmlExtension() {
    if (this.routeData && this.routeData.type === "page" && !routeHasHtmlExtension(this.routeData)) {
      const original = this.pathname;
      this.pathname = this.pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
      if (this.manifest.trailingSlash === "always" && this.pathname !== "" && !this.pathname.endsWith("/")) this.pathname += "/";
      if (this.pathname !== original && this.routeData.pattern.test(original) && !this.routeData.pattern.test(this.pathname)) this.pathname = original;
    }
  }
  #resolveRouteData() {
    if (this.routeData) {
      this.#stripHtmlExtension();
      return;
    }
    const matched = matchRoute(this.manifest, this.pathname);
    if (matched && matched.prerender && this.manifest.serverLike) {
      if (matched.params.length > 0) {
        const allMatches = matchAllRoutes(this.manifest, this.pathname);
        this.routeData = allMatches.find((r3) => !r3.prerender);
      } else this.routeData = void 0;
    } else this.routeData = matched;
    this.logger.debug("router", "Astro matched the following route for " + this.request.url);
    this.logger.debug("router", "RouteData:\n" + this.routeData);
    if (!this.routeData) {
      const custom404 = getCustom404Route(getRouteTable(this.manifest));
      if (custom404 && !custom404.prerender) this.routeData = custom404;
    }
    if (!this.routeData) {
      this.logger.debug("router", "Astro hasn't found routes that match " + this.request.url);
      this.logger.debug("router", "Here's the available routes:\n", getRouteTable(this.manifest));
      return;
    }
    this.#stripHtmlExtension();
  }
  /**
  * Strips the manifest's base from a normalized request pathname and prepends
  * a forward slash.
  *
  * Mirrors `BaseApp.removeBase`: the router matches against this stripped path
  * while middleware reads the un-stripped `context.url.pathname`, so both must
  * strip the base identically.
  */
  #computePathname(normalizedPathname) {
    return prependForwardSlash(stripRequestBase(normalizedPathname, this.manifest.base));
  }
  /**
  * Decodes and normalizes the public request pathname before deriving the
  * separate pathname used for route matching.
  */
  #normalizePathname(pathname) {
    try {
      pathname = validateAndDecodePathname(pathname);
    } catch {
      this.invalidEncoding = true;
    }
    return collapseDuplicateSlashes(pathname);
  }
  /**
  * Reads X-Forwarded-Proto, X-Forwarded-Host, and X-Forwarded-Port
  * from the request headers, validates them against the manifest's
  * `allowedDomains`, and updates `this.url` accordingly. Also resolves
  * `clientAddress` from X-Forwarded-For when the host is trusted.
  *
  * Only called when `allowedDomains` is configured — without it,
  * forwarded headers are never trusted.
  */
  #applyForwardedHeaders() {
    const headers = this.request.headers;
    const allowedDomains = this.manifest.allowedDomains;
    const validated = validateForwardedHeaders(getFirstForwardedValue$1(headers.get("x-forwarded-proto") ?? void 0), getFirstForwardedValue$1(headers.get("x-forwarded-host") ?? void 0), getFirstForwardedValue$1(headers.get("x-forwarded-port") ?? void 0), allowedDomains, {
      protocol: this.url.protocol.slice(0, -1),
      host: this.url.host
    });
    if (!validated.protocol && !validated.host && !validated.port) return;
    if (validated.protocol) this.url.protocol = validated.protocol + ":";
    if (validated.host) {
      const forwardedUrl = new URL(`${this.url.protocol}//${validated.host}`);
      this.url.hostname = forwardedUrl.hostname;
      this.url.port = forwardedUrl.port;
    }
    if (validated.port) this.url.port = validated.port;
    if (validated.host !== void 0 && !this.clientAddress) {
      const forwardedFor = getFirstForwardedValue$1(this.request.headers.get("x-forwarded-for") ?? void 0);
      if (forwardedFor) this.clientAddress = forwardedFor;
    }
    this.request = new Request(this.url, this.request);
  }
  /**
  * Returns the resolved `props` for this render, computing them lazily
  * from the route + component module on first access. If the
  * `initialProps` already carries user-supplied props (e.g. the
  * container API) those are used verbatim.
  */
  async getProps() {
    if (this.props !== null) return this.props;
    if (Object.keys(this.initialProps).length > 0) {
      this.props = this.initialProps;
      return this.props;
    }
    const mod = await this.loadComponentInstance();
    this.props = await getProps({
      mod,
      routeData: this.routeData,
      routeCache: getRouteCache(this.manifest),
      pathname: this.pathname,
      logger: this.logger,
      serverLike: this.manifest.serverLike,
      base: this.manifest.base,
      trailingSlash: this.manifest.trailingSlash
    });
    return this.props;
  }
  /**
  * Returns the `ActionAPIContext` for this render, creating it lazily.
  * Used by middleware, actions, and page dispatch.
  */
  getActionAPIContext() {
    if (this.actionApiContext !== null) return this.actionApiContext;
    const state = this;
    const ctx = {
      get cookies() {
        return state.cookies;
      },
      routePattern: this.routeData.route,
      isPrerendered: this.routeData.prerender,
      get clientAddress() {
        return state.getClientAddress();
      },
      get currentLocale() {
        return state.computeCurrentLocale();
      },
      generator: ASTRO_GENERATOR2,
      get locals() {
        return state.locals;
      },
      set locals(_) {
        throw new AstroError(LocalsReassigned);
      },
      params: this.params,
      get preferredLocale() {
        return state.computePreferredLocale();
      },
      get preferredLocaleList() {
        return state.computePreferredLocaleList();
      },
      request: this.request,
      site: getSite(this.manifest),
      url: this.url,
      get originPathname() {
        return getOriginPathname(state.request);
      },
      get csp() {
        return state.getCsp();
      },
      get logger() {
        return astroToRuntimeLogger(state.logger);
      }
    };
    this.defineProviderGetters(ctx);
    this.actionApiContext = ctx;
    return this.actionApiContext;
  }
  /**
  * Returns the `APIContext` for this render, creating it lazily from
  * the memoized props + action context.
  *
  * Called before `getProps()` has resolved, the context carries
  * `props: null` and is not memoized; the next call after `getProps()`
  * fills in `props` on the same object. Callers that read `props`
  * must await `getProps()` first.
  */
  getAPIContext() {
    if (this.apiContext !== null) return this.apiContext;
    const actionApiContext = this.getActionAPIContext();
    const state = this;
    const redirect = (path, status = 302) => new Response(null, {
      status,
      headers: { Location: path }
    });
    const rewrite = async (reroutePayload) => {
      return await state.rewrite(reroutePayload);
    };
    actionApiContext[fetchStateSymbol] = this;
    const apiContext = Object.assign(actionApiContext, {
      props: this.props,
      redirect,
      rewrite,
      getActionResult: createGetActionResult(actionApiContext.locals),
      callAction: createCallAction(actionApiContext)
    });
    if (this.props !== null) this.apiContext = apiContext;
    return apiContext;
  }
  /**
  * Invalidates the cached `APIContext` so the next `getAPIContext()`
  * call re-derives it from the (possibly mutated) state. Used
  * after an in-flight rewrite swaps the route / request / params.
  */
  invalidateContexts() {
    this.props = null;
    this.actionApiContext = null;
    this.apiContext = null;
  }
  /**
  * Drops the current SSR result and any queued CSP operations. Used when
  * a user-triggered rewrite re-runs middleware, so the second pass queues
  * its `context.csp` calls against the render of the new route.
  */
  resetRenderResult() {
    this.result = void 0;
    this.#pendingCspOperations = [];
  }
  resetResponseMetadata() {
    this.responseRouteType = void 0;
    this.skipErrorReroute = false;
  }
};
var FORBIDDEN_PATH_KEYS = /* @__PURE__ */ new Set([
  "__proto__",
  "constructor",
  "prototype"
]);
var NOOP_ACTIONS_MOD = { server: {} };
var actionsMemo = createAsyncManifestMemo(async (manifest2) => manifest2.actions ? await manifest2.actions() : NOOP_ACTIONS_MOD);
function getActions(manifest2) {
  return actionsMemo.get(manifest2);
}
async function getAction(manifest2, path) {
  const pathKeys = path.split(".").map((key) => decodeURIComponent(key));
  if (pathKeys.map(encodeActionPathKey).join(".") !== path) throw new AstroError({
    ...ActionNotFoundError,
    message: ActionNotFoundError.message(path)
  });
  let { server: server2 } = await getActions(manifest2);
  if (!server2 || !(typeof server2 === "object")) throw new TypeError(`Expected \`server\` export in actions file to be an object. Received ${typeof server2}.`);
  for (const key of pathKeys) {
    if (typeof server2 === "function") throw new AstroError({
      ...ActionNotFoundError,
      message: ActionNotFoundError.message(pathKeys.join("."))
    });
    if (FORBIDDEN_PATH_KEYS.has(key)) throw new AstroError({
      ...ActionNotFoundError,
      message: ActionNotFoundError.message(pathKeys.join("."))
    });
    if (!Object.hasOwn(server2, key)) throw new AstroError({
      ...ActionNotFoundError,
      message: ActionNotFoundError.message(pathKeys.join("."))
    });
    server2 = server2[key];
  }
  if (typeof server2 !== "function") throw new TypeError(`Expected handler for action ${pathKeys.join(".")} to be a function. Received ${typeof server2}.`);
  return server2;
}
function getActionContext(context2) {
  const callerInfo = getCallerInfo(context2);
  const actionResultAlreadySet = Boolean(context2.locals._actionPayload);
  let action = void 0;
  if (callerInfo && context2.request.method === "POST" && !actionResultAlreadySet) {
    const { manifest: manifest2 } = getFetchStateFromAPIContext(context2);
    const actionName = shouldAppendForwardSlash(manifest2.trailingSlash, manifest2.buildFormat) ? removeTrailingForwardSlash(callerInfo.name) : callerInfo.name;
    action = {
      calledFrom: callerInfo.from,
      name: actionName,
      handler: async () => {
        let baseAction;
        try {
          baseAction = await getAction(manifest2, actionName);
        } catch (error3) {
          if (error3 instanceof Error && "name" in error3 && typeof error3.name === "string" && error3.name === ActionNotFoundError.name) return {
            data: void 0,
            error: new ActionError({ code: "NOT_FOUND" })
          };
          if (error3 instanceof URIError) return {
            data: void 0,
            error: new ActionError({ code: "NOT_FOUND" })
          };
          throw error3;
        }
        const bodySizeLimit = manifest2.actionBodySizeLimit;
        let input;
        try {
          input = await parseRequestBody(context2.request, bodySizeLimit);
        } catch (e2) {
          if (e2 instanceof ActionError) return {
            data: void 0,
            error: e2
          };
          if (e2 instanceof TypeError) return {
            data: void 0,
            error: new ActionError({ code: "UNSUPPORTED_MEDIA_TYPE" })
          };
          if (e2 instanceof SyntaxError) return {
            data: void 0,
            error: new ActionError({
              code: "BAD_REQUEST",
              message: "Invalid JSON request body"
            })
          };
          throw e2;
        }
        const omitKeys = [
          "props",
          "getActionResult",
          "callAction",
          "redirect"
        ];
        const actionAPIContext = Object.create(Object.getPrototypeOf(context2), Object.fromEntries(Object.entries(Object.getOwnPropertyDescriptors(context2)).filter(([key]) => !omitKeys.includes(key))));
        Reflect.set(actionAPIContext, ACTION_API_CONTEXT_SYMBOL, true);
        return baseAction.bind(actionAPIContext)(input);
      }
    };
  }
  function setActionResult(actionName, actionResult) {
    context2.locals._actionPayload = {
      actionResult,
      actionName
    };
  }
  return {
    action,
    setActionResult,
    serializeActionResult,
    deserializeActionResult
  };
}
function getCallerInfo(ctx) {
  if (ctx.routePattern === "/_actions/[...path]") return {
    from: "rpc",
    name: new URL(ctx.request.url).pathname.replace(/^.*\/_actions\//, "")
  };
  const queryParam = ctx.url.searchParams.get(ACTION_QUERY_PARAMS.actionName);
  if (queryParam) return {
    from: "form",
    name: queryParam
  };
}
async function parseRequestBody(request, bodySizeLimit) {
  const contentType = request.headers.get("content-type");
  const contentLengthHeader = request.headers.get("content-length");
  const contentLength = contentLengthHeader ? Number.parseInt(contentLengthHeader, 10) : void 0;
  const hasContentLength = typeof contentLength === "number" && Number.isFinite(contentLength);
  if (!contentType) return void 0;
  if (hasContentLength && contentLength > bodySizeLimit) throw new ActionError({
    code: "CONTENT_TOO_LARGE",
    message: `Request body exceeds ${bodySizeLimit} bytes`
  });
  try {
    if (hasContentType(contentType, formContentTypes)) {
      if (!hasContentLength) {
        const body = await readBodyWithLimit(request.clone(), bodySizeLimit);
        return await new Request(request.url, {
          method: request.method,
          headers: request.headers,
          body: toArrayBuffer(body)
        }).formData();
      }
      return await request.clone().formData();
    }
    if (hasContentType(contentType, ["application/json"])) {
      if (contentLength === 0) return void 0;
      if (!hasContentLength) {
        const body = await readBodyWithLimit(request.clone(), bodySizeLimit);
        if (body.byteLength === 0) return void 0;
        return JSON.parse(new TextDecoder().decode(body));
      }
      return await request.clone().json();
    }
  } catch (e2) {
    if (e2 instanceof BodySizeLimitError) throw new ActionError({
      code: "CONTENT_TOO_LARGE",
      message: `Request body exceeds ${bodySizeLimit} bytes`
    });
    throw e2;
  }
  throw new TypeError("Unsupported content type");
}
var ACTION_API_CONTEXT_SYMBOL = /* @__PURE__ */ Symbol.for("astro.actionAPIContext");
var formContentTypes = ["application/x-www-form-urlencoded", "multipart/form-data"];
function hasContentType(contentType, expected) {
  const type = contentType.split(";")[0].toLowerCase();
  return expected.some((t2) => type === t2);
}
function serializeActionResult(res) {
  if (res.error) {
    if (Object.assign({
      "ASSETS_PREFIX": void 0,
      "BASE_URL": "/",
      "DEV": false,
      "MODE": "production",
      "PROD": true,
      "SITE": "https://sosaltoaraguaia.com.br",
      "SSR": true
    }, { _: "/opt/hatch-image/bin/npm" })?.DEV) actionResultErrorStack.set(res.error.stack);
    let body2;
    if (res.error instanceof ActionInputError) body2 = {
      type: res.error.type,
      issues: res.error.issues,
      fields: res.error.fields
    };
    else body2 = {
      ...res.error,
      message: res.error.message
    };
    return {
      type: "error",
      status: res.error.status,
      contentType: "application/json",
      body: JSON.stringify(body2)
    };
  }
  if (res.data === void 0) return {
    type: "empty",
    status: 204
  };
  let body;
  try {
    body = stringify(res.data, { URL: (value) => value instanceof URL && value.href });
  } catch (e2) {
    let hint = ActionsReturnedInvalidDataError.hint;
    if (res.data instanceof Response) hint = REDIRECT_STATUS_CODES.includes(res.data.status) ? "If you need to redirect when the action succeeds, trigger a redirect where the action is called. See the Actions guide for server and client redirect examples: https://docs.astro.build/en/guides/actions." : "If you need to return a Response object, try using a server endpoint instead. See https://docs.astro.build/en/guides/endpoints/#server-endpoints-api-routes";
    throw new AstroError({
      ...ActionsReturnedInvalidDataError,
      message: ActionsReturnedInvalidDataError.message(String(e2)),
      hint
    });
  }
  return {
    type: "data",
    status: 200,
    contentType: "application/json+devalue",
    body
  };
}
function toArrayBuffer(buffer2) {
  const copy = new Uint8Array(buffer2.byteLength);
  copy.set(buffer2);
  return copy.buffer;
}
function handleAction(apiContext, state) {
  markFeatureUsed(state.manifest, FetchFeatures.actions);
  const invalidEncodingResponse = rejectInvalidEncoding(state);
  if (invalidEncodingResponse) return Promise.resolve(invalidEncodingResponse);
  if (apiContext.isPrerendered) return;
  const { action, setActionResult } = getActionContext(apiContext);
  if (!action) return;
  if (state.manifest.checkOrigin && isForbiddenCrossOriginRequest(apiContext.request, apiContext.url, apiContext.isPrerendered)) return Promise.resolve(createCrossOriginForbiddenResponse(apiContext.request));
  return executeAction(action, setActionResult);
}
async function executeAction(action, setActionResult) {
  const serialized = serializeActionResult(await action.handler());
  if (action.calledFrom === "rpc") {
    if (serialized.type === "empty") return new Response(null, { status: serialized.status });
    return new Response(serialized.body, {
      status: serialized.status,
      headers: { "Content-Type": serialized.contentType }
    });
  }
  setActionResult(action.name, serialized);
}
function redirectTemplate({ status, absoluteLocation, relativeLocation, from }) {
  const delay = status === 302 ? 2 : 0;
  const rel = escape(String(relativeLocation));
  return `<!doctype html>
<title>Redirecting to: ${rel}</title>
<meta http-equiv="refresh" content="${delay};url=${rel}">
<meta name="robots" content="noindex">
<link rel="canonical" href="${escape(String(absoluteLocation))}">
<body>
	<a href="${rel}">Redirecting ${from ? `from <code>${escape(from)}</code> ` : ""}to <code>${rel}</code></a>
</body>`;
}
function handleTrailingSlash(state) {
  const invalidEncodingResponse = rejectInvalidEncoding(state);
  if (invalidEncodingResponse) return invalidEncodingResponse;
  const url = new URL(state.request.url);
  const redirect = redirectTrailingSlash(state.manifest.trailingSlash, url.pathname);
  if (redirect === url.pathname) return;
  const addCookieHeader = state.renderOptions.addCookieHeader;
  const status = state.request.method === "GET" ? 301 : 308;
  const location = redirect + url.search;
  const response = new Response(redirectTemplate({
    status,
    relativeLocation: location,
    absoluteLocation: location,
    from: state.request.url
  }), {
    status,
    headers: { location }
  });
  prepareResponse(response, { addCookieHeader });
  return response;
}
function redirectTrailingSlash(trailingSlash, pathname) {
  if (pathname === "/" || isInternalPath(pathname)) return pathname;
  const path = collapseDuplicateTrailingSlashes(pathname, trailingSlash !== "never");
  if (path !== pathname) return path;
  if (trailingSlash === "ignore") return pathname;
  if (trailingSlash === "always" && !hasFileExtension(pathname)) return appendForwardSlash(pathname);
  if (trailingSlash === "never") return removeTrailingForwardSlash(pathname);
  return pathname;
}
function handleNotFound(state) {
  const invalidEncodingResponse = rejectInvalidEncoding(state);
  if (invalidEncodingResponse) return Promise.resolve(invalidEncodingResponse);
  if (state.routeData) return;
  return renderErrorFromState(state, state.request, {
    ...state.renderOptions,
    status: 404,
    pathname: state.pathname
  });
}
function isExternalURL(url) {
  return url.startsWith("http://") || url.startsWith("https://") || url.startsWith("//");
}
function redirectIsExternal(redirect) {
  if (typeof redirect === "string") return isExternalURL(redirect);
  else return isExternalURL(redirect.destination);
}
function computeRedirectStatus(method, redirect, redirectRoute) {
  return redirectRoute && typeof redirect === "object" ? redirect.status : method === "GET" ? 301 : 308;
}
function resolveRedirectTarget(params, redirect, redirectRoute, trailingSlash) {
  if (typeof redirectRoute !== "undefined") return getRouteGenerator(redirectRoute.segments, trailingSlash)(params) || redirectRoute?.pathname || "/";
  else if (typeof redirect === "string") {
    if (redirectIsExternal(redirect)) return redirect;
    else {
      let target = redirect;
      for (const param of Object.keys(params)) {
        const paramValue = params[param];
        target = target.replace(`[${param}]`, () => paramValue).replace(`[...${param}]`, () => paramValue);
      }
      return target;
    }
  } else if (typeof redirect === "undefined") return "/";
  return redirect.destination;
}
async function renderRedirect(state) {
  markFeatureUsed(state.manifest, FetchFeatures.redirects);
  const { redirect, redirectRoute } = state.routeData;
  const status = computeRedirectStatus(state.request.method, redirect, redirectRoute);
  const headers = { location: encodeURI(resolveRedirectTarget(state.params, redirect, redirectRoute, state.manifest.trailingSlash)) };
  if (redirect && redirectIsExternal(redirect)) {
    if (typeof redirect === "string") return Response.redirect(redirect, status);
    else return Response.redirect(redirect.destination, status);
  }
  return new Response(null, {
    status,
    headers
  });
}
function redirectDelayFor(status) {
  return status === 302 ? 2 : 0;
}
async function renderRedirectPage(manifest2, request, props) {
  const route = getRouteTable(manifest2).routes.find((candidate) => isRoute3xx(candidate.route));
  if (!route) return;
  const state = new FetchState(manifest2, request);
  try {
    state.skipMiddleware = true;
    state.routeData = route;
    state.pathname = route.route;
    state.status = 200;
    state.componentInstance = await getEnvironment(manifest2).getComponentByRoute(manifest2, route);
    state.initialProps = { ...props };
    return await (await handleMiddleware(state, handlePages)).text();
  } catch (err) {
    state.logger.error("redirects", `Failed to render \`src/pages/3xx.astro\` for the redirect from \`${props.from}\` to \`${props.to}\`. Falling back to the built-in redirect page.
${err instanceof Error ? err.stack ?? err.message : String(err)}`);
    return;
  } finally {
    try {
      const finalize = state.finalizeAll();
      if (finalize) await finalize;
    } catch (err) {
      state.logger.error("redirects", `Failed to finalize the \`src/pages/3xx.astro\` render for the redirect from \`${props.from}\` to \`${props.to}\`.
${err instanceof Error ? err.stack ?? err.message : String(err)}`);
    }
  }
}
function logRequestFromState(state, payload) {
  if (state.logRequest) state.logRequest(payload);
  else getEnvironment(state.manifest).logRequest(state.manifest, payload);
}
function actionsAndPages(state, ctx) {
  if (!state.skipMiddleware) {
    const actionResult = handleAction(ctx, state);
    if (actionResult) return actionResult.then((response) => response ?? handlePages(state, ctx));
  }
  return handlePages(state, ctx);
}
async function withRedirectPageBody(state, response) {
  const status = response.status;
  if (status < 300 || status >= 400 || response.body !== null) return response;
  if (!getEnvironment(state.manifest).rendersRedirectPage()) return response;
  const to = response.headers.get("location");
  if (!to) return response;
  const html = await renderRedirectPage(state.manifest, state.request, {
    from: state.pathname,
    to,
    status,
    delay: redirectDelayFor(status)
  });
  if (html === void 0) return response;
  const headers = new Headers(response.headers);
  if (!headers.has("content-type")) headers.set("content-type", "text/html");
  return new Response(html, {
    status,
    statusText: response.statusText,
    headers
  });
}
async function handleRequest(state) {
  await getResolvedLogger(state.manifest);
  markFeatureUsed(state.manifest, ALL_FETCH_FEATURES);
  const invalidEncodingResponse = rejectInvalidEncoding(state);
  if (invalidEncodingResponse) return invalidEncodingResponse;
  const trailingSlashRedirect = handleTrailingSlash(state);
  if (trailingSlashRedirect) return trailingSlashRedirect;
  const notFoundResponse = handleNotFound(state);
  if (notFoundResponse) return notFoundResponse;
  return render(state);
}
async function render(state) {
  const routeData = state.routeData;
  const pathname = state.pathname;
  const request = state.request;
  const { addCookieHeader } = state.renderOptions;
  state.status = getDefaultStatusCode(state.manifest, routeData, pathname);
  let response;
  let finalizeError;
  try {
    const sessionP = state.manifest.sessionConfig ? provideSession(state) : void 0;
    const cacheP = provideCache(state);
    if (sessionP || cacheP) await Promise.all([sessionP, cacheP]);
    markFeatureUsed(state.manifest, FetchFeatures.sessions);
    if (routeData.type === "redirect") {
      const redirectResponse = await withRedirectPageBody(state, await renderRedirect(state));
      logRequestFromState(state, {
        pathname,
        method: request.method,
        statusCode: redirectResponse.status,
        isRewrite: false,
        timeStart: state.timeStart
      });
      prepareResponse(redirectResponse, { addCookieHeader });
      state.logger.flush();
      return redirectResponse;
    }
    const i18n = getI18n(state.manifest);
    if (!state.manifest.cacheProvider) {
      markFeatureUsed(state.manifest, FetchFeatures.cache);
      response = await handleMiddleware(state, actionsAndPages);
      if (i18n) response = await finalizeI18n(i18n, state, response);
    } else {
      const runPipeline = async () => {
        let res = await handleMiddleware(state, actionsAndPages);
        if (i18n) res = await finalizeI18n(i18n, state, res);
        return res;
      };
      response = await handleCache(state, runPipeline);
    }
    logRequestFromState(state, {
      pathname,
      method: request.method,
      statusCode: response.status,
      isRewrite: state.isRewriting,
      timeStart: state.timeStart
    });
  } catch (err) {
    state.logger.error(null, err.stack || err.message || String(err));
    return renderErrorFromState(state, request, {
      ...state.renderOptions,
      status: 500,
      error: err,
      pathname: state.pathname
    });
  } finally {
    try {
      const finalize = state.finalizeAll();
      if (finalize) await finalize;
    } catch (err) {
      finalizeError = err;
      state.logger.error(null, err.stack || err.message || String(err));
    }
  }
  if (finalizeError) return renderErrorFromState(state, request, {
    ...state.renderOptions,
    status: 500,
    error: finalizeError,
    pathname: state.pathname
  });
  if (REROUTABLE_STATUS_CODES.includes(response.status) && response.body === null && !state.skipErrorReroute) return renderErrorFromState(state, request, {
    ...state.renderOptions,
    response,
    status: response.status,
    error: response.status === 500 ? null : void 0,
    pathname: state.pathname
  });
  response = await withRedirectPageBody(state, response);
  prepareResponse(response, { addCookieHeader });
  state.logger.flush();
  return response;
}
var DefaultFetchHandler = class {
  #manifest;
  /**
  * `BaseApp` passes itself so states resolve that app's manifest ahead of
  * the ambient one; generated builds construct the handler with no
  * arguments and use the ambient manifest.
  */
  constructor(app2) {
    this.#manifest = app2?.manifest;
  }
  fetch = (request) => {
    const options = getRenderOptions(request);
    return handleRequest(new FetchState(this.#manifest ?? getAmbientManifest(), request, options));
  };
};
var _virtual_astro_fetchable_default = new DefaultFetchHandler();
function safeDecodePathname(manifest2, pathname) {
  try {
    return validateAndDecodePathname(pathname);
  } catch (e2) {
    new AstroIntegrationLogger(getLogger(manifest2).options, manifest2.adapterName).debug(e2.toString());
    try {
      return decodeURI(pathname);
    } catch {
      return pathname;
    }
  }
}
function matchRequest(manifest2, request, allowPrerenderedRoutes = false) {
  const url = new URL(request.url);
  if (manifest2.assets.has(url.pathname)) return void 0;
  let pathname = computePathnameFromDomain(request, url, manifest2.i18n, manifest2.base, manifest2.trailingSlash, manifest2.allowedDomains, getLogger(manifest2));
  if (!pathname) pathname = prependForwardSlash(stripRequestBase(url.pathname, manifest2.base));
  pathname = safeDecodePathname(manifest2, pathname);
  const routeData = matchRoute(manifest2, pathname);
  if (!routeData) return void 0;
  if (allowPrerenderedRoutes) return routeData;
  if (routeData.prerender) {
    if (routeData.params.length > 0) return matchAllRoutes(manifest2, pathname).find((r3) => !r3.prerender);
    return;
  }
  return routeData;
}
var BaseApp = class BaseApp2 {
  manifest;
  #adapterLogger;
  baseWithoutTrailingSlash;
  /**
  * The streaming flag passed to the constructor, surfaced through the
  * protected `resolveStreaming()` hook and fed into the internal
  * `FetchState` facade hooks on the fast path.
  */
  #streaming;
  /**
  * The handler that turns incoming `Request` objects into `Response`s.
  * Defaults to a `DefaultFetchHandler` pinned to this app and can be
  * overridden via `setFetchHandler` — typically by the bundled
  * entrypoint after importing `virtual:astro:fetchable`.
  */
  #fetchHandler;
  #errorHandler;
  /**
  * Whether a custom fetch handler (from `src/fetch.ts`) has been set
  * via `setFetchHandler`. When false, the `DefaultFetchHandler` is
  * in use and all features are implicitly active.
  */
  #hasCustomFetchHandler = false;
  /**
  * Whether the missing-feature check has already run. We only want
  * to warn once — after the first request in dev, or at build end.
  */
  #featureCheckDone = false;
  get logger() {
    return getLogger(this.manifest);
  }
  /**
  * Route data derived from the manifest, used for route matching. Reads and
  * writes go through the single per-manifest route table, so HMR updates are
  * visible to every consumer at once.
  */
  get manifestData() {
    return getRouteTable(this.manifest);
  }
  set manifestData(routesList) {
    updateRouteTable(this.manifest, routesList.routes);
  }
  get adapterLogger() {
    const currentOptions = this.logger.options;
    if (!this.#adapterLogger || this.#adapterLogger.options !== currentOptions) this.#adapterLogger = new AstroIntegrationLogger(currentOptions, this.manifest.adapterName);
    return this.#adapterLogger;
  }
  constructor(manifest2, streaming = true) {
    this.manifest = manifest2;
    this.baseWithoutTrailingSlash = removeTrailingForwardSlash(manifest2.base);
    this.#streaming = streaming;
    getRouteTable(manifest2);
    getLogger(manifest2);
    this.#fetchHandler = new DefaultFetchHandler(this);
    this.#errorHandler = this.createErrorHandler();
  }
  /**
  * Resolves the user-configured logger destination from the manifest and
  * returns the logger. Lazy and only resolves once; safe to call before
  * the first render (adapters use this to log startup messages through
  * the configured destination).
  */
  getLogger() {
    return getResolvedLogger(this.manifest);
  }
  /**
  * The streaming flag fed into the internal `FetchState` facade hooks on
  * the fast path. Returns the constructor flag by
  * default; `BuildApp` overrides this to return `undefined` so streaming
  * falls through to the environment default (`manifest.serverLike`).
  */
  resolveStreaming() {
    return this.#streaming;
  }
  /**
  * Override the fetch handler used to dispatch requests. Entrypoints
  * call this with the default export of `virtual:astro:fetchable` to
  * plug in a user-authored handler from `src/fetch.ts`.
  */
  setFetchHandler(handler) {
    this.#fetchHandler = handler;
    this.#hasCustomFetchHandler = !(handler instanceof DefaultFetchHandler);
  }
  /**
  * Returns the error handler used by this app. The default is a thin
  * bridge over the functional error API — strategy selection (production
  * default / dev / build) is environment-driven inside `renderErrorPage`.
  * External subclasses can override this to customize error rendering.
  */
  createErrorHandler() {
    return { renderError: (request, options) => renderErrorPage(this.manifest, request, options, this.resolveStreaming()) };
  }
  /**
  * Resets the cached adapter logger so it picks up a new logger instance.
  * Used by BuildApp when the logger is replaced via setOptions().
  */
  resetAdapterLogger() {
    this.#adapterLogger = void 0;
  }
  getAllowedDomains() {
    return this.manifest.allowedDomains;
  }
  matchesAllowedDomains(forwardedHost, protocol) {
    return BaseApp2.validateForwardedHost(forwardedHost, this.manifest.allowedDomains, protocol);
  }
  static validateForwardedHost(forwardedHost, allowedDomains, protocol) {
    return validateHost(forwardedHost, protocol || "https", allowedDomains) !== void 0;
  }
  set setManifestData(newManifestData) {
    updateRouteTable(this.manifest, newManifestData.routes);
  }
  removeBase(pathname) {
    return stripRequestBase(pathname, this.manifest.base);
  }
  /**
  * Fully decodes a pathname, falling back to a single decode and then the raw pathname
  * when validation fails. Adapter matching runs before `render()`, so it must not throw
  * for request input that render-time validation handles.
  */
  safeDecodePathname(pathname) {
    try {
      return validateAndDecodePathname(pathname);
    } catch (e2) {
      this.adapterLogger.debug(e2.toString());
      try {
        return decodeURI(pathname);
      } catch {
        return pathname;
      }
    }
  }
  /**
  * Extracts the base-stripped, decoded pathname from a request.
  * Used by adapters to compute the pathname for dev-mode route matching.
  */
  getPathnameFromRequest(request) {
    const url = new URL(request.url);
    const pathname = prependForwardSlash(this.removeBase(url.pathname));
    return this.safeDecodePathname(pathname);
  }
  /**
  * Given a `Request`, it returns the `RouteData` that matches its `pathname`. By default, prerendered
  * routes aren't returned, even if they are matched.
  *
  * When `allowPrerenderedRoutes` is `true`, the function returns matched prerendered routes too.
  * @param request
  * @param allowPrerenderedRoutes
  */
  match(request, allowPrerenderedRoutes = false) {
    return matchRequest(this.manifest, request, allowPrerenderedRoutes);
  }
  /**
  * A matching route function to use in the development server.
  * Contrary to the `.match` function, this function resolves props and params, returning the correct
  * route based on the priority, segments. It also returns the correct, resolved pathname.
  * @param pathname
  */
  devMatch(pathname) {
  }
  computePathnameFromDomain(request) {
    return computePathnameFromDomain(request, new URL(request.url), this.manifest.i18n, this.manifest.base, this.manifest.trailingSlash, this.manifest.allowedDomains, this.logger);
  }
  async render(request, { addCookieHeader = false, clientAddress = Reflect.get(request, clientAddressSymbol), locals, prerenderedErrorPageFetch = fetch, routeData, waitUntil } = {}) {
    await getResolvedLogger(this.manifest);
    if (routeData) {
      this.logger.debug("router", "The adapter " + this.manifest.adapterName + " provided a custom RouteData for ", request.url);
      this.logger.debug("router", "RouteData");
      this.logger.debug("router", routeData);
    }
    if (locals) {
      if (typeof locals !== "object") {
        const error3 = new AstroError(LocalsNotAnObject);
        this.logger.error(null, error3.stack);
        return this.renderError(request, {
          addCookieHeader,
          clientAddress,
          prerenderedErrorPageFetch,
          locals: void 0,
          routeData,
          waitUntil,
          status: 500,
          error: error3
        });
      }
    }
    if (!routeData) {
      const domainPathname = this.computePathnameFromDomain(request);
      if (domainPathname) routeData = matchRoute(this.manifest, this.safeDecodePathname(domainPathname));
    }
    const resolvedOptions = {
      addCookieHeader,
      clientAddress,
      prerenderedErrorPageFetch,
      locals,
      routeData,
      waitUntil
    };
    let response;
    if (this.#fetchHandler instanceof DefaultFetchHandler) response = await handleRequest(new FetchState(this.manifest, request, resolvedOptions, {
      streaming: this.resolveStreaming(),
      renderError: (req, opts) => this.renderError(req, opts),
      logRequest: (payload) => this.logThisRequest(payload)
    }));
    else {
      setRenderOptions(request, resolvedOptions);
      response = await this.#fetchHandler.fetch(request);
    }
    this.#warnMissingFeatures();
    if (response.headers.get("X-Astro-Error")) {
      response.headers.delete(ASTRO_ERROR_HEADER);
      return this.renderError(request, {
        addCookieHeader,
        clientAddress,
        prerenderedErrorPageFetch,
        locals,
        routeData,
        waitUntil,
        response,
        status: response.status,
        error: response.status === 500 ? null : void 0
      });
    }
    return response;
  }
  setCookieHeaders(response) {
    return getSetCookiesFromResponse(response);
  }
  /**
  * Reads all the cookies written by `Astro.cookie.set()` onto the passed response.
  * For example,
  * ```ts
  * for (const cookie_ of App.getSetCookieFromResponse(response)) {
  *     const cookie: string = cookie_
  * }
  * ```
  * @param response The response to read cookies from.
  * @returns An iterator that yields key-value pairs as equal-sign-separated strings.
  */
  static getSetCookieFromResponse = getSetCookiesFromResponse;
  /**
  * If it is a known error code, try sending the according page (e.g. 404.astro / 500.astro).
  * This also handles pre-rendered /404 or /500 routes.
  *
  * Delegates to the app's configured `ErrorHandler`. To customize behavior
  * for a specific environment, override `createErrorHandler()` rather than
  * this method.
  */
  async renderError(request, options) {
    return this.#errorHandler.renderError(request, options);
  }
  /**
  * One-shot check: after the first request with a custom `src/fetch.ts`,
  * compare `usedFeatures` against the manifest and warn about any
  * configured features the user's pipeline doesn't call.
  */
  #warnMissingFeatures() {
    if (this.#featureCheckDone || !this.#hasCustomFetchHandler) return;
    this.#featureCheckDone = true;
    const manifest2 = this.manifest;
    const missing = [];
    const used = getUsedFeatures(this.manifest);
    if (manifest2.routes.some((r3) => r3.routeData.type === "redirect") && !(used & FetchFeatures.redirects)) missing.push("redirects");
    if (manifest2.sessionConfig && !(used & FetchFeatures.sessions)) missing.push("sessions");
    if (manifest2.actions && !(used & FetchFeatures.actions)) missing.push("actions");
    if (manifest2.middleware && !(used & FetchFeatures.middleware)) missing.push("middleware");
    if (manifest2.i18n && manifest2.i18n.strategy !== "manual" && !(used & FetchFeatures.i18n)) missing.push("i18n");
    if (manifest2.cacheConfig && !(used & FetchFeatures.cache)) missing.push("cache");
    for (const feature of missing) this.logger.warn("router", `Your project uses ${feature}, but your custom src/fetch.ts does not call the ${feature}() handler. This feature will not work unless your fetch handler calls it.`);
  }
  getDefaultStatusCode(routeData, pathname) {
    return getDefaultStatusCode(this.manifest, routeData, pathname);
  }
  getManifest() {
    return this.manifest;
  }
  logThisRequest({ pathname, method, statusCode, isRewrite, timeStart }) {
    const timeEnd2 = performance.now();
    this.logRequest({
      pathname,
      method,
      statusCode,
      isRewrite,
      reqTime: timeEnd2 - timeStart
    });
  }
};
var App = class extends BaseApp {
  isDev() {
    return false;
  }
  logRequest(_options) {
  }
};
var createApp$1 = ({ streaming } = {}) => {
  const app2 = new App(manifest, streaming);
  app2.setFetchHandler(_virtual_astro_fetchable_default);
  return app2;
};
var createApp = createApp$1;
function getFirstForwardedValue(multiValueHeader) {
  return multiValueHeader?.toString()?.split(",").map((e2) => e2.trim())?.[0];
}
var IP_RE = /^[0-9a-fA-F.:]{1,45}$/;
function isValidIpAddress(value) {
  return IP_RE.test(value);
}
function getValidatedIpFromHeader(headerValue) {
  const raw = getFirstForwardedValue(headerValue);
  if (raw && isValidIpAddress(raw)) return raw;
}
function matchStaticAsset(manifest2, requestUrl, env3) {
  const { pathname } = new URL(requestUrl);
  if (manifest2.assets.has(pathname)) return env3.ASSETS.fetch(requestUrl.replace(/\.html$/, ""));
}
async function fallbackToAssets(requestUrl, env3) {
  const asset = await env3.ASSETS.fetch(requestUrl.replace(/index.html$/, "").replace(/\.html$/, ""));
  if (asset.status !== 404) return asset;
}
function createErrorPageFetch(env3) {
  return async (url) => {
    return env3.ASSETS.fetch(url.replace(/\.html$/, ""));
  };
}
function createLocals(ctx) {
  const locals = { cfContext: ctx };
  Object.defineProperty(locals, "runtime", {
    enumerable: false,
    value: {
      get env() {
        throw new Error(`Astro.locals.runtime.env has been removed in Astro v6. Use 'import { env } from "cloudflare:workers"' instead.`);
      },
      get cf() {
        throw new Error(`Astro.locals.runtime.cf has been removed in Astro v6. Use 'Astro.request.cf' instead.`);
      },
      get caches() {
        throw new Error(`Astro.locals.runtime.caches has been removed in Astro v6. Use the global 'caches' object instead.`);
      },
      get ctx() {
        throw new Error(`Astro.locals.runtime.ctx has been removed in Astro v6. Use 'Astro.locals.cfContext' instead.`);
      }
    }
  });
  return locals;
}
function getClientAddress(request) {
  return getValidatedIpFromHeader(request.headers.get("cf-connecting-ip"));
}
function injectSessionBinding(manifest2, env3) {
  if (env3["SESSION"]) {
    const sessionConfigOptions = manifest2.sessionConfig?.options ?? {};
    Object.assign(sessionConfigOptions, { binding: env3[sessionKVBindingName] });
  }
}
function applyCloudflareResponseHeaders(response, setCookieHeaders, cacheProviderEnabled) {
  const cookies = [...setCookieHeaders];
  const needsNoStoreDefault = cacheProviderEnabled && !response.headers.has("Cloudflare-CDN-Cache-Control");
  if (cookies.length > 0 || needsNoStoreDefault) {
    const applyHeaders = (target) => {
      for (const cookie of cookies) target.headers.append("Set-Cookie", cookie);
      if (needsNoStoreDefault) target.headers.set("Cloudflare-CDN-Cache-Control", "no-store");
    };
    try {
      applyHeaders(response);
    } catch {
      response = new Response(response.body, response);
      applyHeaders(response);
    }
  }
  return response;
}
var app = createApp();
async function handle(request, env3, context2) {
  injectSessionBinding(app.manifest, env3);
  const staticAsset = matchStaticAsset(app.manifest, request.url, env3);
  if (staticAsset) return staticAsset;
  let routeData = void 0;
  if (app.isDev()) {
    const result = await app.devMatch(app.getPathnameFromRequest(request));
    if (result) routeData = result.routeData;
  } else routeData = app.match(request);
  if (!routeData) {
    const asset = await fallbackToAssets(request.url, env3);
    if (asset) return asset;
  }
  const locals = createLocals(context2);
  const waitUntil = context2.waitUntil.bind(context2);
  const response = await app.render(request, {
    routeData,
    locals,
    waitUntil,
    prerenderedErrorPageFetch: createErrorPageFetch(env3),
    clientAddress: getClientAddress(request)
  });
  return applyCloudflareResponseHeaders(response, app.setCookieHeaders ? [...app.setCookieHeaders(response)] : [], false);
}
var worker_entry_default = { fetch: handle };
export {
  worker_entry_default as default
};
/**
* shortdash - https://github.com/bibig/node-shorthash
*
* @license
*
* (The MIT License)
*
* Copyright (c) 2013 Bibig <bibig@me.com>
*
* Permission is hereby granted, free of charge, to any person
* obtaining a copy of this software and associated documentation
* files (the "Software"), to deal in the Software without
* restriction, including without limitation the rights to use,
* copy, modify, merge, publish, distribute, sublicense, and/or sell
* copies of the Software, and to permit persons to whom the
* Software is furnished to do so, subject to the following
* conditions:
*
* The above copyright notice and this permission notice shall be
* included in all copies or substantial portions of the Software.
*
* THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
* EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
* OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
* NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
* HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
* WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
* FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
* OTHER DEALINGS IN THE SOFTWARE.
*/
