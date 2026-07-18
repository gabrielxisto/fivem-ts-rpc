interface RPCHandler {
    (...args: any[]): any | Promise<any>;
}
export declare const RPC: {
    register: (name: string, callback: RPCHandler) => void;
    call: (name: string, src: number, ...args: any[]) => Promise<unknown>;
    handle(src: number, name: string, callId: number, ...args: any[]): Promise<null | undefined>;
};
export {};
