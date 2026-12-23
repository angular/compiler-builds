/**
 * @license Angular v22.4.0-next.2+sha-313f128
 * (c) 2010-2026 Google LLC. https://angular.dev/
 * License: MIT
 */

var ErrorCode;
(function (ErrorCode) {
  ErrorCode[ErrorCode["DECORATOR_ARG_NOT_LITERAL"] = -1001] = "DECORATOR_ARG_NOT_LITERAL";
  ErrorCode[ErrorCode["DECORATOR_ARITY_WRONG"] = 1002] = "DECORATOR_ARITY_WRONG";
  ErrorCode[ErrorCode["DECORATOR_NOT_CALLED"] = 1003] = "DECORATOR_NOT_CALLED";
  ErrorCode[ErrorCode["DECORATOR_UNEXPECTED"] = 1005] = "DECORATOR_UNEXPECTED";
  ErrorCode[ErrorCode["DECORATOR_COLLISION"] = 1006] = "DECORATOR_COLLISION";
  ErrorCode[ErrorCode["VALUE_HAS_WRONG_TYPE"] = 1010] = "VALUE_HAS_WRONG_TYPE";
  ErrorCode[ErrorCode["VALUE_NOT_LITERAL"] = 1011] = "VALUE_NOT_LITERAL";
  ErrorCode[ErrorCode["DUPLICATE_DECORATED_PROPERTIES"] = 1012] = "DUPLICATE_DECORATED_PROPERTIES";
  ErrorCode[ErrorCode["INITIALIZER_API_WITH_DISALLOWED_DECORATOR"] = 1050] = "INITIALIZER_API_WITH_DISALLOWED_DECORATOR";
  ErrorCode[ErrorCode["INITIALIZER_API_DECORATOR_METADATA_COLLISION"] = 1051] = "INITIALIZER_API_DECORATOR_METADATA_COLLISION";
  ErrorCode[ErrorCode["INITIALIZER_API_NO_REQUIRED_FUNCTION"] = 1052] = "INITIALIZER_API_NO_REQUIRED_FUNCTION";
  ErrorCode[ErrorCode["INITIALIZER_API_DISALLOWED_MEMBER_VISIBILITY"] = 1053] = "INITIALIZER_API_DISALLOWED_MEMBER_VISIBILITY";
  ErrorCode[ErrorCode["DUPLICATE_BINDING_NAME"] = 1054] = "DUPLICATE_BINDING_NAME";
  ErrorCode[ErrorCode["INCORRECTLY_DECLARED_ON_STATIC_MEMBER"] = 1100] = "INCORRECTLY_DECLARED_ON_STATIC_MEMBER";
  ErrorCode[ErrorCode["COMPONENT_MISSING_TEMPLATE"] = 2001] = "COMPONENT_MISSING_TEMPLATE";
  ErrorCode[ErrorCode["PIPE_MISSING_NAME"] = 2002] = "PIPE_MISSING_NAME";
  ErrorCode[ErrorCode["PARAM_MISSING_TOKEN"] = -2003] = "PARAM_MISSING_TOKEN";
  ErrorCode[ErrorCode["DIRECTIVE_MISSING_SELECTOR"] = 2004] = "DIRECTIVE_MISSING_SELECTOR";
  ErrorCode[ErrorCode["UNDECORATED_PROVIDER"] = 2005] = "UNDECORATED_PROVIDER";
  ErrorCode[ErrorCode["DIRECTIVE_INHERITS_UNDECORATED_CTOR"] = 2006] = "DIRECTIVE_INHERITS_UNDECORATED_CTOR";
  ErrorCode[ErrorCode["UNDECORATED_CLASS_USING_ANGULAR_FEATURES"] = 2007] = "UNDECORATED_CLASS_USING_ANGULAR_FEATURES";
  ErrorCode[ErrorCode["COMPONENT_RESOURCE_NOT_FOUND"] = 2008] = "COMPONENT_RESOURCE_NOT_FOUND";
  ErrorCode[ErrorCode["COMPONENT_INVALID_SHADOW_DOM_SELECTOR"] = -2009] = "COMPONENT_INVALID_SHADOW_DOM_SELECTOR";
  ErrorCode[ErrorCode["COMPONENT_NOT_STANDALONE"] = 2010] = "COMPONENT_NOT_STANDALONE";
  ErrorCode[ErrorCode["COMPONENT_IMPORT_NOT_STANDALONE"] = 2011] = "COMPONENT_IMPORT_NOT_STANDALONE";
  ErrorCode[ErrorCode["COMPONENT_UNKNOWN_IMPORT"] = 2012] = "COMPONENT_UNKNOWN_IMPORT";
  ErrorCode[ErrorCode["HOST_DIRECTIVE_INVALID"] = 2013] = "HOST_DIRECTIVE_INVALID";
  ErrorCode[ErrorCode["HOST_DIRECTIVE_NOT_STANDALONE"] = 2014] = "HOST_DIRECTIVE_NOT_STANDALONE";
  ErrorCode[ErrorCode["HOST_DIRECTIVE_COMPONENT"] = 2015] = "HOST_DIRECTIVE_COMPONENT";
  ErrorCode[ErrorCode["INJECTABLE_INHERITS_INVALID_CONSTRUCTOR"] = 2016] = "INJECTABLE_INHERITS_INVALID_CONSTRUCTOR";
  ErrorCode[ErrorCode["HOST_DIRECTIVE_UNDEFINED_BINDING"] = 2017] = "HOST_DIRECTIVE_UNDEFINED_BINDING";
  ErrorCode[ErrorCode["HOST_DIRECTIVE_CONFLICTING_ALIAS"] = 2018] = "HOST_DIRECTIVE_CONFLICTING_ALIAS";
  ErrorCode[ErrorCode["HOST_DIRECTIVE_MISSING_REQUIRED_BINDING"] = 2019] = "HOST_DIRECTIVE_MISSING_REQUIRED_BINDING";
  ErrorCode[ErrorCode["CONFLICTING_INPUT_TRANSFORM"] = 2020] = "CONFLICTING_INPUT_TRANSFORM";
  ErrorCode[ErrorCode["COMPONENT_INVALID_STYLE_URLS"] = 2021] = "COMPONENT_INVALID_STYLE_URLS";
  ErrorCode[ErrorCode["COMPONENT_UNKNOWN_DEFERRED_IMPORT"] = 2022] = "COMPONENT_UNKNOWN_DEFERRED_IMPORT";
  ErrorCode[ErrorCode["NON_STANDALONE_NOT_ALLOWED"] = 2023] = "NON_STANDALONE_NOT_ALLOWED";
  ErrorCode[ErrorCode["COMPONENT_ANIMATIONS_CONFLICT"] = 2027] = "COMPONENT_ANIMATIONS_CONFLICT";
  ErrorCode[ErrorCode["SERVICE_CONSTRUCTOR_DI"] = 2028] = "SERVICE_CONSTRUCTOR_DI";
  ErrorCode[ErrorCode["SYMBOL_NOT_EXPORTED"] = 3001] = "SYMBOL_NOT_EXPORTED";
  ErrorCode[ErrorCode["IMPORT_CYCLE_DETECTED"] = -3003] = "IMPORT_CYCLE_DETECTED";
  ErrorCode[ErrorCode["IMPORT_GENERATION_FAILURE"] = 3004] = "IMPORT_GENERATION_FAILURE";
  ErrorCode[ErrorCode["CONFIG_FLAT_MODULE_NO_INDEX"] = 4001] = "CONFIG_FLAT_MODULE_NO_INDEX";
  ErrorCode[ErrorCode["CONFIG_STRICT_TEMPLATES_IMPLIES_FULL_TEMPLATE_TYPECHECK"] = 4002] = "CONFIG_STRICT_TEMPLATES_IMPLIES_FULL_TEMPLATE_TYPECHECK";
  ErrorCode[ErrorCode["CONFIG_EXTENDED_DIAGNOSTICS_IMPLIES_STRICT_TEMPLATES"] = 4003] = "CONFIG_EXTENDED_DIAGNOSTICS_IMPLIES_STRICT_TEMPLATES";
  ErrorCode[ErrorCode["CONFIG_EXTENDED_DIAGNOSTICS_UNKNOWN_CATEGORY_LABEL"] = 4004] = "CONFIG_EXTENDED_DIAGNOSTICS_UNKNOWN_CATEGORY_LABEL";
  ErrorCode[ErrorCode["CONFIG_EXTENDED_DIAGNOSTICS_UNKNOWN_CHECK"] = 4005] = "CONFIG_EXTENDED_DIAGNOSTICS_UNKNOWN_CHECK";
  ErrorCode[ErrorCode["CONFIG_EMIT_DECLARATION_ONLY_UNSUPPORTED"] = 4006] = "CONFIG_EMIT_DECLARATION_ONLY_UNSUPPORTED";
  ErrorCode[ErrorCode["HOST_BINDING_PARSE_ERROR"] = 5001] = "HOST_BINDING_PARSE_ERROR";
  ErrorCode[ErrorCode["TEMPLATE_PARSE_ERROR"] = 5002] = "TEMPLATE_PARSE_ERROR";
  ErrorCode[ErrorCode["NGMODULE_INVALID_DECLARATION"] = 6001] = "NGMODULE_INVALID_DECLARATION";
  ErrorCode[ErrorCode["NGMODULE_INVALID_IMPORT"] = 6002] = "NGMODULE_INVALID_IMPORT";
  ErrorCode[ErrorCode["NGMODULE_INVALID_EXPORT"] = 6003] = "NGMODULE_INVALID_EXPORT";
  ErrorCode[ErrorCode["NGMODULE_INVALID_REEXPORT"] = 6004] = "NGMODULE_INVALID_REEXPORT";
  ErrorCode[ErrorCode["NGMODULE_MODULE_WITH_PROVIDERS_MISSING_GENERIC"] = 6005] = "NGMODULE_MODULE_WITH_PROVIDERS_MISSING_GENERIC";
  ErrorCode[ErrorCode["NGMODULE_REEXPORT_NAME_COLLISION"] = 6006] = "NGMODULE_REEXPORT_NAME_COLLISION";
  ErrorCode[ErrorCode["NGMODULE_DECLARATION_NOT_UNIQUE"] = 6007] = "NGMODULE_DECLARATION_NOT_UNIQUE";
  ErrorCode[ErrorCode["NGMODULE_DECLARATION_IS_STANDALONE"] = 6008] = "NGMODULE_DECLARATION_IS_STANDALONE";
  ErrorCode[ErrorCode["NGMODULE_BOOTSTRAP_IS_STANDALONE"] = 6009] = "NGMODULE_BOOTSTRAP_IS_STANDALONE";
  ErrorCode[ErrorCode["WARN_NGMODULE_ID_UNNECESSARY"] = -6100] = "WARN_NGMODULE_ID_UNNECESSARY";
  ErrorCode[ErrorCode["SCHEMA_INVALID_ELEMENT"] = -8001] = "SCHEMA_INVALID_ELEMENT";
  ErrorCode[ErrorCode["SCHEMA_INVALID_ATTRIBUTE"] = -8002] = "SCHEMA_INVALID_ATTRIBUTE";
  ErrorCode[ErrorCode["MISSING_REFERENCE_TARGET"] = -8003] = "MISSING_REFERENCE_TARGET";
  ErrorCode[ErrorCode["MISSING_PIPE"] = 8004] = "MISSING_PIPE";
  ErrorCode[ErrorCode["WRITE_TO_READ_ONLY_VARIABLE"] = 8005] = "WRITE_TO_READ_ONLY_VARIABLE";
  ErrorCode[ErrorCode["DUPLICATE_VARIABLE_DECLARATION"] = 8006] = "DUPLICATE_VARIABLE_DECLARATION";
  ErrorCode[ErrorCode["SPLIT_TWO_WAY_BINDING"] = 8007] = "SPLIT_TWO_WAY_BINDING";
  ErrorCode[ErrorCode["MISSING_REQUIRED_INPUTS"] = 8008] = "MISSING_REQUIRED_INPUTS";
  ErrorCode[ErrorCode["ILLEGAL_FOR_LOOP_TRACK_ACCESS"] = 8009] = "ILLEGAL_FOR_LOOP_TRACK_ACCESS";
  ErrorCode[ErrorCode["INACCESSIBLE_DEFERRED_TRIGGER_ELEMENT"] = 8010] = "INACCESSIBLE_DEFERRED_TRIGGER_ELEMENT";
  ErrorCode[ErrorCode["CONTROL_FLOW_PREVENTING_CONTENT_PROJECTION"] = -8011] = "CONTROL_FLOW_PREVENTING_CONTENT_PROJECTION";
  ErrorCode[ErrorCode["DEFERRED_PIPE_USED_EAGERLY"] = 8012] = "DEFERRED_PIPE_USED_EAGERLY";
  ErrorCode[ErrorCode["DEFERRED_DIRECTIVE_USED_EAGERLY"] = 8013] = "DEFERRED_DIRECTIVE_USED_EAGERLY";
  ErrorCode[ErrorCode["DEFERRED_DEPENDENCY_IMPORTED_EAGERLY"] = 8014] = "DEFERRED_DEPENDENCY_IMPORTED_EAGERLY";
  ErrorCode[ErrorCode["ILLEGAL_LET_WRITE"] = 8015] = "ILLEGAL_LET_WRITE";
  ErrorCode[ErrorCode["LET_USED_BEFORE_DEFINITION"] = 8016] = "LET_USED_BEFORE_DEFINITION";
  ErrorCode[ErrorCode["CONFLICTING_LET_DECLARATION"] = 8017] = "CONFLICTING_LET_DECLARATION";
  ErrorCode[ErrorCode["DEFER_IMPLICIT_TRIGGER_MISSING_PLACEHOLDER"] = 8019] = "DEFER_IMPLICIT_TRIGGER_MISSING_PLACEHOLDER";
  ErrorCode[ErrorCode["DEFER_IMPLICIT_TRIGGER_INVALID_PLACEHOLDER"] = 8020] = "DEFER_IMPLICIT_TRIGGER_INVALID_PLACEHOLDER";
  ErrorCode[ErrorCode["DEFER_TRIGGER_MISCONFIGURATION"] = 8021] = "DEFER_TRIGGER_MISCONFIGURATION";
  ErrorCode[ErrorCode["FORM_FIELD_UNSUPPORTED_BINDING"] = -8022] = "FORM_FIELD_UNSUPPORTED_BINDING";
  ErrorCode[ErrorCode["MULTIPLE_MATCHING_COMPONENTS"] = -8023] = "MULTIPLE_MATCHING_COMPONENTS";
  ErrorCode[ErrorCode["CONFLICTING_HOST_DIRECTIVE_BINDING"] = -8024] = "CONFLICTING_HOST_DIRECTIVE_BINDING";
  ErrorCode[ErrorCode["FOREIGN_COMPONENT_UNSUPPORTED_BINDING"] = 8025] = "FOREIGN_COMPONENT_UNSUPPORTED_BINDING";
  ErrorCode[ErrorCode["INVALID_CONTENT_PLACEMENT"] = 8026] = "INVALID_CONTENT_PLACEMENT";
  ErrorCode[ErrorCode["FOREIGN_COMPONENT_CONTENT_UNNECESSARY_FOR_CHILDREN"] = 8027] = "FOREIGN_COMPONENT_CONTENT_UNNECESSARY_FOR_CHILDREN";
  ErrorCode[ErrorCode["CONFLICTING_CONTENT_DECLARATION"] = 8028] = "CONFLICTING_CONTENT_DECLARATION";
  ErrorCode[ErrorCode["CONFLICTING_CONTENT_AND_PROPERTY"] = 8029] = "CONFLICTING_CONTENT_AND_PROPERTY";
  ErrorCode[ErrorCode["UNCLAIMED_EVENT_BINDING"] = 8030] = "UNCLAIMED_EVENT_BINDING";
  ErrorCode[ErrorCode["INVALID_BANANA_IN_BOX"] = 8101] = "INVALID_BANANA_IN_BOX";
  ErrorCode[ErrorCode["NULLISH_COALESCING_NOT_NULLABLE"] = 8102] = "NULLISH_COALESCING_NOT_NULLABLE";
  ErrorCode[ErrorCode["MISSING_CONTROL_FLOW_DIRECTIVE"] = 8103] = "MISSING_CONTROL_FLOW_DIRECTIVE";
  ErrorCode[ErrorCode["TEXT_ATTRIBUTE_NOT_BINDING"] = 8104] = "TEXT_ATTRIBUTE_NOT_BINDING";
  ErrorCode[ErrorCode["MISSING_NGFOROF_LET"] = 8105] = "MISSING_NGFOROF_LET";
  ErrorCode[ErrorCode["SUFFIX_NOT_SUPPORTED"] = 8106] = "SUFFIX_NOT_SUPPORTED";
  ErrorCode[ErrorCode["OPTIONAL_CHAIN_NOT_NULLABLE"] = 8107] = "OPTIONAL_CHAIN_NOT_NULLABLE";
  ErrorCode[ErrorCode["SKIP_HYDRATION_NOT_STATIC"] = 8108] = "SKIP_HYDRATION_NOT_STATIC";
  ErrorCode[ErrorCode["INTERPOLATED_SIGNAL_NOT_INVOKED"] = 8109] = "INTERPOLATED_SIGNAL_NOT_INVOKED";
  ErrorCode[ErrorCode["UNSUPPORTED_INITIALIZER_API_USAGE"] = 8110] = "UNSUPPORTED_INITIALIZER_API_USAGE";
  ErrorCode[ErrorCode["UNINVOKED_FUNCTION_IN_EVENT_BINDING"] = 8111] = "UNINVOKED_FUNCTION_IN_EVENT_BINDING";
  ErrorCode[ErrorCode["UNUSED_LET_DECLARATION"] = 8112] = "UNUSED_LET_DECLARATION";
  ErrorCode[ErrorCode["UNUSED_STANDALONE_IMPORTS"] = 8113] = "UNUSED_STANDALONE_IMPORTS";
  ErrorCode[ErrorCode["UNPARENTHESIZED_NULLISH_COALESCING"] = 8114] = "UNPARENTHESIZED_NULLISH_COALESCING";
  ErrorCode[ErrorCode["UNINVOKED_TRACK_FUNCTION"] = 8115] = "UNINVOKED_TRACK_FUNCTION";
  ErrorCode[ErrorCode["MISSING_STRUCTURAL_DIRECTIVE"] = 8116] = "MISSING_STRUCTURAL_DIRECTIVE";
  ErrorCode[ErrorCode["UNINVOKED_FUNCTION_IN_TEXT_INTERPOLATION"] = 8117] = "UNINVOKED_FUNCTION_IN_TEXT_INTERPOLATION";
  ErrorCode[ErrorCode["FORBIDDEN_REQUIRED_INITIALIZER_INVOCATION"] = 8118] = "FORBIDDEN_REQUIRED_INITIALIZER_INVOCATION";
  ErrorCode[ErrorCode["NUMERIC_CSS_PROPERTY_REQUIRES_UNIT"] = 8119] = "NUMERIC_CSS_PROPERTY_REQUIRES_UNIT";
  ErrorCode[ErrorCode["INLINE_TCB_REQUIRED"] = 8900] = "INLINE_TCB_REQUIRED";
  ErrorCode[ErrorCode["INLINE_TYPE_CTOR_REQUIRED"] = 8901] = "INLINE_TYPE_CTOR_REQUIRED";
  ErrorCode[ErrorCode["INJECTABLE_DUPLICATE_PROV"] = 9001] = "INJECTABLE_DUPLICATE_PROV";
  ErrorCode[ErrorCode["SUGGEST_STRICT_TEMPLATES"] = 10001] = "SUGGEST_STRICT_TEMPLATES";
  ErrorCode[ErrorCode["SUGGEST_SUBOPTIMAL_TYPE_INFERENCE"] = 10002] = "SUGGEST_SUBOPTIMAL_TYPE_INFERENCE";
  ErrorCode[ErrorCode["LOCAL_COMPILATION_UNRESOLVED_CONST"] = 11001] = "LOCAL_COMPILATION_UNRESOLVED_CONST";
  ErrorCode[ErrorCode["LOCAL_COMPILATION_UNSUPPORTED_EXPRESSION"] = 11003] = "LOCAL_COMPILATION_UNSUPPORTED_EXPRESSION";
  ErrorCode[ErrorCode["DEFER_BLOCK_MISSING_NAME_PARAMETER"] = 11100] = "DEFER_BLOCK_MISSING_NAME_PARAMETER";
  ErrorCode[ErrorCode["DEFER_BLOCK_UNKNOWN_NAME_PARAMETER"] = 11101] = "DEFER_BLOCK_UNKNOWN_NAME_PARAMETER";
  ErrorCode[ErrorCode["DEFER_BLOCK_INVALID_NAME_PARAMETER"] = 11102] = "DEFER_BLOCK_INVALID_NAME_PARAMETER";
})(ErrorCode || (ErrorCode = {}));

