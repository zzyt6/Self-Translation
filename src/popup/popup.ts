import { DEFAULT_CONFIG, LLMProvider, MessageType, PluginConfig } from '../shared/types'

interface TranslationHistoryItem {
    id: string
    url: string
    title: string
    timestamp: number
    targetLanguage: string
    translateMode: 'split' | 'inline' | 'bilingual'
    translatedCount: number
}

const HISTORY_STORAGE_KEY = 'llm-translation-history'

enum TranslationSpeed {
    SLOW = 'slow',
    NORMAL = 'normal',
    FAST = 'fast',
    EXTREME = 'extreme',
}

const SpeedConfigMap: Record<TranslationSpeed, { concurrency: number }> = {
    [TranslationSpeed.SLOW]: { concurrency: 1 },
    [TranslationSpeed.NORMAL]: { concurrency: 3 },
    [TranslationSpeed.FAST]: { concurrency: 5 },
    [TranslationSpeed.EXTREME]: { concurrency: 8 },
}

interface FloatingButtonConfig {
    visible: boolean
    position: { x: number; y: number }
    size: number
    opacity: number
    snapToEdge: boolean
}

interface ExtendedPluginConfig extends PluginConfig {
    translationSpeed: TranslationSpeed
    enableDynamicContent: boolean
    enableBatchTranslation: boolean
    floatingButton: FloatingButtonConfig
}

const DEFAULT_EXTENDED_CONFIG: ExtendedPluginConfig = {
    ...DEFAULT_CONFIG,
    translationSpeed: TranslationSpeed.NORMAL,
    enableDynamicContent: true,
    enableBatchTranslation: true,
    floatingButton: {
        visible: true,
        position: { x: 20, y: 100 },
        size: 52,
        opacity: 1,
        snapToEdge: true,
    },
}

const state: { currentConfig: ExtendedPluginConfig; isSaving: boolean } = {
    currentConfig: { ...DEFAULT_EXTENDED_CONFIG },
    isSaving: false
}

const elements = {
    modeRadios: () => document.querySelectorAll('input[name="translateMode"]') as NodeListOf<HTMLInputElement>,
    providerSelect: () => document.getElementById('provider') as HTMLSelectElement,
    apiKeyInput: () => document.getElementById('apiKey') as HTMLInputElement,
    targetLanguageSelect: () => document.getElementById('targetLanguage') as HTMLSelectElement,
    translationSpeedSelect: () => document.getElementById('translationSpeed') as HTMLSelectElement,
    showFloatingButton: () => document.getElementById('showFloatingButton') as HTMLInputElement,
    enableDynamicContent: () => document.getElementById('enableDynamicContent') as HTMLInputElement,
    enableBatchTranslation: () => document.getElementById('enableBatchTranslation') as HTMLInputElement,
    btnSave: () => document.getElementById('btn-save') as HTMLButtonElement,
    toggleApiVisibility: () => document.getElementById('toggleApiVisibility') as HTMLElement,
    toast: () => document.getElementById('toast') as HTMLElement,
    historyList: () => document.getElementById('historyList') as HTMLDivElement,
    languagePairButtons: () => document.querySelectorAll('.language-pair-btn') as NodeListOf<HTMLButtonElement>,
    btnClearHistory: () => document.getElementById('btn-clear-history') as HTMLButtonElement,
    btnRefreshHistory: () => document.getElementById('btn-refresh-history') as HTMLButtonElement,
}

document.addEventListener('DOMContentLoaded', async () => {
    await loadConfig()
    await loadHistory()
    setupEventListeners()
})

async function loadConfig() {
    try {
        const result = await chrome.storage.local.get('pluginConfig')
        if (result.pluginConfig) {
            const savedConfig = result.pluginConfig as Partial<ExtendedPluginConfig>
            state.currentConfig = {
                ...DEFAULT_EXTENDED_CONFIG,
                ...savedConfig,
                floatingButton: savedConfig.floatingButton
                    ? { ...DEFAULT_EXTENDED_CONFIG.floatingButton, ...savedConfig.floatingButton }
                    : DEFAULT_EXTENDED_CONFIG.floatingButton,
                translationSpeed: savedConfig.translationSpeed || DEFAULT_EXTENDED_CONFIG.translationSpeed,
                enableBatchTranslation: savedConfig.enableBatchTranslation !== undefined
                    ? savedConfig.enableBatchTranslation
                    : DEFAULT_EXTENDED_CONFIG.enableBatchTranslation,
                enableDynamicContent: savedConfig.enableDynamicContent !== undefined
                    ? savedConfig.enableDynamicContent
                    : DEFAULT_EXTENDED_CONFIG.enableDynamicContent,
            }
        } else {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
            if (tab?.id) {
                try {
                    const response = await chrome.tabs.sendMessage(tab.id, { type: MessageType.GET_CONFIG })
                    if (response) {
                        const respConfig = response as Partial<ExtendedPluginConfig>
                        state.currentConfig = {
                            ...DEFAULT_EXTENDED_CONFIG,
                            ...respConfig,
                            floatingButton: respConfig.floatingButton
                                ? { ...DEFAULT_EXTENDED_CONFIG.floatingButton, ...respConfig.floatingButton }
                                : DEFAULT_EXTENDED_CONFIG.floatingButton,
                        }
                    }
                } catch (e) {
                    console.log('Content script not ready')
                }
            }
        }
        updateUI()
    } catch (error) {
        console.error('Failed to load config:', error)
        showToast('加载配置失败', 'error')
    }
}

