// The HTML document around every page, error pages included.
import type {FC, ReactNode} from 'react';
import {Links, Meta, Scripts, ScrollRestoration} from 'react-router';

type DocumentProps = {children: ReactNode};

const Document: FC<DocumentProps> = ({children}) => (
    <html lang="en">
        <head>
            <Meta />
            <Links />
        </head>
        <body>
            {children}
            <ScrollRestoration />
            <Scripts />
        </body>
    </html>
);

export default Document;
