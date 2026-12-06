// The console's error page (root ErrorBoundary). It names what went wrong in
// the console's own words and leads back to the streams; the error itself —
// a relay message, a stack — never reaches the page. React Router logs it on
// the server.
import type {FC} from 'react';
import {Card} from 'react-bootstrap';
import {isRouteErrorResponse, Link, useRouteError} from 'react-router';

const ErrorPage: FC = () => {
    const error = useRouteError();
    const status = isRouteErrorResponse(error) ? error.status : null;
    const notFound = status === 404;

    return (
        <div className="login-wrap">
            <Card className="login-card text-center">
                <Card.Body className="py-5">
                    <i className={`bi ${notFound ? 'bi-signpost-split' : 'bi-exclamation-triangle'} display-5 mb-3 d-block opacity-50`}></i>
                    <h1 className="h5 mb-2">{notFound ? 'Not found' : 'Something went wrong'}</h1>
                    <p className="text-muted mb-4">
                        {notFound
                            ? 'This page or stream does not exist.'
                            : `The console could not load this page${status ? ` (error ${status})` : ''}. Try again in a moment.`}
                    </p>
                    <Link className="btn btn-primary" to="/streams">
                        Back to streams
                    </Link>
                </Card.Body>
            </Card>
        </div>
    );
};

export default ErrorPage;