const DIAGNOSTIC_CATEGORY_LABELS = ['warning', 'error', 'suppress'];
const SUPPORTED_DIAGNOSTIC_NAMES = new Set(['controlFlowPreventingContentProjection', 'unusedStandaloneImports', 'invalidBananaInBox', 'nullishCoalescingNotNullable', 'numericCssPropertyRequiresUnit', 'optionalChainNotNullable', 'missingControlFlowDirective', 'textAttributeNotBinding', 'missingNgForOfLet', 'missingStructuralDirective', 'suffixNotSupported', 'interpolatedSignalNotInvoked', 'uninvokedFunctionInEventBinding', 'unusedLetDeclaration', 'skipHydrationNotStatic', 'unparenthesizedNullishCoalescing', 'uninvokedTrackFunction', 'uninvokedFunctionInTextInterpolation', 'deferTriggerMisconfiguration']);
function verifyExtendedDiagnosticsOptions(options) {
  if (!options.extendedDiagnostics) {
    return [];
  }
  const diagnostics = [];
  const configError = (code, messageText) => diagnostics.push({
    category: 1,
    code: Math.abs(code),
    messageText
  });
  if (options.strictTemplates === false) {
    configError(ErrorCode.CONFIG_EXTENDED_DIAGNOSTICS_IMPLIES_STRICT_TEMPLATES, `
Angular compiler option "extendedDiagnostics" is configured, however "strictTemplates" is disabled.

Using "extendedDiagnostics" requires that "strictTemplates" is also enabled.

One of the following actions is required:
1. Remove "strictTemplates: false" to enable it.
2. Remove "extendedDiagnostics" configuration to disable them.
      `.trim());
  }
  const defaultCategory = options.extendedDiagnostics.defaultCategory;
  if (defaultCategory !== undefined && !DIAGNOSTIC_CATEGORY_LABELS.includes(defaultCategory)) {
    configError(ErrorCode.CONFIG_EXTENDED_DIAGNOSTICS_UNKNOWN_CATEGORY_LABEL, `
Angular compiler option "extendedDiagnostics.defaultCategory" has an unknown diagnostic category: "${defaultCategory}".

Allowed diagnostic categories are:
${DIAGNOSTIC_CATEGORY_LABELS.join('\n')}
      `.trim());
  }
  for (const [checkName, category] of Object.entries(options.extendedDiagnostics.checks ?? {})) {
    if (!SUPPORTED_DIAGNOSTIC_NAMES.has(checkName)) {
      configError(ErrorCode.CONFIG_EXTENDED_DIAGNOSTICS_UNKNOWN_CHECK, `
Angular compiler option "extendedDiagnostics.checks" has an unknown check: "${checkName}".

Allowed check names are:
${Array.from(SUPPORTED_DIAGNOSTIC_NAMES).join('\n')}
        `.trim());
    }
    if (!DIAGNOSTIC_CATEGORY_LABELS.includes(category)) {
      configError(ErrorCode.CONFIG_EXTENDED_DIAGNOSTICS_UNKNOWN_CATEGORY_LABEL, `
Angular compiler option "extendedDiagnostics.checks['${checkName}']" has an unknown diagnostic category: "${category}".

Allowed diagnostic categories are:
${DIAGNOSTIC_CATEGORY_LABELS.join('\n')}
        `.trim());
    }
  }
  return diagnostics;
}
function verifyCompilerOptions(options) {
  const diagnostics = verifyExtendedDiagnosticsOptions(options);
  if (options.emitDeclarationOnly && !options._experimentalAllowEmitDeclarationOnly) {
    diagnostics.push({
      category: 1,
      code: ErrorCode.CONFIG_EMIT_DECLARATION_ONLY_UNSUPPORTED,
      messageText: 'TS compiler option "emitDeclarationOnly" is not supported.'
    });
  }
  return diagnostics;
}
function resolveCompilationMode(options, extras) {
  if (options.emitDeclarationOnly && options._experimentalAllowEmitDeclarationOnly) {
    return 'local';
  }
  const isCore = options._isAngularCoreCompilation ?? extras?.isCore ?? false;
  if (isCore) {
    return 'full';
  }
  switch (options.compilationMode) {
    case 'partial':
      return 'partial';
    case 'experimental-local':
    case 'local':
      return 'local';
    case 'full':
      return 'full';
    default:
      return extras?.optimize === false ? 'local' : 'full';
  }
}

