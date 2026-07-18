interface RPCHandler {
    (...args: any[]): any | Promise<any>;
}

const RPCHandlers: Record<string, RPCHandler> = {};
const RPCResponses: Record<number, (response: any) => void> = {};

export const RPC = {
    register: (name: string, callback: RPCHandler) => {
        RPCHandlers[name] = callback;
    },

    call: (name: string, ...args: any[]) => {
        return new Promise((resolve) => {
            const callId = Math.floor(Math.random() * 1000000);
            RPCResponses[callId] = resolve;
            emitNet("rpc:server:call", name, callId, ...args);
        });
    },

    async handle(name: string, callId: number, ...args: any[]) {
        const handler = RPCHandlers[name];

        if (!handler) return null;

        try {
            const result = await handler(...args);
            emitNet("rpc:server:response", callId, result);
        } catch (error) {
            emitNet("rpc:server:response", callId, null);
        }
    }
};

onNet("rpc:client:call", (name: string, callId: number, ...args: any[]) => {
    RPC.handle(name, callId, ...args);
});

onNet("rpc:client:response", (callId: number, response: any) => {
    const resolve = RPCResponses[callId];
    
    if (resolve) {
        resolve(response);
        delete RPCResponses[callId];
    }
});