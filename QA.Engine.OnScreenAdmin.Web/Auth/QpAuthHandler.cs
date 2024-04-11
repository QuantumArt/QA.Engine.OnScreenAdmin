using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using NLog;
using System;
using System.Security.Claims;
using System.Threading.Tasks;

namespace QA.DotNetCore.OnScreenAdmin.Web.Auth
{
    public class QpAuthHandler : AuthenticationHandler<QpAuthOptions>
    {
        private static readonly string AccessTokenCookieName = "qa_onscreen_token";
        readonly Quantumart.QPublishing.Authentication.IAuthenticationService _authenticationService;
        private readonly NLog.ILogger _logger = LogManager.GetCurrentClassLogger();

        public QpAuthHandler(Quantumart.QPublishing.Authentication.IAuthenticationService authenticationService, IOptionsMonitor<QpAuthOptions> options, ILoggerFactory logger)
            : base(options, logger, null, null)
        {
            _authenticationService = authenticationService;
        }

        protected override async Task<AuthenticateResult> HandleAuthenticateAsync()
        {
            _logger.Info("HandleAuthenticateAsync: backendSid query={sid}, x-qp8-access-token header={header}, qa_onscreen_token cookie={cookie}",
                Request.Query["backend_sid"], Request.Headers["X-QP8-Access-Token"], Request.Cookies[AccessTokenCookieName]);

            if (Options.Settings.WorkAsAdministrator)
            {
                _logger.Info("Working as administrator");
                //если опция WorkAsAdministrator включена, значит аутентификация по токену отключена
                //аутентифицируемся как админ
                var principal = CreatePrincipal(1, DateTime.Now.AddDays(1));
                return AuthenticateResult.Success(new AuthenticationTicket(principal, QpAuthDefaults.AuthenticationScheme));
            }

            try
            {
                var accessToken = GetAccessToken();
                _logger.Info("{accessToken} = {accessTokenValue}", nameof(accessToken), accessToken);
                if (accessToken != null)
                {
                    var authToken = _authenticationService.Authenticate(new Guid(accessToken), Options.Settings.ApplicationNameInQp);
                    _logger.Info("{authToken} = {token}", nameof(authToken), authToken?.Token);
                    if (authToken != null)
                    {
                        var principal = CreatePrincipal(authToken.UserId, authToken.ExpirationDate);
                        return AuthenticateResult.Success(new AuthenticationTicket(principal, QpAuthDefaults.AuthenticationScheme));
                    }
                }

                var backendSid = GetBackendSid();
                _logger.Info("{backendSid} = {backendSidValue}", nameof(backendSid), backendSid);
                if (backendSid != null)
                {
                    var newAuthToken = _authenticationService.Authenticate(backendSid, Options.Settings.TokenLifeTime, Options.Settings.ApplicationNameInQp);
                    _logger.Info("{newAuthToken} = {newAuthTokenValue}", nameof(newAuthToken), newAuthToken);
                    if (newAuthToken != null)
                    {
                        SaveAccessToken(newAuthToken);
                        var principal = CreatePrincipal(newAuthToken.UserId, newAuthToken.ExpirationDate);
                        return AuthenticateResult.Success(new AuthenticationTicket(principal, QpAuthDefaults.AuthenticationScheme));
                    }
                }

                return AuthenticateResult.NoResult();
            }
            catch (Exception ex)
            {
                return AuthenticateResult.Fail(ex);
            }
        }

        private string GetBackendSid()
        {
            if(Request.Headers.TryGetValue("X-QP8-Access-Token", out var token) && !token.ToString().Equals("undefined", StringComparison.OrdinalIgnoreCase))
                return token;
            else
                return Request.Query["backend_sid"];
        }

        private string GetAccessToken()
        {
            return Request.Cookies[AccessTokenCookieName] ?? Request.Headers["X-QP8-Access-Token"];
        }

        private void SaveAccessToken(Quantumart.QPublishing.Authentication.AuthenticationToken token)
        {
            Response.Cookies.Append(
                AccessTokenCookieName,
                token.Token.ToString(),
                new CookieOptions
                {
                    HttpOnly = true,
                    IsEssential = true,
                    Expires = DateTime.SpecifyKind(token.ExpirationDate, DateTimeKind.Utc),
                    Secure = Options.Settings.CrossDomainAuthentication,
                    SameSite = Options.Settings.CrossDomainAuthentication ? SameSiteMode.None : SameSiteMode.Lax,
                });
        }

        private ClaimsPrincipal CreatePrincipal(int userId, DateTime expiration)
        {
            return new ClaimsPrincipal(new QpIdentity(userId, expiration));
        }
    }
}
