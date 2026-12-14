import { DEFAULT_CONNECTION_CONFIG } from '../Defaults/index.js';
import { makeCommunitiesSocket } from './communities.js';
import { makeCustomPresence } from '../Utils/custom-presence.js';
import { makeSendImageHd } from '../Utils/mmg.js';
// export the last socket layer
const makeWASocket = (config) => {
    const newConfig = {
        ...DEFAULT_CONNECTION_CONFIG,
        ...config
    };
    const sock = makeCommunitiesSocket(newConfig);
    // Custom Presence: sock.sendCustomPresence / sock.stopPresence, and an optional
    // third argument on sock.sendPresenceUpdate(type, jid, options). Without the third
    // argument the original presence behaviour is unchanged.
    const presence = makeCustomPresence(sock, newConfig.customPresence);
    sock.sendCustomPresence = presence.sendCustomPresence;
    sock.stopPresence = presence.stopPresence;
    sock.sendPresenceUpdate = (type, toJid, options) => options && toJid && type !== 'available' && type !== 'unavailable'
        ? presence.sendCustomPresence(toJid, typeof options === 'object' ? { type, ...options } : { type })
        : presence.basePresenceUpdate(type, toJid);
    // MMG High-Res: sock.sendImageHd(jid, image, content?, options?) uses the final sendMessage.
    sock.sendImageHd = makeSendImageHd(sock, newConfig.imageHd);
    // the socket layers copy each other with `...sock`, which turns getters into the
    // value they had when the socket was created; define the live ones on the final object
    const { creds } = sock.authState;
    return Object.defineProperties(sock, {
        user: {
            get: () => creds.me,
            enumerable: true,
            configurable: true
        },
        status: {
            get: sock.getStatus,
            enumerable: true,
            configurable: true
        }
    });
};
export default makeWASocket;
