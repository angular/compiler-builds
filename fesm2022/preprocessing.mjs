/**
 * @license Angular v22.4.0-next.2+sha-70ea353
 * (c) 2010-2026 Google LLC. https://angular.dev/
 * License: MIT
 */

import { VERSION, EmitterVisitorContext, AbstractEmitterVisitor, outputAst, ParseLocation, ParseSourceSpan, SelectorlessMatcher, ParseSourceFile, WrappedNodeExpr, parseHostBindings, verifyHostBindings, getSafePropertyAccessString, MatchSource, ClassPropertyMapping, parseTemplate, SelectorMatcher, CssSelector, R3TargetBinder, createHostElement, IndexerVisitor, TmplAstElement, TmplAstTemplate, tmplAstVisitAll, CombinedRecursiveAstVisitor, TmplAstRecursiveVisitor, BindingType, TmplAstContentBlock, extractHmrDependenciesFromOutput, PotentialTopLevelReadsVisitor, compileHmrUpdateCallback, DomElementSchemaRegistry, OutOfBandDiagnosticCategory, NO_ERRORS_SCHEMA, CUSTOM_ELEMENTS_SCHEMA, isNgTemplate, TmplAstDeferredBlock, TmplAstImmediateDeferredTrigger, TmplAstBoundDeferredTrigger, TmplAstTimerDeferredTrigger, TmplAstIdleDeferredTrigger, TmplAstHoverDeferredTrigger, TmplAstInteractionDeferredTrigger, TmplAstViewportDeferredTrigger, LiteralPrimitive, ASTWithSource, TmplAstNeverDeferredTrigger, Interpolation, PrefixNot, PropertyRead, TmplAstBoundAttribute, TmplAstIfBlock, TmplAstSwitchBlock, SafePropertyRead, ThisReceiver, ImplicitReceiver, TmplAstLetDeclaration, TmplAstReference, Conditional, ParenthesizedExpression, NonNullAssert, TmplAstBoundEvent, Unary, TmplAstTextAttribute, ParsedEventType, Chain, Call, SafeCall, ArrowFunction, Binary, AST, RecursiveAstVisitor, unwrapWriteTarget, TmplAstVariable, generateTypeCheckBlock, R3Identifiers, TcbExpr, isUnsafeObjectKey, ConstantPool, compileDeclarePipeFromMetadata, compilePipeFromMetadata, compileDeferResolverFunction, R3TemplateDependencyKind, makeBindingParser, compileDeclareComponentFromMetadata, ViewEncapsulation, compileComponentFromMetadata, compileDeclareDirectiveFromMetadata, compileDirectiveFromMetadata, compileDeclareServiceFromMetadata, compileService, compileDeclareInjectableFromMetadata, compileInjectable, compileHmrInitializer, compileDeclareFactoryFunction, compileFactoryFunction, FactoryTarget, compileDeclareNgModuleFromMetadata, compileNgModule, compileDeclareInjectorFromMetadata, compileInjector, compileCtorParameters, compileComponentDeclareClassMetadata, compileComponentClassMetadata, compileClassDebugInfo, LEGACY_OPTIONAL_CHAINING_DEFAULT } from '@angular/compiler';
import { ErrorCode, NOOP_TRACER, ExpressionValueKindMetadata, Counter, SpanKind, ConstEnumMemberKind, isAbsolutePosixOrWindowsPath, verifyExtendedDiagnosticsOptions, FileUpdateType, verifyCompilerOptions, resolveCompilationMode } from './_types-chunk.mjs';
import MagicString, { SourceMap } from 'magic-string';

const HOST_ERROR_CODE = 9900;
function isHostLoadFailure(fileResult) {
  return fileResult.format === undefined && (fileResult.diagnostics?.some(d => d.code === HOST_ERROR_CODE && d.span === undefined) ?? false);
}
const ERROR_DETAILS_PAGE_BASE_URL = (() => {
  const full = VERSION.full;
  const isPreRelease = full.includes('-next') || full.includes('-rc') || full === '0.0.0' + '-PLACEHOLDER';
  const prefix = isPreRelease ? 'next' : `v${VERSION.major}`;
  return `https://${prefix}.angular.dev/errors`;
})();
function withErrorGuide(diag) {
  if (ErrorCode[-Math.abs(diag.code)] === undefined) {
    return diag;
  }
  const details = `Find more at ${ERROR_DETAILS_PAGE_BASE_URL}/NG${diag.code}`;
  const message = diag.messageText;
  if (message === '') {
    return {
      ...diag,
      messageText: details
    };
  }
  const separator = /[.,;!?\n]$/.test(message) ? ' ' : '. ';
  return {
    ...diag,
    messageText: `${message}${separator}${details}`
  };
}

function isTypeScriptSourcePath(filePath) {
  const isDeclarationFile = filePath.endsWith('.d.ts') || filePath.endsWith('.d.mts') || filePath.endsWith('.d.cts');
  return !isDeclarationFile && (filePath.endsWith('.ts') || filePath.endsWith('.tsx') || filePath.endsWith('.mts') || filePath.endsWith('.cts'));
}
const CORE_MODULE = '@angular/core';
const NUMERIC_OPERATORS = new Set([outputAst.BinaryOperator.Bigger, outputAst.BinaryOperator.BiggerEquals, outputAst.BinaryOperator.Lower, outputAst.BinaryOperator.LowerEquals, outputAst.BinaryOperator.Minus, outputAst.BinaryOperator.Multiply, outputAst.BinaryOperator.Divide, outputAst.BinaryOperator.Modulo, outputAst.BinaryOperator.Exponentiation]);
const EQUALITY_OPERATORS = new Set([outputAst.BinaryOperator.Equals, outputAst.BinaryOperator.NotEquals, outputAst.BinaryOperator.Identical, outputAst.BinaryOperator.NotIdentical]);
const CORE_SUPPORTED_SYMBOLS = new Map([['ɵɵdefineInjectable', 'ɵɵdefineInjectable'], ['ɵɵdefineService', 'ɵɵdefineService'], ['ɵɵdefineInjector', 'ɵɵdefineInjector'], ['ɵɵdefineNgModule', 'ɵɵdefineNgModule'], ['ɵɵsetNgModuleScope', 'ɵɵsetNgModuleScope'], ['ɵɵinject', 'ɵɵinject'], ['ɵɵFactoryDeclaration', 'ɵɵFactoryDeclaration'], ['ɵsetClassMetadata', 'setClassMetadata'], ['ɵsetClassMetadataAsync', 'setClassMetadataAsync'], ['ɵɵInjectableDeclaration', 'ɵɵInjectableDeclaration'], ['ɵɵInjectorDeclaration', 'ɵɵInjectorDeclaration'], ['ɵɵNgModuleDeclaration', 'ɵɵNgModuleDeclaration'], ['ɵNgModuleFactory', 'NgModuleFactory'], ['ɵnoSideEffects', 'ɵnoSideEffects']]);
const VALID_TYPEOF_VALUES = new Set(['string', 'number', 'bigint', 'boolean', 'symbol', 'undefined', 'object', 'function']);
function isNeverNullish(expression) {
  if (expression instanceof outputAst.ParenthesizedExpr) {
    return isNeverNullish(expression.expr);
  }
  if (expression instanceof outputAst.BinaryOperatorExpr) {
    return expression.operator !== outputAst.BinaryOperator.And && expression.operator !== outputAst.BinaryOperator.Or && expression.operator !== outputAst.BinaryOperator.NullishCoalesce;
  }
  return expression instanceof outputAst.NotExpr || expression instanceof outputAst.UnaryOperatorExpr || expression instanceof outputAst.LiteralExpr;
}
function isNonBooleanLiteral(expression) {
  return expression instanceof outputAst.LiteralExpr && typeof expression.value !== 'boolean';
}
function isInvalidTypeofLiteral(expression) {
  return expression instanceof outputAst.LiteralExpr && (typeof expression.value !== 'string' || !VALID_TYPEOF_VALUES.has(expression.value));
}
function binaryNeedsTsIgnore(expression) {
  if (expression.operator === outputAst.BinaryOperator.NullishCoalesce) {
    return isNeverNullish(expression.lhs);
  }
  if (expression.operator === outputAst.BinaryOperator.In) {
    return expression.rhs instanceof outputAst.LiteralExpr;
  }
  if (expression.operator === outputAst.BinaryOperator.InstanceOf) {
    return expression.lhs instanceof outputAst.LiteralExpr;
  }
  if (NUMERIC_OPERATORS.has(expression.operator)) {
    return expression.lhs instanceof outputAst.NotExpr || expression.rhs instanceof outputAst.NotExpr;
  }
  if (EQUALITY_OPERATORS.has(expression.operator)) {
    return expression.lhs instanceof outputAst.NotExpr && isNonBooleanLiteral(expression.rhs) || expression.rhs instanceof outputAst.NotExpr && isNonBooleanLiteral(expression.lhs) || expression.lhs instanceof outputAst.TypeofExpr && isInvalidTypeofLiteral(expression.rhs) || expression.rhs instanceof outputAst.TypeofExpr && isInvalidTypeofLiteral(expression.lhs);
  }
  return false;
}
class RawSource {
  source;
  spans;
  constructor(source, spans = []) {
    this.source = source;
    this.spans = spans;
  }
}
function allocateNamespaceAlias(index, conflicts) {
  const baseName = `i${index}`;
  let name = baseName;
  for (let counter = 1; conflicts.has(name); counter++) {
    name = `${baseName}_${counter}`;
  }
  return name;
}
function escapeModuleSpecifier(specifier) {
  return specifier.replace(/[\\']/g, '\\$&').replace(/\n/g, '\\n').replace(/\r/g, '\\r');
}
class ExpressionPrinter {
  moduleToNamespace = new Map();
  sideEffectImports = new Set();
  usedNamespaces = new Set();
  generatedNamespaceCount = 0;
  r3SymbolsSpecifier;
  namespaceAliasConflicts;
  emitTypes;
  exprVisitor;
  typeVisitor;
  pendingSnippets = [];
  constructor(filePath, options = {}) {
    this.r3SymbolsSpecifier = options.r3SymbolsSpecifier ?? null;
    this.namespaceAliasConflicts = options.namespaceAliasConflicts ?? new Set();
    this.emitTypes = options.format !== undefined ? options.format === 'ts' || options.format === 'tsx' : isTypeScriptSourcePath(filePath);
    this.moduleToNamespace.set(CORE_MODULE, this.generateNamespaceAlias());
    this.exprVisitor = new EmitterVisitor(this);
    this.typeVisitor = new EmitterVisitor(this, true);
  }
  print(expr) {
    const context = new MappingContext(0);
    expr.visitExpression(this.exprVisitor, context);
    return this.finishPrint(context);
  }
  printStatement(stmt, indent) {
    const context = new MappingContext(indent);
    stmt.visitStatement(this.exprVisitor, context);
    return this.finishPrint(context);
  }
  printType(type) {
    const context = EmitterVisitorContext.createRoot();
    this.typeVisitor.withSuppressedColon(() => {
      type.visitType(this.typeVisitor, context);
    });
    return context.toSource();
  }
  takePendingSnippets() {
    const snippets = this.pendingSnippets;
    this.pendingSnippets = [];
    return snippets;
  }
  finishPrint(context) {
    const text = context.toSource();
    const mappings = context.finish(text);
    if (mappings.length > 0) {
      this.pendingSnippets.push({
        text,
        mappings
      });
    }
    return text;
  }
  getOrCreateNamespace(moduleName) {
    this.usedNamespaces.add(moduleName);
    if (this.moduleToNamespace.has(moduleName)) {
      return this.moduleToNamespace.get(moduleName);
    }
    const namespace = this.generateNamespaceAlias();
    this.moduleToNamespace.set(moduleName, namespace);
    return namespace;
  }
  generateNamespaceAlias() {
    return allocateNamespaceAlias(this.generatedNamespaceCount++, this.namespaceAliasConflicts);
  }
  rewriteSymbol(symbolName, moduleName) {
    if (this.r3SymbolsSpecifier === null || moduleName !== CORE_MODULE) {
      return symbolName;
    }
    if (!CORE_SUPPORTED_SYMBOLS.has(symbolName)) {
      throw new Error(`Importing unexpected symbol ${symbolName} while compiling ${CORE_MODULE}`);
    }
    return CORE_SUPPORTED_SYMBOLS.get(symbolName);
  }
  rewriteSpecifier(moduleName) {
    if (this.r3SymbolsSpecifier === null || moduleName !== CORE_MODULE) {
      return moduleName;
    }
    return this.r3SymbolsSpecifier;
  }
  addNamespaceImport(moduleSpecifier, namespaceAlias) {
    this.moduleToNamespace.set(moduleSpecifier, namespaceAlias);
  }
  addSideEffectImport(moduleSpecifier) {
    this.sideEffectImports.add(moduleSpecifier);
  }
  getImportStatements() {
    const statements = [];
    for (const [moduleName, namespace] of this.moduleToNamespace) {
      if (!this.usedNamespaces.has(moduleName)) {
        continue;
      }
      const specifier = escapeModuleSpecifier(this.rewriteSpecifier(moduleName));
      statements.push(`// @ts-ignore\nimport * as ${namespace} from '${specifier}';`);
    }
    for (const moduleName of this.sideEffectImports) {
      if (this.usedNamespaces.has(moduleName)) {
        continue;
      }
      const specifier = escapeModuleSpecifier(this.rewriteSpecifier(moduleName));
      statements.push(`// @ts-ignore\nimport '${specifier}';`);
    }
    return statements.length > 0 ? statements.join('\n') : null;
  }
  reset() {
    this.moduleToNamespace.clear();
    this.sideEffectImports.clear();
    this.usedNamespaces.clear();
    this.generatedNamespaceCount = 0;
    this.moduleToNamespace.set(CORE_MODULE, this.generateNamespaceAlias());
  }
}
class MappingContext extends EmitterVisitorContext {
  line = 0;
  column = 0;
  current = null;
  spanDepth = 0;
  currentIsEnd = false;
  needsPoint = false;
  suppressNextSpan = false;
  inComment = false;
  points = [];
  constructor(indent) {
    super(indent);
  }
  print(from, part, newLine = false) {
    const column = this.lineIsEmpty() ? this.lineLength() : this.column;
    if (part.length > 0 && !this.inComment) {
      this.suppressNextSpan = false;
      if (this.current !== null && this.needsPoint) {
        this.record(this.current, this.line, column, this.currentIsEnd);
      }
    }
    super.print(from, part, newLine);
    const lastNewline = part.lastIndexOf('\n');
    if (lastNewline === -1) {
      this.column = column + part.length;
    } else {
      for (let i = part.indexOf('\n'); i !== -1; i = part.indexOf('\n', i + 1)) {
        this.line++;
      }
      this.column = part.length - lastNewline - 1;
    }
    if (newLine) {
      this.line++;
    }
  }
  printVerbatim(from, part, span) {
    const startLine = this.line;
    const isMultiLineVerbatim = !this.inComment && span !== null && this.current === span && part.includes('\n') && span.start.file.content.slice(span.start.offset, span.end.offset) === part;
    this.print(from, part);
    if (!isMultiLineVerbatim) {
      return;
    }
    let lineDelta = 0;
    for (let i = part.indexOf('\n'); i !== -1; i = part.indexOf('\n', i + 1)) {
      lineDelta++;
      const lineOffset = i + 1;
      if (lineOffset >= part.length) {
        break;
      }
      const loc = new ParseLocation(span.start.file, span.start.offset + lineOffset, span.start.line + lineDelta, 0);
      this.record(new ParseSourceSpan(loc, loc), startLine + lineDelta, 0, false);
    }
  }
  removeEmptyLastLine() {
    if (this.lineIsEmpty()) {
      this.line--;
    }
    super.removeEmptyLastLine();
  }
  addUniqueSingleLineComment(commentText) {
    const linesBefore = this.lineCount();
    super.addUniqueSingleLineComment(commentText);
    if (this.lineCount() !== linesBefore) {
      for (const point of this.points) {
        if (point.line >= this.line) {
          point.line++;
        }
      }
      this.line++;
    }
  }
  withSpan(span, fn, suppressChildSpan = false) {
    if (this.suppressNextSpan) {
      this.suppressNextSpan = false;
      span = null;
    }
    if (span === null || !span.start.file.url) {
      fn();
      return;
    }
    this.spanDepth++;
    this.current = span;
    this.currentIsEnd = false;
    this.needsPoint = true;
    this.suppressNextSpan = suppressChildSpan;
    try {
      fn();
    } finally {
      this.suppressNextSpan = false;
      this.spanDepth--;
      this.current = new ParseSourceSpan(span.end, span.end);
      this.currentIsEnd = this.spanDepth === 0;
      this.needsPoint = true;
    }
  }
  withComments(fn) {
    const previous = this.inComment;
    this.inComment = true;
    try {
      fn();
    } finally {
      this.inComment = previous;
    }
  }
  finish(text) {
    const lineStarts = [0];
    for (let i = 0; i < text.length; i++) {
      if (text.charCodeAt(i) === 10) {
        lineStarts.push(i + 1);
      }
    }
    const mappings = [];
    for (const {
      line,
      column,
      span,
      isEnd
    } of this.points) {
      if (line >= lineStarts.length) {
        continue;
      }
      mappings.push(toPrintedMapping(lineStarts[line] + column, span, isEnd));
    }
    if (this.current !== null && this.needsPoint) {
      mappings.push(toPrintedMapping(text.length, this.current, this.currentIsEnd));
    }
    return mappings;
  }
  record(span, line, column, isEnd) {
    const last = this.points[this.points.length - 1];
    if (last !== undefined && last.line === line && last.column === column) {
      last.span = span;
      last.isEnd = isEnd;
    } else {
      this.points.push({
        line,
        column,
        span,
        isEnd
      });
    }
    this.needsPoint = false;
  }
  lineCount() {
    return this.lines.length;
  }
}
function toPrintedMapping(offset, span, isEnd) {
  const {
    file,
    offset: sourceOffset,
    line,
    col
  } = span.start;
  return {
    offset,
    source: file.url,
    sourceContent: file.content || null,
    sourceOffset,
    line,
    column: col,
    ...(isEnd ? {
      isEnd: true
    } : {})
  };
}
function withSpan(ctx, span, fn, suppressChildSpan = false) {
  if (ctx instanceof MappingContext) {
    ctx.withSpan(span, fn, suppressChildSpan);
  } else {
    fn();
  }
}
class EmitterVisitor extends AbstractEmitterVisitor {
  printer;
  suppressLeadingColon = false;
  constVariableNames = new Set();
  constructor(printer, forcePrintTypes = false) {
    super(true, printer.emitTypes || forcePrintTypes);
    this.printer = printer;
  }
  withSuppressedColon(fn) {
    const previous = this.suppressLeadingColon;
    this.suppressLeadingColon = true;
    try {
      fn();
    } finally {
      this.suppressLeadingColon = previous;
    }
  }
  visitDeclareVarStmt(stmt, ctx) {
    withSpan(ctx, stmt.sourceSpan, () => {
      const varKind = stmt.hasModifier(outputAst.StmtModifier.Final) ? 'const' : 'let';
      this.printLeadingComments(stmt, ctx);
      ctx.print(stmt, `${varKind} ${stmt.name}`);
      stmt.type?.visitType(this, ctx);
      if (stmt.value) {
        ctx.print(stmt, ' = ');
        stmt.value.visitExpression(this, ctx);
      }
    });
    ctx.println(stmt, ';');
    if (stmt.hasModifier(outputAst.StmtModifier.Final)) {
      this.constVariableNames.add(stmt.name);
    }
  }
  visitBinaryOperatorExpr(ast, ctx) {
    super.visitBinaryOperatorExpr(ast, ctx);
    if (!this.printTypes) {
      return;
    }
    if (binaryNeedsTsIgnore(ast) || ast.isAssignment() && this.referencesConstVariable(ast.lhs)) {
      ctx.addUniqueSingleLineComment(' @ts-ignore');
    }
  }
  visitUnaryOperatorExpr(ast, ctx) {
    super.visitUnaryOperatorExpr(ast, ctx);
    const isUpdate = ast.operator === outputAst.UnaryOperator.Increment || ast.operator === outputAst.UnaryOperator.Decrement;
    if (this.printTypes && isUpdate && this.referencesConstVariable(ast.expr)) {
      ctx.addUniqueSingleLineComment(' @ts-ignore');
    }
  }
  referencesConstVariable(initialTarget) {
    let target = initialTarget;
    while (target instanceof outputAst.ParenthesizedExpr) {
      target = target.expr;
    }
    return target instanceof outputAst.ReadVarExpr && this.constVariableNames.has(target.name);
  }
  visitReadVarExpr(ast, ctx) {
    withSpan(ctx, ast.sourceSpan, () => super.visitReadVarExpr(ast, ctx));
  }
  visitInvokeFunctionExpr(expr, ctx) {
    withSpan(ctx, expr.sourceSpan, () => super.visitInvokeFunctionExpr(expr, ctx));
  }
  visitTaggedTemplateLiteralExpr(expr, ctx) {
    if (this.printTypes && expr.tag instanceof outputAst.LiteralExpr) {
      ctx.addUniqueSingleLineComment(' @ts-ignore');
    }
    withSpan(ctx, expr.sourceSpan, () => super.visitTaggedTemplateLiteralExpr(expr, ctx));
  }
  visitTemplateLiteralExpr(expr, ctx) {
    withSpan(ctx, expr.sourceSpan ?? expr.elements[0]?.sourceSpan ?? null, () => super.visitTemplateLiteralExpr(expr, ctx));
  }
  visitTemplateLiteralElementExpr(expr, ctx) {
    withSpan(ctx, expr.sourceSpan, () => super.visitTemplateLiteralElementExpr(expr, ctx));
  }
  visitLiteralExpr(ast, ctx) {
    withSpan(ctx, ast.sourceSpan, () => super.visitLiteralExpr(ast, ctx));
  }
  visitRegularExpressionLiteral(ast, ctx) {
    withSpan(ctx, ast.sourceSpan, () => super.visitRegularExpressionLiteral(ast, ctx));
  }
  visitLiteralMapExpr(ast, ctx) {
    withSpan(ctx, ast.sourceSpan, () => super.visitLiteralMapExpr(ast, ctx));
  }
  escapeStringOrIdentifier(input, alwaysQuote = true) {
    return super.escapeStringOrIdentifier(input, alwaysQuote, true);
  }
  visitSpreadElementExpr(ast, ctx) {
    withSpan(ctx, ast.sourceSpan, () => super.visitSpreadElementExpr(ast, ctx));
  }
  printLeadingComments(node, ctx) {
    if (ctx instanceof MappingContext) {
      ctx.withComments(() => super.printLeadingComments(node, ctx));
    } else {
      super.printLeadingComments(node, ctx);
    }
  }
  visitExternalExpr(ast, ctx) {
    const moduleName = ast.value.moduleName;
    const symbolName = ast.value.name;
    if (moduleName) {
      const namespace = this.printer.getOrCreateNamespace(moduleName);
      ctx.print(ast, symbolName == null ? namespace : `${namespace}.${this.printer.rewriteSymbol(symbolName, moduleName)}`);
    } else {
      ctx.print(ast, symbolName || '');
    }
    if (this.printTypes && ast.typeParams && ast.typeParams.length > 0) {
      const typeParams = ast.typeParams;
      ctx.print(ast, '<');
      this.withSuppressedColon(() => {
        this.visitAllObjects(param => param.visitType(this, ctx), typeParams, ctx, ', ');
      });
      ctx.print(ast, '>');
    }
  }
  visitReadPropExpr(ast, ctx) {
    if (this.printTypes && ast.name === 'meta' && ast.receiver instanceof outputAst.ReadVarExpr && ast.receiver.name === 'import') {
      ctx.addUniqueSingleLineComment(' @ts-ignore');
    }
    super.visitReadPropExpr(ast, ctx);
  }
  visitDynamicImportExpr(ast, ctx) {
    if (ast.urlComment == null) {
      super.visitDynamicImportExpr(ast, ctx);
      return;
    }
    this.printLeadingComments(ast, ctx);
    ctx.print(ast, `import(/* ${ast.urlComment} */ `);
    const url = typeof ast.url === 'string' ? outputAst.literal(ast.url) : ast.url;
    url.visitExpression(this, ctx);
    ctx.print(ast, `)`);
  }
  visitLocalizedString(ast, ctx) {
    withSpan(ctx, ast.sourceSpan, () => {
      this.printLeadingComments(ast, ctx);
      ctx.print(ast, '$localize ');
      const head = ast.serializeI18nHead();
      const count = ast.expressions.length;
      withSpan(ctx, head.range, () => {
        ctx.print(ast, '`' + head.raw + (count > 0 ? '${' : '`'));
        for (let i = 0; i < count; i++) {
          const expr = ast.expressions[i] || outputAst.literal('');
          withSpan(ctx, ast.getPlaceholderSourceSpan(i), () => expr.visitExpression(this, ctx), true);
          const part = ast.serializeI18nTemplatePart(i + 1);
          withSpan(ctx, part.range, () => {
            ctx.print(ast, '}' + part.raw + (i < count - 1 ? '${' : '`'));
          });
        }
      });
    });
  }
  visitLiteralArrayExpr(ast, ctx) {
    this.printLeadingComments(ast, ctx);
    ctx.print(ast, '[');
    for (let i = 0; i < ast.entries.length; i++) {
      const entry = ast.entries[i];
      const hasLeadingComments = entry.leadingComments !== undefined && entry.leadingComments.length > 0;
      if (i > 0) {
        ctx.print(ast, ',', hasLeadingComments);
        if (!hasLeadingComments) {
          ctx.print(ast, ' ');
        }
      } else if (hasLeadingComments) {
        ctx.println(ast);
      }
      withSpan(ctx, ast.sourceSpan, () => entry.visitExpression(this, ctx), true);
    }
    ctx.print(ast, ']');
  }
  visitBuiltinType(type, ctx) {
    if (!this.printTypes) {
      return;
    }
    if (type.name === outputAst.BuiltinTypeName.Inferred) {
      return;
    }
    let typeStr = 'any';
    switch (type.name) {
      case outputAst.BuiltinTypeName.Bool:
        typeStr = 'boolean';
        break;
      case outputAst.BuiltinTypeName.Dynamic:
        typeStr = 'any';
        break;
      case outputAst.BuiltinTypeName.Int:
      case outputAst.BuiltinTypeName.Number:
        typeStr = 'number';
        break;
      case outputAst.BuiltinTypeName.String:
        typeStr = 'string';
        break;
      case outputAst.BuiltinTypeName.None:
        typeStr = 'never';
        break;
      case outputAst.BuiltinTypeName.Function:
        typeStr = 'Function';
        break;
    }
    if (this.suppressLeadingColon) {
      ctx.print(null, typeStr);
    } else {
      ctx.print(null, `: ${typeStr}`);
    }
  }
  visitExpressionType(type, ctx) {
    if (!this.printTypes) {
      return;
    }
    if (!this.suppressLeadingColon) {
      ctx.print(null, ': ');
    }
    type.value.visitExpression(this, ctx);
    if (type.typeParams && type.typeParams.length > 0) {
      const typeParams = type.typeParams;
      ctx.print(null, '<');
      this.withSuppressedColon(() => {
        this.visitAllObjects(param => param.visitType(this, ctx), typeParams, ctx, ', ');
      });
      ctx.print(null, '>');
    }
  }
  visitArrayType(type, ctx) {
    if (!this.printTypes) {
      return;
    }
    if (!this.suppressLeadingColon) {
      ctx.print(null, ': ');
    }
    this.withSuppressedColon(() => {
      type.of.visitType(this, ctx);
    });
    ctx.print(null, '[]');
  }
  visitMapType(type, ctx) {
    if (!this.printTypes) {
      return;
    }
    if (this.suppressLeadingColon) {
      ctx.print(null, '{ [key: string]: ');
    } else {
      ctx.print(null, ': { [key: string]: ');
    }
    this.withSuppressedColon(() => {
      if (type.valueType) {
        type.valueType.visitType(this, ctx);
      } else {
        ctx.print(null, 'unknown');
      }
    });
    ctx.print(null, '; }');
  }
  visitWrappedNodeExpr(ast, ctx) {
    if (ast.node instanceof RawSource) {
      withSpan(ctx, ast.sourceSpan, () => {
        if (ctx instanceof MappingContext) {
          ctx.printVerbatim(ast, ast.node.source, ast.sourceSpan);
        } else {
          ctx.print(ast, ast.node.source);
        }
      });
    } else {
      throw new Error('Unsupported WrappedNodeExpr');
    }
  }
  visitTransplantedType() {
    throw new Error('TransplantedType nodes are not supported');
  }
  shouldParenthesize(expression, containingExpression) {
    return super.shouldParenthesize(expression, containingExpression) || containingExpression instanceof outputAst.InvokeFunctionExpr && expression instanceof outputAst.WrappedNodeExpr && expression.node instanceof RawSource && expression.node.source.includes('=>');
  }
}

const lineStartsCache = new Map();
const MAX_CACHE_SIZE = 10;
function getLineStarts(content) {
  let lineStarts = lineStartsCache.get(content);
  if (lineStarts) {
    lineStartsCache.delete(content);
    lineStartsCache.set(content, lineStarts);
    return lineStarts;
  }
  lineStarts = [0];
  let pos = 0;
  while ((pos = content.indexOf('\n', pos)) !== -1) {
    pos++;
    lineStarts.push(pos);
  }
  if (lineStartsCache.size >= MAX_CACHE_SIZE) {
    const firstKey = lineStartsCache.keys().next().value;
    if (firstKey !== undefined) {
      lineStartsCache.delete(firstKey);
    }
  }
  lineStartsCache.set(content, lineStarts);
  return lineStarts;
}
function lineNumberAtOffset(content, offset) {
  return offsetToPosition(content, offset).line + 1;
}
function offsetToPosition(content, offset) {
  offset = Math.min(content.length, Math.max(0, offset));
  const lineStarts = getLineStarts(content);
  let low = 0;
  let high = lineStarts.length - 1;
  while (low <= high) {
    const mid = low + high >>> 1;
    if (lineStarts[mid] <= offset) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  const line = high;
  const lineStart = lineStarts[line];
  return {
    line,
    character: offset - lineStart
  };
}
function requiresInlineDeclaration(meta) {
  if (!meta) return false;
  return meta.isExported === false || meta.hasNonExportedBounds === true;
}
function requiresInlineTypeCheckBlock(target, boundTarget, localClasses, filePath, localClassesByNameSpan) {
  if (requiresInlineDeclaration(target.classMeta)) {
    return true;
  }
  if (target.pipeRegistry) {
    for (const pipeName of boundTarget.getUsedPipes()) {
      const pipeMeta = target.pipeRegistry.get(pipeName);
      if (pipeMeta && (requiresInlineDeclaration(pipeMeta) || !pipeMeta.importPath)) {
        return true;
      }
    }
  }
  for (const dir of boundTarget.getUsedDirectives()) {
    const dirClass = (filePath !== undefined && dir.ref.nodeFilePath === filePath && dir.ref.nodeNameSpan !== undefined ? localClassesByNameSpan?.get(dir.ref.nodeNameSpan.start) : undefined) ?? localClasses.get(dir.name);
    if (!dirClass && dir.ref.isLocal && dir.ref.moduleName === null) {
      return true;
    }
    if (requiresInlineDeclaration(dirClass)) {
      return true;
    }
  }
  return false;
}

function buildInputsMap(inputs, content, sliceSpan) {
  const result = {};
  for (const input of inputs) {
    let transformFunction = null;
    if (input.transform && !input.isSignal) {
      const fnStr = sliceSpan ? sliceSpan(input.transform.span) : content.substring(input.transform.span.start, input.transform.span.end);
      transformFunction = new WrappedNodeExpr(new RawSource(fnStr, [input.transform.span]));
    }
    result[input.name] = {
      classPropertyName: input.name,
      bindingPropertyName: input.alias || input.name,
      required: input.required,
      isSignal: input.isSignal,
      transformFunction
    };
  }
  return result;
}
function buildOutputsMap(outputs) {
  const result = {};
  for (const output of outputs) {
    result[output.name] = output.alias || output.name;
  }
  return result;
}
function buildQueriesMap(queries, sourceText) {
  return queries.map(q => {
    const predicate = q.predicateSelectors ?? {
      expression: new outputAst.WrappedNodeExpr(new RawSource(sourceText.substring(q.predicateSpan.start, q.predicateSpan.end), [q.predicateSpan])),
      forwardRef: q.isForwardRef ? 2 : 0
    };
    let read = null;
    if (q.readSpan) {
      const readText = sourceText.substring(q.readSpan.start, q.readSpan.end);
      read = new outputAst.WrappedNodeExpr(new RawSource(readText, [q.readSpan]));
    }
    return {
      propertyName: q.propertyName,
      first: q.first,
      predicate,
      descendants: q.descendants,
      emitDistinctChangesOnly: q.emitDistinctChangesOnly,
      read,
      static: q.isStatic,
      isSignal: q.isSignal
    };
  });
}
function createSpan(fileName, start, end) {
  const file = new ParseSourceFile('', fileName);
  return new ParseSourceSpan(new ParseLocation(file, start, 0, start), new ParseLocation(file, end, 0, end));
}
function createDummySourceSpan(filePath) {
  const sourceFile = new ParseSourceFile('', filePath);
  const startLocation = new ParseLocation(sourceFile, 0, 0, 0);
  return new ParseSourceSpan(startLocation, startLocation);
}
function createHostSourceSpan(ctx) {
  if (ctx.sourceText != null && ctx.hostSpan != null) {
    const {
      line: startLine,
      character: startCol
    } = offsetToPosition(ctx.sourceText, ctx.hostSpan.start);
    const {
      line: endLine,
      character: endCol
    } = offsetToPosition(ctx.sourceText, ctx.hostSpan.end);
    const parseSf = new ParseSourceFile(ctx.sourceText, ctx.filePath);
    return new ParseSourceSpan(new ParseLocation(parseSf, ctx.hostSpan.start, startLine + 1, startCol + 1), new ParseLocation(parseSf, ctx.hostSpan.end, endLine + 1, endCol + 1));
  }
  return createDummySourceSpan(ctx.filePath);
}
function getHostBindingErrorSpan(error, ctx) {
  for (const prop of ctx.hostProperties ?? []) {
    if (prop.value.kind === ExpressionValueKindMetadata.String && prop.value.text != null && error.msg.includes(`[${prop.value.text}]`)) {
      return {
        start: prop.value.sourceSpan.start - 1,
        end: prop.value.sourceSpan.end + 1
      };
    }
  }
  return ctx.hostSpan;
}
function buildHostMetadata(hostMetadata, hostBindings, hostListeners, className, diagCtx) {
  const hostObj = {};
  for (const entry of hostMetadata) {
    if (entry.value != null) {
      hostObj[entry.key] = entry.value;
    } else if (entry.expression != null) {
      hostObj[entry.key] = new outputAst.WrappedNodeExpr(new RawSource(entry.expression, entry.expressionSpan ? [entry.expressionSpan] : []));
    }
  }
  if (diagCtx) {
    let failed = false;
    try {
      const objBindings = parseHostBindings(hostObj);
      const errors = verifyHostBindings(objBindings, createHostSourceSpan(diagCtx));
      if (errors.length > 0) {
        failed = true;
        diagCtx.diagnostics.push({
          category: 1,
          code: ErrorCode.HOST_BINDING_PARSE_ERROR,
          messageText: errors.map(error => error.msg).join('\n'),
          filePath: diagCtx.filePath,
          span: getHostBindingErrorSpan(errors[0], diagCtx)
        });
      }
    } catch (e) {
      failed = true;
      diagCtx.diagnostics.push({
        category: 1,
        code: ErrorCode.HOST_BINDING_PARSE_ERROR,
        messageText: e instanceof Error ? e.message : String(e),
        filePath: diagCtx.filePath,
        span: diagCtx.hostSpan
      });
    }
    if (failed) {
      for (const key of Object.keys(hostObj)) {
        delete hostObj[key];
      }
    }
  }
  for (const binding of hostBindings) {
    if (!isStaticSourceNode(binding.memberName)) {
      continue;
    }
    let bindingName = binding.memberName.text;
    if (binding.arguments.length > 0) {
      if (binding.hostPropertyName === undefined) {
        continue;
      }
      bindingName = binding.hostPropertyName;
    }
    const key = bindingName.startsWith('[') || bindingName.startsWith('(') ? bindingName : `[${bindingName}]`;
    const hostPropertyValue = getSafePropertyAccessString('this', binding.memberName.text);
    if (diagCtx) {
      const propertyKey = key.startsWith('[') && key.endsWith(']') ? key.slice(1, -1) : bindingName;
      const errors = verifyHostBindings({
        attributes: {},
        listeners: {},
        properties: {
          [propertyKey]: hostPropertyValue
        },
        specialAttributes: {}
      }, createHostSourceSpan(diagCtx));
      if (errors.length > 0) {
        diagCtx.diagnostics.push({
          category: 1,
          code: 5001,
          messageText: errors.map(e => e.msg).join('\n'),
          filePath: diagCtx.filePath,
          span: binding.decoratorSpan ?? diagCtx.hostSpan
        });
        continue;
      }
    }
    hostObj[key] = hostPropertyValue;
  }
  for (const listener of hostListeners) {
    if (listener.resolvedEventName === undefined) {
      continue;
    }
    const key = `(${listener.resolvedEventName})`;
    const args = listener.runtimeArgs ? listener.runtimeArgs.join(', ') : listener.args.map(arg => arg.text ? arg.text : 'null').join(', ');
    hostObj[key] = `${listener.methodName.text}(${args})`;
  }
  try {
    const parsed = parseHostBindings(hostObj);
    if (!diagCtx) {
      const errors = verifyHostBindings(parsed, createDummySourceSpan(''));
      if (errors.length > 0) {
        throw new Error(errors.map(e => e.msg).join('\n'));
      }
    }
    return parsed;
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    throw new Error(`Failed to parse host bindings${className ? ` for ${className}` : ''}: ${message}`);
  }
}
function createDirectiveMeta(decl, inputNames, outputNames, filePath) {
  return {
    name: decl.name,
    selector: decl.selector || null,
    isComponent: decl.declarationType === 'component',
    inputs: ClassPropertyMapping.empty(),
    outputs: ClassPropertyMapping.empty(),
    exportAs: decl.exportAs || null,
    isStructural: false,
    ngContentSelectors: null,
    preserveWhitespaces: false,
    animationTriggerNames: null,
    ref: {
      key: decl.ref.typecheckImport ? `${decl.ref.typecheckImport.specifier}#${decl.name}` : decl.ref.consumerImport ? `${decl.ref.consumerImport.specifier}#${decl.name}` : filePath ? `${filePath}#${decl.name}` : decl.name
    },
    matchSource: MatchSource.Selector
  };
}
function rawToken(arg, decorator) {
  return new outputAst.WrappedNodeExpr(new RawSource(arg.value, decorator.argsSpan ? [decorator.argsSpan] : []));
}
function buildDeps(constructorParams, usesInheritance, o, s) {
  if (constructorParams === undefined) {
    return usesInheritance ? null : [];
  }
  if (constructorParams.length === 0) {
    return [];
  }
  let hasInvalidDep = false;
  const deps = constructorParams.map(param => {
    const typeName = param.isTypeOnly ? null : param.typeName ?? null;
    let tokenResolved = typeName !== null;
    let token = typeName !== null ? o.variable(typeName) : o.literal(null);
    let attributeNameType = null;
    let host = false;
    let optional = false;
    let self = false;
    let skipSelf = false;
    for (const decorator of param.decorators) {
      const arg = decorator.args?.[0];
      let isInjectDecorator = false;
      const decoratorKind = decorator.canonicalName ?? decorator.name;
      switch (decoratorKind) {
        case 'Optional':
          optional = true;
          isInjectDecorator = true;
          break;
        case 'Self':
          self = true;
          isInjectDecorator = true;
          break;
        case 'SkipSelf':
          skipSelf = true;
          isInjectDecorator = true;
          break;
        case 'Host':
          host = true;
          isInjectDecorator = true;
          break;
        case 'Inject':
          if (arg) {
            token = arg.isLiteral ? o.literal(arg.value) : rawToken(arg, decorator);
            tokenResolved = true;
          }
          isInjectDecorator = true;
          break;
        case 'Attribute':
          if (arg) {
            token = arg.isLiteral ? o.literal(arg.value) : rawToken(arg, decorator);
            attributeNameType = arg.isLiteral ? o.literal(arg.value) : new o.WrappedNodeExpr(new RawSource('unknown'));
            tokenResolved = true;
          }
          isInjectDecorator = true;
          break;
      }
      if (isInjectDecorator && decorator.decoratorSpan !== undefined) {
        s.remove(decorator.decoratorSpan.start, decorator.decoratorSpan.end);
      }
    }
    if (!tokenResolved) {
      hasInvalidDep = true;
    }
    return {
      token,
      attributeNameType,
      host,
      optional,
      self,
      skipSelf
    };
  });
  if (hasInvalidDep) {
    return 'invalid';
  }
  return deps;
}
function createEmptySourceSpan() {
  return {
    start: null,
    end: null,
    fullStart: null,
    details: null
  };
}
function refName(ref) {
  const name = ref.localAlias ?? ref.consumerImport?.symbol ?? ref.typecheckImport?.symbol;
  if (name === undefined) {
    throw new Error('ReferenceMetadata has neither a local binding nor an import path');
  }
  return name;
}
function rootBindingName(name) {
  const dot = name.indexOf('.');
  return dot === -1 ? name : name.slice(0, dot);
}
function refToExpression(ref) {
  if (ref.localAlias) {
    const [head, ...rest] = ref.localAlias.split('.');
    return rest.reduce((expr, prop) => expr.prop(prop), outputAst.variable(head));
  }
  if (ref.consumerImport) {
    return new outputAst.ExternalExpr({
      moduleName: ref.consumerImport.specifier,
      name: ref.consumerImport.symbol
    });
  }
  return outputAst.variable(refName(ref));
}
function refToTypeExpression(ref) {
  if (!ref.declaredInConsumer && ref.typecheckImport && ref.localAlias && ref.localAlias !== ref.typecheckImport.symbol) {
    return outputAst.importExpr({
      moduleName: ref.typecheckImport.specifier,
      name: ref.typecheckImport.symbol
    });
  }
  return refToExpression(ref);
}
function buildHostDirectives(parsedHostDirectives) {
  if (!parsedHostDirectives || parsedHostDirectives.length === 0) return null;
  return parsedHostDirectives.map(hd => ({
    directive: {
      value: refToExpression(hd.directive),
      type: refToExpression(hd.directive)
    },
    isForwardReference: hd.isForwardRef,
    inputs: hd.inputs ? Object.fromEntries(hd.inputs.map(io => [io.publicName, io.bindingName])) : null,
    outputs: hd.outputs ? Object.fromEntries(hd.outputs.map(io => [io.publicName, io.bindingName])) : null
  }));
}
function isStaticSourceNode(node) {
  return node.kind === 'identifier' || node.kind === 'string';
}
function parseDirectInlineTemplate(sourceText, filePath, contentSpan, options = {}) {
  const {
    line,
    character
  } = offsetToPosition(sourceText, contentSpan.start);
  return parseTemplate(sourceText, filePath, {
    ...options,
    escapedString: true,
    i18nNormalizeLineEndingsInICUs: true,
    range: {
      startPos: contentSpan.start,
      endPos: contentSpan.end,
      startLine: line,
      startCol: character
    }
  });
}
function usesDirectInlineTemplate(component) {
  return component.templateUrl == null && component.templateContentSpan != null;
}
function isDeclarationFilePath(filePath) {
  return filePath != null && (filePath.endsWith('.d.ts') || filePath.endsWith('.d.mts') || filePath.endsWith('.d.cts'));
}
function parseComponentTemplate(component, filePath, content, options = {}, tracer = NOOP_TRACER) {
  const traced = parse => {
    tracer.count(Counter.TemplatesParsed);
    return tracer.slice(SpanKind.TemplateParse, parse);
  };
  const parseOptions = {
    ...options,
    preserveWhitespaces: component.preserveWhitespaces ?? options.preserveWhitespaces ?? false
  };
  const diagParseOptions = {
    ...options,
    preserveWhitespaces: true,
    preserveLineEndings: true,
    preserveSignificantWhitespace: true,
    leadingTriviaChars: []
  };
  const parseWithOptions = usesDirectInlineTemplate(component) ? opts => traced(() => parseDirectInlineTemplate(content, filePath, component.templateContentSpan, opts)) : opts => {
    const templateStr = component.template || '';
    const templateUrl = component.templateUrl?.resolvedPath ?? filePath;
    return traced(() => parseTemplate(templateStr, templateUrl, opts));
  };
  let cachedDiagNodes;
  return {
    ...parseWithOptions(parseOptions),
    get diagNodes() {
      return cachedDiagNodes ??= parseWithOptions(diagParseOptions).nodes;
    }
  };
}
function getOrParseComponentTemplate(templatesByClass, classMeta, component, filePath, content, options, tracer = NOOP_TRACER) {
  const classKey = makeClassKey(classMeta.className, classMeta.span.start);
  let parsed = templatesByClass.get(classKey);
  if (parsed === undefined) {
    parsed = parseComponentTemplate(component, filePath, content, options, tracer);
    parsed.classNameStart = classMeta.nameSpan?.start;
    templatesByClass.set(classKey, parsed);
  }
  return parsed;
}
function metadataToDeclaration(meta, classMeta, declarationType, ngContentSelectors, fileId = 0) {
  const decl = {
    name: classMeta.className,
    nameSpan: classMeta.nameSpan,
    declarationType,
    selector: meta.selector || undefined,
    pipeName: undefined,
    isStandalone: meta.standalone,
    exportAs: meta.exportAs || undefined,
    fileId,
    ref: classMeta.ref ?? {
      localAlias: classMeta.className
    },
    hostDirectives: meta.hostDirectives || undefined,
    resolvedHostDirectives: 'resolvedHostDirectives' in meta ? meta.resolvedHostDirectives ?? undefined : undefined,
    fields: classMeta.fields || undefined,
    flattenedFields: classMeta.flattenedFields || undefined,
    ngContentSelectors: ngContentSelectors || undefined,
    typeParameters: classMeta.typeParameters || undefined,
    hasNgTemplateContextGuard: classMeta.hasNgTemplateContextGuard || false,
    ngTemplateGuards: classMeta.ngTemplateGuards || [],
    hasNgFieldDirective: classMeta.hasNgFieldDirective || false,
    publicMethods: classMeta.publicMethods ?? [],
    isForwardRef: 'isForwardRef' in meta ? meta.isForwardRef ?? false : false,
    isStructural: 'isStructural' in meta ? meta.isStructural ?? false : false,
    isExported: classMeta.isExported ?? true,
    hasNonExportedBounds: classMeta.hasNonExportedBounds ?? false,
    isExplicitlyDeferred: false
  };
  return decl;
}
function buildPipeRegistry(declarations) {
  const registry = new Map();
  for (const decl of declarations) {
    if (decl.declarationType === 'pipe' && decl.pipeName) {
      registry.set(decl.pipeName, {
        name: decl.pipeName,
        className: decl.name,
        importPath: decl.ref.typecheckImport?.specifier ?? undefined,
        filePath: decl.filePath,
        isExported: decl.isExported ?? true,
        hasNonExportedBounds: decl.hasNonExportedBounds ?? false,
        isExplicitlyDeferred: decl.isExplicitlyDeferred,
        deferredBlocks: decl.deferredBlocks
      });
    }
  }
  return registry;
}
function makeClassKey(className, spanStart) {
  return `${className ?? ''}@${spanStart}`;
}
function isLocalDeclaration(decl, className, nameSpan) {
  return !!className && decl.name === className && decl.ref.localAlias === className && decl.ref.consumerImport == null && (nameSpan == null || decl.nameSpan.start === nameSpan.start);
}
function createForeignComponentMatcher(foreignImports) {
  if (!foreignImports || foreignImports.length === 0) {
    return null;
  }
  const registry = new Map();
  for (const {
    name
  } of foreignImports) {
    registry.set(name, [{
      name
    }]);
  }
  return new SelectorlessMatcher(registry);
}
function stripIife(expr) {
  if (!(expr instanceof outputAst.InvokeFunctionExpr)) {
    return [expr.toStmt()];
  }
  const fn = expr.fn;
  if (fn instanceof outputAst.ArrowFunctionExpr) {
    if (Array.isArray(fn.body)) {
      return fn.body;
    }
    if (fn.body instanceof outputAst.Expression) {
      return [fn.body.toStmt()];
    }
  }
  if (fn instanceof outputAst.FunctionExpr) {
    return fn.statements;
  }
  return [expr.toStmt()];
}

function getOrCreateFileAnalysis(cache, filePath) {
  let analysis = cache.get(filePath);
  if (!analysis) {
    analysis = {
      filePath,
      parsedTemplates: new Map()
    };
    cache.set(filePath, analysis);
  }
  return analysis;
}

async function resolveNgContentSelectors(options) {
  const {
    analyzer,
    fileCache,
    knownMetadata,
    onMetadata,
    filePath,
    content,
    classes,
    components,
    templatesByClass,
    templateParseOptions,
    tracer = NOOP_TRACER
  } = options;
  const missing = new Map();
  for (const cls of components) {
    for (const decl of cls.component?.resolvedDeclarations ?? []) {
      const depFilePath = decl.filePath ?? filePath;
      if (!needsNgContentSelectors(decl) || depFilePath === filePath) {
        continue;
      }
      const id = classIdOf(decl);
      const cached = fileCache.get(depFilePath)?.parsedTemplates;
      if (cached !== undefined && findParsedTemplate(cached, id) !== null) {
        continue;
      }
      let classIds = missing.get(depFilePath);
      if (classIds === undefined) {
        classIds = new Map();
        missing.set(depFilePath, classIds);
      }
      classIds.set(id.nameStart, id);
    }
  }
  if (missing.size > 0) {
    await Promise.all(Array.from(missing, async ([depFilePath, classIds]) => {
      const metadata = knownMetadata?.get(depFilePath) ?? (await analyzer.getMetadataForFile(depFilePath));
      if (metadata == null) {
        return;
      }
      onMetadata?.(metadata);
      const targetClasses = [];
      let needsSource = false;
      for (const id of classIds.values()) {
        const classMeta = findComponentClass(metadata.classes, id);
        if (classMeta?.component != null) {
          targetClasses.push(classMeta);
          needsSource ||= usesDirectInlineTemplate(classMeta.component);
        }
      }
      if (targetClasses.length === 0) {
        return;
      }
      const fileAnalysis = getOrCreateFileAnalysis(fileCache, depFilePath);
      let depContent = '';
      if (needsSource) {
        depContent = fileAnalysis.sourceContent ?? (await analyzer.getFileContent(depFilePath));
        fileAnalysis.sourceContent = depContent;
      }
      for (const classMeta of targetClasses) {
        getOrParseComponentTemplate(fileAnalysis.parsedTemplates, classMeta, classMeta.component, depFilePath, depContent, templateParseOptions, tracer);
      }
    }));
  }
  const resolvedByClass = new Map();
  for (const cls of components) {
    const declarations = cls.component?.resolvedDeclarations ?? [];
    let enriched = null;
    for (let i = 0; i < declarations.length; i++) {
      const decl = declarations[i];
      if (!needsNgContentSelectors(decl)) {
        continue;
      }
      const depFilePath = decl.filePath ?? filePath;
      const id = classIdOf(decl);
      let parsed = null;
      if (depFilePath === filePath) {
        const sameFileClass = findComponentClass(classes, id);
        if (sameFileClass?.component != null) {
          parsed = getOrParseComponentTemplate(templatesByClass, sameFileClass, sameFileClass.component, filePath, content, templateParseOptions, tracer);
        }
      } else {
        const depTemplates = fileCache.get(depFilePath)?.parsedTemplates;
        parsed = depTemplates !== undefined ? findParsedTemplate(depTemplates, id) : null;
      }
      if (parsed === null) {
        continue;
      }
      enriched ??= [...declarations];
      enriched[i] = {
        ...decl,
        ngContentSelectors: parsed.ngContentSelectors
      };
    }
    resolvedByClass.set(cls, enriched ?? declarations);
  }
  return resolvedByClass;
}
function findComponentClass(classes, id) {
  return classes.find(c => c.nameSpan?.start === id.nameStart && c.className === id.name && c.component != null);
}
function needsNgContentSelectors(decl) {
  return decl.declarationType === 'component' && decl.ngContentSelectors == null && !isDeclarationFilePath(decl.filePath);
}
function classIdOf(decl) {
  return {
    name: decl.name,
    nameStart: decl.nameSpan.start
  };
}
function ngContentSignature(template) {
  const tags = [];
  const length = template.length;
  let i = 0;
  while (i < length) {
    const start = template.indexOf('<', i);
    if (start === -1) {
      break;
    }
    if (template.startsWith('<!--', start)) {
      const end = template.indexOf('-->', start + 4);
      i = end === -1 ? length : end + 3;
      continue;
    }
    if (!isNgContentTagStart(template, start)) {
      i = start + 1;
      continue;
    }
    let end = start + NG_CONTENT_TAG.length;
    let quote = null;
    while (end < length) {
      const char = template[end];
      if (quote !== null) {
        if (char === quote) {
          quote = null;
        }
      } else if (char === '"' || char === "'") {
        quote = char;
      } else if (char === '>') {
        break;
      }
      end++;
    }
    tags.push(template.slice(start, end + 1));
    i = end + 1;
  }
  return tags.join('\n');
}
const NG_CONTENT_TAG = '<ng-content';
function isNgContentTagStart(template, index) {
  const end = index + NG_CONTENT_TAG.length;
  if (template.slice(index, end).toLowerCase() !== NG_CONTENT_TAG) {
    return false;
  }
  if (end >= template.length) {
    return true;
  }
  return /[\s/>]/.test(template[end]);
}
function findParsedTemplate(templatesByClass, id) {
  const prefix = `${id.name}@`;
  for (const [key, parsed] of templatesByClass) {
    if (key.startsWith(prefix) && parsed.classNameStart === id.nameStart) {
      return parsed;
    }
  }
  return null;
}

class ProcessedFileCache {
  entries = new Map();
  get(filePath, fingerprint) {
    const entry = this.entries.get(filePath);
    return entry?.fingerprint === fingerprint ? entry.processed : undefined;
  }
  set(filePath, fingerprint, processed) {
    this.entries.set(filePath, {
      fingerprint,
      processed
    });
  }
  delete(filePath) {
    this.entries.delete(filePath);
  }
  clear() {
    this.entries.clear();
  }
}
function fingerprintOf(pieces) {
  let a1 = 0xdeadbeef;
  let a2 = 0x41c6ce57;
  let b1 = 0x9e3779b9;
  let b2 = 0x85ebca6b;
  const feed = code => {
    a1 = Math.imul(a1 ^ code, 2654435761);
    a2 = Math.imul(a2 ^ code, 1597334677);
    b1 = Math.imul(b1 ^ code, 2246822507);
    b2 = Math.imul(b2 ^ code, 3266489909);
  };
  for (const piece of pieces) {
    for (let i = 0; i < piece.length; i++) {
      feed(piece.charCodeAt(i));
    }
    feed(0xffff);
    feed(piece.length & 0xffff);
    feed(piece.length >>> 16);
  }
  const finish = (h1, h2) => {
    h1 = Math.imul(h1 ^ h1 >>> 16, 2246822507) ^ Math.imul(h2 ^ h2 >>> 13, 3266489909);
    h2 = Math.imul(h2 ^ h2 >>> 16, 2246822507) ^ Math.imul(h1 ^ h1 >>> 13, 3266489909);
    return [h1 >>> 0, h2 >>> 0];
  };
  return [...finish(a1, a2), ...finish(b1, b2)].map(word => word.toString(16).padStart(8, '0')).join('');
}

class IncrementalEmitTracker {
  isDeclarationFile;
  current = new Map();
  baseline = null;
  emitted = new Set();
  changedSinceBaseline = new Set();
  outputFingerprints = new WeakMap();
  constructor(isDeclarationFile = isDeclarationFilePath) {
    this.isDeclarationFile = isDeclarationFile;
  }
  recordChanges(changed, deleted = []) {
    for (const path of changed) {
      this.recordChange(path);
    }
    for (const path of deleted) {
      this.recordChange(path);
      this.current.delete(path);
      this.emitted.delete(path);
    }
  }
  invalidateBaseline() {
    this.baseline = null;
    this.emitted.clear();
  }
  recordChange(path) {
    if (this.isDeclarationFile(path)) {
      this.invalidateBaseline();
    }
    this.changedSinceBaseline.add(path);
  }
  recordFile(result, boundTargets, remoteScopedClasses, extraResources, processed) {
    const filePath = result.filePath;
    const previousFile = this.current.get(filePath);
    const resources = extraResources ? Array.from(extraResources) : [];
    const components = new Map();
    const ngModuleInjectorImports = new Map();
    for (const classMeta of result.classes) {
      if (classMeta.ngModule && classMeta.className) {
        const {
          injectorImports,
          injectorImportRawSpans
        } = classMeta.ngModule;
        ngModuleInjectorImports.set(classMeta.className, JSON.stringify([injectorImports ?? null, injectorImportRawSpans ?? null]));
      }
      const component = classMeta.component;
      if (!component || !classMeta.className) {
        continue;
      }
      if (component.templateUrl) {
        resources.push(component.templateUrl.resolvedPath);
      }
      for (const styleUrl of component.styleUrls ?? []) {
        resources.push(styleUrl.resolvedPath);
      }
      const bound = boundTargets?.get(makeClassKey(classMeta.className, classMeta.span.start));
      const priorComponent = previousFile?.components.get(classMeta.className);
      const declarations = component.resolvedDeclarations ?? [];
      components.set(classMeta.className, {
        usedDirectives: bound ? usedDirectivesOf(bound, declarations, filePath) : priorComponent?.usedDirectives ?? [],
        usedPipes: bound ? usedPipesOf(bound, declarations, filePath) : priorComponent?.usedPipes ?? [],
        isRemotelyScoped: remoteScopedClasses?.has(`${filePath}#${classMeta.className}`) ?? false,
        declaringNgModule: component.declaringNgModule ? `${component.declaringNgModule.filePath}#${component.declaringNgModule.symbolId}` : null
      });
    }
    this.current.set(filePath, {
      dependencies: result.staticDependencies ?? [],
      resources,
      components,
      ngModuleInjectorImports,
      output: processed ? this.outputFingerprintOf(processed) : null
    });
  }
  outputFingerprintOf(processed) {
    let fingerprint = this.outputFingerprints.get(processed);
    if (fingerprint === undefined) {
      fingerprint = fingerprintOf([processed.magicString.toString()]);
      this.outputFingerprints.set(processed, fingerprint);
    }
    return fingerprint;
  }
  createEmitFilter() {
    const baseline = this.baseline;
    if (baseline === null) {
      return () => true;
    }
    const needsEmit = this.determineFilesToReEmit(baseline);
    return filePath => !this.emitted.has(filePath) || needsEmit.has(filePath);
  }
  recordSuccessfulEmit(emittedFiles) {
    for (const filePath of emittedFiles) {
      this.emitted.add(filePath);
    }
    this.baseline = new Map(this.current);
    this.changedSinceBaseline.clear();
  }
  determineFilesToReEmit(baseline) {
    const changed = this.changedSinceBaseline;
    const needsEmit = new Set();
    for (const [filePath, semantics] of this.current) {
      const previous = baseline.get(filePath);
      if (changed.has(filePath) || previous === undefined || semantics.output !== previous.output || semantics.dependencies.some(dep => changed.has(dep)) || previous.dependencies.some(dep => changed.has(dep)) || semantics.resources.some(resource => changed.has(resource)) || previous.resources.some(resource => changed.has(resource)) || isAnyComponentEmitAffected(semantics, previous) || isAnyNgModuleEmitAffected(semantics, previous)) {
        needsEmit.add(filePath);
      }
    }
    const currentScopes = remoteScopesByNgModule(this.current);
    const previousScopes = remoteScopesByNgModule(baseline);
    for (const ngModule of new Set([...currentScopes.keys(), ...previousScopes.keys()])) {
      if (!isRemoteScopeEqual(currentScopes.get(ngModule), previousScopes.get(ngModule))) {
        needsEmit.add(ngModuleFile(ngModule));
      }
    }
    return needsEmit;
  }
}
function usedDirectivesOf(bound, declarations, consumerPath) {
  const templateDirectives = bound.getTemplateUsedDirectives?.() ?? bound.getUsedDirectives();
  const used = new Set(templateDirectives.filter(dir => dir.matchSource === MatchSource.Selector).map(dir => `${dir.ref.nodeFilePath ?? consumerPath}#${dir.name}`));
  if (used.size === 0) {
    return [];
  }
  return declarations.filter(decl => (decl.declarationType === 'directive' || decl.declarationType === 'component') && used.has(`${decl.filePath ?? consumerPath}#${decl.name}`)).map(decl => toUsedDeclaration(decl, consumerPath));
}
function usedPipesOf(bound, declarations, consumerPath) {
  const used = new Set(bound.getUsedPipes());
  if (used.size === 0) {
    return [];
  }
  return declarations.filter(decl => decl.declarationType === 'pipe' && !!decl.pipeName && used.has(decl.pipeName)).map(decl => toUsedDeclaration(decl, consumerPath));
}
function toUsedDeclaration(decl, consumerPath) {
  const consumerImport = decl.ref.consumerImport;
  return {
    identity: `${decl.filePath ?? consumerPath}#${decl.name}`,
    importPath: consumerImport ? `${consumerImport.specifier}$${consumerImport.symbol}` : null,
    publicApi: publicApiOf(decl)
  };
}
function publicApiOf(decl) {
  if (decl.declarationType === 'pipe') {
    return JSON.stringify(['pipe', decl.pipeName ?? null]);
  }
  const inputs = new Set();
  const outputs = new Set();
  for (const field of decl.flattenedFields ?? decl.fields ?? []) {
    if (field.input) {
      inputs.add(field.input.alias || field.input.name);
    }
    if (field.output) {
      outputs.add(field.output.alias || field.output.name);
    }
  }
  return JSON.stringify(['directive', decl.selector ?? null, Array.from(inputs), Array.from(outputs), decl.exportAs ?? null]);
}
function isAnyComponentEmitAffected(semantics, previous) {
  for (const [className, component] of semantics.components) {
    const prior = previous?.components.get(className);
    if (prior === undefined || component.isRemotelyScoped !== prior.isRemotelyScoped || !areUsedDeclarationsEqual(component.usedDirectives, prior.usedDirectives) || !areUsedDeclarationsEqual(component.usedPipes, prior.usedPipes)) {
      return true;
    }
  }
  return false;
}
function isAnyNgModuleEmitAffected(semantics, previous) {
  for (const [className, injectorImports] of semantics.ngModuleInjectorImports) {
    if (previous?.ngModuleInjectorImports.get(className) !== injectorImports) {
      return true;
    }
  }
  return false;
}
function areUsedDeclarationsEqual(current, previous) {
  return current.length === previous.length && current.every((decl, i) => decl.identity === previous[i].identity && decl.importPath === previous[i].importPath && decl.publicApi === previous[i].publicApi);
}
function remoteScopesByNgModule(files) {
  const scopes = new Map();
  for (const [filePath, semantics] of files) {
    for (const [className, component] of semantics.components) {
      if (!component.isRemotelyScoped || component.declaringNgModule === null) {
        continue;
      }
      let scope = scopes.get(component.declaringNgModule);
      if (scope === undefined) {
        scope = new Map();
        scopes.set(component.declaringNgModule, scope);
      }
      const references = decls => decls.map(decl => [decl.identity, decl.importPath]);
      scope.set(`${filePath}#${className}`, JSON.stringify([references(component.usedDirectives), references(component.usedPipes)]));
    }
  }
  return scopes;
}
function isRemoteScopeEqual(current, previous) {
  if (current === undefined || previous === undefined) {
    return current === previous;
  }
  if (current.size !== previous.size) {
    return false;
  }
  for (const [component, dependencies] of current) {
    if (previous.get(component) !== dependencies) {
      return false;
    }
  }
  return true;
}
function ngModuleFile(ngModuleKey) {
  return ngModuleKey.slice(0, ngModuleKey.lastIndexOf('#'));
}

function createInputPropertyMapping(metadata, inlineContent) {
  const obj = {};
  if (metadata) {
    for (const item of metadata) {
      const classProp = item.name;
      const bindingName = item.alias || classProp;
      const mapping = {
        classPropertyName: classProp,
        bindingPropertyName: bindingName,
        isSignal: item.isSignal,
        required: item.required
      };
      if (item.transform !== undefined && item.transform.kind === 'type' && inlineContent) {
        if (item.transform.typeSpan) {
          mapping.transformType = inlineContent.substring(item.transform.typeSpan.start, item.transform.typeSpan.end);
        } else if (item.transform.span.end > item.transform.span.start) {
          mapping.transformType = 'unknown';
        }
      }
      obj[classProp] = mapping;
    }
  }
  return ClassPropertyMapping.fromMappedObject(obj);
}
function createOutputPropertyMapping(metadata) {
  const obj = {};
  if (metadata) {
    for (const item of metadata) {
      const classProp = item.name;
      const bindingName = item.alias || classProp;
      obj[classProp] = {
        classPropertyName: classProp,
        bindingPropertyName: bindingName,
        isSignal: false
      };
    }
  }
  return ClassPropertyMapping.fromMappedObject(obj);
}
function filterInputMappings(source, allowed) {
  const result = {};
  if (allowed && allowed.length > 0) {
    for (const {
      publicName,
      bindingName
    } of allowed) {
      const bindings = source.getByBindingPropertyName(publicName);
      if (bindings !== null) {
        for (const binding of bindings) {
          result[binding.classPropertyName] = {
            classPropertyName: binding.classPropertyName,
            bindingPropertyName: bindingName,
            isSignal: binding.isSignal,
            required: binding.required,
            transformType: binding.transformType
          };
        }
      }
    }
  }
  return ClassPropertyMapping.fromMappedObject(result);
}
function filterOutputMappings(source, allowed) {
  const result = {};
  if (allowed && allowed.length > 0) {
    for (const {
      publicName,
      bindingName
    } of allowed) {
      const bindings = source.getByBindingPropertyName(publicName);
      if (bindings !== null) {
        for (const binding of bindings) {
          result[binding.classPropertyName] = {
            classPropertyName: binding.classPropertyName,
            bindingPropertyName: bindingName,
            isSignal: binding.isSignal ?? false
          };
        }
      }
    }
  }
  return ClassPropertyMapping.fromMappedObject(result);
}
function resolveHostDirectives(resolvedHostDirectives, filePath, requiresInline = false, content, consumerPath, ancestors = new Set(), typeCtorInputs) {
  if (!resolvedHostDirectives || resolvedHostDirectives.length === 0) {
    return [];
  }
  const results = [];
  for (const hd of resolvedHostDirectives) {
    const hostDecl = hd.directive;
    const hostDeclPath = hostDecl.filePath || filePath;
    const hostKey = `${hostDeclPath}#${hostDecl.name}#${hostDecl.nameSpan.start}`;
    if (ancestors.has(hostKey)) {
      continue;
    }
    ancestors.add(hostKey);
    const chained = resolveHostDirectives(hostDecl.resolvedHostDirectives, hostDeclPath, requiresInline, content, consumerPath, ancestors, typeCtorInputs);
    ancestors.delete(hostKey);
    results.push(...chained);
    const hostMeta = declarationToMetadata(hostDecl, hostDeclPath, requiresInline, content, consumerPath);
    if (hostMeta.isGeneric && typeCtorInputs && !typeCtorInputs.has(hostMeta.ref.key)) {
      typeCtorInputs.set(hostMeta.ref.key, hostMeta.inputs);
    }
    const mappedInputs = filterInputMappings(hostMeta.inputs, hd.inputs);
    const mappedOutputs = filterOutputMappings(hostMeta.outputs, hd.outputs);
    results.push({
      ...hostMeta,
      matchSource: MatchSource.HostDirective,
      inputs: mappedInputs,
      outputs: mappedOutputs
    });
  }
  return results;
}
function adaptTcbInput(target, typeCheckId, filePath, config, requiresInline = false, content, tracer = NOOP_TRACER) {
  const isStandalone = target.isStandalone ?? target.ownDeclaration.isStandalone ?? false;
  const declarations = isStandalone && target.ownDeclaration ? [target.ownDeclaration, ...target.declarations.filter(d => !isLocalDeclaration(d, target.ownDeclaration.name, target.ownDeclaration.nameSpan))] : target.declarations;
  const matcher = new SelectorMatcher();
  const typeCtorInputs = new Map();
  for (const decl of declarations) {
    if (decl.declarationType !== 'directive' && decl.declarationType !== 'component') {
      continue;
    }
    if (decl.selector) {
      const declPath = decl.filePath || filePath;
      const hostDirectives = resolveHostDirectives(decl.resolvedHostDirectives, declPath, requiresInline, content, filePath, new Set(), typeCtorInputs);
      matcher.addSelectables(CssSelector.parse(decl.selector), [...hostDirectives, declarationToMetadata(decl, declPath, requiresInline, content, filePath)]);
    }
  }
  const hostDirectivesOnTarget = target.ownDeclaration ? resolveHostDirectives(target.ownDeclaration.resolvedHostDirectives, filePath, requiresInline, content, filePath, new Set(), typeCtorInputs) : [];
  const binder = new R3TargetBinder(matcher, createForeignComponentMatcher(target.foreignImports));
  const host = config.typeCheckHostBindings === false ? null : adaptHostElement(target, content);
  const ownHostDirective = host ? declarationToMetadata(target.ownDeclaration, filePath, requiresInline, content, filePath) : null;
  const boundTarget = tracer.slice(SpanKind.TemplateBind, () => binder.bind({
    template: target.templateNodes,
    host: host ? {
      node: host,
      directives: [...hostDirectivesOnTarget, ownHostDirective]
    } : undefined
  }));
  boundTarget.getConflictingHostDirectiveBindings ??= () => null;
  boundTarget.getTemplateUsedDirectives = () => ownHostDirective ? boundTarget.getUsedDirectives().filter(d => d !== ownHostDirective) : boundTarget.getUsedDirectives();
  let pipes = null;
  if (target.pipeRegistry !== null) {
    for (const [name, meta] of target.pipeRegistry) {
      const isSameFile = meta.filePath !== undefined && meta.filePath === filePath;
      const isLocal = requiresInline && isSameFile || !meta.importPath;
      const moduleName = isLocal ? null : meta.importPath ?? null;
      pipes ??= new Map();
      pipes.set(name, {
        name,
        ref: {
          key: meta.importPath ? `${meta.importPath}#${meta.className}` : `${filePath}#${meta.className}`,
          name: meta.className,
          moduleName,
          isLocal,
          unexportedDiagnostic: null
        },
        isExplicitlyDeferred: meta.isExplicitlyDeferred ?? false,
        deferredBlocks: meta.deferredBlocks ? new Set(meta.deferredBlocks) : null
      });
    }
  }
  const typeParameters = mapTypeParameters(target.typeParameters);
  const typeArguments = typeParameters ? config.useContextGenericType ? typeParameters.map(p => p.name) : new Array(typeParameters.length).fill('any') : null;
  const isLocal = requiresInline || !target.classMeta.ref?.typecheckImport;
  const moduleName = isLocal ? null : target.classMeta.ref?.typecheckImport?.specifier ?? null;
  const targetMeta = {
    ref: {
      key: target.classMeta.ref?.typecheckImport ? `${target.classMeta.ref.typecheckImport.specifier}#${target.className}` : `${filePath}#${target.className}`,
      name: target.className,
      moduleName,
      isLocal,
      unexportedDiagnostic: null
    },
    typeParameters,
    typeArguments
  };
  const tcbMeta = {
    id: typeCheckId,
    boundTarget,
    pipes,
    schemas: target.schemas || [],
    isStandalone: target.isStandalone ?? true,
    preserveWhitespaces: target.preserveWhitespaces ?? false
  };
  return {
    tcbMeta,
    targetMeta,
    hostElement: host,
    typeCtorInputs
  };
}
function adaptHostElement(target, content) {
  const fileName = 'hostTcb.ts';
  const objectLiteralBindings = [];
  const hostBindingDecorators = [];
  const hostListenerDecorators = [];
  for (const prop of target.hostProperties) {
    if (!isStaticSourceNode(prop.key) || prop.value.kind !== 'string') {
      continue;
    }
    objectLiteralBindings.push({
      key: adaptSourceNode(prop.key, fileName, content),
      value: adaptSourceNode(prop.value, fileName, content),
      sourceSpan: createSpan(fileName, prop.key.sourceSpan.start, prop.value.sourceSpan.end)
    });
  }
  for (const decorator of target.hostBindings) {
    if (decorator.isAccessor || !isStaticSourceNode(decorator.memberName)) {
      continue;
    }
    hostBindingDecorators.push({
      memberName: adaptSourceNode(decorator.memberName, fileName, content),
      memberSpan: createSpan(fileName, decorator.memberSpan.start, decorator.memberSpan.end),
      decoratorSpan: createSpan(fileName, decorator.decoratorSpan.start, decorator.decoratorSpan.end),
      arguments: decorator.arguments.map(arg => adaptSourceNode(arg, fileName, content))
    });
  }
  for (const decorator of target.hostListeners) {
    const eventName = decorator.eventName;
    if (eventName?.kind !== 'string' || !isStaticSourceNode(decorator.methodName)) {
      continue;
    }
    hostListenerDecorators.push({
      eventName: adaptSourceNode(eventName, fileName, content),
      memberName: adaptSourceNode(decorator.methodName, fileName, content),
      memberSpan: createSpan(fileName, decorator.memberSpan.start, decorator.memberSpan.end),
      decoratorSpan: createSpan(fileName, decorator.decoratorSpan.start, decorator.decoratorSpan.end),
      arguments: decorator.args.map(arg => adaptSourceNode(arg, fileName, content))
    });
  }
  return createHostElement(target.ownDeclaration.declarationType === 'directive' ? 'directive' : 'component', target.ownDeclaration.selector || null, createSpan(fileName, target.ownDeclaration.nameSpan.start, target.ownDeclaration.nameSpan.end), objectLiteralBindings, hostBindingDecorators, hostListenerDecorators);
}
function adaptSourceNode(node, fileName, content) {
  const sourceSpan = createSpan(fileName, node.sourceSpan.start, node.sourceSpan.end);
  const source = content ? content.substring(node.sourceSpan.start, node.sourceSpan.end) : '';
  if (isStaticSourceNode(node)) {
    return {
      kind: node.kind === 'string' ? 'string' : 'identifier',
      text: node.text,
      source,
      sourceSpan
    };
  }
  return {
    kind: 'unspecified',
    sourceSpan
  };
}
function declarationToMetadata(decl, filePath, requiresInline = false, content, consumerPath) {
  const isSameFile = consumerPath !== undefined && filePath === consumerPath;
  const isInlinedSameFile = requiresInline && isSameFile;
  const isLocal = isInlinedSameFile || !decl.ref.typecheckImport && !decl.ref.invalidReason;
  const moduleName = isLocal ? null : decl.ref.typecheckImport?.specifier ?? null;
  const symbolName = isLocal ? decl.name : decl.ref.typecheckImport?.symbol ?? decl.name;
  const fields = decl.flattenedFields ?? decl.fields ?? [];
  const meta = {
    matchSource: MatchSource.Selector,
    ref: {
      key: decl.ref.typecheckImport ? `${decl.ref.typecheckImport.specifier}#${symbolName}` : `${filePath}#${symbolName}#${decl.nameSpan.start}`,
      name: symbolName,
      moduleName,
      isLocal,
      unexportedDiagnostic: decl.ref.invalidReason ?? null,
      nodeFilePath: filePath,
      nodeNameSpan: decl.nameSpan
    },
    name: decl.name,
    selector: decl.selector || null,
    isComponent: decl.declarationType === 'component',
    isGeneric: !!(decl.typeParameters && decl.typeParameters.length > 0),
    isStructural: decl.isStructural ?? false,
    isStandalone: decl.isStandalone ?? false,
    isExplicitlyDeferred: decl.isExplicitlyDeferred ?? false,
    deferredBlocks: decl.deferredBlocks ? new Set(decl.deferredBlocks) : null,
    preserveWhitespaces: false,
    exportAs: decl.exportAs || null,
    typeParameters: mapTypeParameters(decl.typeParameters) ?? null,
    inputs: (() => {
      const inputsList = [];
      const coercions = new Set();
      for (const f of fields) {
        if (f.kind === 'input' && f.input) {
          inputsList.push(f.input);
        } else if (f.kind === 'coercion' && f.coercion) {
          coercions.add(f.coercion);
        }
      }
      for (const i of inputsList) {
        if (coercions.has(i.name)) {
          i.isCoerced = true;
        }
      }
      return createInputPropertyMapping(inputsList, isInlinedSameFile ? content : undefined);
    })(),
    outputs: (() => {
      const outputsList = [];
      for (const f of fields) {
        if (f.kind === 'output' && f.output) {
          outputsList.push(f.output);
        }
      }
      return createOutputPropertyMapping(outputsList);
    })(),
    requiresInlineTypeCtor: !!decl.hasNonExportedBounds && !isInlinedSameFile,
    ngTemplateGuards: decl.ngTemplateGuards?.map(g => ({
      inputName: g.inputName,
      type: g.type === 'binding' ? 'binding' : 'invocation'
    })) ?? [],
    hasNgTemplateContextGuard: decl.hasNgTemplateContextGuard ?? false,
    hasNgFieldDirective: decl.hasNgFieldDirective ?? false,
    coercedInputFields: (() => {
      const coerced = new Set();
      const coercions = new Set();
      const inputsList = [];
      for (const f of fields) {
        if (f.kind === 'input' && f.input) {
          inputsList.push(f.input);
        } else if (f.kind === 'coercion' && f.coercion) {
          coercions.add(f.coercion);
        }
      }
      for (const i of inputsList) {
        if (!i.isSignal && (i.transform || i.isCoerced || coercions.has(i.name))) {
          coerced.add(i.name);
        }
      }
      return coerced;
    })(),
    restrictedInputFields: new Set(fields.filter(f => f.kind === 'input' && f.input?.isRestricted).map(f => f.input.name)),
    stringLiteralInputFields: new Set(fields.filter(f => f.kind === 'input' && f.input?.isLiteral).map(f => f.input.name)),
    undeclaredInputFields: new Set(fields.filter(f => f.kind === 'input' && f.input && !f.input.propertySpan).map(f => f.input.name)),
    publicMethods: new Set(decl.publicMethods ?? []),
    ngContentSelectors: decl.ngContentSelectors || null,
    animationTriggerNames: decl.animationTriggerNames || null
  };
  return meta;
}
function mapTypeParameters(params) {
  if (!params) return null;
  return params.map(p => ({
    name: p.name,
    representation: p.representation,
    representationWithDefault: p.representationWithDefault,
    typeRefs: p.typeRefs
  }));
}

class IndexerBoundTemplate {
  boundTarget;
  pipes;
  classEntityCache = new Map();
  constructor(boundTarget, pipes) {
    this.boundTarget = boundTarget;
    this.pipes = pipes;
  }
  getDirectivesOfNode(node) {
    return this.boundTarget?.getDirectivesOfNode(node)?.map(dir => this.toDirectiveRef(dir)) || null;
  }
  getReferenceTarget(node) {
    const target = this.boundTarget?.getReferenceTarget(node);
    if (!target) {
      return null;
    }
    if (target instanceof TmplAstElement || target instanceof TmplAstTemplate) {
      return target;
    }
    return {
      node: target.node,
      directive: this.toDirectiveRef(target.directive)
    };
  }
  getConsumerOfBinding(binding) {
    const consumer = this.boundTarget?.getConsumerOfBinding(binding);
    if (!consumer) {
      return null;
    }
    if (consumer instanceof TmplAstElement || consumer instanceof TmplAstTemplate) {
      return consumer;
    }
    return this.toDirectiveRef(consumer);
  }
  getExpressionTarget(ast) {
    return this.boundTarget?.getExpressionTarget(ast) ?? null;
  }
  getUsedDirectives() {
    const directives = this.boundTarget?.getUsedDirectives() ?? [];
    return directives.map(dir => ({
      ...this.toDirectiveRef(dir),
      isComponent: dir.isComponent
    }));
  }
  getTemplateAst() {
    return this.boundTarget?.target.template;
  }
  getPipe(name) {
    const pipe = this.pipes?.get(name);
    return pipe ? {
      ref: {
        node: pipe
      }
    } : null;
  }
  getClassEntity(dir) {
    const cacheKey = dir.ref || dir;
    if (this.classEntityCache.has(cacheKey)) {
      return this.classEntityCache.get(cacheKey);
    }
    let name = dir.name ?? '';
    let filePath = '';
    if (dir.ref) {
      name = dir.ref.name || name;
      filePath = dir.ref.nodeFilePath || '';
      if (!filePath && typeof dir.ref.key === 'string') {
        const parts = dir.ref.key.split('#');
        if (parts.length > 1) {
          filePath = parts[0];
        }
      }
    }
    const entity = {
      name,
      filePath
    };
    this.classEntityCache.set(cacheKey, entity);
    return entity;
  }
  toDirectiveRef(dir) {
    return {
      ref: {
        node: this.getClassEntity(dir)
      },
      selector: dir.selector
    };
  }
}
async function getIndexedComponents(compiler) {
  const indexedComponents = [];
  const sortedFiles = Array.from(compiler.fileCache.entries()).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
  for (const [filePath, fileAnalysis] of sortedFiles) {
    const result = await compiler.getCachedMetadata(filePath);
    if (!result) continue;
    const boundAnalysis = fileAnalysis.preparedTcbData !== undefined ? fileAnalysis : await compiler.ensureBoundWithMetadata(result);
    indexFileComponents(filePath, boundAnalysis, result, indexedComponents);
  }
  return indexedComponents;
}
function indexFileComponents(filePath, fileAnalysis, result, indexedComponents) {
  const templatesByClass = fileAnalysis.parsedTemplates;
  const boundTargetsByClass = fileAnalysis.preparedTcbData?.boundTargetMap;
  for (const cls of result.classes) {
    if (!cls.className || !cls.component) continue;
    const classKey = makeClassKey(cls.className, cls.span.start);
    const parsedTemplate = templatesByClass.get(classKey);
    if (!parsedTemplate) continue;
    const boundTarget = boundTargetsByClass?.get(classKey);
    const target = fileAnalysis.preparedTcbData?.targets.find(t => t.comp.className === cls.className && (!t.comp.classMeta || t.comp.classMeta.span.start === cls.span.start));
    const pipeMap = new Map();
    if (target?.comp.pipeRegistry) {
      for (const [name, pipeMeta] of target.comp.pipeRegistry.entries()) {
        pipeMap.set(name, {
          name: pipeMeta.className,
          filePath: pipeMeta.filePath || ''
        });
      }
    }
    const visitor = new IndexerVisitor(new IndexerBoundTemplate(boundTarget, pipeMap));
    parsedTemplate.diagNodes.forEach(node => node.visit(visitor));
    const identifiers = new Set();
    for (const id of visitor.identifiers) {
      identifiers.add(id);
    }
    let templateUrl = undefined;
    if (cls.component.templateUrl && cls.component.templateUrl.stringLiteralSpan) {
      const span = cls.component.templateUrl.stringLiteralSpan;
      templateUrl = {
        url: cls.component.templateUrl.url,
        span: {
          start: span.start + 1,
          end: span.end - 1
        },
        resolvedPath: cls.component.templateUrl.resolvedPath
      };
    }
    const styleUrls = [];
    if (cls.component.styleUrls) {
      for (const s of cls.component.styleUrls) {
        if (s.stringLiteralSpan) {
          styleUrls.push({
            url: s.url,
            span: {
              start: s.stringLiteralSpan.start + 1,
              end: s.stringLiteralSpan.end - 1
            },
            resolvedPath: s.resolvedPath
          });
        }
      }
    }
    const inputMapping = createInputPropertyMapping(cls.inputs);
    const outputMapping = createOutputPropertyMapping(cls.outputs);
    const inputs = Array.from(inputMapping).map(m => ({
      directiveProperty: m.classPropertyName,
      bindingName: m.bindingPropertyName
    }));
    const outputs = Array.from(outputMapping).map(m => ({
      directiveProperty: m.classPropertyName,
      bindingName: m.bindingPropertyName
    }));
    const templatePath = templateUrl?.resolvedPath || filePath;
    indexedComponents.push({
      name: cls.className,
      selector: cls.component.selector || null,
      fileUrl: filePath,
      template: {
        identifiers,
        fileUrl: templatePath
      },
      errors: visitor.errors,
      templateUrl,
      styleUrls,
      inputs,
      outputs
    });
  }
}

const ANIMATE_ENTER = 'animate.enter';
const ANIMATE_LEAVE = 'animate.leave';
function hasAnimations(template) {
  const analyzer = new AnimationsAnalyzer();
  tmplAstVisitAll(analyzer, template);
  return analyzer.hasAnimations;
}
class AnimationsAnalyzer extends CombinedRecursiveAstVisitor {
  hasAnimations = false;
  visitElement(element) {
    for (const attr of element.attributes) {
      if (attr.name === ANIMATE_LEAVE || attr.name === ANIMATE_ENTER) {
        this.hasAnimations = true;
      }
    }
    for (const input of element.inputs) {
      if (input.name === ANIMATE_LEAVE || input.name === ANIMATE_ENTER) {
        this.hasAnimations = true;
      }
    }
    super.visitElement(element);
  }
}

const CHILDREN = 'children';
function analyzeForeignComponentFeatures(nodes, foreignComponentNames, filePath) {
  const analyzer = new ForeignComponentFeatureAnalyzer(foreignComponentNames, filePath);
  tmplAstVisitAll(analyzer, nodes);
  return analyzer.diagnostics;
}
class ForeignComponentFeatureAnalyzer extends TmplAstRecursiveVisitor {
  foreignComponentNames;
  filePath;
  currentParent = null;
  diagnostics = [];
  seenContentBlocks = new Map();
  constructor(foreignComponentNames, filePath) {
    super();
    this.foreignComponentNames = foreignComponentNames;
    this.filePath = filePath;
  }
  report(code, sourceSpan, messageText, relatedInformation) {
    this.diagnostics.push({
      category: 1,
      code: Math.abs(code),
      messageText,
      filePath: this.filePath,
      span: {
        start: sourceSpan.start.offset,
        end: sourceSpan.end.offset
      },
      ...(relatedInformation !== undefined ? {
        relatedInformation
      } : {})
    });
  }
  elementIsForeignComponent(tagName) {
    return this.foreignComponentNames.has(tagName);
  }
  parentNodeIsForeignComponent() {
    return this.currentParent !== null && this.currentParent instanceof TmplAstElement && this.elementIsForeignComponent(this.currentParent.name);
  }
  visitElement(element) {
    if (this.elementIsForeignComponent(element.name)) {
      this.validateForeignComponent(element);
    }
    const prevParent = this.currentParent;
    this.currentParent = element;
    super.visitElement(element);
    this.currentParent = prevParent;
  }
  validateForeignComponent(element) {
    if (element.outputs.length > 0) {
      this.report(ErrorCode.FOREIGN_COMPONENT_UNSUPPORTED_BINDING, element.sourceSpan, 'Foreign components do not support event bindings.');
    }
    if (element.references.length > 0) {
      this.report(ErrorCode.FOREIGN_COMPONENT_UNSUPPORTED_BINDING, element.sourceSpan, 'Foreign components do not support references.');
    }
    if (element.inputs.some(input => input.type !== BindingType.Property)) {
      this.report(ErrorCode.FOREIGN_COMPONENT_UNSUPPORTED_BINDING, element.sourceSpan, 'Foreign components only support static attributes and property bindings.');
    }
    const childrenInput = element.inputs.find(input => input.type === BindingType.Property && input.name === CHILDREN);
    const childrenAttr = element.attributes.find(attr => attr.name === CHILDREN);
    const conflictingSource = childrenInput ?? childrenAttr;
    if (conflictingSource === undefined) {
      return;
    }
    const firstChild = element.children.find(child => !(child instanceof TmplAstContentBlock));
    if (firstChild === undefined) {
      return;
    }
    this.report(ErrorCode.CONFLICTING_CONTENT_AND_PROPERTY, conflictingSource.sourceSpan, `A foreign component cannot have both a '${CHILDREN}' property and child nodes.`, [{
      filePath: this.filePath,
      span: {
        start: firstChild.sourceSpan.start.offset,
        end: firstChild.sourceSpan.end.offset
      },
      messageText: 'Child nodes are defined here.'
    }]);
  }
  visitTemplate(template) {
    const prevParent = this.currentParent;
    this.currentParent = template;
    super.visitTemplate(template);
    this.currentParent = prevParent;
  }
  visitDeferredBlock(deferred) {
    const prevParent = this.currentParent;
    this.currentParent = deferred;
    super.visitDeferredBlock(deferred);
    this.currentParent = prevParent;
  }
  visitDeferredBlockPlaceholder(block) {
    const prevParent = this.currentParent;
    this.currentParent = block;
    super.visitDeferredBlockPlaceholder(block);
    this.currentParent = prevParent;
  }
  visitDeferredBlockError(block) {
    const prevParent = this.currentParent;
    this.currentParent = block;
    super.visitDeferredBlockError(block);
    this.currentParent = prevParent;
  }
  visitDeferredBlockLoading(block) {
    const prevParent = this.currentParent;
    this.currentParent = block;
    super.visitDeferredBlockLoading(block);
    this.currentParent = prevParent;
  }
  visitSwitchBlock(block) {
    const prevParent = this.currentParent;
    this.currentParent = block;
    super.visitSwitchBlock(block);
    this.currentParent = prevParent;
  }
  visitSwitchBlockCaseGroup(block) {
    const prevParent = this.currentParent;
    this.currentParent = block;
    super.visitSwitchBlockCaseGroup(block);
    this.currentParent = prevParent;
  }
  visitForLoopBlock(block) {
    const prevParent = this.currentParent;
    this.currentParent = block;
    super.visitForLoopBlock(block);
    this.currentParent = prevParent;
  }
  visitForLoopBlockEmpty(block) {
    const prevParent = this.currentParent;
    this.currentParent = block;
    super.visitForLoopBlockEmpty(block);
    this.currentParent = prevParent;
  }
  visitIfBlock(block) {
    const prevParent = this.currentParent;
    this.currentParent = block;
    super.visitIfBlock(block);
    this.currentParent = prevParent;
  }
  visitIfBlockBranch(block) {
    const prevParent = this.currentParent;
    this.currentParent = block;
    super.visitIfBlockBranch(block);
    this.currentParent = prevParent;
  }
  visitContent(content) {
    const prevParent = this.currentParent;
    this.currentParent = content;
    super.visitContent(content);
    this.currentParent = prevParent;
  }
  visitContentBlock(block) {
    if (this.parentNodeIsForeignComponent()) {
      this.validateContentBlock(block);
    } else {
      this.report(ErrorCode.INVALID_CONTENT_PLACEMENT, block.sourceSpan, '@content blocks are only valid as direct children of foreign components.');
    }
    const prevParent = this.currentParent;
    this.currentParent = block;
    super.visitContentBlock(block);
    this.currentParent = prevParent;
  }
  validateContentBlock(block) {
    const parent = this.currentParent;
    let seen = this.seenContentBlocks.get(parent);
    if (seen === undefined) {
      seen = new Map();
      this.seenContentBlocks.set(parent, seen);
    }
    if (seen.has(block.name)) {
      const firstDecl = seen.get(block.name);
      this.report(ErrorCode.CONFLICTING_CONTENT_DECLARATION, block.sourceSpan, `A @content block with the name '${block.name}' has already been defined for this ` + 'component.', [{
        filePath: this.filePath,
        span: {
          start: firstDecl.sourceSpan.start.offset,
          end: firstDecl.sourceSpan.end.offset
        },
        messageText: `The @content block '${block.name}' was first defined here.`
      }]);
    } else {
      seen.set(block.name, block);
    }
    const conflictInput = parent.inputs.find(input => input.type === BindingType.Property && input.name === block.name);
    const conflictAttr = parent.attributes.find(attr => attr.name === block.name);
    const conflict = conflictInput ?? conflictAttr;
    if (conflict !== undefined) {
      this.report(ErrorCode.CONFLICTING_CONTENT_AND_PROPERTY, block.sourceSpan, `A @content block with the name '${block.name}' conflicts with a property on the ` + 'parent component.', [{
        filePath: this.filePath,
        span: {
          start: conflict.sourceSpan.start.offset,
          end: conflict.sourceSpan.end.offset
        },
        messageText: `The property '${block.name}' is defined here.`
      }]);
    }
    if (block.name === CHILDREN && block.variables.length === 0) {
      this.report(ErrorCode.FOREIGN_COMPONENT_CONTENT_UNNECESSARY_FOR_CHILDREN, block.sourceSpan, `Defining a @content (${CHILDREN}) block with no parameters is unnecessary. ` + 'Pass children as direct nested content of the foreign component instead.');
    }
  }
}

function extractHmrMetadata(options) {
  const {
    className,
    filePath,
    classMeta,
    topLevelValueBindings,
    compiled
  } = options;
  const dependencies = extractHmrDependenciesFromOutput(className, compiled, new RawSourceTopLevelReadsVisitor(classMeta.topLevelReferences ?? []), new Set(topLevelValueBindings), READ_RESOLVER);
  if (dependencies === null) {
    return null;
  }
  return {
    type: outputAst.variable(className),
    className,
    filePath,
    localDependencies: dependencies.local,
    namespaceDependencies: dependencies.external
  };
}
const READ_RESOLVER = {
  getName: readName,
  getRuntimeRepresentation(read) {
    if (read instanceof outputAst.ReadVarExpr || !read.isConstEnum) {
      return outputAst.variable(readName(read));
    }
    if (read.constEnumMembers === undefined) {
      return null;
    }
    return outputAst.literalMap(read.constEnumMembers.map(member => ({
      key: member.key,
      quoted: false,
      value: outputAst.literal(constEnumMemberValue(member))
    })));
  }
};
function readName(read) {
  if (!(read instanceof outputAst.ReadVarExpr)) {
    return read.name;
  }
  const dot = read.name.indexOf('.');
  return dot === -1 ? read.name : read.name.slice(0, dot);
}
function constEnumMemberValue(member) {
  switch (member.kind) {
    case ConstEnumMemberKind.String:
      return member.value;
    case ConstEnumMemberKind.Number:
      return Number(member.value);
    case ConstEnumMemberKind.Boolean:
      return member.value === 'true';
    case ConstEnumMemberKind.Null:
      return null;
    case ConstEnumMemberKind.Undefined:
      return undefined;
  }
}
class RawSourceTopLevelReadsVisitor extends PotentialTopLevelReadsVisitor {
  topLevelReferences;
  constructor(topLevelReferences) {
    super();
    this.topLevelReferences = [...topLevelReferences].sort((a, b) => a.span.start - b.span.start);
  }
  addWrappedNodeReads(node) {
    if (!(node instanceof RawSource)) {
      return;
    }
    for (const span of node.spans) {
      for (const reference of this.topLevelReferences) {
        if (reference.span.start >= span.start && reference.span.end <= span.end) {
          this.allReads.add(reference);
        }
      }
    }
  }
}
function getHmrUpdateDeclaration(compilationResults, constantStatements, meta, filePath, format) {
  
  const printer = new ExpressionPrinter(filePath, {
    format
  });
  for (const dependency of meta.namespaceDependencies) {
    printer.addNamespaceImport(dependency.moduleName, dependency.assignedName);
  }
  const callback = compileHmrUpdateCallback(compilationResults, constantStatements, meta);
  return `export default ${printer.printStatement(callback, 0)}`;
}

function splitNormalizedPath(p) {
  const normalized = p.replace(/\\/g, '/');
  let root = '';
  let rest = normalized;
  if (isAbsolutePosixOrWindowsPath(normalized)) {
    if (normalized.startsWith('/')) {
      root = '/';
      rest = normalized.slice(1);
    } else {
      root = normalized.slice(0, 2).toUpperCase();
      rest = normalized.slice(3);
    }
  }
  const parts = [];
  for (const segment of rest.split('/')) {
    if (segment === '' || segment === '.') {
      continue;
    }
    if (segment === '..' && parts.length > 0 && parts[parts.length - 1] !== '..') {
      parts.pop();
    } else if (segment !== '..' || root === '') {
      parts.push(segment);
    }
  }
  return {
    root,
    parts
  };
}
function relativePathWithin(rootDir, filePath) {
  const from = splitNormalizedPath(rootDir);
  const to = splitNormalizedPath(filePath);
  if (from.root !== to.root || from.parts.length > to.parts.length) {
    return null;
  }
  for (let i = 0; i < from.parts.length; i++) {
    if (from.parts[i] !== to.parts[i]) {
      return null;
    }
  }
  if (to.parts[from.parts.length] === '..') {
    return null;
  }
  return to.parts.slice(from.parts.length).join('/');
}

function sourceMapNaming(filePath, virtualSources, {
  file,
  source
}) {
  const relativize = url => file ? relativeToFileDirectory(file, url) : url;
  const nameOf = url => virtualSources.has(url) ? url : relativize(url);
  const ownName = source !== undefined ? relativize(source) : nameOf(filePath);
  return {
    file: file ? file.split(/[/\\]/).pop() : undefined,
    sourceName: url => url === filePath ? ownName : nameOf(url)
  };
}
function relativeToFileDirectory(file, url) {
  const from = splitNormalizedPath(file);
  const to = splitNormalizedPath(url);
  if (from.root !== to.root) {
    return url;
  }
  from.parts.pop();
  let common = 0;
  while (common < from.parts.length && common < to.parts.length && from.parts[common] === to.parts[common]) {
    common++;
  }
  if (from.parts[common] === '..') {
    return url;
  }
  return [...from.parts.slice(common).map(() => '..'), ...to.parts.slice(common)].join('/');
}
function generateUnprocessedSourceMap(s, filePath, options = {}) {
  const naming = sourceMapNaming(filePath, new Set(), options);
  const decoded = s.generateDecodedMap({
    includeContent: options.includeContent,
    hires: 'boundary'
  });
  return new SourceMap({
    ...decoded,
    file: naming.file,
    sources: [naming.sourceName(filePath)]
  });
}
class OutputSourceMapBuilder {
  s;
  printer;
  filePath;
  content;
  virtualSources;
  insertions = [];
  constructor(s, printer, filePath, content, virtualSources) {
    this.s = s;
    this.printer = printer;
    this.filePath = filePath;
    this.content = content;
    this.virtualSources = virtualSources;
  }
  appendLeft(position, text, snippets = this.printer.takePendingSnippets(), fallbackOffset = position) {
    this.s.appendLeft(position, text);
    this.record(position, 'left', text, snippets, fallbackOffset);
  }
  appendRight(position, text, snippets = this.printer.takePendingSnippets(), fallbackOffset = position) {
    this.s.appendRight(position, text);
    this.record(position, 'right', text, snippets, fallbackOffset);
  }
  generateMap(options = {}) {
    const output = this.s.toString();
    const naming = sourceMapNaming(this.filePath, this.virtualSources, options);
    const decoded = this.s.generateDecodedMap({
      includeContent: options.includeContent,
      hires: 'boundary'
    });
    const sources = [naming.sourceName(this.filePath)];
    const sourcesContent = decoded.sourcesContent === undefined ? undefined : [...decoded.sourcesContent];
    const mappings = decoded.mappings;
    const sourceIndex = (url, content) => {
      const name = naming.sourceName(url);
      let index = sources.indexOf(name);
      if (index === -1) {
        index = sources.push(name) - 1;
        sourcesContent?.push(content);
      }
      return index;
    };
    const outputLineStarts = computeLineStarts(output);
    const ownLineStarts = this.lineStartsOf(this.content);
    const touchedLines = new Set();
    const addSegment = (offset, source) => {
      const line = lineOf(outputLineStarts, offset);
      while (mappings.length <= line) {
        mappings.push([]);
      }
      mappings[line].push([offset - outputLineStarts[line], ...source]);
      touchedLines.add(line);
    };
    const sourceOf = mapping => {
      const {
        line,
        column
      } = this.sourcePosition(mapping);
      return [sourceIndex(mapping.source, mapping.sourceContent), line, column];
    };
    const anchorByPosition = this.computeAnchors();
    for (const insertion of this.insertions) {
      const start = this.locate(output, insertion, anchorByPosition.get(insertion.position) ?? null);
      if (start === -1) {
        continue;
      }
      const fallbackLine = lineOf(ownLineStarts, insertion.fallbackOffset);
      const fallback = [0, fallbackLine, insertion.fallbackOffset - ownLineStarts[fallbackLine]];
      const snippetPoints = [];
      for (const {
        offset,
        snippet
      } of insertion.snippets) {
        for (const mapping of snippet.mappings) {
          snippetPoints.push({
            generatedOffset: start + offset + mapping.offset,
            mapping
          });
        }
      }
      snippetPoints.sort((a, b) => a.generatedOffset - b.generatedOffset);
      const {
        text
      } = insertion;
      let activeMapping = null;
      let ptIdx = 0;
      for (const lineStart of computeLineStarts(text)) {
        if (lineStart >= text.length || text[lineStart] === '\n' || text[lineStart] === '\r') {
          continue;
        }
        const lineOffset = start + lineStart;
        while (ptIdx < snippetPoints.length && snippetPoints[ptIdx].generatedOffset <= lineOffset) {
          const mapping = snippetPoints[ptIdx++].mapping;
          activeMapping = mapping.isEnd ? null : mapping;
        }
        addSegment(lineOffset, activeMapping !== null ? sourceOf(activeMapping) : fallback);
      }
      for (const {
        generatedOffset,
        mapping
      } of snippetPoints) {
        addSegment(generatedOffset, sourceOf(mapping));
      }
    }
    for (const line of touchedLines) {
      const segments = mappings[line].sort((a, b) => a[0] - b[0]);
      const deduped = [];
      for (const segment of segments) {
        const last = deduped[deduped.length - 1];
        if (last !== undefined && last[0] === segment[0]) {
          deduped[deduped.length - 1] = segment;
        } else {
          deduped.push(segment);
        }
      }
      mappings[line] = deduped;
    }
    return new SourceMap({
      file: naming.file,
      sources,
      sourcesContent: sourcesContent,
      names: decoded.names,
      mappings
    });
  }
  record(position, side, text, pendingSnippets, fallbackOffset) {
    const snippets = [];
    let cursor = 0;
    for (const snippet of pendingSnippets) {
      let offset = text.indexOf(snippet.text, cursor);
      if (offset === -1) {
        offset = text.indexOf(snippet.text);
      }
      if (offset === -1) {
        continue;
      }
      snippets.push({
        offset,
        snippet
      });
      cursor = offset + snippet.text.length;
    }
    if (text.length > 0) {
      this.insertions.push({
        position,
        side,
        text,
        snippets,
        fallbackOffset
      });
    }
  }
  computeAnchors() {
    const anchors = new Map([[0, 0]]);
    const positions = [...new Set(this.insertions.map(i => i.position))].sort((a, b) => a - b);
    let prev = 0;
    let running = 0;
    for (const pos of positions) {
      if (pos === 0) {
        continue;
      }
      try {
        running += this.s.slice(prev, pos).length;
        prev = pos;
        anchors.set(pos, running);
      } catch {
        anchors.set(pos, null);
      }
    }
    return anchors;
  }
  locate(output, {
    side,
    text
  }, anchor) {
    if (anchor !== null) {
      if (side === 'left') {
        const start = output.lastIndexOf(text, anchor - text.length);
        if (start !== -1 && start + text.length <= anchor) {
          return start;
        }
      } else {
        const start = output.indexOf(text, anchor);
        if (start !== -1) {
          return start;
        }
      }
    }
    return output.indexOf(text);
  }
  sourcePosition(mapping) {
    const content = mapping.source === this.filePath ? this.content : mapping.sourceContent ?? null;
    if (content === null || mapping.sourceOffset > content.length) {
      return {
        line: mapping.line,
        column: mapping.column
      };
    }
    const lineStarts = this.lineStartsOf(content);
    const line = lineOf(lineStarts, mapping.sourceOffset);
    return {
      line,
      column: mapping.sourceOffset - lineStarts[line]
    };
  }
  lineStartsCache = new Map();
  lineStartsOf(content) {
    let lineStarts = this.lineStartsCache.get(content);
    if (lineStarts === undefined) {
      lineStarts = computeLineStarts(content);
      this.lineStartsCache.set(content, lineStarts);
    }
    return lineStarts;
  }
}
function computeLineStarts(text) {
  const lineStarts = [0];
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) === 10) {
      lineStarts.push(i + 1);
    }
  }
  return lineStarts;
}
function lineOf(lineStarts, offset) {
  let low = 0;
  let high = lineStarts.length - 1;
  while (low < high) {
    const mid = low + high + 1 >> 1;
    if (lineStarts[mid] <= offset) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }
  return low;
}

const REGISTRY = new DomElementSchemaRegistry();
const REMOVE_XHTML_REGEX = /^:xhtml:/;
const UNCLAIMED_EVENT_CANDIDATE_REGEX = /^[a-zA-Z][a-zA-Z0-9$_]*$/;
class RegistryDomSchemaChecker {
  _diagnostics = [];
  get diagnostics() {
    return this._diagnostics;
  }
  checkElement(id, tagName, sourceSpanForDiagnostics, schemas, hostIsStandalone) {
    const name = tagName.replace(REMOVE_XHTML_REGEX, '');
    if (!REGISTRY.hasElement(name, schemas)) {
      const schemasStr = `'${hostIsStandalone ? '@Component' : '@NgModule'}.schemas'`;
      let errorMsg = `'${name}' is not a known element:\n`;
      errorMsg += `1. If '${name}' is an Angular component, then verify that it is ${hostIsStandalone ? "included in the '@Component.imports' of this component" : 'part of this module'}.\n`;
      if (name.indexOf('-') > -1) {
        errorMsg += `2. If '${name}' is a Web Component then add 'CUSTOM_ELEMENTS_SCHEMA' to the ${schemasStr} of this component to suppress this message.`;
      } else {
        errorMsg += `2. To allow any element add 'NO_ERRORS_SCHEMA' to the ${schemasStr} of this component.`;
      }
      this._diagnostics.push({
        typeCheckId: id,
        category: OutOfBandDiagnosticCategory.Error,
        code: Math.abs(ErrorCode.SCHEMA_INVALID_ELEMENT),
        message: errorMsg,
        start: sourceSpanForDiagnostics.start.offset,
        end: sourceSpanForDiagnostics.end.offset
      });
    }
  }
  checkTemplateElementProperty(id, tagName, name, span, schemas, hostIsStandalone) {
    const report = REGISTRY.validateProperty(name);
    if (report.error) {
      this._diagnostics.push({
        typeCheckId: id,
        category: OutOfBandDiagnosticCategory.Error,
        code: Math.abs(ErrorCode.SCHEMA_INVALID_ATTRIBUTE),
        message: report.msg,
        start: span.start.offset,
        end: span.end.offset
      });
      return;
    }
    if (!REGISTRY.hasProperty(tagName, name, schemas)) {
      const decorator = hostIsStandalone ? '@Component' : '@NgModule';
      const schemasStr = `'${decorator}.schemas'`;
      let errorMsg = `Can't bind to '${name}' since it isn't a known property of '${tagName}'.`;
      if (tagName.startsWith('ng-')) {
        errorMsg += `\n1. If '${name}' is an Angular directive, then add 'CommonModule' to the '${decorator}.imports' of this component.` + `\n2. To allow any property add 'NO_ERRORS_SCHEMA' to the ${schemasStr} of this component.`;
      } else if (tagName.indexOf('-') > -1) {
        errorMsg += `\n1. If '${tagName}' is an Angular component and it has '${name}' input, then verify that it is ${hostIsStandalone ? "included in the '@Component.imports' of this component" : 'part of this module'}.` + `\n2. If '${tagName}' is a Web Component then add 'CUSTOM_ELEMENTS_SCHEMA' to the ${schemasStr} of this component to suppress this message.` + `\n3. To allow any property add 'NO_ERRORS_SCHEMA' to the ${schemasStr} of this component.`;
      }
      this._diagnostics.push({
        typeCheckId: id,
        category: OutOfBandDiagnosticCategory.Error,
        code: Math.abs(ErrorCode.SCHEMA_INVALID_ATTRIBUTE),
        message: errorMsg,
        start: span.start.offset,
        end: span.end.offset
      });
    }
  }
  checkHostElementProperty(id, element, name, span, schemas) {
    const report = REGISTRY.validateProperty(name);
    if (report.error) {
      this._diagnostics.push({
        typeCheckId: id,
        category: OutOfBandDiagnosticCategory.Error,
        code: Math.abs(ErrorCode.SCHEMA_INVALID_ATTRIBUTE),
        message: report.msg,
        start: span.start.offset,
        end: span.end.offset
      });
      return;
    }
    for (const tagName of element.tagNames) {
      if (REGISTRY.hasProperty(tagName, name, schemas)) {
        continue;
      }
      const errorMessage = `Can't bind to '${name}' since it isn't a known property of '${tagName}'.`;
      this._diagnostics.push({
        typeCheckId: id,
        category: OutOfBandDiagnosticCategory.Error,
        code: Math.abs(ErrorCode.SCHEMA_INVALID_ATTRIBUTE),
        message: errorMessage,
        start: span.start.offset,
        end: span.end.offset
      });
      break;
    }
  }
  checkTemplateElementEvent(id, tagName, eventName, span, schemas, hasComponent) {
    if (!UNCLAIMED_EVENT_CANDIDATE_REGEX.test(eventName) || !/[A-Z]/.test(eventName)) {
      return;
    }
    if (REGISTRY.isKnownEventOfAnyElement(eventName)) {
      return;
    }
    if (schemas.some(schema => schema.name === NO_ERRORS_SCHEMA.name || schema.name === CUSTOM_ELEMENTS_SCHEMA.name && !hasComponent)) {
      return;
    }
    const errorMsg = `Event '${eventName}' is not emitted by any directive applied to '${tagName}' and it isn't a known native DOM event.` + `\n1. If '${eventName}' is an output of a directive, make sure the directive is applied to the element and check the output's name for typos.` + `\n2. If you're listening to a custom event dispatched by a descendant element, dash-separated event names (e.g. 'my-event') are exempt from this check.` + `\n3. To disable this check entirely, set 'strictUnclaimedEventNames' to false or remove it from the compiler options.`;
    this._diagnostics.push({
      typeCheckId: id,
      category: OutOfBandDiagnosticCategory.Error,
      code: ErrorCode.UNCLAIMED_EVENT_BINDING,
      message: errorMsg,
      start: span.start.offset,
      end: span.end.offset
    });
  }
}

const versionSubDomain = VERSION.major !== '0' ? `v${VERSION.major}.` : '';
const EXTENDED_ERROR_DETAILS_PAGE_BASE_URL = `https://${versionSubDomain}angular.dev/extended-diagnostics`;
function formatExtendedError(code, message) {
  const fullCode = `NG${Math.abs(code)}`;
  const details = `Find more at ${EXTENDED_ERROR_DETAILS_PAGE_BASE_URL}/${fullCode}`;
  if (!message) {
    return details;
  }
  const separator = /[.,;!?\n]$/.test(message) ? '' : '.';
  return `${message}${separator} ${details}`;
}
class TemplateCheckWithVisitor {
  run(ctx, component, template) {
    const visitor = new TemplateVisitor(ctx, component, this);
    return visitor.getDiagnostics(template);
  }
}
class TemplateVisitor extends CombinedRecursiveAstVisitor {
  ctx;
  component;
  check;
  diagnostics = [];
  constructor(ctx, component, check) {
    super();
    this.ctx = ctx;
    this.component = component;
    this.check = check;
  }
  visit(node) {
    this.diagnostics.push(...this.check.visitNode(this.ctx, this.component, node));
    super.visit(node);
  }
  visitTemplate(template) {
    const isInlineTemplate = template.tagName && isNgTemplate(template.tagName);
    this.visitAllTemplateNodes(template.attributes);
    if (isInlineTemplate) {
      this.visitAllTemplateNodes(template.inputs);
      this.visitAllTemplateNodes(template.outputs);
    }
    this.visitAllTemplateNodes(template.templateAttrs);
    this.visitAllTemplateNodes(template.variables);
    this.visitAllTemplateNodes(template.references);
    this.visitAllTemplateNodes(template.children);
  }
  getDiagnostics(template) {
    this.diagnostics = [];
    this.visitAllTemplateNodes(template);
    return this.diagnostics;
  }
}

function areLiteralMapsEqual(a, b) {
  const aIsEmpty = a === null || a.keys.length === 0;
  const bIsEmpty = b === null || b.keys.length === 0;
  if (aIsEmpty && bIsEmpty) return true;
  if (aIsEmpty || bIsEmpty) return false;
  if (a.keys.length !== b.keys.length) return false;
  const bMap = new Map();
  for (let i = 0; i < b.keys.length; i++) {
    const bKey = b.keys[i];
    if (bKey.kind !== 'property') continue;
    const bVal = b.values[i];
    bMap.set(bKey.key, bVal instanceof LiteralPrimitive ? bVal.value : null);
  }
  for (let i = 0; i < a.keys.length; i++) {
    const aKey = a.keys[i];
    if (aKey.kind !== 'property') continue;
    const aVal = a.values[i];
    const aValue = aVal instanceof LiteralPrimitive ? aVal.value : null;
    if (!bMap.has(aKey.key)) return false;
    if (bMap.get(aKey.key) !== aValue) return false;
  }
  return true;
}
function getTimedTriggerValue(trigger) {
  if (trigger instanceof TmplAstTimerDeferredTrigger) {
    return trigger.delay;
  }
  return trigger.timeout;
}
function formatTimedTrigger(trigger) {
  if (trigger instanceof TmplAstTimerDeferredTrigger) {
    return `timer(${trigger.delay}ms)`;
  }
  return trigger.timeout === null ? 'idle' : `idle(${trigger.timeout}ms)`;
}
function getWhenExpressionSource(trigger) {
  const value = trigger.value;
  return value instanceof ASTWithSource && value.source !== null ? value.source.trim() : null;
}
class DeferTriggerMisconfiguration extends TemplateCheckWithVisitor {
  code = ErrorCode.DEFER_TRIGGER_MISCONFIGURATION;
  visitNode(ctx, _component, node) {
    if (!(node instanceof TmplAstDeferredBlock)) return [];
    const mainKeys = Object.keys(node.triggers);
    const prefetchKeys = Object.keys(node.prefetchTriggers);
    const mains = mainKeys.map(k => node.triggers[k]).filter(t => t !== undefined && t !== null);
    const prefetches = prefetchKeys.map(k => node.prefetchTriggers[k]).filter(t => t !== undefined && t !== null);
    const diags = [];
    const hasImmediateMain = mains.some(t => t instanceof TmplAstImmediateDeferredTrigger);
    if (hasImmediateMain) {
      if (mains.length > 1) {
        const msg = `The 'immediate' trigger makes additional triggers redundant.`;
        diags.push(ctx.makeTemplateDiagnostic(node.sourceSpan, formatExtendedError(ErrorCode.DEFER_TRIGGER_MISCONFIGURATION, msg)));
      }
      if (prefetches.length > 0) {
        const msg = `Prefetch triggers have no effect because 'immediate' executes earlier.`;
        diags.push(ctx.makeTemplateDiagnostic(node.sourceSpan, formatExtendedError(ErrorCode.DEFER_TRIGGER_MISCONFIGURATION, msg)));
      }
    }
    if (mains.length === 0 && prefetches.length > 0) {
      const msg = `Define a main trigger when using 'prefetch' triggers. ` + `Without an explicit main trigger, @defer defaults to 'idle' and prefetch may have no effect.`;
      diags.push(ctx.makeTemplateDiagnostic(node.sourceSpan, formatExtendedError(ErrorCode.DEFER_TRIGGER_MISCONFIGURATION, msg)));
    }
    if (mains.length === 1 && prefetches.length > 0) {
      const main = mains[0];
      for (const pre of prefetches) {
        const isTimerPair = main instanceof TmplAstTimerDeferredTrigger && pre instanceof TmplAstTimerDeferredTrigger;
        const isIdlePair = main instanceof TmplAstIdleDeferredTrigger && pre instanceof TmplAstIdleDeferredTrigger;
        if (isTimerPair || isIdlePair) {
          const mainVal = getTimedTriggerValue(main);
          const preVal = getTimedTriggerValue(pre);
          const sameUntimedIdle = mainVal == null && preVal == null;
          const comparableTimedPair = mainVal != null && preVal != null && preVal >= mainVal;
          if (!sameUntimedIdle && !comparableTimedPair) {
            continue;
          }
          const msg = `The Prefetch '${formatTimedTrigger(pre)}' is not scheduled before the main '${formatTimedTrigger(main)}',` + ` so it won't run prior to rendering. Lower the prefetch timing or remove it.`;
          diags.push(ctx.makeTemplateDiagnostic(pre.sourceSpan ?? node.sourceSpan, formatExtendedError(ErrorCode.DEFER_TRIGGER_MISCONFIGURATION, msg)));
          continue;
        }
        const isHoverTrigger = main instanceof TmplAstHoverDeferredTrigger && pre instanceof TmplAstHoverDeferredTrigger;
        const isInteractionTrigger = main instanceof TmplAstInteractionDeferredTrigger && pre instanceof TmplAstInteractionDeferredTrigger;
        const isViewportTrigger = main instanceof TmplAstViewportDeferredTrigger && pre instanceof TmplAstViewportDeferredTrigger;
        if (isHoverTrigger || isInteractionTrigger || isViewportTrigger) {
          const referencesMatch = main.reference === pre.reference;
          const optionsMatch = isViewportTrigger ? areLiteralMapsEqual(main.options, pre.options) : true;
          if (referencesMatch && optionsMatch) {
            const kindName = isHoverTrigger ? 'hover' : isInteractionTrigger ? 'interaction' : 'viewport';
            const msg = `Prefetch '${kindName}' matches the main trigger and provides no benefit. Remove the prefetch modifier.`;
            diags.push(ctx.makeTemplateDiagnostic(pre.sourceSpan ?? node.sourceSpan, formatExtendedError(ErrorCode.DEFER_TRIGGER_MISCONFIGURATION, msg)));
          }
          continue;
        }
        if (main instanceof TmplAstBoundDeferredTrigger && pre instanceof TmplAstBoundDeferredTrigger) {
          const mainSource = getWhenExpressionSource(main);
          if (mainSource !== null && mainSource === getWhenExpressionSource(pre)) {
            const msg = `Prefetch 'when' matches the main trigger and provides no benefit. Remove the prefetch modifier.`;
            diags.push(ctx.makeTemplateDiagnostic(pre.sourceSpan ?? node.sourceSpan, formatExtendedError(ErrorCode.DEFER_TRIGGER_MISCONFIGURATION, msg)));
          }
          continue;
        }
        if (main.constructor === pre.constructor && !(main instanceof TmplAstTimerDeferredTrigger)) {
          const kind = main instanceof TmplAstImmediateDeferredTrigger ? 'immediate' : main instanceof TmplAstIdleDeferredTrigger ? 'idle' : main instanceof TmplAstNeverDeferredTrigger ? 'never' : 'trigger';
          const msg = `Prefetch '${kind}' matches the main trigger and provides no benefit. Remove the prefetch modifier.`;
          diags.push(ctx.makeTemplateDiagnostic(pre.sourceSpan ?? node.sourceSpan, formatExtendedError(ErrorCode.DEFER_TRIGGER_MISCONFIGURATION, msg)));
        }
      }
    }
    return diags;
  }
}
const factory$c = {
  code: ErrorCode.DEFER_TRIGGER_MISCONFIGURATION,
  name: 'deferTriggerMisconfiguration',
  create: () => new DeferTriggerMisconfiguration()
};

const SIGNAL_INSTANCE_PROPERTIES = new Set(['set', 'update', 'asReadonly']);
const FUNCTION_INSTANCE_PROPERTIES = new Set(['name', 'length', 'prototype']);
class InterpolatedSignalCheck extends TemplateCheckWithVisitor {
  code = ErrorCode.INTERPOLATED_SIGNAL_NOT_INVOKED;
  signalMembers = new Set();
  run(ctx, component, template) {
    const members = component.classMeta.signalMembers;
    if (!members || members.length === 0) {
      return [];
    }
    this.signalMembers = new Set(members);
    try {
      return super.run(ctx, component, template);
    } finally {
      this.signalMembers = new Set();
    }
  }
  visitNode(ctx, _component, node) {
    if (node instanceof Interpolation) {
      return node.expressions.map(item => item instanceof PrefixNot ? item.expression : item).filter(item => item instanceof PropertyRead).flatMap(item => buildDiagnosticForSignal(ctx, item, this.signalMembers));
    }
    if (node instanceof TmplAstElement && node.inputs.length > 0) {
      if (ctx.boundTarget.getForeignComponent(node) !== null) {
        return [];
      }
      const directivesOfElement = ctx.boundTarget.getDirectivesOfNode(node);
      return node.inputs.flatMap(input => checkBoundAttribute(ctx, directivesOfElement, input, this.signalMembers));
    }
    if (node instanceof TmplAstTemplate && node.tagName && isNgTemplate(node.tagName)) {
      const directivesOfElement = ctx.boundTarget.getDirectivesOfNode(node);
      const inputDiagnostics = node.inputs.flatMap(input => checkBoundAttribute(ctx, directivesOfElement, input, this.signalMembers));
      const templateAttrDiagnostics = node.templateAttrs.flatMap(attr => {
        if (!(attr instanceof TmplAstBoundAttribute)) {
          return [];
        }
        return checkBoundAttribute(ctx, directivesOfElement, attr, this.signalMembers);
      });
      return inputDiagnostics.concat(templateAttrDiagnostics);
    }
    if (node instanceof TmplAstIfBlock) {
      return node.branches.map(branch => branch.expression).filter(expr => expr instanceof ASTWithSource).map(expr => expr.ast instanceof PrefixNot ? expr.ast.expression : expr.ast).filter(ast => ast instanceof PropertyRead).flatMap(item => buildDiagnosticForSignal(ctx, item, this.signalMembers));
    }
    if (node instanceof TmplAstSwitchBlock && node.expression instanceof ASTWithSource) {
      const expression = node.expression.ast instanceof PrefixNot ? node.expression.ast.expression : node.expression.ast;
      if (expression instanceof PropertyRead) {
        return buildDiagnosticForSignal(ctx, expression, this.signalMembers);
      }
    }
    return [];
  }
}
function checkBoundAttribute(ctx, directivesOfElement, node, signalMembers) {
  if (directivesOfElement !== null && directivesOfElement.some(dir => dir.inputs.getByBindingPropertyName(node.name) !== null)) {
    return [];
  }
  if (!(node.value instanceof ASTWithSource)) {
    return [];
  }
  const propertyReads = getPropertyReads(node.value.ast);
  if (propertyReads.length === 0) {
    return [];
  }
  if (node.type === BindingType.Property || node.type === BindingType.Class || node.type === BindingType.Style || node.type === BindingType.Attribute || node.type === BindingType.Animation || node.type === BindingType.LegacyAnimation) {
    return propertyReads.flatMap(nodeAst => buildDiagnosticForSignal(ctx, nodeAst, signalMembers));
  }
  return [];
}
function getPropertyReads(ast) {
  if (ast instanceof PrefixNot) {
    return ast.expression instanceof PropertyRead ? [ast.expression] : [];
  }
  if (ast instanceof PropertyRead) {
    return [ast];
  }
  if (ast instanceof Conditional) {
    return [...getPropertyReads(ast.condition), ...getPropertyReads(ast.trueExp), ...getPropertyReads(ast.falseExp)];
  }
  if (ast instanceof ParenthesizedExpression) {
    return getPropertyReads(ast.expression);
  }
  if (ast instanceof NonNullAssert) {
    return getPropertyReads(ast.expression);
  }
  return [];
}
function buildDiagnosticForSignal(ctx, node, signalMembers) {
  if (isKnownSignalExpression(node, ctx, signalMembers)) {
    const errorString = formatExtendedError(ErrorCode.INTERPOLATED_SIGNAL_NOT_INVOKED, `${node.name} is a function and should be invoked: ${node.name}()}`);
    return [ctx.makeTemplateDiagnostic(node.nameSpan, errorString)];
  }
  if (!FUNCTION_INSTANCE_PROPERTIES.has(node.name) && !SIGNAL_INSTANCE_PROPERTIES.has(node.name)) {
    return [];
  }
  if (!(node.receiver instanceof PropertyRead)) {
    return [];
  }
  if (isKnownSignalExpression(node.receiver, ctx, signalMembers)) {
    const errorString = formatExtendedError(ErrorCode.INTERPOLATED_SIGNAL_NOT_INVOKED, `${node.receiver.name} is a function and should be invoked: ${node.receiver.name}()`);
    return [ctx.makeTemplateDiagnostic(node.receiver.nameSpan, errorString)];
  }
  return [];
}
function isKnownSignalExpression(node, ctx, signalMembers) {
  const path = resolveComponentMemberPath(node, ctx, new Set());
  return path !== null && signalMembers.has(path);
}
function resolveComponentMemberPath(ast, ctx, visited) {
  while (ast instanceof ASTWithSource || ast instanceof ParenthesizedExpression || ast instanceof NonNullAssert) {
    ast = ast instanceof ASTWithSource ? ast.ast : ast.expression;
  }
  if (!(ast instanceof PropertyRead) && !(ast instanceof SafePropertyRead)) {
    return null;
  }
  if (ast.receiver instanceof ThisReceiver) {
    return ast.name;
  }
  if (ast.receiver instanceof ImplicitReceiver) {
    const target = ctx.boundTarget.getExpressionTarget(ast);
    if (target === null) {
      return ast.name;
    }
    if (target instanceof TmplAstLetDeclaration) {
      if (visited.has(target)) {
        return null;
      }
      visited.add(target);
      return resolveComponentMemberPath(target.value, ctx, visited);
    }
    if (target instanceof TmplAstReference) {
      return null;
    }
    return null;
  }
  const receiverPath = resolveComponentMemberPath(ast.receiver, ctx, visited);
  if (receiverPath === null) {
    return null;
  }
  return `${receiverPath}.${ast.name}`;
}
const factory$b = {
  code: ErrorCode.INTERPOLATED_SIGNAL_NOT_INVOKED,
  name: 'interpolatedSignalNotInvoked',
  create: () => new InterpolatedSignalCheck()
};

class InvalidBananaInBoxCheck extends TemplateCheckWithVisitor {
  code = ErrorCode.INVALID_BANANA_IN_BOX;
  visitNode(ctx, _component, node) {
    if (!(node instanceof TmplAstBoundEvent)) return [];
    const name = node.name;
    if (!name.startsWith('[') || !name.endsWith(']')) return [];
    const boundSyntax = node.sourceSpan.toString();
    const expectedBoundSyntax = boundSyntax.replace(`(${name})`, `[(${name.slice(1, -1)})]`);
    const diagnostic = ctx.makeTemplateDiagnostic(node.sourceSpan, formatExtendedError(ErrorCode.INVALID_BANANA_IN_BOX, `In the two-way binding syntax the parentheses should be inside the brackets, ex. '${expectedBoundSyntax}'`));
    return [diagnostic];
  }
}
const factory$a = {
  code: ErrorCode.INVALID_BANANA_IN_BOX,
  name: 'invalidBananaInBox',
  create: () => new InvalidBananaInBoxCheck()
};

const KNOWN_CONTROL_FLOW_DIRECTIVES$1 = new Map([['ngIf', {
  directive: 'NgIf',
  builtIn: '@if'
}], ['ngFor', {
  directive: 'NgFor',
  builtIn: '@for'
}], ['ngSwitchCase', {
  directive: 'NgSwitchCase',
  builtIn: '@switch with @case'
}], ['ngSwitchDefault', {
  directive: 'NgSwitchDefault',
  builtIn: '@switch with @default'
}]]);
class MissingControlFlowDirectiveCheck extends TemplateCheckWithVisitor {
  code = ErrorCode.MISSING_CONTROL_FLOW_DIRECTIVE;
  run(ctx, component, template) {
    if (!component.isStandalone) {
      return [];
    }
    return super.run(ctx, component, template);
  }
  visitNode(ctx, _component, node) {
    if (!(node instanceof TmplAstTemplate)) return [];
    const controlFlowAttr = node.templateAttrs.find(attr => KNOWN_CONTROL_FLOW_DIRECTIVES$1.has(attr.name));
    if (!controlFlowAttr) return [];
    const matchingDirs = ctx.boundTarget.getDirectivesOfNode(node);
    if (matchingDirs && matchingDirs.length > 0) {
      return [];
    }
    const sourceSpan = controlFlowAttr.keySpan || controlFlowAttr.sourceSpan;
    const directiveAndBuiltIn = KNOWN_CONTROL_FLOW_DIRECTIVES$1.get(controlFlowAttr.name);
    const errorMessage = formatExtendedError(ErrorCode.MISSING_CONTROL_FLOW_DIRECTIVE, `The \`*${controlFlowAttr.name}\` directive was used in the template, ` + `but neither the \`${directiveAndBuiltIn?.directive}\` directive nor the \`CommonModule\` was imported. ` + `Use Angular's built-in control flow ${directiveAndBuiltIn?.builtIn} or ` + `make sure that either the \`${directiveAndBuiltIn?.directive}\` directive or the \`CommonModule\` ` + `is included in the \`@Component.imports\` array of this component.`);
    return [ctx.makeTemplateDiagnostic(sourceSpan, errorMessage)];
  }
}
const factory$9 = {
  code: ErrorCode.MISSING_CONTROL_FLOW_DIRECTIVE,
  name: 'missingControlFlowDirective',
  create: () => new MissingControlFlowDirectiveCheck()
};

class MissingNgForOfLetCheck extends TemplateCheckWithVisitor {
  code = ErrorCode.MISSING_NGFOROF_LET;
  visitNode(ctx, _component, node) {
    if (!(node instanceof TmplAstTemplate)) {
      return [];
    }
    if (node.templateAttrs.length === 0) {
      return [];
    }
    const attr = node.templateAttrs.find(x => x.name === 'ngFor');
    if (attr === undefined) {
      return [];
    }
    if (node.variables.length > 0) {
      return [];
    }
    const errorString = formatExtendedError(ErrorCode.MISSING_NGFOROF_LET, `Your ngFor is missing a value. Did you forget to add the \`let\` keyword?`);
    return [ctx.makeTemplateDiagnostic(attr.sourceSpan, errorString)];
  }
}
const factory$8 = {
  code: ErrorCode.MISSING_NGFOROF_LET,
  name: 'missingNgForOfLet',
  create: () => new MissingNgForOfLetCheck()
};

const KNOWN_CONTROL_FLOW_DIRECTIVES = new Set(['ngIf', 'ngFor', 'ngForOf', 'ngForTrackBy', 'ngSwitchCase', 'ngSwitchDefault', 'ngIfThen', 'ngIfElse']);
class MissingStructuralDirectiveCheck extends TemplateCheckWithVisitor {
  code = ErrorCode.MISSING_STRUCTURAL_DIRECTIVE;
  run(ctx, component, template) {
    if (!component.isStandalone) {
      return [];
    }
    return super.run(ctx, component, template);
  }
  visitNode(ctx, _component, node) {
    if (!(node instanceof TmplAstTemplate)) return [];
    const customStructuralDirective = node.templateAttrs.find(attr => !KNOWN_CONTROL_FLOW_DIRECTIVES.has(attr.name));
    if (!customStructuralDirective) return [];
    const matchingDirs = ctx.boundTarget.getDirectivesOfNode(node);
    const hasStructuralDirective = matchingDirs?.some(dir => dir.selector?.includes(`[${customStructuralDirective.name}]`));
    if (hasStructuralDirective) return [];
    const sourceSpan = customStructuralDirective.keySpan || customStructuralDirective.sourceSpan;
    const errorMessage = formatExtendedError(ErrorCode.MISSING_STRUCTURAL_DIRECTIVE, `A structural directive \`${customStructuralDirective.name}\` was used in the template ` + `without a corresponding import in the component. ` + `Make sure that the directive is included in the \`@Component.imports\` array of this component.`);
    return [ctx.makeTemplateDiagnostic(sourceSpan, errorMessage)];
  }
}
const factory$7 = {
  code: ErrorCode.MISSING_STRUCTURAL_DIRECTIVE,
  name: 'missingStructuralDirective',
  create: () => new MissingStructuralDirectiveCheck()
};

const CSS_LENGTH_PROPERTIES = new Set(['width', 'height', 'min-width', 'min-height', 'max-width', 'max-height', 'margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'padding', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'block-size', 'inline-size', 'min-block-size', 'min-inline-size', 'max-block-size', 'max-inline-size', 'margin-block', 'margin-block-start', 'margin-block-end', 'margin-inline', 'margin-inline-start', 'margin-inline-end', 'padding-block', 'padding-block-start', 'padding-block-end', 'padding-inline', 'padding-inline-start', 'padding-inline-end', 'border-width', 'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width', 'border-radius', 'border-top-left-radius', 'border-top-right-radius', 'border-bottom-right-radius', 'border-bottom-left-radius', 'border-start-start-radius', 'border-start-end-radius', 'border-end-start-radius', 'border-end-end-radius', 'border-block-start-width', 'border-block-end-width', 'border-block-width', 'border-inline-start-width', 'border-inline-end-width', 'border-inline-width', 'border-spacing', 'outline-width', 'outline-offset', 'top', 'right', 'bottom', 'left', 'inset', 'inset-block-start', 'inset-block-end', 'inset-inline-start', 'inset-inline-end', 'font-size', 'letter-spacing', 'word-spacing', 'text-indent', 'text-decoration-thickness', 'text-underline-offset', 'vertical-align', 'gap', 'row-gap', 'column-gap', 'column-width', 'column-rule-width', 'flex-basis', 'grid-template-columns', 'grid-template-rows', 'grid-auto-columns', 'grid-auto-rows', 'grid-gap', 'background-size', 'background-position', 'background-position-x', 'background-position-y', 'object-position', 'transform-origin', 'perspective', 'perspective-origin', 'translate', 'scroll-margin', 'scroll-margin-top', 'scroll-margin-right', 'scroll-margin-bottom', 'scroll-margin-left', 'scroll-margin-block', 'scroll-margin-block-start', 'scroll-margin-block-end', 'scroll-margin-inline', 'scroll-margin-inline-start', 'scroll-margin-inline-end', 'scroll-padding', 'scroll-padding-top', 'scroll-padding-right', 'scroll-padding-bottom', 'scroll-padding-left', 'scroll-padding-block', 'scroll-padding-block-start', 'scroll-padding-block-end', 'scroll-padding-inline', 'scroll-padding-inline-start', 'scroll-padding-inline-end', 'offset-anchor', 'offset-distance', 'offset-position', 'view-timeline-inset', 'shape-margin']);
class NumericCssPropertyRequiresUnitCheck extends TemplateCheckWithVisitor {
  code = ErrorCode.NUMERIC_CSS_PROPERTY_REQUIRES_UNIT;
  visitNode(ctx, _component, node) {
    if (!(node instanceof TmplAstBoundAttribute)) return [];
    if (node.type !== BindingType.Style) return [];
    if (node.unit) return [];
    if (!CSS_LENGTH_PROPERTIES.has(hyphenate(node.name))) return [];
    const ast = node.value instanceof ASTWithSource ? node.value.ast : node.value;
    const value = getNumericValue(ast);
    if (value === null || value === 0) return [];
    const diagnostic = ctx.makeTemplateDiagnostic(node.keySpan, formatExtendedError(ErrorCode.NUMERIC_CSS_PROPERTY_REQUIRES_UNIT, `Binding a number to the CSS property '${node.name}' will have no effect. ` + `CSS requires units for length values. ` + `For example, use [style.${node.name}.px]="${value}" or ` + `[style.${node.name}]="'${value}px'" instead.`));
    return [diagnostic];
  }
}
function hyphenate(name) {
  return name.replace(/[a-z][A-Z]/g, v => v.charAt(0) + '-' + v.charAt(1)).toLowerCase();
}
function getNumericValue(ast) {
  if (ast instanceof Unary && (ast.operator === '-' || ast.operator === '+')) {
    const value = getNumericValue(ast.expr);
    return value !== null && ast.operator === '-' ? -value : value;
  }
  if (!(ast instanceof LiteralPrimitive)) return null;
  if (typeof ast.value === 'number') return ast.value;
  if (typeof ast.value === 'string' && ast.value.trim() !== '') {
    const value = Number(ast.value);
    return isNaN(value) ? null : value;
  }
  return null;
}
const factory$6 = {
  code: ErrorCode.NUMERIC_CSS_PROPERTY_REQUIRES_UNIT,
  name: 'numericCssPropertyRequiresUnit',
  create: () => new NumericCssPropertyRequiresUnitCheck()
};

const NG_SKIP_HYDRATION_ATTR_NAME = 'ngSkipHydration';
class NgSkipHydrationSpec extends TemplateCheckWithVisitor {
  code = ErrorCode.SKIP_HYDRATION_NOT_STATIC;
  visitNode(ctx, _component, node) {
    if (node instanceof TmplAstBoundAttribute && node.name === NG_SKIP_HYDRATION_ATTR_NAME) {
      const errorString = formatExtendedError(ErrorCode.SKIP_HYDRATION_NOT_STATIC, `ngSkipHydration should not be used as a binding`);
      return [ctx.makeTemplateDiagnostic(node.sourceSpan, errorString)];
    }
    const acceptedValues = ['true', ''];
    if (node instanceof TmplAstTextAttribute && node.name === NG_SKIP_HYDRATION_ATTR_NAME && !acceptedValues.includes(node.value) && node.value !== undefined) {
      const errorString = formatExtendedError(ErrorCode.SKIP_HYDRATION_NOT_STATIC, `ngSkipHydration only accepts "true" or "" as value or no value at all. For example 'ngSkipHydration="true"' or 'ngSkipHydration'`);
      return [ctx.makeTemplateDiagnostic(node.sourceSpan, errorString)];
    }
    return [];
  }
}
const factory$5 = {
  code: ErrorCode.SKIP_HYDRATION_NOT_STATIC,
  name: 'skipHydrationNotStatic',
  create: () => new NgSkipHydrationSpec()
};

const STYLE_SUFFIXES = ['px', '%', 'em'];
const SUFFIX_ERROR_MSG = formatExtendedError(ErrorCode.SUFFIX_NOT_SUPPORTED, `The ${STYLE_SUFFIXES.map(suffix => `'.${suffix}'`).join(', ')} suffixes are only supported on style bindings`);
class SuffixNotSupportedCheck extends TemplateCheckWithVisitor {
  code = ErrorCode.SUFFIX_NOT_SUPPORTED;
  visitNode(ctx, _component, node) {
    if (!(node instanceof TmplAstBoundAttribute)) return [];
    if (node.type !== BindingType.Attribute || !STYLE_SUFFIXES.some(suffix => node.name.endsWith(`.${suffix}`))) {
      return [];
    }
    return [ctx.makeTemplateDiagnostic(node.keySpan, SUFFIX_ERROR_MSG)];
  }
}
const factory$4 = {
  code: ErrorCode.SUFFIX_NOT_SUPPORTED,
  name: 'suffixNotSupported',
  create: () => new SuffixNotSupportedCheck()
};

class TextAttributeNotBindingSpec extends TemplateCheckWithVisitor {
  code = ErrorCode.TEXT_ATTRIBUTE_NOT_BINDING;
  visitNode(ctx, _component, node) {
    if (!(node instanceof TmplAstTextAttribute)) return [];
    const name = node.name;
    if (!name.startsWith('attr.') && !name.startsWith('style.') && !name.startsWith('class.')) {
      return [];
    }
    let errorString;
    if (name.startsWith('attr.')) {
      const staticAttr = name.replace('attr.', '');
      errorString = `Static attributes should be written without the 'attr.' prefix.`;
      if (node.value) {
        errorString += ` For example, ${staticAttr}="${node.value}".`;
      }
    } else {
      const expectedKey = `[${name}]`;
      const expectedValue = node.value === 'true' || node.value === 'false' ? node.value : `'${node.value}'`;
      errorString = 'Attribute, style, and class bindings should be enclosed with square braces.';
      if (node.value) {
        errorString += ` For example, '${expectedKey}="${expectedValue}"'.`;
      }
      errorString = formatExtendedError(ErrorCode.TEXT_ATTRIBUTE_NOT_BINDING, errorString);
    }
    return [ctx.makeTemplateDiagnostic(node.sourceSpan, errorString)];
  }
}
const factory$3 = {
  code: ErrorCode.TEXT_ATTRIBUTE_NOT_BINDING,
  name: 'textAttributeNotBinding',
  create: () => new TextAttributeNotBindingSpec()
};

class UninvokedFunctionInEventBindingSpec extends TemplateCheckWithVisitor {
  code = ErrorCode.UNINVOKED_FUNCTION_IN_EVENT_BINDING;
  visitNode(ctx, component, node) {
    if (!(node instanceof TmplAstBoundEvent)) return [];
    if (node.type !== ParsedEventType.Regular && node.type !== ParsedEventType.LegacyAnimation) {
      return [];
    }
    if (!(node.handler instanceof ASTWithSource)) return [];
    if (node.handler.ast instanceof Chain) {
      return node.handler.ast.expressions.flatMap(expression => assertExpressionInvoked(expression, node, ctx));
    }
    if (node.handler.ast instanceof Conditional) {
      const {
        trueExp,
        falseExp
      } = node.handler.ast;
      return [trueExp, falseExp].flatMap(expression => assertExpressionInvoked(expression, node, ctx));
    }
    return assertExpressionInvoked(node.handler.ast, node, ctx);
  }
}
function assertExpressionInvoked(expression, node, ctx) {
  if (expression instanceof Call || expression instanceof SafeCall) {
    return [];
  }
  if (expression instanceof ArrowFunction) {
    const errorString = 'Arrow function will not be invoked in this event listener. Did you intend to call a method?';
    return [ctx.makeTemplateDiagnostic(node.sourceSpan, errorString)];
  }
  return [];
}
const factory$2 = {
  code: ErrorCode.UNINVOKED_FUNCTION_IN_EVENT_BINDING,
  name: 'uninvokedFunctionInEventBinding',
  create: () => new UninvokedFunctionInEventBindingSpec()
};

class UnparenthesizedNullishCoalescing extends TemplateCheckWithVisitor {
  code = ErrorCode.UNPARENTHESIZED_NULLISH_COALESCING;
  visitNode(ctx, _component, node) {
    if (node instanceof Binary) {
      if (node.operation === '&&' || node.operation === '||') {
        if (node.left instanceof Binary && node.left.operation === '??' || node.right instanceof Binary && node.right.operation === '??') {
          const diagnostic = ctx.makeTemplateDiagnostic(node.sourceSpan, formatExtendedError(ErrorCode.UNPARENTHESIZED_NULLISH_COALESCING, `Parentheses are required to disambiguate precedence when mixing '??' with '&&' and '||'`));
          return [diagnostic];
        }
      }
    }
    return [];
  }
}
const factory$1 = {
  code: ErrorCode.UNPARENTHESIZED_NULLISH_COALESCING,
  name: 'unparenthesizedNullishCoalescing',
  create: () => new UnparenthesizedNullishCoalescing()
};

class UnusedLetDeclarationCheck extends TemplateCheckWithVisitor {
  code = ErrorCode.UNUSED_LET_DECLARATION;
  analysis = new Map();
  run(ctx, component, template) {
    super.run(ctx, component, template);
    const diagnostics = [];
    const {
      allLetDeclarations,
      usedLetDeclarations
    } = this.getAnalysis(component);
    for (const decl of allLetDeclarations) {
      if (!usedLetDeclarations.has(decl)) {
        diagnostics.push(ctx.makeTemplateDiagnostic(decl.sourceSpan, formatExtendedError(ErrorCode.UNUSED_LET_DECLARATION, `@let ${decl.name} is declared but its value is never read.`)));
      }
    }
    this.analysis.clear();
    return diagnostics;
  }
  visitNode(ctx, component, node) {
    if (node instanceof TmplAstLetDeclaration) {
      this.getAnalysis(component).allLetDeclarations.add(node);
    } else if (node instanceof AST) {
      const unwrappedNode = node instanceof ASTWithSource ? node.ast : node;
      const target = ctx.boundTarget.getExpressionTarget(unwrappedNode);
      if (target !== null && target instanceof TmplAstLetDeclaration) {
        this.getAnalysis(component).usedLetDeclarations.add(target);
      }
    }
    return [];
  }
  getAnalysis(component) {
    if (!this.analysis.has(component)) {
      this.analysis.set(component, {
        allLetDeclarations: new Set(),
        usedLetDeclarations: new Set()
      });
    }
    return this.analysis.get(component);
  }
}
const factory = {
  code: ErrorCode.UNUSED_LET_DECLARATION,
  name: 'unusedLetDeclaration',
  create: () => new UnusedLetDeclarationCheck()
};

class ExtendedTemplateCheckerImpl {
  templateChecks;
  constructor(templateCheckFactories, options) {
    this.templateChecks = new Map();
    for (const factory of templateCheckFactories) {
      const category = diagnosticLabelToCategory(options?.extendedDiagnostics?.checks?.[factory.name] ?? options?.extendedDiagnostics?.defaultCategory ?? 'warning');
      if (category === null) {
        continue;
      }
      const check = factory.create(options);
      if (check === null) {
        continue;
      }
      this.templateChecks.set(check, category);
    }
  }
  getDiagnosticsForComponent(typeCheckId, component, boundTarget) {
    const template = component.templateNodes;
    const diagnostics = [];
    for (const [check, category] of this.templateChecks.entries()) {
      const ctx = {
        boundTarget,
        makeTemplateDiagnostic: (span, message, relatedInformation) => {
          const start = span instanceof ParseSourceSpan ? span.start.offset : span.start;
          const end = span instanceof ParseSourceSpan ? span.end.offset : span.end;
          return {
            typeCheckId,
            category,
            code: Math.abs(check.code),
            message,
            start,
            end,
            ...(relatedInformation ? {
              relatedInformation
            } : {})
          };
        }
      };
      diagnostics.push(...deduplicateDiagnostics(check.run(ctx, component, template)));
    }
    return diagnostics;
  }
}
function deduplicateDiagnostics(diagnostics) {
  const seen = new Set();
  return diagnostics.filter(diag => {
    const key = JSON.stringify([diag.typeCheckId, diag.sourceFilePath, diag.start, diag.end, diag.code, diag.category, diag.message]);
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}
function diagnosticLabelToCategory(label) {
  switch (label) {
    case 'warning':
      return OutOfBandDiagnosticCategory.Warning;
    case 'error':
      return OutOfBandDiagnosticCategory.Error;
    case 'suppress':
      return null;
    default:
      return assertNever(label);
  }
}
function assertNever(value) {
  throw new Error(`Unexpected call to 'assertNever()' with value:\n${value}`);
}

function checkUnusedStandaloneImports(typeCheckId, category, comp, boundTarget, filePath) {
  const component = comp.classMeta.component;
  if (!comp.isStandalone || !component?.resolvedImportEntries?.length) {
    return [];
  }
  const importEntries = component.resolvedImportEntries;
  const usedDirectives = boundTarget.getUsedDirectives();
  const usedPipes = new Set(boundTarget.getUsedPipes());
  const isUsedDirective = entry => {
    return usedDirectives.some(dir => {
      const ref = dir.ref;
      if (entry.filePath != null && ref.nodeFilePath != null) {
        return ref.nodeFilePath === entry.filePath && dir.name === entry.name;
      }
      return dir.name === entry.name;
    });
  };
  const unused = [];
  for (const entry of importEntries) {
    if ((entry.declarationType === 'component' || entry.declarationType === 'directive') && entry.isStandalone !== false && !isUsedDirective(entry) && !entry.isPotentialShared) {
      unused.push(entry);
    } else if (entry.declarationType === 'pipe' && entry.isStandalone !== false && entry.pipeName != null && !usedPipes.has(entry.pipeName) && !entry.isPotentialShared) {
      unused.push(entry);
    }
  }
  if (unused.length === 0) {
    return [];
  }
  if (unused.length === importEntries.length && component.importsKeySpan != null) {
    return [{
      typeCheckId,
      category,
      code: ErrorCode.UNUSED_STANDALONE_IMPORTS,
      message: 'All imports are unused',
      start: component.importsKeySpan.start,
      end: component.importsKeySpan.end,
      sourceFilePath: filePath
    }];
  }
  const fallbackSpan = component.importsFactorySpan ?? component.rawImportsSpan ?? comp.classMeta.span;
  return unused.map(entry => {
    const span = entry.usageSpan ?? fallbackSpan;
    return {
      typeCheckId,
      category,
      code: ErrorCode.UNUSED_STANDALONE_IMPORTS,
      message: `${entry.name} is not used within the template of ${comp.className}`,
      start: span.start,
      end: span.end,
      sourceFilePath: filePath
    };
  });
}

const ALL_DIAGNOSTIC_FACTORIES = [factory$a, factory$9, factory$3, factory$8, factory$7, factory$4, factory$b, factory$2, factory, factory$5, factory$1, factory$c, factory$6];
function runExtendedDiagnostics(typeCheckId, comp, boundTarget, filePath, options, templateCheckFactories = ALL_DIAGNOSTIC_FACTORIES, strictTemplates = true, unusedStandaloneImports = options?.checks?.unusedStandaloneImports ?? options?.defaultCategory ?? 'warning') {
  const diagnostics = [];
  const unusedStandaloneImportsCat = diagnosticLabelToCategory(unusedStandaloneImports);
  if (unusedStandaloneImportsCat !== null) {
    diagnostics.push(...checkUnusedStandaloneImports(typeCheckId, unusedStandaloneImportsCat, comp, boundTarget, filePath));
  }
  if (strictTemplates) {
    const extendedTemplateChecker = new ExtendedTemplateCheckerImpl(templateCheckFactories, {
      extendedDiagnostics: options
    });
    diagnostics.push(...extendedTemplateChecker.getDiagnosticsForComponent(typeCheckId, comp, boundTarget));
  }
  return diagnostics;
}

const GENERIC_TEMPLATE_ERROR_CODE = 8000;
class OutOfBandDiagnosticRecorderImpl {
  _diagnostics = [];
  recordedPipes = new Set();
  get diagnostics() {
    return this._diagnostics;
  }
  pushDiagnostic(typeCheckId, message, span, category = OutOfBandDiagnosticCategory.Error, code, relatedInformation) {
    let start;
    let end;
    if (span instanceof ParseSourceSpan) {
      start = span.start.offset;
      end = span.end.offset;
    } else {
      start = span.start;
      end = span.end;
    }
    this._diagnostics.push({
      typeCheckId,
      message,
      start,
      end,
      category,
      code: code !== undefined ? Math.abs(code) : undefined,
      ...(relatedInformation && relatedInformation.length > 0 ? {
        relatedInformation
      } : {})
    });
  }
  error(id, message, span, code = GENERIC_TEMPLATE_ERROR_CODE) {
    this.pushDiagnostic(id, message, span, OutOfBandDiagnosticCategory.Error, code);
  }
  missingReferenceTarget(id, ref) {
    this.pushDiagnostic(id, `No directive found with exportAs '${ref.value.trim()}'.`, ref.valueSpan || ref.sourceSpan, OutOfBandDiagnosticCategory.Error, ErrorCode.MISSING_REFERENCE_TARGET);
  }
  missingPipe(id, ast) {
    if (this.recordedPipes.has(ast)) {
      return;
    }
    this.pushDiagnostic(id, `No pipe found with name '${ast.name}'.`, ast.nameSpan, OutOfBandDiagnosticCategory.Error, ErrorCode.MISSING_PIPE);
    this.recordedPipes.add(ast);
  }
  deferredPipeUsedEagerly(id, ast, currentBlockName = null, declaredBlocks = null) {
    if (this.recordedPipes.has(ast)) {
      return;
    }
    let errorMsg;
    if (currentBlockName !== null && declaredBlocks !== null && declaredBlocks.length > 0) {
      errorMsg = `Pipe '${ast.name}' was imported via \`@Component.deferredImports\` under block '${declaredBlocks.join(', ')}', ` + `but is used in a \`@defer\` block configured for '${currentBlockName}'. ` + `To fix this, add '${ast.name}' to 'deferredImports.${currentBlockName}'.`;
    } else {
      errorMsg = `Pipe '${ast.name}' was imported via \`@Component.deferredImports\`, ` + `but was used outside of a \`@defer\` block in a template. To fix this, either ` + `use the '${ast.name}' pipe inside of a \`@defer\` block or import this dependency ` + `using the \`@Component.imports\` field.`;
    }
    this.pushDiagnostic(id, errorMsg, ast.nameSpan, OutOfBandDiagnosticCategory.Error, ErrorCode.DEFERRED_PIPE_USED_EAGERLY);
    this.recordedPipes.add(ast);
  }
  deferredComponentUsedEagerly(id, element, dirMeta, currentBlockName = null, declaredBlocks = null) {
    const elementName = element instanceof TmplAstElement ? element.name : element.tagName ?? 'ng-template';
    const kind = dirMeta?.isComponent ? 'Component' : 'Directive';
    const name = dirMeta?.name ?? elementName;
    const usage = dirMeta?.isComponent ? `used as element '${elementName}'` : `used on element '${elementName}'`;
    let errorMsg;
    if (currentBlockName !== null && declaredBlocks !== null && declaredBlocks.length > 0) {
      errorMsg = `${kind} '${name}' (${usage}) was imported via \`@Component.deferredImports\` ` + `under block '${declaredBlocks.join(', ')}', but is used in a \`@defer\` block configured for '${currentBlockName}'. ` + `To fix this, add '${name}' to 'deferredImports.${currentBlockName}'.`;
    } else {
      errorMsg = `${kind} '${name}' (${usage}) was imported via \`@Component.deferredImports\`, ` + `but was used outside of a \`@defer\` block in a template. To fix this, either ` + `use the '${elementName}' element inside of a \`@defer\` block or ` + `import '${name}' using the \`@Component.imports\` field.`;
    }
    const startSourceSpan = element.startSourceSpan ?? element.sourceSpan;
    this.pushDiagnostic(id, errorMsg, startSourceSpan, OutOfBandDiagnosticCategory.Error, ErrorCode.DEFERRED_DIRECTIVE_USED_EAGERLY);
  }
  duplicateTemplateVar(id, variable, firstDecl) {
    this.pushDiagnostic(id, `Cannot redeclare variable '${variable.name}' as it was previously declared elsewhere for the same template.`, variable.sourceSpan, OutOfBandDiagnosticCategory.Error, ErrorCode.DUPLICATE_VARIABLE_DECLARATION, [{
      message: `The variable '${firstDecl.name}' was first declared here.`,
      start: firstDecl.sourceSpan.start.offset,
      end: firstDecl.sourceSpan.end.offset
    }]);
  }
  suboptimalTypeInference(id, variables) {
    let diagnosticVar = null;
    for (const variable of variables) {
      if (diagnosticVar === null || variable.value === '' || variable.value === '$implicit') {
        diagnosticVar = variable;
      }
    }
    if (diagnosticVar === null) return;
    let varIdentification = `'${diagnosticVar.name}'`;
    if (variables.length === 2) {
      varIdentification += ` (and 1 other)`;
    } else if (variables.length > 2) {
      varIdentification += ` (and ${variables.length - 1} others)`;
    }
    this.pushDiagnostic(id, `This structural directive supports advanced type inference, but the current compiler ` + `configuration prevents its usage. The variable ${varIdentification} will have type ` + `'any' as a result.\n\nConsider enabling the 'strictTemplates' option in your ` + `tsconfig.json for better type inference within this template.`, diagnosticVar.keySpan, OutOfBandDiagnosticCategory.Warning, ErrorCode.SUGGEST_SUBOPTIMAL_TYPE_INFERENCE);
  }
  splitTwoWayBinding(id, input, output, inputConsumer, outputConsumer) {
    const relatedInformation = [];
    if (inputConsumer.ref.nodeNameSpan && inputConsumer.ref.nodeFilePath) {
      relatedInformation.push({
        message: `The property half of the binding is to the '${inputConsumer.name}' ${inputConsumer.isComponent ? 'component' : 'directive'}.`,
        start: inputConsumer.ref.nodeNameSpan.start,
        end: inputConsumer.ref.nodeNameSpan.end,
        sourceFilePath: inputConsumer.ref.nodeFilePath
      });
    }
    if (outputConsumer instanceof TmplAstElement) {
      let message = `The event half of the binding is to a native event called '${input.name}' on the <${outputConsumer.name}> DOM element.`;
      if (!isDeclarationFilePath(inputConsumer.ref.nodeFilePath)) {
        message += `\n \n Are you missing an output declaration called '${output.name}'?`;
      }
      relatedInformation.push({
        message,
        start: outputConsumer.sourceSpan.start.offset + 1,
        end: outputConsumer.sourceSpan.start.offset + outputConsumer.name.length + 1
      });
    } else if (outputConsumer.ref.nodeNameSpan && outputConsumer.ref.nodeFilePath) {
      relatedInformation.push({
        message: `The event half of the binding is to the '${outputConsumer.name}' ${outputConsumer.isComponent ? 'component' : 'directive'}.`,
        start: outputConsumer.ref.nodeNameSpan.start,
        end: outputConsumer.ref.nodeNameSpan.end,
        sourceFilePath: outputConsumer.ref.nodeFilePath
      });
    }
    this.pushDiagnostic(id, `The property and event halves of the two-way binding '${input.name}' are not bound ` + `to the same target.\n            ` + `Find more at https://angular.dev/guide/templates/two-way-binding`, input.keySpan, OutOfBandDiagnosticCategory.Error, ErrorCode.SPLIT_TWO_WAY_BINDING, relatedInformation);
  }
  missingRequiredInputs(id, element, directiveName, isComponent, inputAliases) {
    const aliasString = inputAliases.map(n => `'${n}'`).join(', ');
    const type = isComponent ? 'component' : 'directive';
    this.pushDiagnostic(id, `Required input${inputAliases.length === 1 ? '' : 's'} ${aliasString} from ${type} ${directiveName} must be specified.`, this.getTagNameSpan(element), OutOfBandDiagnosticCategory.Error, ErrorCode.MISSING_REQUIRED_INPUTS);
  }
  illegalForLoopTrackAccess(id, block, access) {
    const messageVars = [block.item, ...(block.contextVariables || []).filter(v => v.value === '$index')].map(v => `'${v.name}'`).join(', ');
    this.pushDiagnostic(id, `Cannot access '${access.name}' inside of a track expression. ` + `Only ${messageVars} and properties on the containing component are available to this expression.`, access.sourceSpan, OutOfBandDiagnosticCategory.Error, ErrorCode.ILLEGAL_FOR_LOOP_TRACK_ACCESS);
  }
  inaccessibleDeferredTriggerElement(id, trigger) {
    if (trigger.reference === null) {
      this.pushDiagnostic(id, `Trigger cannot find reference. Make sure that the @defer block has a @placeholder with at least one root element node.`, trigger.sourceSpan, OutOfBandDiagnosticCategory.Error, ErrorCode.INACCESSIBLE_DEFERRED_TRIGGER_ELEMENT);
    } else {
      this.pushDiagnostic(id, `Trigger cannot find reference "${trigger.reference}".\nCheck that an element ` + `with #${trigger.reference} exists in the same template and it's accessible ` + `from the @defer block.\nDeferred blocks can only access triggers in same view, ` + `a parent embedded view or the root view of the @placeholder block.`, trigger.sourceSpan, OutOfBandDiagnosticCategory.Error, ErrorCode.INACCESSIBLE_DEFERRED_TRIGGER_ELEMENT);
    }
  }
  controlFlowPreventingContentProjection(id, category, node, componentName, selector, controlFlowNode, preservesWhitespaces) {
    const blockName = controlFlowNode?.nameSpan?.toString().trim() || 'block';
    let msg = `Node matches the "${selector}" slot of the "${componentName}" component, but will not be projected into the specific slot because the surrounding ${blockName} has more than one node at its root. To project the node in the right slot, you can:\n\n` + `1. Wrap the content of the ${blockName} block in an <ng-container ngProjectAs="${selector}"> to explicitly target the "${selector}" slot. Use this when all nodes in the block should be projected into the same slot.\n` + `2. Split the content of the ${blockName} block across multiple ${blockName} blocks such that each one only has a single projectable node at its root. Use this when nodes in the block target different slots.\n` + `3. Remove all content from the ${blockName} block, except for the node being projected.\n`;
    if (preservesWhitespaces) {
      msg += '\nNote: the host component has `preserveWhitespaces: true` which may cause whitespace to affect content projection.\n';
    }
    msg += '\nThis check can be disabled using the `extendedDiagnostics.checks.controlFlowPreventingContentProjection = "suppress"` compiler option.';
    this.pushDiagnostic(id, msg, node.startSourceSpan, category, ErrorCode.CONTROL_FLOW_PREVENTING_CONTENT_PROJECTION);
  }
  illegalWriteToLetDeclaration(id, node, target) {
    this.pushDiagnostic(id, `Cannot assign to @let declaration '${target.name}'.`, node.sourceSpan, OutOfBandDiagnosticCategory.Error, ErrorCode.ILLEGAL_LET_WRITE);
  }
  letUsedBeforeDefinition(id, node, target) {
    this.pushDiagnostic(id, `Cannot read @let declaration '${target.name}' before it has been defined.`, node.sourceSpan, OutOfBandDiagnosticCategory.Error, ErrorCode.LET_USED_BEFORE_DEFINITION);
  }
  conflictingDeclaration(id, decl) {
    this.pushDiagnostic(id, `Cannot declare @let called '${decl.name}' as there is another symbol in the template with the same name.`, decl.sourceSpan, OutOfBandDiagnosticCategory.Error, ErrorCode.CONFLICTING_LET_DECLARATION);
  }
  deferImplicitTriggerMissingPlaceholder(id, trigger) {
    this.pushDiagnostic(id, 'Trigger with no target can only be placed on an @defer that has a @placeholder block', trigger.sourceSpan, OutOfBandDiagnosticCategory.Error, ErrorCode.DEFER_IMPLICIT_TRIGGER_MISSING_PLACEHOLDER);
  }
  deferImplicitTriggerInvalidPlaceholder(id, trigger) {
    this.pushDiagnostic(id, 'Trigger with no target can only be placed on an @defer that has a ' + '@placeholder block with exactly one root element node', trigger.sourceSpan, OutOfBandDiagnosticCategory.Error, ErrorCode.DEFER_IMPLICIT_TRIGGER_INVALID_PLACEHOLDER);
  }
  formFieldUnsupportedBinding(id, node) {
    let message;
    if (node instanceof TmplAstBoundAttribute) {
      let name;
      if (node.type === BindingType.Property) {
        name = `[${node.name}]`;
      } else if (node.type === BindingType.Attribute) {
        name = `[attr.${node.name}]`;
      } else if (node.type === BindingType.TwoWay) {
        name = `[(${node.name})]`;
      } else {
        name = node.name;
      }
      message = `Binding to '${name}' is not allowed on nodes using the '[formField]' directive`;
    } else {
      message = `Setting the '${node.name}' attribute is not allowed on nodes using the '[formField]' directive`;
    }
    this.pushDiagnostic(id, message, node.sourceSpan, OutOfBandDiagnosticCategory.Error, ErrorCode.FORM_FIELD_UNSUPPORTED_BINDING);
  }
  multipleMatchingComponents(id, element, componentNames) {
    const names = componentNames.map(n => `'${n}'`).join(', ');
    this.pushDiagnostic(id, `Multiple components match node with tagname ${element.name}: ${names}.`, element.startSourceSpan, OutOfBandDiagnosticCategory.Error, ErrorCode.MULTIPLE_MATCHING_COMPONENTS);
  }
  conflictingHostDirectiveBinding(id, node, directiveName, kind, classPropertyName, aliases) {
    const message = `${kind === 'input' ? 'Input' : 'Output'} declared in ${directiveName}.${classPropertyName} ` + `is exposed under the following conflicting names: ${aliases.map(a => `"${a}"`).join(', ')}. ` + `An ${kind} can only be exposed under a single name.`;
    this.pushDiagnostic(id, message, this.getTagNameSpan(node), OutOfBandDiagnosticCategory.Error, ErrorCode.CONFLICTING_HOST_DIRECTIVE_BINDING);
  }
  getTagNameSpan(node) {
    let name;
    if (node instanceof TmplAstElement) {
      name = node.name;
    } else {
      name = null;
    }
    if (name === null) {
      return node.startSourceSpan;
    }
    const start = node.startSourceSpan.start.moveBy(1);
    const end = node.startSourceSpan.end.moveBy(start.offset + name.length - node.startSourceSpan.end.offset);
    return new ParseSourceSpan(start, end);
  }
}

function getTemplateSemanticsDiagnostics(typeCheckId, nodes, boundTarget) {
  const diagnostics = [];
  const expressionVisitor = new ExpressionsSemanticsVisitor(typeCheckId, boundTarget, diagnostics);
  const templateVisitor = new TemplateSemanticsVisitor(expressionVisitor);
  for (const node of nodes) {
    node.visit(templateVisitor);
  }
  return diagnostics;
}
class TemplateSemanticsVisitor extends TmplAstRecursiveVisitor {
  expressionVisitor;
  constructor(expressionVisitor) {
    super();
    this.expressionVisitor = expressionVisitor;
  }
  visitBoundEvent(event) {
    super.visitBoundEvent(event);
    event.handler.visit(this.expressionVisitor, event);
  }
}
class ExpressionsSemanticsVisitor extends RecursiveAstVisitor {
  typeCheckId;
  boundTarget;
  diagnostics;
  constructor(typeCheckId, boundTarget, diagnostics) {
    super();
    this.typeCheckId = typeCheckId;
    this.boundTarget = boundTarget;
    this.diagnostics = diagnostics;
  }
  visitBinary(ast, context) {
    if (Binary.isAssignmentOperation(ast.operation) && ast.left instanceof PropertyRead) {
      this.checkForIllegalWriteInEventBinding(ast.left, context);
    }
    super.visitBinary(ast, context);
  }
  visitUnary(ast, context) {
    if (Unary.isUpdateOperation(ast.operator)) {
      const target = unwrapWriteTarget(ast.expr);
      if (target instanceof PropertyRead) {
        this.checkForIllegalWriteInEventBinding(target, context);
      }
    }
    super.visitUnary(ast, context);
  }
  checkForIllegalWriteInEventBinding(ast, context) {
    if (!this.shouldCheckForIllegalWrites(ast, context)) {
      return;
    }
    const target = this.boundTarget.getExpressionTarget(ast);
    if (target instanceof TmplAstVariable) {
      this.reportIllegalWrite(context, target, `Cannot use variable '${target.name}' as the left-hand side of an assignment expression. Template variables are read-only.`);
    }
  }
  reportIllegalWrite(event, target, message) {
    const span = target.valueSpan || target.sourceSpan;
    this.diagnostics.push({
      typeCheckId: this.typeCheckId,
      category: OutOfBandDiagnosticCategory.Error,
      code: ErrorCode.WRITE_TO_READ_ONLY_VARIABLE,
      message,
      start: event.handlerSpan.start.offset,
      end: event.handlerSpan.end.offset,
      relatedInformation: [{
        message: `'${target.name}' is declared here.`,
        start: span.start.offset,
        end: span.end.offset
      }]
    });
  }
  shouldCheckForIllegalWrites(ast, context) {
    return context instanceof TmplAstBoundEvent && (ast.receiver instanceof ImplicitReceiver || ast.receiver instanceof ThisReceiver);
  }
}

const TCB_TEMPLATE_SOURCES_COMMENT_PREFIX = 'ngp-tcb-template-sources:';
function getTcbTemplateSource(component) {
  if (!component) {
    return null;
  }
  if (component.templateUrl != null) {
    return {
      ...(component.className ? {
        className: component.className
      } : {}),
      templateFile: component.templateUrl.resolvedPath,
      ...(component.templateUrlSpan ? {
        templateUrlExpression: {
          start: component.templateUrlSpan.start,
          end: component.templateUrlSpan.end
        }
      } : {})
    };
  }
  const expressionSpan = component.templateSpan;
  if (component.templateContentSpan != null || expressionSpan == null) {
    return null;
  }
  return {
    ...(component.className ? {
      className: component.className
    } : {}),
    templateExpression: {
      start: expressionSpan.start,
      end: expressionSpan.end
    }
  };
}
function serializeTcbTemplateSources(templateSources) {
  if (Object.keys(templateSources).length === 0) {
    return '';
  }
  const json = JSON.stringify(templateSources).split('*/').join('*\\/');
  return `\n/*${TCB_TEMPLATE_SOURCES_COMMENT_PREFIX}${json}*/\n`;
}
function buildTypeCheckingConfig(options = {}, enableTemplateTypeChecker = false, usePoisonedData = false) {
  enableTemplateTypeChecker = enableTemplateTypeChecker || Boolean(options._enableTemplateTypeChecker);
  const strictTemplates = options.strictTemplates !== false;
  let typeCheckingConfig;
  if (strictTemplates) {
    typeCheckingConfig = {
      applyTemplateContextGuards: true,
      checkTemplateBodies: true,
      alwaysCheckSchemaInTemplateBodies: true,
      checkTypeOfInputBindings: true,
      honorAccessModifiersForInputBindings: false,
      checkControlFlowBodies: true,
      strictNullInputBindings: true,
      checkTypeOfAttributes: true,
      checkTypeOfDomBindings: false,
      checkTypeOfOutputEvents: true,
      checkTypeOfAnimationEvents: true,
      checkTypeOfDomEvents: true,
      checkTypeOfDomReferences: true,
      checkTypeOfNonDomReferences: true,
      checkTypeOfPipes: true,
      strictSafeNavigationTypes: true,
      useContextGenericType: true,
      strictLiteralTypes: true,
      enableTemplateTypeChecker,
      useInlineTypeConstructors: false,
      controlFlowPreventingContentProjection: options.extendedDiagnostics?.checks?.controlFlowPreventingContentProjection ?? options.extendedDiagnostics?.defaultCategory ?? 'warning',
      unusedStandaloneImports: options.unusedStandaloneImports ?? options.extendedDiagnostics?.checks?.unusedStandaloneImports ?? options.extendedDiagnostics?.defaultCategory ?? 'warning',
      allowSignalsInTwoWayBindings: true,
      allowDomEventAssertion: true,
      checkUnclaimedEventNames: false,
      checkUnknownElements: false,
      checkTypeOfNgTemplateBindings: false
    };
  } else {
    typeCheckingConfig = {
      applyTemplateContextGuards: false,
      checkTemplateBodies: false,
      checkControlFlowBodies: false,
      alwaysCheckSchemaInTemplateBodies: !!options.annotateForClosureCompiler,
      checkTypeOfInputBindings: false,
      strictNullInputBindings: false,
      honorAccessModifiersForInputBindings: false,
      checkTypeOfAttributes: false,
      checkTypeOfDomBindings: false,
      checkTypeOfOutputEvents: false,
      checkTypeOfAnimationEvents: false,
      checkTypeOfDomEvents: false,
      checkTypeOfDomReferences: false,
      checkTypeOfNonDomReferences: false,
      checkTypeOfPipes: false,
      strictSafeNavigationTypes: false,
      useContextGenericType: false,
      strictLiteralTypes: false,
      enableTemplateTypeChecker,
      useInlineTypeConstructors: false,
      controlFlowPreventingContentProjection: options.extendedDiagnostics?.checks?.controlFlowPreventingContentProjection ?? options.extendedDiagnostics?.defaultCategory ?? 'warning',
      unusedStandaloneImports: options.unusedStandaloneImports ?? options.extendedDiagnostics?.checks?.unusedStandaloneImports ?? options.extendedDiagnostics?.defaultCategory ?? 'warning',
      allowSignalsInTwoWayBindings: true,
      allowDomEventAssertion: true,
      checkUnclaimedEventNames: false,
      checkUnknownElements: false,
      checkTypeOfNgTemplateBindings: false
    };
  }
  if (options.strictInputTypes !== undefined) {
    typeCheckingConfig.checkTypeOfInputBindings = options.strictInputTypes;
    typeCheckingConfig.applyTemplateContextGuards = options.strictInputTypes;
  }
  if (options.strictInputAccessModifiers !== undefined) {
    typeCheckingConfig.honorAccessModifiersForInputBindings = options.strictInputAccessModifiers;
  }
  if (options.strictNullInputTypes !== undefined) {
    typeCheckingConfig.strictNullInputBindings = options.strictNullInputTypes;
  }
  if (options.strictOutputEventTypes !== undefined) {
    typeCheckingConfig.checkTypeOfOutputEvents = options.strictOutputEventTypes;
    typeCheckingConfig.checkTypeOfAnimationEvents = options.strictOutputEventTypes;
  }
  if (options.strictDomEventTypes !== undefined) {
    typeCheckingConfig.checkTypeOfDomEvents = options.strictDomEventTypes;
  }
  if (options.strictSafeNavigationTypes !== undefined) {
    typeCheckingConfig.strictSafeNavigationTypes = options.strictSafeNavigationTypes;
  }
  if (options.strictDomLocalRefTypes !== undefined) {
    typeCheckingConfig.checkTypeOfDomReferences = options.strictDomLocalRefTypes;
  }
  if (options.strictAttributeTypes !== undefined) {
    typeCheckingConfig.checkTypeOfAttributes = options.strictAttributeTypes;
  }
  if (options.strictContextGenerics !== undefined) {
    typeCheckingConfig.useContextGenericType = options.strictContextGenerics;
  }
  if (options.strictLiteralTypes !== undefined) {
    typeCheckingConfig.strictLiteralTypes = options.strictLiteralTypes;
  }
  if (options.strictUnclaimedEventNames !== undefined) {
    typeCheckingConfig.checkUnclaimedEventNames = options.strictUnclaimedEventNames;
  }
  if (options.strictUnknownElements !== undefined) {
    typeCheckingConfig.checkUnknownElements = options.strictUnknownElements;
  }
  if (options.strictNgTemplateTypes !== undefined) {
    typeCheckingConfig.checkTypeOfNgTemplateBindings = options.strictNgTemplateTypes;
  }
  typeCheckingConfig.typeCheckHostBindings = options.typeCheckHostBindings ?? true;
  typeCheckingConfig.usePoisonedData = usePoisonedData || Boolean(options._compilePoisonedComponents);
  typeCheckingConfig.extendedDiagnostics = options.extendedDiagnostics;
  return typeCheckingConfig;
}
function printStatements(expressions) {
  let result = '';
  for (const expr of expressions) {
    result += `${expr.print()};\n`;
  }
  return result;
}
class TcbImportManager {
  namespaceAliasConflicts;
  imports = new Map();
  nextIndex = 0;
  constructor(namespaceAliasConflicts = new Set()) {
    this.namespaceAliasConflicts = namespaceAliasConflicts;
  }
  addImport(moduleSpecifier) {
    let alias = this.imports.get(moduleSpecifier);
    if (alias === undefined) {
      alias = allocateNamespaceAlias(this.nextIndex++, this.namespaceAliasConflicts);
      this.imports.set(moduleSpecifier, alias);
    }
    return alias;
  }
  generateImportStatements() {
    let result = '';
    for (const [moduleSpecifier, alias] of this.imports) {
      result += `import * as ${alias} from '${escapeModuleSpecifier(moduleSpecifier)}';\n`;
    }
    return result;
  }
}
function qualifyTypeParameters(params, env, defaultModuleSpecifier) {
  if (!params || params.length === 0) {
    return params ? [] : undefined;
  }
  return params.map(param => {
    const typeRefs = param.typeRefs;
    if (!typeRefs || typeRefs.length === 0) {
      return param;
    }
    const sortedRefs = [...typeRefs].sort((a, b) => (b.span?.start ?? 0) - (a.span?.start ?? 0));
    let representation = param.representation;
    let representationWithDefault = param.representationWithDefault;
    for (const ref of sortedRefs) {
      const mod = ref.moduleSpecifier || defaultModuleSpecifier;
      if (!mod || !ref.span) continue;
      const qualified = env.referenceExternalSymbol(mod, ref.symbol).print();
      const {
        start,
        end
      } = ref.span;
      if (start <= representation.length && end <= representation.length) {
        representation = representation.slice(0, start) + qualified + representation.slice(end);
      }
      if (start <= representationWithDefault.length && end <= representationWithDefault.length) {
        representationWithDefault = representationWithDefault.slice(0, start) + qualified + representationWithDefault.slice(end);
      }
    }
    return {
      ...param,
      representation,
      representationWithDefault
    };
  });
}
function generateGenericArgs(typeParameters) {
  if (typeParameters === undefined || typeParameters.length === 0) {
    return '';
  }
  return `<${typeParameters.map(param => param.name).join(', ')}>`;
}
function typeParametersWithDefaultTypes(params) {
  if (params === undefined || params.length === 0) {
    return '';
  }
  return `<${params.map(param => param.representationWithDefault).join(', ')}>`;
}
function constructTypeCtorParameter(env, meta, typeRef, typeRefWithGenerics) {
  let initType = null;
  const plainKeys = [];
  const coercedKeys = [];
  const signalInputKeys = [];
  for (const {
    classPropertyName,
    transformType,
    isSignal
  } of meta.fields.inputs) {
    if (isSignal) {
      signalInputKeys.push(TcbExpr.quoteAndEscape(classPropertyName));
    } else if (!meta.coercedInputFields.has(classPropertyName)) {
      plainKeys.push(TcbExpr.quoteAndEscape(classPropertyName));
    } else {
      const propName = `ngAcceptInputType_${classPropertyName}`;
      const isUnsafe = isUnsafeObjectKey(classPropertyName);
      const access = isUnsafe ? `[${TcbExpr.quoteAndEscape(propName)}]` : `.${propName}`;
      const coercionType = transformType !== undefined ? transformType : `typeof ${typeRef}${access}`;
      coercedKeys.push(`${isUnsafe ? TcbExpr.quoteAndEscape(classPropertyName) : classPropertyName}: ${coercionType}`);
    }
  }
  if (plainKeys.length > 0) {
    initType = `Pick<${typeRefWithGenerics}, ${plainKeys.join(' | ')}>`;
  }
  if (coercedKeys.length > 0) {
    let coercedLiteral = '{\n';
    for (const key of coercedKeys) {
      coercedLiteral += `${key};\n`;
    }
    coercedLiteral += '}';
    initType = initType !== null ? `${initType} & ${coercedLiteral}` : coercedLiteral;
  }
  if (signalInputKeys.length > 0) {
    const keyTypeUnion = signalInputKeys.join(' | ');
    const unwrapRef = env.referenceExternalSymbol(R3Identifiers.UnwrapDirectiveSignalInputs.moduleName, R3Identifiers.UnwrapDirectiveSignalInputs.name);
    const unwrapExpr = `${unwrapRef.print()}<${typeRefWithGenerics}, ${keyTypeUnion}>`;
    initType = initType !== null ? `${initType} & ${unwrapExpr}` : unwrapExpr;
  }
  if (initType === null) {
    initType = '{}';
  }
  return `init: ${initType}`;
}
function generateTypeCtorDeclarationFn(env, meta, nodeTypeRef, typeParams) {
  const typeArgs = generateGenericArgs(typeParams);
  const typeRefWithGenerics = `${nodeTypeRef.print()}${typeArgs}`;
  const initParam = constructTypeCtorParameter(env, meta, nodeTypeRef.print(), typeRefWithGenerics);
  const typeParameters = typeParametersWithDefaultTypes(typeParams);
  let source;
  {
    const fnType = `${typeParameters}(${initParam}) => ${typeRefWithGenerics}`;
    source = `const ${meta.fnName}: ${fnType} = null!`;
  }
  return new TcbExpr(source);
}
class ImportGenerationError extends Error {}
class TcbEnvironmentImpl {
  config;
  importManager;
  isInline;
  nextIds = {
    pipeInst: 1,
    typeCtor: 1
  };
  typeCtors = new Map();
  typeCtorInputs = new Map();
  typeCtorStatements = [];
  pipeInsts = new Map();
  pipeInstStatements = [];
  constructor(config, importManager, isInline = false) {
    this.config = config;
    this.importManager = importManager;
    this.isInline = isInline;
  }
  referenceTcbValue(ref) {
    if (ref.unexportedDiagnostic !== null || ref.isLocal || ref.moduleName === null) {
      if (ref.unexportedDiagnostic !== null) {
        throw new ImportGenerationError(`Unable to import symbol ${ref.name}. ${ref.unexportedDiagnostic}`);
      }
      return new TcbExpr(ref.name);
    }
    return this.referenceExternalSymbol(ref.moduleName, ref.name);
  }
  referenceExternalSymbol(moduleName, name) {
    const alias = this.importManager.addImport(moduleName);
    return new TcbExpr(`${alias}.${name}`);
  }
  registerTypeCtorInputs(inputs) {
    for (const [key, mapping] of inputs) {
      if (!this.typeCtorInputs.has(key)) {
        this.typeCtorInputs.set(key, mapping);
      }
    }
  }
  typeCtorFor(dir) {
    if (this.typeCtors.has(dir.ref.key)) {
      return new TcbExpr(this.typeCtors.get(dir.ref.key));
    }
    if (dir.requiresInlineTypeCtor) {
      const typeCtorExpr = `${this.referenceTcbValue(dir.ref).print()}.ngTypeCtor`;
      this.typeCtors.set(dir.ref.key, typeCtorExpr);
      return new TcbExpr(typeCtorExpr);
    } else {
      const fnName = `_ctor${this.nextIds.typeCtor++}`;
      const nodeTypeRef = this.referenceTcbValue(dir.ref);
      const meta = {
        fnName,
        fields: {
          inputs: this.typeCtorInputs.get(dir.ref.key) ?? dir.inputs
        },
        coercedInputFields: dir.coercedInputFields
      };
      const typeParams = dir.typeParameters ? qualifyTypeParameters(dir.typeParameters, this, dir.ref.moduleName) : undefined;
      const typeCtor = generateTypeCtorDeclarationFn(this, meta, nodeTypeRef, typeParams);
      this.typeCtorStatements.push(typeCtor);
      this.typeCtors.set(dir.ref.key, fnName);
      return new TcbExpr(fnName);
    }
  }
  pipeInst(pipe) {
    if (this.pipeInsts.has(pipe.ref.key)) {
      return new TcbExpr(this.pipeInsts.get(pipe.ref.key));
    }
    const pipeType = this.referenceTcbValue(pipe.ref);
    const pipeInstId = `_pipe${this.nextIds.pipeInst++}`;
    this.pipeInsts.set(pipe.ref.key, pipeInstId);
    this.pipeInstStatements.push(new TcbExpr(`var ${pipeInstId} = null! as ${pipeType.print()}`));
    return new TcbExpr(pipeInstId);
  }
  getPreludeStatements() {
    if (this.isInline) {
      return [...this.pipeInstStatements, ...this.typeCtorStatements];
    }
    return [];
  }
  getFileLevelStatements() {
    return [...this.pipeInstStatements, ...this.typeCtorStatements];
  }
}
function prepareTcbTargets(filePath, tcbTargets, content, config, classes, tracer = NOOP_TRACER) {
  if (tcbTargets.length === 0) return null;
  const localClasses = new Map();
  const localClassesByNameSpan = new Map();
  const registerLocalClass = cls => {
    if (cls.className) {
      if (cls.isExported || !localClasses.get(cls.className)?.isExported) {
        localClasses.set(cls.className, cls);
      }
    }
    if (cls.nameSpan) {
      localClassesByNameSpan.set(cls.nameSpan.start, cls);
    }
  };
  if (classes) {
    for (const cls of classes) {
      registerLocalClass(cls);
    }
  } else {
    for (const target of tcbTargets) {
      registerLocalClass(target.classMeta);
    }
  }
  let requiresInline = tcbTargets.some(target => requiresInlineDeclaration(target.classMeta));
  const intermediateTargets = [];
  for (let i = 0; i < tcbTargets.length; i++) {
    const comp = tcbTargets[i];
    const typeCheckId = `tcb${i + 1}`;
    const adaptedWithInline = requiresInline;
    const adapted = adaptTcbInput(comp, typeCheckId, filePath, config, adaptedWithInline, content, tracer);
    intermediateTargets.push({
      comp,
      typeCheckId,
      ...adapted,
      adaptedWithInline
    });
    if (!requiresInline && requiresInlineTypeCheckBlock(comp, adapted.tcbMeta.boundTarget, localClasses, filePath, localClassesByNameSpan)) {
      requiresInline = true;
    }
  }
  const boundTargetMap = new Map();
  const hostElementsMap = new Map();
  const typeCheckIdMap = new Map();
  const targets = [];
  for (let i = 0; i < tcbTargets.length; i++) {
    const {
      comp,
      typeCheckId,
      adaptedWithInline
    } = intermediateTargets[i];
    const {
      tcbMeta,
      targetMeta,
      hostElement,
      typeCtorInputs
    } = requiresInline && !adaptedWithInline ? adaptTcbInput(comp, typeCheckId, filePath, config, true, content, tracer) : intermediateTargets[i];
    const classKey = makeClassKey(comp.className, comp.classMeta.span.start);
    boundTargetMap.set(classKey, tcbMeta.boundTarget);
    hostElementsMap.set(classKey, hostElement);
    typeCheckIdMap.set(classKey, typeCheckId);
    targets.push({
      comp,
      typeCheckId,
      tcbMeta,
      targetMeta,
      typeCtorInputs
    });
  }
  return {
    targets,
    boundTargetMap,
    hostElementsMap,
    typeCheckIdMap,
    requiresInline
  };
}
function generateTcbCode(filePath, preparedData, config, namespaceAliasConflicts) {
  const {
    targets,
    requiresInline
  } = preparedData;
  if (targets.length === 0) return null;
  const importManager = new TcbImportManager(requiresInline && namespaceAliasConflicts ? new Set(namespaceAliasConflicts) : undefined);
  const oobRecorder = new OutOfBandDiagnosticRecorderImpl();
  const domSchemaChecker = new RegistryDomSchemaChecker();
  const semanticsDiagnostics = [];
  const extendedDiagnostics = [];
  let code = '';
  let functionStrings = '';
  const tcbMap = new Map();
  const templateSources = {};
  const sharedEnv = !requiresInline ? new TcbEnvironmentImpl(config, importManager, false) : null;
  for (const target of targets) {
    const {
      comp,
      typeCheckId,
      tcbMeta,
      targetMeta,
      typeCtorInputs
    } = target;
    const env = sharedEnv || new TcbEnvironmentImpl(config, importManager, true);
    env.registerTypeCtorInputs(typeCtorInputs);
    const targetTypeParams = targetMeta.typeParameters ? qualifyTypeParameters(targetMeta.typeParameters, env, targetMeta.ref.moduleName) ?? null : null;
    const qualifiedTargetMeta = targetTypeParams ? {
      ...targetMeta,
      typeParameters: targetTypeParams
    } : targetMeta;
    let tcbString = '';
    try {
      tcbString = generateTypeCheckBlock(env, qualifiedTargetMeta, `_${typeCheckId}`, tcbMeta, domSchemaChecker, oobRecorder);
    } catch (e) {
      if (e instanceof ImportGenerationError) {
        oobRecorder.error(typeCheckId, e.message, {
          start: (comp.classMeta.nameSpan ?? comp.classMeta.span).start,
          end: (comp.classMeta.nameSpan ?? comp.classMeta.span).end
        }, ErrorCode.IMPORT_GENERATION_FAILURE);
      } else {
        oobRecorder.error(typeCheckId, `Error generating TCB for ${comp.className}: ${e?.message || e}`, {
          start: comp.classMeta.span.start,
          end: comp.classMeta.span.end
        });
      }
      continue;
    }
    if (!config.disabledExtendedDiagnostics) {
      semanticsDiagnostics.push(...getTemplateSemanticsDiagnostics(typeCheckId, comp.templateNodes, tcbMeta.boundTarget));
      extendedDiagnostics.push(...runExtendedDiagnostics(typeCheckId, comp, tcbMeta.boundTarget, filePath, config.extendedDiagnostics, undefined, config.checkTemplateBodies, config.unusedStandaloneImports));
    }
    functionStrings += tcbString + '\n\n';
    const classKey = makeClassKey(comp.className, comp.classMeta.span.start);
    tcbMap.set(classKey, tcbString);
    const templateSource = getTcbTemplateSource(comp.classMeta.component);
    if (templateSource !== null) {
      templateSources[typeCheckId] = templateSource;
    }
  }
  if (!requiresInline) {
    const preludeStatements = sharedEnv.getFileLevelStatements();
    const preludeStr = printStatements(preludeStatements);
    code += preludeStr + '\n' + functionStrings;
    importManager.addImport(R3Identifiers.InputSignalBrandWriteType.moduleName);
  } else {
    code += functionStrings;
  }
  const importsStr = importManager.generateImportStatements();
  return {
    code: code,
    imports: importsStr,
    tcbMap,
    templateSources,
    diagnostics: [...domSchemaChecker.diagnostics, ...oobRecorder.diagnostics, ...semanticsDiagnostics, ...extendedDiagnostics],
    isInline: requiresInline
  };
}
function combineTcbContent(tcbResult, filePath, inlineInfo) {
  const generatedComment = `/**\n * TCB for ${filePath}\n * @generated\n */\n\n`;
  const importsStr = tcbResult.imports || '';
  const separator = importsStr ? '\n' : '';
  const tcbHeader = generatedComment + importsStr + separator;
  const tcbFooter = serializeTcbTemplateSources(tcbResult.templateSources);
  if (tcbResult.isInline) {
    const {
      sourceContent,
      classes
    } = inlineInfo;
    const s = new MagicString(sourceContent);
    for (const classMeta of classes) {
      const classKey = makeClassKey(classMeta.className || '', classMeta.span.start);
      const tcbCode = tcbResult.tcbMap.get(classKey);
      if (tcbCode) {
        s.appendLeft(classMeta.span.end, '\n\n' + tcbCode);
      }
    }
    return tcbHeader + s.toString() + tcbFooter;
  } else {
    return tcbHeader + tcbResult.code + tcbFooter;
  }
}

const ForwardRefHandling = {
  None: 0,
  Unwrapped: 2
};
const DeclarationListEmitMode = {
  Direct: 0,
  Closure: 1,
  RuntimeResolved: 3
};
const DeferBlockDepsEmitMode = {
  PerBlock: 0,
  PerComponent: 1
};
const R3NgModuleMetadataKind = {
  Global: 0,
  Local: 1,
  Isolated: 2
};
const R3SelectorScopeMode = {
  Inline: 0,
  SideEffect: 1,
  Omit: 2
};
function unprocessedFile(s, filePath) {
  return {
    magicString: s,
    generateSourceMap: options => generateUnprocessedSourceMap(s, filePath, options)
  };
}
async function buildTcbTargets(filePath, content, classes, templatesByClass, options = {}, tcbConfig, dependencies, tracer) {
  const tcbTargets = [];
  const eligibleComponents = classes.filter(cls => Boolean(cls.className) && cls.component !== undefined && !cls.component.isJit && (!cls.component.isPoisoned || Boolean(tcbConfig.usePoisonedData)));
  const declarationsByClass = eligibleComponents.length > 0 ? await resolveNgContentSelectors({
    filePath,
    content,
    classes,
    components: eligibleComponents,
    templatesByClass,
    templateParseOptions: options,
    tracer,
    ...dependencies
  }) : undefined;
  for (const cls of classes) {
    const {
      className,
      component,
      directive,
      hostBindings,
      hostListeners
    } = cls;
    if (!className) {
      continue;
    }
    if (component) {
      const declarations = declarationsByClass?.get(cls);
      if (declarations === undefined) {
        continue;
      }
      const parsed = getOrParseComponentTemplate(templatesByClass, cls, component, filePath, content, options, tracer);
      const parsedSchemas = [];
      if (component.schemas) {
        for (const schema of component.schemas) {
          if (schema === 'CUSTOM_ELEMENTS_SCHEMA') {
            parsedSchemas.push({
              name: 'custom-elements'
            });
          } else if (schema === 'NO_ERRORS_SCHEMA') {
            parsedSchemas.push({
              name: 'no-errors-schema'
            });
          }
        }
      }
      tcbTargets.push({
        classMeta: cls,
        className,
        template: component.template || '',
        templateNodes: parsed.diagNodes,
        declarations,
        ownDeclaration: metadataToDeclaration(component, cls, 'component', parsed.ngContentSelectors),
        hostProperties: tcbConfig.typeCheckHostBindings === false ? [] : component.hostProperties ?? [],
        hostBindings: tcbConfig.typeCheckHostBindings === false ? [] : hostBindings ?? [],
        hostListeners: tcbConfig.typeCheckHostBindings === false ? [] : hostListeners ?? [],
        isStandalone: component.standalone,
        preserveWhitespaces: parsed.preserveWhitespaces,
        schemas: parsedSchemas,
        typeParameters: cls.typeParameters ?? null,
        pipeRegistry: buildPipeRegistry(component.resolvedDeclarations ?? []),
        foreignImports: component.foreignImports ?? null
      });
    } else if (directive) {
      if (directive.isJit || directive.isPoisoned && !tcbConfig.usePoisonedData) continue;
      if (tcbConfig.typeCheckHostBindings === false) continue;
      const {
        hostProperties,
        standalone
      } = directive;
      const hasHostBindings = hostProperties.length > 0 || hostBindings.length > 0 || hostListeners.length > 0;
      if (hasHostBindings) {
        tcbTargets.push({
          classMeta: cls,
          className,
          template: '',
          templateNodes: [],
          declarations: [],
          ownDeclaration: metadataToDeclaration(directive, cls, 'directive', null),
          hostProperties,
          hostBindings: hostBindings ?? [],
          hostListeners: hostListeners ?? [],
          isStandalone: standalone,
          schemas: [],
          typeParameters: cls.typeParameters ?? null,
          pipeRegistry: null
        });
      }
    }
  }
  return tcbTargets;
}
function mapDeps(deps, content, guards = []) {
  return deps.map(dep => {
    let token = null;
    if (dep.tokenSpan) {
      token = rawSlice(content, dep.tokenSpan, guards);
    }
    return {
      token,
      attributeNameType: null,
      host: dep.host,
      optional: dep.optional,
      self: dep.self,
      skipSelf: dep.skipSelf
    };
  });
}
async function processFile(rawCtx, filePath, content, metadata, chunkContext, fileId = 0) {
  const result = metadata || (await rawCtx.analyzer.getMetadataForFile(filePath));
  if (!result) {
    return unprocessedFile(new MagicString(content), filePath);
  }
  const {
    parsedTemplates: templatesByClass
  } = getOrCreateFileAnalysis(rawCtx.fileCache, filePath);
  const resourceMap = new Map();
  const pendingStyleUrls = new Set();
  for (const classMeta of result.classes) {
    if (!classMeta.component || !classMeta.className) continue;
    const parsed = getOrParseComponentTemplate(templatesByClass, classMeta, classMeta.component, filePath, content, rawCtx.templateParseOptions, rawCtx.tracer);
    for (const styleUrl of parsed.styleUrls) {
      pendingStyleUrls.add(styleUrl);
    }
  }
  if (pendingStyleUrls.size > 0) {
    const styleUrls = [...pendingStyleUrls];
    const resolved = await Promise.all(styleUrls.map(styleUrl => rawCtx.analyzer.readResource(filePath, styleUrl)));
    for (let i = 0; i < styleUrls.length; i++) {
      resourceMap.set(styleUrls[i], resolved[i]);
    }
  }
  const ctx = {
    ...rawCtx,
    remoteScopedClasses: chunkContext?.remoteScopedClasses || rawCtx.remoteScopedClasses || new Set(),
    cyclicClasses: chunkContext?.cyclicClasses || rawCtx.cyclicClasses || new Set(),
    metadataMap: chunkContext?.metadataMap || rawCtx.metadataMap || new Map(),
    eagerlyUsedDeclarations: chunkContext?.eagerlyUsedDeclarations || new Map()
  };
  const {
    byClass: transformedStylesByClass,
    dependencies: stylesheetDependencies
  } = ctx.transformStylesheet ? await transformFileStyles(ctx.transformStylesheet, ctx, filePath, result.classes, templatesByClass, resourceMap) : {
    byClass: undefined,
    dependencies: []
  };
  const s = new MagicString(content);
  const fileDiagnostics = [...(chunkContext?.cycleDiagnostics?.get(filePath) ?? [])];
  const referencedStyleFiles = [];
  const referencedVirtualStyleFiles = [];
  const {
    classes,
    imports: importDeclarations
  } = result;
  const printer = new ExpressionPrinter(filePath, {
    r3SymbolsSpecifier: result.r3SymbolsSpecifier,
    namespaceAliasConflicts: new Set(result.namespaceAliasConflicts),
    format: result.format
  });
  const virtualSources = new Set();
  if (result.idKind === 'virtual') {
    virtualSources.add(filePath);
  }
  for (const {
    component
  } of classes) {
    if (component?.templateUrl?.idKind === 'virtual') {
      virtualSources.add(component.templateUrl.resolvedPath);
    }
  }
  const out = new OutputSourceMapBuilder(s, printer, filePath, content, virtualSources);
  const generateSourceMap = options => out.generateMap(options);
  if (!ctx.emitDeclarationOnly) {
    insertSignalDebugNames(s, result.signalDebugNames, printer.emitTypes);
  }
  const sharedPool = new ConstantPool(ctx.isClosureCompilerEnabled);
  const deferredOnlyNames = new Set();
  const eagerlyBoundNames = new Set();
  const eagerlyReferencedNames = new Set();
  const eagerDependencyNames = new Set();
  const importsByBinding = new Map();
  for (const decl of importDeclarations) {
    for (const binding of decl.bindings) {
      importsByBinding.set(binding.local, decl);
    }
  }
  const fileExplicitlyDeferredNames = new Set();
  for (const cm of classes) {
    const comp = cm.component;
    if (!comp?.standalone) continue;
    const byBlock = Object.values(comp.deferredImportsByBlock ?? {}).flat();
    for (const ref of [...(comp.deferredImports ?? []), ...byBlock]) {
      if (ref.localAlias !== undefined) {
        fileExplicitlyDeferredNames.add(ref.localAlias);
      }
    }
  }
  const file = {
    ctx,
    filePath,
    content,
    readResource: resourceMap,
    transformedStylesByClass,
    s,
    result,
    printer,
    out,
    templatesByClass,
    sharedPool,
    importsByBinding,
    fileExplicitlyDeferredNames,
    fileDiagnostics,
    referencedStyleFiles,
    referencedVirtualStyleFiles,
    hasUnresolvedStyleLinks: false,
    compiledClasses: [],
    deferredOnlyNames,
    eagerlyBoundNames,
    eagerlyReferencedNames,
    eagerDependencyNames,
    pipelineError: undefined
  };
  const hmrUpdateModule = ctx.tracer.slice(SpanKind.Compile, () => compileClasses(file), fileId);
  if (hmrUpdateModule !== undefined) {
    return {
      magicString: s,
      generateSourceMap,
      hmrUpdateModule
    };
  }
  if (ctx.hmrUpdateTarget !== undefined) {
    return {
      magicString: s,
      generateSourceMap,
      hmrUpdateModule: null
    };
  }
  ctx.tracer.slice(SpanKind.SerializeOutput, () => serializeOutput(file), fileId);
  const returnTcb = ctx.optimize && !ctx.emitDeclarationOnly ? await generateTcb(file, fileId) : undefined;
  if (file.pipelineError !== undefined && !fileDiagnostics.some(d => d.category === 1)) {
    throw file.pipelineError;
  }
  return {
    magicString: s,
    generateSourceMap,
    tcb: returnTcb,
    diagnostics: fileDiagnostics,
    hmrUpdateModule,
    referencedStyleFiles: referencedStyleFiles.length > 0 ? referencedStyleFiles : undefined,
    referencedVirtualStyleFiles: referencedVirtualStyleFiles.length > 0 ? referencedVirtualStyleFiles : undefined,
    stylesheetDependencies: stylesheetDependencies.length > 0 ? stylesheetDependencies : undefined,
    hasUnresolvedStyleLinks: file.hasUnresolvedStyleLinks || undefined
  };
}
function describeStylesheet(context) {
  switch (context.origin) {
    case 'external':
      return `stylesheet '${context.id}'`;
    case 'component':
      return `@Component.styles[${context.index}]`;
    case 'template':
      return `template <style> block ${context.index} in '${context.containingFile}'`;
  }
}
async function transformFileStyles(transformStylesheet, ctx, filePath, classes, templatesByClass, resourceMap) {
  const byClass = new Map();
  const dependencies = new Set();
  const tasks = [];
  for (const classMeta of classes) {
    const {
      className,
      component,
      directive,
      ngModule
    } = classMeta;
    if (!component || !className) {
      continue;
    }
    if (ctx.hmrUpdateTarget !== undefined && className !== ctx.hmrUpdateTarget) {
      continue;
    }
    if (component.isJit || directive?.isJit || ngModule?.isJit) {
      continue;
    }
    if (ctx.cyclicClasses.has(`${filePath}#${className}`)) {
      continue;
    }
    const parsed = templatesByClass.get(makeClassKey(className, classMeta.span.start));
    if (!parsed || parsed.errors && parsed.errors.length > 0) {
      continue;
    }
    const templateContainingFile = component.templateUrl?.resolvedPath || filePath;
    const styles = [];
    const enqueue = (code, context) => {
      const slot = styles.push(code) - 1;
      tasks.push((async () => {
        let transformed;
        try {
          transformed = await transformStylesheet(code, context);
        } catch (e) {
          const reason = e instanceof Error ? e.message : String(e);
          throw new Error(`Failed to transform ${describeStylesheet(context)} for '${context.className}': ${reason}`, {
            cause: e
          });
        }
        if (transformed === null) {
          return;
        }
        for (const dep of transformed.dependencies ?? []) {
          dependencies.add(dep);
        }
        styles[slot] = transformed.code;
      })());
    };
    if (component.stylesFromUrls?.length) {
      const loadedStyleUrls = (component.styleUrls ?? []).filter(u => !u.isMissing);
      for (let i = 0; i < component.stylesFromUrls.length; i++) {
        const urlMeta = loadedStyleUrls[i];
        enqueue(component.stylesFromUrls[i], {
          origin: 'external',
          id: urlMeta.resolvedPath,
          idKind: urlMeta.idKind ?? 'path',
          containingFile: filePath,
          className
        });
      }
    }
    for (const styleUrl of parsed.styleUrls) {
      const resource = resourceMap.get(styleUrl) ?? null;
      if (resource?.error !== undefined || resource?.content == null) {
        continue;
      }
      enqueue(resource.content, {
        origin: 'external',
        id: resource.resolvedPath,
        idKind: resource.idKind ?? 'path',
        containingFile: templateContainingFile,
        className
      });
    }
    if (component.styles?.length) {
      for (let i = 0; i < component.styles.length; i++) {
        enqueue(component.styles[i], {
          origin: 'component',
          containingFile: filePath,
          className,
          index: i
        });
      }
    }
    for (let i = 0; i < parsed.styles.length; i++) {
      enqueue(parsed.styles[i], {
        origin: 'template',
        containingFile: templateContainingFile,
        className,
        index: i
      });
    }
    if (styles.length > 0) {
      byClass.set(classMeta, styles);
    }
  }
  if (tasks.length > 0) {
    await Promise.all(tasks);
  }
  return {
    byClass,
    dependencies: Array.from(dependencies)
  };
}
function compileClasses(file) {
  const {
    ctx,
    filePath,
    content,
    readResource,
    transformedStylesByClass,
    s,
    result,
    printer,
    out,
    templatesByClass,
    sharedPool,
    importsByBinding,
    fileExplicitlyDeferredNames,
    fileDiagnostics,
    referencedStyleFiles,
    referencedVirtualStyleFiles,
    compiledClasses,
    deferredOnlyNames,
    eagerlyBoundNames,
    eagerlyReferencedNames,
    eagerDependencyNames
  } = file;
  const {
    classes
  } = result;
  for (const classMeta of classes) {
    if (ctx.hmrUpdateTarget !== undefined && classMeta.className !== ctx.hmrUpdateTarget) {
      continue;
    }
    const {
      span,
      className,
      constructorParams,
      injectable,
      service,
      component,
      directive,
      pipe,
      hostBindings,
      hostListeners,
      ngModule
    } = classMeta;
    const {
      inputs,
      outputs,
      queries,
      viewQueries
    } = classMeta;
    const isJit = Boolean(component?.isJit || directive?.isJit || ngModule?.isJit);
    if (!isJit || !ctx.emitDeclarationOnly) {
      for (const span of classMeta.removalSpans) {
        s.remove(span.start, span.end);
      }
    }
    if (ctx.isClosureCompilerEnabled && !isJit) {
      for (const insertion of classMeta.nocollapseInsertions) {
        s.appendLeft(insertion.position, insertion.text);
      }
    }
    if (!className) continue;
    if (isJit) {
      if (!ctx.emitDeclarationOnly) {
        printer.getOrCreateNamespace('@angular/core');
        const classAnchor = classMeta.nameSpan?.start ?? span.start;
        if (constructorParams) {
          for (const param of constructorParams) {
            const hasNgDecorators = param.decorators.some(d => d.isAngular);
            if ((param.hasType || hasNgDecorators) && !param.isTypeOnly && param.typeName != null) {
              eagerlyBoundNames.add(rootBindingName(param.typeName));
            }
          }
          const ctorExpr = buildJitCtorParametersExpr(constructorParams, s);
          const nocollapse = ctx.isClosureCompilerEnabled ? '/** @nocollapse */\n  ' : '';
          out.appendLeft(span.end - 1, `\n  ${nocollapse}// @ts-ignore\n  static ctorParameters = ${printer.print(ctorExpr)};\n`, undefined, classAnchor);
        }
        const jitGuards = ctx.complianceMode ? [] : classMeta.laterDeclarationReferences;
        const propExpr = buildPropDecoratorsExpr(classMeta, s, className, jitGuards, true);
        if (propExpr !== null) {
          const nocollapse = ctx.isClosureCompilerEnabled ? '/** @nocollapse */\n  ' : '';
          out.appendLeft(span.end - 1, `\n  ${nocollapse}// @ts-ignore\n  static propDecorators${printer.emitTypes ? ': any' : ''} = ${printer.print(propExpr)};\n`, undefined, classAnchor);
        }
      }
      continue;
    }
    const deps = buildDeps(constructorParams, classMeta.usesInheritance, outputAst, s);
    const usesCtorDepsInFactory = Boolean(pipe || component || directive || ngModule || injectable && !service);
    if (usesCtorDepsInFactory && Array.isArray(deps)) {
      for (const dep of deps) {
        if (dep.token instanceof outputAst.ReadVarExpr) {
          eagerlyBoundNames.add(rootBindingName(dep.token.name));
        }
      }
    }
    let factoryGenerated = false;
    let hmrComponent = null;
    const compiledClass = {
      classMeta,
      fields: [],
      ngModule: null,
      classMetadataStmt: null,
      debugInfoStmt: null,
      hmrInitializerStmt: null
    };
    compiledClasses.push(compiledClass);
    const decoratorsToEmit = [];
    const guards = ctx.complianceMode ? [] : classMeta.laterDeclarationReferences;
    const perComponentDeferredDeps = [];
    const seenDeferredDeps = new Set();
    const compilationMode = ctx.hmrUpdateTarget != null && ctx.compilationMode === 'partial' ? 'full' : ctx.compilationMode;
    if (pipe) {
      decoratorsToEmit.push({
        decoratorName: pipe.decoratorName ?? 'Pipe',
        argsSpan: pipe.argsSpan ?? undefined
      });
      factoryGenerated = true;
      const factoryRes = compileFactory({
        name: className,
        type: {
          value: outputAst.variable(className),
          type: outputAst.variable(className)
        },
        typeArgumentCount: classMeta?.typeParameters?.length ?? 0,
        deps: deps,
        target: FactoryTarget.Pipe
      }, compilationMode);
      const pipeMeta = {
        name: className,
        type: {
          value: outputAst.variable(className),
          type: outputAst.variable(className)
        },
        pipeName: pipe.name ?? null,
        pure: pipe.pure ?? true,
        isStandalone: pipe.standalone ?? true,
        typeArgumentCount: classMeta?.typeParameters?.length ?? 0,
        deps: null
      };
      const def = compilationMode === 'partial' ? compileDeclarePipeFromMetadata(pipeMeta) : compilePipeFromMetadata(pipeMeta);
      compiledClass.fields.push({
        factory: factoryRes,
        def: {
          name: 'ɵpipe',
          def
        }
      });
      ctx.tracer.count(Counter.PipesCompiled);
    }
    if (component && !ctx.cyclicClasses.has(`${filePath}#${className}`)) {
      factoryGenerated = true;
      const {
        selector,
        template,
        standalone,
        resolvedDeclarations,
        hostDirectives} = component;
      const hostMetadata = component.hostMetadata ?? [];
      for (const hd of hostDirectives ?? []) {
        if (hd.directive.localAlias !== undefined) {
          eagerlyBoundNames.add(rootBindingName(hd.directive.localAlias));
        }
      }
      const rawImports = component.rawImportsSpan ? rawSlice(s, component.rawImportsSpan, guards) : undefined;
      const importsFactory = component.importsFactorySpan ? rawSlice(s, component.importsFactorySpan, guards) : undefined;
      const encapsulationValue = component.encapsulation ?? ViewEncapsulation.Emulated;
      let changeDetectionValue;
      if (compilationMode === 'local') {
        changeDetectionValue = component.changeDetection ? new outputAst.WrappedNodeExpr(new RawSource(component.changeDetection, component.changeDetectionSpan ? [component.changeDetectionSpan] : [])) : null;
      } else {
        changeDetectionValue = component.changeDetectionValue ?? null;
      }
      const transformedStyles = transformedStylesByClass?.get(classMeta);
      const allStyles = transformedStyles ?? [];
      if (!transformedStyles && component.stylesFromUrls) {
        allStyles.push(...component.stylesFromUrls);
      }
      const parsed = getOrParseComponentTemplate(templatesByClass, classMeta, component, filePath, content, ctx.templateParseOptions, ctx.tracer);
      if (parsed.errors && parsed.errors.length > 0) {
        for (const error of parsed.errors) {
          const span = error.span;
          let start = span.start.offset;
          let end = span.end.offset;
          if (start === end) {
            end++;
          }
          fileDiagnostics.push(withTemplateDiagnosticLocation(component, filePath, {
            category: 1,
            code: ErrorCode.TEMPLATE_PARSE_ERROR,
            messageText: error.msg,
            span: {
              start,
              end
            }
          }));
        }
        continue;
      }
      const foreignComponentNames = new Set((component.foreignImports ?? []).map(foreign => foreign.name));
      const foreignComponentDiagnostics = analyzeForeignComponentFeatures(parsed.nodes, foreignComponentNames, component.templateUrl?.resolvedPath ?? filePath);
      if (foreignComponentDiagnostics.length > 0) {
        for (const diagnostic of foreignComponentDiagnostics) {
          fileDiagnostics.push(withTemplateDiagnosticLocation(component, filePath, diagnostic));
        }
        continue;
      }
      if (component.animationsSpan && hasAnimations(parsed.nodes)) {
        fileDiagnostics.push({
          category: 1,
          code: ErrorCode.COMPONENT_ANIMATIONS_CONFLICT,
          messageText: `A component cannot have both the '@Component.animations' property (legacy animations) and use 'animate.enter' or 'animate.leave' in the template.`,
          filePath,
          span: {
            start: component.animationsSpan.start,
            end: component.animationsSpan.end
          }
        });
        continue;
      }
      for (const styleUrl of parsed.styleUrls) {
        const resource = readResource.get(styleUrl) ?? null;
        if (resource !== null && resource.resolvedPath) {
          referencedStyleFiles.push(resource.resolvedPath);
          if (resource.idKind === 'virtual') {
            referencedVirtualStyleFiles.push(resource.resolvedPath);
          }
        }
        if (resource?.error !== undefined) {
          file.hasUnresolvedStyleLinks = true;
          const span = component.templateUrlSpan ?? component.templateSpan;
          const verb = resource.resolvedPath ? 'load' : 'resolve';
          fileDiagnostics.push({
            category: 1,
            code: HOST_ERROR_CODE,
            messageText: `Failed to ${verb} stylesheet '${styleUrl}': ${resource.error}`,
            filePath,
            span: span ? {
              start: span.start,
              end: span.end
            } : undefined
          });
          continue;
        }
        if (resource?.content != null) {
          if (!transformedStyles) {
            allStyles.push(resource.content);
          }
        } else {
          file.hasUnresolvedStyleLinks = true;
          const span = component.templateUrlSpan ?? component.templateSpan;
          fileDiagnostics.push({
            category: 1,
            code: ErrorCode.COMPONENT_RESOURCE_NOT_FOUND,
            messageText: `Could not find stylesheet file '${styleUrl}' linked from the template.`,
            filePath,
            span: span ? {
              start: span.start,
              end: span.end
            } : undefined
          });
        }
      }
      if (!transformedStyles) {
        if (component.styles) {
          allStyles.push(...component.styles);
        }
        allStyles.push(...parsed.styles);
      }
      const hasStyleField = component.styleUrls != null || component.styles != null;
      const hasTemplateUrl = component.templateUrl != null;
      decoratorsToEmit.push({
        decoratorName: component.decoratorName ?? 'Component',
        argsSpan: component.argsSpan ?? undefined,
        preservedDecoratorProperties: component.preservedDecoratorProperties ?? undefined,
        resourceOverride: hasStyleField || hasTemplateUrl ? {
          inlineStyles: allStyles,
          inlineTemplate: hasTemplateUrl ? template ?? '' : null,
          stripStyleFields: hasStyleField
        } : undefined
      });
      const skipPoisonedScope = Boolean(component.isPoisoned && !ctx.tcbConfig?.usePoisonedData);
      let filteredDeclarations = skipPoisonedScope ? [] : [...(resolvedDeclarations || [])];
      const hasUnresolvedImports = !skipPoisonedScope && rawImports !== undefined;
      const isLocalCompilation = !ctx.optimize || !!ctx.emitDeclarationOnly;
      const standaloneImportMayBeForwardDeclared = standalone && !skipPoisonedScope && (resolvedDeclarations ?? []).some(d => !!d.isForwardRef);
      if (standalone && !skipPoisonedScope) {
        filteredDeclarations = filteredDeclarations.filter(d => !isLocalDeclaration(d, className, classMeta.nameSpan));
        filteredDeclarations.unshift(metadataToDeclaration(component, classMeta, 'component', parsed.ngContentSelectors));
      }
      const matcher = new SelectorMatcher();
      const metaToDecl = new Map();
      const registerSelectable = (decl, selector) => {
        const meta = createDirectiveMeta(decl, undefined, undefined, filePath);
        metaToDecl.set(meta, decl);
        matcher.addSelectables(CssSelector.parse(selector), [meta]);
      };
      for (const decl of filteredDeclarations) {
        if (decl.selector) {
          registerSelectable(decl, decl.selector);
        }
      }
      const binder = new R3TargetBinder(matcher, createForeignComponentMatcher(component.foreignImports));
      const bound = ctx.tracer.slice(SpanKind.TemplateBind, () => binder.bind({
        template: parsed.nodes
      }));
      const toDecls = metas => metas.map(meta => metaToDecl.get(meta)).filter(decl => decl !== undefined);
      const pipeNameToDecl = new Map();
      for (const decl of filteredDeclarations) {
        if (decl.declarationType === 'pipe' && decl.pipeName) {
          pipeNameToDecl.set(decl.pipeName, decl);
        }
      }
      const deferBlocksMap = new Map();
      const usedDirectiveDecls = new Set(toDecls(bound.getUsedDirectives()));
      const usedPipes = new Set(bound.getUsedPipes());
      const eagerlyUsedDirectiveDecls = new Set(toDecls(bound.getEagerlyUsedDirectives()));
      const eagerlyUsedPipes = new Set(bound.getEagerlyUsedPipes());
      if (ctx.enableHmr) {
        for (const decl of filteredDeclarations) {
          if (decl.declarationType === 'component' && isLocalDeclaration(decl, className, classMeta.nameSpan)) {
            continue;
          }
          if (decl.isExplicitlyDeferred) {
            continue;
          }
          if (decl.declarationType === 'pipe') {
            if (decl.pipeName) {
              usedPipes.add(decl.pipeName);
              eagerlyUsedPipes.add(decl.pipeName);
            }
          } else {
            usedDirectiveDecls.add(decl);
            eagerlyUsedDirectiveDecls.add(decl);
          }
        }
      }
      const usedDirectivesAndModules = filteredDeclarations.filter(d => d.declarationType === 'ngmodule' || d.declarationType !== 'pipe' && usedDirectiveDecls.has(d));
      const usedPipeDecls = Array.from(pipeNameToDecl.values()).filter(d => d.pipeName != null && usedPipes.has(d.pipeName));
      const usedDeclarations = [...usedDirectivesAndModules, ...usedPipeDecls];
      const hasBlockSpecificImports = component?.deferredImportsByBlock != null;
      const hasDeferredImportsField = hasBlockSpecificImports || component?.deferredImports != null;
      const deferBlocks = bound.getDeferBlocks();
      if (!skipPoisonedScope || isLocalCompilation) {
        for (const block of deferBlocks) {
          const blockName = block.definedName ?? null;
          if (hasBlockSpecificImports) {
            if (blockName === null) {
              fileDiagnostics.push({
                category: 1,
                code: ErrorCode.DEFER_BLOCK_MISSING_NAME_PARAMETER,
                messageText: `@defer block must specify a 'name' parameter (e.g. '@defer (name blockName)') when 'deferredImports' is defined.`,
                filePath,
                span: block.sourceSpan ? {
                  start: block.sourceSpan.start.offset,
                  end: block.sourceSpan.end.offset
                } : component?.deferredImportsSpan ?? span
              });
            } else if (!component?.deferredImportsByBlock?.[blockName]) {
              fileDiagnostics.push({
                category: 1,
                code: ErrorCode.DEFER_BLOCK_UNKNOWN_NAME_PARAMETER,
                messageText: `The 'name' parameter references block '${blockName}' which is missing from '@Component.deferredImports'.`,
                filePath,
                span: block.sourceSpan ? {
                  start: block.sourceSpan.start.offset,
                  end: block.sourceSpan.end.offset
                } : component?.deferredImportsSpan ?? span
              });
            }
          } else {
            if (blockName !== null) {
              fileDiagnostics.push({
                category: 1,
                code: ErrorCode.DEFER_BLOCK_INVALID_NAME_PARAMETER,
                messageText: `The 'name' parameter can only be used when '@Component.deferredImports' is defined.`,
                filePath,
                span: block.sourceSpan ? {
                  start: block.sourceSpan.start.offset,
                  end: block.sourceSpan.end.offset
                } : component?.deferredImportsSpan ?? span
              });
            }
          }
        }
      }
      const allDeferredDecls = new Set();
      if (hasDeferredImportsField) {
        for (const block of deferBlocks) {
          const blockName = block.definedName ?? null;
          let allowedNames = null;
          if (hasBlockSpecificImports) {
            if (blockName !== null && component?.deferredImportsByBlock?.[blockName]) {
              allowedNames = new Set(component.deferredImportsByBlock[blockName].map(r => r.localAlias || r.typecheckImport?.symbol).filter(s => typeof s === 'string'));
              for (const d of component.resolvedDeferredDeclarationsByBlock?.[blockName] ?? []) {
                allowedNames.add(d.name);
              }
            } else {
              allowedNames = new Set();
            }
          } else if (component?.deferredImports != null) {
            allowedNames = new Set(component.deferredImports.map(r => r.localAlias || r.typecheckImport?.symbol).filter(s => typeof s === 'string'));
            for (const d of component.resolvedDeferredDeclarations ?? []) {
              allowedNames.add(d.name);
            }
          }
          const blockBound = binder.bind({
            template: block.children
          });
          for (const decl of toDecls(blockBound.getEagerlyUsedDirectives())) {
            if (eagerlyUsedDirectiveDecls.has(decl)) continue;
            if (allowedNames === null || allowedNames.has(decl.name)) {
              allDeferredDecls.add(decl);
            }
          }
          for (const pipeName of blockBound.getEagerlyUsedPipes()) {
            if (eagerlyUsedPipes.has(pipeName)) continue;
            const decl = pipeNameToDecl.get(pipeName);
            if (decl && (allowedNames === null || allowedNames.has(decl.name))) {
              allDeferredDecls.add(decl);
            }
          }
        }
      }
      const eagerDirectiveDecls = new Set(eagerlyUsedDirectiveDecls);
      const eagerPipes = new Set(eagerlyUsedPipes);
      filteredDeclarations = usedDeclarations.filter(d => {
        if (d.declarationType === 'ngmodule') {
          return true;
        }
        if (hasDeferredImportsField) {
          if (!allDeferredDecls.has(d)) {
            return true;
          }
        }
        if (d.declarationType === 'pipe') {
          return d.pipeName && eagerPipes.has(d.pipeName);
        }
        return eagerDirectiveDecls.has(d);
      });
      for (const d of filteredDeclarations) {
        if (d.declarationType === 'pipe' && d.pipeName) {
          eagerPipes.add(d.pipeName);
        } else {
          eagerDirectiveDecls.add(d);
        }
      }
      if (isLocalCompilation && component.localCompilationExtraImports) {
        if (!ctx.emitDeclarationOnly) {
          for (const spec of component.localCompilationExtraImports) {
            printer.addSideEffectImport(spec);
          }
          const isRemotelyScoped = ctx.remoteScopedClasses?.has(`${filePath}#${className}`) ?? false;
          const hasCycle = isRemotelyScoped || filteredDeclarations.some(d => d.cycleProne);
          if (!hasCycle) {
            for (const decl of filteredDeclarations) {
              const spec = decl.ref.consumerImport?.specifier;
              if (spec) {
                printer.addSideEffectImport(spec);
              }
            }
          }
        }
        filteredDeclarations = [];
        usedDeclarations.length = 0;
        metaToDecl.clear();
        pipeNameToDecl.clear();
      }
      const deferredHere = new Set();
      if (isLocalCompilation && standalone && hasDeferredImportsField) {
        const importedHere = new Set();
        for (const ref of component.imports ?? []) {
          if (ref.localAlias !== undefined) {
            importedHere.add(ref.localAlias);
            eagerDependencyNames.add(rootBindingName(ref.localAlias));
          }
        }
        for (const ref of component.deferredImports ?? []) {
          const local = ref.localAlias;
          if (local === undefined) continue;
          if (!importedHere.has(local)) {
            deferredHere.add(local);
          }
        }
      } else {
        for (const decl of usedDeclarations) {
          const local = decl.ref.localAlias;
          if (local === undefined) continue;
          if (filteredDeclarations.includes(decl)) {
            eagerlyBoundNames.add(rootBindingName(local));
            if (!decl.isExplicitlyDeferred) {
              eagerlyReferencedNames.add(rootBindingName(local));
            }
            continue;
          }
          if (ctx.onlyExplicitDeferDependencyImports && !decl.isExplicitlyDeferred) {
            continue;
          }
          deferredHere.add(local);
        }
        for (const ref of component?.imports ?? []) {
          const local = ref.localAlias;
          if (local === undefined || deferredHere.has(local)) continue;
          eagerDependencyNames.add(rootBindingName(local));
        }
      }
      for (const local of deferredHere) {
        deferredOnlyNames.add(local);
      }
      const isRefDeferrable = ref => {
        const local = ref.localAlias;
        if (local === undefined || !ref.typecheckImport || !deferredHere.has(local)) return false;
        const owner = importsByBinding.get(local);
        if (owner === undefined) return false;
        return owner.bindings.every(b => b.isType || (deferredHere.has(b.local) || fileExplicitlyDeferredNames.has(b.local)) && !b.valueReferenced);
      };
      const canDeferDeps = !ctx.enableHmr;
      const deferredImportIfDeferrable = ref => canDeferDeps && isRefDeferrable(ref) ? deferredImportOf(ref, importsByBinding) : null;
      const markNotDeferrable = local => {
        if (!canDeferDeps || local === undefined) return;
        eagerlyBoundNames.add(rootBindingName(local));
        deferredOnlyNames.delete(local);
      };
      if (isLocalCompilation && standalone && hasDeferredImportsField) {
        for (const ref of component.deferredImports ?? []) {
          const imported = deferredImportIfDeferrable(ref);
          if (imported === null) {
            markNotDeferrable(ref.localAlias);
            continue;
          }
          const key = deferredDepKey(imported.importPath, imported.symbolName);
          if (!seenDeferredDeps.has(key)) {
            seenDeferredDeps.add(key);
            perComponentDeferredDeps.push(imported);
          }
        }
      }
      for (const block of deferBlocks) {
        const blockName = block.definedName ?? null;
        if (isLocalCompilation && standalone && hasBlockSpecificImports) {
          const blockRefs = blockName !== null ? component.deferredImportsByBlock?.[blockName] ?? [] : [];
          const dependencies = [];
          for (const ref of blockRefs) {
            const imported = deferredImportIfDeferrable(ref);
            dependencies.push({
              typeReference: refToExpression(ref),
              symbolName: imported?.symbolName ?? ref.localAlias ?? '',
              isDeferrable: imported !== null,
              importPath: imported?.importPath ?? null,
              isDefaultImport: imported?.isDefaultImport ?? false
            });
          }
          deferBlocksMap.set(block, dependencies.length === 0 ? null : compileDeferResolverFunction({
            mode: DeferBlockDepsEmitMode.PerBlock,
            dependencies
          }));
          continue;
        }
        let allowedNames = null;
        if (hasBlockSpecificImports) {
          if (blockName !== null && component?.deferredImportsByBlock?.[blockName]) {
            allowedNames = new Set(component.deferredImportsByBlock[blockName].map(r => r.localAlias || r.typecheckImport?.symbol).filter(s => typeof s === 'string'));
            for (const d of component.resolvedDeferredDeclarationsByBlock?.[blockName] ?? []) {
              allowedNames.add(d.name);
            }
          } else {
            allowedNames = new Set();
          }
        } else if (component?.deferredImports != null) {
          allowedNames = new Set(component.deferredImports.map(r => r.localAlias || r.typecheckImport?.symbol).filter(s => typeof s === 'string'));
          for (const d of component.resolvedDeferredDeclarations ?? []) {
            allowedNames.add(d.name);
          }
        }
        const blockBound = binder.bind({
          template: block.children
        });
        const blockUsedDirectiveDecls = new Set(toDecls(blockBound.getEagerlyUsedDirectives()));
        const blockUsedPipes = new Set(blockBound.getEagerlyUsedPipes());
        const dependencies = [];
        for (const decl of usedDeclarations) {
          if (decl.declarationType === 'ngmodule') continue;
          const isUsedInBlock = decl.declarationType === 'pipe' ? decl.pipeName != null && blockUsedPipes.has(decl.pipeName) : blockUsedDirectiveDecls.has(decl);
          if (!isUsedInBlock) continue;
          if (allowedNames !== null && !allowedNames.has(decl.name)) continue;
          const imported = deferredImportIfDeferrable(decl.ref);
          if (imported === null) {
            markNotDeferrable(decl.ref.localAlias);
          }
          dependencies.push({
            typeReference: refToExpression(decl.ref),
            symbolName: imported?.symbolName ?? decl.name,
            isDeferrable: imported !== null,
            importPath: imported?.importPath ?? null,
            isDefaultImport: imported?.isDefaultImport ?? false
          });
        }
        for (const dep of dependencies) {
          if (!dep.isDeferrable || !dep.importPath) continue;
          const key = deferredDepKey(dep.importPath, dep.symbolName);
          if (seenDeferredDeps.has(key)) continue;
          seenDeferredDeps.add(key);
          perComponentDeferredDeps.push({
            symbolName: dep.symbolName,
            importPath: dep.importPath,
            isDefaultImport: dep.isDefaultImport
          });
        }
        if (dependencies.length > 0) {
          deferBlocksMap.set(block, compileDeferResolverFunction({
            mode: DeferBlockDepsEmitMode.PerBlock,
            dependencies
          }));
        } else {
          deferBlocksMap.set(block, null);
        }
      }
      const directivesAndModules = filteredDeclarations.filter(d => d.declarationType !== 'pipe');
      const eagerPipeSet = new Set(filteredDeclarations.filter(d => d.declarationType === 'pipe'));
      const pipeDecls = Array.from(pipeNameToDecl.values()).filter(d => eagerPipeSet.has(d));
      const orderedDeclarations = [...directivesAndModules, ...pipeDecls];
      const declarations = [];
      if (!hasUnresolvedImports || compilationMode === 'partial') {
        for (const decl of orderedDeclarations) {
          if (!decl.ref.localAlias && !decl.ref.consumerImport) {
            const reason = decl.ref.invalidReason ?? `The symbol ${decl.name} is not exported from its declaring module.`;
            fileDiagnostics.push({
              category: 1,
              code: ErrorCode.IMPORT_GENERATION_FAILURE,
              messageText: `Unable to import symbol ${decl.name}. ${reason}`,
              filePath,
              span: classMeta.nameSpan ?? classMeta.span
            });
            continue;
          }
          if (decl.declarationType === 'ngmodule') {
            declarations.push({
              kind: R3TemplateDependencyKind.NgModule,
              type: refToExpression(decl.ref)
            });
            continue;
          }
          if (decl.declarationType === 'pipe') {
            declarations.push({
              kind: R3TemplateDependencyKind.Pipe,
              type: refToExpression(decl.ref),
              name: decl.pipeName ?? ''
            });
            continue;
          }
          const declFields = decl.fields ?? [];
          const declInputs = new Set();
          const declOutputs = new Set();
          for (const f of declFields) {
            if (f.kind === 'input' && f.input) {
              declInputs.add(f.input.alias || f.input.name);
            } else if (f.kind === 'output' && f.output) {
              declOutputs.add(f.output.alias || f.output.name);
            }
          }
          declarations.push({
            kind: R3TemplateDependencyKind.Directive,
            type: refToExpression(decl.ref),
            selector: decl.selector || '',
            inputs: Array.from(declInputs),
            outputs: Array.from(declOutputs),
            exportAs: decl.exportAs || null,
            isComponent: decl.declarationType === 'component'
          });
        }
      }
      const isExpressionForwardReference = d => !isLocalDeclaration(d, className, classMeta.nameSpan) && !!d.isForwardRef;
      const hasForwardRef = standaloneImportMayBeForwardDeclared || filteredDeclarations.some(d => isExpressionForwardReference(d));
      const templateUsesDirectives = hasUnresolvedImports ? true : usedDirectiveDecls.size > 0;
      const typeSourceSpan = createDummySourceSpan(filePath);
      const localRuntimeResolved = isLocalCompilation && (!standalone || importsFactory !== undefined);
      const depMeta = computeComponentDependencyMetadata(compilationMode, localRuntimeResolved, ctx.remoteScopedClasses?.has(`${filePath}#${className}`) ?? false, hasUnresolvedImports, hasForwardRef, standalone, declarations, rawImports, importsFactory);
      const deferMeta = isLocalCompilation && standalone && !hasBlockSpecificImports ? {
        mode: DeferBlockDepsEmitMode.PerComponent,
        dependenciesFn: perComponentDeferredDeps.length === 0 ? null : compileDeferResolverFunction({
          mode: DeferBlockDepsEmitMode.PerComponent,
          dependencies: perComponentDeferredDeps
        })
      } : {
        mode: DeferBlockDepsEmitMode.PerBlock,
        blocks: deferBlocksMap
      };
      const componentMeta = {
        name: className,
        type: {
          value: outputAst.variable(className),
          type: outputAst.variable(className)
        },
        typeArgumentCount: classMeta?.typeParameters?.length ?? 0,
        typeSourceSpan,
        selector: selector ?? 'ng-component',
        deps: deps,
        queries: buildQueriesMap(queries, content),
        viewQueries: buildQueriesMap(viewQueries, content),
        host: buildHostMetadata(hostMetadata, hostBindings, hostListeners, className, {
          filePath,
          sourceText: content,
          hostSpan: component.hostSpan,
          hostProperties: component.hostProperties,
          diagnostics: fileDiagnostics
        }),
        lifecycle: {
          usesOnChanges: classMeta.usesOnChanges
        },
        inputs: buildInputsMap(inputs, content, span => sliceGuarded(s, span, guards)),
        outputs: buildOutputsMap(outputs),
        usesInheritance: classMeta.usesInheritance,
        controlCreate: classMeta.controlCreate ? {
          passThroughInput: classMeta.controlCreate.passThroughInput ?? null
        } : null,
        exportAs: component.exportAs || null,
        providers: component.providersSpan ? rawSlice(s, component.providersSpan, guards, ctx.isClosureCompilerEnabled ? classMeta.decoratorFunctionSpans : undefined) : null,
        viewProviders: component.viewProvidersSpan ? rawSlice(s, component.viewProvidersSpan, guards, ctx.isClosureCompilerEnabled ? classMeta.decoratorFunctionSpans : undefined) : null,
        isStandalone: standalone,
        hostDirectives: buildHostDirectives(hostDirectives),
        template: {
          nodes: parsed.nodes,
          ngContentSelectors: parsed.ngContentSelectors || []
        },
        hasDirectiveDependencies: isLocalCompilation ? true : !standalone || templateUsesDirectives,
        declarations: depMeta.declarations,
        defer: deferMeta,
        declarationListEmitMode: depMeta.declarationListEmitMode,
        rawImports: depMeta.rawImports,
        styles: allStyles,
        encapsulation: encapsulationValue,
        animations: component.animationsSpan ? rawSlice(s, component.animationsSpan, guards) : null,
        changeDetection: changeDetectionValue,
        relativeContextFilePath: result.idKind === 'virtual' ? filePath.replace(/^\/+/, '') : getRelativeContextFilePath(filePath, ctx),
        i18nUseExternalIds: ctx.i18nUseExternalIds ?? true,
        relativeTemplatePath: component.templateUrl?.resolvedPath ? getProjectRelativeId(component.templateUrl.resolvedPath, component.templateUrl.idKind, ctx) : getProjectRelativeId(filePath, result.idKind, ctx),
        enableTemplateSourceLocations: ctx.enableTemplateSourceLocations ?? false,
        foreignImports: component.foreignImports?.map(fi => ({
          name: fi.name,
          component: rawSlice(s, fi.span, guards)
        })) ?? [],
        legacyOptionalChaining: ctx.legacyOptionalChaining
      };
      const bindingParser = makeBindingParser();
      let compileResult;
      try {
        compileResult = compilationMode === 'partial' ? compileDeclareComponentFromMetadata(componentMeta, parsed, buildDeclareComponentTemplateInfo(component, filePath, content)) : compileComponentFromMetadata(componentMeta, sharedPool, bindingParser);
      } catch (e) {
        file.pipelineError ??= e;
        continue;
      }
      const factoryRes = compileFactory({
        name: className,
        type: {
          value: outputAst.variable(className),
          type: outputAst.variable(className)
        },
        typeArgumentCount: classMeta?.typeParameters?.length ?? 0,
        deps: deps,
        target: FactoryTarget.Component
      }, compilationMode);
      compiledClass.fields.push({
        factory: factoryRes,
        def: {
          name: 'ɵcmp',
          def: compileResult
        },
        coercionMembers: classMeta.coercionMembers
      });
      ctx.tracer.count(Counter.ComponentsCompiled);
      if (ctx.enableHmr) {
        hmrComponent = {
          meta: componentMeta,
          bindingParser,
          definition: compileResult,
          factory: factoryRes,
          defer: deferMeta
        };
      }
    }
    if (directive) {
      decoratorsToEmit.push({
        decoratorName: directive.decoratorName ?? 'Directive',
        argsSpan: directive.argsSpan ?? undefined
      });
      factoryGenerated = true;
      const {
        selector,
        standalone,
        hostDirectives
      } = directive;
      const hostMetadata = directive.hostMetadata ?? [];
      for (const hd of hostDirectives ?? []) {
        if (hd.directive.localAlias !== undefined) {
          eagerlyBoundNames.add(rootBindingName(hd.directive.localAlias));
        }
      }
      const hasHostBindings = hostMetadata.length > 0 || hostBindings.length > 0 || hostListeners.length > 0;
      const typeSourceSpan = hasHostBindings ? createDummySourceSpan(filePath) : createEmptySourceSpan();
      const directiveMeta = {
        name: className,
        type: {
          value: outputAst.variable(className),
          type: outputAst.variable(className)
        },
        typeArgumentCount: classMeta?.typeParameters?.length ?? 0,
        typeSourceSpan,
        selector: selector || null,
        deps: deps,
        queries: buildQueriesMap(queries, content),
        viewQueries: buildQueriesMap(viewQueries, content),
        host: buildHostMetadata(hostMetadata, hostBindings, hostListeners, className, {
          filePath,
          sourceText: content,
          hostSpan: directive.hostSpan,
          hostProperties: directive.hostProperties,
          diagnostics: fileDiagnostics
        }),
        lifecycle: {
          usesOnChanges: classMeta.usesOnChanges
        },
        inputs: buildInputsMap(inputs, content, span => sliceGuarded(s, span, guards)),
        outputs: buildOutputsMap(outputs),
        usesInheritance: classMeta.usesInheritance,
        controlCreate: classMeta.controlCreate ? {
          passThroughInput: classMeta.controlCreate.passThroughInput ?? null
        } : null,
        exportAs: directive.exportAs || null,
        providers: directive.providersSpan ? rawSlice(s, directive.providersSpan, guards, ctx.isClosureCompilerEnabled ? classMeta.decoratorFunctionSpans : undefined) : null,
        isStandalone: standalone,
        hostDirectives: buildHostDirectives(hostDirectives),
        legacyOptionalChaining: ctx.legacyOptionalChaining
      };
      let compileResult;
      try {
        if (compilationMode === 'partial') {
          compileResult = compileDeclareDirectiveFromMetadata(directiveMeta);
        } else {
          const bindingParser = makeBindingParser();
          compileResult = compileDirectiveFromMetadata(directiveMeta, sharedPool, bindingParser);
        }
      } catch (e) {
        file.pipelineError ??= e;
        continue;
      }
      const factoryRes = compileFactory({
        name: className,
        type: {
          value: outputAst.variable(className),
          type: outputAst.variable(className)
        },
        typeArgumentCount: classMeta?.typeParameters?.length ?? 0,
        deps: deps,
        target: FactoryTarget.Directive
      }, compilationMode);
      compiledClass.fields.push({
        factory: factoryRes,
        def: {
          name: 'ɵdir',
          def: compileResult
        },
        coercionMembers: classMeta.coercionMembers
      });
      ctx.tracer.count(Counter.DirectivesCompiled);
    }
    if (service) {
      decoratorsToEmit.push({
        decoratorName: service.decoratorName ?? 'Service',
        argsSpan: service.argsSpan ?? undefined
      });
      const factoryRes = compileFactory({
        name: className,
        type: {
          value: outputAst.variable(className),
          type: outputAst.variable(className)
        },
        typeArgumentCount: classMeta?.typeParameters?.length ?? 0,
        deps: [],
        target: FactoryTarget.Service
      }, compilationMode);
      const serviceMeta = {
        name: className,
        type: {
          value: outputAst.variable(className),
          type: outputAst.variable(className)
        },
        typeArgumentCount: classMeta?.typeParameters?.length ?? 0,
        autoProvided: service.autoProvided,
        factory: service.factory ? rawSlice(s, service.factory.span, guards) : undefined
      };
      const def = compilationMode === 'partial' ? compileDeclareServiceFromMetadata(serviceMeta) : compileService(serviceMeta, false);
      compiledClass.fields.push({
        factory: factoryRes,
        def: {
          name: 'ɵprov',
          def
        }
      });
      ctx.tracer.count(Counter.InjectablesCompiled);
    }
    if (injectable) {
      decoratorsToEmit.push({
        decoratorName: injectable.decoratorName ?? 'Injectable',
        argsSpan: injectable.argsSpan ?? undefined
      });
      const hasOtherAngularDecorator = !!(pipe || component || directive || ngModule || service);
      const factoryRes = !factoryGenerated && !hasOtherAngularDecorator ? compileFactory({
        name: className,
        type: {
          value: outputAst.variable(className),
          type: outputAst.variable(className)
        },
        typeArgumentCount: classMeta?.typeParameters?.length ?? 0,
        deps: deps,
        target: FactoryTarget.Injectable
      }, compilationMode) : null;
      const wrapProviderField = field => ({
        expression: rawSlice(s, field.span, guards),
        forwardRef: field.isForwardRef ? ForwardRefHandling.Unwrapped : ForwardRefHandling.None
      });
      const parsedDeps = injectable.deps && (injectable.useClass || injectable.useFactory) ? mapDeps(injectable.deps, s, guards) : undefined;
      const injectableMeta = {
        name: className,
        type: {
          value: outputAst.variable(className),
          type: outputAst.variable(className)
        },
        typeArgumentCount: classMeta?.typeParameters?.length ?? 0,
        providedIn: injectable.providedIn ? wrapProviderField(injectable.providedIn) : {
          expression: outputAst.literal(null),
          forwardRef: ForwardRefHandling.None
        },
        deps: parsedDeps
      };
      if (injectable.useValue) {
        injectableMeta.useValue = wrapProviderField(injectable.useValue);
      } else if (injectable.useExisting) {
        injectableMeta.useExisting = wrapProviderField(injectable.useExisting);
      } else if (injectable.useClass) {
        injectableMeta.useClass = wrapProviderField(injectable.useClass);
      } else if (injectable.useFactory) {
        injectableMeta.useFactory = rawSlice(s, injectable.useFactory.span, guards);
      }
      const def = compilationMode === 'partial' ? compileDeclareInjectableFromMetadata(injectableMeta) : compileInjectable(injectableMeta, false);
      compiledClass.fields.push({
        factory: factoryRes,
        def: {
          name: 'ɵprov',
          def
        }
      });
      ctx.tracer.count(Counter.InjectablesCompiled);
    }
    if (ngModule) {
      if (!ctx.emitDeclarationOnly) {
        decoratorsToEmit.push({
          decoratorName: ngModule.decoratorName ?? 'NgModule',
          argsSpan: ngModule.argsSpan ?? undefined
        });
      }
      factoryGenerated = true;
      compiledClass.ngModule = compileNgModuleDef(className, ngModule, deps, ctx, classes, classMeta, s, filePath, fileDiagnostics);
      ctx.tracer.count(Counter.NgModulesCompiled);
    }
    let classMetadataStmt = null;
    if (decoratorsToEmit.length > 0 && ctx.supportTestBed !== false) {
      classMetadataStmt = buildSetClassMetadata(className, decoratorsToEmit, classMeta, s, perComponentDeferredDeps, ctx.complianceMode ?? false, ctx.isClosureCompilerEnabled ?? false, compilationMode);
      compiledClass.classMetadataStmt = classMetadataStmt;
      for (const param of constructorParams ?? []) {
        if (!param.isTypeOnly && param.typeName != null) {
          const rootName = rootBindingName(param.typeName);
          if (!perComponentDeferredDeps.some(d => d.symbolName === rootName)) {
            eagerlyBoundNames.add(rootName);
          }
        }
      }
    }
    const isVirtualFile = result.idKind === 'virtual';
    let debugInfoStmt = null;
    if (component && compilationMode !== 'partial') {
      debugInfoStmt = buildSetClassDebugInfo(className, isVirtualFile ? filePath : getProjectRelativePath(filePath, ctx), content, classMeta.nameSpan?.start ?? span.start, ctx.forbidOrphanComponents ?? false);
      compiledClass.debugInfoStmt = debugInfoStmt;
    }
    if (hmrComponent !== null) {
      const hmrFilePath = isVirtualFile ? filePath : getHmrFilePath(filePath, ctx);
      const hmrMeta = extractHmrMetadata({
        className,
        filePath: hmrFilePath,
        classMeta,
        topLevelValueBindings: result.topLevelValueBindings ?? [],
        compiled: {
          definition: hmrComponent.definition,
          factory: {
            initializer: hmrComponent.factory.expression,
            statements: hmrComponent.factory.statements
          },
          deferBlockMetadata: hmrComponent.defer,
          classMetadata: classMetadataStmt,
          debugInfo: debugInfoStmt
        }
      });
      if (hmrMeta !== null) {
        compiledClass.hmrInitializerStmt = compileHmrInitializer(hmrMeta).toStmt();
      }
      if (ctx.hmrUpdateTarget === className) {
        const hmrUpdateModule = hmrMeta === null ? null : compileHmrUpdateModule({
          compiled: hmrComponent,
          className,
          hmrFilePath,
          filePath,
          idKind: result.idKind,
          format: result.format,
          classMeta,
          topLevelValueBindings: result.topLevelValueBindings ?? [],
          decorators: decoratorsToEmit,
          s,
          content,
          nameOffset: classMeta.nameSpan?.start ?? span.start,
          ctx
        });
        return hmrUpdateModule;
      }
    }
  }
  return undefined;
}
function serializeOutput(file) {
  const {
    ctx,
    filePath,
    content,
    s,
    result,
    printer,
    out,
    sharedPool,
    fileDiagnostics,
    compiledClasses,
    deferredOnlyNames,
    eagerlyBoundNames,
    eagerlyReferencedNames,
    eagerDependencyNames
  } = file;
  const {
    classes,
    importsEnd,
    imports: importDeclarations
  } = result;
  printer.takePendingSnippets();
  const flushers = [];
  for (const compiledClass of compiledClasses) {
    appendCompiledClass(compiledClass, out, printer, ctx, flushers);
  }
  const poolStatements = sharedPool.statements.length > 0 ? '\n' + sharedPool.statements.map(stmt => printer.printStatement(stmt, 0)).join('\n') + '\n' : '';
  const poolSnippets = printer.takePendingSnippets();
  for (const flush of flushers) {
    flush();
  }
  for (const local of eagerDependencyNames) {
    eagerlyBoundNames.add(local);
    eagerlyReferencedNames.add(local);
    deferredOnlyNames.delete(local);
  }
  reportEagerlyImportedDeferredDependencies(fileDiagnostics, filePath, importDeclarations, classes, deferredOnlyNames, eagerlyReferencedNames);
  const removedDecls = ctx.enableHmr ? new Set() : removeDeferredImports(s, content, importDeclarations, deferredOnlyNames, eagerlyBoundNames);
  const hoistedImports = [];
  const isDts = result.format !== undefined ? result.format === 'dts' : isDeclarationFilePath(filePath);
  if (!isDts && compiledClasses.length > 0) {
    const lateImports = [...importDeclarations.filter(decl => !removedDecls.has(decl)), ...(result.importEqualsDeclarations ?? [])].filter(decl => decl.span.start > importsEnd).sort((a, b) => a.span.start - b.span.start);
    for (const decl of lateImports) {
      hoistedImports.push(s.slice(decl.span.start, decl.span.end));
      s.remove(decl.removalSpan.start, decl.removalSpan.end);
    }
  }
  const topOfFileStatements = [...hoistedImports, printer.getImportStatements(), poolStatements].filter(Boolean).join('\n');
  if (topOfFileStatements) {
    const prefix = importsEnd === 0 || content[importsEnd - 1] === '\n' ? '' : '\n';
    out.appendRight(importsEnd, prefix + topOfFileStatements + '\n', poolSnippets);
  }
}
async function generateTcb(file, fileId) {
  const {
    ctx,
    filePath,
    content,
    result,
    templatesByClass,
    fileDiagnostics
  } = file;
  const {
    classes
  } = result;
  const analysis = getOrCreateFileAnalysis(ctx.fileCache, filePath);
  const tcbTargets = analysis.preparedTcbData !== undefined && analysis.sourceContent === content ? undefined : await buildTcbTargets(filePath, content, classes, templatesByClass, ctx.templateParseOptions, ctx.tcbConfig, {
    analyzer: ctx.analyzer,
    fileCache: ctx.fileCache,
    knownMetadata: ctx.metadataMap
  }, ctx.tracer);
  return ctx.tracer.slice(SpanKind.GenerateTcb, () => {
    let prepared;
    if (tcbTargets === undefined) {
      prepared = analysis.preparedTcbData;
    } else {
      prepared = tcbTargets.length > 0 ? prepareTcbTargets(filePath, tcbTargets, content, ctx.tcbConfig, classes, ctx.tracer) : null;
      analysis.preparedTcbData = prepared;
      analysis.sourceContent = content;
    }
    const tcb = prepared ? generateTcbCode(filePath, prepared, ctx.tcbConfig, result.namespaceAliasConflicts) ?? undefined : undefined;
    const returnTcb = tcb ? {
      ...tcb,
      code: combineTcbContent(tcb, filePath, {
        sourceContent: content,
        classes
      })
    } : undefined;
    if (returnTcb) {
      analysis.tcb = returnTcb.code;
      ctx.tracer.count(Counter.TcbFilesGenerated);
    }
    if (tcb?.diagnostics && tcb.diagnostics.length > 0) {
      for (const diag of tcb.diagnostics) {
        let component;
        if (prepared?.typeCheckIdMap) {
          for (const [classKey, id] of prepared.typeCheckIdMap.entries()) {
            if (id === diag.typeCheckId) {
              const cls = classes.find(c => makeClassKey(c.className, c.span.start) === classKey);
              component = cls?.component ?? undefined;
              break;
            }
          }
        }
        fileDiagnostics.push(withTemplateDiagnosticLocation(component, filePath, {
          category: diag.category === OutOfBandDiagnosticCategory.Warning ? 0 : 1,
          code: diag.code ?? 8000,
          messageText: diag.message,
          sourceFilePath: diag.sourceFilePath,
          span: {
            start: diag.start,
            end: diag.end
          },
          relatedInformation: diag.relatedInformation?.map(rel => ({
            messageText: rel.message,
            sourceFilePath: rel.sourceFilePath,
            span: {
              start: rel.start,
              end: rel.end
            }
          }))
        }));
      }
    }
    return returnTcb;
  }, fileId);
}
function printStaticField(name, compiled, printer, ctx) {
  const value = printer.print(compiled.expression);
  const snippets = printer.takePendingSnippets();
  const isPure = compiled.expression instanceof outputAst.InvokeFunctionExpr && compiled.expression.pure;
  return {
    snippets,
    format: () => createStaticField(name, value, printer.emitTypes ? printer.printType(compiled.type) : null, isPure, ctx.isClosureCompilerEnabled)
  };
}
function appendCompiledClass(compiled, out, printer, ctx, flushers) {
  const {
    classMeta: {
      span,
      nameSpan
    },
    fields,
    ngModule,
    classMetadataStmt,
    debugInfoStmt,
    hmrInitializerStmt
  } = compiled;
  const classAnchor = nameSpan?.start ?? span.start;
  for (const field of fields) {
    const factory = field.factory ? printStaticField('ɵfac', field.factory, printer, ctx) : null;
    const def = printStaticField(field.def.name, field.def.def, printer, ctx);
    const snippets = [...(factory?.snippets ?? []), ...def.snippets];
    flushers.push(() => {
      out.appendLeft(span.end - 1, (factory?.format() ?? '') + def.format() + (field.coercionMembers ?? ''), snippets, classAnchor);
    });
  }
  let ngModuleStatements = '';
  let ngModuleStatementSnippets = [];
  if (ngModule !== null) {
    const factory = printStaticField('ɵfac', ngModule.factory, printer, ctx);
    const mod = printStaticField('ɵmod', ngModule.mod, printer, ctx);
    if (ngModule.statements.length > 0) {
      ngModuleStatements = ngModule.statements.map(stmt => printer.printStatement(stmt, 0)).join('\n');
      ngModuleStatementSnippets = printer.takePendingSnippets();
    }
    const inj = printStaticField('ɵinj', ngModule.inj, printer, ctx);
    const snippets = [...factory.snippets, ...mod.snippets, ...inj.snippets];
    flushers.push(() => {
      out.appendLeft(span.end - 1, factory.format() + mod.format() + inj.format(), snippets, classAnchor);
    });
  }
  if (classMetadataStmt !== null) {
    const emitOutsideClass = ctx.compilationMode === 'partial' || !!ctx.complianceMode || !!compiled.classMeta.hasNonAngularClassDecorators;
    const metadata = printSetClassMetadata(classMetadataStmt, printer, emitOutsideClass);
    if (emitOutsideClass) {
      out.appendRight(span.end, '\n' + metadata, undefined, classAnchor);
    } else {
      const snippets = printer.takePendingSnippets();
      flushers.push(() => out.appendLeft(span.end - 1, metadata, snippets, classAnchor));
    }
  }
  if (debugInfoStmt !== null) {
    out.appendRight(span.end, '\n' + printer.printStatement(debugInfoStmt, 0), undefined, classAnchor);
  }
  if (hmrInitializerStmt !== null) {
    out.appendRight(span.end, '\n' + printer.printStatement(hmrInitializerStmt, 0), undefined, classAnchor);
  }
  if (ngModuleStatements) {
    out.appendRight(span.end, '\n' + ngModuleStatements + '\n', ngModuleStatementSnippets, classAnchor);
  }
}
function inlineDecoratorResources(preservedProperties, override, s, guards, functionSpans) {
  const props = preservedProperties.map(span => sliceGuarded(s, span, guards, functionSpans));
  if (override.inlineTemplate !== null) {
    props.push(`template: ${stringifyAscii(override.inlineTemplate)}`);
  }
  if (override.stripStyleFields) {
    const styles = override.inlineStyles.filter(style => style.trim().length > 0);
    if (styles.length > 0) {
      props.push(`styles: [${styles.map(style => stringifyAscii(style)).join(', ')}]`);
    }
  }
  return `{\n  ${props.join(',\n  ')}\n}`;
}
function stringifyAscii(value) {
  return JSON.stringify(value).replace(/[\u007f-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0'));
}
const FORWARD_REFERENCE_GUARD = '// @ts-ignore\n';
const signalDebugNameInsertionsBySource = new WeakMap();
function insertSignalDebugNames(s, insertions, emitTypes) {
  if (!insertions || insertions.length === 0) return;
  const recorded = [];
  for (const insertion of insertions) {
    const debugName = `{ debugName: ${JSON.stringify(insertion.debugName)} }`;
    const separator = insertion.needsSeparator ? ', ' : '';
    let text;
    if (insertion.intoOptions) {
      text = `...(ngDevMode ? ${debugName} : /* istanbul ignore next */ {})${separator}`;
    } else {
      const devArgs = insertion.prependUndefined ? `undefined, ${debugName}` : debugName;
      const spread = `...(ngDevMode ? [${devArgs}] : /* istanbul ignore next */ [])`;
      text = emitTypes ? `${separator}${spread} as []` : `${separator}/* @ts-ignore */ ${spread}`;
    }
    s.appendLeft(insertion.position, text);
    recorded.push({
      position: insertion.position,
      text
    });
  }
  if (recorded.length > 0) {
    signalDebugNameInsertionsBySource.set(s, recorded);
  }
}
function sliceGuarded(s, span, guards, functionSpans) {
  const source = typeof s === 'string' ? s : s.original;
  const insertions = [];
  if (functionSpans) {
    for (const fnSpan of functionSpans) {
      if (fnSpan.start >= span.start && fnSpan.end <= span.end && !(fnSpan.start === span.start && fnSpan.end === span.end)) {
        insertions.push({
          position: fnSpan.start,
          text: '('
        });
        insertions.push({
          position: fnSpan.end,
          text: ')'
        });
      }
    }
  }
  if (typeof s !== 'string') {
    const debugInsertions = signalDebugNameInsertionsBySource.get(s);
    if (debugInsertions !== undefined) {
      for (const ins of debugInsertions) {
        if (ins.position >= span.start && ins.position < span.end) {
          insertions.push(ins);
        }
      }
    }
  }
  const seenGuards = new Set();
  for (const guard of guards) {
    if (guard.start >= span.start && guard.start < span.end && !seenGuards.has(guard.start)) {
      seenGuards.add(guard.start);
      insertions.push({
        position: guard.start,
        text: FORWARD_REFERENCE_GUARD
      });
    }
  }
  if (insertions.length === 0) {
    return source.slice(span.start, span.end);
  }
  insertions.sort((a, b) => a.position - b.position);
  let result = '';
  let cursor = span.start;
  for (const ins of insertions) {
    result += source.slice(cursor, ins.position) + ins.text;
    cursor = ins.position;
  }
  return result + source.slice(cursor, span.end);
}
function rawSlice(s, span, guards, functionSpans) {
  return new outputAst.WrappedNodeExpr(new RawSource(sliceGuarded(s, span, guards, functionSpans), [span]));
}
function buildDecoratorMetadataExpr(name, argsSpan, argsString, s, guards) {
  const props = [{
    key: 'type',
    value: outputAst.variable(name),
    quoted: false
  }];
  const argsStr = argsString ?? (argsSpan != null ? sliceGuarded(s, argsSpan, guards) : null);
  if (argsStr != null) {
    props.push({
      key: 'args',
      value: outputAst.literalArr([new outputAst.WrappedNodeExpr(new RawSource(argsStr, argsSpan != null ? [argsSpan] : []))]),
      quoted: false
    });
  }
  return outputAst.literalMap(props);
}
function buildCtorParametersExpr(constructorParams, s) {
  if (constructorParams == null) {
    return null;
  }
  return constructorParams.map(param => {
    const typeName = param.isTypeOnly ? undefined : param.typeName;
    let decorators = null;
    if (param.decorators.length > 0) {
      const ngDecorators = param.decorators.filter(d => d.isAngular).map(d => buildDecoratorMetadataExpr(d.name, d.argsSpan, d.argsString, s, []));
      decorators = outputAst.literalArr(ngDecorators);
    }
    return {
      type: typeName == null ? null : outputAst.variable(typeName),
      decorators,
      suppressTypeErrors: typeName != null && !param.isValueVerified
    };
  });
}
function buildJitCtorParametersExpr(constructorParams, s) {
  const params = constructorParams.map(param => {
    const ngDecorators = param.decorators.filter(d => d.isAngular).map(d => buildDecoratorMetadataExpr(d.name, d.argsSpan, d.argsString, s, []));
    if (!param.hasType && ngDecorators.length === 0) {
      return outputAst.literal(null);
    }
    const valueRefTypeName = param.isTypeOnly ? undefined : param.typeName;
    const resolvedTypeName = valueRefTypeName ?? param.jitTypeName;
    const typeProp = new outputAst.LiteralMapPropertyAssignment('type', resolvedTypeName == null ? outputAst.literal(undefined) : outputAst.variable(resolvedTypeName), false);
    if (valueRefTypeName != null && !param.isValueVerified) {
      typeProp.leadingComments = [outputAst.leadingComment('@ts-ignore', true, true)];
    }
    const entries = [typeProp];
    if (ngDecorators.length > 0) {
      entries.push(new outputAst.LiteralMapPropertyAssignment('decorators', outputAst.literalArr(ngDecorators), false));
    }
    return new outputAst.LiteralMapExpr(entries);
  });
  return outputAst.arrowFn([], outputAst.literalArr(params), outputAst.DYNAMIC_TYPE);
}
function buildPropDecoratorsExpr(classMeta, s, className, guards, isJit) {
  const {
    memberDecorators,
    inputs,
    outputs,
    queries,
    viewQueries
  } = classMeta;
  const propMap = new Map();
  function getOrCreateEntry(key, quoted, offset = Infinity) {
    let entry = propMap.get(key);
    if (!entry) {
      entry = {
        key,
        quoted,
        offset,
        decorators: []
      };
      propMap.set(key, entry);
    } else if (offset < entry.offset) {
      entry.offset = offset;
    }
    return entry;
  }
  const seenMemberNames = !isJit && memberDecorators && memberDecorators.length > 1 ? new Set() : null;
  const duplicateNames = [];
  if (memberDecorators) {
    for (const member of memberDecorators) {
      if (isJit && member.isStringLiteral) {
        continue;
      }
      if (seenMemberNames !== null) {
        if (seenMemberNames.has(member.propertyName)) {
          duplicateNames.push(member.propertyName);
          continue;
        }
        seenMemberNames.add(member.propertyName);
      }
      const ngDecorators = member.decorators.filter(d => d.isAngular).map(d => buildDecoratorMetadataExpr(d.name, d.argsSpan, d.argsString, s, guards));
      if (isJit && ngDecorators.length === 0) {
        continue;
      }
      const offset = member.decorators[0]?.decoratorSpan?.start;
      const entry = getOrCreateEntry(member.propertyName, member.isStringLiteral, offset);
      if (isJit) {
        entry.decorators = ngDecorators;
      } else {
        entry.decorators.push(...ngDecorators);
      }
    }
  }
  if (duplicateNames.length > 0) {
    throw new Error(`Duplicate decorated properties found on class '${className}': ` + duplicateNames.join(', '));
  }
  for (const input of inputs) {
    if (!input.isSignal) continue;
    const entry = getOrCreateEntry(input.name, input.isLiteral, input.propertySpan?.start ?? input.decoratorSpan?.start);
    const inputOptionsProps = [{
      key: 'isSignal',
      value: outputAst.literal(true),
      quoted: false
    }, {
      key: 'alias',
      value: outputAst.literal(input.alias ?? input.name),
      quoted: false
    }, {
      key: 'required',
      value: outputAst.literal(input.required),
      quoted: false
    }];
    entry.decorators.push(outputAst.literalMap([{
      key: 'type',
      value: new outputAst.ExternalExpr(R3Identifiers.inputDecorator),
      quoted: false
    }, {
      key: 'args',
      value: outputAst.literalArr([outputAst.literalMap(inputOptionsProps)]),
      quoted: false
    }]));
  }
  for (const output of outputs) {
    if (!output.isSignal) continue;
    const entry = getOrCreateEntry(output.name, false, output.propertySpan?.start ?? output.decoratorSpan?.start);
    entry.decorators.push(outputAst.literalMap([{
      key: 'type',
      value: new outputAst.ExternalExpr(R3Identifiers.outputDecorator),
      quoted: false
    }, {
      key: 'args',
      value: outputAst.literalArr([outputAst.literal(output.alias ?? output.name)]),
      quoted: false
    }]));
  }
  const allSignalQueries = [...(queries ?? []), ...(viewQueries ?? [])].filter(q => q.isSignal);
  for (const query of allSignalQueries) {
    const entry = getOrCreateEntry(query.propertyName, false, query.propertySpan?.start ?? query.predicateSpan.start);
    const queryIdentifier = query.isView ? query.first ? R3Identifiers.viewChildDecorator : R3Identifiers.viewChildrenDecorator : query.first ? R3Identifiers.contentChildDecorator : R3Identifiers.contentChildrenDecorator;
    const predicateStr = s.original.slice(query.predicateSpan.start, query.predicateSpan.end);
    let predicateExpr = new outputAst.WrappedNodeExpr(new RawSource(predicateStr, [query.predicateSpan]));
    if (!query.predicateSelectors && (!isJit || query.isForwardRef)) {
      const prefixBeforePredicate = s.original.slice(query.propertySpan?.start ?? classMeta.span.start, query.predicateSpan.start);
      const isBareForwardRef = query.isForwardRef && /(?<![.\w$])forwardRef\s*(?:<[\s\S]*?>)?\s*\(/.test(prefixBeforePredicate);
      const forwardRefFn = isBareForwardRef ? outputAst.variable('forwardRef') : new outputAst.ExternalExpr(R3Identifiers.forwardRef);
      predicateExpr = forwardRefFn.callFn([new outputAst.ArrowFunctionExpr([], predicateExpr)]);
    }
    const queryOptionsEntries = [];
    if (query.optionsSpan) {
      const optionsStr = query.optionsString ?? s.original.slice(query.optionsSpan.start, query.optionsSpan.end);
      queryOptionsEntries.push(new outputAst.LiteralMapSpreadAssignment(new outputAst.WrappedNodeExpr(new RawSource(optionsStr, [query.optionsSpan]))));
    }
    queryOptionsEntries.push(new outputAst.LiteralMapPropertyAssignment('isSignal', outputAst.literal(true), false));
    entry.decorators.push(outputAst.literalMap([{
      key: 'type',
      value: new outputAst.ExternalExpr(queryIdentifier),
      quoted: false
    }, {
      key: 'args',
      value: outputAst.literalArr([predicateExpr, new outputAst.LiteralMapExpr(queryOptionsEntries)]),
      quoted: false
    }]));
  }
  if (propMap.size === 0) {
    return null;
  }
  const entries = [...propMap.values()].sort((a, b) => a.offset - b.offset).map(entry => ({
    key: entry.key,
    quoted: entry.quoted,
    value: outputAst.literalArr(entry.decorators)
  }));
  return outputAst.literalMap(entries);
}
function getDecoratorSourceOffset(dec, classMeta, source) {
  if (dec.argsSpan != null) {
    return dec.argsSpan.start;
  }
  const classHeaderEnd = classMeta.nameSpan?.start ?? classMeta.span.end;
  const prefix = `@${dec.decoratorName}`;
  for (const r of classMeta.removalSpans) {
    if (r.start >= classHeaderEnd) {
      continue;
    }
    const trimmed = source.slice(r.start, r.end).trimStart();
    if (!trimmed.startsWith(prefix)) {
      continue;
    }
    const after = trimmed.slice(prefix.length);
    if (after.length === 0 || /^[\s(<]/.test(after)) {
      return r.start;
    }
  }
  return 0;
}
function buildSetClassMetadata(className, decorators, classMeta, s, deferredDeps = [], complianceMode = false, isClosureCompilerEnabled = false, compilationMode) {
  const guards = complianceMode ? [] : classMeta.laterDeclarationReferences;
  const functionSpans = isClosureCompilerEnabled ? classMeta.decoratorFunctionSpans : undefined;
  const sortedDecorators = decorators.length > 1 ? [...decorators].sort((a, b) => getDecoratorSourceOffset(a, classMeta, s.original) - getDecoratorSourceOffset(b, classMeta, s.original)) : decorators;
  const decoratorObjs = sortedDecorators.map(({
    decoratorName,
    argsSpan,
    preservedDecoratorProperties,
    resourceOverride
  }) => {
    const props = [{
      key: 'type',
      value: outputAst.variable(decoratorName),
      quoted: false
    }];
    if (argsSpan != null) {
      const inlineResources = resourceOverride && preservedDecoratorProperties;
      let argsStr = inlineResources ? inlineDecoratorResources(preservedDecoratorProperties, resourceOverride, s, guards, functionSpans) : sliceGuarded(s, argsSpan, guards, functionSpans);
      if (complianceMode) {
        argsStr = argsStr.replace(/^(\s*)\{([^\s])/, '$1{ $2').replace(/([^\s])\}(\s*)$/, '$1 }$2');
      }
      props.push({
        key: 'args',
        value: outputAst.literalArr([new outputAst.WrappedNodeExpr(new RawSource(argsStr, inlineResources ? preservedDecoratorProperties : [argsSpan]))]),
        quoted: false
      });
    }
    return outputAst.literalMap(props);
  });
  const ctorParameters = buildCtorParametersExpr(classMeta.constructorParams, s);
  const classMetadata = {
    type: outputAst.variable(className),
    decorators: outputAst.literalArr(decoratorObjs),
    ctorParameters: compilationMode === 'partial' && ctorParameters !== null ? compileCtorParameters(ctorParameters, true) : ctorParameters,
    propDecorators: buildPropDecoratorsExpr(classMeta, s, className, guards, false)
  };
  return compilationMode === 'partial' ? compileComponentDeclareClassMetadata(classMetadata, deferredDeps).toStmt() : compileComponentClassMetadata(classMetadata, deferredDeps).toStmt();
}
function printSetClassMetadata(statement, printer, emitOutsideClass = false) {
  if (emitOutsideClass || !(statement instanceof outputAst.ExpressionStatement)) {
    return printer.printStatement(statement, 0);
  }
  const stmts = stripIife(statement.expr);
  const printedStmt = stmts.map(stmt => printer.printStatement(stmt, 2)).join('\n');
  return createStaticBlock(printedStmt);
}
function createStaticBlock(statement) {
  return `  static {\n${statement}\n  }\n`;
}
function getProjectRelativePath(filePath, ctx) {
  const rootDirs = ctx.rootDirs && ctx.rootDirs.length > 0 ? ctx.rootDirs : ctx.rootDir ? [ctx.rootDir] : [];
  let shortest = null;
  for (const rootDir of rootDirs) {
    if (!rootDir) continue;
    const rel = relativePathWithin(rootDir, filePath);
    if (rel !== null && (shortest === null || rel.length < shortest.length)) {
      shortest = rel;
    }
  }
  return shortest;
}
function getProjectRelativeId(id, idKind, ctx) {
  return idKind === 'virtual' ? id : getProjectRelativePath(id, ctx);
}
function getHmrFilePath(filePath, ctx) {
  return getProjectRelativePath(filePath, ctx) ?? filePath;
}
function getRelativeContextFilePath(filePath, ctx) {
  return (getProjectRelativePath(filePath, ctx) ?? filePath).replace(/^\/+/, '');
}
function buildSetClassDebugInfo(className, relativeFilePath, content, nameOffset, forbidOrphanRendering) {
  const debugInfo = {
    type: outputAst.variable(className),
    className: outputAst.literal(className),
    filePath: relativeFilePath !== null ? outputAst.literal(relativeFilePath) : null,
    lineNumber: outputAst.literal(relativeFilePath !== null ? lineNumberAtOffset(content, nameOffset) : 0),
    forbidOrphanRendering
  };
  return compileClassDebugInfo(debugInfo).toStmt();
}
function compileHmrUpdateModule(options) {
  const {
    compiled,
    className,
    hmrFilePath,
    filePath,
    classMeta,
    decorators,
    s,
    content,
    ctx
  } = options;
  const pool = new ConstantPool(ctx.isClosureCompilerEnabled);
  const definition = compileComponentFromMetadata(compiled.meta, pool, compiled.bindingParser);
  const classMetadata = decorators.length > 0 && ctx.supportTestBed !== false ? buildSetClassMetadata(className, decorators, classMeta, s, [], ctx.complianceMode, ctx.isClosureCompilerEnabled, 'full') : null;
  const debugInfo = buildSetClassDebugInfo(className, options.idKind === 'virtual' ? filePath : getProjectRelativePath(filePath, ctx), content, options.nameOffset, ctx.forbidOrphanComponents ?? false);
  const hmrMeta = extractHmrMetadata({
    className,
    filePath: hmrFilePath,
    classMeta,
    topLevelValueBindings: options.topLevelValueBindings,
    compiled: {
      definition,
      factory: {
        initializer: compiled.factory.expression,
        statements: compiled.factory.statements
      },
      deferBlockMetadata: compiled.defer,
      classMetadata,
      debugInfo
    }
  });
  if (hmrMeta === null) {
    return null;
  }
  const statements = [...definition.statements];
  if (classMetadata !== null) {
    statements.push(classMetadata);
  }
  statements.push(debugInfo);
  return getHmrUpdateDeclaration([{
    name: 'ɵfac',
    initializer: compiled.factory.expression,
    statements: compiled.factory.statements
  }, {
    name: 'ɵcmp',
    initializer: definition.expression,
    statements
  }], pool.statements, hmrMeta, filePath, options.format);
}
function deferredImportOf(ref, importsByBinding) {
  const local = ref.localAlias;
  if (local === undefined) {
    return null;
  }
  const decl = importsByBinding.get(local);
  const binding = decl?.bindings.find(b => b.local === local);
  if (decl === undefined || binding === undefined || binding.imported === undefined) {
    return null;
  }
  const isDefaultImport = binding.imported === 'default';
  return {
    symbolName: isDefaultImport ? local : binding.imported,
    importPath: decl.specifier,
    isDefaultImport
  };
}
function deferredDepKey(importPath, symbolName) {
  return JSON.stringify([importPath, symbolName]);
}
function compileNgModuleDef(className, ngModule, deps, ctx, classes = [], classMeta, content, filePath, diagnostics) {
  const {
    optimize,
    emitDeclarationOnly,
    compilationMode
  } = ctx;
  const {
    declarations,
    imports,
    exports,
    bootstrap
  } = ngModule;
  const sourceText = typeof content === 'string' ? content : content?.original;
  const mapToVarArr = names => names ? outputAst.literalArr(names.map(d => refToExpression(d))) : null;
  const mapToRefs = names => names ? names.map(ref => ({
    value: refToExpression(ref),
    type: refToTypeExpression(ref)
  })) : [];
  const guards = ctx.complianceMode ? [] : classMeta?.laterDeclarationReferences ?? [];
  const rawExprFromSpan = (span, functionSpans) => span && content !== undefined ? new outputAst.WrappedNodeExpr(new RawSource(sliceGuarded(content, span, guards, functionSpans))) : null;
  const rawExprsFromSpans = spans => spans && content !== undefined ? spans.map(span => new outputAst.WrappedNodeExpr(new RawSource(sliceGuarded(content, span, guards)))) : null;
  const buildIsolatedTypeTupleExpr = tuple => {
    if (!tuple) {
      return null;
    }
    const buildIsolatedTypeElementExpr = el => {
      switch (el.kind) {
        case 'typeof':
          {
            if (el.references && el.references.length > 0) {
              return new outputAst.TypeofExpr(refToTypeExpression(el.references[0]));
            }
            if (el.span && sourceText !== undefined) {
              return new outputAst.TypeofExpr(new outputAst.WrappedNodeExpr(new RawSource(sourceText.substring(el.span.start, el.span.end))));
            }
            return new outputAst.WrappedNodeExpr(new RawSource('never'));
          }
        case 'callReturnType':
          {
            const calleeText = el.span && sourceText !== undefined ? sourceText.substring(el.span.start, el.span.end) : 'never';
            return new outputAst.WrappedNodeExpr(new RawSource(`ReturnType<typeof ${calleeText}>`));
          }
        case 'referenceTuple':
          {
            if (el.elements && el.elements.length > 0) {
              return outputAst.literalArr(el.elements.map(buildIsolatedTypeElementExpr));
            }
            return outputAst.literalArr((el.references ?? []).map(ref => new outputAst.TypeofExpr(refToTypeExpression(ref))));
          }
        case 'never':
        default:
          {
            if (diagnostics && filePath) {
              diagnostics.push({
                category: 1,
                code: ErrorCode.LOCAL_COMPILATION_UNSUPPORTED_EXPRESSION,
                messageText: `In experimental declaration-only emission mode, this expression is not supported in NgModule imports/exports as it cannot be referenced with 'typeof'. Use a direct reference or a supported call.`,
                filePath,
                span: el.span ? {
                  start: el.span.start,
                  end: el.span.end
                } : undefined
              });
            }
            return new outputAst.WrappedNodeExpr(new RawSource('never'));
          }
      }
    };
    const elementExprs = tuple.elements.map(buildIsolatedTypeElementExpr);
    return tuple.isArrayLiteral ? outputAst.literalArr(elementExprs) : elementExprs[0] ?? null;
  };
  const factory = compileFactory({
    name: className,
    type: {
      value: outputAst.variable(className),
      type: outputAst.variable(className)
    },
    typeArgumentCount: classMeta?.typeParameters?.length ?? 0,
    deps: deps,
    target: FactoryTarget.NgModule
  }, compilationMode);
  const sharedMeta = {
    type: {
      value: outputAst.variable(className),
      type: outputAst.variable(className)
    },
    schemas: [],
    id: rawExprFromSpan(ngModule.idSpan)
  };
  let containsForwardDecls = false;
  if (optimize && !emitDeclarationOnly && classMeta) {
    const allRefs = [...(declarations || []), ...(imports || []), ...(exports || []), ...(bootstrap || [])];
    for (const ref of allRefs) {
      const name = ref.localAlias ?? ref.consumerImport?.symbol ?? ref.typecheckImport?.symbol;
      const localClass = name ? classes.find(c => c.className === name) : undefined;
      if (localClass && localClass.span.start > classMeta.span.start) {
        containsForwardDecls = true;
        break;
      }
    }
  }
  const hasWireImports = Array.isArray(imports);
  const hasWireExports = Array.isArray(exports);
  const hasWireDeclarations = Array.isArray(declarations);
  const hasWireBootstrap = Array.isArray(bootstrap);
  const ngModuleMeta = emitDeclarationOnly ? {
    ...sharedMeta,
    kind: R3NgModuleMetadataKind.Isolated,
    selectorScopeMode: R3SelectorScopeMode.Omit,
    importsExpression: buildIsolatedTypeTupleExpr(ngModule.isolatedImports),
    exportsExpression: buildIsolatedTypeTupleExpr(ngModule.isolatedExports)
  } : compilationMode === 'partial' || optimize && (hasWireImports || !ngModule.importsSpan) && (hasWireExports || !ngModule.exportsSpan) && (hasWireDeclarations || !ngModule.declarationsSpan) && (hasWireBootstrap || !ngModule.bootstrapSpan) ? {
    ...sharedMeta,
    kind: R3NgModuleMetadataKind.Global,
    selectorScopeMode: ctx.templateParseOptions?.linkerJitMode ? R3SelectorScopeMode.Inline : ctx.supportJitMode === false ? R3SelectorScopeMode.Omit : R3SelectorScopeMode.SideEffect,
    bootstrap: mapToRefs(bootstrap),
    declarations: mapToRefs(declarations),
    imports: mapToRefs(imports),
    exports: mapToRefs(exports),
    containsForwardDecls,
    includeImportTypes: !ctx.onlyPublishPublicTypingsForNgModules,
    publicDeclarationTypes: ctx.onlyPublishPublicTypingsForNgModules ? (ngModule.publicDeclarations ?? []).map(ref => refToTypeExpression(ref)) : null
  } : {
    ...sharedMeta,
    kind: R3NgModuleMetadataKind.Local,
    selectorScopeMode: R3SelectorScopeMode.SideEffect,
    bootstrapExpression: rawExprFromSpan(ngModule.bootstrapSpan) ?? mapToVarArr(bootstrap),
    declarationsExpression: rawExprFromSpan(ngModule.declarationsSpan) ?? mapToVarArr(declarations),
    importsExpression: rawExprFromSpan(ngModule.importsSpan) ?? mapToVarArr(imports),
    exportsExpression: rawExprFromSpan(ngModule.exportsSpan) ?? mapToVarArr(exports)
  };
  const mod = compilationMode === 'partial' ? compileDeclareNgModuleFromMetadata(ngModuleMeta) : compileNgModule(ngModuleMeta);
  const statements = [...(mod.statements || [])];
  if (optimize && !emitDeclarationOnly && compilationMode !== 'partial' && classMeta) {
    const scopeTargets = [];
    const metadataMap = ctx.metadataMap || new Map();
    for (const [cachedPath, fileMeta] of metadataMap.entries()) {
      for (const otherClass of fileMeta.classes) {
        if (!otherClass.className) continue;
        const comp = otherClass.component;
        if (comp && ctx.remoteScopedClasses?.has(`${cachedPath}#${otherClass.className}`) && comp.declaringNgModule && comp.declaringNgModule.symbolId === classMeta.symbolId && comp.declaringNgModule.filePath === filePath) {
          const compClassName = otherClass.className;
          const ngModuleDecls = ngModule.declarations || [];
          const compDecl = ngModuleDecls.find(d => refName(d) === compClassName);
          if (!compDecl) continue;
          const eager = ctx.eagerlyUsedDeclarations?.get(`${cachedPath}#${compClassName}`) ?? [];
          const refs = eager.map(d => ({
            type: d.declarationType,
            ref: d.refInDeclaringModule
          })).filter(r => r.ref != null);
          const directiveRefs = refs.filter(r => r.type === 'directive' || r.type === 'component').map(r => r.ref);
          const pipeRefs = refs.filter(r => r.type === 'pipe').map(r => r.ref);
          scopeTargets.push({
            component: compDecl,
            directiveRefs,
            pipeRefs
          });
        }
      }
    }
    const ngModuleDecls = ngModule.declarations || [];
    scopeTargets.sort((a, b) => ngModuleDecls.indexOf(a.component) - ngModuleDecls.indexOf(b.component));
    const coreSetScope = outputAst.importExpr({
      moduleName: '@angular/core',
      name: 'ɵɵsetComponentScope'
    });
    const mayRequireCycleProtection = ngModule.remoteScopesMayRequireCycleProtection ?? false;
    const scopeArray = refs => {
      const validRefs = refs.filter(ref => ref.localAlias || ref.consumerImport);
      const array = outputAst.literalArr(validRefs.map(ref => refToExpression(ref)));
      return mayRequireCycleProtection && validRefs.length > 0 ? outputAst.fn([], [new outputAst.ReturnStatement(array)]) : array;
    };
    for (const target of scopeTargets) {
      statements.push(coreSetScope.callFn([refToExpression(target.component), scopeArray(target.directiveRefs), scopeArray(target.pipeRefs)]).toStmt());
    }
  }
  const injectorImportsExprs = () => {
    if (emitDeclarationOnly) {
      return [];
    }
    const hasUnresolvedImports = !hasWireImports && !!ngModule.importsSpan;
    const hasUnresolvedExports = !hasWireExports && !!ngModule.exportsSpan;
    if (!optimize || hasUnresolvedImports || hasUnresolvedExports) {
      const rawImportEls = rawExprsFromSpans(ngModule.localImportsElementSpans);
      const rawExportEls = rawExprsFromSpans(ngModule.localExportsElementSpans);
      if (rawImportEls !== null || rawExportEls !== null) {
        return [...(rawImportEls ?? []), ...(rawExportEls ?? [])];
      }
    }
    return buildInjectorImports(ngModule, content, guards);
  };
  const injectorMeta = {
    name: className,
    type: {
      value: outputAst.variable(className),
      type: outputAst.variable(className)
    },
    providers: rawExprFromSpan(ngModule.providersSpan, ctx.isClosureCompilerEnabled ? classMeta?.decoratorFunctionSpans : undefined),
    imports: injectorImportsExprs()
  };
  const inj = compilationMode === 'partial' ? compileDeclareInjectorFromMetadata(injectorMeta) : compileInjector(injectorMeta);
  return {
    factory,
    mod,
    inj,
    statements
  };
}
function buildInjectorImports(ngModule, content, guards = []) {
  const {
    imports,
    injectorImports,
    exports
  } = ngModule;
  const importExprs = (injectorImports || (imports || []).concat(exports || [])).map(d => refToExpression(d));
  if (ngModule.injectorImportRawSpans && injectorImports && content) {
    const raws = [...ngModule.injectorImportRawSpans].sort((a, b) => a.index - b.index);
    for (const raw of raws) {
      if (raw.index > importExprs.length) {
        throw new Error(`ɵinj.imports raw index ${raw.index} exceeds resolved import count ` + `${importExprs.length}; flattened-count model desynced from wire references`);
      }
      importExprs.splice(raw.index, 0, new outputAst.WrappedNodeExpr(new RawSource(sliceGuarded(content, raw.span, guards))));
    }
  }
  return importExprs;
}
function reportEagerlyImportedDeferredDependencies(diagnostics, filePath, importDeclarations, classes, deferredOnlyNames, eagerlyReferencedNames) {
  const deferredNamesByClass = new Map();
  const explicitlyDeferredNames = new Set();
  for (const classMeta of classes) {
    const component = classMeta.component;
    const byBlock = Object.values(component?.deferredImportsByBlock ?? {}).flat();
    const classNames = new Set();
    for (const ref of [...(component?.deferredImports ?? []), ...byBlock]) {
      if (ref.localAlias !== undefined) {
        explicitlyDeferredNames.add(ref.localAlias);
        classNames.add(ref.localAlias);
      }
    }
    if (classNames.size > 0) {
      deferredNamesByClass.set(classMeta, classNames);
    }
  }
  if (explicitlyDeferredNames.size === 0) {
    return;
  }
  for (const classDeferredNames of deferredNamesByClass.values()) {
    for (const decl of importDeclarations) {
      if (!decl.bindings.some(binding => classDeferredNames.has(binding.local))) {
        continue;
      }
      const canDefer = decl.bindings.every(binding => binding.isType || (deferredOnlyNames.has(binding.local) || explicitlyDeferredNames.has(binding.local)) && !eagerlyReferencedNames.has(binding.local) && !binding.valueReferenced);
      if (canDefer) {
        continue;
      }
      diagnostics.push({
        category: 1,
        code: ErrorCode.DEFERRED_DEPENDENCY_IMPORTED_EAGERLY,
        messageText: `This import contains symbols that are used both inside and outside of the ` + `\`@Component.deferredImports\` fields in the file. This renders all these ` + `defer imports useless as this import remains and its module is eagerly loaded. ` + `To fix this, make sure that all symbols from the import are *only* used within ` + `\`@Component.deferredImports\` arrays and there are no other references to those ` + `symbols present in this file.`,
        filePath,
        span: decl.span
      });
    }
  }
}
function removeDeferredImports(s, content, importDeclarations, deferredOnlyNames, eagerlyBoundNames) {
  const removed = new Set();
  if (deferredOnlyNames.size === 0) {
    return removed;
  }
  for (const decl of importDeclarations) {
    if (!decl.bindings.some(binding => !binding.isType)) {
      continue;
    }
    const deferrable = decl.bindings.every(binding => binding.isType || deferredOnlyNames.has(binding.local) && !eagerlyBoundNames.has(binding.local) && !binding.valueReferenced);
    if (!deferrable) {
      continue;
    }
    if (decl.bindings.some(binding => binding.eagerlyReferenced)) {
      convertImportToTypeOnly(s, content, decl);
    } else {
      s.remove(decl.removalSpan.start, decl.removalSpan.end);
      removed.add(decl);
    }
  }
  return removed;
}
function convertImportToTypeOnly(s, content, decl) {
  const first = decl.bindings[0];
  const hasDefaultClauseWithNamed = decl.bindings.length > 1 && first.imported === 'default' && !content.slice(decl.span.start, first.span.start).includes('{');
  if (hasDefaultClauseWithNamed) {
    const braceIdx = content.indexOf('{', first.span.end);
    s.overwrite(first.span.start, braceIdx + 1, `{ type default as ${first.local},`);
    for (const binding of decl.bindings.slice(1)) {
      if (!binding.isType) {
        s.appendLeft(binding.span.start, 'type ');
      }
    }
    return;
  }
  for (const binding of decl.bindings) {
    if (!binding.isType) {
      s.appendLeft(binding.span.start, 'type ');
    }
  }
}
function createStaticField(name, value, type, pure, isClosureCompilerEnabled) {
  const typeSuffix = type ? `: ${type}` : '';
  const nocollapse = isClosureCompilerEnabled ? '/** @nocollapse */\n  ' : '';
  const tsignore = '// @ts-ignore';
  if (!pure) {
    return `  ${nocollapse}${tsignore}\n  static ${name}${typeSuffix} = ${value};\n`;
  }
  const pureComment = isClosureCompilerEnabled ? '/** @pureOrBreakMyCode */' : '/*@__PURE__*/';
  return `  ${nocollapse}${tsignore}\n` + `  static ${name}${typeSuffix} =\n` + `    ${tsignore}\n` + `    ${pureComment} ${value};\n`;
}
function buildDeclareComponentTemplateInfo(component, filePath, content) {
  const isInline = component.templateUrl == null;
  let inlineTemplateLiteralExpression = null;
  if (usesDirectInlineTemplate(component) && component.templateSpan != null) {
    const {
      start,
      end
    } = component.templateSpan;
    const parseSourceFile = new ParseSourceFile(content, filePath);
    const startPos = offsetToPosition(content, start);
    const endPos = offsetToPosition(content, end);
    const span = new ParseSourceSpan(new ParseLocation(parseSourceFile, start, startPos.line, startPos.character), new ParseLocation(parseSourceFile, end, endPos.line, endPos.character));
    inlineTemplateLiteralExpression = new outputAst.WrappedNodeExpr(new RawSource(content.slice(start, end), [component.templateSpan]), undefined, span);
  }
  return {
    content: component.template ?? '',
    sourceUrl: component.templateUrl?.resolvedPath ?? filePath,
    isInline,
    inlineTemplateLiteralExpression
  };
}
function compileFactory(meta, compilationMode) {
  return compilationMode === 'partial' ? compileDeclareFactoryFunction(meta) : compileFactoryFunction(meta);
}
function computeComponentDependencyMetadata(compilationMode, localRuntimeResolved, isRemoteScoped, hasUnresolvedImports, hasForwardRef, standalone, declarations, rawImports, importsFactory) {
  if (compilationMode === 'local') {
    return {
      declarations: [],
      declarationListEmitMode: localRuntimeResolved ? DeclarationListEmitMode.RuntimeResolved : DeclarationListEmitMode.Direct,
      rawImports: localRuntimeResolved ? importsFactory : undefined
    };
  }
  if (!hasUnresolvedImports) {
    rawImports = undefined;
  }
  if (isRemoteScoped) {
    return {
      declarations: [],
      declarationListEmitMode: DeclarationListEmitMode.Direct,
      rawImports
    };
  }
  if (!hasUnresolvedImports || compilationMode === 'partial') {
    return {
      declarations,
      declarationListEmitMode: hasForwardRef ? DeclarationListEmitMode.Closure : DeclarationListEmitMode.Direct,
      rawImports: undefined
    };
  }
  return {
    declarations,
    declarationListEmitMode: rawImports !== undefined || !standalone ? DeclarationListEmitMode.RuntimeResolved : DeclarationListEmitMode.Direct,
    rawImports
  };
}
function templateDiagnosticLocation(component, filePath, span) {
  if (component.templateUrl != null) {
    return {
      filePath: component.templateUrl.resolvedPath,
      span
    };
  }
  const expressionSpan = component.templateSpan;
  if (component.templateContentSpan != null || expressionSpan == null) {
    return {
      filePath,
      span
    };
  }
  return {
    filePath,
    span: {
      start: expressionSpan.start,
      end: expressionSpan.end
    }
  };
}
function withTemplateDiagnosticLocation(component, filePath, diag) {
  const hasExplicitFile = Boolean(diag.sourceFilePath);
  const loc = diag.span ? hasExplicitFile ? {
    filePath: diag.sourceFilePath,
    span: diag.span
  } : component ? templateDiagnosticLocation(component, filePath, diag.span) : {
    filePath,
    span: diag.span
  } : {
    filePath: diag.sourceFilePath ?? filePath,
    span: undefined
  };
  let relatedInformation = diag.relatedInformation?.map(rel => {
    const relLoc = rel.sourceFilePath ? {
      filePath: rel.sourceFilePath,
      span: rel.span
    } : component ? templateDiagnosticLocation(component, filePath, rel.span) : {
      filePath,
      span: rel.span
    };
    return {
      messageText: rel.messageText,
      filePath: relLoc.filePath,
      span: relLoc.span
    };
  });
  if (!hasExplicitFile && component?.templateUrl != null && component.templateUrlSpan != null && component.className != null) {
    const typeForMessage = diag.category === 0 ? 'Warning' : 'Error';
    relatedInformation = [...(relatedInformation ?? []), {
      filePath,
      span: {
        start: component.templateUrlSpan.start,
        end: component.templateUrlSpan.end
      },
      messageText: `${typeForMessage} occurs in the template of component ${component.className}.`
    }];
  }
  return {
    category: diag.category,
    code: diag.code,
    messageText: diag.messageText,
    filePath: loc.filePath,
    ...(loc.span !== undefined ? {
      span: loc.span
    } : {}),
    ...(relatedInformation && relatedInformation.length > 0 ? {
      relatedInformation
    } : {})
  };
}

const NO_OWNERS = new Set();
class ResourceOwnerIndex {
  resourcesByOwner = new Map();
  ownersByResource = new Map();
  set(owner, resources) {
    this.delete(owner);
    if (resources.length === 0) {
      return;
    }
    const unique = Array.from(new Set(resources));
    this.resourcesByOwner.set(owner, unique);
    for (const resource of unique) {
      let owners = this.ownersByResource.get(resource);
      if (owners === undefined) {
        owners = new Set();
        this.ownersByResource.set(resource, owners);
      }
      owners.add(owner);
    }
  }
  delete(owner) {
    const resources = this.resourcesByOwner.get(owner);
    if (resources === undefined) {
      return;
    }
    this.resourcesByOwner.delete(owner);
    for (const resource of resources) {
      const owners = this.ownersByResource.get(resource);
      if (owners === undefined) {
        continue;
      }
      owners.delete(owner);
      if (owners.size === 0) {
        this.ownersByResource.delete(resource);
      }
    }
  }
  ownersOf(resource) {
    return this.ownersByResource.get(resource) ?? NO_OWNERS;
  }
  resourcesOf(owner) {
    return this.resourcesByOwner.get(owner);
  }
  clear() {
    this.resourcesByOwner.clear();
    this.ownersByResource.clear();
  }
}

function targetsDeclarationFile(diag, analyzedPath, knownFormats) {
  const target = diag.filePath ?? analyzedPath;
  const format = knownFormats.get(target);
  return format !== undefined ? format === 'dts' : isDeclarationFilePath(target);
}
function isAbsoluteFilePath(p) {
  return isAbsolutePosixOrWindowsPath(p) || p.startsWith('\\\\');
}
function isSourceOrConfigFile(filePath) {
  return /\.(?:[cm]?[jt]sx?|json)$/i.test(filePath);
}
function mergeCompilerOptions(base, overrides) {
  if (!overrides) {
    return base ?? {};
  }
  const defined = Object.fromEntries(Object.entries(overrides).filter(([, value]) => value !== undefined));
  return {
    ...base,
    ...defined
  };
}
function createHybridCompiler(innerAnalyzer, options = {}) {
  const angularCompilerOptions = mergeCompilerOptions(innerAnalyzer.getCompilerOptions?.(), options.compilerOptions);
  const optionDiagnostics = verifyCompilerOptions(angularCompilerOptions);
  const tcbConfig = buildTypeCheckingConfig(angularCompilerOptions, options.enableTemplateTypeChecker);
  const isClosureCompilerEnabled = angularCompilerOptions.annotateForClosureCompiler === true;
  const emitDeclarationOnly = angularCompilerOptions.emitDeclarationOnly === true && angularCompilerOptions._experimentalAllowEmitDeclarationOnly === true;
  const onlyPublishPublicTypingsForNgModules = angularCompilerOptions.onlyPublishPublicTypingsForNgModules === true;
  const workspaceName = angularCompilerOptions.workspaceName || undefined;
  const rootDirs = angularCompilerOptions.rootDirs;
  const enableHmr = angularCompilerOptions._enableHmr;
  const optimize = options.optimize ?? false;
  const compilationMode = resolveCompilationMode(angularCompilerOptions, {
    optimize
  });
  return new HybridCompiler(innerAnalyzer, {
    optimize: compilationMode !== 'local',
    compilationMode,
    tcbConfig,
    optionDiagnostics,
    legacyOptionalChaining: angularCompilerOptions.legacyOptionalChaining,
    isClosureCompilerEnabled,
    onlyExplicitDeferDependencyImports: angularCompilerOptions.onlyExplicitDeferDependencyImports,
    enableTemplateSourceLocations: angularCompilerOptions.enableTemplateSourceLocations,
    emitDeclarationOnly,
    onlyPublishPublicTypingsForNgModules,
    forbidOrphanComponents: angularCompilerOptions.forbidOrphanComponents,
    supportJitMode: angularCompilerOptions.supportJitMode !== false,
    preserveWhitespaces: angularCompilerOptions.preserveWhitespaces,
    supportTestBed: angularCompilerOptions.supportTestBed,
    enableI18nLegacyMessageIdFormat: angularCompilerOptions.enableI18nLegacyMessageIdFormat,
    i18nUseExternalIds: angularCompilerOptions.i18nUseExternalIds,
    i18nNormalizeLineEndingsInICUs: angularCompilerOptions.i18nNormalizeLineEndingsInICUs,
    i18nPreserveWhitespaceForLegacyExtraction: angularCompilerOptions.i18nPreserveWhitespaceForLegacyExtraction,
    enableHmr,
    rootDir: options.rootDir,
    workspaceName,
    rootDirs,
    incremental: options.incremental,
    transformStylesheet: options.transformStylesheet,
    tracer: options.tracer
  });
}
class HybridCompiler {
  analyzer;
  fileCache = new Map();
  incremental = new IncrementalEmitTracker(filePath => this.isDeclarationFile(filePath));
  incrementalEnabled;
  currentProcessedFiles = new Map();
  currentProcessErrors = new Map();
  optimize;
  compilationMode;
  diagnosticsMap = new Map();
  analysisDiagnosticsBySource = new Map();
  processedDiagnosticsBySource = new Map();
  optionDiagnostics = [];
  tcbConfig;
  templateParseOptions;
  legacyOptionalChaining;
  isClosureCompilerEnabled;
  emitDeclarationOnly;
  onlyExplicitDeferDependencyImports;
  enableTemplateSourceLocations;
  onlyPublishPublicTypingsForNgModules;
  forbidOrphanComponents;
  supportJitMode;
  supportTestBed;
  i18nUseExternalIds;
  enableHmr;
  rootDir;
  complianceMode;
  workspaceName;
  rootDirs;
  transformStylesheet;
  tracer;
  reuseProcessedFiles;
  verifyReusedProcessedFiles;
  processedFiles = new ProcessedFileCache();
  pendingVerification = new Map();
  knownResources = new Set();
  knownVirtualFiles = new Set();
  processedResourceOwners = new ResourceOwnerIndex();
  unresolvedTemplateStyleFiles = new Set();
  metadataByFile = new Map();
  knownFormats = new Map();
  lastChunkByFile = new Map();
  componentTemplateConsumers = new Map();
  ngContentSignatureByFile = new Map();
  jsDirtyFiles = new Set();
  pendingDeltaChunks = [];
  serializedObjects = new WeakMap();
  ngContentSignatures = new WeakMap();
  hasCompiled = false;
  pendingCompilation = Promise.resolve();
  constructor(analyzer, options = {}) {
    this.emitDeclarationOnly = options.emitDeclarationOnly ?? false;
    this.compilationMode = this.emitDeclarationOnly ? 'local' : options.compilationMode ?? (options.optimize === false ? 'local' : 'full');
    this.optimize = this.compilationMode !== 'local';
    this.templateParseOptions = {
      preserveWhitespaces: options.preserveWhitespaces ?? false,
      preserveSignificantWhitespace: options.i18nPreserveWhitespaceForLegacyExtraction ?? true,
      enableI18nLegacyMessageIdFormat: options.enableI18nLegacyMessageIdFormat !== false,
      i18nNormalizeLineEndingsInICUs: options.i18nNormalizeLineEndingsInICUs === true,
      ...options.templateParseOptions
    };
    this.supportJitMode = options.supportJitMode !== false;
    this.supportTestBed = options.supportTestBed !== false;
    this.i18nUseExternalIds = options.i18nUseExternalIds !== false;
    this.enableHmr = options.enableHmr === true;
    this.analyzer = analyzer;
    this.tcbConfig = options.tcbConfig ?? buildTypeCheckingConfig({});
    this.legacyOptionalChaining = options.legacyOptionalChaining ?? LEGACY_OPTIONAL_CHAINING_DEFAULT;
    this.isClosureCompilerEnabled = options.isClosureCompilerEnabled ?? false;
    this.onlyExplicitDeferDependencyImports = options.onlyExplicitDeferDependencyImports ?? false;
    this.enableTemplateSourceLocations = options.enableTemplateSourceLocations ?? false;
    this.onlyPublishPublicTypingsForNgModules = options.onlyPublishPublicTypingsForNgModules ?? false;
    this.forbidOrphanComponents = options.forbidOrphanComponents ?? false;
    if (this.compilationMode === 'partial' && options.supportTestBed === false) {
      throw new Error('TestBed support ("supportTestBed" option) cannot be disabled in partial compilation mode.');
    }
    if (this.compilationMode === 'partial' && options.supportJitMode === false) {
      throw new Error('JIT mode support ("supportJitMode" option) cannot be disabled in partial compilation mode.');
    }
    if (options.supportJitMode === false && this.forbidOrphanComponents) {
      throw new Error('JIT mode support ("supportJitMode" option) cannot be disabled when forbidOrphanComponents is set to true');
    }
    const configErrors = options.optionDiagnostics ?? (this.tcbConfig.extendedDiagnostics ? verifyExtendedDiagnosticsOptions({
      strictTemplates: this.tcbConfig.checkTemplateBodies,
      extendedDiagnostics: this.tcbConfig.extendedDiagnostics
    }) : []);
    this.optionDiagnostics = [...configErrors];
    if (this.optionDiagnostics.length > 0) {
      this.tcbConfig = {
        ...this.tcbConfig,
        disabledExtendedDiagnostics: true
      };
    }
    if (options.rootDir !== undefined) {
      const norm = options.rootDir.replace(/\\/g, '/');
      if (!isAbsolutePosixOrWindowsPath(norm)) {
        throw new Error(`'${options.rootDir}' in 'rootDir' must be an absolute path`);
      }
      this.rootDir = norm;
    }
    this.complianceMode = options.complianceMode ?? false;
    this.incrementalEnabled = options.incremental ?? true;
    this.reuseProcessedFiles = this.incrementalEnabled && (options.reuseProcessedFiles ?? true);
    this.verifyReusedProcessedFiles = options.verifyReusedProcessedFiles ?? false;
    this.transformStylesheet = options.transformStylesheet;
    this.tracer = options.tracer ?? NOOP_TRACER;
    this.workspaceName = options.workspaceName;
    if (options.rootDirs) {
      this.rootDirs = options.rootDirs.map(d => {
        const norm = d.replace(/\\/g, '/');
        if (!isAbsolutePosixOrWindowsPath(norm)) {
          throw new Error(`'${d}' in 'rootDirs' must be an absolute path`);
        }
        return norm;
      });
    } else {
      this.rootDirs = undefined;
    }
  }
  getDiagnostics(options) {
    const includeDeclarationFiles = options?.includeDeclarationFiles ?? false;
    const allDiagnostics = [];
    for (const [analyzedPath, diags] of this.diagnosticsMap) {
      for (const diag of diags) {
        if (includeDeclarationFiles || !targetsDeclarationFile(diag, analyzedPath, this.knownFormats)) {
          allDiagnostics.push(diag);
        }
      }
    }
    allDiagnostics.sort((a, b) => (a.filePath ?? '').localeCompare(b.filePath ?? '') || (a.span?.start ?? -1) - (b.span?.start ?? -1));
    return allDiagnostics;
  }
  async prepareChunk(chunk) {
    return this.tracer.sliceAsync(SpanKind.PrepareChunk, async () => {
      this.recordChunkDiagnostics(chunk);
      if (!this.incrementalEnabled) {
        for (const file of chunk.files) {
          this.fileCache.delete(file.filePath);
        }
      }
      const metadataMap = chunkMetadataMap(chunk);
      if (this.emitDeclarationOnly || !this.optimize && chunk.files.length <= 1) {
        return {
          remoteScopedClasses: new Set(),
          metadataMap,
          eagerlyUsedDeclarations: new Map()
        };
      }
      const boundFiles = await Promise.all(chunk.files.map(async file => ({
        file,
        analysis: await this.ensureBoundWithMetadata(file, undefined, metadataMap)
      })));
      return this.finalizePreparedChunk(chunk, boundFiles, metadataMap);
    });
  }
  recordChunkDeclarationFiles(chunk) {
    if (!chunk.declarationFiles) {
      return;
    }
    for (const filePath of chunk.declarationFiles) {
      this.knownFormats.set(filePath, 'dts');
    }
  }
  recordChunkDiagnostics(chunk) {
    this.tracer.count(Counter.FilesAnalyzed, chunk.files.length);
    this.recordChunkDeclarationFiles(chunk);
    if (chunk.removedFiles && chunk.removedFiles.length > 0) {
      for (const removed of chunk.removedFiles) {
        this.evictRemovedFile(removed);
      }
      if (this.incrementalEnabled) {
        this.incremental.recordChanges([], chunk.removedFiles);
      }
      for (const removed of chunk.removedFiles) {
        this.knownFormats.delete(removed);
      }
    }
    const skipSourceFileValidator = this.optionDiagnostics.length > 0;
    for (const file of chunk.files) {
      this.recordMetadata(file);
      this.lastChunkByFile.set(file.filePath, chunk);
      const diagnostics = [];
      if (file.diagnostics) {
        diagnostics.push(...file.diagnostics.map(withErrorGuide));
      }
      if (!skipSourceFileValidator && file.sourceFileValidatorDiagnostics) {
        diagnostics.push(...file.sourceFileValidatorDiagnostics.map(withErrorGuide));
      }
      this.replaceDiagnostics(this.analysisDiagnosticsBySource, file.filePath, diagnostics.map(diag => ({
        target: file.filePath,
        diag
      })));
    }
  }
  replaceDiagnostics(contributions, source, next) {
    for (const {
      target,
      diag
    } of contributions.get(source) ?? []) {
      const existing = this.diagnosticsMap.get(target);
      if (existing === undefined) {
        continue;
      }
      const remaining = existing.filter(d => d !== diag);
      if (remaining.length > 0) {
        this.diagnosticsMap.set(target, remaining);
      } else {
        this.diagnosticsMap.delete(target);
      }
    }
    if (next.length === 0) {
      contributions.delete(source);
      return;
    }
    contributions.set(source, next);
    for (const {
      target,
      diag
    } of next) {
      const existing = this.diagnosticsMap.get(target);
      if (existing === undefined) {
        this.diagnosticsMap.set(target, [diag]);
      } else {
        existing.push(diag);
      }
    }
  }
  forgetDiagnosticsOf(filePath) {
    this.replaceDiagnostics(this.analysisDiagnosticsBySource, filePath, []);
    this.replaceDiagnostics(this.processedDiagnosticsBySource, filePath, []);
  }
  evictRemovedFile(filePath) {
    this.forgetDiagnosticsOf(filePath);
    this.fileCache.delete(filePath);
    this.metadataByFile.delete(filePath);
    this.knownVirtualFiles.delete(filePath);
    this.lastChunkByFile.delete(filePath);
    this.processedFiles.delete(filePath);
    this.currentProcessedFiles.delete(filePath);
    this.currentProcessErrors.delete(filePath);
    this.processedResourceOwners.delete(filePath);
    this.unresolvedTemplateStyleFiles.delete(filePath);
    this.ngContentSignatureByFile.delete(filePath);
    this.jsDirtyFiles.delete(filePath);
    this.componentTemplateConsumers.delete(filePath);
    for (const consumers of this.componentTemplateConsumers.values()) {
      consumers.delete(filePath);
    }
  }
  recordMetadata(result) {
    if (result.idKind === 'virtual') {
      this.knownVirtualFiles.add(result.filePath);
    }
    if (result.format !== undefined) {
      this.knownFormats.set(result.filePath, result.format);
    }
    if (this.metadataByFile.get(result.filePath) === result) {
      return;
    }
    this.metadataByFile.set(result.filePath, result);
    if (this.incrementalEnabled) {
      this.recordComponentTemplateConsumers(result.filePath, result);
    }
  }
  isDeclarationFile = filePath => {
    const known = this.knownFormats.get(filePath);
    return known !== undefined ? known === 'dts' : isDeclarationFilePath(filePath);
  };
  invalidateCachedFile(filePath) {
    this.fileCache.delete(filePath);
    this.metadataByFile.delete(filePath);
  }
  dropProcessedOutput(owners) {
    for (const ownerTs of owners) {
      this.processedFiles.delete(ownerTs);
      this.jsDirtyFiles.add(ownerTs);
    }
  }
  recordComponentTemplateConsumers(filePath, result) {
    for (const consumers of this.componentTemplateConsumers.values()) {
      consumers.delete(filePath);
    }
    const ngContentParts = [];
    for (const cls of result.classes) {
      const component = cls.component;
      if (!component) {
        continue;
      }
      if (cls.className) {
        ngContentParts.push(`${cls.className}:${this.ngContentSignatureOf(component)}`);
      }
      if (component.templateUrl?.resolvedPath) {
        this.knownResources.add(component.templateUrl.resolvedPath);
        if (component.templateUrl.idKind === 'virtual') {
          this.knownVirtualFiles.add(component.templateUrl.resolvedPath);
        }
      }
      for (const styleUrl of component.styleUrls ?? []) {
        if (styleUrl.resolvedPath) {
          this.knownResources.add(styleUrl.resolvedPath);
          if (styleUrl.idKind === 'virtual') {
            this.knownVirtualFiles.add(styleUrl.resolvedPath);
          }
        }
      }
      const declarations = [...(component.resolvedDeclarations ?? []), ...(component.resolvedDeferredDeclarations ?? []), ...Object.values(component.resolvedDeferredDeclarationsByBlock ?? {}).flat()];
      for (const decl of declarations) {
        if (!needsNgContentSelectors(decl) || !decl.filePath || decl.filePath === filePath) {
          continue;
        }
        let consumers = this.componentTemplateConsumers.get(decl.filePath);
        if (!consumers) {
          consumers = new Set();
          this.componentTemplateConsumers.set(decl.filePath, consumers);
        }
        consumers.add(filePath);
      }
    }
    const nextSignature = ngContentParts.join(';');
    const prevSignature = this.ngContentSignatureByFile.get(filePath);
    this.ngContentSignatureByFile.set(filePath, nextSignature);
    if (prevSignature !== undefined && prevSignature !== nextSignature) {
      for (const consumer of this.componentTemplateConsumers.get(filePath) ?? []) {
        this.jsDirtyFiles.add(consumer);
      }
    }
  }
  finalizePreparedChunk(chunk, boundFiles, metadataMap) {
    const remoteScopedClasses = new Set();
    const eagerlyUsedDeclarations = new Map();
    const cyclicClasses = new Set();
    const cycleDiagnostics = new Map();
    const chunkFileIds = new Set(chunk.files.map(f => f.fileId));
    const fileIdToPath = new Map(chunk.files.map(f => [f.fileId, f.filePath]));
    const dynamicGraph = seedStaticChunkGraph(chunk, chunkFileIds);
    for (const {
      file,
      analysis
    } of boundFiles) {
      if (!analysis) continue;
      for (const classMeta of file.classes) {
        if (!classMeta.component || !classMeta.className) continue;
        const className = classMeta.className;
        const classKey = makeClassKey(className, classMeta.span.start);
        const boundTarget = analysis.preparedTcbData?.boundTargetMap.get(classKey);
        if (!boundTarget) continue;
        const eagerDecls = collectEagerTemplateDeclarations(file.filePath, classMeta.component, boundTarget);
        const componentKey = `${file.filePath}#${className}`;
        if (this.compilationMode !== 'partial') {
          eagerlyUsedDeclarations.set(componentKey, eagerDecls);
        }
        if (classMeta.component.standalone && !classMeta.component.declaringNgModule) {
          continue;
        }
        if (this.compilationMode === 'partial') {
          const cycleDiag = buildPartialCycleDiagnostic(file, classMeta, eagerDecls, chunkFileIds, fileIdToPath, dynamicGraph);
          if (cycleDiag !== null) {
            cyclicClasses.add(componentKey);
            let diags = cycleDiagnostics.get(file.filePath);
            if (!diags) {
              diags = [];
              cycleDiagnostics.set(file.filePath, diags);
            }
            diags.push(cycleDiag);
            continue;
          }
          recordSyntheticImportEdges(dynamicGraph, file.fileId, eagerDecls, chunkFileIds);
          continue;
        }
        if (hasEagerDependencyCycle(file.fileId, eagerDecls, chunkFileIds, dynamicGraph)) {
          remoteScopedClasses.add(componentKey);
          continue;
        }
        recordSyntheticImportEdges(dynamicGraph, file.fileId, eagerDecls, chunkFileIds);
      }
    }
    return {
      remoteScopedClasses,
      metadataMap,
      eagerlyUsedDeclarations,
      cyclicClasses,
      cycleDiagnostics
    };
  }
  async init() {
    const iterator = this.optimize ? this.analyzer.analyzeOptimized() : this.analyzer.analyze();
    for await (const _ of iterator) {}
  }
  async ensureReady() {
    await this.pendingCompilation;
  }
  async updateFileContent(updates) {
    if (updates.length === 0) {
      return;
    }
    await this.enqueueUpdate(async () => {
      await this.recordInvalidations(updates.map(({
        filePath,
        idKind,
        format
      }) => ({
        filePath,
        updateType: FileUpdateType.Changed,
        ...(idKind !== undefined ? {
          idKind
        } : {}),
        ...(format !== undefined ? {
          format
        } : {})
      })));
      return this.analyzer.updateFileContent(updates);
    });
  }
  async invalidateFiles(updates) {
    if (updates.length === 0) {
      return;
    }
    await this.enqueueUpdate(async () => {
      await this.recordInvalidations(updates);
      return this.analyzer.invalidateFiles(updates);
    });
  }
  async setEntryPoints(entryPoints) {
    await this.enqueueUpdate(async () => {
      const invalidated = await this.analyzer.setEntryPoints(entryPoints);
      if (this.incrementalEnabled && invalidated.length > 0) {
        this.incremental.recordChanges(invalidated, []);
      }
      return invalidated;
    });
  }
  async clearResolutionCache() {
    await this.enqueueUpdate(async () => {
      if (!this.analyzer.clearResolutionCache) {
        throw new Error('Analyzer does not support clearResolutionCache');
      }
      const invalidated = await this.analyzer.clearResolutionCache();
      this.dropProcessedOutput(this.unresolvedTemplateStyleFiles);
      if (this.transformStylesheet !== undefined) {
        this.processedFiles.clear();
        this.dropProcessedOutput(this.lastChunkByFile.keys());
      }
      const changed = invalidated.filter(filePath => !this.isDeclarationFile(filePath));
      if (this.incrementalEnabled && changed.length > 0) {
        this.incremental.recordChanges(changed, []);
      }
      return invalidated;
    });
  }
  applyInvalidations(updates, invalidatedTsFiles, canonicalPaths) {
    this.recordCanonicalInvalidations(updates, canonicalPaths);
    for (const filePath of invalidatedTsFiles) {
      this.invalidateCachedFile(filePath);
    }
  }
  async recordInvalidations(updates) {
    const canonical = await this.analyzer.canonicalPaths?.(updates.map(({
      filePath
    }) => filePath));
    this.recordCanonicalInvalidations(updates, canonical);
  }
  recordCanonicalInvalidations(updates, canonicalPaths) {
    const changed = [];
    const deleted = [];
    let resetBaseline = false;
    updates.forEach(({
      filePath: hostPath,
      updateType,
      idKind,
      format
    }, i) => {
      const isVirtual = idKind === 'virtual' || idKind === undefined && this.knownVirtualFiles.has(hostPath);
      if (isVirtual) {
        this.knownVirtualFiles.add(hostPath);
      }
      const filePath = isVirtual ? hostPath : canonicalPaths?.[i] ?? hostPath;
      if (this.isDeclarationFile(filePath)) {
        resetBaseline = true;
      }
      if (format !== undefined) {
        this.knownFormats.set(filePath, format);
      }
      if (!isVirtual && !isSourceOrConfigFile(filePath) && !this.knownFormats.has(filePath) && !this.lastChunkByFile.has(filePath) && !this.knownResources.has(filePath)) {
        this.processedFiles.clear();
        for (const knownTs of this.lastChunkByFile.keys()) {
          this.jsDirtyFiles.add(knownTs);
        }
      }
      this.dropProcessedOutput(this.processedResourceOwners.ownersOf(filePath));
      if (hostPath !== filePath) {
        this.dropProcessedOutput(this.processedResourceOwners.ownersOf(hostPath));
      }
      this.invalidateCachedFile(filePath);
      if (updateType === FileUpdateType.Deleted) {
        deleted.push(filePath);
        this.evictRemovedFile(filePath);
      } else {
        if (this.transformStylesheet !== undefined) {
          this.processedFiles.delete(filePath);
          if (this.lastChunkByFile.has(filePath)) {
            this.jsDirtyFiles.add(filePath);
          }
        }
        changed.push(filePath);
      }
    });
    if (changed.length > 0) {
      this.dropProcessedOutput(this.unresolvedTemplateStyleFiles);
    }
    if (this.incrementalEnabled) {
      if (resetBaseline) {
        this.incremental.invalidateBaseline();
      }
      this.incremental.recordChanges(changed, deleted);
    }
    for (const filePath of deleted) {
      this.knownFormats.delete(filePath);
    }
  }
  enqueueUpdate(applyUpdate) {
    const update = this.pendingCompilation.then(() => this.runUpdate(applyUpdate));
    this.pendingCompilation = update.catch(() => {});
    return update;
  }
  async runUpdate(applyUpdate) {
    try {
      const invalidatedTsFiles = await applyUpdate();
      for (const filePath of invalidatedTsFiles) {
        this.invalidateCachedFile(filePath);
      }
      const iterator = this.optimize ? this.analyzer.analyzeOptimizedDelta() : this.analyzer.analyzeDelta();
      for await (const chunk of iterator) {
        this.recordChunkDeclarationFiles(chunk);
        if (chunk.files.length > 0 || chunk.removedFiles && chunk.removedFiles.length > 0) {
          for (const file of chunk.files) {
            this.invalidateCachedFile(file.filePath);
          }
          for (const removed of chunk.removedFiles ?? []) {
            this.invalidateCachedFile(removed);
          }
          this.pendingDeltaChunks.push(chunk);
        }
      }
    } catch (error) {
      this.fileCache.clear();
      this.metadataByFile.clear();
      this.pendingDeltaChunks.length = 0;
      throw error;
    }
  }
  analyze() {
    return this.fullAsync(this.analyzer.analyze());
  }
  analyzeOptimized() {
    return this.fullAsync(this.analyzer.analyzeOptimized());
  }
  recordFullChunk(chunk) {
    this.recordChunkDeclarationFiles(chunk);
    for (const file of chunk.files) {
      this.recordMetadata(file);
      this.lastChunkByFile.set(file.filePath, chunk);
    }
  }
  async *fullAsync(chunks) {
    this.jsDirtyFiles.clear();
    this.pendingDeltaChunks.length = 0;
    for await (const chunk of chunks) {
      this.recordFullChunk(chunk);
      yield chunk;
    }
  }
  recordDeltaChunk(chunk, yieldedFiles) {
    this.recordChunkDeclarationFiles(chunk);
    if (chunk.removedFiles && chunk.removedFiles.length > 0) {
      for (const removed of chunk.removedFiles) {
        this.evictRemovedFile(removed);
      }
      if (this.incrementalEnabled) {
        this.incremental.recordChanges([], chunk.removedFiles);
      }
      for (const removed of chunk.removedFiles) {
        this.knownFormats.delete(removed);
      }
    }
    for (const file of chunk.files) {
      yieldedFiles.add(file.filePath);
      this.recordMetadata(file);
      this.lastChunkByFile.set(file.filePath, chunk);
    }
    return chunk.files.length > 0 || Boolean(chunk.removedFiles && chunk.removedFiles.length > 0);
  }
  *drainJsDirtyChunks(yieldedFiles) {
    while (this.jsDirtyFiles.size > 0) {
      const dirtyFile = this.jsDirtyFiles.values().next().value;
      this.jsDirtyFiles.delete(dirtyFile);
      if (yieldedFiles.has(dirtyFile)) {
        continue;
      }
      const prevChunk = this.lastChunkByFile.get(dirtyFile);
      if (!prevChunk) {
        continue;
      }
      const refreshedFiles = prevChunk.files.map(f => this.metadataByFile.get(f.filePath) ?? f);
      const refreshedChunk = {
        files: refreshedFiles,
        staticEdges: prevChunk.staticEdges
      };
      for (const f of refreshedFiles) {
        yieldedFiles.add(f.filePath);
        this.lastChunkByFile.set(f.filePath, refreshedChunk);
      }
      yield refreshedChunk;
    }
  }
  analyzeDelta() {
    return this.deltaAsync(this.analyzer.analyzeDelta());
  }
  analyzeOptimizedDelta() {
    return this.deltaAsync(this.analyzer.analyzeOptimizedDelta());
  }
  async *deltaAsync(chunks) {
    const yieldedFiles = new Set();
    for (const chunk of this.pendingDeltaChunks.splice(0)) {
      if (this.recordDeltaChunk(chunk, yieldedFiles)) {
        yield chunk;
      }
    }
    for await (const chunk of chunks) {
      if (this.recordDeltaChunk(chunk, yieldedFiles)) {
        yield chunk;
      }
    }
    yield* this.drainJsDirtyChunks(yieldedFiles);
  }
  beginCompilationPass() {
    const useDelta = this.hasCompiled && this.incrementalEnabled;
    if (!useDelta) {
      this.currentProcessedFiles.clear();
      this.currentProcessErrors.clear();
      if (!this.incrementalEnabled) {
        this.fileCache.clear();
        this.metadataByFile.clear();
        this.lastChunkByFile.clear();
        this.processedFiles.clear();
        this.processedResourceOwners.clear();
        this.unresolvedTemplateStyleFiles.clear();
        this.analysisDiagnosticsBySource.clear();
        this.processedDiagnosticsBySource.clear();
        this.diagnosticsMap.clear();
      }
    }
    return {
      useDelta,
      useOptimized: this.optimize && !this.emitDeclarationOnly
    };
  }
  async compile(options) {
    const {
      useDelta,
      useOptimized
    } = this.beginCompilationPass();
    const chunks = useDelta ? useOptimized ? this.analyzeOptimizedDelta() : this.analyzeDelta() : useOptimized ? this.analyzeOptimized() : this.analyze();
    for await (const chunk of chunks) {
      if (chunk.files.length === 0) {
        this.recordChunkDiagnostics(chunk);
        continue;
      }
      const chunkContext = await this.prepareChunk(chunk);
      for (const fileResult of chunk.files) {
        const filePath = fileResult.filePath;
        if (isHostLoadFailure(fileResult)) {
          this.currentProcessedFiles.delete(filePath);
          this.currentProcessErrors.delete(filePath);
          this.processedFiles.delete(filePath);
          this.processedResourceOwners.delete(filePath);
          this.unresolvedTemplateStyleFiles.delete(filePath);
          this.replaceDiagnostics(this.processedDiagnosticsBySource, filePath, []);
          this.recordForIncrementalEmit(fileResult, chunkContext, undefined);
          continue;
        }
        const content = options?.readFile ? options.readFile(filePath) : this.fileCache.get(filePath)?.sourceContent ?? (await this.analyzer.getFileContent(filePath));
        if (content === undefined) {
          this.currentProcessedFiles.delete(filePath);
          continue;
        }
        try {
          const processed = await this.processFile(filePath, content, fileResult, chunkContext);
          this.currentProcessedFiles.set(filePath, processed);
          this.currentProcessErrors.delete(filePath);
        } catch (e) {
          this.currentProcessedFiles.delete(filePath);
          this.currentProcessErrors.set(filePath, e instanceof Error ? e.message : String(e));
        }
      }
    }
    this.hasCompiled = true;
    return this.currentProcessedFiles;
  }
  createEmitFilter() {
    if (!this.incrementalEnabled) {
      return () => true;
    }
    return this.incremental.createEmitFilter();
  }
  recordSuccessfulEmit(emittedFiles) {
    if (!this.incrementalEnabled) {
      return;
    }
    this.incremental.recordSuccessfulEmit(emittedFiles);
  }
  async getCachedMetadata(filePath) {
    return this.metadataByFile.get(filePath) ?? (await this.analyzer.getMetadataForFile(filePath));
  }
  async getTcbForFile(filePath) {
    return (await this.ensureTcb(filePath)).tcb || null;
  }
  hasTcbCandidates(classes) {
    return classes.some(c => Boolean(c.className) && (c.component !== undefined && !c.component.isJit || c.directive !== undefined && !c.directive.isJit && this.tcbConfig.typeCheckHostBindings !== false && (c.directive.hostProperties.length > 0 || c.hostBindings.length > 0 || c.hostListeners.length > 0)));
  }
  prepareFileAnalysisForBinding(result, content, knownMetadata) {
    const normalized = result.filePath;
    this.recordMetadata(result);
    const fileAnalysis = getOrCreateFileAnalysis(this.fileCache, normalized);
    if (!this.hasTcbCandidates(result.classes)) {
      fileAnalysis.parsedTemplates.clear();
      fileAnalysis.preparedTcbData = null;
      fileAnalysis.tcb = null;
      fileAnalysis.boundFingerprint = undefined;
      return {
        fileAnalysis,
        effectiveContent: content,
        boundFingerprint: undefined,
        reuseExisting: true
      };
    }
    const effectiveContent = content ?? fileAnalysis.sourceContent;
    const boundFingerprint = effectiveContent !== undefined ? this.computeBoundFingerprint(normalized, effectiveContent, result, knownMetadata) : undefined;
    if (fileAnalysis.preparedTcbData !== undefined && boundFingerprint !== undefined && fileAnalysis.boundFingerprint === boundFingerprint) {
      return {
        fileAnalysis,
        effectiveContent,
        boundFingerprint,
        reuseExisting: true
      };
    }
    if (fileAnalysis.boundFingerprint !== undefined && fileAnalysis.boundFingerprint !== boundFingerprint) {
      fileAnalysis.parsedTemplates.clear();
      fileAnalysis.preparedTcbData = undefined;
      fileAnalysis.tcb = undefined;
    }
    return {
      fileAnalysis,
      effectiveContent,
      boundFingerprint,
      reuseExisting: false
    };
  }
  async ensureBound(filePath) {
    const cached = this.fileCache.get(filePath);
    if (cached && cached.preparedTcbData !== undefined && this.metadataByFile.has(filePath)) {
      return cached;
    }
    const result = await this.getCachedMetadata(filePath);
    if (!result) {
      return unanalyzedFile(filePath);
    }
    return this.ensureBoundWithMetadata(result);
  }
  async ensureBoundWithMetadata(result, content, knownMetadata) {
    const {
      fileAnalysis,
      effectiveContent,
      boundFingerprint,
      reuseExisting
    } = this.prepareFileAnalysisForBinding(result, content, knownMetadata);
    if (reuseExisting) {
      return fileAnalysis;
    }
    const filePath = result.filePath;
    const fileContent = effectiveContent !== undefined ? effectiveContent : await this.analyzer.getFileContent(filePath);
    const tcbTargets = await buildTcbTargets(filePath, fileContent, result.classes, fileAnalysis.parsedTemplates, this.templateParseOptions, this.tcbConfig, {
      analyzer: this.analyzer,
      fileCache: this.fileCache,
      knownMetadata,
      onMetadata: metadata => this.recordMetadata(metadata)
    }, this.tracer);
    const finalFingerprint = boundFingerprint ?? this.computeBoundFingerprint(filePath, fileContent, result, knownMetadata);
    const prepared = this.tracer.slice(SpanKind.PrepareTcbTargets, () => prepareTcbTargets(filePath, tcbTargets, fileContent, this.tcbConfig, result.classes, this.tracer));
    fileAnalysis.preparedTcbData = prepared ?? null;
    fileAnalysis.sourceContent = fileContent;
    fileAnalysis.boundFingerprint = finalFingerprint;
    return fileAnalysis;
  }
  computeBoundFingerprint(filePath, content, result, knownMetadata) {
    if (content === undefined || !this.incrementalEnabled) {
      return undefined;
    }
    const pieces = [content, this.serializeCached(result), this.serializeCached(this.tcbConfig), this.serializeCached(this.templateParseOptions)];
    for (const cls of result.classes) {
      if (!cls.className || !cls.component) {
        continue;
      }
      const depInputs = this.dependencyTemplateInputs(filePath, cls.component, knownMetadata);
      if (depInputs === null) {
        return undefined;
      }
      pieces.push(...depInputs);
    }
    return fingerprintOf(pieces);
  }
  async ensureTcb(filePath) {
    const fileAnalysis = await this.ensureBound(filePath);
    if (fileAnalysis.tcb !== undefined) {
      return fileAnalysis;
    }
    if (!this.optimize || !fileAnalysis.preparedTcbData) {
      fileAnalysis.tcb = null;
      return fileAnalysis;
    }
    const normPath = fileAnalysis.filePath;
    const result = await this.getCachedMetadata(normPath);
    if (!result) {
      fileAnalysis.tcb = null;
      return fileAnalysis;
    }
    const tcbResult = generateTcbCode(normPath, fileAnalysis.preparedTcbData, this.tcbConfig, result.namespaceAliasConflicts);
    if (!tcbResult) {
      fileAnalysis.tcb = null;
      return fileAnalysis;
    }
    let inlineTcbInfo = {
      sourceContent: '',
      classes: []
    };
    if (tcbResult.isInline) {
      const content = fileAnalysis.sourceContent ?? (await this.analyzer.getFileContent(normPath));
      inlineTcbInfo = {
        sourceContent: content,
        classes: result.classes
      };
    }
    const tcbCode = combineTcbContent(tcbResult, normPath, inlineTcbInfo);
    fileAnalysis.tcb = tcbCode;
    return fileAnalysis;
  }
  async getParsedTemplate(filePath, classKey) {
    const parsed = (await this.ensureBound(filePath)).parsedTemplates.get(classKey);
    return parsed ? {
      ...parsed,
      nodes: parsed.diagNodes
    } : null;
  }
  async getHostElement(filePath, classKey) {
    return (await this.ensureBound(filePath)).preparedTcbData?.hostElementsMap.get(classKey) ?? null;
  }
  async getTypeCheckIdMap(filePath) {
    return (await this.ensureBound(filePath)).preparedTcbData?.typeCheckIdMap ?? null;
  }
  async getClassMetadata(file) {
    return this.analyzer.getMetadataForFile(file);
  }
  async processFile(filePath, content, metadata, chunkContext, fileId = 0) {
    const result = metadata || (await this.analyzer.getMetadataForFile(filePath));
    if (result) {
      this.recordMetadata(result);
    }
    const normPath = result ? result.filePath : filePath;
    let processed;
    try {
      const boundFingerprint = result ? this.computeBoundFingerprint(normPath, content, result, chunkContext?.metadataMap) : undefined;
      const fingerprint = this.processingFingerprint(normPath, result, chunkContext, boundFingerprint);
      const reused = this.reusableOutput(normPath, fingerprint);
      if (!reused && result) {
        this.invalidateStaleFileAnalysis(normPath, content, boundFingerprint, chunkContext);
      }
      if (reused) {
        processed = this.adoptReused(normPath, reused);
      } else {
        const fresh = await processFile(this, normPath, content, result || undefined, chunkContext, fileId);
        if (fresh.stylesheetDependencies?.length) {
          fresh.stylesheetDependencies = await this.canonicalStylesheetDependencies(fresh.stylesheetDependencies);
        }
        processed = this.rememberProcessed(normPath, result, fingerprint, fresh);
      }
      this.recordProcessedDiagnostics(normPath, processed);
      return processed;
    } catch (e) {
      this.processedFiles.delete(normPath);
      throw e;
    } finally {
      this.recordForIncrementalEmit(result, chunkContext, processed);
    }
  }
  invalidateStaleFileAnalysis(filePath, content, nextFingerprint, chunkContext) {
    const existing = this.fileCache.get(filePath);
    if (!existing) {
      return;
    }
    const unverifiable = !this.incrementalEnabled && chunkContext === undefined;
    if (unverifiable || existing.sourceContent !== content || existing.boundFingerprint !== undefined && existing.boundFingerprint !== nextFingerprint) {
      existing.parsedTemplates.clear();
      existing.preparedTcbData = undefined;
      existing.tcb = undefined;
    }
    existing.boundFingerprint = nextFingerprint;
    existing.sourceContent = content;
  }
  reusableOutput(filePath, fingerprint) {
    const reused = fingerprint !== null ? this.processedFiles.get(filePath, fingerprint) : undefined;
    if (reused !== undefined && this.verifyReusedProcessedFiles) {
      this.pendingVerification.set(filePath, reused);
      return undefined;
    }
    return reused;
  }
  async canonicalStylesheetDependencies(deps) {
    const paths = deps.filter(dep => isAbsoluteFilePath(dep) && !this.knownVirtualFiles.has(dep));
    if (paths.length === 0 || !this.analyzer.canonicalPaths) {
      return Array.from(new Set(deps));
    }
    const canonical = await this.analyzer.canonicalPaths(paths);
    const canonicalByPath = new Map(paths.map((dep, i) => [dep, canonical[i]]));
    return Array.from(new Set(deps.map(dep => canonicalByPath.get(dep) ?? dep)));
  }
  adoptReused(filePath, reused) {
    this.tracer.count(Counter.FilesReused);
    if (reused.tcb) {
      getOrCreateFileAnalysis(this.fileCache, filePath).tcb = reused.tcb.code;
    }
    return reused;
  }
  rememberProcessed(filePath, result, fingerprint, processed) {
    const reusable = this.pendingVerification.get(filePath);
    if (reusable !== undefined) {
      this.pendingVerification.delete(filePath);
      assertSameProcessedOutput(filePath, reusable, processed);
    }
    const ownedResources = [];
    if (processed.referencedStyleFiles && processed.referencedStyleFiles.length > 0) {
      ownedResources.push(...processed.referencedStyleFiles);
      for (const styleFile of processed.referencedStyleFiles) {
        this.knownResources.add(styleFile);
      }
      for (const virtualStyleFile of processed.referencedVirtualStyleFiles ?? []) {
        this.knownVirtualFiles.add(virtualStyleFile);
      }
    }
    if (processed.stylesheetDependencies && processed.stylesheetDependencies.length > 0) {
      ownedResources.push(...processed.stylesheetDependencies);
      for (const dep of processed.stylesheetDependencies) {
        this.knownResources.add(dep);
      }
    }
    if (this.transformStylesheet !== undefined && result) {
      for (const {
        component
      } of result.classes) {
        if (!component) {
          continue;
        }
        if (component.templateUrl?.resolvedPath) {
          ownedResources.push(component.templateUrl.resolvedPath);
        }
        for (const styleUrl of component.styleUrls ?? []) {
          if (!styleUrl.isMissing && styleUrl.resolvedPath) {
            ownedResources.push(styleUrl.resolvedPath);
          }
        }
      }
    }
    this.processedResourceOwners.set(filePath, ownedResources);
    if (processed.hasUnresolvedStyleLinks) {
      this.unresolvedTemplateStyleFiles.add(filePath);
    } else {
      this.unresolvedTemplateStyleFiles.delete(filePath);
    }
    if (fingerprint === null) {
      this.processedFiles.delete(filePath);
    } else {
      this.processedFiles.set(filePath, fingerprint, processed);
    }
    return processed;
  }
  processingFingerprint(filePath, result, chunkContext, boundFingerprint) {
    if (!this.reuseProcessedFiles || !result || boundFingerprint === undefined) {
      return null;
    }
    const pieces = [boundFingerprint, `mode:${this.compilationMode}`];
    const remoteScoped = chunkContext?.remoteScopedClasses;
    const cyclic = chunkContext?.cyclicClasses;
    for (const cls of result.classes) {
      if (!cls.className) {
        continue;
      }
      if (cls.component) {
        const key = `${filePath}#${cls.className}`;
        pieces.push(`remote:${remoteScoped?.has(key) ?? false}`);
        if (cyclic?.has(key)) {
          pieces.push(`cyclic:true`);
        }
      }
      if (cls.ngModule) {
        pieces.push(...remoteScopeInputs(filePath, cls, chunkContext));
      }
    }
    const cycleDiags = chunkContext?.cycleDiagnostics?.get(filePath);
    if (cycleDiags && cycleDiags.length > 0) {
      pieces.push(`cycleDiags:${JSON.stringify(cycleDiags)}`);
    }
    return fingerprintOf(pieces);
  }
  dependencyTemplateInputs(filePath, component, knownMetadata) {
    const inputs = [];
    const declarations = [...(component.resolvedDeclarations ?? []), ...(component.resolvedDeferredDeclarations ?? []), ...Object.values(component.resolvedDeferredDeclarationsByBlock ?? {}).flat()];
    for (const decl of declarations) {
      if (!needsNgContentSelectors(decl) || !decl.filePath || decl.filePath === filePath) {
        continue;
      }
      const metadata = knownMetadata?.get(decl.filePath) ?? this.metadataByFile.get(decl.filePath);
      if (metadata === undefined) {
        return null;
      }
      const declaring = metadata?.classes.find(c => c.className === decl.name && c.nameSpan?.start === decl.nameSpan.start);
      inputs.push(`dep:${decl.filePath}#${decl.name}`, declaring?.component ? this.ngContentSignatureOf(declaring.component) : 'null');
    }
    return inputs;
  }
  serializeCached(value) {
    if (value === null || value === undefined) {
      return 'null';
    }
    let cached = this.serializedObjects.get(value);
    if (cached === undefined) {
      cached = JSON.stringify(value);
      this.serializedObjects.set(value, cached);
    }
    return cached;
  }
  ngContentSignatureOf(component) {
    let cached = this.ngContentSignatures.get(component);
    if (cached === undefined) {
      cached = ngContentSignature(component.template ?? '');
      this.ngContentSignatures.set(component, cached);
    }
    return cached;
  }
  recordForIncrementalEmit(result, chunkContext, processed) {
    if (!this.incrementalEnabled || !result) {
      return;
    }
    const extraResources = this.processedResourceOwners.resourcesOf(result.filePath);
    this.incremental.recordFile(result, this.fileCache.get(result.filePath)?.preparedTcbData?.boundTargetMap, chunkContext?.remoteScopedClasses, extraResources, processed);
  }
  recordProcessedDiagnostics(normPath, processed) {
    this.replaceDiagnostics(this.processedDiagnosticsBySource, normPath, (processed.diagnostics ?? []).map(diag => ({
      target: diag.filePath || normPath,
      diag: withErrorGuide(diag)
    })));
  }
  async emitHmrUpdateModule(filePath, className) {
    if (!this.enableHmr) {
      return null;
    }
    const result = await this.analyzer.getMetadataForFile(filePath);
    if (!result) {
      return null;
    }
    const content = await this.analyzer.getFileContent(result.filePath);
    const processed = await processFile({
      ...this,
      hmrUpdateTarget: className
    }, result.filePath, content, result);
    return processed.hmrUpdateModule ?? null;
  }
  async getBoundTarget(filePath, classKey) {
    return (await this.ensureBound(filePath)).preparedTcbData?.boundTargetMap.get(classKey) || null;
  }
  async getIndexedComponents() {
    const iterator = this.optimize ? this.analyzer.analyzeOptimized() : this.analyzer.analyze();
    for await (const chunk of iterator) {
      for (const result of chunk.files) {
        await this.ensureBoundWithMetadata(result);
      }
    }
    return getIndexedComponents(this);
  }
  async getTsFileForTemplate(templatePath) {
    const res = await this.analyzer.getTsFileForTemplate(templatePath);
    return res?.[0] ?? null;
  }
  async getFileContent(filePath) {
    return this.analyzer.getFileContent(filePath);
  }
}
function chunkMetadataMap(chunk) {
  const metadataMap = new Map();
  for (const file of chunk.files) {
    metadataMap.set(file.filePath, file);
  }
  return metadataMap;
}
function unanalyzedFile(filePath) {
  return {
    filePath,
    parsedTemplates: new Map(),
    preparedTcbData: null
  };
}
function seedStaticChunkGraph(chunk, chunkFileIds) {
  const dynamicGraph = new Map();
  if (!chunk.staticEdges) {
    return dynamicGraph;
  }
  for (const [fromIdStr, targets] of Object.entries(chunk.staticEdges)) {
    const fromId = Number(fromIdStr);
    let edges = dynamicGraph.get(fromId);
    if (!edges) {
      edges = new Set();
      dynamicGraph.set(fromId, edges);
    }
    for (const target of targets) {
      if (chunkFileIds.has(target) && target !== fromId) {
        edges.add(target);
      }
    }
  }
  return dynamicGraph;
}
function getTemplateDirKey(path, start) {
  return `${path}#${start}`;
}
function collectEagerTemplateDeclarations(filePath, component, boundTarget) {
  const eagerDirs = new Set(boundTarget.getEagerlyUsedDirectives().filter(d => d.matchSource === MatchSource.Selector).map(d => getTemplateDirKey(d.ref.nodeFilePath || filePath, d.ref.nodeNameSpan?.start)));
  const eagerPipes = new Set(boundTarget.getEagerlyUsedPipes());
  const resolvedDecls = component.resolvedDeclarations || [];
  const pipeNameToDecl = new Map();
  for (const decl of resolvedDecls) {
    if (decl.declarationType === 'pipe' && decl.pipeName) {
      pipeNameToDecl.set(decl.pipeName, decl);
    }
  }
  const eagerDirDecls = resolvedDecls.filter(d => d.declarationType !== 'pipe' && d.declarationType !== 'ngmodule' && eagerDirs.has(getTemplateDirKey(d.filePath || filePath, d.nameSpan?.start)));
  const eagerPipeDecls = Array.from(pipeNameToDecl.values()).filter(d => !!d.pipeName && eagerPipes.has(d.pipeName));
  return [...eagerDirDecls, ...eagerPipeDecls];
}
function hasEagerDependencyCycle(fileId, eagerDecls, chunkFileIds, dynamicGraph) {
  for (const decl of eagerDecls) {
    if (decl.ref.localAlias !== undefined) {
      continue;
    }
    if (decl.cycleProne) {
      return true;
    }
  }
  for (const decl of eagerDecls) {
    if (decl.ref.localAlias !== undefined) {
      continue;
    }
    if (chunkFileIds.has(decl.fileId) && decl.fileId !== fileId && hasGraphPath(dynamicGraph, decl.fileId, fileId)) {
      return true;
    }
  }
  return false;
}
function buildPartialCycleDiagnostic(file, classMeta, eagerDecls, chunkFileIds, fileIdToPath, dynamicGraph) {
  const relatedInformation = [];
  for (const decl of eagerDecls) {
    if (decl.fileId === file.fileId || decl.ref.localAlias !== undefined) {
      continue;
    }
    let cyclePath = decl.cyclePath ?? null;
    if (cyclePath === null && chunkFileIds.has(decl.fileId)) {
      const idPath = findGraphPath(dynamicGraph, decl.fileId, file.fileId);
      if (idPath !== null) {
        cyclePath = [file.filePath, ...idPath.map(id => fileIdToPath.get(id) ?? String(id))];
      }
    }
    if (cyclePath !== null) {
      const typeLabel = decl.declarationType === 'component' ? 'component' : decl.declarationType === 'pipe' ? 'pipe' : 'directive';
      relatedInformation.push({
        filePath: decl.filePath ?? file.filePath,
        span: decl.nameSpan,
        messageText: `The ${typeLabel} '${decl.name}' is used in the template but importing it would create a cycle: ${cyclePath.join(' -> ')}`
      });
    }
  }
  if (relatedInformation.length === 0) {
    return null;
  }
  return {
    category: 1,
    code: Math.abs(ErrorCode.IMPORT_CYCLE_DETECTED),
    messageText: 'One or more import cycles would need to be created to compile this component, which is not supported by the current compiler configuration.',
    filePath: file.filePath,
    span: classMeta.nameSpan ?? classMeta.span,
    relatedInformation
  };
}
function recordSyntheticImportEdges(dynamicGraph, fromFileId, eagerDecls, chunkFileIds) {
  let edges = dynamicGraph.get(fromFileId);
  if (!edges) {
    edges = new Set();
    dynamicGraph.set(fromFileId, edges);
  }
  for (const decl of eagerDecls) {
    if (decl.ref.localAlias === undefined && chunkFileIds.has(decl.fileId) && decl.fileId !== fromFileId) {
      edges.add(decl.fileId);
    }
  }
}
function hasGraphPath(graph, start, target) {
  return findGraphPath(graph, start, target) !== null;
}
function findGraphPath(graph, start, target) {
  if (start === target) return [start];
  const visited = new Set([start]);
  const parent = new Map();
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {
    const current = queue[head];
    const neighbors = graph.get(current);
    if (!neighbors) continue;
    for (const neighbor of neighbors) {
      if (neighbor === target) {
        const path = [target];
        let node = current;
        while (node !== start) {
          path.push(node);
          node = parent.get(node);
        }
        path.push(start);
        path.reverse();
        return path;
      }
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        parent.set(neighbor, current);
        queue.push(neighbor);
      }
    }
  }
  return null;
}
function remoteScopeInputs(filePath, ngModule, chunkContext) {
  const inputs = [];
  for (const [declaringPath, fileMeta] of chunkContext?.metadataMap ?? []) {
    for (const cls of fileMeta.classes) {
      const owner = cls.component?.declaringNgModule;
      if (!cls.className || owner?.filePath !== filePath || owner.symbolId !== ngModule.symbolId) {
        continue;
      }
      const key = `${declaringPath}#${cls.className}`;
      inputs.push(`scope:${key}`, String(chunkContext.remoteScopedClasses.has(key)), JSON.stringify(chunkContext.eagerlyUsedDeclarations.get(key) ?? null));
    }
  }
  return inputs;
}
function assertSameProcessedOutput(filePath, reused, fresh) {
  const parts = processed => ({
    code: processed.magicString.toString(),
    tcb: processed.tcb?.code ?? null,
    diagnostics: JSON.stringify(processed.diagnostics ?? []),
    hmrUpdateModule: processed.hmrUpdateModule ?? null
  });
  const expected = parts(fresh);
  const actual = parts(reused);
  const stale = Object.keys(expected).filter(part => expected[part] !== actual[part]);
  if (stale.length > 0) {
    throw new Error(`The reused processed output of ${filePath} is stale (${stale.join(', ')}): processing ` + `read an input its fingerprint does not cover.`);
  }
}

export { HOST_ERROR_CODE, HybridCompiler, IncrementalEmitTracker, buildTypeCheckingConfig, createHybridCompiler };
//# sourceMappingURL=preprocessing.mjs.map
