using Microsoft.AspNetCore.StaticFiles;

var root = Directory.GetCurrentDirectory();
var builder = WebApplication.CreateBuilder(new WebApplicationOptions
{
    Args = args,
    WebRootPath = root
});

var port = Environment.GetEnvironmentVariable("PORT") ?? "5173";
builder.WebHost.UseUrls($"http://127.0.0.1:{port}");

var app = builder.Build();

app.Use(async (context, next) =>
{
    var path = context.Request.Path.Value ?? string.Empty;
    if (path.Equals("/Program.cs", StringComparison.OrdinalIgnoreCase)
        || path.Equals("/Guimas.csproj", StringComparison.OrdinalIgnoreCase)
        || path.StartsWith("/bin", StringComparison.OrdinalIgnoreCase)
        || path.StartsWith("/obj", StringComparison.OrdinalIgnoreCase)
        || path.StartsWith("/Properties", StringComparison.OrdinalIgnoreCase)
        || path.EndsWith(".csproj", StringComparison.OrdinalIgnoreCase)
        || path.EndsWith(".sln", StringComparison.OrdinalIgnoreCase)
        || path.EndsWith(".user", StringComparison.OrdinalIgnoreCase))
    {
        context.Response.StatusCode = StatusCodes.Status404NotFound;
        return;
    }

    await next();
});

var contentTypes = new FileExtensionContentTypeProvider();
contentTypes.Mappings[".webp"] = "image/webp";
contentTypes.Mappings[".mp4"] = "video/mp4";
contentTypes.Mappings[".ttf"] = "font/ttf";
contentTypes.Mappings[".woff2"] = "font/woff2";
contentTypes.Mappings[".svg"] = "image/svg+xml";

app.UseDefaultFiles();
app.UseStaticFiles(new StaticFileOptions
{
    ContentTypeProvider = contentTypes,
    OnPrepareResponse = ctx =>
    {
        ctx.Context.Response.Headers.CacheControl = "no-cache";
    }
});

app.Run();
