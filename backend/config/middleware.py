"""Security middleware adding Content-Security-Policy headers."""

import os


DEFAULT_API_CSP = "default-src 'none'; frame-ancestors 'none'; base-uri 'none';"
DEFAULT_ADMIN_CSP = (
    "default-src 'self'; "
    "style-src 'self' 'unsafe-inline'; "
    "script-src 'self' 'unsafe-inline'; "
    "img-src 'self' data:; "
    "frame-ancestors 'none'; "
    "base-uri 'self';"
)


class ContentSecurityPolicyMiddleware:
    """Attach a strict CSP header to API responses and a compatible CSP to /admin/."""

    def __init__(self, get_response):
        self.get_response = get_response
        self.api_csp = os.getenv("CSP_HEADER", DEFAULT_API_CSP)
        self.admin_csp = os.getenv("ADMIN_CSP_HEADER", DEFAULT_ADMIN_CSP)

    def __call__(self, request):
        response = self.get_response(request)
        if "Content-Security-Policy" not in response:
            if request.path.startswith("/admin/"):
                response["Content-Security-Policy"] = self.admin_csp
            else:
                response["Content-Security-Policy"] = self.api_csp
        return response
