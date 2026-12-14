using JSONGUI.Server.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddOpenApi();
builder.Services.AddControllers();
builder.Services.AddSingleton<JSONHandlerService>();

// CORS configuration must be defined before builder.Build()
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngular",
        policy => policy.WithOrigins("http://localhost:4200")
                        .AllowAnyMethod()
                        .AllowAnyHeader());
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}

// UseCors must be placed after app.Build() and before the request pipeline terminates
app.UseCors("AllowAngular");

app.UseAuthorization();

// Initialize database (JSON file)
using (var scope = app.Services.CreateScope())
{
    var service = scope.ServiceProvider.GetRequiredService<JSONHandlerService>();
    if (!service.IsInitialized())
    {
        Console.WriteLine("Database not initialized. Initializing now...");
        service.InitializeDatabase();
    }
}

app.MapControllers();

app.Run();
