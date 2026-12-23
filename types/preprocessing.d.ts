/**
 * @license Angular v22.4.0-next.2+sha-eaf2a92
 * (c) 2010-2026 Google LLC. https://angular.dev/
 * License: MIT
 */

import { TypeCheckId, OutOfBandDiagnosticCategory, TmplAstNode, SchemaMetadata, TcbTypeCheckBlockMetadata, TcbComponentMetadata, TcbReferenceKey, ClassPropertyMapping, TcbInputMapping, BoundTarget, TcbDirectiveMetadata, TmplAstHostElement, TypeCheckingConfig, ParsedTemplate, IndexedComponent as IndexedComponent$1, ParseTemplateOptions } from '@angular/compiler';
import { ClassMetadata, HostPropertyMetadata, HostBindingMetadata, HostListenerMetadata, TypeParameterMetadata, ForeignImportMetadata } from './_analyzer-chunk.js';
import { DeclarationMetadata, ExtendedDiagnosticsOptions, NgpCompilerOptions, AnalysisResult, NgDiagnostic, IdKind, Tracer, IAnalyzer, CompilationMode, CompilationChunk, FileUpdate, FileInvalidation, ModuleRef, TemplateUsage } from './analysis.js';
import MagicString, { SourceMapOptions, SourceMap } from 'magic-string';

/**
 * Preprocessor-internal diagnostic code for failures reported by an `AnalyzerHost`
 * (per-slot `{error}`, rejected host batches, or missing required `ModuleFormat`).
 * Keep in sync with `HOST_ERROR_CODE` in `ng-analyze/src/types/error_code.rs`.
 */
declare const HOST_ERROR_CODE = 9900;
interface DiagnosticRelatedInformation {
    readonly message: string;
    readonly start: number;
    readonly end: number;
    readonly sourceFilePath?: string;
}
interface Diagnostic {
    readonly typeCheckId: TypeCheckId;
    readonly category: OutOfBandDiagnosticCategory;
    readonly code?: number;
    readonly message: string;
    readonly start: number;
    readonly end: number;
    readonly sourceFilePath?: string;
    readonly relatedInformation?: readonly DiagnosticRelatedInformation[];
}

interface TcbTargetInput {
    classMeta: ClassMetadata;
    className: string;
    template: string;
    templateNodes: TmplAstNode[];
    declarations: DeclarationMetadata[];
    ownDeclaration: DeclarationMetadata;
    hostProperties: HostPropertyMetadata[];
    hostBindings: HostBindingMetadata[];
    hostListeners: HostListenerMetadata[];
    isStandalone: boolean;
    preserveWhitespaces?: boolean;
    schemas: SchemaMetadata[];
    typeParameters: TypeParameterMetadata[] | null;
    pipeRegistry: Map<string, PipeMeta> | null;
    foreignImports?: ForeignImportMetadata[] | null;
}
interface PreparedTcbTarget {
    comp: TcbTargetInput;
    typeCheckId: TypeCheckId;
    tcbMeta: TcbTypeCheckBlockMetadata;
    targetMeta: TcbComponentMetadata;
    typeCtorInputs: Map<TcbReferenceKey, ClassPropertyMapping<TcbInputMapping>>;
}
interface PreparedTcbData {
    targets: PreparedTcbTarget[];
    boundTargetMap: Map<string, BoundTarget<TcbDirectiveMetadata>>;
    hostElementsMap: Map<string, TmplAstHostElement | null>;
    typeCheckIdMap: Map<string, TypeCheckId>;
    requiresInline: boolean;
}
interface TcbResult {
    code: string;
    imports?: string;
    tcbMap: Map<string, string>;
    templateSources: Record<string, TcbTemplateSource>;
    diagnostics: Diagnostic[];
    isInline: boolean;
}
/**
 * Which file the span comments (`/*start,end*\/`) of a type-check block's template bindings index
 * into, if not the component's source file, mirroring ngtsc's template source mappings. Spans are
 * always absolute offsets into the text the template was parsed from; host binding spans always
 * index into the component's own source file. Exactly one field is set:
 *
 * - `templateFile`: an external template (`external`); spans index into that file, as resolved by
 *   the analyzer.
 * - `templateExpression`: an inline template whose `template:` value is an expression rather than a
 *   string literal, e.g. a constant (possibly imported from another file) or a concatenation
 *   (`indirect`). Spans index into the resolved template string, which is not any one file, so a
 *   diagnostic is reported at this span (the `template:` expression) of the component's source file
 *   instead, as NGP's own template diagnostics are.
 *
 * TCBs of a string-literal inline template (`direct`), parsed straight out of the component's
 * source file, or of no template have no `TcbTemplateSource`; their spans index into the
 * component's source file.
 */
