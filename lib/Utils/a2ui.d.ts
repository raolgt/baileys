export declare const A2UI_VERSION: 'v0.9';
export declare const A2UI_BASIC_CATALOG: string;
export declare const A2UI_ROOT_ID: 'root';

export interface A2UIComponent {
    id: string;
    component: string;
    [key: string]: any;
}

export interface A2UIBloksWidget {
    type: string;
    data: string;
    uuid: string;
    fallback: string;
}

export declare const BLOKS_A2UI_TYPE: 'im_a2ui';
export declare const BLOKS_A2UI_REPLY_ACTION: 'a2ui_reply_action';
export declare const BLOKS_A2UI_SUPPORTED_ELEMENTS: readonly string[];

export declare function bloksWidget(options: {
    type: string;
    data?: string | Record<string, any>;
    uuid?: string;
    fallback?: string;
}): A2UIBloksWidget;

export declare function a2uiText(id: string, text: string, options?: { variant?: string }): A2UIComponent;
export declare function a2uiImage(id: string, url: string, options?: { variant?: string; fit?: string }): A2UIComponent;
export declare function a2uiColumn(id: string, children?: string[]): A2UIComponent;
export declare function a2uiRow(id: string, children?: string[]): A2UIComponent;
export declare function a2uiCard(id: string, child: string): A2UIComponent;

export declare function a2uiSurface(components: A2UIComponent[], options?: {
    surfaceId?: string;
    catalogId?: string;
    sendDataModel?: boolean;
    version?: string;
}): any;

export declare function a2uiWidget(components: A2UIComponent[], options?: {
    uuid?: string;
    surfaceId?: string;
    catalogId?: string;
    sendDataModel?: boolean;
    version?: string;
    fallback?: string;
}): A2UIBloksWidget;

export declare function sendA2UI(sock: any, jid: string, components: A2UIComponent[], options?: {
    buttons?: any[];
    contextInfo?: any;
    uuid?: string;
    surfaceId?: string;
    catalogId?: string;
    sendDataModel?: boolean;
    fallback?: string;
    messageId?: string;
    additionalNodes?: any[];
    [key: string]: any;
}): Promise<any>;

export declare function sendBloksWidget(sock: any, jid: string, options: {
    type: string;
    data?: string | Record<string, any>;
    uuid?: string;
    fallback?: string;
    body?: string;
    contextInfo?: any;
    messageId?: string;
    additionalNodes?: any[];
    [key: string]: any;
}): Promise<any>;

export declare function decodeBloksWidget(msg: any): {
    type: string;
    uuid: string;
    fallback: string;
    data: string;
    params: any;
} | null;

export declare const MB: {
    sendA2UI: typeof sendA2UI;
    sendBloksWidget: typeof sendBloksWidget;
    decodeBloksWidget: typeof decodeBloksWidget;
    a2uiWidget: typeof a2uiWidget;
    a2uiSurface: typeof a2uiSurface;
    a2uiColumn: typeof a2uiColumn;
    a2uiRow: typeof a2uiRow;
    a2uiText: typeof a2uiText;
    a2uiImage: typeof a2uiImage;
    a2uiCard: typeof a2uiCard;
    bloksWidget: typeof bloksWidget;
};
