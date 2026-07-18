interface RPCHandler {
    (...args: any[]): any | Promise<any>;
}
export declare const RPC: {
    register: (name: string, callback: RPCHandler) => void;
    call: (name: string, ...args: any[]) => Promise<unknown>;
    handle(name: string, callId: number, ...args: any[]): Promise<null | undefined>;
};
export {};