function updateUI() {
    const { currentConfig } = state

    const radios = elements.modeRadios()
    radios.forEach(radio => {
        if (radio.value === currentConfig.translateMode) {
            radio.checked = true
        }
    })

    const providerSelect = elements.providerSelect()
    if (providerSelect) {
        providerSelect.value = currentConfig.provider
    }

    const apiKeyInput = elements.apiKeyInput()
    if (apiKeyInput) {
        apiKeyInput.value = currentConfig.apiKeys[currentConfig.provider] || ''
    }

    const targetLanguageSelect = elements.targetLanguageSelect()
    if (targetLanguageSelect) {
        targetLanguageSelect.value = currentConfig.targetLanguage
    }

    const translationSpeedSelect = elements.translationSpeedSelect()
    if (translationSpeedSelect) {
        translationSpeedSelect.value = currentConfig.translationSpeed
    }

    const showFloatingBtn = elements.showFloatingButton()
    if (showFloatingBtn) {
        showFloatingBtn.checked = currentConfig.floatingButton.visible
    }

    const enableDynamicContent = elements.enableDynamicContent()
    if (enableDynamicContent) {
        enableDynamicContent.checked = currentConfig.enableDynamicContent
    }

    const enableBatchTranslation = elements.enableBatchTranslation()
    if (enableBatchTranslation) {
        enableBatchTranslation.checked = currentConfig.enableBatchTranslation
    }
}

async function loadHistory() {
    try {
        const result = await chrome.storage.local.get(HISTORY_STORAGE_KEY)
        const history: TranslationHistoryItem[] = (result[HISTORY_STORAGE_KEY] as TranslationHistoryItem[]) || []
        renderHistory(history)
    } catch (error) {
        console.error('Failed to load history:', error)
    }
}

function renderHistory(history: TranslationHistoryItem[]) {
    const historyList = elements.historyList()
    if (!historyList) return

    if (history.length === 0) {
        historyList.innerHTML = `
            <div class="history-empty">
                <div class="history-empty-icon">📚</div>
                <div>暂无翻译记录</div>
            </div>
        `
        return
    }

    const modeNames: Record<string, string> = {
        'split': '分屏',
        'inline': '原文',
        'bilingual': '对照',
    }

    historyList.innerHTML = history.map(item => `
        <div class="history-item" data-url="${encodeURIComponent(item.url)}" data-mode="${item.translateMode}">
            <div class="history-item-title" title="${item.title}">
                ${escapeHtml(item.title)}
            </div>
            <div class="history-item-meta">
                <span class="history-item-time">${formatTimestamp(item.timestamp)}</span>
                <span class="history-item-mode">${modeNames[item.translateMode] || item.translateMode}</span>
            </div>
        </div>
    `).join('')

    const historyItems = historyList.querySelectorAll('.history-item')
    historyItems.forEach(item => {
        item.addEventListener('click', () => {
            const url = decodeURIComponent(item.getAttribute('data-url') || '')
            const mode = item.getAttribute('data-mode') as 'split' | 'inline' | 'bilingual'
            if (url) {
                openInCurrentTab(url, mode)
            }
        })
    })
}

function escapeHtml(text: string): string {
    const div = document.createElement('div')
    div.textContent = text
    return div.innerHTML
}

function formatTimestamp(timestamp: number): string {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffMins < 1) return '刚刚'
    if (diffMins < 60) return `${diffMins}分钟前`
    if (diffHours < 24) return `${diffHours}小时前`
    if (diffDays < 7) return `${diffDays}天前`

    return date.toLocaleDateString('zh-CN')
}

