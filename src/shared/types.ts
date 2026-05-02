/**
 * 共享类型定义
 * 定义插件内各模块间的通信协议
 */

// ============ 语言定义 ============

/** 支持的目标语言 */
export enum TargetLanguage {
    ZH_CN = 'zh-CN',
    ZH_TW = 'zh-TW',
    JA = 'ja',
    KO = 'ko',
    EN = 'en',
}

/** 语言友好名称映射 */
export const LanguageNames: Record<TargetLanguage, string> = {
    [TargetLanguage.ZH_CN]: '简体中文',
    [TargetLanguage.ZH_TW]: '繁体中文',
    [TargetLanguage.JA]: '日本語',
    [TargetLanguage.KO]: '한국어',
    [TargetLanguage.EN]: 'English',
}

/** 快速切换语言对 */
export interface LanguagePair {
    id: string
    name: string
    icon: string
    from: string
    to: TargetLanguage
}

/** 常用语言对配置 */
export const QUICK_LANGUAGE_PAIRS: LanguagePair[] = [
    { id: 'cn', name: '中英', icon: '🇨🇳→🇬🇧', from: 'auto', to: TargetLanguage.ZH_CN },
    { id: 'jp', name: '中日', icon: '🇯🇵→🇨🇳', from: 'auto', to: TargetLanguage.ZH_CN },
    { id: 'kr', name: '中韩', icon: '🇰🇷→🇨🇳', from: 'auto', to: TargetLanguage.ZH_CN },
]

// ============ 文本块结构 ============

/** 文本块 - 表示页面中的一段可翻译文本 */
export interface TextChunk {
    /** 唯一标识符 */
    id: string
    /** 原始文本内容 */
    text: string
    /** 对应的 DOM 节点路径（用于定位） */
    nodePath: string
    /** 在页面中的索引位置 */
    index: number
}

/** 翻译后的文本块 */
export interface TranslatedChunk extends TextChunk {
    /** 翻译后的文本 */
    translatedText: string
    /** 翻译状态 */
    status: TranslationStatus
}

// ============ 翻译状态 ============

export enum TranslationStatus {
    /** 等待翻译 */
    PENDING = 'pending',
    /** 翻译中 */
    TRANSLATING = 'translating',
    /** 翻译成功 */
    SUCCESS = 'success',
    /** 翻译失败 */
    FAILED = 'failed',
    /** 从缓存加载 */
    CACHED = 'cached',
}

// ============ 错误码 ============

export enum ErrorCode {
    /** 未知错误 */
    UNKNOWN = 'UNKNOWN',
    /** 网络错误 */
    NETWORK_ERROR = 'NETWORK_ERROR',
    /** API Key 无效 */
    INVALID_API_KEY = 'INVALID_API_KEY',
    /** 速率限制 */
    RATE_LIMITED = 'RATE_LIMITED',
    /** 请求超时 */
    TIMEOUT = 'TIMEOUT',
    /** 文本过长 */
    TEXT_TOO_LONG = 'TEXT_TOO_LONG',
    /** 不支持的语言 */
    UNSUPPORTED_LANGUAGE = 'UNSUPPORTED_LANGUAGE',
}

/** 翻译错误 */
export interface TranslationError {
    code: ErrorCode
    message: string
    retryable: boolean
}

// ============ 消息通信 ============

/** 消息类型 */
export enum MessageType {
    /** 开始翻译（分屏模式） */
    START_TRANSLATION = 'START_TRANSLATION',
    /** 开始原网页翻译 */
    START_INLINE_TRANSLATION = 'START_INLINE_TRANSLATION',
    /** 开始双语对照翻译 */
    START_BILINGUAL_TRANSLATION = 'START_BILINGUAL_TRANSLATION',
    /** 翻译进度更新 */
    TRANSLATION_PROGRESS = 'TRANSLATION_PROGRESS',
    /** 翻译完成 */
    TRANSLATION_COMPLETE = 'TRANSLATION_COMPLETE',
    /** 翻译失败 */
    TRANSLATION_ERROR = 'TRANSLATION_ERROR',
    /** 恢复原页面 */
    RESTORE_PAGE = 'RESTORE_PAGE',
    /** 获取配置 */
    GET_CONFIG = 'GET_CONFIG',
    /** 保存配置 */
    SAVE_CONFIG = 'SAVE_CONFIG',
}

/** 基础消息结构 */
export interface Message<T = unknown> {
    type: MessageType
    payload: T
}

// ============ 配置 ============

/** LLM 提供商 */
export enum LLMProvider {
    /** DeepSeek */
    DEEPSEEK = 'deepseek',
    /** 通义千问（待实现） */
    QWEN = 'qwen',
    /** 智谱（待实现） */
    ZHIPU = 'zhipu',
    /** 文心（待实现） */
    WENXIN = 'wenxin',
}

/** 插件配置 */
export interface PluginConfig {
    /** 当前选择的 LLM 提供商 */
    provider: LLMProvider
    /** 各提供商的 API Key */
    apiKeys: Record<string, string>
    /** 目标语言 */
    targetLanguage: string
    /** 并发请求数 */
    concurrency: number
    /** 是否启用缓存 */
    enableCache: boolean
    /** 翻译模式: split(分屏) | inline(原网页/替换) | bilingual(双语对照) */
    translateMode: 'split' | 'inline' | 'bilingual'
}