var SpanKind;
(function (SpanKind) {
  SpanKind[SpanKind["PrepareChunk"] = 0] = "PrepareChunk";
  SpanKind[SpanKind["PrepareTcbTargets"] = 1] = "PrepareTcbTargets";
  SpanKind[SpanKind["Compile"] = 2] = "Compile";
  SpanKind[SpanKind["SerializeOutput"] = 3] = "SerializeOutput";
  SpanKind[SpanKind["GenerateTcb"] = 4] = "GenerateTcb";
  SpanKind[SpanKind["SourceMap"] = 5] = "SourceMap";
  SpanKind[SpanKind["WriteOutput"] = 6] = "WriteOutput";
  SpanKind[SpanKind["WriteDiagnostics"] = 7] = "WriteDiagnostics";
  SpanKind[SpanKind["AwaitAnalysis"] = 8] = "AwaitAnalysis";
  SpanKind[SpanKind["File"] = 9] = "File";
  SpanKind[SpanKind["Startup"] = 10] = "Startup";
  SpanKind[SpanKind["SpawnSidecar"] = 11] = "SpawnSidecar";
  SpanKind[SpanKind["InitializeRpc"] = 12] = "InitializeRpc";
  SpanKind[SpanKind["TakePerf"] = 13] = "TakePerf";
  SpanKind[SpanKind["Close"] = 14] = "Close";
  SpanKind[SpanKind["ParseAnalysisResult"] = 15] = "ParseAnalysisResult";
  SpanKind[SpanKind["TemplateParse"] = 16] = "TemplateParse";
  SpanKind[SpanKind["TemplateBind"] = 17] = "TemplateBind";
})(SpanKind || (SpanKind = {}));
var Counter;
(function (Counter) {
  Counter[Counter["FilesAnalyzed"] = 0] = "FilesAnalyzed";
  Counter[Counter["FilesEmitted"] = 1] = "FilesEmitted";
  Counter[Counter["FilesReused"] = 2] = "FilesReused";
  Counter[Counter["UnchangedFilesEmitted"] = 3] = "UnchangedFilesEmitted";
  Counter[Counter["TcbFilesGenerated"] = 4] = "TcbFilesGenerated";
  Counter[Counter["EmptyTcbFilesWritten"] = 5] = "EmptyTcbFilesWritten";
  Counter[Counter["TemplatesParsed"] = 6] = "TemplatesParsed";
  Counter[Counter["ComponentsCompiled"] = 7] = "ComponentsCompiled";
  Counter[Counter["DirectivesCompiled"] = 8] = "DirectivesCompiled";
  Counter[Counter["PipesCompiled"] = 9] = "PipesCompiled";
  Counter[Counter["InjectablesCompiled"] = 10] = "InjectablesCompiled";
  Counter[Counter["NgModulesCompiled"] = 11] = "NgModulesCompiled";
  Counter[Counter["AnalysisResultBytes"] = 12] = "AnalysisResultBytes";
})(Counter || (Counter = {}));
function emptySummary(wallUs) {
  return {
    version: 1,
    wallUs,
    node: {
      spans: {},
      async: {},
      mainThreadBusyUs: 0,
      counters: {}
    }
  };
}
const NOOP_TRACER = Object.freeze({
  enabled: false,
  slice: (_kind, fn) => fn(),
  sliceAsync: (_kind, fn) => fn(),
  record: () => {},
  newFileId: () => 0,
  asyncBegin: () => {},
  asyncEnd: () => {},
  count: () => {},
  addAnalyzerPerf: () => {},
  take: () => ({
    events: [],
    summary: emptySummary(0)
  })
});