interface TcbTemplateSource {
    className?: string;
    templateFile?: string;
    templateUrlExpression?: {
        start: number;
        end: number;
    };
    templateExpression?: {
        start: number;
        end: number;
    };
}
interface PipeMeta {
    name: string;
    className: string;
    importPath?: string;
    filePath?: string;
    isExported?: boolean;
    hasNonExportedBounds?: boolean;
    isExplicitlyDeferred?: boolean;
    deferredBlocks?: string[];
}
interface NgpTypeCheckingConfig extends TypeCheckingConfig {
    typeCheckHostBindings?: boolean;
    usePoisonedData?: boolean;
    extendedDiagnostics?: ExtendedDiagnosticsOptions;
    disabledExtendedDiagnostics?: boolean;
}
declare function buildTypeCheckingConfig(options?: NgpCompilerOptions, enableTemplateTypeChecker?: boolean, usePoisonedData?: boolean): NgpTypeCheckingConfig;

interface ParsedComponentTemplate extends ParsedTemplate {
    /**
     * Nodes of the template parsed with whitespace, line endings, and leading trivia preserved,
     * for accurate source spans in type-checking, diagnostics, and indexing.
     */
    diagNodes: TmplAstNode[];
    /**
     * Start of the component class's name span, recorded when the template is cached in
     * `FileAnalysis.parsedTemplates`. Lets a template be found from a `DeclarationMetadata`, which
     * carries the class's name span but not the class span the cache is keyed by.
     */
    classNameStart?: number;
}
interface FileAnalysis {
    filePath: string;
    sourceContent?: string;
    boundFingerprint?: string;
    tcb?: string | null;
    parsedTemplates: Map<string, ParsedComponentTemplate>;
    preparedTcbData?: PreparedTcbData | null;
}
interface ChunkContext {
    remoteScopedClasses: Set<string>;
    metadataMap: Map<string, AnalysisResult>;
    /**
     * For each component in the chunk (keyed `filePath#ClassName`), the declarations its template
     * uses eagerly. Remote scoping emits exactly this set from the declaring NgModule's file, and
     * the NgModule is compiled in the same chunk — that is what remote scoping *means* — so the
     * set is computed once while detecting cycles rather than re-derived per module.
     */
    eagerlyUsedDeclarations: Map<string, DeclarationMetadata[]>;
    /**
     * Components (keyed `filePath#ClassName`) that failed partial-mode cycle checking (`NG3003`)
     * and therefore must not emit `ɵcmp`.
     */
    cyclicClasses?: Set<string>;
    /** Per-file cycle diagnostics produced while preparing this chunk in partial mode. */
    cycleDiagnostics?: Map<string, NgDiagnostic[]>;
}

interface ClassEntity {
    name: string;
    filePath: string;
}
interface TextSpan {
    start: number;
    end: number;
}
interface UrlMetadata {
    url: string;
    span: TextSpan;
    resolvedPath?: string;
}
interface IoMetadata {
    directiveProperty: string;
    bindingName: string;
}
interface IndexedComponent extends IndexedComponent$1<ClassEntity> {
    templateUrl?: UrlMetadata;
    styleUrls?: UrlMetadata[];
    inputs: IoMetadata[];
    outputs: IoMetadata[];
}

/**
 * Options for `ProcessedFile.generateSourceMap`, a subset of MagicString's.
 *
 * `source` names the processed file and defaults to its path. As MagicString does for `source`
 * and for the sources of a `Bundle`, when `file` is given every source path (including the
 * templates the compiled definitions map to) is made relative to the directory of `file`.
 * Virtual IDs are opaque rather than paths, so they are kept verbatim.
 */
