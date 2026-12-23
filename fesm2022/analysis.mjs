/**
 * @license Angular v22.4.0-next.2+sha-313f128
 * (c) 2010-2026 Google LLC. https://angular.dev/
 * License: MIT
 */

export { Counter, ErrorCode, FileUpdateType, NOOP_TRACER, SpanKind, resolveCompilationMode, verifyCompilerOptions } from './_types-chunk.mjs';

const MODULE_FORMATS = new Set(['ts', 'tsx', 'dts', 'js', 'jsx']);
function invalidModuleFormat(format) {
  if (format === undefined || format === null || MODULE_FORMATS.has(format)) {
    return null;
  }
  return `'format' must be one of ${[...MODULE_FORMATS].join(', ')}`;
}
function normalizeResolveResult(slot) {
  const id = slot['id'];
  if (typeof id !== 'string') {
    return "'id' must be a string";
  }
  const idKind = slot['idKind'];
  if (idKind !== 'path' && idKind !== 'virtual') {
    return "'idKind' must be 'path' or 'virtual'";
  }
  const external = slot['external'];
  if (external !== undefined && typeof external !== 'boolean') {
    return "'external' must be a boolean";
  }
  const code = slot['code'];
  if (code !== undefined && code !== null && typeof code !== 'string') {
    return "'code' must be a string";
  }
  const format = slot['format'];
  const formatErr = invalidModuleFormat(format);
  if (formatErr !== null) {
    return formatErr;
  }
  const normalized = {
    id,
    idKind
  };
  if (format !== undefined && format !== null) {
    normalized.format = format;
  }
  if (external !== undefined) {
    normalized.external = external;
  }
  if (code !== undefined && code !== null) {
    normalized.code = code;
  }
  return normalized;
}
function normalizeResourceResolveResult(slot) {
  const id = slot['id'];
  if (typeof id !== 'string') {
    return "'id' must be a string";
  }
  const idKind = slot['idKind'];
  if (idKind !== undefined && idKind !== null && idKind !== 'path' && idKind !== 'virtual') {
    return "'idKind' must be 'path' or 'virtual'";
  }
  const code = slot['code'];
  if (code !== undefined && code !== null && typeof code !== 'string') {
    return "'code' must be a string";
  }
  const normalized = {
    id
  };
  if (idKind !== undefined && idKind !== null) {
    normalized.idKind = idKind;
  }
  if (code !== undefined && code !== null) {
    normalized.code = code;
  }
  return normalized;
}
function normalizeLoadResult(slot) {
  const code = slot['code'];
  if (typeof code !== 'string') {
    return "'code' must be a string";
  }
  const format = slot['format'];
  const formatErr = invalidModuleFormat(format);
  if (formatErr !== null) {
    return formatErr;
  }
  const normalized = {
    code
  };
  if (format !== undefined && format !== null) {
    normalized.format = format;
  }
  return normalized;
}
function checkedHostSlot(slot, label, index, normalize) {
  if (slot === undefined || slot === null) {
    return null;
  }
  const invalid = reason => ({
    error: `AnalyzerHost.${label} returned an invalid result at index ${index}: ${reason}`
  });
  if (typeof slot !== 'object') {
    return invalid(`expected an object or null, got ${typeof slot}`);
  }
  const record = slot;
  const error = record['error'];
  if (error !== undefined) {
    return typeof error === 'string' ? {
      error
    } : invalid("'error' must be a string");
  }
  const normalized = normalize(record);
  return typeof normalized === 'string' ? invalid(normalized) : normalized;
}
async function settleHostSubBatch(requests, run, label, normalize) {
  if (requests.length === 0) {
    return [];
  }
  try {
    const results = await run(requests);
    if (!Array.isArray(results) || results.length !== requests.length) {
      const error = `AnalyzerHost.${label} returned ${Array.isArray(results) ? results.length : typeof results} results for ${requests.length} requests`;
      return requests.map(() => ({
        error
      }));
    }
    return results.map((slot, index) => checkedHostSlot(slot, label, index, normalize));
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    return requests.map(() => ({
      error
    }));
  }
}
async function resolveResourcesViaResolveFallback(host, requests) {
  if (requests.length === 0) {
    return [];
  }
  const isExplicit = url => url.startsWith('./') || url.startsWith('../') || url.startsWith('/');
  const toResourceResult = slot => {
    if (slot === null || 'error' in slot) {
      return slot;
    }
    const res = {
      id: slot.id,
      idKind: slot.idKind
    };
    if (slot.code !== undefined) {
      res.code = slot.code;
    }
    return res;
  };
  const firstReqs = requests.map(req => ({
    importer: req.containingFile,
    specifier: isExplicit(req.url) ? req.url : `./${req.url}`,
    kind: 'import',
    typeOnly: false
  }));
  const firstResults = await settleHostSubBatch(firstReqs, reqs => host.resolve(reqs), 'resolve', normalizeResolveResult);
  const out = firstResults.map(toResourceResult);
  const retryIndices = [];
  const retryReqs = [];
  for (let i = 0; i < requests.length; i++) {
    if (out[i] === null && !isExplicit(requests[i].url)) {
      retryIndices.push(i);
      retryReqs.push({
        importer: requests[i].containingFile,
        specifier: requests[i].url,
        kind: 'import',
        typeOnly: false
      });
    }
  }
  if (retryReqs.length > 0) {
    const retryResults = await settleHostSubBatch(retryReqs, reqs => host.resolve(reqs), 'resolve', normalizeResolveResult);
    for (let j = 0; j < retryIndices.length; j++) {
      out[retryIndices[j]] = toResourceResult(retryResults[j]);
    }
  }
  return out;
}
class WasmAnalyzer {
  inner;
  host;
  streams = new Map();
  metadataRequests = new Map();
  resourceRequests = new Map();
  pendingHostBatches = 0;
  microtaskScheduled = false;
  pumpTimer = null;
  closed = false;
  constructor(inner, options) {
    if (options?.host && !(inner.provideHostResults ?? inner.provide_host_results)) {
      throw new Error("WasmAnalyzer: 'host' requires an engine build with host request support, " + "but this build does not export 'provideHostResults'");
    }
    this.inner = inner;
    this.host = options?.host;
  }
  hasActivePumpWork() {
    if (this.metadataRequests.size > 0 || this.resourceRequests.size > 0) {
      return true;
    }
    for (const stream of this.streams.values()) {
      if (!stream.ended) {
        return true;
      }
    }
    return false;
  }
  clearPumpTimer() {
    if (this.pumpTimer !== null) {
      clearTimeout(this.pumpTimer);
      this.pumpTimer = null;
    }
  }
  schedulePump() {
    if (this.closed || this.microtaskScheduled) {
      return;
    }
    this.clearPumpTimer();
    this.microtaskScheduled = true;
    queueMicrotask(this.pumpLoop);
  }
  async fulfilHostBatch(batchId, resolveReqs, resolveResourceReqs, loadReqs) {
    const host = this.host;
    let resolveResults;
    let resolveResourceResults;
    let loadResults;
    if (!host) {
      const noHost = {
        error: 'No AnalyzerHost configured for hostRequests'
      };
      resolveResults = resolveReqs.map(() => noHost);
      resolveResourceResults = resolveResourceReqs.map(() => noHost);
      loadResults = loadReqs.map(() => noHost);
    } else {
      const resolveResourcePromise = host.resolveResource ? settleHostSubBatch(resolveResourceReqs, reqs => host.resolveResource(reqs), 'resolveResource', normalizeResourceResolveResult) : resolveResourcesViaResolveFallback(host, resolveResourceReqs);
      [resolveResults, resolveResourceResults, loadResults] = await Promise.all([settleHostSubBatch(resolveReqs, reqs => host.resolve(reqs), 'resolve', normalizeResolveResult), resolveResourcePromise, settleHostSubBatch(loadReqs, reqs => host.load(reqs), 'load', normalizeLoadResult)]);
    }
    this.pendingHostBatches--;
    if (this.closed) {
      return;
    }
    const payload = {
      resolve: resolveResults,
      load: loadResults
    };
    if (resolveResourceResults.length > 0) {
      payload['resolveResource'] = resolveResourceResults;
    }
    try {
      this.invoke(this.inner.provideHostResults ?? this.inner.provide_host_results, 'provideHostResults', batchId, JSON.stringify(payload));
    } catch (err) {
      const wrapped = err instanceof Error ? err : new Error(String(err));
      const abandoned = [...this.metadataRequests.keys(), ...this.resourceRequests.keys()];
      for (const pending of this.metadataRequests.values()) {
        pending.reject(wrapped);
      }
      this.metadataRequests.clear();
      for (const pending of this.resourceRequests.values()) {
        pending.reject(wrapped);
      }
      this.resourceRequests.clear();
      for (const [streamId, stream] of this.streams) {
        if (stream.ended) {
          continue;
        }
        abandoned.push(streamId);
        stream.ended = true;
        stream.closedInEngine = true;
        stream.error = wrapped;
        if (stream.nextResolve) {
          const resolve = stream.nextResolve;
          stream.nextResolve = null;
          resolve(null);
        }
      }
      this.abandonRequests(abandoned);
      return;
    }
    if (this.hasActivePumpWork()) {
      this.schedulePump();
    }
  }
  dispatchEvent(event) {
    if (event.event === 'hostRequests') {
      this.pendingHostBatches++;
      void this.fulfilHostBatch(event.id, event.resolve ?? [], event.resolveResource ?? [], event.load ?? []);
      return;
    }
    if (event.event === 'metadataResult') {
      const pending = this.metadataRequests.get(event.id);
      if (pending) {
        this.metadataRequests.delete(event.id);
        if (event.error !== undefined) {
          pending.reject(new Error(event.error));
        } else {
          pending.resolve(event.data ?? null);
        }
      }
      return;
    }
    if (event.event === 'resourceResult') {
      const pending = this.resourceRequests.get(event.id);
      if (pending) {
        this.resourceRequests.delete(event.id);
        if (event.error !== undefined) {
          pending.reject(new Error(event.error));
        } else {
          pending.resolve(event.data ?? null);
        }
      }
      return;
    }
    const stream = this.streams.get(event.id);
    if (!stream) {
      return;
    }
    if (event.event === 'analysisResult' && event.data != null) {
      stream.queue.push(event.data);
    } else if (event.event === 'analysisComplete') {
      stream.ended = true;
      stream.queue.push(null);
    } else if (event.event === 'analysisError' && event.error !== undefined) {
      stream.ended = true;
      stream.error = new Error(event.error);
    }
    if (stream.nextResolve) {
      const resolve = stream.nextResolve;
      stream.nextResolve = null;
      resolve(null);
    }
  }
  pumpLoop = () => {
    this.microtaskScheduled = false;
    this.clearPumpTimer();
    if (this.closed || !this.hasActivePumpWork()) {
      return;
    }
    const start = Date.now();
    let idleCount = 0;
    let stalledOnHost = false;
    while (this.hasActivePumpWork() && Date.now() - start < 15) {
      const eventStr = this.inner.pump();
      if (!eventStr) {
        if (this.pendingHostBatches > 0) {
          stalledOnHost = true;
          break;
        }
        idleCount++;
        if (idleCount > 1000) {
          break;
        }
        continue;
      }
      idleCount = 0;
      try {
        const event = JSON.parse(eventStr);
        this.dispatchEvent(event);
      } catch (e) {
        console.error('Failed to parse WASM pump event', e);
      }
    }
    if (this.hasActivePumpWork() && !stalledOnHost && !this.microtaskScheduled) {
      this.pumpTimer = setTimeout(this.pumpLoop, 0);
    }
  };
  analyze() {
    return this.consumeStream(() => this.invoke(this.inner.analyze, 'analyze'));
  }
  analyzeOptimized() {
    return this.consumeStream(() => this.invoke(this.inner.analyze_optimized ?? this.inner.analyzeOptimized, 'analyzeOptimized'));
  }
  analyzeDelta() {
    return this.consumeStream(() => this.invoke(this.inner.analyze_delta ?? this.inner.analyzeDelta, 'analyzeDelta'));
  }
  analyzeOptimizedDelta() {
    return this.consumeStream(() => this.invoke(this.inner.analyze_optimized_delta ?? this.inner.analyzeOptimizedDelta, 'analyzeOptimizedDelta'));
  }
  invoke(fn, name, ...args) {
    if (!fn) {
      throw new Error(`WasmInner does not support ${name}`);
    }
    try {
      return fn.apply(this.inner, args);
    } catch (e) {
      throw e instanceof Error ? e : new Error(String(e));
    }
  }
  async *consumeStream(start) {
    const id = start();
    const stream = {
      queue: [],
      nextResolve: null,
      ended: false
    };
    this.streams.set(id, stream);
    this.schedulePump();
    try {
      while (true) {
        if (stream.error) {
          throw stream.error;
        }
        const item = stream.queue.shift();
        if (item === undefined) {
          await new Promise(resolve => {
            stream.nextResolve = () => resolve();
          });
          continue;
        }
        if (item === null) {
          return;
        }
        yield item;
      }
    } finally {
      this.releaseStream(id);
    }
  }
  releaseStream(id) {
    const stream = this.streams.get(id);
    if (!stream) {
      return;
    }
    this.streams.delete(id);
    if (!stream.closedInEngine) {
      const close = this.inner.close_stream ?? this.inner.closeStream;
      close?.call(this.inner, id);
    }
    if (this.hasActivePumpWork()) {
      this.schedulePump();
    }
  }
  abandonRequests(ids) {
    const close = this.inner.close_stream ?? this.inner.closeStream;
    if (!close) {
      return;
    }
    try {
      for (const id of ids) {
        close.call(this.inner, id);
      }
    } catch {}
  }
  async getMetadataForFile(file) {
    const id = this.invoke(this.inner.requestMetadata ?? this.inner.request_metadata, 'requestMetadata', JSON.stringify(file));
    return new Promise((resolve, reject) => {
      this.metadataRequests.set(id, {
        resolve,
        reject
      });
      this.schedulePump();
    });
  }
  async updateFileContent(updates) {
    const res = this.invoke(this.inner.updateFileContent ?? this.inner.update_file_content, 'updateFileContent', JSON.stringify(updates));
    if (this.hasActivePumpWork()) {
      this.schedulePump();
    }
    return JSON.parse(res);
  }
  async invalidateFiles(updates) {
    const stringNames = ['Created', 'Deleted', 'Changed'];
    const mapped = updates.map(u => ({
      filePath: u.filePath,
      updateType: typeof u.updateType === 'number' ? stringNames[u.updateType] ?? u.updateType : u.updateType,
      ...(u.idKind !== undefined ? {
        idKind: u.idKind
      } : {})
    }));
    const res = this.invoke(this.inner.invalidateFiles ?? this.inner.invalidate_files, 'invalidateFiles', JSON.stringify(mapped));
    if (this.hasActivePumpWork()) {
      this.schedulePump();
    }
    return JSON.parse(res);
  }
  async setEntryPoints(entryPoints) {
    const res = this.invoke(this.inner.setEntryPoints ?? this.inner.set_entry_points, 'setEntryPoints', JSON.stringify(entryPoints));
    if (this.hasActivePumpWork()) {
      this.schedulePump();
    }
    return JSON.parse(res);
  }
  async clearResolutionCache() {
    const res = this.invoke(this.inner.clearResolutionCache ?? this.inner.clear_resolution_cache, 'clearResolutionCache');
    if (this.hasActivePumpWork()) {
      this.schedulePump();
    }
    return JSON.parse(res);
  }
  async getTsFileForTemplate(templatePath) {
    const arg = typeof templatePath === 'string' ? templatePath : JSON.stringify(templatePath);
    const res = this.invoke(this.inner.getTsFileForTemplate ?? this.inner.get_ts_file_for_template, 'getTsFileForTemplate', arg);
    return res ? JSON.parse(res) : null;
  }
  async getFileContent(filePath) {
    if (!this.host) {
      return this.invoke(this.inner.getFileContent ?? this.inner.get_file_content, 'getFileContent', filePath);
    }
    if (this.closed) {
      throw new Error('WasmAnalyzer closed');
    }
    const lookupFn = this.inner.lookupHostFileContent ?? this.inner.lookup_host_file_content;
    let id = filePath;
    let external = false;
    if (lookupFn) {
      const lookup = JSON.parse(this.invoke(lookupFn, 'lookupHostFileContent', filePath));
      if (lookup.code !== undefined) {
        return lookup.code;
      }
      id = lookup.id;
      external = lookup.external;
    }
    let results;
    try {
      results = await this.host.load([{
        id,
        kind: 'module',
        external
      }]);
    } catch (e) {
      throw e instanceof Error ? e : new Error(String(e));
    }
    if (!Array.isArray(results) || results.length !== 1) {
      throw new Error(`AnalyzerHost.load returned ${Array.isArray(results) ? results.length : typeof results} results for 1 request`);
    }
    const slot = checkedHostSlot(results[0], 'load', 0, normalizeLoadResult);
    if (slot === null) {
      throw new Error(`Module not found: ${id}`);
    }
    if ('error' in slot) {
      throw new Error(slot.error);
    }
    return slot.code;
  }
  async readResource(containingFile, url) {
    const requestResource = this.inner.requestResource ?? this.inner.request_resource;
    if (requestResource) {
      const id = this.invoke(requestResource, 'requestResource', containingFile, url);
      return new Promise((resolve, reject) => {
        this.resourceRequests.set(id, {
          resolve,
          reject
        });
        this.schedulePump();
      });
    }
    const res = this.invoke(this.inner.readResource ?? this.inner.read_resource, 'readResource', containingFile, url);
    return res ? JSON.parse(res) : null;
  }
  async canonicalPaths(paths) {
    const res = this.invoke(this.inner.canonicalPaths ?? this.inner.canonical_paths, 'canonicalPaths', JSON.stringify(paths));
    return JSON.parse(res);
  }
  getCompilerOptions() {
    const fn = this.inner.getCompilerOptions ?? this.inner.get_compiler_options;
    if (!fn) {
      return {};
    }
    const raw = fn.call(this.inner);
    return raw ? JSON.parse(raw) : {};
  }
  close() {
    this.closed = true;
    this.clearPumpTimer();
    const closeError = new Error('WasmAnalyzer closed');
    for (const pending of this.metadataRequests.values()) {
      pending.reject(closeError);
    }
    this.metadataRequests.clear();
    for (const pending of this.resourceRequests.values()) {
      pending.reject(closeError);
    }
    this.resourceRequests.clear();
    for (const stream of this.streams.values()) {
      stream.ended = true;
      stream.error = closeError;
      if (stream.nextResolve) {
        const resolve = stream.nextResolve;
        stream.nextResolve = null;
        resolve(null);
      }
    }
    this.streams.clear();
    try {
      this.inner.free();
    } catch {}
  }
}

