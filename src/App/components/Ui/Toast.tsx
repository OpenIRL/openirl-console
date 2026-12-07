// A short message over the page, top right, that does not move the content:
// a confirmation goes away on its own after a few seconds (a CSS animation,
// so also without JavaScript; it waits while hovered or focused), an error
// stays until closed. Read out by screen readers. Give it a new `key` for each
// message so a repeated one shows again.
import {type FC, useState} from 'react';

import {useHydrated} from '~/hooks/useHydrated';

type ToastProps = {
    message: string;
    variant?: 'success' | 'danger';
};

const Toast: FC<ToastProps> = ({message, variant = 'success'}) => {
    const hydrated = useHydrated();
    const [closed, setClosed] = useState(false);
    if (closed) {
        return null;
    }
    const danger = variant === 'danger';
    return (
        <div className="toast-container position-fixed top-0 end-0 p-3">
            <div
                className={`toast show app-toast app-toast-${variant}`}
                role={danger ? 'alert' : 'status'}
                aria-live={danger ? 'assertive' : 'polite'}
                aria-atomic="true"
            >
                <div className="d-flex align-items-start gap-2 p-3">
                    <i
                        className={`bi ${danger ? 'bi-exclamation-circle' : 'bi-check-circle'} app-toast-icon`}
                        aria-hidden="true"
                    ></i>
                    <div className="flex-grow-1">{message}</div>
                    {hydrated ? (
                        <button type="button" className="btn-close" aria-label="Close" onClick={() => setClosed(true)}></button>
                    ) : null}
                </div>
            </div>
        </div>
    );
};

export default Toast;