type OutputSourceMapOptions = Pick<SourceMapOptions, 'file' | 'source' | 'includeContent'>;

/** Context describing a stylesheet passed to {@link TransformStylesheet}. */
type StylesheetTransformContext = {
    /** Inline stylesheet: `@Component({ styles: [...] })` or a template `<style>` block. */
    readonly origin: 'component' | 'template';
    /** Component file (or external template path/ID for a `<style>` in a `templateUrl`). */
    readonly containingFile: string;
    /** Owning `@Component` class name. */
    readonly className: string;
    /** 0-based index within the component's `styles` array or the template's `<style>` blocks. */
    readonly index: number;
} | {
    /** Stylesheet from `styleUrl`, `styleUrls`, or a template `<link rel="stylesheet">`. */
    readonly origin: 'external';
    /** Resolved stylesheet path or opaque resource ID. */
    readonly id: string;
    /** Whether `id` is a file system path (`'path'`) or a host-defined virtual ID (`'virtual'`). */
    readonly idKind: IdKind;
    /** File that declared the reference (component file for `styleUrl`, template for `<link>`). */
    readonly containingFile: string;
    /** Owning `@Component` class name. */
    readonly className: string;
};
/** Transformed stylesheet output returned by {@link TransformStylesheet}. */
interface StylesheetTransformResult {
    readonly code: string;
    /** Optional transitive dependency paths (e.g. Sass `@use` partials) for cache invalidation. */
    readonly dependencies?: readonly string[];
}
/**
 * Transforms a component stylesheet before Angular encapsulates and emits it.
 *
 * Returning `null` leaves `code` unchanged. To suppress a stylesheet (for example after reporting
 * a preprocessor error out of band), return `{code: ''}`.
 */
type TransformStylesheet = (code: string, context: StylesheetTransformContext) => StylesheetTransformResult | null | Promise<StylesheetTransformResult | null>;
interface ProcessedFile {
    /**
     * Edited view of the source file. Do not mutate in place: `HybridCompiler` caches and reuses
     * `ProcessedFile` instances across incremental builds.
     */
    magicString: MagicString;
    /**
     * Generates the source map of `magicString.toString()`. Unlike `magicString.generateMap()`,
     * it also maps the compiled definitions back to the template and class they came from.
     *
     * This maps the `.ng.ts` output to its inputs only; whatever compiles that output further
     * (TypeScript, a bundler) has to chain its own map through this one to reach the original
     * sources. TODO(ngp): `composeEmittedSourceMap` in `ngtsc/testing/src/ngp_test_driver.ts` does
     * that for the test harness and should move here once a build integration needs it.
     */
    generateSourceMap(options?: OutputSourceMapOptions): SourceMap;
    tcb?: TcbResult | null;
    diagnostics?: NgDiagnostic[];
    hmrUpdateModule?: string | null;
    referencedStyleFiles?: string[];
    referencedVirtualStyleFiles?: string[];
    /** Additional stylesheet dependency paths reported by `transformStylesheet`. */
    stylesheetDependencies?: string[];
    /** Whether any template `<link rel="stylesheet">` failed to resolve or load. */
    hasUnresolvedStyleLinks?: boolean;
}

/**
 * Decides which files an incremental build has to re-emit, mirroring ngtsc's
 * `IncrementalCompilation` and `SemanticDepGraphUpdater`.
 *
 * Files are compared against the state of the last build whose output was emitted (the
 * *baseline*), not against the previous build, so changes made while the program was broken are
 * still emitted once it is fixed. A file is re-emitted when:
 *
 * - it changed since the baseline, or one of its dependencies or resources did
 *   (ngtsc: logically changed files);
 * - its processed output differs from the baseline's, whatever caused that;
 * - it is a component whose template dependencies, or their public API, changed, or which
 *   entered or left remote scoping (`ComponentSymbol.isEmitAffected`);
 * - it declares an NgModule whose set of remotely scoped components, or their dependencies,
 *   changed (`NgModuleSymbol.isEmitAffected`);
 * - it has not been emitted since the baseline (ngtsc's `priorState.emitted`).
 */