const FORBIDDEN_HOST_OPTIONS = ['tsconfigPath', 'defaultHost', 'nodeModulesPathOverride', 'allowedSources'];
const WASM_MODULE_SPECIFIER = '../wasm/ng_analyze_wasm_host_only.js';
function validateOptions(options) {
  if (!options?.host) {
    throw new Error("createAnalyzer requires a 'host' AnalyzerHost");
  }
  const raw = options;
  for (const name of FORBIDDEN_HOST_OPTIONS) {
    if (raw[name] !== undefined) {
      throw new Error(`'host' cannot be combined with '${name}'`);
    }
  }
}
function createAnalyzerFromBinding(binding, options) {
  validateOptions(options);
  const Inner = binding?.WasmAnalyzer;
  if (typeof Inner !== 'function') {
    throw new Error(`'${WASM_MODULE_SPECIFIER}' does not export a 'WasmAnalyzer' constructor`);
  }
  const {
    host,
    ...engineOptions
  } = options;
  let inner;
  try {
    inner = new Inner(JSON.stringify(engineOptions), undefined, true);
  } catch (error) {
    throw error instanceof Error ? error : new Error(String(error));
  }
  try {
    return new WasmAnalyzer(inner, {
      host
    });
  } catch (error) {
    inner.free();
    throw error;
  }
}
async function createAnalyzer(options) {
  validateOptions(options);
  const {
    createRequire
  } = await import('node:module');
  const requireFromHere = createRequire(import.meta.url);
  const binding = requireFromHere(WASM_MODULE_SPECIFIER);
  return createAnalyzerFromBinding(binding, options);
}

export { createAnalyzer };
//# sourceMappingURL=analysis.mjs.map
