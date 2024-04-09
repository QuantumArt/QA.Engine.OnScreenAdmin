using System;

namespace QA.Engine.OnScreenAdmin.Web.Auth
{
    public class CorsSettings
    {
        public string[] AllowedDomains { get; set; } = Array.Empty<string>();
        public string[] AllowedHeaders { get; set; } = Array.Empty<string>();
    }
}
