import { doubleByteTokens, singleByteTokens } from 'protococktail/binary';
export const TAGS = {
    LIST_EMPTY: 0,
    DICTIONARY_0: 236,
    DICTIONARY_1: 237,
    DICTIONARY_2: 238,
    DICTIONARY_3: 239,
    INTEROP_JID: 245,
    FB_JID: 246,
    AD_JID: 247,
    LIST_8: 248,
    LIST_16: 249,
    JID_PAIR: 250,
    HEX_8: 251,
    BINARY_8: 252,
    BINARY_20: 253,
    BINARY_32: 254,
    NIBBLE_8: 255,
    PACKED_MAX: 127
};
/**
 * The WABinary token dictionaries come from WhatsApp Web (WAWapDict) through protococktail, which
 * refreshes them with every client revision.
 */
export const DOUBLE_BYTE_TOKENS = doubleByteTokens;
/** Index 0 is the empty list tag, so token `i` of the dictionary is byte `i + 1`. */
export const SINGLE_BYTE_TOKENS = ['', ...singleByteTokens];
export const TOKEN_MAP = {};
for (const [i, SINGLE_BYTE_TOKEN] of SINGLE_BYTE_TOKENS.entries()) {
    TOKEN_MAP[SINGLE_BYTE_TOKEN] = { index: i };
}
for (const [i, DOUBLE_BYTE_TOKEN] of DOUBLE_BYTE_TOKENS.entries()) {
    for (const [j, element] of DOUBLE_BYTE_TOKEN.entries()) {
        TOKEN_MAP[element] = { dict: i, index: j };
    }
}
export const CPP_KEYWORDS = new Set([
    'alignas', 'alignof', 'and', 'and_eq', 'asm', 'auto', 'bitand', 'bitor', 'bool', 'break', 'case',
    'catch', 'char', 'class', 'compl', 'concept', 'const', 'consteval', 'constexpr', 'constinit',
    'const_cast', 'continue', 'co_await', 'co_return', 'co_yield', 'decltype', 'default', 'delete',
    'do', 'double', 'dynamic_cast', 'else', 'enum', 'explicit', 'export', 'extern', 'false', 'float',
    'for', 'friend', 'goto', 'if', 'inline', 'int', 'long', 'mutable', 'namespace', 'new', 'noexcept',
    'not', 'not_eq', 'nullptr', 'operator', 'or', 'or_eq', 'private', 'protected', 'public', 'register',
    'reinterpret_cast', 'requires', 'return', 'short', 'signed', 'sizeof', 'static', 'static_assert',
    'static_cast', 'struct', 'switch', 'template', 'this', 'thread_local', 'throw', 'true', 'try',
    'typedef', 'typeid', 'typename', 'union', 'unsigned', 'using', 'virtual', 'void', 'volatile',
    'wchar_t', 'while', 'xor', 'xor_eq'
]);
export const CSS_KEYWORDS = new Set([
    'import', 'media', 'font-face', 'keyframes', 'supports', 'charset',
    'important', 'root', 'hover', 'active', 'focus', 'visited', 'before', 'after',
    'not', 'nth-child', 'first-child', 'last-child', 'only-child',
    'none', 'inherit', 'initial', 'unset', 'auto', 'transparent', 'currentcolor'
]);
export const GO_KEYWORDS = new Set([
    'break', 'default', 'func', 'interface', 'select', 'case', 'defer', 'go', 'map', 'struct',
    'chan', 'else', 'goto', 'package', 'switch', 'const', 'fallthrough', 'if', 'range', 'type',
    'continue', 'for', 'import', 'return', 'var', 'true', 'false', 'nil'
]);
export const HTML_KEYWORDS = new Set([
    'html', 'head', 'body', 'title', 'meta', 'link', 'script', 'style',
    'header', 'footer', 'main', 'section', 'article', 'aside', 'nav',
    'div', 'span', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'a', 'img',
    'ul', 'ol', 'li', 'table', 'tr', 'td', 'th', 'thead', 'tbody',
    'form', 'input', 'button', 'select', 'textarea', 'label', 'option',
    'canvas', 'svg', 'iframe', 'video', 'audio', 'source'
]);
export const JS_KEYWORDS = new Set([
    'import', 'export', 'from', 'default', 'as',
    'const', 'let', 'var', 'function', 'class', 'extends', 'new',
    'return', 'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue',
    'try', 'catch', 'finally', 'throw',
    'async', 'await', 'yield',
    'typeof', 'instanceof', 'in', 'of', 'delete', 'void',
    'true', 'false', 'null', 'undefined', 'NaN', 'Infinity',
    'this', 'super', 'static', 'get', 'set',
    'debugger', 'with'
]);
export const PYTHON_KEYWORDS = new Set([
    'import', 'from', 'as', 'def', 'class', 'return', 'if', 'elif', 'else',
    'for', 'while', 'break', 'continue', 'try', 'except', 'finally', 'raise',
    'with', 'yield', 'lambda', 'pass', 'del', 'global', 'nonlocal', 'assert',
    'True', 'False', 'None', 'and', 'or', 'not', 'in', 'is', 'async', 'await',
    'self', 'print'
]);
export const RUST_KEYWORDS = new Set([
    'as', 'break', 'const', 'continue', 'crate', 'else', 'enum', 'extern',
    'false', 'fn', 'for', 'if', 'impl', 'in', 'let', 'loop', 'match',
    'mod', 'move', 'mut', 'pub', 'ref', 'return', 'self', 'Self',
    'static', 'struct', 'super', 'trait', 'true', 'type', 'unsafe',
    'use', 'where', 'while', 'async', 'await', 'dyn',
    'abstract', 'become', 'box', 'do', 'final', 'macro',
    'override', 'priv', 'typeof', 'unsized', 'virtual', 'yield',
    'try'
]);
export const C_KEYWORDS = new Set([
    'auto', 'break', 'case', 'char', 'const', 'continue',
    'default', 'do', 'double', 'else', 'enum', 'extern',
    'float', 'for', 'goto', 'if', 'inline', 'int',
    'long', 'register', 'restrict', 'return', 'short',
    'signed', 'sizeof', 'static', 'struct', 'switch',
    'typedef', 'union', 'unsigned', 'void', 'volatile',
    'while',
    '_Alignas', '_Alignof', '_Atomic', '_Bool',
    '_Complex', '_Generic', '_Imaginary',
    '_Noreturn', '_Static_assert', '_Thread_local'
]);
export const CSHARP_KEYWORDS = new Set([
    'abstract', 'as', 'base', 'bool', 'break', 'byte',
    'case', 'catch', 'char', 'checked', 'class',
    'const', 'continue', 'decimal', 'default',
    'delegate', 'do', 'double', 'else', 'enum',
    'event', 'explicit', 'extern', 'false', 'finally',
    'fixed', 'float', 'for', 'foreach', 'goto',
    'if', 'implicit', 'in', 'int', 'interface',
    'internal', 'is', 'lock', 'long', 'namespace',
    'new', 'null', 'object', 'operator', 'out',
    'override', 'params', 'private', 'protected',
    'public', 'readonly', 'ref', 'return', 'sbyte',
    'sealed', 'short', 'sizeof', 'stackalloc',
    'static', 'string', 'struct', 'switch',
    'this', 'throw', 'true', 'try', 'typeof',
    'uint', 'ulong', 'unchecked', 'unsafe',
    'ushort', 'using', 'virtual', 'void',
    'volatile', 'while',
    'async', 'await', 'record', 'init',
    'required', 'file', 'global', 'nameof',
    'var', 'dynamic', 'partial', 'yield',
    'from', 'where', 'select', 'group',
    'orderby', 'join', 'let', 'into',
    'equals', 'by', 'ascending', 'descending'
]);
export const BASH_KEYWORDS = new Set([
    'if', 'then', 'else', 'elif', 'fi',
    'case', 'esac', 'for', 'while',
    'until', 'do', 'done', 'in',
    'function', 'select', 'time',
    'coproc',
    'echo', 'printf', 'read', 'cd',
    'pwd', 'exit', 'export', 'unset',
    'alias', 'unalias', 'source',
    'exec', 'eval', 'test', 'shift',
    'trap', 'wait', 'jobs', 'kill',
    'bg', 'fg', 'history', 'type',
    'ulimit', 'umask', 'set',
    'true', 'false'
]);
export const CMD_KEYWORDS = new Set([
    'echo', 'set', 'if', 'else',
    'for', 'in', 'do', 'goto',
    'call', 'exit', 'shift',
    'pause', 'start', 'title',
    'cls', 'rem',
    'dir', 'copy', 'move', 'del',
    'mkdir', 'rmdir', 'type',
    'ren', 'tasklist', 'taskkill',
    'ping', 'ipconfig', 'netstat',
    'shutdown'
]);
export const POWERSHELL_KEYWORDS = new Set([
    'function', 'filter', 'param',
    'begin', 'process', 'end',
    'if', 'else', 'elseif',
    'switch', 'foreach', 'for',
    'while', 'do', 'until',
    'break', 'continue', 'return',
    'throw', 'trap', 'try',
    'catch', 'finally',
    '$true', '$false', '$null',
    'Write-Host', 'Write-Output',
    'Get-Item', 'Set-Item',
    'Get-ChildItem', 'Remove-Item',
    'Copy-Item', 'Move-Item',
    'Test-Path', 'Invoke-Command'
]);
export const LANGUAGE_KEYWORDS = {
    css: CSS_KEYWORDS,
    html: HTML_KEYWORDS,
    javascript: JS_KEYWORDS,
    typescript: JS_KEYWORDS,
    js: JS_KEYWORDS,
    ts: JS_KEYWORDS,
    python: PYTHON_KEYWORDS,
    py: PYTHON_KEYWORDS,
    go: GO_KEYWORDS,
    golang: GO_KEYWORDS,
    cpp: CPP_KEYWORDS,
    'c++': CPP_KEYWORDS,
    rust: RUST_KEYWORDS,
    rs: RUST_KEYWORDS,
    c: C_KEYWORDS,
    h: C_KEYWORDS,
    csharp: CSHARP_KEYWORDS,
    cs: CSHARP_KEYWORDS,
    bash: BASH_KEYWORDS,
    sh: BASH_KEYWORDS,
    zsh: BASH_KEYWORDS,
    cmd: CMD_KEYWORDS,
    bat: CMD_KEYWORDS,
    powershell: POWERSHELL_KEYWORDS,
    ps1: POWERSHELL_KEYWORDS
};
