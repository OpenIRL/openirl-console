// A short status next to the live status (stream list, stream page header):
// coloured text with an icon, so that the live status stays the one pill.
import type {FC, ReactNode} from 'react';

type StatusNoteProps = {
    /** A Bootstrap icon class, e.g. "bi-exclamation-triangle". */
    icon: string;
    /** danger: red, warning: amber, muted (default): grey. */
    variant?: 'danger' | 'warning' | 'muted';
    /** More, on hover (what, until when, for how long). */
    title?: string;
    className?: string;
    children: ReactNode;
};

const StatusNote: FC<StatusNoteProps> = ({icon, variant = 'muted', title, className, children}) => (
    <span className={`status-note status-note-${variant}${className ? ` ${className}` : ''}`} title={title}>
        <i className={`bi ${icon}`} aria-hidden="true"></i>
        {children}
    </span>
);

export default StatusNote;
