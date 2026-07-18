"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RPC = void 0;
const RPCHandlers = {};
const RPCResponses = {};
exports.RPC = {
    register: (name, callback) => {
        RPCHandlers[name] = callback;
    },
    call: (name, src, ...args) => {
        return new Promise((resolve) => {
            const callId = Math.floor(Math.random() * 1000000);
            RPCResponses[callId] = resolve;
            emitNet("rpc:client:call", src, name, callId, ...args);
        });
    },
    async handle(src, name, callId, ...args) {
        const handler = RPCHandlers[name];
        if (!handler)
            return null;
        try {
            const result = await handler(...args);
            emitNet("rpc:client:response", src, callId, result);
        }
        catch (error) {
            emitNet("rpc:client:response", src, callId, null);
        }
    }
};
onNet("rpc:server:call", (name, callId, ...args) => {
    const src = global.source;
    exports.RPC.handle(src, name, callId, ...args);
});
onNet("rpc:server:response", (callId, response) => {
    const resolve = RPCResponses[callId];
    if (resolve) {
        resolve(response);
        delete RPCResponses[callId];
    }
});
