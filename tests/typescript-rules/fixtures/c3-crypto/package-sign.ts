import nacl from "tweetnacl";
export const pair = () => nacl.sign.keyPair();