function isAbsolutePosixOrWindowsPath(p) {
  return p.startsWith('/') || /^[a-zA-Z]:[\\/]/.test(p);
}
var ConstEnumMemberKind;
(function (ConstEnumMemberKind) {
  ConstEnumMemberKind["String"] = "string";
  ConstEnumMemberKind["Number"] = "number";
  ConstEnumMemberKind["Boolean"] = "boolean";
  ConstEnumMemberKind["Null"] = "null";
  ConstEnumMemberKind["Undefined"] = "undefined";
})(ConstEnumMemberKind || (ConstEnumMemberKind = {}));
var ExpressionValueKindMetadata;
(function (ExpressionValueKindMetadata) {
  ExpressionValueKindMetadata["String"] = "string";
  ExpressionValueKindMetadata["Identifier"] = "identifier";
  ExpressionValueKindMetadata["Unspecified"] = "unspecified";
})(ExpressionValueKindMetadata || (ExpressionValueKindMetadata = {}));
var FileUpdateType;
(function (FileUpdateType) {
  FileUpdateType[FileUpdateType["Created"] = 0] = "Created";
  FileUpdateType[FileUpdateType["Deleted"] = 1] = "Deleted";
  FileUpdateType[FileUpdateType["Changed"] = 2] = "Changed";
})(FileUpdateType || (FileUpdateType = {}));
var IsolatedTypeElementKind;
(function (IsolatedTypeElementKind) {
  IsolatedTypeElementKind["Typeof"] = "typeof";
  IsolatedTypeElementKind["CallReturnType"] = "callReturnType";
  IsolatedTypeElementKind["ReferenceTuple"] = "referenceTuple";
  IsolatedTypeElementKind["Never"] = "never";
})(IsolatedTypeElementKind || (IsolatedTypeElementKind = {}));

export { ConstEnumMemberKind, Counter, ErrorCode, ExpressionValueKindMetadata, FileUpdateType, NOOP_TRACER, SpanKind, isAbsolutePosixOrWindowsPath, resolveCompilationMode, verifyCompilerOptions, verifyExtendedDiagnosticsOptions };
//# sourceMappingURL=_types-chunk.mjs.map
