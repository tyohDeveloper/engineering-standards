import { connect } from "node:net";
// Opens a socket.
export const open = (port: number) => connect(port);