async function openInCurrentTab(url: string, mode: 'split' | 'inline' | 'bilingual') {
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
        if (tab?.id) {
            await chrome.tabs.update(tab.id, { url })

            const messageType = {
                'split': 'START_TRANSLATION',
                'inline': 'START_INLINE_TRANSLATION',
                'bilingual': 'START_BILINGUAL_TRANSLATION',
            }[mode]

            setTimeout(async () => {
                try {
                    await chrome.tabs.sendMessage(tab.id!, { type: messageType })
                } catch (e) {
                    console.log('Content script not ready yet')
                }
            }, 1000)

            window.close()
        }
    } catch (error) {
        console.error('Failed to open URL:', error)
        showToast('打开页面失败', 'error')
    }
}

function setupEventListeners() {
    elements.btnSave()?.addEventListener('click', handleSaveConfig)

    elements.toggleApiVisibility()?.addEventListener('click', () => {
        const input = elements.apiKeyInput()
        if (input.type === 'password') {
            input.type = 'text'
        } else {
            input.type = 'password'
        }
    })

    elements.providerSelect()?.addEventListener('change', (e) => {
        const provider = (e.target as HTMLSelectElement).value as LLMProvider
        state.currentConfig.apiKeys[state.currentConfig.provider] = elements.apiKeyInput().value
        state.currentConfig.provider = provider
        elements.apiKeyInput().value = state.currentConfig.apiKeys[provider] || ''
    })

    elements.languagePairButtons().forEach(btn => {
        btn.addEventListener('click', () => {
            const pair = btn.getAttribute('data-pair')

            elements.languagePairButtons().forEach(b => b.classList.remove('active'))
            btn.classList.add('active')

            if (pair === 'cn') {
                elements.targetLanguageSelect().value = 'zh-CN'
            } else if (pair === 'jp') {
                elements.targetLanguageSelect().value = 'ja'
            } else if (pair === 'kr') {
                elements.targetLanguageSelect().value = 'ko'
            }
        })
    })

    elements.btnClearHistory()?.addEventListener('click', async () => {
        try {
            await chrome.storage.local.remove(HISTORY_STORAGE_KEY)
            await loadHistory()
            showToast('历史记录已清除', 'success')
        } catch (error) {
            console.error('Failed to clear history:', error)
            showToast('清除失败', 'error')
        }
    })

    elements.btnRefreshHistory()?.addEventListener('click', async () => {
        await loadHistory()
        showToast('已刷新', 'success')
    })
}

async function handleSaveConfig() {
    if (state.isSaving) return
    state.isSaving = true

    const btn = elements.btnSave()
    const originalText = btn.textContent || '保存配置'
    btn.textContent = '保存中...'
    btn.disabled = true

    try {
        const modeRadio = document.querySelector('input[name="translateMode"]:checked') as HTMLInputElement
        const translateMode = (modeRadio?.value || 'split') as 'split' | 'inline' | 'bilingual'
        const provider = elements.providerSelect().value as LLMProvider
        const apiKey = elements.apiKeyInput().value.trim()
        const targetLanguage = elements.targetLanguageSelect().value
        const translationSpeed = elements.translationSpeedSelect().value as TranslationSpeed
        const showFloatingButton = elements.showFloatingButton().checked
        const enableDynamicContent = elements.enableDynamicContent().checked
        const enableBatchTranslation = elements.enableBatchTranslation().checked

        state.currentConfig.translateMode = translateMode
        state.currentConfig.provider = provider
        state.currentConfig.apiKeys[provider] = apiKey
        state.currentConfig.targetLanguage = targetLanguage
        state.currentConfig.translationSpeed = translationSpeed
        state.currentConfig.concurrency = SpeedConfigMap[translationSpeed].concurrency
        state.currentConfig.enableDynamicContent = enableDynamicContent
        state.currentConfig.enableBatchTranslation = enableBatchTranslation
        state.currentConfig.floatingButton.visible = showFloatingButton

        await chrome.storage.local.set({ pluginConfig: state.currentConfig })

        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
        if (tab?.id) {
            chrome.tabs.sendMessage(tab.id, {
                type: MessageType.SAVE_CONFIG,
                payload: state.currentConfig
            }).catch(() => { })
        }

        showToast('设置已保存 ✨')

    } catch (error) {
        console.error('Save failed:', error)
        showToast('保存失败', 'error')
    } finally {
        state.isSaving = false
        btn.textContent = originalText
        btn.disabled = false
    }
}

function showToast(message: string, type: 'success' | 'error' = 'success') {
    const toast = elements.toast()
    const msgSpan = document.getElementById('toast-msg')
    if (toast && msgSpan) {
        msgSpan.textContent = message
        toast.style.borderColor = type === 'success' ? '#10b981' : '#ef4444'
        toast.classList.add('show')
        setTimeout(() => {
            toast.classList.remove('show')
        }, 2000)
    }
}
