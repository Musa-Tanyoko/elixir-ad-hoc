"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.appRouter = void 0;
const trpc_1 = require("../trpc");
const contact_1 = require("./contact");
exports.appRouter = (0, trpc_1.router)({
    contact: contact_1.contactRouter,
});
//# sourceMappingURL=index.js.map