declare class IncrementalEmitTracker {
    private readonly isDeclarationFile;
    /** Semantics of every file as last processed. */
    private readonly current;
    /** `current` as of the last successful emit; `null` until then, or after a full invalidation. */
    private baseline;
    /** Files whose output is up to date as of the baseline. */
    private readonly emitted;
    /** Source files and resources changed or deleted since the baseline. */
    private readonly changedSinceBaseline;
    /** Output fingerprints by `ProcessedFile`, so a reused output is not fingerprinted again. */
    private readonly outputFingerprints;
    constructor(isDeclarationFile?: (path: string) => boolean);
    /**
     * Records that `paths` changed or were deleted. A change is a change even when the content is
     * identical, as with ngtsc, which compares source file identity rather than content.
     */
    recordChanges(changed: Iterable<string>, deleted?: Iterable<string>): void;
    /** Drops the incremental emit baseline so all files are re-emitted on the next pass. */
    invalidateBaseline(): void;
    private recordChange;
    /**
     * Records the semantics of `result` as just processed, replacing what was recorded before.
     * `processed` is the file's output, or `undefined` if processing it failed.
     */
    recordFile(result: AnalysisResult, boundTargets: ReadonlyMap<string, BoundTarget<TcbDirectiveMetadata>> | undefined, remoteScopedClasses: ReadonlySet<string> | undefined, extraResources?: Iterable<string>, processed?: ProcessedFile): void;
    private outputFingerprintOf;
    /**
     * Returns whether `filePath` has to be emitted by the current build. Only meaningful once every
     * file of the build has been recorded with `recordFile`.
     */
    createEmitFilter(): (filePath: string) => boolean;
    /**
     * Records that the current build's output was emitted, `emittedFiles` being the files written,
     * which makes the current state the baseline of the next build.
     */
    recordSuccessfulEmit(emittedFiles: Iterable<string>): void;
    private determineFilesToReEmit;
}

interface HybridCompilerOptions {
    optimize?: boolean;
    compilationMode?: CompilationMode;
    tcbConfig?: NgpTypeCheckingConfig;
    optionDiagnostics?: NgDiagnostic[];
    templateParseOptions?: Partial<ParseTemplateOptions>;
    legacyOptionalChaining?: boolean;
    isClosureCompilerEnabled?: boolean;
    emitDeclarationOnly?: boolean;
    onlyExplicitDeferDependencyImports?: boolean;
    enableTemplateSourceLocations?: boolean;
    onlyPublishPublicTypingsForNgModules?: boolean;
    forbidOrphanComponents?: boolean;
    /**
     * Only validated against `forbidOrphanComponents`.
     * TODO(parity): ngtsc omits `ɵɵsetNgModuleScope` when this is `false`; we always emit it.
     */
    supportJitMode?: boolean;
    /** Default for components that don't set `preserveWhitespaces`. */
    preserveWhitespaces?: boolean;
    /** When `false`, `ɵsetClassMetadata` is omitted. */
    supportTestBed?: boolean;
    enableI18nLegacyMessageIdFormat?: boolean;
    i18nUseExternalIds?: boolean;
    /** Literal inline templates always normalize, whatever this is set to. */
    i18nNormalizeLineEndingsInICUs?: boolean;
    /** Legacy i18n whitespace preservation fallback for `preserveWhitespaces`. */
    i18nPreserveWhitespaceForLegacyExtraction?: boolean;
    /**
     * Whether HMR is enabled (`_enableHmr`): emits an HMR initializer after every component and
     * enables `emitHmrUpdateModule`. The analyzer must run with `enableHmr` as well.
     */
    enableHmr?: boolean;
    /**
     * Absolute project root used to compute the relative `filePath` emitted in `ɵsetClassDebugInfo`
     * and HMR component IDs.
     */
    rootDir?: string;
    /** If true, runs in compliance mode (emits trailing setClassMetadata to match Angular compiler goldens). */
    complianceMode?: boolean;
    workspaceName?: string;
    /**
     * Absolute root directories used to compute the shortest project-relative `filePath` for
     * `ɵsetClassDebugInfo` and HMR component IDs.
     */
    rootDirs?: string[];
    /**
     * Whether incremental compilation (delta analysis, cached TCB/ProcessedFile reuse across builds,
     * and incremental emit filtering) is enabled. Defaults to `true`.
     */
    incremental?: boolean;
    /**
     * Whether a file whose processing inputs are unchanged since it was last processed reuses that
     * output instead of being processed again.
     */
    reuseProcessedFiles?: boolean;
    /**
     * Processes a file even when its output could be reused, and throws if the reused output would
     * have differed.
     */
    verifyReusedProcessedFiles?: boolean;
    /**
     * Optional callback to transform each component stylesheet before encapsulation and emit.
     *
     * Called once per stylesheet, per component, every time the owning file is processed. Calls
     * for one file run concurrently and are not deduplicated, so callers that share stylesheets
     * across components should cache. A thrown or rejected error fails processing of the whole
     * file; to report a preprocessor error and still compile the component, return `{code: ''}`.
     * `dependencies` should use the same absolute paths (or virtual IDs) that are later passed to
     * `invalidateFiles`/`updateFileContent`.
     */
    transformStylesheet?: TransformStylesheet;
    /** Records perf spans and counters. Defaults to `NOOP_TRACER`. */
    tracer?: Tracer;
}

