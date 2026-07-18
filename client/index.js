"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RPC = void 0;
const RPCHandlers = {};
const RPCResponses = {};
exports.RPC = {
    register: (name, callback) => {
        RPCHandlers[name] = callback;
    },
    call: (name, ...args) => {
        return new Promise((resolve) => {
            const callId = Math.floor(Math.random() * 1000000);
            RPCResponses[callId] = resolve;
            emitNet("rpc:server:call", name, callId, ...args);
        });
    },
    async handle(name, callId, ...args) {
        const handler = RPCHandlers[name];
        if (!handler)
            return null;
        try {
            const result = await handler(...args);
            emitNet("rpc:server:response", callId, result);
        }
        catch (error) {
            emitNet("rpc:server:response", callId, null);
        }
    }
};
onNet("rpc:client:call", (name, callId, ...args) => {
    exports.RPC.handle(name, callId, ...args);
});
onNet("rpc:client:response", (callId, response) => {
    const resolve = RPCResponses[callId];
    if (resolve) {
        resolve(response);
        delete RPCResponses[callId];
    }
});
