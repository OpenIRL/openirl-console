import {redirect} from 'react-router';

import type {Route} from './+types/logout.resource';
import {logout} from '~/auth/session.server';

export const action = ({request}: Route.ActionArgs) => logout(request);
export const loader = () => redirect('/streams');