/** Options for {@link createHybridCompiler}. */
interface CreateHybridCompilerOptions {
    /**
     * Compiler options merged shallowly over those returned by `innerAnalyzer.getCompilerOptions()`
     * (keys with `undefined` values are ignored so they do not clear analyzer-provided values).
     * Useful both for overriding tsconfig settings and for host-only analyzers that do not read a
     * tsconfig.
     *
     * These only configure the `HybridCompiler`; the analyzer reads its own settings from its
     * tsconfig or `AnalyzerOptions`. Options that affect analysis must be given to the analyzer:
     *
     * - Read only by the analyzer, so they have no effect here: `strictStandalone`,
     *   `strictInjectionParameters`, `compileNonExportedClasses`, `generateExtraImportsInLocalMode`,
     *   `_angularCoreVersion` (`implicitStandalone`), and `_useHostForImportGeneration` /
     *   `_useHostForImportAndAliasGeneration` (`useHostForImportGeneration`).
     * - Read by both, so they must agree: `_enableHmr` (`enableHmr`), `_compilePoisonedComponents`
     *   (`usePoisonedData`), `_isAngularCoreCompilation` (`angularCoreCompilation`),
     *   `compilationMode` (`localCompilation` when `'local'` or `'experimental-local'`), and
     *   `emitDeclarationOnly` (`emitDeclarationOnly`; here it also requires
     *   `_experimentalAllowEmitDeclarationOnly: true`, whereas `AnalyzerOptions.emitDeclarationOnly`
     *   does not). `workspaceName` and `rootDirs` also matter to the analyzer when it uses
     *   host-style import generation (`workspaceName`, `importPrefixRoots`).
     *
     * The internal `externalRuntimeStyles` option is not supported and is ignored: stylesheets are
     * always inlined, and `transformStylesheet` must return CSS text.
     */
    compilerOptions?: NgpCompilerOptions;
    optimize?: boolean;
    rootDir?: string;
    enableTemplateTypeChecker?: boolean;
    incremental?: boolean;
    transformStylesheet?: TransformStylesheet;
    tracer?: Tracer;
}
/**
 * Creates a configured {@link HybridCompiler} using compiler options read from `innerAnalyzer`,
 * merged with any explicit `options.compilerOptions` overrides.
 */
