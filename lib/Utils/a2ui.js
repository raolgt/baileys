// A2UI / bloksWidget builders, extracted verbatim from @kelvdra/baileys
// lib/MessageBuilder/extras.js (trimEmpty + the bloks/A2UI section), so the
// feature can be ported without pulling in the whole MessageBuilder.
import { randomUUID } from 'crypto'
import { generateWAMessageFromContent } from './messages.js'

const trimEmpty = (object) => {
    for (const key of Object.keys(object)) {
        if (object[key] === undefined) {
            delete object[key]
        }
    }
    return object
}

export const BLOKS_A2UI_TYPE = 'im_a2ui'
export const BLOKS_A2UI_REPLY_ACTION = 'a2ui_reply_action'
export const BLOKS_A2UI_SUPPORTED_ELEMENTS = Object.freeze(['info_card', 'list_card'])

const bloksPayloadData = (data) => {
    if (data === undefined || data === null) {
        return ''
    }
    if (typeof data === 'string') {
        return data
    }
    if (typeof data !== 'object' || Array.isArray(data)) {
        throw new TypeError('bloks data must be a JSON string or a plain object')
    }
    return JSON.stringify(data)
}

const bloksType = (type, caller) => {
    if (typeof type !== 'string' || type.trim() === '') {
        throw new TypeError(caller + ' requires a non-empty bloks type')
    }
    return type
}


export const bloksWidget = ({ type, data, uuid, fallback = '' } = {}) => ({
    type: bloksType(type, 'bloksWidget'),
    data: bloksPayloadData(data),
    uuid: uuid ?? randomUUID(),
    fallback: String(fallback)
})

export const A2UI_VERSION = 'v0.9'
export const A2UI_BASIC_CATALOG = 'https://a2ui.org/specification/v0_9/catalogs/basic/catalog.json'
export const A2UI_ROOT_ID = 'root'

const a2uiNode = (component) => (id, extra = {}) => {
    if (typeof id !== 'string' || id.trim() === '') {
        throw new TypeError('every a2ui component needs a non-empty id')
    }
    return trimEmpty({ id, component, ...extra })
}

export const a2uiText = (id, text, { variant = 'body' } = {}) =>
    a2uiNode('Text')(id, { text: String(text), variant })

export const a2uiImage = (id, url, { variant = 'header', fit = 'cover' } = {}) => {
    if (typeof url !== 'string' || url.trim() === '') {
        throw new TypeError('a2uiImage requires a url')
    }
    return a2uiNode('Image')(id, { url, variant, fit })
}

const a2uiContainer = (component) => (id, children = []) => {
    if (!Array.isArray(children)) {
        throw new TypeError('a2ui container children must be an array of component ids')
    }
    return a2uiNode(component)(id, { children: children.map(String) })
}

export const a2uiColumn = a2uiContainer('Column')
export const a2uiRow = a2uiContainer('Row')

export const a2uiCard = (id, child) => {
    if (typeof child !== 'string' || child.trim() === '') {
        throw new TypeError('a2uiCard takes the id of one child component, not an array')
    }
    return a2uiNode('Card')(id, { child })
}

export const a2uiSurface = (components, { surfaceId, catalogId = A2UI_BASIC_CATALOG, sendDataModel = false, version = A2UI_VERSION } = {}) => {
    if (!Array.isArray(components) || components.length === 0) {
        throw new TypeError('a2uiSurface requires at least one component')
    }
    if (!components.some(component => component?.id === A2UI_ROOT_ID)) {
        throw new TypeError('a2ui components must include one with id "' + A2UI_ROOT_ID + '"')
    }
    return {
        version,
        createSurface: {
            surfaceId: surfaceId ?? 'card-' + randomUUID(),
            catalogId,
            sendDataModel: !!sendDataModel,
            components
        }
    }
}

export const a2uiWidget = (components, { uuid, surfaceId, catalogId, sendDataModel, version, fallback = '' } = {}) => {
    const id = uuid ?? randomUUID()
    return bloksWidget({
        type: BLOKS_A2UI_TYPE,
        uuid: id,
        fallback,
        data: a2uiSurface(components, { surfaceId: surfaceId ?? 'card-' + id, catalogId, sendDataModel, version })
    })
}

export const sendA2UI = async (sock, jid, components, { buttons = [], contextInfo, messageId, additionalNodes = [], ...options } = {}) => {
    if (!sock) {
        throw new TypeError('sendA2UI requires a socket as the first argument')
    }
    if (!jid) {
        throw new TypeError('sendA2UI requires a target jid')
    }
    if (!Array.isArray(buttons)) {
        throw new TypeError('sendA2UI buttons must be an array of native flow buttons')
    }

    const widget = a2uiWidget(components, options)

    const msg = generateWAMessageFromContent(
        jid,
        {
            interactiveMessage: trimEmpty({
                nativeFlowMessage: { buttons, messageParamsJson: JSON.stringify({}), messageVersion: 1 },
                bloksWidget: widget,
                contextInfo
            })
        },
        { messageId, ...options }
    )

    await sock.relayMessage(msg.key.remoteJid, msg.message, {
        messageId: msg.key.id,
        additionalNodes: [
            {
                tag: 'biz',
                attrs: {},
                content: [{ tag: 'interactive', attrs: { type: 'native_flow', v: '1' }, content: [{ tag: 'native_flow', attrs: { v: '9', name: 'mixed' } }] }]
            },
            ...additionalNodes
        ],
        ...options
    })

    return msg
}

export const sendBloksWidget = async (sock, jid, { type, data, uuid, fallback = '', body, contextInfo, messageId, additionalNodes = [], ...options } = {}) => {
    if (!sock) {
        throw new TypeError('sendBloksWidget requires a socket as the first argument')
    }
    if (!jid) {
        throw new TypeError('sendBloksWidget requires a target jid')
    }

    const widget = bloksWidget({ type, data, uuid, fallback })
    const text = body === undefined ? widget.fallback : String(body)

    const msg = generateWAMessageFromContent(
        jid,
        {
            interactiveMessage: {
                bloksWidget: widget,
                ...(text ? { body: { text } } : {}),
                ...(contextInfo ? { contextInfo } : {})
            }
        },
        { messageId, ...options }
    )

    await sock.relayMessage(msg.key.remoteJid, msg.message, {
        messageId: msg.key.id,
        additionalNodes: [
            {
                tag: 'biz',
                attrs: {},
                content: [{ tag: 'interactive', attrs: { type: 'native_flow', v: '1' }, content: [{ tag: 'native_flow', attrs: { v: '9', name: 'mixed' } }] }]
            },
            ...additionalNodes
        ],
        ...options
    })

    return msg
}


export const decodeBloksWidget = (msg) => {
    const message = msg?.message ?? msg
    const interactive =
        message?.interactiveMessage ??
        message?.viewOnceMessage?.message?.interactiveMessage ??
        message?.viewOnceMessageV2?.message?.interactiveMessage

    const widget = interactive?.bloksWidget
    if (!widget) {
        return null
    }

    let params = null
    try {
        params = widget.data ? JSON.parse(widget.data) : null
    }
    catch {
        params = null
    }

    return {
        type: widget.type ?? '',
        uuid: widget.uuid ?? '',
        fallback: widget.fallback ?? '',
        data: widget.data ?? '',
        params
    }
}


export const MB = {
    sendA2UI,
    sendBloksWidget,
    decodeBloksWidget,
    a2uiWidget,
    a2uiSurface,
    a2uiColumn,
    a2uiRow,
    a2uiText,
    a2uiImage,
    a2uiCard,
    bloksWidget
}