/** 默认配置 */
export const DEFAULT_CONFIG: PluginConfig = {
    provider: LLMProvider.DEEPSEEK,
    apiKeys: {},
    targetLanguage: 'zh-CN',
    concurrency: 3,
    enableCache: true,
    translateMode: 'split',
}

// ============ 翻译进度 ============
/** 翻译进度 */
export interface TranslationProgress {
    /** 总块数 */
    total: number
    /** 已完成块数 */
    completed: number
    /** 失败块数 */
    failed: number
    /** 当前状态 */
    status: 'idle' | 'translating' | 'completed' | 'error'
}

// ============ 翻译历史记录 ============

/** 翻译历史条目 */
export interface TranslationHistoryItem {
    /** 唯一ID */
    id: string
    /** 网页URL */
    url: string
    /** 网页标题 */
    title: string
    /** 翻译时间戳 */
    timestamp: number
    /** 使用的目标语言 */
    targetLanguage: TargetLanguage
    /** 使用的翻译模式 */
    translateMode: 'split' | 'inline' | 'bilingual'
    /** 翻译成功的块数 */
    translatedCount: number
}

/** 历史记录存储格式 */
export interface TranslationHistory {
    /** 历史条目列表 */
    items: TranslationHistoryItem[]
    /** 最大保留条数 */
    maxItems: number
}

/** 默认历史配置 */
export const DEFAULT_HISTORY_CONFIG: TranslationHistory = {
    items: [],
    maxItems: 50,
}

// ============ 浮动球配置 ============

/** 浮动球位置 */
export interface FloatingButtonPosition {
    x: number
    y: number
}

/** 浮动球配置 */
export interface FloatingButtonConfig {
    /** 是否显示浮动球 */
    visible: boolean
    /** 位置（相对于右下角的偏移，或绝对位置） */
    position: FloatingButtonPosition
    /** 大小 */
    size: number
    /** 透明度 */
    opacity: number
    /** 是否吸附到边缘 */
    snapToEdge: boolean
}

/** 默认浮动球配置 */
export const DEFAULT_FLOATING_CONFIG: FloatingButtonConfig = {
    visible: true,
    position: { x: 20, y: 100 },
    size: 52,
    opacity: 1,
    snapToEdge: true,
}

// ============ 翻译速度与批量配置 ============

/** 翻译速度等级 */
export enum TranslationSpeed {
    /** 慢速（低并发，低API压力） */
    SLOW = 'slow',
    /** 正常（默认） */
    NORMAL = 'normal',
    /** 快速（高并发，高API压力） */
    FAST = 'fast',
    /** 极速（最高并发） */
    EXTREME = 'extreme',
}

/** 翻译速度配置映射 */
export const SpeedConfigMap: Record<TranslationSpeed, { concurrency: number; batchDelay: number }> = {
    [TranslationSpeed.SLOW]: { concurrency: 1, batchDelay: 500 },
    [TranslationSpeed.NORMAL]: { concurrency: 3, batchDelay: 200 },
    [TranslationSpeed.FAST]: { concurrency: 5, batchDelay: 100 },
    [TranslationSpeed.EXTREME]: { concurrency: 8, batchDelay: 50 },
}

/** 扩展的插件配置 */
export interface PluginConfigExtended {
    /** 当前选中的快速语言对ID */
    selectedLanguagePair: string | null
    /** 翻译速度 */
    translationSpeed: TranslationSpeed
    /** 批量翻译开关 */
    enableBatchTranslation: boolean
    /** 动态内容监听 */
    enableDynamicContent: boolean
    /** 浮动球配置 */
    floatingButton: FloatingButtonConfig
}

/** 更新默认配置 */
export const DEFAULT_CONFIG_EXTENDED: PluginConfigExtended = {
    selectedLanguagePair: null,
    translationSpeed: TranslationSpeed.NORMAL,
    enableBatchTranslation: true,
    enableDynamicContent: true,
    floatingButton: { ...DEFAULT_FLOATING_CONFIG },
}

// ============ 消息类型扩展 ============

/** 扩展的消息类型 */
export enum MessageTypeExtended {
    /** 切换语言 */
    SWITCH_LANGUAGE = 'SWITCH_LANGUAGE',
    /** 保存历史记录 */
    SAVE_HISTORY = 'SAVE_HISTORY',
    /** 获取历史记录 */
    GET_HISTORY = 'GET_HISTORY',
    /** 清除历史记录 */
    CLEAR_HISTORY = 'CLEAR_HISTORY',
    /** 更新浮动球配置 */
    UPDATE_FLOATING_CONFIG = 'UPDATE_FLOATING_CONFIG',
    /** 切换浮动球显示 */
    TOGGLE_FLOATING_BUTTON = 'TOGGLE_FLOATING_BUTTON',
    /** 显示错误提示 */
    SHOW_ERROR = 'SHOW_ERROR',
}