declare function createHybridCompiler(innerAnalyzer: IAnalyzer, options?: CreateHybridCompilerOptions): HybridCompiler;
interface CompileOptions {
    readFile?: (filePath: string) => string | undefined;
}
declare class HybridCompiler {
    readonly analyzer: IAnalyzer;
    /** Bound targets and TCBs per file, keyed by `AnalysisResult.filePath`. */
    readonly fileCache: Map<string, FileAnalysis>;
    /** Decides which files an incremental build has to re-emit. */
    readonly incremental: IncrementalEmitTracker;
    readonly incrementalEnabled: boolean;
    /**
     * Persistent map of the latest `ProcessedFile` for every file in the program across incremental
     * builds, updated by `compile()`.
     */
    readonly currentProcessedFiles: Map<string, ProcessedFile>;
    /** Errors thrown while processing individual files in the latest `compile()`. */
    readonly currentProcessErrors: Map<string, string>;
    readonly optimize: boolean;
    readonly compilationMode: CompilationMode;
    readonly diagnosticsMap: Map<string, NgDiagnostic[]>;
    private readonly analysisDiagnosticsBySource;
    private readonly processedDiagnosticsBySource;
    readonly optionDiagnostics: NgDiagnostic[];
    tcbConfig: NgpTypeCheckingConfig;
    readonly templateParseOptions: Partial<ParseTemplateOptions>;
    readonly legacyOptionalChaining: boolean;
    readonly isClosureCompilerEnabled: boolean;
    readonly emitDeclarationOnly: boolean;
    readonly onlyExplicitDeferDependencyImports: boolean;
    readonly enableTemplateSourceLocations: boolean;
    readonly onlyPublishPublicTypingsForNgModules: boolean;
    readonly forbidOrphanComponents: boolean;
    readonly supportJitMode: boolean;
    readonly supportTestBed: boolean;
    readonly i18nUseExternalIds: boolean;
    readonly enableHmr: boolean;
    readonly rootDir?: string;
    readonly complianceMode: boolean;
    readonly workspaceName?: string;
    readonly rootDirs?: string[];
    readonly transformStylesheet?: TransformStylesheet;
    readonly tracer: Tracer;
    private readonly reuseProcessedFiles;
    private readonly verifyReusedProcessedFiles;
    private readonly processedFiles;
    private readonly pendingVerification;
    private readonly knownResources;
    private readonly knownVirtualFiles;
    /**
     * Resources read while processing each file whose invalidation must drop its cached output even
     * when unchanged on disk: template `<link>` stylesheets, plus (when `transformStylesheet` is set)
     * reported dependencies, external `templateUrl`s, and `styleUrls`.
     */
    private readonly processedResourceOwners;
    private readonly unresolvedTemplateStyleFiles;
    private readonly metadataByFile;
    private readonly knownFormats;
    private readonly lastChunkByFile;
    private readonly componentTemplateConsumers;
    private readonly ngContentSignatureByFile;
    private readonly jsDirtyFiles;
    private readonly pendingDeltaChunks;
    private readonly serializedObjects;
    private readonly ngContentSignatures;
    private hasCompiled;
    private pendingCompilation;
    constructor(analyzer: IAnalyzer, options?: HybridCompilerOptions);
    /**
     * Returns the collected per-file diagnostics. `diagnosticsMap` is keyed by completion order of
     * the parallel analysis chunks, which varies from run to run (and across transports), so the
     * result is sorted (file path, then span start) to keep consumers such as the `.ngdiag.json`
     * deterministic; the sort is stable, so a file's diagnostics sharing a span keep their
     * reporting order.
     *
     * Diagnostics anchored on `.d.ts` files are excluded unless `includeDeclarationFiles` is
     * `true` (see `targetsDeclarationFile`).
     *
     * Compiler option diagnostics (`this.optionDiagnostics`) are kept separate so per-file
     * diagnostic consumers do not mix option diagnostics into file diagnostics.
     */
    getDiagnostics(options?: {
        includeDeclarationFiles?: boolean;
    }): NgDiagnostic[];
    prepareChunk(chunk: CompilationChunk): Promise<ChunkContext>;
    private recordChunkDeclarationFiles;
    private recordChunkDiagnostics;
    /**
     * Replaces the diagnostics `source` contributed through `contributions` with `next`, leaving
     * every other file's diagnostics, and their order, untouched. Each file reports diagnostics at
     * two points (analysis, then processing) and a processed diagnostic may target another file
     * (e.g. an external template), so a re-run has to remove exactly what that run reported before.
     */
    private replaceDiagnostics;
    /** Drops every diagnostic `filePath` reported, e.g. once it has left the program. */
    private forgetDiagnosticsOf;
    /**
     * Evicts all cached state for a file that was deleted or left the program closure. Its known
     * format is kept, as the engine keeps it, until an update or result reports another:
     * `recordChanges` must still recognize a deleted declaration module whose ID has no `.d.ts`
     * suffix.
     */
    private evictRemovedFile;
    private recordMetadata;
    private readonly isDeclarationFile;
    private invalidateCachedFile;
    /** Drops the reusable output of each file in `owners` and marks it for re-emit. */
    private dropProcessedOutput;
    private recordComponentTemplateConsumers;
    private finalizePreparedChunk;
    init(): Promise<void>;
    /**
     * Resolves once every update queued so far has been applied, or has failed.
     *
     * This is a barrier for readers (the language service awaits it before each request), not a
     * report of how the updates went: a failed update's error goes to that update's caller, and
     * rethrowing it here would fail every later request for an error the requester can't act on.
     */
    ensureReady(): Promise<void>;
    updateFileContent(updates: FileUpdate[]): Promise<void>;
    invalidateFiles(updates: FileInvalidation[]): Promise<void>;
    /**
     * Replaces the compilation roots in the underlying analyzer and refreshes stale analyses on the
     * queued delta pass.
     */
    setEntryPoints(entryPoints: ModuleRef[]): Promise<void>;
    /**
     * Flushes cached module resolutions in the underlying analyzer and refreshes stale analyses on
     * the queued delta pass.
     */
    clearResolutionCache(): Promise<void>;
    /**
     * Applies file invalidations already executed on `this.analyzer` (e.g. when reusing a
     * `HybridCompiler` across persistent worker requests with `run()`).
     */
    applyInvalidations(updates: readonly FileInvalidation[], invalidatedTsFiles: readonly string[], canonicalPaths?: readonly string[]): void;
    private recordInvalidations;
    /**
     * Records host-reported changes for incremental emit and drops what deleted files reported.
     * Both are keyed by the paths results carry, so a change is recorded under `canonicalPaths`,
     * the analyzer's form of each update's path, when the engine provides it: hosts may report a
     * path through a symlink (macOS `/tmp`, Bazel output trees) that results never mention.
     */
    private recordCanonicalInvalidations;
    /**
     * Runs `applyUpdate` and the delta pass that follows it once every earlier update has
     * settled, so the analyzer sees updates one at a time and in call order.
     *
     * The returned promise rejects if this update fails. `pendingCompilation` itself never
     * rejects: a rejected link would skip every later update and make `ensureReady` throw for the
     * rest of the session.
     */
    private enqueueUpdate;
    private runUpdate;
    analyze(): AsyncIterable<CompilationChunk>;
    analyzeOptimized(): AsyncIterable<CompilationChunk>;
    private recordFullChunk;
    private fullAsync;
    private recordDeltaChunk;
    private drainJsDirtyChunks;
    analyzeDelta(): AsyncIterable<CompilationChunk>;
    analyzeOptimizedDelta(): AsyncIterable<CompilationChunk>;
    private deltaAsync;
    private beginCompilationPass;
    /**
     * Runs an initial or incremental delta compilation pass, preparing and processing only the
     * chunks affected since the previous build (or all chunks on the initial build / when
     * `incremental` is `false`), and returns the full map of current `ProcessedFile`s across the
     * program.
     */
    compile(options?: CompileOptions): Promise<ReadonlyMap<string, ProcessedFile>>;
    /**
     * Returns a predicate `(filePath: string) => boolean` for `ts.Program.emit` that decides whether
     * `filePath` must be emitted in the current build. When `incremental` is `false`, every file is
     * emitted.
     */
    createEmitFilter(): (filePath: string) => boolean;
    /** Records the source files whose `.js`/`.d.ts` outputs were emitted in the current build. */
    recordSuccessfulEmit(emittedFiles: Iterable<string>): void;
    /** Returns the latest cached `AnalysisResult` for `filePath`, or queries the analyzer if needed. */
    getCachedMetadata(filePath: string): Promise<AnalysisResult | null>;
    getTcbForFile(filePath: string): Promise<string | null>;
    private hasTcbCandidates;
    private prepareFileAnalysisForBinding;
    /**
     * Asynchronously ensures that the targets for the given file are bound.
     * This is used in sidecar/async mode to avoid blocking CPU tasks.
     */
    ensureBound(filePath: string): Promise<FileAnalysis>;
    /** Asynchronously binds template targets using a pre-fetched `AnalysisResult`. */
    ensureBoundWithMetadata(result: AnalysisResult, content?: string, knownMetadata?: ReadonlyMap<string, AnalysisResult>): Promise<FileAnalysis>;
    private computeBoundFingerprint;
    /** Generates and caches the Type Check Block (TCB) for `filePath` on demand. */
    private ensureTcb;
    getParsedTemplate(filePath: string, classKey: string): Promise<any | null>;
    getHostElement(filePath: string, classKey: string): Promise<any | null>;
    getTypeCheckIdMap(filePath: string): Promise<Map<string, string> | null>;
    getClassMetadata(file: ModuleRef): Promise<AnalysisResult | null>;
    /** `fileId` is the file's trace id from `Tracer.newFileId`, or 0 when untraced. */
    processFile(filePath: string, content: string, metadata?: AnalysisResult, chunkContext?: ChunkContext, fileId?: number): Promise<ProcessedFile>;
    private invalidateStaleFileAnalysis;
    /**
     * The output `filePath` can reuse instead of being processed, if any. In verification mode
     * there is none, but the would-be reused output is kept so `rememberProcessed` can compare it
     * with what processing actually produces.
     */
    private reusableOutput;
    /**
     * Maps the dependencies `transformStylesheet` reported to the analyzer's form of each path, so
     * they match the canonical paths updates are recorded under. Virtual IDs and anything else that
     * is not an absolute file path are kept as given: the engine would treat them as paths.
     */
    private canonicalStylesheetDependencies;
    /** Repeats what processing `filePath` does besides returning its output. */
    private adoptReused;
    private rememberProcessed;
    /**
     * Fingerprints everything processing `filePath` reads besides the compiler's own options, or
     * `null` when the output must not be reused:
     *
     * - `boundFingerprint`, which covers the file's content, `AnalysisResult` (including external
     *   templates/styles and resolved dependencies), `tcbConfig`, `templateParseOptions`, and the
     *   `<ng-content>` tags of the cross-file component templates read for `ngContentSelectors`;
     * - from the chunk: whether each of its components is remotely scoped, and for each of its
     *   NgModules, which components it remotely scopes with which dependencies.
     *
     * Stylesheets a template links (`<link rel="stylesheet">`) are read during processing and are
     * not fingerprinted; a change to a non-TS file that is no known resource drops every reusable
     * output instead (see `recordCanonicalInvalidations`).
     */
    private processingFingerprint;
    /**
     * What `resolveNgContentSelectors` reads off the cross-file component dependencies of
     * `component` (the `<ng-content>` tags of their templates, see `ngContentSignature`), or `null`
     * if one of them can't be read.
     */
    private dependencyTemplateInputs;
    private serializeCached;
    /** `ngContentSignature` of `component`'s template, computed once per metadata object. */
    private ngContentSignatureOf;
    /**
     * Records what `result` contributes to incremental re-emit decisions. Runs even when processing
     * throws (`processed` is `undefined` then), so the file's previous semantics never outlive it.
     */
    private recordForIncrementalEmit;
    private recordProcessedDiagnostics;
    emitHmrUpdateModule(filePath: string, className: string): Promise<string | null>;
    getBoundTarget(filePath: string, classKey: string): Promise<BoundTarget<TcbDirectiveMetadata> | null>;
    getIndexedComponents(): Promise<IndexedComponent[]>;
    getTsFileForTemplate(templatePath: ModuleRef): Promise<TemplateUsage | null>;
    getFileContent(filePath: string): Promise<string>;
}

export { HOST_ERROR_CODE, HybridCompiler, IncrementalEmitTracker, buildTypeCheckingConfig, createHybridCompiler };
export type { ChunkContext, CompileOptions, CreateHybridCompilerOptions, FileAnalysis, HybridCompilerOptions, NgpTypeCheckingConfig, OutputSourceMapOptions, ProcessedFile, StylesheetTransformContext, StylesheetTransformResult, TcbResult, TransformStylesheet };
