// The signed-in session, set by the auth middleware for every protected route.
import {createContext} from 'react-router';

export type SessionInfo = {since: string};

export const sessionContext = createContext<SessionInfo>();
