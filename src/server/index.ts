interface RPCHandler {
    (...args: any[]): any | Promise<any>;
}

const RPCHandlers: Record<string, RPCHandler> = {};
const RPCResponses: Record<number, (response: any) => void> = {};

export const RPC = {
    register: (name: string, callback: RPCHandler) => {
        RPCHandlers[name] = callback;
    },

    call: (name: string, src: number, ...args: any[]) => {
        return new Promise((resolve) => {
            const callId = Math.floor(Math.random() * 1000000);
            RPCResponses[callId] = resolve;
            emitNet("rpc:client:call", src, name, callId, ...args);
        });
    },

    async handle(src: number, name: string, callId: number, ...args: any[]) {
        const handler = RPCHandlers[name];

        if (!handler) return null;

        try {
            const result = await handler(...args);
            emitNet("rpc:client:response", src, callId, result);
        } catch (error) {
            emitNet("rpc:client:response", src, callId, null);
        }
    }
};

onNet("rpc:server:call", (name: string, callId: number, ...args: any[]) => {
    const src = (global as any).source as number;

    RPC.handle(src, name, callId, ...args);
});

onNet("rpc:server:response", (callId: number, response: any) => {
    const resolve = RPCResponses[callId];
    
    if (resolve) {
        resolve(response);
        delete RPCResponses[callId];
    }
});